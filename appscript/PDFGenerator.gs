/**
 * Generates a PDF report card for a single student and term, saves it to Drive,
 * and updates the Term_Summaries sheet with the URL.
 */
function generatePDF(studentId, termNumber) {
  try {
    const studentIdStr = String(studentId).trim();
    
    // 1. Fetch Student Bio
    const students = getStudents();
    const student = students.find(s => s.studentId === studentIdStr);
    if (!student) {
      return { success: false, error: 'Student not found: ' + studentId };
    }

    // 2. Fetch Results for this Student & Term
    const results = getResults(termNumber).filter(r => r.studentId === studentIdStr);
    
    // 3. Fetch Summary for this Student & Term
    const summaries = getSummaries();
    const summary = summaries.find(s => s.studentId === studentIdStr && s.term === termNumber) || {
      totalScore: 0,
      numberOfSubjects: 0,
      averageScore: 0,
      overallPosition: '',
      timesPresent: 0,
      timesOpened: 0,
      teacherComment: '',
      principalComment: ''
    };

    // 4. Build Report Card HTML
    const htmlContent = buildReportCardHTML(student, results, summary, termNumber);

    // 5. Setup target folder path: Root Drive Folder -> Tarom Results -> 2025-2026 -> Term{N}
    const rootFolder = DriveApp.getFolderById(DRIVE_FOLDER_ID);
    const taromResultsFolder = getOrCreateSubFolder(rootFolder, 'Tarom Results');
    const sessionFolder = getOrCreateSubFolder(taromResultsFolder, SESSION.replace('/', '-'));
    const termFolder = getOrCreateSubFolder(sessionFolder, 'Term' + termNumber);

    // 6. Save as PDF
    const fileName = studentIdStr + '_' + student.fullName.replace(/[^a-zA-Z0-9]/g, '_') + '_Term' + termNumber + '_' + SESSION.replace('/', '-');
    const pdfUrl = htmlToPdf(htmlContent, fileName, termFolder);

    // 7. Update Term_Summaries Sheet with PDF URL and Timestamp
    updateSummaryPdfDetails(studentIdStr, termNumber, pdfUrl);

    return { success: true, url: pdfUrl, studentId: studentIdStr, term: termNumber };
  } catch (error) {
    return { success: false, error: error.toString() };
  }
}

/**
 * Generates PDFs for all students for a specific term
 */
function generateAllPDFs(termNumber) {
  try {
    const students = getStudents();
    const generated = [];

    students.forEach(s => {
      const result = generatePDF(s.studentId, termNumber);
      if (result.success) {
        generated.push({ studentId: s.studentId, url: result.url });
      }
    });

    return { success: true, generated: generated };
  } catch (error) {
    return { success: false, error: error.toString() };
  }
}

/**
 * Converts HTML content to PDF and saves it in the specified folder.
 * Returns the viewable URL of the PDF.
 */
function htmlToPdf(htmlContent, fileName, folder) {
  // Create a temporary HTML file
  const tempFile = folder.createFile(fileName + '.html', htmlContent, MimeType.HTML);
  const pdfBlob = tempFile.getAs(MimeType.PDF);
  
  // Create PDF file in the same folder
  const pdfFile = folder.createFile(pdfBlob).setName(fileName + '.pdf');
  
  // Clean up temporary HTML file
  tempFile.setTrashed(true);
  
  // Set permissions: Anyone with the link can view
  pdfFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  
  return pdfFile.getUrl();
}

/**
 * Helper to recursively find or create a subdirectory by name
 */
function getOrCreateSubFolder(parentFolder, folderName) {
  const folders = parentFolder.getFoldersByName(folderName);
  if (folders.hasNext()) {
    return folders.next();
  } else {
    return parentFolder.createFolder(folderName);
  }
}

/**
 * Updates PDF link and timestamp columns in Term_Summaries tab
 */
function updateSummaryPdfDetails(studentId, term, pdfUrl) {
  const sheet = getSheetByName('Term_Summaries');
  const range = sheet.getDataRange();
  const values = range.getValues();
  const timestamp = new Date();

  let updated = false;

  for (let i = 1; i < values.length; i++) {
    if (String(values[i][0]).trim() === studentId && Number(values[i][1]) === term) {
      sheet.getRange(i + 1, 11).setValue(pdfUrl); // Column K (11)
      sheet.getRange(i + 1, 12).setValue(timestamp); // Column L (12)
      updated = true;
      break;
    }
  }

  // If summary row doesn't exist, create it
  if (!updated) {
    sheet.appendRow([
      studentId,
      term,
      0, 0, 0, '', // computed stats
      0, 0, // Attendance
      '', '', // Comments
      pdfUrl,
      timestamp
    ]);
  }
}

