# Stitch parity check (mobile, 390px)

Compared every built screen against the Stitch mobile exports, dark and light:
s05 (room, light), s06 (game, light), s23 (room, host, dark), s24 (room, player, dark),
s25 (game, dark), s26 (round results), s27 (final results), s28 (profile).

## Fixed so far

**Game screen** (`src/features/game/GameView.tsx`)
- One top bar: exit at the right, round pill, theme toggle, EN, amber timer pill, teal
  "أتوبيس!" button at the left. The old version had a plain header, a full-width
  "أتوبيس!" button at the bottom, a friends-progress panel and a scoring note that the
  design does not have; both are gone.
- Letter card: letter tile at the right, "حرف الجولة الحالية" + "حرف الحاء (ح)" in the
  middle, "5/6 مكتمل" at the left. Letter names come from `src/lib/letters.ts`.
- One card per box: label at the right, green check when filled, "مطلوب" + primary
  border when empty, full-width input underneath.

**Room, fixed**
- Header: back arrow + two-line title, room-code chip, EN and theme in the header, no
  subtitle.
- Invite card: "ادعُ أصحابك", small "كود الغرفة" label, big primary mono code, "انسخ
  الرابط" pill with a copy icon.
- Player rows: avatar at the right with the host ringed, filled "صاحب الغرفة" pill beside
  the name, ready pill at the left, the host's row outlined in primary. Kick kept as a
  quiet icon (his call: the ability stays).
- Categories: the add-category row no longer overflows; it sits inside the card aligned
  with the input.
- The round length and the number of rounds are both real settings now, saved through
  set_room_round_duration and set_room_rounds_per_match.

## Open deviations (mobile)

**Room (s05, s23, s24)**
1. Round duration and number of rounds: the design gives each its own card with a large
   centred number between − and +, side by side. The app has two rows inside the
   host-controls card.
2. Player count: design shows "4/8" in a filled primary pill on the card's left edge.
   The app shows a small badge in the section header.
3. End mode: design's title row carries a small "تحكم صاحب الغرفة" label at the left and
   the three choices are equal cards with the icon above the label, active one outlined
   in primary. The app uses a segmented control with hint sentences.
4. Categories: design titles the card "تخصيص الفئات" with a "6 مختارة" badge on the left.
   The app is close but adds a hint line above the chips.
5. Player view (s24): design shows "إعدادات المضيف" with large numbers and lock icons;
   the app shows read-only badges.

**Rounds per match, done**
- The results screen compares the session's current_round with the room's
  rounds_per_match only to know whether this round was the last of the match.
- A room created in the app starts as a five-round match; the host can change it in the
  room before the game starts.

**Round results and final results: fixed.** Podium cards (winner centred, primary border,
big primary mono score, place pill, numbered avatar badge), player tabs showing one
player at a time with +10 / +5 / +0 chips, the "البطل" pill on the final podium, the
per-round totals table with the winner's row outlined, and the language and theme pills
in both headers.

**Profile (s28)**
1. Header: avatar tile at the right, "حسابي" with "العبها! • الملف الشخصي" under it, EN and
   theme at the left. The app has the title only.
2. Name card: name, "#EL3-482" pill, "لاعب نشط • المستوى 4", avatar at the left, then the
   name input with "حفظ".
3. Stat order is نقطة / فوز / مباراة (1,420 / 7 / 18) as three cards; the app orders them
   differently.
4. Settings rows carry a pill at the left ("بدّل", "AR / EN", "مفعّل" in green). The app's
   rows are plain, and it has no sound-effects row (the app plays no sound).
5. Last matches: a score chip at the left (235 pink, 260 green), "أتوبيس كومبليت", then
   "المركز الثاني • 5 جولات".

## Not started
- Home, join, welcome, login, create-room, games, how-to-play: not yet compared.
- Desktop layout (s01–s04, s07, s09, s11, s14–s22): not compared, no responsive split yet.

