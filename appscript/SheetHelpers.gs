/**
 * Helper to get a sheet by name. Throws if sheet is not found.
 */
function getSheetByName(name) {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  const sheet = ss.getSheetByName(name);
  if (!sheet) {
    throw new Error('Sheet not found: ' + name);
  }
  return sheet;
}

/**
 * Returns all student records from the Students tab
 */
function getStudents() {
  const sheet = getSheetByName('Students');
  const values = sheet.getDataRange().getValues();
  if (values.length === 0) return [];
  
  const startIndex = getSheetStartIndex(values);
  if (values.length <= startIndex) return [];

  const students = [];

  for (let i = startIndex; i < values.length; i++) {
    const row = values[i];
    if (!row[0]) continue; // Skip empty rows
    students.push({
      studentId: String(row[0]).trim(),
      fullName: String(row[1]).trim(),
      className: String(row[2]).trim(),
      gender: String(row[3]).trim(),
      dob: formatDateHelper(row[4]),
      guardianName: String(row[5]).trim(),
      guardianPhone: String(row[6]).trim(),
      guardianEmail: String(row[7]).trim(),
      homeAddress: String(row[8]).trim(),
      pin: String(row[9]).trim(),
      admissionNumber: String(row[10]).trim(),
      dateOfAdmission: formatDateHelper(row[11]),
      photoUrl: String(row[12]).trim()
    });
  }
  return students;
}

/**
 * Returns results for a given term
 */
function getResults(term) {
  const sheetName = TERM_SHEETS[term];
  if (!sheetName) throw new Error('Invalid term: ' + term);

  const sheet = getSheetByName(sheetName);
  const values = sheet.getDataRange().getValues();
  if (values.length === 0) return [];
  
  const startIndex = getSheetStartIndex(values);
  if (values.length <= startIndex) return [];

  const results = [];
  for (let i = startIndex; i < values.length; i++) {
    const row = values[i];
    if (!row[0]) continue;
    results.push({
      studentId: String(row[0]).trim(),
      subject: String(row[1]).trim(),
      test: Number(row[2]) || 0,
      note: Number(row[3]) || 0,
      assignment: Number(row[4]) || 0,
      caTotal: Number(row[5]) || 0,
      exam: Number(row[6]) || 0,
      total: Number(row[7]) || 0,
      grade: String(row[8]).trim(),
      remark: String(row[9]).trim(),
      subjectPosition: String(row[10]).trim(),
      signatureBase64: String(row[11] || '').trim()
    });
  }
  return results;
}

/**
 * Returns all records in the Term_Summaries tab
 */
function getSummaries() {
  const sheet = getSheetByName('Term_Summaries');
  const values = sheet.getDataRange().getValues();
  if (values.length === 0) return [];
  
  const startIndex = getSheetStartIndex(values);
  if (values.length <= startIndex) return [];

  const summaries = [];
  for (let i = startIndex; i < values.length; i++) {
    const row = values[i];
    if (!row[0]) continue;
    summaries.push({
      studentId: String(row[0]).trim(),
      term: Number(row[1]),
      totalScore: Number(row[2]) || 0,
      numberOfSubjects: Number(row[3]) || 0,
      averageScore: Number(row[4]) || 0,
      overallPosition: String(row[5] || '').trim(),
      timesPresent: Number(row[6]) || 0,
      timesOpened: Number(row[7]) || 0,
      teacherComment: String(row[8] || '').trim(),
      principalComment: String(row[9] || '').trim(),
      pdfUrl: String(row[10] || '').trim(),
      pdfGeneratedAt: formatDateTimeHelper(row[11])
    });
  }
  return summaries;
}

/**
 * Saves (overwrites) all subject results for a student in a specific term
 */
