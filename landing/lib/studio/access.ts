// Who may use the Blog studio.
//
// The website used to sort its accounts into "admin", "inspector" and
// "customer". Those categories belonged to the old inspector service, which was
// retired in November 2026, and they no longer mean anything on the website.
// One question is left: may this account use the Blog studio?
//
// The answer is yes when the account's record in the "users" collection has
//
//   studioAccess: true    set on the People page of the Blog studio, or
//   type: "admin"         how access was given before the People page existed
//
// The second form is still honoured, so nobody lost access when the People
// page arrived. Giving access never touches "type": the dashboard still reads
// that field, and an account keeps working there exactly as before.
//
// For whoever locks the database down: the published rules for the blog
// collections, and for the "blog" folder in Storage, still ask only for
// type "admin". That goes unnoticed while the database is wide open, as it
// was in December 2026. Once it is locked, those rules have to ask the
// question above, or a person who was given access on the People page can
// open the studio and then cannot save anything.

export const STUDIO_ACCESS_FIELD = "studioAccess";

export function canUseStudio(record: object | null | undefined): boolean {
  if (!record) return false;
  const fields = record as Record<string, unknown>;
  return fields[STUDIO_ACCESS_FIELD] === true || fields.type === "admin";
}