## Confirmed from the light exports (s08, s10)

- Round results (s08) matches the dark export: podium with first place centred, player
  tabs, points chips at the left of each answer, then "ابدأ الجولة الرابعة" and
  "العودة للغرفة". The app still needs the podium and the tabs.
- Room (s10): the end-mode card is titled "طريقة إنهاء الجولة" with a small
  "إعدادات المضيف" chip at the left, not a section title with a hint sentence. The
  categories card is titled "الفئات المختارة" with a "6 مختارة" badge at the left.
- Ready pills in the light theme are pale green with green text ("جاهز") and pale amber
  with brown text ("يستعد..."), which is what the app now renders in both themes.

## Create-room (s29 light / s30 dark / s31 light mobile / s32 dark mobile)

The screen was rebuilt from these four exports, which arrived after the first pass:

1. Desktop header: "الرجوع للألعاب" pill, an add-circle tile in the primary colour, then
   "إنشاء غرفة جديدة" with "اختر اللعبة وظبط الإعدادات قبل ما تبعت الكود" under it; the
   theme and language pills sit at the other end.
2. "1. اختر اللعبة" with a green pill naming the chosen game. Four games: أتوبيس كومبليت
   ("متاحة") and تحدي الحروف / بنك المعلومات / ارسم وخمّن ("قريباً"). Desktop shows them
   as a 2x2 grid of cards with a 16:9 image; mobile as rows with a 64x56 thumbnail.
3. "2. بيانات الغرفة": اسم الغرفة, then كود الغرفة المجهز (قابل للتعديل) with a توليد
   button, then "حفظ ودخول الغرفة".
4. The round rules (end mode, round length, categories) are gone from this screen. They
   live in the room screen, which already has them, so nothing is lost.

Deliberate deviations:
- The code is written without a dash. The design draws "JMA-482", but he had the dash dropped
  because it rides along when the code is copied and then breaks the paste. The database and every
  room so far already used the six characters on their own, and the join field still accepts a code
  typed either way, so a code handed out before the change keeps working. The sample code in both
  join fields, the phone's row and the bar's pill, is drawn by that same formatter, so a placeholder
  cannot put the dash back.
- The mobile export draws the bottom tab bar on this screen, and the app does too, with the games
  tab lit, the same as the room, the round and its two results screens.
- "مين الجاسوس؟" is not in the export's four games, so it can no longer be created from
  this screen. Say the word and it goes back as a fifth card.
- Rooms had no name and create_room made up the code. supabase/room_name_and_code.sql
  adds the column and takes both from the host; until it is run the room is created with
  the server's own code and no name, which is what the screen shows once it opens.

## Home, after the exports were regenerated

The regenerated exports add one control: "أنشئ غرفة" with an add-circle icon, next to the
join field in the desktop header (s01, s15) and as a full-width button under the join row
on mobile (s04, s22). The join button reads "انضم بكود" and the field's placeholder is
"JMA-482"; the app now matches both.

## Rounds per match

He asked for a fixed choice instead of a typed number: the room screen's "عدد الجولات"
is now a row of three options, 3 / 5 / 7, in a card of its own that sits beside the round
length. A room
created before this keeps its stored number as a fourth option so the host can see what it
is set to and move it onto one of the three. New rooms are still five rounds.

## The web header, from his reference screenshot

The header is now the bar he sent: the gamepad tile with "العبها!" and a tagline line
under it, one segmented nav track (active item filled), the code field and an outlined
"انضم بكود", the filled "أنشئ غرفة" with a plus, then the theme circle, the language
circle and the player's avatar with their name. The bar runs edge to edge across the
window instead of sitting inside the 72rem column, and the page below keeps its column.

Three things the bar does that the reference could not show, because a mock is one width:
the tagline drops below 1240px, the player's name drops below 1120px (the avatar stays),
and the nav tightens. At 1024 everything else is still on one line.