function saveResults(data) {
  const term = data.term;
  const studentId = String(data.studentId).trim();
  const subjects = data.subjects || []; // Array of { subject, test, note, assignment, exam, signatureBase64 }

  const sheetName = TERM_SHEETS[term];
  if (!sheetName) throw new Error('Invalid term: ' + term);

  const sheet = getSheetByName(sheetName);
  
  // Find and remove existing rows for this student
  let values = sheet.getDataRange().getValues();
  for (let i = values.length - 1; i >= 1; i--) {
    if (String(values[i][0]).trim() === studentId) {
      sheet.deleteRow(i + 1);
    }
  }

  // Append new rows
  let rowsWritten = 0;
  subjects.forEach(sub => {
    // Basic calculation
    const test = Number(sub.test) || 0;
    const note = Number(sub.note) || 0;
    const assignment = Number(sub.assignment) || 0;
    const exam = Number(sub.exam) || 0;
    const caTotal = Math.min(40, test + note + assignment);
    const total = Math.min(100, caTotal + exam);

    sheet.appendRow([
      studentId,
      String(sub.subject).trim(),
      test,
      note,
      assignment,
      caTotal,
      exam,
      total,
      '', // Grade (to be updated by computeResults)
      '', // Remark (to be updated by computeResults)
      '', // Subject Position (to be updated by computeResults)
      String(sub.signatureBase64 || '').trim()
    ]);
    rowsWritten++;
  });

  return { success: true, rowsWritten: rowsWritten };
}

/**
 * Inserts or updates a student bio record
 */
function saveStudent(data) {
  const student = data.student;
  const sheet = getSheetByName('Students');
  const values = sheet.getDataRange().getValues();
  const studentId = String(student.studentId).trim();
  
  let targetRowIndex = -1;

  const startIndex = getSheetStartIndex(values);
  for (let i = startIndex; i < values.length; i++) {
    if (String(values[i][0]).trim() === studentId) {
      targetRowIndex = i + 1;
      break;
    }
  }

  const rowData = [
    studentId,
    String(student.fullName || '').trim(),
    String(student.className || '').trim(),
    String(student.gender || '').trim(),
    student.dob ? new Date(student.dob) : '',
    String(student.guardianName || '').trim(),
    String(student.guardianPhone || '').trim(),
    String(student.guardianEmail || '').trim(),
    String(student.homeAddress || '').trim(),
    String(student.pin || '').trim(),
    String(student.admissionNumber || '').trim(),
    student.dateOfAdmission ? new Date(student.dateOfAdmission) : '',
    String(student.photoUrl || '').trim()
  ];

  if (targetRowIndex !== -1) {
    // Update existing row
    sheet.getRange(targetRowIndex, 1, 1, rowData.length).setValues([rowData]);
  } else {
    // Append new row
    sheet.appendRow(rowData);
  }

  return { success: true };
}

/**
 * Saves comments and attendance metadata for a student and term
 */
function saveComments(data) {
  const studentId = String(data.studentId).trim();
  const term = Number(data.term);
  const teacherComment = String(data.teacherComment || '').trim();
  const principalComment = String(data.principalComment || '').trim();
  const timesPresent = Number(data.timesPresent) || 0;
  const timesOpened = Number(data.timesOpened) || 0;

  const sheet = getSheetByName('Term_Summaries');
  const values = sheet.getDataRange().getValues();
  let targetRowIndex = -1;

  const startIndex = getSheetStartIndex(values);
  for (let i = startIndex; i < values.length; i++) {
    if (String(values[i][0]).trim() === studentId && Number(values[i][1]) === term) {
      targetRowIndex = i + 1;
      break;
    }
  }

  if (targetRowIndex !== -1) {
    // Update columns: Present(7), Opened(8), TeacherComment(9), PrincipalComment(10)
    sheet.getRange(targetRowIndex, 7).setValue(timesPresent);
    sheet.getRange(targetRowIndex, 8).setValue(timesOpened);
    sheet.getRange(targetRowIndex, 9).setValue(teacherComment);
    sheet.getRange(targetRowIndex, 10).setValue(principalComment);
  } else {
    // Append a new row with blanks in between
    sheet.appendRow([
      studentId,
      term,
      0, // totalScore (computed later)
      0, // numberOfSubjects (computed later)
      0, // averageScore (computed later)
      '', // position (computed later)
      timesPresent,
      timesOpened,
      teacherComment,
      principalComment,
      '', // pdfUrl
      ''  // pdfGeneratedAt
    ]);
  }

  return { success: true };
}

/**
 * Refreshes and rebuilds the PublishedData tab for parent lookup
 */
