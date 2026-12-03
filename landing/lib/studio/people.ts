// The website's accounts, as the People page of the Blog studio reads and
// changes them. This file runs in the browser, as the signed-in person.
//
// Every account has a record in the "users" collection of the database, under
// the account's own id. The People page changes one thing in such a record:
// whether the account may use the Blog studio. See ./access.ts for the rule.
//
// For whoever locks the database down: this page needs the rules to let a
// person with access read the whole "users" collection and change the fields
// "studioAccess" and "type" of any record in it, and to let nobody else
// change those two fields, their own record included.

import { collection, doc, getDoc, getDocs, updateDoc } from "firebase/firestore/lite";
import { blogDb } from "@/lib/blog/firebase";
import { canUseStudio, STUDIO_ACCESS_FIELD } from "./access";

export type Person = {
  id: string;
  name: string;
  email: string;
  photoUrl: string;
  // May this account use the Blog studio?
  access: boolean;
};

const USERS = "users";

function asText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

// What to call an account on screen: its name, or else its email address.
export function personLabel(person: Person): string {
  return person.name || person.email || "This account";
}

// Every account: the ones with access first, then by name.
export async function listPeople(): Promise<Person[]> {
  const snapshot = await getDocs(collection(blogDb, USERS));
  const people: Person[] = snapshot.docs.map((record) => {
    const data = record.data();
    const fullName = [asText(data.firstName), asText(data.lastName)].filter(Boolean).join(" ");
    return {
      id: record.id,
      name: asText(data.display_name) || fullName,
      email: asText(data.email),
      photoUrl: asText(data.photoURL),
      access: canUseStudio(data),
    };
  });
  return people.sort((a, b) => {
    const accessFirst = Number(b.access) - Number(a.access);
    return accessFirst || personLabel(a).localeCompare(personLabel(b), "en", { sensitivity: "base" });
  });
}

// Lets an account use the Blog studio. Nothing else in its record is touched.
export async function giveAccess(id: string): Promise<void> {
  await updateDoc(doc(blogDb, USERS, id), { [STUDIO_ACCESS_FIELD]: true });
}

// Takes the access away again.
export async function removeAccess(id: string): Promise<void> {
  const ref = doc(blogDb, USERS, id);
  const change: Record<string, string | boolean> = { [STUDIO_ACCESS_FIELD]: false };
  // Before the People page existed, access was given by setting the record's
  // type to "admin". Taking the access away has to undo that as well.
  // "inspector" is the type every new account gets when it signs up, and the
  // one the dashboard expects of an ordinary account.
  const record = await getDoc(ref);
  if (record.data()?.type === "admin") change.type = "inspector";
  await updateDoc(ref, change);
}
