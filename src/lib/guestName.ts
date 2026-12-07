// Every anonymous user is created as "Guest", which makes players impossible to
// tell apart on the results screen. Give each guest a stable, readable name and
// store it on their profile.
//
// Digits only, and the same word in both languages: the name is data, not copy,
// so it should read the same whether the app is in Arabic or in English. Five
// digits keep two guests in one room from landing on the same name.
export function guestDisplayName(userId: string) {
  let hash = 0;

  for (let index = 0; index < userId.length; index += 1) {
    hash = (hash * 31 + userId.charCodeAt(index)) >>> 0;
  }

  return `guest${String(hash % 100000).padStart(5, "0")}`;
}
