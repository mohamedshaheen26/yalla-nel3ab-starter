#!/usr/bin/env python3
"""Build the word lists the dictionary starts from, out of Wikidata.

Wikidata's structured data is CC0 (https://www.wikidata.org/wiki/Wikidata:Licensing),
so the words can be bundled with the app and shipped in the database without an
attribution requirement or a per-round cost.

Run it from the repo root:  python3 scripts/build_dictionary.py
It writes supabase/dictionary_seed.sql, which the SQL editor can run as-is.

The query service rate-limits bursts, so the script waits between queries. Set
WIKIDATA_ENDPOINT to another SPARQL endpoint with the same data (the QLever
mirror at https://qlever.dev/api/wikidata answers the same queries) and
WIKIDATA_PAUSE to change the wait, in seconds, between two queries.
"""

import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from dictionary_common import COMMON  # noqa: E402

ENDPOINT = os.environ.get("WIKIDATA_ENDPOINT", "https://query.wikidata.org/sparql")
PAUSE = float(os.environ.get("WIKIDATA_PAUSE", "65"))
# Where to keep one JSON file per answered class, so a second run over the same
# data does not query again. Unset means every run queries the endpoint.
CACHE = os.environ.get("WIKIDATA_CACHE")

PREFIXES = (
    "PREFIX wdt: <http://www.wikidata.org/prop/direct/>\n"
    "PREFIX wd: <http://www.wikidata.org/entity/>\n"
    "PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>\n"
)

# category id in the app -> the Wikidata classes whose Arabic-labelled members
# are words for that category.
#
# Names are split by the gender Wikidata records on the item: a male given name
# goes to the boy category, a female one to the girl category, and a given name
# Wikidata does not gender (or marks unisex) goes to both, because whether it
# fits the category is what the vote is for.
QUERIES = {
    "boy": ("Q12308941", "Q202444"),    # male given name, given name
    "girl": ("Q11879590", "Q202444"),   # female given name, given name
    "job": ("Q28640", "Q12737077"),                # profession, occupation
    "food": ("Q746549", "Q2095"),                  # dish, food
    "country": ("Q3624078",),                      # sovereign state
}

NAMES = ("boy", "girl")

MAX_WORDS = 20000     # per class, so one class cannot flood the dictionary
MAX_LENGTH = 30       # a longer label is a description, not a word to type
MAX_TOKENS = 4        # "مهندس إلكترونيات" is a job, a sentence is not
NAME_TOKENS = 3       # "عبد الرحمن" is a name, "من يبقى ساهرا ليلا" is a gloss
MIN_LETTERS = 3       # nothing a round would accept anyway

# The word as public.normalize_word writes it, so the file holds one row per word
# per category and cannot lean on "on conflict do nothing" to drop duplicates.
TASHKEEL = re.compile("[\u064B-\u0652\u0670\u0640]")
ALEF = str.maketrans({"أ": "ا", "إ": "ا", "آ": "ا", "ٱ": "ا", "ى": "ي", "ة": "ه", "ئ": "ي", "ؤ": "و"})
ARABIC_ONLY = re.compile(r"^[\u0621-\u064A ]+$")
LATIN_ONLY = re.compile(r"^[A-Za-z][A-Za-z' -]*$")
TRAILING_GLOSS = re.compile(r"\s*\([^)]*\)\s*$")

# Labels that are a Wikipedia gloss rather than a word someone types.
GLOSS = ("اسم ", "توضيح", "تصنيف:", "قائمة ", "list of", "disambiguation", "category:")

# Words a dictionary has no business holding. Matched against the normalized
# form, so a spelling variant cannot slip through.
BLOCKED = {
    "شرموط", "شرموطه", "عرص", "خول", "قحبه", "قحب", "متناك", "نيك", "طيز", "زب",
    "كس", "شاذ", "لوطي", "سحاق", "زانيه", "عاهر", "خره", "خرا", "زباله",
    "fuck", "fucking", "shit", "cunt", "nigger", "nigga", "faggot", "bitch",
    "whore", "slut", "rape", "porn", "penis", "vagina", "dick", "pussy",
    "bastard", "asshole", "retard",
}


def normalize(word, language):
    """The same normalization public.normalize_word does, in Python."""
    if language == "en":
        text = re.sub(r"[^a-z ]", "", word.lower())
    else:
        text = re.sub(r"[^\u0621-\u064A ]", "", TASHKEEL.sub("", word).translate(ALEF))
    return re.sub(r" +", " ", text).strip()