The phone header keeps only the brand and the player: he asked for the theme and language
switches to come off it.

## Type

The Arabic UI is set in Cairo (he wrote "caiiro"), loaded through @expo-google-fonts/cairo
at 400/500/600/700/800; Alexandria and IBM Plex Sans Arabic are gone from the bundle. Room
codes stay in JetBrains Mono so the six characters keep their even spacing.

## The phone's bottom bar

The active tab's pill was a solid primary fill with a primary icon on top of it, so the
icon disappeared. It is now the design's own treatment: a 10% primary wash with the icon
and the label in the primary colour (the readable tint of it on the dark surface). The
label also moved to the design's label-md size.

## The player menu and the nav

He asked for the avatar's menu to stay, holding حسابي and تسجيل الخروج, and for حسابي to
leave the nav. The nav is now two items, الرئيسية and كل الألعاب; the account page and
signing out are in the menu under the avatar. The phone's bottom bar still has all three,
because the phone header carries no menu of its own.

## One header everywhere

The games page was carrying only a title and the nav, so it now uses the same bar as home:
brand, nav, join field, create room, theme and language, player. Its title and subtitle
moved into the page as the heading above the cards, and the profile page does the same.
Room, results and create-room keep their own headers, which come from their exports. The room
page is the exception now, at his word: on the web it wears the site bar like every other page, and
on the phone its own bar keeps only the way back and the title. The code pill, the language switch
and the theme switch are gone from it, because the code is already large in the invite card and the
switches live on the account page. The phone's bottom bar is drawn on the room too, with the games
tab lit, as it is on the room builder.

The phone room page used to let its two blocks stretch to fill the screen, which left a tall empty
band above تحكم صاحب الغرفة. Each block now takes only the height it needs, and the two-column
split belongs to the desktop alone.

The round and its two results screens follow the same rule: the language and theme switches live on
the account page, not in a screen header. The round keeps one bar with the round pill, the clock and the
bus button, and the clock holds the middle of the bar whatever the two ends carry. That bar has no
way out: he asked why he would leave the round at all, so the exit went and nothing replaced it. A
player leaves the screen by the tabs, like any other page.
Round results and final results keep the way back, the title and the round pill, and nothing else.
All three screens draw the phone's tab bar, with the games tab lit, the way the room does.

On the web none of the three wears its own bar: they take the site's bar like every other page, and
no tab bar is drawn. The round's controls move into the page as a row under the bar (the way out, the
round pill, the clock and the bus button, in the order the desktop frame lays them), and the two
results pages carry their title and their pill as the page heading, the way the games page carries
its own.

The phone's player is not a menu: tapping the avatar and name goes straight to the account
page, and it carries no chevron that would promise a dropdown. The menu with حسابي and
تسجيل الخروج stays on the desktop bar.

Create-room wears the app bar on the web. The screen's own header, with the way back and
the title, is the phone's; on a wide window the shared bar from home, games and profile
takes its place, and the screen's title and hint move into the page above the two columns.
The theme and language switches the export draws in the phone's header are gone from it:
they live in the app bar on the web and on the account screen.

The phone's tab bar is drawn on create-room too, with the games tab lit, as the export
draws it. Its games tab reads الألعاب, the short name, because the bar has room for that
one; the nav and the games page keep كل الألعاب.

The account page's name stands alone. The export puts a short code, the player's tag, in a
pill beside the name; it is gone, by his call, so the identity card shows the name and the
level and nothing else.

The account page is the export's two columns: the identity card and the three totals in the
wide column, the settings and the last matches in the narrow one, the title above them. On
the phone it is one column in the same order.

Two places follow his words over the export's pill text: the settings rows show the current
value (نهاري / ليلي, العربية / English, مفعّل / مقفول) rather than the export's "تبديل" and
"AR / EN", because he asked for the value. "النتائج النهائية" in the matches card is plain
text, not the export's link, since there is no past-match results page to open. The sign-out
button sits at the foot of the phone page only; on the web it lives in the menu under the
avatar, where the export leaves it.

