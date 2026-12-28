# RSVP Website

A simple RSVP website that collects:
- Attendee's **name**
- Whether they will **attend** (yes/no)
- If yes, **how many adults** (including themselves) and **how many kids** are coming

The site is hosted for free on **GitHub Pages**. Responses are saved to a **Google Sheet** via a **Google Apps Script** web app — no server required.

---

## Architecture

```
Visitor fills form (GitHub Pages)
        ↓
public/script.js  →  POST  →  Google Apps Script Web App
                                        ↓
                              Appends row to Google Sheet
```

---

## Deployment Guide

### Step 1 — Set up Google Sheets

1. Go to [sheets.google.com](https://sheets.google.com) and create a new spreadsheet.
2. Name it **RSVP Responses**.
3. In **Row 1**, add these headers:

| A         | B    | C         | D      | E      | F    |
|-----------|------|-----------|--------|--------|------|
| Timestamp | Name | Attending | Guests | Adults | Kids |

`Guests` holds the total (`Adults + Kids`); `Adults` and `Kids` are optional extra columns if you redeploy `Code.gs`.

### Step 2 — Deploy Google Apps Script

1. In the sheet, click **Extensions → Apps Script**.
2. Delete all existing code and paste the contents of `Code.gs` (see below).
3. Click **Deploy → New deployment**.
4. Click the ⚙️ gear icon → select **Web app**.
5. Set:
   - **Execute as**: Me
   - **Who has access**: Anyone
6. Click **Deploy** and copy the **Web App URL**.

### Step 3 — Add your Web App URL to the project

Open `public/script.js` and replace the placeholder:

```js
const APPS_SCRIPT_URL = 'YOUR_GOOGLE_APPS_SCRIPT_URL_HERE';
```

With your actual URL:

```js
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec';
```

### Step 4 — Add your invitation image

Place your invitation image inside the `public/image/` folder.
The filename must match what is in `public/index.html`:

```html
<img src="image/Pasni.png" ... />
```

### Step 5 — Push to GitHub and enable GitHub Pages

```bash
git add .
git commit -m "Deploy RSVP site to GitHub Pages"
git push
```

Then in your GitHub repo:
1. Go to **Settings → Pages**.
2. Under **Source**, select **Deploy from a branch**.
3. Choose branch: `main` (or `master`) and folder: `/ (root)` or `/docs`.

> **Note:** GitHub Pages serves from the repo root by default. Since your site files are inside `public/`, you have two options:
> - Move `index.html`, `script.js`, `styles.css`, and the `image/` folder to the **repo root**.
> - Or set the Pages source folder to `/public` if your plan supports it (requires GitHub Actions for full control).

The easiest approach is to move the `public/` contents to the repo root before pushing.

### Step 6 — Visit your live site

Your site will be live at:
```
https://YOUR_GITHUB_USERNAME.github.io/YOUR_REPO_NAME/
```

---

## Google Apps Script (`Code.gs`)

Paste this into your Apps Script editor:

```javascript
const SHEET_NAME = 'Sheet1';

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.tryLock(10000);

  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
    const data = JSON.parse(e.postData.contents);

    const name      = (data.name || '').toString().trim();
    const attending = (data.attending === true || data.attending === 'true' || data.attending === 'yes');
    const adults    = attending ? (parseInt(data.adults, 10) || 1) : 0;
    const kids      = attending ? (parseInt(data.kids, 10) || 0) : 0;
    const guests    = attending ? (parseInt(data.guests, 10) || adults + kids) : 0;

    if (!name) {
      return ContentService
        .createTextOutput(JSON.stringify({ error: 'Name is required.' }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    // Update existing row if name already submitted (case-insensitive)
    const rows = sheet.getDataRange().getValues();
    let existingRow = -1;
    for (let i = 1; i < rows.length; i++) {
      if (rows[i][1] && rows[i][1].toString().toLowerCase() === name.toLowerCase()) {
        existingRow = i + 1;
        break;
      }
    }

    const timestamp = new Date().toISOString();
    const rowData   = [timestamp, name, attending ? 'Yes' : 'No', guests, adults, kids];

    if (existingRow > 0) {
      sheet.getRange(existingRow, 1, 1, 6).setValues([rowData]);
    } else {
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

function doGet(e) {
  return ContentService
    .createTextOutput(JSON.stringify({ status: 'RSVP endpoint is live.' }))
    .setMimeType(ContentService.MimeType.JSON);
}
```

---

## Project Structure

```
.
├── index.html         # RSVP form page
├── script.js          # Frontend form logic → posts to Google Apps Script
├── styles.css         # Styling
├── image/
│   └── *.png          # Invitation image
├── Code.gs            # Google Apps Script source (paste into Apps Script editor)
├── .gitignore
└── README.md
```

---

## Local Development

Since the site is now pure static HTML/CSS/JS, you can preview it locally by simply opening `index.html` in your browser, or using any static file server:

```bash
npx serve .
```

Note: the form will POST to Google Apps Script as long as `APPS_SCRIPT_URL` is set in `script.js`.

---

## Customization

- Edit `public/index.html` to change the event title, copy, or image.
- Edit `public/styles.css` to change colors and fonts.
- Edit `Code.gs` in Apps Script to add extra fields (e.g. phone number, dietary restrictions).
