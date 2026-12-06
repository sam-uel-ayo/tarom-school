// ============================================================
// TAROM PRIVATE SCHOOL — APPS SCRIPT
// ============================================================
// HOW TO DEPLOY:
// 1. Open your Google Sheet
// 2. Go to Extensions → Apps Script
// 3. In the editor, delete everything in the default Code.gs
// 4. For each .gs file in the appscript/ folder:
//    - Click the + button next to "Files" in the left sidebar
//    - Choose "Script" and name it exactly as the filename (without .gs)
//    - Paste the file contents in
// 5. Click Deploy → New Deployment → Web App
//    - Execute as: Me
//    - Who has access: Anyone
// 6. Click Authorize → allow permissions Google requests
// 7. Copy the Web App URL
//    → paste into .env.local as APPS_SCRIPT_URL (no NEXT_PUBLIC prefix)
// 8. Also paste the same URL into Vercel environment variables as APPS_SCRIPT_URL
// ============================================================

const SHEET_ID = SpreadsheetApp.getActiveSpreadsheet().getId();
const DRIVE_FOLDER_ID = '1xrTfpfFp-89qAw_8kA-OPASlOUNrN468';
const SCHOOL_NAME = 'Tarom Private School';
const SCHOOL_ADDRESS = 'Zone 6, Agodongbo Area, Araromi, Oyo';
const SCHOOL_PHONE = '+234 803 379 8232';
const SCHOOL_EMAIL = 'taromprivateschool@gmail.com';
const SCHOOL_LOGO_URL = 'https://drive.google.com/uc?id=1YCoRe5yFoNYuAqVARWkluIZwKn5ZCLaU';
const SCHOOL_PRIMARY_COLOR = '#006400';
const SCHOOL_SECONDARY_COLOR = '#FFD700';
const SESSION = '2026/2027';

const TERM_SHEETS = {
  1: 'Term1_Results',
  2: 'Term2_Results',
  3: 'Term3_Results'
};

function onOpen() {
  const ui = SpreadsheetApp.getUi();
  ui.createMenu('Tarom Portal')
    .addItem('Compute Results', 'computeResults')
    .addItem('Refresh Published Data', 'refreshPublishedData')
    .addSeparator()
    .addItem('Archive & Start New Session', 'archiveAndRolloverSession')
    .addToUi();
}

/**
 * Handles GET requests (Read / Action operations)
 */
function doGet(e) {
  try {
    const action = e.parameter.action;
    let result;

    if (action === 'getStudents') {
      result = getStudents();
    } else if (action === 'getResults') {
      result = getResults(e.parameter.term);
    } else if (action === 'getSubjects') {
      result = getSubjects();
    } else if (action === 'getSummaries') {
      result = getSummaries();
    } else if (action === 'getFeeItems') {
      result = getFeeItems(
        e.parameter.term,
        e.parameter.className,
        e.parameter.includeInactive === 'true',
        e.parameter.exactClass === 'true'
      );
    } else if (action === 'compute') {
      result = computeResults();
    } else if (action === 'generatePDF') {
      result = generatePDF(e.parameter.studentId, Number(e.parameter.term));
    } else if (action === 'generateAllPDFs') {
      result = generateAllPDFs(Number(e.parameter.term));
    } else if (action === 'refreshPublished') {
      result = refreshPublishedData();
    } else if (action === 'debugSheet') {
      result = debugSheet(e.parameter.sheetName);
    } else {
      result = { success: false, error: 'Unknown action: ' + action };
    }

    return ContentService
      .createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ success: false, error: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * Handles POST requests (Write operations)
 */
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const action = data.action;
    let result;

    if (action === 'saveResults') {
      result = saveResults(data);
    } else if (action === 'deleteSubjectResult') {
      result = deleteSubjectResult(data);
    } else if (action === 'saveStudent') {
      result = saveStudent(data);
    } else if (action === 'saveComments') {
      result = saveComments(data);
    } else if (action === 'saveFeeItems') {
      result = saveFeeItems(data);
    } else if (action === 'archiveAndRollover') {
      result = archiveAndRolloverSession(data);
    } else {
      result = { success: false, error: 'Unknown action: ' + action };
    }

    return ContentService
      .createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ success: false, error: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
