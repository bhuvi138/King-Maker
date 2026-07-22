/**
 * TECH QUIZ 2026 — Google Sheets backend
 *
 * SETUP:
 * 1. Create a new Google Sheet (any name).
 * 2. Extensions > Apps Script.
 * 3. Delete any placeholder code and paste this entire file in.
 * 4. Change RESET_SECRET below to match the ADMIN_PASSWORD in quiz.html
 *    (or leave both as "techquiz2026" if you haven't changed it).
 * 5. Click Deploy > New deployment.
 *    - Type: "Web app"
 *    - Execute as: "Me"
 *    - Who has access: "Anyone"
 * 6. Authorize when prompted (click through the "unsafe" warning — it's your own script).
 * 7. Copy the Web app URL it gives you (ends in /exec).
 * 8. Paste that URL into SHEET_WEBAPP_URL near the top of quiz.html's <script> section.
 *
 * If you edit this code later, you must create a NEW VERSION under
 * Deploy > Manage deployments > Edit (pencil icon) > Version: New version > Deploy,
 * otherwise your changes won't take effect on the existing URL.
 */

const SHEET_NAME = 'Responses';
const RESET_SECRET = 'techquiz2026'; // should match ADMIN_PASSWORD in quiz.html

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(['ID', 'Name', 'College', 'Score', 'Total', 'Percent', 'TimeTakenSec', 'SubmittedAt']);
  }
  return sheet;
}

function doGet(e) {
  const action = (e.parameter.action || 'list');
  const sheet = getSheet_();

  if (action === 'reset') {
    if (e.parameter.secret !== RESET_SECRET) {
      return json_({ ok: false, error: 'unauthorized' });
    }
    const lastRow = sheet.getLastRow();
    if (lastRow > 1) {
      sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).clearContent();
    }
    return json_({ ok: true });
  }

  // default: list all entries
  const rows = sheet.getDataRange().getValues();
  rows.shift(); // drop header row
  const entries = rows
    .filter(r => r[0])
    .map(r => ({
      id: r[0],
      name: r[1],
      college: r[2],
      score: r[3],
      total: r[4],
      pct: r[5],
      timeSec: r[6],
      submittedAt: r[7]
    }));
  return json_(entries);
}

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const sheet = getSheet_();
    sheet.appendRow([
      data.id, data.name, data.college, data.score, data.total, data.pct, data.timeSec, data.submittedAt
    ]);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