The sound-effects switch stores a preference and nothing plays a sound yet: the app has no
audio at all, so it is a real setting waiting for the first sound.

Picking an avatar is a draft, not a save. The export's picker has no save step of its own, so
the tap writes straight to the account; his call is that the picture changes on screen the
moment he picks one, but nothing reaches the account until he presses حفظ beside the name.
Saving writes the name and the picture together, and the avatar in the app bar picks up the
new picture at that point.

The player's picture in the web app bar is 36, a little under the export's size, because he
asked for it smaller. The phone bar's picture stays at 28: the phone pill is already tight.

The sign-in screen is the export's card: the icon tile, the heading, the two fields with their
icons and the eye, the forgot link beside the password label, the primary button, the "أو"
divider, the Google button, the guest link, and the new-account line under a rule. Before this it
was a plain page with a back header and two stacked buttons, and the email and password were
unlabelled placeholders. The export draws the brand bar above the card and he asked for it gone:
all four account cards (sign-in, create account, forgot, change password) stand on their own with
no site header, so the theme and language switches are not on them either.

The Google button asks Supabase for Google sign-in. It only works once the Google provider is
enabled for the project and the app's address is in its redirect list; until then the button
shows the error Supabase returns. On the web the client reads the tokens the return carries, so
the player who comes back from the consent screen lands on the home page signed in. The card that
sets a new password is the one page the client keeps its hands off, because that card consumes
its own recovery link. On the phone build it says it is web only for now, because the
return trip from Google needs a deep link back into the app.

"نسيت كلمة المرور؟" asks Supabase to mail a recovery link, and the mail's link lands on the card
that sets the new password.

The card has no back arrow, as the export draws it: the browser's back button and the phone's own
back gesture are the way out to the home page.

Heights follow the export's padding for the fields and the Google button; the primary button keeps
the app's 48 so it matches every other primary button.

The create-account card is the export's too: the player's name, the address, the password twice,
the same primary button, the same "أو" rule, Google, the guest way in, and "عندك حساب بالفعل؟
سجّل دخولك" at the foot. The name travels with the sign-up itself, so the row the database writes
for a new account already carries it instead of the player renaming themselves a moment later.

The password card is the export's: the address, "إرسال رابط الاستعادة", and after it is sent the
form gives way to the note on the secondary surface with "إرسال لبريد تاني" under it, exactly the
two states the export's own script switches between. What is still missing is the screen the link
in that mail lands on to set a new password; the design has no screen for it.

The three account cards now share one frame and one field: the brand bar, the centred card with
its icon tile and heading, and the field with the icon on the reading start side and the eye on a
password. They cannot drift apart from each other.

The app's name is العبها! / El3abha! everywhere. The English dictionary used to call it Yalla
Nel3ab, and the app's own name, which the browser tab and the home screen show, was يلا نلعب. The
web tab now follows the language on screen. The project's slug, its deep-link scheme and the
store identifiers were renamed to el3abha too, at his word; the SQL files still carry the old
name in their header comments, which nothing reads.

The change-password card is the export's, and it is where the link in the recovery mail lands:
the address is set as the reset redirect, the card reads the tokens the link carries, drops them
from the address bar so a refresh cannot replay them, and leaves for the home page the moment the
password is saved, at his word, so the export's success note is not shown. The card has no field for the old password, by his call: the player who comes
from a recovery link does not know it, and Supabase does not ask for it, so the export's "كلمة
المرور الحالية" is gone from the card in every case. A link that arrives without a session says it
has expired and offers a new one, which the export has no frame for.

## The home page is the entry

The app opens on the home page, on the phone and on the web, and the welcome screen is gone, at his
word: it made a visitor choose between playing as a guest and signing in before they had seen
anything. The bar's last slot carries "تسجيل الدخول" in the place where a player with an account
has their picture and name, and signing out leaves the player on the home page, signed out.

