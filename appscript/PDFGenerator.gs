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

    // 3. Determine Target Term and Target Class for Next Term Fees
    // Term 1 -> Next Term 2 (same class)
    // Term 2 -> Next Term 3 (same class)
    // Term 3 -> Next Term 1 of next session (promoted class)
    let targetTerm = termNumber + 1;
    let targetClass = student.className;
    if (termNumber === 3) {
      targetTerm = 1;
      targetClass = getNextClass(student.className);
    }
    
    // Fetch Fee Items for targetTerm and targetClass (active only)
    const allFeeItems = getFeeItems(targetTerm, targetClass);
    const feeItems = allFeeItems.filter(f => f.active);

    // 4. Fetch Prior Term Results if Term >= 2 for Session Average computation
    let term1Results = [];
    let term2Results = [];
    if (termNumber >= 2) {
      term1Results = getResults(1).filter(r => r.studentId === studentIdStr);
    }
    if (termNumber >= 3) {
      term2Results = getResults(2).filter(r => r.studentId === studentIdStr);
    }

    // 5. Fetch Summary for this Student & Term
    const summaries = getSummaries();
    const summary = summaries.find(s => s.studentId === studentIdStr && s.term === termNumber) || {
      totalScore: 0,
      numberOfSubjects: 0,
      averageScore: 0,
      overallPosition: '',
      timesPresent: 0,
      timesOpened: 0,
      teacherComment: '',
      principalComment: '',
      nextTermBegins: ''
    };

    const nextTermBegins = summary.nextTermBegins || '';

    // 6. Build Report Card HTML
    const htmlContent = buildReportCardHTML(
      student,
      results,
      summary,
      termNumber,
      feeItems,
      term1Results,
      term2Results,
      nextTermBegins,
      targetTerm,
      targetClass
    );

    // 7. Setup target folder path: Root Drive Folder -> Tarom Results -> 2025-2026 -> Term{N}
    const rootFolder = DriveApp.getFolderById(DRIVE_FOLDER_ID);
    const taromResultsFolder = getOrCreateSubFolder(rootFolder, 'Tarom Results');
    const sessionFolder = getOrCreateSubFolder(taromResultsFolder, SESSION.replace('/', '-'));
    const termFolder = getOrCreateSubFolder(sessionFolder, 'Term' + termNumber);

    // 8. Save as PDF
    const fileName = studentIdStr + '_' + student.fullName.replace(/[^a-zA-Z0-9]/g, '_') + '_Term' + termNumber + '_' + SESSION.replace('/', '-');
    const pdfUrl = htmlToPdf(htmlContent, fileName, termFolder);

    // 9. Update Term_Summaries Sheet with PDF URL and Timestamp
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
  const tempFile = folder.createFile(fileName + '.html', htmlContent, MimeType.HTML);
  const pdfBlob = tempFile.getAs(MimeType.PDF);
  
  const pdfFile = folder.createFile(pdfBlob).setName(fileName + '.pdf');
  
  tempFile.setTrashed(true);
  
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
      timestamp,
      '' // Next Term Begins (Col M)
    ]);
  }
}

/**
 * Build the styled HTML template for report card
 */
