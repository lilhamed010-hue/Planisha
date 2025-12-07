/*
Google Apps Script Web App endpoint

Paste this code into a new Google Apps Script project (bound to a Spreadsheet or standalone).
Set `SHEET_ID` (or leave blank to use the active spreadsheet when script is bound).

Behavior:
- Expects POST JSON payload with fields: user_id, date (yyyy-mm-dd), study_minutes, habits (array or object), secret (optional)
- Optionally checks a secret token against a script property called 'GAS_SECRET' if set
- Appends a row for each request: [timestamp, user_id, date, study_minutes, habits_json]
- Returns JSON {status: 'ok'} or {status:'error', message:'...'}

Security & CORS:
- Prefer calling this endpoint from your bot/backend (server -> Apps Script).
- If calling from front-end directly, you may encounter cross-origin (CORS) restrictions. Refer to the setup notes.
*/

// --- CONFIG ---
var SHEET_ID = 'PUT_SPREADSHEET_ID_HERE'; // Replace: spreadsheet ID OR leave '' to use active spreadsheet (if script is bound)
var SHEET_NAME = 'StudyData';
// If you want to require a shared secret, set it via Project Properties (Script Properties) with key 'GAS_SECRET'.
// var SECRET = 'hardcode-if-you-like-but-better-use-script-properties';

// --- IMPLEMENTATION ---

function _getSpreadsheet() {
  if (SHEET_ID && SHEET_ID !== 'PUT_SPREADSHEET_ID_HERE') {
    return SpreadsheetApp.openById(SHEET_ID);
  }
  return SpreadsheetApp.getActiveSpreadsheet();
}

function _getSecret() {
  return PropertiesService.getScriptProperties().getProperty('GAS_SECRET');
}

function _ensureHeader(sheet) {
  var header = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0] || [];
  if (!header || header[0] !== 'timestamp') {
    var headers = ['timestamp', 'user_id', 'date', 'study_minutes', 'habits_json'];
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  }
}

function _safeStringify(v) {
  try { return JSON.stringify(v); } catch (e) { return String(v); }
}

function doPost(e) {
  try {
    var contents = e.postData && e.postData.contents ? e.postData.contents : null;
    var payload = {};
    if (contents) {
      try { payload = JSON.parse(contents); } catch (err) { payload = {}; }
    } else if (e.parameter) {
      // fallback: form-encoded parameters
      payload = e.parameter;
    }

    // Secret validation (recommended)
    var requiredSecret = _getSecret();
    if (requiredSecret) {
      var provided = payload.secret || (e.parameter && e.parameter.secret) || null;
      if (!provided || provided !== requiredSecret) {
        return ContentService
          .createTextOutput(JSON.stringify({status:'error', message: 'Unauthorized: invalid secret'}))
          .setMimeType(ContentService.MimeType.JSON);
      }
    }

    var user_id = payload.user_id || (payload.user && payload.user.id) || payload.userId || null;
    var dateStr = payload.date || (payload.date_iso) || Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
    var study_minutes = payload.study_minutes || payload.studyMinutes || 0;
    var habits = payload.habits || payload.habit || null;

    // Open sheet and ensure header
    var ss = _getSpreadsheet();
    if (!ss) {
      return ContentService
        .createTextOutput(JSON.stringify({status:'error', message: 'Spreadsheet not available; set SHEET_ID or bind script to spreadsheet'}))
        .setMimeType(ContentService.MimeType.JSON);
    }

    var sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    _ensureHeader(sheet);

    var timestamp = new Date();
    var habits_json = habits ? _safeStringify(habits) : '';

    sheet.appendRow([timestamp, user_id, dateStr, Number(study_minutes), habits_json]);

    var result = {status: 'ok'};
    return ContentService
      .createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({status:'error', message: String(err)}))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// Lightweight GET to test that the endpoint is reachable
function doGet(e) {
  return ContentService
    .createTextOutput(JSON.stringify({status: 'ok', message: 'Apps Script endpoint alive'}))
    .setMimeType(ContentService.MimeType.JSON);
}

// Optional helper for script editor: set the secret via running this function once inside the editor.
function setScriptSecret(secret) {
  if (!secret) throw new Error('Provide a secret string');
  PropertiesService.getScriptProperties().setProperty('GAS_SECRET', secret);
}

// Optional: convenience to print the web app URL (only inside the editor logs)
function logWebAppUrlHint() {
  Logger.log('Deploy > New deployment > Select type "Web app". Choose "Anyone" and click Deploy. Copy the URL shown in the dialog.');
}
