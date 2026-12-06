// Receives RSVPs and wishes from the invitation and forwards them to the Google Apps Script
// web app, which writes them into the "RSVP" and "Wishes" sheets.
// GOOGLE_SCRIPT_URL in the environment overrides the built-in URL below.

import { NextResponse } from "next/server";
import { invitation } from "../../data";

const DEFAULT_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbyfp7kbifPcPnJLdEUMju1QWHJPFoC08BwsHdv-AXGpUSMWVr4bTXGxJUUZgMkJbK5D/exec";

const text = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");

export async function POST(req: Request) {
  const scriptUrl = process.env.GOOGLE_SCRIPT_URL || DEFAULT_SCRIPT_URL;
  if (!scriptUrl) {
    return NextResponse.json({ ok: false, error: "Submissions are not configured yet." }, { status: 503 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const invitedAs = text(body.invitedAs, 80);
  let payload: Record<string, unknown>;

  if (body.type === "rsvp") {
    const name = text(body.name, 100);
    if (!name || typeof body.attending !== "boolean") {
      return NextResponse.json({ ok: false, error: "Please fill in your name and attendance." }, { status: 400 });
    }
    const guests = body.attending ? Math.min(invitation.maxGuests, Math.max(1, Math.floor(Number(body.guests) || 1))) : 0;
    payload = { type: "rsvp", name, attending: body.attending, guests, invitedAs };
  } else if (body.type === "wish") {
    const name = text(body.name, 100);
    const message = typeof body.message === "string" ? body.message.trim().slice(0, 1000) : "";
    if (!name || !message) {
      return NextResponse.json({ ok: false, error: "Please add your name and a wish." }, { status: 400 });
    }
    payload = { type: "wish", name, message, invitedAs };
  } else {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  try {
    const res = await fetch(scriptUrl, {
      method: "POST",
      // text/plain keeps Apps Script happy; it parses e.postData.contents itself
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ ...payload, secret: process.env.GOOGLE_SCRIPT_SECRET || "" }),
      redirect: "follow",
      cache: "no-store",
    });
    const result = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
    if (!res.ok || !result?.ok) {
      console.error("Google Script rejected submission:", res.status, result);
      return NextResponse.json({ ok: false, error: "Could not save right now. Please try again." }, { status: 502 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Google Script request failed:", err);
    return NextResponse.json({ ok: false, error: "Could not save right now. Please try again." }, { status: 502 });
  }
}
