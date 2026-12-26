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

    // 1. Master Sheet with all leads day-by-day
    var masterSheet = ss.getSheetByName('All Leads (Live)') || ss.insertSheet('All Leads (Live)');
    ensureSheetHeaders(masterSheet);

    var row = [
      data.day || '',
      data.date || '',
      data.time || '',
      data.lead_type || '',
      data.name || '',
      data.phone || '',
      data.email || '',
      data.destination || '',
      data.people_group || '',
      data.details || ''
    ];
    masterSheet.appendRow(row);

    // 2. Separate Daily Sheet Tab (e.g. "2026-12-11 (Fri)") for instant day-wise breakdown
    var tabName = ((data.iso_date || data.date || 'Today') + ' (' + (data.day_short || data.day || '') + ')').substring(0, 95);
    var daySheet = ss.getSheetByName(tabName) || ss.insertSheet(tabName);
    ensureSheetHeaders(daySheet);
    daySheet.appendRow(row);

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