def fetch(qid):
    """Every Arabic-labelled member of one class, with its English label if it has one."""
    path = os.path.join(CACHE, qid + ".json") if CACHE else None
    if path and os.path.exists(path):
        with open(path, encoding="utf-8") as handle:
            return [tuple(row) for row in json.load(handle)]

    query = (
        PREFIXES
        + "SELECT ?ar ?en WHERE { ?item wdt:P31 wd:%s . "
        '?item rdfs:label ?ar . FILTER(lang(?ar) = "ar") '
        'OPTIONAL { ?item rdfs:label ?en . FILTER(lang(?en) = "en") } '
        "} ORDER BY ?ar LIMIT %d" % (qid, MAX_WORDS)
    )
    url = ENDPOINT + "?" + urllib.parse.urlencode({"query": query, "format": "json"})
    request = urllib.request.Request(
        url,
        headers={
            "User-Agent": "el3abha-dictionary/1.0",
            "Accept": "application/sparql-results+json",
        },
    )
    # The query service answers a burst with a 429 and asks for a slower pace,
    # so a refused query waits and tries again rather than losing the list.
    for attempt in range(4):
        try:
            with urllib.request.urlopen(request, timeout=180) as response:
                data = json.load(response)
            break
        except urllib.error.HTTPError as error:
            if attempt == 3 or error.code not in (429, 503, 504):
                raise
            print("  %s refused the query (%d), waiting" % (qid, error.code), flush=True)
            time.sleep(30 * (attempt + 1))

    rows = [
        (row["ar"]["value"], row.get("en", {}).get("value"))
        for row in data["results"]["bindings"]
    ]
    if path:
        with open(path, "w", encoding="utf-8") as handle:
            json.dump(rows, handle, ensure_ascii=False)

    return rows


def tidy(word, language, max_tokens=MAX_TOKENS):
    """One label, ready to store: or None when it is not a word to type."""
    text = TASHKEEL.sub("", word) if language == "ar" else word
    # "سجق (طعام)" and "ريان (اسم)" are the same word with a gloss on it.
    text = TRAILING_GLOSS.sub("", text).replace("_", " ").strip()
    text = re.sub(r" +", " ", text)

    if not text or len(text) > MAX_LENGTH:
        return None
    if len(text.split(" ")) > max_tokens:
        return None
    if len(text.replace(" ", "")) < MIN_LETTERS:
        return None
    if not (ARABIC_ONLY.match(text) if language == "ar" else LATIN_ONLY.match(text)):
        return None
    lowered = text.lower()
    if any(marker in lowered for marker in GLOSS):
        return None
    if normalize(text, language) in BLOCKED:
        return None

    return text


def clean(language, words, max_tokens=MAX_TOKENS):
    """The labels that are real words, one per normalized form, in order."""
    seen = set()
    kept = []

    for word in words:
        if not word:
            continue
        text = tidy(word.strip(), language, max_tokens)
        if not text:
            continue
        key = normalize(text, language)
        if not key or key in seen:
            continue
        seen.add(key)
        kept.append(text)

    return kept


def sql_block(language, category, words, source):
    if not words:
        return ""

    body = "\n".join(words)

    return (
        "insert into public.dictionary_entries(language, category, word, normalized, source)\n"
        "select '{lang}', '{category}', w, public.normalize_word(w, '{lang}'), '{source}'\n"
        "from unnest(string_to_array($words${body}$words$, E'\\n')) as w\n"
        "where btrim(w) <> ''\n"
        "on conflict (language, category, normalized) do nothing;\n\n"
    ).format(lang=language, category=category, body=body, source=source)


def main():
    blocks = []
    summary = []
    fetched = {}
    first = True

    for category, classes in QUERIES.items():
        pairs = []
        for qid in classes:
            if qid in fetched:
                pairs.extend(fetched[qid])
                continue
            if not first and PAUSE:
                time.sleep(PAUSE)
            first = False
            rows = fetch(qid)
            fetched[qid] = rows
            print("%-10s %-10s %6d rows" % (category, qid, len(rows)), flush=True)
            pairs.extend(rows)

        tokens = NAME_TOKENS if category in NAMES else MAX_TOKENS
        for language in ("ar", "en"):
            words = clean(language, [row[0 if language == "ar" else 1] for row in pairs], tokens)
            blocks.append(sql_block(language, category, words, "wikidata"))
            summary.append((language, category, len(words), "wikidata"))

    for category, pairs in COMMON.items():
        for language in ("ar", "en"):
            words = clean(language, [row[0 if language == "ar" else 1] for row in pairs])
            blocks.append(sql_block(language, category, words, "curated"))
            summary.append((language, category, len(words), "curated"))

    for language, category, count, source in summary:
        print("%-2s %-8s %-9s %5d" % (language, category, source, count))
    print("total %d words" % sum(row[2] for row in summary))

    header = (
        "-- The dictionary a room starts with: Wikidata (CC0) for countries, jobs,\n"
        "-- food and names, plus a written list of everyday animals, plants and\n"
        "-- objects, and the Egyptian dishes Wikidata does not have.\n"
        "-- Generated by scripts/build_dictionary.py - do not edit by hand.\n"
        "-- Run supabase/dictionary.sql first.\n\n"
    )

    with open("supabase/dictionary_seed.sql", "w", encoding="utf-8") as handle:
        handle.write(header + "".join(blocks))


if __name__ == "__main__":
    main()
