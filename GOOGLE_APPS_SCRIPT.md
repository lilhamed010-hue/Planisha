Google Apps Script Web App — setup & usage

This document explains how to deploy the provided `apps_script_code.gs` and use it to write user activity into a Google Sheet.

1) Create (or open) the Google Sheet
- Create a new Google Spreadsheet or open an existing one.
- Copy the spreadsheet ID from the URL: `https://docs.google.com/spreadsheets/d/<SPREADSHEET_ID>/edit`.

2) Create the Apps Script project
- In the Google Sheet, go to Extensions → Apps Script (this creates a bound script).
- Or go to https://script.google.com and create a new standalone project (if you prefer a standalone script).

3) Paste the code
- Replace the default `Code.gs` contents with the contents of `apps_script_code.gs` (from this repo).
- Update the top of the file:
  - Set `SHEET_ID` to your `<SPREADSHEET_ID>` OR leave it blank when using a bound script (the code will use the active spreadsheet).
  - Optionally change `SHEET_NAME`.

4) (Optional but recommended) Set a secret token
- In the Apps Script Editor: go to `Project Settings` > `Script properties` (or `File` → `Project properties` → `Script properties`) and add a key `GAS_SECRET` with a random secret value.
- Alternatively, run the `setScriptSecret('my-secret')` function once from the editor (select function and Run) to store it.

5) Deploy the web app
- Click `Deploy` → `New deployment`.
- For `Select type`, choose `Web app`.
- Description: e.g., `Planisha sheet writer`.
- Execute as: `Me` (or your account) — this controls which account accesses the spreadsheet.
- Who has access: choose `Anyone` or `Anyone with Google account` or `Anyone, even anonymous` depending on your use-case.
  - If you expect calls from your bot server, choose `Anyone, even anonymous` for easiest access (but secure with `GAS_SECRET`).
- Click `Deploy` and copy the `Web app` URL shown — this is your endpoint.

6) Example POST payloads
- Minimal JSON (from bot/server):

```json
{
  "secret": "<your_secret>",
  "user_id": 12345678,
  "date": "2025-12-07",
  "study_minutes": 45,
  "habits": {"reading": true, "exercise": false}
}
```

- Example curl (server/bot):
```bash
curl -X POST '<YOUR_WEBAPP_URL>' \
  -H 'Content-Type: application/json' \
  -d '{"secret":"YOUR_SECRET","user_id":123,"date":"2025-12-07","study_minutes":30}'
```

7) Example Node.js (server/bot) POST
```js
const fetch = require('node-fetch');

await fetch('<YOUR_WEBAPP_URL>', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ secret: 'YOUR_SECRET', user_id: 123, date: '2025-12-07', study_minutes: 25 })
});
```

8) Example Bot (send data from bot to Apps Script)
- Use your bot server to forward data after you receive a WebApp initData or when a user interacts.
- This avoids browser CORS issues and keeps the secret safe.

9) Important notes: CORS and browser POSTs
- If you attempt to POST directly from a browser to the Apps Script web app, you may encounter CORS preflight issues since Apps Script doesn't provide full custom CORS headers in the response.
- Recommended patterns:
  - Have your bot/server forward the request to the Apps Script (server -> Apps Script). The server can call Apps Script with curl/fetch.
  - Or deploy a small server-side endpoint (Express or Cloud Function) that accepts the browser POST and forwards it to Apps Script.

10) Debugging
- Use `Stackdriver` (Logs) inside the Apps Script editor: `Executions` or `Logger.log` to inspect function runs.
- Check spreadsheet rows to ensure data is appended.

11) Data structure in sheet
- The script creates a sheet named `StudyData` (or your chosen `SHEET_NAME`) and ensures a header row:
  - `timestamp`, `user_id`, `date`, `study_minutes`, `habits_json`

12) Security
- ALWAYS use a secret (GAS_SECRET) if you set your web app to `Anyone, even anonymous`.
- Do NOT put your GAS secret into client-side JS; keep it on bot/server.
- Prefer sending data from your bot/server.

13) Next steps (optional)
- Add server-side validation of Telegram `initData` (signed string) before forwarding.
- Extend Apps Script to aggregate daily totals, compute streaks, or generate reports in additional sheets.

References
- Apps Script Web Apps: https://developers.google.com/apps-script/guides/web
- Spreadsheet Service: https://developers.google.com/apps-script/reference/spreadsheet
- Telegram Web Apps (initData validation): https://core.telegram.org/bots/webapps#checking-authentication
