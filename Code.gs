// Code.gs
// Google Apps Script backend for the RSVP website.
// Deploy this as a Web App (Execute as: Me, Who has access: Anyone).
// Paste this entire file into the Apps Script editor at:
//   Google Sheet → Extensions → Apps Script

const SHEET_NAME = 'Sheet1';

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.tryLock(10000);

  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
    const data = JSON.parse(e.postData.contents);

    const name      = (data.name      || '').toString().trim();
    const attending = (data.attending === true || data.attending === 'true' || data.attending === 'yes');
    const adults    = attending ? (parseInt(data.adults, 10) || 1) : 0;
    const kids      = attending ? (parseInt(data.kids, 10) || 0) : 0;
    const guests    = attending ? (parseInt(data.guests, 10) || adults + kids) : 0;

    if (!name) {
      return ContentService
        .createTextOutput(JSON.stringify({ error: 'Name is required.' }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    // Check if name already exists (case-insensitive) — update row if so
    const rows = sheet.getDataRange().getValues();
    let existingRow = -1;
    for (let i = 1; i < rows.length; i++) {
      if (rows[i][1] && rows[i][1].toString().toLowerCase() === name.toLowerCase()) {
        existingRow = i + 1; // Sheets rows are 1-indexed
        break;
      }
    }

    const timestamp = new Date().toISOString();
    const rowData   = [timestamp, name, attending ? 'Yes' : 'No', guests, adults, kids];

    if (existingRow > 0) {
      // Update existing entry
      sheet.getRange(existingRow, 1, 1, 6).setValues([rowData]);
    } else {
      // Append new entry
      sheet.appendRow(rowData);
    }

    return ContentService
      .createTextOutput(JSON.stringify({ message: 'RSVP saved successfully!' }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ error: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

// Simple health-check — visiting the URL in a browser will return this
function doGet(e) {
  return ContentService
    .createTextOutput(JSON.stringify({ status: 'RSVP endpoint is live.' }))
    .setMimeType(ContentService.MimeType.JSON);
}
