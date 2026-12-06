// Guest-name helpers shared by the /admin link generator and the personalised /{guest} page.

import { invitation } from "./data";

export const PREFIXES = ["Mr.", "Mrs.", "Miss", "Mr. & Mrs.", "Family", "Dear"] as const;
export type Prefix = (typeof PREFIXES)[number];

export const MAX_GUEST_NAME = 80;

/** Trims and collapses whitespace, and drops a leading "Dear" so it can never be doubled. */
export function cleanName(raw: string) {
  return raw
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^dear\s+/i, "")
    .slice(0, MAX_GUEST_NAME);
}

/**
 * Combines prefix + name into the name shown on the invitation.
 * "Dear" is a message-style option only: it yields the bare name, and the
 * greeting adds the single "Dear".
 */
export function displayName(prefix: Prefix, rawName: string) {
  const name = cleanName(rawName);
  if (!name) return "";
  // don't repeat a prefix the admin already typed (e.g. "Mr." + "Mr. Sanjaya")
  const already = (p: string) => name.toLowerCase().startsWith(p.toLowerCase() + " ");
  switch (prefix) {
    case "Family":
      return /\band family$/i.test(name) ? name : `${name} and Family`;
    case "Dear":
      return name;
    default:
      return already(prefix) ? name : `${prefix} ${name}`;
  }
}

export const greeting = (name: string) => `Dear ${name} ❤️`;

/** The personalised link: {baseURL}/{display name, URL-encoded}. */
export function guestLink(baseUrl: string, name: string) {
  return `${baseUrl.replace(/\/+$/, "")}/${encodeURIComponent(name)}`;
}

export function whatsappMessage(name: string, link: string) {
  return `${greeting(name)}

With joyful hearts, we warmly invite you to celebrate one of the most special days of our lives as we begin our journey together.

Please view our wedding invitation and all the event details through the link below 🌐:

${link}

Your presence would truly mean the world to us, and we would be honored to celebrate this beautiful moment together.

With love,
❤️ ${invitation.groom} & ${invitation.bride}`;
}

/** Reads the guest name back out of the URL segment. Returns "" if it's unusable. */
export function nameFromSegment(segment: string) {
  let s = segment;
  // Next may hand us the segment still encoded; decode it once, safely
  if (/%[0-9a-f]{2}/i.test(s)) {
    try {
      s = decodeURIComponent(s);
    } catch {
      /* keep as-is */
    }
  }
  return s.replace(/[\u0000-\u001f\u007f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, MAX_GUEST_NAME);
}
