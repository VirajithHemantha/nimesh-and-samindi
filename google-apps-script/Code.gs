/**
 * Nimesh & Samindi — RSVP + Wishes → Google Sheets
 *
 * Paste this whole file into Extensions → Apps Script (Code.gs) of the spreadsheet,
 * then Deploy → New deployment → Web app (Execute as: Me, Who has access: Anyone).
 * The "RSVP" and "Wishes" sheets (with headers) are created automatically.
 */

const SPREADSHEET_ID = '1MU7FxwxlMFXPNlVSgE4wDuBGhV2s4C8uL40JSfOQ38Y';
const TIMEZONE = 'Asia/Colombo';

// Optional: set the same value as GOOGLE_SCRIPT_SECRET in the website's environment.
// Leave empty ('') to disable the check.
const SHARED_SECRET = '';

const SHEETS = {
  rsvp: {
    name: 'RSVP',
    headers: ['Timestamp', 'Name', 'Attending', 'No. of Guests', 'Invited As'],
    widths: [170, 220, 110, 120, 220],
  },
  wish: {
    name: 'Wishes',
    headers: ['Timestamp', 'Name', 'Wish', 'Invited As'],
    widths: [170, 220, 480, 220],
  },
};

/** Health check: open the web-app URL in a browser to confirm it is live. */
function doGet() {
  return json_({ ok: true, message: 'Wedding RSVP & Wishes endpoint is running.' });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);

    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    if (SHARED_SECRET && data.secret !== SHARED_SECRET) {
      return json_({ ok: false, error: 'Unauthorized' });
    }

    const config = SHEETS[data.type];
    if (!config) return json_({ ok: false, error: 'Unknown submission type' });

    const sheet = getOrCreateSheet_(config);
    const timestamp = Utilities.formatDate(new Date(), TIMEZONE, 'yyyy-MM-dd HH:mm:ss');

    let row;
    if (data.type === 'rsvp') {
      const name = clean_(data.name, 100);
      if (!name || typeof data.attending !== 'boolean') return json_({ ok: false, error: 'Missing fields' });
      const guests = data.attending ? Math.max(1, Math.min(20, parseInt(data.guests, 10) || 1)) : 0;
      row = [timestamp, name, data.attending ? 'Yes' : 'No', guests, clean_(data.invitedAs, 80)];
    } else {
      const name = clean_(data.name, 100);
      const message = clean_(data.message, 1000, true);
      if (!name || !message) return json_({ ok: false, error: 'Missing fields' });
      row = [timestamp, name, message, clean_(data.invitedAs, 80)];
    }

    sheet.appendRow(row);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/** Returns the named sheet, creating it with a styled, frozen header row if needed. */
function getOrCreateSheet_(config) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = ss.getSheetByName(config.name);
  if (!sheet) sheet = ss.insertSheet(config.name);

  if (sheet.getLastRow() === 0) {
    const header = sheet.getRange(1, 1, 1, config.headers.length);
    header
      .setValues([config.headers])
      .setFontWeight('bold')
      .setFontColor('#FFFFFF')
      .setBackground('#4A6151')
      .setHorizontalAlignment('center');
    sheet.setFrozenRows(1);
    config.widths.forEach(function (w, i) {
      sheet.setColumnWidth(i + 1, w);
    });
    if (config.name === 'Wishes') sheet.getRange('C:C').setWrap(true);
  }
  return sheet;
}

/** Trims/limits text and neutralises spreadsheet formulas (=, +, -, @). */
function clean_(value, max, keepNewlines) {
  let s = value == null ? '' : String(value);
  s = keepNewlines ? s.replace(/\r\n?/g, '\n').trim() : s.replace(/\s+/g, ' ').trim();
  s = s.slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/** Optional: run once from the editor to create both sheets and approve permissions. */
function setup() {
  getOrCreateSheet_(SHEETS.rsvp);
  getOrCreateSheet_(SHEETS.wish);
}