function buildReportCardHTML(student, results, summary, termNumber, feeItems, term1Results, term2Results, nextTermBegins, targetTerm, targetClass) {
  const termNames = { 1: 'First Term', 2: 'Second Term', 3: 'Third Term' };
  const termName = termNames[termNumber] || 'Academic Term';
  const targetTermTitle = termNames[targetTerm] || ('Term ' + targetTerm);
  
  // Calculate Session Average for each result row if Term >= 2
  const showSessionAvg = termNumber >= 2;

  let subjectRowsHtml = '';
  results.forEach((r, index) => {
    const bgColor = index % 2 === 0 ? '#ffffff' : '#f9f9f9';
    const sigImg = r.signatureBase64 
      ? `<img src="data:image/png;base64,${r.signatureBase64}" style="max-height: 25px; max-width: 80px; vertical-align: middle;" />`
      : `<span style="font-size: 10px; color: #888; font-style: italic;">N/A</span>`;

    let sessionAvgTd = '';
    if (showSessionAvg) {
      const matchSubjectName = (name1, name2) => String(name1).toLowerCase().trim() === String(name2).toLowerCase().trim();
      let sessionAvgVal = '—';

      if (termNumber === 2) {
        const t1 = (term1Results || []).find(res => matchSubjectName(res.subject, r.subject));
        if (t1 && t1.total !== undefined && t1.total !== null) {
          sessionAvgVal = ((Number(t1.total) + Number(r.total)) / 2).toFixed(1);
        }
      } else if (termNumber === 3) {
        const t1 = (term1Results || []).find(res => matchSubjectName(res.subject, r.subject));
        const t2 = (term2Results || []).find(res => matchSubjectName(res.subject, r.subject));
        
        const totals = [Number(r.total)];
        if (t1 && t1.total !== undefined && t1.total !== null) totals.push(Number(t1.total));
        if (t2 && t2.total !== undefined && t2.total !== null) totals.push(Number(t2.total));

        const sum = totals.reduce((acc, val) => acc + val, 0);
        sessionAvgVal = (sum / totals.length).toFixed(1);
      }

      sessionAvgTd = `<td style="padding: 8px 5px; border: 1px solid #ccc; font-weight: bold; color: #006400;">${sessionAvgVal}</td>`;
    }

    subjectRowsHtml += `
      <tr style="background-color: ${bgColor}; text-align: center; border-bottom: 1px solid #ddd;">
        <td style="padding: 8px; font-weight: bold; text-align: left; border: 1px solid #ccc;">${r.subject}</td>
        <td style="padding: 8px; border: 1px solid #ccc;">${r.test}</td>
        <td style="padding: 8px; border: 1px solid #ccc;">${r.note}</td>
        <td style="padding: 8px; border: 1px solid #ccc;">${r.assignment}</td>
        <td style="padding: 8px; border: 1px solid #ccc; font-weight: bold; color: #555;">${r.caTotal}</td>
        <td style="padding: 8px; border: 1px solid #ccc;">${r.exam}</td>
        <td style="padding: 8px; border: 1px solid #ccc; font-weight: bold; color: ${SCHOOL_PRIMARY_COLOR};">${r.total}</td>
        ${sessionAvgTd}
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

  // Fees block calculation
  const hasFees = feeItems && feeItems.length > 0;
  const feeTotal = hasFees ? feeItems.reduce((sum, item) => sum + (Number(item.amount) || 0), 0) : 0;

  const phoneEmailLine = (SCHOOL_PHONE || SCHOOL_EMAIL)
    ? `Tel: ${SCHOOL_PHONE || 'N/A'} | Email: ${SCHOOL_EMAIL || 'N/A'}`
    : `Tel: 0800-TAROM-SCH | Email: info@tarom-school.com`;

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Student Academic Report Card</title>
  <style>
    @page {
      size: A4;
      margin: 12mm 15mm;
    }
    body {
      font-family: Arial, sans-serif;
      color: #333;
      margin: 0;
      padding: 0;
      font-size: 11px;
      line-height: 1.4;
    }
  </style>
</head>
<body>

  <!-- Diagonal Watermark -->
  <div style="position: fixed; top: 40%; left: 50%; transform: translate(-50%, -50%) rotate(-45deg); font-size: 54px; font-family: Georgia, serif; color: rgba(0, 100, 0, 0.06); font-weight: bold; letter-spacing: 8px; white-space: nowrap; z-index: 0; pointer-events: none; user-select: none;">
    TAROM PRIVATE SCHOOL
  </div>

  <div style="position: relative; z-index: 1;">

    <!-- Report Header Box -->
    <div style="border: 2px solid ${SCHOOL_PRIMARY_COLOR}; padding: 12px 15px; border-radius: 4px; margin-bottom: 12px; background: #fff;">
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 8px;">
        <tr>
          <td style="width: 80px; vertical-align: top; text-align: left;">
            <img src="${SCHOOL_LOGO_URL}" style="max-height: 75px; max-width: 80px; object-fit: contain;" alt="Logo" />
          </td>
          <td style="text-align: center; vertical-align: top; padding: 0 10px;">
            <div style="font-family: Georgia, 'Times New Roman', serif; font-size: 22px; font-weight: bold; letter-spacing: 1.5px; color: ${SCHOOL_PRIMARY_COLOR}; text-transform: uppercase;">
              ${SCHOOL_NAME}
            </div>
            <div style="font-family: Georgia, serif; font-size: 11px; color: ${SCHOOL_PRIMARY_COLOR}; font-style: italic; margin-top: 3px;">
              ${SCHOOL_ADDRESS}
            </div>
            <div style="font-family: Arial, sans-serif; font-size: 11px; color: ${SCHOOL_PRIMARY_COLOR}; margin-top: 3px;">
              ${phoneEmailLine}
            </div>
          </td>
          <td style="width: 80px;"></td>
        </tr>
      </table>

      <div style="border-top: 1px solid ${SCHOOL_PRIMARY_COLOR}; margin: 8px 0;"></div>

      <div style="text-align: center; margin-bottom: 10px;">
        <div style="font-family: Arial, sans-serif; font-size: 13px; font-weight: bold; letter-spacing: 2px; text-transform: uppercase; color: #333;">
          STUDENT ACADEMIC REPORT CARD
        </div>
        <div style="font-family: Arial, sans-serif; font-size: 11px; font-weight: normal; color: #444; margin-top: 2px;">
          ${termName} Report - Session ${SESSION}
        </div>
      </div>

      <!-- Student Profile Block -->
      <table style="width: 100%; border-collapse: collapse; font-size: 11px; font-family: Arial, sans-serif; line-height: 1.6;">
        <tr>
          <td style="padding: 2px 0; width: 50%;"><b>Name:</b> ${student.fullName}</td>
          <td style="padding: 2px 0; width: 50%;"><b>Admission No:</b> ${student.admissionNumber}</td>
        </tr>
        <tr>
          <td style="padding: 2px 0;"><b>Class:</b> ${student.className}</td>
          <td style="padding: 2px 0;"><b>Gender:</b> ${student.gender}</td>
        </tr>
        <tr>
          <td style="padding: 2px 0;"><b>Next Term Begins:</b> ${nextTermBegins || 'N/A'}</td>
          <td style="padding: 2px 0;"><b>Times Present:</b> ${summary.timesPresent} / ${summary.timesOpened}</td>
        </tr>
        <tr>
          <td style="padding: 2px 0;"><b>No. of Subjects:</b> ${summary.numberOfSubjects || results.length}</td>
          <td style="padding: 2px 0;"><b>Overall Position:</b> ${summary.overallPosition || 'N/A'}</td>
        </tr>
      </table>
    </div>

    <!-- Subject Results Table -->
    <table style="width: 100%; border-collapse: collapse; font-size: 11px; margin-bottom: 12px; border: 1px solid #ccc;">
      <thead>
        <tr style="background-color: ${SCHOOL_PRIMARY_COLOR}; color: #ffffff; text-align: center;">
          <th style="padding: 7px 8px; text-align: left; font-weight: bold; border: 1px solid #ccc;">SUBJECT</th>
          <th style="padding: 7px 4px; width: 6%; font-weight: bold; border: 1px solid #ccc;">TEST<br/><span style="font-weight:normal; font-size:8.5px;">(15)</span></th>
          <th style="padding: 7px 4px; width: 6%; font-weight: bold; border: 1px solid #ccc;">NOTE<br/><span style="font-weight:normal; font-size:8.5px;">(15)</span></th>
          <th style="padding: 7px 4px; width: 6%; font-weight: bold; border: 1px solid #ccc;">ASS<br/><span style="font-weight:normal; font-size:8.5px;">(10)</span></th>
          <th style="padding: 7px 4px; width: 6%; font-weight: bold; border: 1px solid #ccc;">CA<br/><span style="font-weight:normal; font-size:8.5px;">(40)</span></th>
          <th style="padding: 7px 4px; width: 6%; font-weight: bold; border: 1px solid #ccc;">EXAM<br/><span style="font-weight:normal; font-size:8.5px;">(60)</span></th>
          <th style="padding: 7px 4px; width: 7%; font-weight: bold; border: 1px solid #ccc;">TOTAL<br/><span style="font-weight:normal; font-size:8.5px;">(100)</span></th>
          ${showSessionAvg ? `<th style="padding: 7px 4px; width: 9%; font-weight: bold; border: 1px solid #ccc;">SESSION<br/><span style="font-weight:normal; font-size:8.5px;">AVG</span></th>` : ''}
          <th style="padding: 7px 4px; width: 6%; font-weight: bold; border: 1px solid #ccc;">GRADE</th>
          <th style="padding: 7px 6px; width: 11%; font-weight: bold; border: 1px solid #ccc;">REMARK</th>
          <th style="padding: 7px 4px; width: 7%; font-weight: bold; border: 1px solid #ccc;">POS.</th>
          <th style="padding: 7px 4px; width: 10%; font-weight: bold; border: 1px solid #ccc;">SIGN.</th>
        </tr>
      </thead>
      <tbody>
        ${subjectRowsHtml}
      </tbody>
    </table>

    <!-- Term Summary Metrics -->
    <div style="background-color: #f1f8f1; border: 1px solid ${SCHOOL_PRIMARY_COLOR}; padding: 8px 12px; border-radius: 4px; margin-bottom: 12px;">
      <table style="width: 100%; border-collapse: collapse; text-align: center; font-size: 11px;">
        <tr>
          <td style="width: 33.3%; padding: 3px; border-right: 1px solid #ccc;">
            <span style="color: #666; font-size: 9.5px; text-transform: uppercase;">Total Score</span><br/>
            <b style="font-size: 14px; color: ${SCHOOL_PRIMARY_COLOR};">${summary.totalScore}</b>
          </td>
          <td style="width: 33.3%; padding: 3px; border-right: 1px solid #ccc;">
            <span style="color: #666; font-size: 9.5px; text-transform: uppercase;">Term Average</span><br/>
            <b style="font-size: 14px; color: ${SCHOOL_PRIMARY_COLOR};">${summary.averageScore}%</b>
          </td>
          <td style="width: 33.3%; padding: 3px;">
            <span style="color: #666; font-size: 9.5px; text-transform: uppercase;">Overall Position</span><br/>
            <b style="font-size: 14px; color: ${SCHOOL_PRIMARY_COLOR};">${summary.overallPosition || 'N/A'}</b>
          </td>
        </tr>
      </table>
    </div>

    <!-- Grading Scale Key & Explanations -->
    <div style="border: 1px dashed #bbb; padding: 6px 10px; border-radius: 3px; margin-bottom: 12px; font-size: 9px; text-align: center; color: #555; background: #fafafa;">
      <b style="color: #333;">GRADING SCALE:</b> &nbsp;
      A1 (70-100) Excellent &bull; 
      B2 (65-69) Very Good &bull; 
      B3 (60-64) Good &bull; 
      C4 (55-59) Above Average &bull; 
      C5 (50-54) Average &bull; 
      D7 (45-49) Pass &bull; 
      E8 (40-44) Poor &bull; 
      F9 (0-39) Fail
      <br/>
      <span style="font-size: 8.5px; color: #666; margin-top: 3px; display: inline-block;">
        <b>EXPLANATION:</b> CA = Test (15) + Note (15) + Assignment (10). Total = CA (40 max) + Exam (60 max).
        ${showSessionAvg ? '<b>Session Avg</b> = Average Total score across available terms in the session. ' : ''}
        Grade, Remark, and Subject Position are based on current term's Total.
      </span>
    </div>

    <!-- Fees & Comments Block -->
    <table style="width: 100%; border-collapse: collapse; font-size: 11px; margin-bottom: 15px;">
      <tr>
        ${hasFees ? `
          <td style="width: 38%; padding-right: 10px; vertical-align: top;">
            <div style="border: 1px solid ${SCHOOL_PRIMARY_COLOR}; padding: 8px 10px; border-radius: 4px; min-height: 80px; background: #fff;">
              <div style="font-weight: bold; color: ${SCHOOL_PRIMARY_COLOR}; font-size: 9.5px; text-transform: uppercase; border-bottom: 1px solid #eee; padding-bottom: 4px; margin-bottom: 6px;">
                FEES FOR NEXT TERM (${targetTermTitle} - ${targetClass || student.className})
              </div>
              <table style="width: 100%; border-collapse: collapse; font-size: 10px; line-height: 1.5;">
                ${feeItems.map(item => `
                  <tr>
                    <td style="padding: 2px 0; color: #333;">${item.name}</td>
                    <td style="padding: 2px 0; text-align: right; font-weight: 500;">₦${Number(item.amount).toLocaleString()}</td>
                  </tr>
                `).join('')}
                <tr style="border-top: 1px solid #ddd; font-weight: bold; color: ${SCHOOL_PRIMARY_COLOR};">
                  <td style="padding: 4px 0 0 0;">Total</td>
                  <td style="padding: 4px 0 0 0; text-align: right;">₦${feeTotal.toLocaleString()}</td>
                </tr>
              </table>
            </div>
          </td>
        ` : ''}
        <td style="width: ${hasFees ? '62%' : '100%'}; vertical-align: top;">
          <div style="display: flex; flex-direction: column; gap: 8px;">
            <div style="border: 1px solid #ccc; padding: 7px 10px; border-radius: 4px; min-height: 38px; background: #fff;">
              <span style="font-weight: bold; color: ${SCHOOL_PRIMARY_COLOR}; font-size: 9.5px; text-transform: uppercase;">Class Teacher's Remark:</span>
              <p style="margin: 3px 0 0 0; font-style: italic; line-height: 1.3; color: #333; font-size: 10.5px;">
                ${summary.teacherComment || 'No comment provided.'}
              </p>
            </div>
            <div style="border: 1px solid #ccc; padding: 7px 10px; border-radius: 4px; min-height: 38px; background: #fff;">
              <span style="font-weight: bold; color: ${SCHOOL_PRIMARY_COLOR}; font-size: 9.5px; text-transform: uppercase;">Principal's Remark:</span>
              <p style="margin: 3px 0 0 0; font-style: italic; line-height: 1.3; color: #333; font-size: 10.5px;">
                ${summary.principalComment || 'No comment provided.'}
              </p>
            </div>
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

  </div>

</body>
</html>
  `;
}
