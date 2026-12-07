// Every anonymous user is created as "Guest", which makes players impossible to
// tell apart on the results screen. Give each guest a stable, readable name
// derived from their user id and store it on their profile.
export function guestDisplayName(userId: string) {
  return `لاعب ${userId.slice(-4).toUpperCase()}`;
}