/**
 * Build the styled HTML template for report card
 */
function buildReportCardHTML(student, results, summary, termNumber) {
  const termNames = { 1: 'First Term', 2: 'Second Term', 3: 'Third Term' };
  const termName = termNames[termNumber] || 'Academic Term';
  
  // Table rows for subjects
  let subjectRowsHtml = '';
  results.forEach((r, index) => {
    const bgColor = index % 2 === 0 ? '#ffffff' : '#f9f9f9';
    const sigImg = r.signatureBase64 
      ? `<img src="data:image/png;base64,${r.signatureBase64}" style="max-height: 25px; max-width: 80px; vertical-align: middle;" />`
      : `<span style="font-size: 10px; color: #888; font-style: italic;">N/A</span>`;

    subjectRowsHtml += `
      <tr style="background-color: ${bgColor}; text-align: center; border-bottom: 1px solid #ddd;">
        <td style="padding: 8px; font-weight: bold; text-align: left; border: 1px solid #ccc;">${r.subject}</td>
        <td style="padding: 8px; border: 1px solid #ccc;">${r.test}</td>
        <td style="padding: 8px; border: 1px solid #ccc;">${r.note}</td>
        <td style="padding: 8px; border: 1px solid #ccc;">${r.assignment}</td>
        <td style="padding: 8px; border: 1px solid #ccc; font-weight: bold; color: #555;">${r.caTotal}</td>
        <td style="padding: 8px; border: 1px solid #ccc;">${r.exam}</td>
        <td style="padding: 8px; border: 1px solid #ccc; font-weight: bold; color: ${SCHOOL_PRIMARY_COLOR};">${r.total}</td>
        <td style="padding: 8px; border: 1px solid #ccc; font-weight: bold;">${r.grade}</td>
        <td style="padding: 8px; border: 1px solid #ccc; font-size: 11px;">${r.remark}</td>
        <td style="padding: 8px; border: 1px solid #ccc; font-weight: 500;">${r.subjectPosition}</td>
        <td style="padding: 4px 8px; border: 1px solid #ccc;">${sigImg}</td>
      </tr>
    `;
  });

  // Calculate signature base64 check for teacher
  const lastResultWithSig = results.find(r => r.signatureBase64);
  const teacherSignatureBase64 = lastResultWithSig ? lastResultWithSig.signatureBase64 : '';
  const teacherSigHtml = teacherSignatureBase64 
    ? `<img src="data:image/png;base64,${teacherSignatureBase64}" style="max-height: 45px; max-width: 130px; display: block; margin: 0 auto 5px auto;" />`
    : `<div style="height: 45px;"></div>`;

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Academic Report Card</title>
  <style>
    @page {
      size: A4;
      margin: 15mm;
    }
    body {
      font-family: 'Arial', sans-serif;
      color: #333;
      margin: 0;
      padding: 0;
      font-size: 12px;
      line-height: 1.4;
    }
  </style>
</head>
<body>

  <!-- Report Header Card -->
  <div style="border: 2px solid ${SCHOOL_PRIMARY_COLOR}; padding: 15px; border-radius: 4px; margin-bottom: 15px; background: #fff;">
    <table style="width: 100%; border-collapse: collapse; margin-bottom: 10px;">
      <tr>
        <td style="width: 80px; vertical-align: top; padding-right: 15px;">
          <img src="${SCHOOL_LOGO_URL}" style="max-height: 75px; max-width: 75px; object-fit: contain;" alt="Logo" />
        </td>
        <td style="vertical-align: top;">
          <h1 style="margin: 0 0 4px 0; color: ${SCHOOL_PRIMARY_COLOR}; font-size: 20px; font-weight: 900; letter-spacing: 0.5px;">${SCHOOL_NAME.toUpperCase()}</h1>
          <p style="margin: 0 0 2px 0; font-size: 11px; color: #555; font-style: italic;">${SCHOOL_ADDRESS}</p>
          ${SCHOOL_PHONE ? `<p style="margin: 0; font-size: 11px; color: #555;"><b>Tel:</b> ${SCHOOL_PHONE} | <b>Email:</b> ${SCHOOL_EMAIL}</p>` : ''}
        </td>
        <td style="text-align: right; vertical-align: top; width: 150px;">
          <div style="background-color: ${SCHOOL_PRIMARY_COLOR}; color: #fff; padding: 6px 10px; border-radius: 3px; display: inline-block; font-size: 11px; font-weight: bold; border-bottom: 2px solid ${SCHOOL_SECONDARY_COLOR};">
            SESSION: ${SESSION}
          </div>
          <div style="font-size: 13px; font-weight: bold; margin-top: 8px; color: #444;">
            ${termName.toUpperCase()} REPORT
          </div>
        </td>
      </tr>
    </table>

    <div style="border-top: 2px solid ${SCHOOL_SECONDARY_COLOR}; padding-top: 10px; margin-top: 5px;">
      <h3 style="margin: 0 0 8px 0; text-align: center; color: ${SCHOOL_PRIMARY_COLOR}; font-size: 12px; font-weight: bold; letter-spacing: 1px;">STUDENT PROFILE</h3>
      <table style="width: 100%; border-collapse: collapse; font-size: 11px;">
        <tr>
          <td style="padding: 4px 0; width: 14%; color: #666;"><b>Name:</b></td>
          <td style="padding: 4px 0; width: 36%; font-size: 12px; font-weight: bold; color: #111;">${student.fullName}</td>
          <td style="padding: 4px 0; width: 14%; color: #666;"><b>Admission No:</b></td>
          <td style="padding: 4px 0; width: 36%; font-weight: bold;">${student.admissionNumber}</td>
        </tr>
        <tr>
          <td style="padding: 4px 0; color: #666;"><b>Class:</b></td>
          <td style="padding: 4px 0; font-weight: bold;">${student.className}</td>
          <td style="padding: 4px 0; color: #666;"><b>Gender:</b></td>
          <td style="padding: 4px 0;">${student.gender}</td>
        </tr>
        <tr>
          <td style="padding: 4px 0; color: #666;"><b>No. of Subjects:</b></td>
          <td style="padding: 4px 0; font-weight: bold;">${summary.numberOfSubjects || results.length}</td>
          <td style="padding: 4px 0; color: #666;"><b>Attendance:</b></td>
          <td style="padding: 4px 0; font-weight: bold;">${summary.timesPresent} / ${summary.timesOpened} days</td>
        </tr>
      </table>
    </div>
  </div>

  <!-- Subject Results Table -->
  <table style="width: 100%; border-collapse: collapse; font-size: 11px; margin-bottom: 15px; border: 1px solid #ccc;">
    <thead>
      <tr style="background-color: ${SCHOOL_PRIMARY_COLOR}; color: #ffffff; text-align: center;">
        <th style="padding: 8px 10px; text-align: left; width: 25%; font-weight: bold; border: 1px solid #ccc;">SUBJECT</th>
        <th style="padding: 8px 5px; width: 7%; font-weight: bold; border: 1px solid #ccc;">TEST<br/><span style="font-weight:normal; font-size:9px;">(15)</span></th>
        <th style="padding: 8px 5px; width: 7%; font-weight: bold; border: 1px solid #ccc;">NOTE<br/><span style="font-weight:normal; font-size:9px;">(15)</span></th>
        <th style="padding: 8px 5px; width: 7%; font-weight: bold; border: 1px solid #ccc;">ASGN<br/><span style="font-weight:normal; font-size:9px;">(10)</span></th>
        <th style="padding: 8px 5px; width: 7%; font-weight: bold; border: 1px solid #ccc;">CA<br/><span style="font-weight:normal; font-size:9px;">(40)</span></th>
        <th style="padding: 8px 5px; width: 7%; font-weight: bold; border: 1px solid #ccc;">EXAM<br/><span style="font-weight:normal; font-size:9px;">(60)</span></th>
        <th style="padding: 8px 5px; width: 7%; font-weight: bold; border: 1px solid #ccc;">TOTAL<br/><span style="font-weight:normal; font-size:9px;">(100)</span></th>
        <th style="padding: 8px 5px; width: 7%; font-weight: bold; border: 1px solid #ccc;">GRADE</th>
        <th style="padding: 8px 10px; width: 12%; font-weight: bold; border: 1px solid #ccc;">REMARK</th>
        <th style="padding: 8px 5px; width: 8%; font-weight: bold; border: 1px solid #ccc;">POS.</th>
        <th style="padding: 8px 5px; width: 12%; font-weight: bold; border: 1px solid #ccc;">SIGN.</th>
      </tr>
    </thead>
    <tbody>
      ${subjectRowsHtml}
    </tbody>
  </table>

  <!-- Term Summary Metrics -->
  <div style="background-color: #f1f8f1; border: 1px solid ${SCHOOL_PRIMARY_COLOR}; padding: 10px 15px; border-radius: 4px; margin-bottom: 15px;">
    <table style="width: 100%; border-collapse: collapse; text-align: center; font-size: 12px;">
      <tr>
        <td style="width: 33.3%; padding: 4px; border-right: 1px solid #ccc;">
          <span style="color: #666; font-size: 10px; text-transform: uppercase;">Total Score</span><br/>
          <b style="font-size: 15px; color: ${SCHOOL_PRIMARY_COLOR};">${summary.totalScore}</b>
        </td>
        <td style="width: 33.3%; padding: 4px; border-right: 1px solid #ccc;">
          <span style="color: #666; font-size: 10px; text-transform: uppercase;">Term Average</span><br/>
          <b style="font-size: 15px; color: ${SCHOOL_PRIMARY_COLOR};">${summary.averageScore}%</b>
        </td>
        <td style="width: 33.3%; padding: 4px;">
          <span style="color: #666; font-size: 10px; text-transform: uppercase;">Overall Position</span><br/>
          <b style="font-size: 15px; color: ${SCHOOL_PRIMARY_COLOR};">${summary.overallPosition || 'N/A'}</b>
        </td>
      </tr>
    </table>
  </div>

  <!-- Grading Key -->
  <div style="border: 1px dashed #bbb; padding: 6px 10px; border-radius: 3px; margin-bottom: 15px; font-size: 9.5px; text-align: center; color: #555; background: #fafafa;">
    <b style="color: #333;">GRADING SCALE:</b> &nbsp;
    A1 (70-100) Excellent &bull; 
    B2 (65-69) Very Good &bull; 
    B3 (60-64) Good &bull; 
    C4 (55-59) Above Average &bull; 
    C5 (50-54) Average &bull; 
    D7 (45-49) Pass &bull; 
    E8 (40-44) Poor &bull; 
    F9 (0-39) Fail
  </div>

  <!-- Comments and Remarks -->
  <table style="width: 100%; border-collapse: collapse; font-size: 11px; margin-bottom: 25px;">
    <tr>
      <td style="width: 50%; padding-right: 8px; vertical-align: top;">
        <div style="border: 1px solid #ccc; padding: 8px; border-radius: 4px; height: 75px; background: #fff;">
          <span style="font-weight: bold; color: ${SCHOOL_PRIMARY_COLOR}; font-size: 10px; text-transform: uppercase;">Class Teacher's Remark:</span>
          <p style="margin: 4px 0 0 0; font-style: italic; line-height: 1.3; color: #333;">
            ${summary.teacherComment || 'No comment provided.'}
          </p>
        </div>
      </td>
      <td style="width: 50%; padding-left: 8px; vertical-align: top;">
        <div style="border: 1px solid #ccc; padding: 8px; border-radius: 4px; height: 75px; background: #fff;">
          <span style="font-weight: bold; color: ${SCHOOL_PRIMARY_COLOR}; font-size: 10px; text-transform: uppercase;">Principal's Remark:</span>
          <p style="margin: 4px 0 0 0; font-style: italic; line-height: 1.3; color: #333;">
            ${summary.principalComment || 'No comment provided.'}
          </p>
        </div>
      </td>
    </tr>
  </table>

  <!-- Footer Signatures -->
  <table style="width: 100%; border-collapse: collapse; text-align: center; font-size: 11px; margin-top: 15px;">
    <tr>
      <td style="width: 33%; vertical-align: bottom;">
        ${teacherSigHtml}
        <div style="border-top: 1px solid #333; width: 80%; margin: 0 auto 3px auto;"></div>
        <b>Class Teacher's Signature</b>
      </td>
      <td style="width: 34%; vertical-align: bottom;">
        <div style="height: 40px; margin-bottom: 5px; font-family: monospace; font-size: 8px; color: #aaa;">
          [ SCHOOL STAMP ]
        </div>
        <div style="border-top: 1px dashed #888; width: 60%; margin: 0 auto 3px auto;"></div>
        <b>School Stamp / Seal</b>
      </td>
      <td style="width: 33%; vertical-align: bottom;">
        <div style="height: 45px; display: flex; flex-direction: column; justify-content: flex-end; align-items: center; margin-bottom: 5px;">
          <span style="font-family: 'Courier New', Courier, monospace; font-size: 11px; font-weight: bold; border: 1px solid #aaa; padding: 2px 6px; border-radius: 2px; color: #555; background: #fdfdfd;">Tarom Admin</span>
        </div>
        <div style="border-top: 1px solid #333; width: 80%; margin: 0 auto 3px auto;"></div>
        <b>Principal's Signature</b>
      </td>
    </tr>
  </table>

</body>
</html>
  `;
}
