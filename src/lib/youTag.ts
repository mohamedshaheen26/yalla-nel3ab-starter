// Appends the "(you)" tag to a player's name exactly once. A stored name can
// already carry the tag (a profile saved as "كريم (أنت)"), and switching
// language swaps the tag's wording, so check both forms before appending.
const TAGS = ["(أنت)", "(you)"];

export function withYouTag(name: string, isYou: boolean, tag: string) {
  if (!isYou) return name;

  const lower = name.toLowerCase();

  if (TAGS.some((form) => lower.includes(form.toLowerCase()))) {
    return name;
  }

  return `${name} ${tag}`;
}