A visitor with no session only looks: the join field and the create-room button are not drawn for
them, on the phone and on the web, and a link to the room builder or to a room sends them to the
sign-in card. The hero keeps its button and changes it: where a player reads "ابدأ غرفة مع
أصحابك", a visitor reads "سجل الآن والعبها", which opens the sign-in card.

The page starts below the bar with the room the export leaves: 32 under the desktop bar (the
frame's py-8) and 20 on the phone (its pt-5). It used to start flush against the bar, which made the
hero read as glued to it. The side margins are unchanged. Playing starts there, with a real account or with
"العب كضيف", which makes the guest account. A guest is a session like any other, so the room
controls come back for them.

The account page belongs to a player: its tab stays on the phone's bar for a visitor, but tapping
it opens the sign-in card, and so does the address itself. The theme and language switches that
live there ride in the phone's top bar for a visitor, next to تسجيل الدخول; the sound switch waits
in the account page, because the only sounds in the app are in a room.

The one thing the welcome screen did that nothing does now is ask a guest for their name. A guest
starts as "لاعب XXXX" taken from the account id, and the account page is where they change it.

## Leaving a room

Nothing takes a player out of a room by accident any more. The tab bar, the room's own way back, the
round's screen, the Android back button and the browser's back button all ask first, in a dialog with
نعم، اخرج and لا، خليك, and only the yes really leaves: he is taken off the roster the others see, and
then he lands on the page he was headed for. The swipe-back gesture is off on the room and on the
round, because a gesture cannot ask, and closing the tab asks too.

Two limits worth knowing. The results screens are not behind the question yet, so a player can still
walk out of a room from there. And on the web the browser's back button leaves one extra history
entry behind, so a second Back after leaving shows the room page again, which reads as not being in
that room.
## The room lobby

The lobby now follows the room export frame for frame, at both widths. The host's setup takes the
wide column at the start of the page and the invite and the players take the narrow one at its end;
on the phone the same blocks stack, the invite and the players first, then the setup, then the
button that starts the match.

Every player is a row of its own rather than a line in one card, with a state pill on the end of it:
جاهز in the design's green, بيستعد... in its amber. The host's row is drawn the way the export draws
it, with the primary border, the badge on his picture, صاحب الغرفة beside his name and يتحكم في
الإعدادات والطرد under it. The pill on a player's own row is the switch for his state, the host's
included: the design gives every row a pill, and nobody else can set it for him. That was the bug he
reported, and it was not only a missing control. The round function clears everyone's readiness when
a round starts, the room stays "playing" for the whole match, and the ready function refused to run
while it was, so from the second round on nobody could get ready again and the host had no control to
try with. The database function now accepts a ready change in a room that is waiting or playing, and
refuses only a room that is over.

The invite card carries the line under its title, and the code sits in a bordered box with the copy
pill at its end. The categories card shows how many are chosen in a pill at the end of its title row.

Two things the export draws and the app had decided differently, both changed to match: the rounds
count is a minus-and-plus stepper rather than the three-or-five-or-seven row, and the lobby's way out
is the bar's arrow, the tabs and the browser's back, all behind the leave question, because the
export has no خروج link in the lobby.

When أتوبيس is the way the round ends nothing is timing it, so the round length card is not drawn and
its number is not written to the room while that mode is on. The row keeps its height, so the cards
under it do not move when the choice changes.

The start button reads ابدأ اللعب الآن (N لاعبين) with the count, as the export has it. The export
only draws the state where everyone is ready; until they are the button is disabled and the line
under it says the room is waiting for them.

The match stops at the body. The phone keeps the room's own bar, the way back and the title and
nothing else, and the web keeps the site's bar, both as he asked for them; the export's own room
header, with its code pill, its line under the name and its switches, is not used, and neither is the
export's missing bottom bar. The phone's tab bar stays on the lobby and on the round.

## The end of a round

A round ends at its results and nowhere else. There is no "الجولة التالية" there any more: the only
action is العودة للغرفة, which takes the player back to the lobby, where everyone marks himself ready
and the host starts the next round with the room's own button. That is also why the ready pill has to
work there, for the host too.

The last round of a match lands on the same results screen as any other, with one thing added: it is
the only place with النتيجة النهائية beside العودة للغرفة. Nothing jumps to the final results on its
own.

The final results page is still there and is reachable only from that button. Its way out is
العودة للغرفة, so the room stays open for another match; the host's "أغلق الغرفة" action is no longer
drawn there.

## The order of the categories

The categories read in one fixed order everywhere they are drawn, the round's boxes and the lobby's
chips alike: اسم ولد، اسم بنت، حيوان، نبات، جماد، بلد، أكلة، مهنة. A category the host adds himself
comes after those eight, in the order he added them. That order is his, not the export's: a room's
stored list can be in whatever order the host toggled it, and the round's boxes used to follow that.

## Playing a whole match

Found while playing the cycle end to end with two guest accounts in the real
project.

- A match ended one round early: three rounds played two, five played four. The
  first round of a session is stored as round 2 and sets `current_round` to 2,
  and both the score trigger and the results screen compared that counter with
  `rounds_per_match`. The trigger now counts the rounds that actually ended, and
  the results screen compares `round_position` (the round's place in the
  session) with the cap.
- The round results said "مفيش نتائج لسه" ("no results yet, once the round ends
  the ranking shows up here") on a round that had ended where nobody scored.
  The ranking stays empty on purpose - a player with no points is not ranked -
  but the copy now says so instead of claiming the round is still running.
- The room page kept the host's editable setup while a match was running, so
  every tap came back as "حاول تاني" because the database refuses settings
  changes after the start. Mid-match the host now sees the same read-only
  summary the other players see, and the button reads "ابدأ الجولة التالية"
  instead of "ابدأ اللعب الآن".
- The round results screen now refreshes when the round itself changes, not
  only when someone writes an answer, so the ranking appears the moment the
  round ends.

- The final results badge counted the rounds it had against itself ("2/2"), so a
  match that stopped early looked complete. It now reads the rounds played out
  of the match's length ("2/3").

## The screens outside a room

Checked against the exports again: the games library, the profile, and the four
account screens (sign in, sign up, forgot password, change password). The
account screens have no export of their own - the design set stops at the game -
so they were checked against each other and against the app's own card and
button styles, and they agree.

Two places where the profile does not match its export (s13 mobile, s14 and s21
and s28 for the other variants). Neither is changed here, because both are
decisions rather than fixes:

- The export gives the phone's profile a page header that reads "حسابي" with the
  player's avatar in it. The app draws the same app bar it draws on every tab,
  with the gamepad mark and the player's name. The other two tabs have no mobile
  export, so the app bar is the only reference for them, and one tab with a
  different header would be the odd one out.
- The export puts a player tag next to the name ("#EL3-482"). The app has no
  such tag anywhere: it would be a new identifier, made up from the account,
  shown only on this one screen. Worth adding only if he wants a player tag to
  exist.

Everything else in the profile matches: the name field and its save button, the
four avatars to pick from, the three counters in the same order, the three
settings rows, and the last matches with their points and rank line.

- The Google button on sign in and sign up is text only. The account-circle
  glyph it used to carry read as a red X on the dark button, which looks like a
  blocked state rather than a sign-in. The design set has no account screens, so
  there is no mark to match; if he wants the Google mark back it is a small asset.

- The final results has no champion when every player finished on zero: no
  podium, and no row is drawn as the winner. The design set has no such match,
  and the round results already refuse to rank a round nobody scored in. The
  screen says so instead, in the same card the round results use.
