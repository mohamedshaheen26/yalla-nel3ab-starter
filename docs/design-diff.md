# Stitch parity check (mobile, 390px)

Compared every built screen against the Stitch mobile exports, dark and light:
s05 (room, light), s06 (game, light), s23 (room, host, dark), s24 (room, player, dark),
s25 (game, dark), s26 (round results), s27 (final results), s28 (profile).

## Fixed in this pass

**Game screen** (`src/features/game/GameView.tsx`)
- One top bar: exit at the right, round pill, theme toggle, EN, amber timer pill, teal
  "أتوبيس!" button at the left. The old version had a plain header, a full-width
  "أتوبيس!" button at the bottom, a friends-progress panel and a scoring note that the
  design does not have; both are gone.
- Letter card: letter tile at the right, "حرف الجولة الحالية" + "حرف الحاء (ح)" in the
  middle, "5/6 مكتمل" at the left. Letter names come from `src/lib/letters.ts`.
- One card per box: label at the right, green check when filled, "مطلوب" + primary
  border when empty, full-width input underneath.

## Open deviations (mobile)

**Room (s05, s23, s24)**
1. Header: design has back arrow + two-line title at the right, and a room-code chip,
   EN pill and theme icon at the left. The app has back + title + subtitle + a refresh
   icon. No code chip, EN or theme in the header.
2. Invite card: design shows "ادعُ أصحابك", a small "كود الغرفة" label above a large
   primary-coloured mono code, and an "انسخ الرابط" pill with a copy icon at the left.
   The app has a share icon in the title row, the hint sentence, the code in a dashed
   box and a wide copy button.
3. Player rows: design has the avatar at the right (the host's ringed in primary), the
   name with a filled "صاحب الغرفة" pill beside it, and the ready pill at the left; the
   host's whole row is outlined in primary. The app puts the host on a second line, has
   no row outline, and adds a kick icon the design does not have (needs a decision:
   keep the icon or drop the only way to remove a player).
4. Player count: design shows "4/8" in a filled primary pill on the card's left edge.
   The app shows a small badge in the section header.
5. Round duration: design gives it its own card, "مدة الجولة (ث)", with a large centred
   number between + and −. The app has it as a row inside the host-controls card.
6. "عدد الجولات" (rounds per match) exists in the design and has no column in the
   schema. Needs a migration plus the end-of-match rule; blocked on that.
7. End mode: design's title row carries a small "تحكم صاحب الغرفة" label at the left and
   the three choices are equal cards with the icon above the label, active one outlined
   in primary. The app uses a segmented control with hint sentences.
8. Categories: design titles the card "تخصيص الفئات" with a "6 مختارة" badge on the left.
   The app is close but adds a hint line above the chips.
9. Player view (s24): design shows "إعدادات المضيف" with large numbers and lock icons;
   the app shows read-only badges.

**Round results (s26)**
1. Podium: three cards, first place centred with a primary border and a larger avatar,
   "الأول" / "الثاني" / "الثالث" pills, the score in large primary mono, a rank badge on
   the avatar. The app renders rows instead.
2. Answers card: design has player tabs (كريم (أنت) / ندى / يوسف / سلمى) that show one
   player's answers at a time, each row with a points chip at the left ("10+", "5+"), and
   a "45+" badge in the card header. The app stacks every player's answers.

**Final results (s27)**
1. Same podium, with a "البطل" pill on the winner.
2. The totals table: "مجموع الجولات (5 جولات)" with a "المجموع" chip, five per-round score
   chips plus the total per row (winner row pink, others green). The app's rows are
   simpler.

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
