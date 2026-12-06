# Wedding Invitation — Nimesh & Samindi

Next.js 15 + Tailwind CSS v4 + Framer Motion digital wedding invitation.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Edit the content

All names, dates, events, venue, dress code, contacts and photos are in `app/data.ts`.
Images live in `public/photos` and `public/eucalyptus-seal`.

## Personalised links

Open `/admin` to generate a guest link (`/{guest name}`) and the WhatsApp message.

## RSVP & wishes → Google Sheets

1. Open the spreadsheet → Extensions → Apps Script, paste `google-apps-script/Code.gs`.
2. Deploy → New deployment → Web app (Execute as **Me**, access **Anyone**), copy the `/exec` URL.
3. The web-app URL is built into `app/api/submit/route.ts`; set `GOOGLE_SCRIPT_URL` only to override it.

The `RSVP` and `Wishes` sheets are created with headers on the first submission.
Wishes are only stored in the sheet; they are not shown on the invitation.
