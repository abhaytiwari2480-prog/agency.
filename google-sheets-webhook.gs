/**
 * Aura Thrills — Live Google Sheets / Excel Auto-Sync Webhook
 *
 * SETUP (1 Minute):
 * 1. Open https://sheets.new (creates a new Google Sheet, downloadable as .xlsx anytime).
 * 2. Click Extensions -> Apps Script.
 * 3. Delete any code in Code.gs, paste this entire file, and Save.
 * 4. Click Deploy -> New deployment -> Select type: Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Click Deploy, authorize Google account access, and copy the Web App URL (ends in /exec).
 * 6. Share that /exec URL in chat (or put it in VITE_GOOGLE_SHEET_WEBHOOK_URL).
 */

var SPREADSHEET_ID = '1W_SXFl3OBb-T619HU6Vc85C_V9wKxAceF4T6ijH9qWs';

var HEADERS = [
  'Day',
  'Date',
  'Time (IST)',
  'Form / Lead Type',
  'Name',
  'Phone / Contact',
  'Email',
  'Destination / Package',
  'People / Group Size',
  'Additional Details'
];

function ensureSheetHeaders(sheet) {
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    var headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#0F172A');
    headerRange.setFontColor('#FFFFFF');
    sheet.setFrozenRows(1);
    sheet.autoResizeColumns(1, HEADERS.length);
  }
}

function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, message: 'Aura Thrills Google Sheet Webhook Active' }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    var raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    var data = JSON.parse(raw);

    var ss = SpreadsheetApp.getActiveSpreadsheet() || SpreadsheetApp.openById(SPREADSHEET_ID);

    // Master Sheet with all leads (Date, Day & Time included in every row)
    var masterSheet = ss.getSheetByName('All Leads (Live)') || ss.insertSheet('All Leads (Live)');
    ensureSheetHeaders(masterSheet);

    var now = new Date();
    var dayStr = data.day || Utilities.formatDate(now, 'Asia/Kolkata', 'EEEE');
    var dateStr = data.date || Utilities.formatDate(now, 'Asia/Kolkata', 'dd/MM/yyyy');
    var timeStr = (data.time || Utilities.formatDate(now, 'Asia/Kolkata', 'hh:mm a')).toUpperCase();

    var row = [
      dayStr,
      dateStr,
      timeStr,
      data.lead_type || '',
      data.name || '',
      data.phone || '',
      data.email || '',
      data.destination || '',
      data.people_group || '',
      data.details || ''
    ];
    masterSheet.appendRow(row);

    // Ensure Date & Time (IST) columns always show DD/MM/YYYY and hh:mm AM/PM (not 24-hour time)
    var lastRow = masterSheet.getLastRow();
    if (lastRow >= 2) {
      masterSheet.getRange(2, 3, lastRow - 1, 1).setNumberFormat('hh:mm AM/PM');
    }

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