function refreshPublishedData() {
  const pubSheet = getSheetByName('PublishedData');
  const pubValues = pubSheet.getDataRange().getValues();
  const pubStartIndex = getSheetStartIndex(pubValues);
  
  // Clear everything except header if present
  const lastRow = pubSheet.getLastRow();
  if (lastRow >= 1) {
    if (pubStartIndex === 1) {
      if (lastRow > 1) {
        pubSheet.getRange(2, 1, lastRow - 1, pubSheet.getLastColumn()).clearContent();
      }
    } else {
      pubSheet.getRange(1, 1, lastRow, pubSheet.getLastColumn()).clearContent();
    }
  }

  // Load students, summaries, and all term results
  const students = getStudents();
  const summaries = getSummaries();
  
  const studentMap = {};
  students.forEach(s => {
    studentMap[s.studentId] = s;
  });

  const summaryMap = {};
  summaries.forEach(sum => {
    const key = sum.studentId + '_' + sum.term;
    summaryMap[key] = sum;
  });

  const rowsToWrite = [];

  // Loop through term sheets
  [1, 2, 3].forEach(term => {
    const results = getResults(term);
    results.forEach(res => {
      const student = studentMap[res.studentId];
      if (!student) return; // Student not found

      const sumKey = res.studentId + '_' + term;
      const sum = summaryMap[sumKey] || {};

      rowsToWrite.push([
        res.studentId,
        student.pin,
        student.fullName,
        student.className,
        student.guardianName,
        term,
        res.subject,
        res.test,
        res.note,
        res.assignment,
        res.caTotal,
        res.exam,
        res.total,
        res.grade,
        res.remark,
        res.subjectPosition,
        sum.averageScore || 0,
        sum.overallPosition || '',
        sum.timesPresent || 0,
        sum.timesOpened || 0,
        sum.teacherComment || '',
        sum.principalComment || ''
      ]);
    });
  });

  const startRow = pubStartIndex === 1 ? 2 : 1;
  if (rowsToWrite.length > 0) {
    pubSheet.getRange(startRow, 1, rowsToWrite.length, rowsToWrite[0].length).setValues(rowsToWrite);
  }

  return { success: true, rowsWritten: rowsToWrite.length };
}

/**
 * Pure Javascript helper to format Date objects as yyyy-MM-dd without API dependencies
 */
function formatDateHelper(val) {
  if (!val) return '';
  const d = new Date(val);
  if (isNaN(d.getTime())) return '';
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return year + '-' + month + '-' + day;
}

/**
 * Pure Javascript helper to format Date objects as yyyy-MM-dd HH:mm:ss without API dependencies
 */
function formatDateTimeHelper(val) {
  if (!val) return '';
  const d = new Date(val);
  if (isNaN(d.getTime())) return '';
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const seconds = String(d.getSeconds()).padStart(2, '0');
  return year + '-' + month + '-' + day + ' ' + hours + ':' + minutes + ':' + seconds;
}

/**
 * Diagnostic tool to output the raw cell data of a spreadsheet tab
 */
function debugSheet(sheetName) {
  try {
    const sheet = getSheetByName(sheetName);
    const values = sheet.getDataRange().getValues();
    return {
      success: true,
      rowCount: values.length,
      colCount: values[0] ? values[0].length : 0,
      headers: values[0] || [],
      rawValues: values.slice(0, 8).map(row => row.map(cell => {
        if (cell instanceof Date) {
          return cell.toISOString(); // Format Date object to string
        }
        return cell;
      }))
    };
  } catch (error) {
    return { success: false, error: error.toString() };
  }
}

/**
 * Auto-detects if the sheet contains header row or starts directly with data
 */
function getSheetStartIndex(values) {
  if (!values || values.length === 0 || !values[0] || !values[0][0]) return 0;
  const firstCell = String(values[0][0]).toLowerCase();
  
  // Headers typically contain 'id', 'student', 'subject', 'min', 'score', or 'pin'
  if (
    firstCell.includes('id') ||
    firstCell.includes('student') ||
    firstCell.includes('code') ||
    firstCell.includes('subject') ||
    firstCell.includes('score') ||
    firstCell.includes('min') ||
    firstCell.includes('pin')
  ) {
    return 1;
  }
  return 0;
}
