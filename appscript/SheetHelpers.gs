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
      pdfGeneratedAt: formatDateTimeHelper(row[11]),
      nextTermBegins: String(row[12] || '').trim()
    });
  }
  return summaries;
}

/**
 * Returns all unique subjects recorded across term results
 */
function getSubjects() {
  const subjectSet = {};
  [1, 2, 3].forEach(term => {
    const sheetName = TERM_SHEETS[term];
    if (!sheetName) return;
    try {
      const sheet = getSheetByName(sheetName);
      const values = sheet.getDataRange().getValues();
      const startIndex = getSheetStartIndex(values);
      for (let i = startIndex; i < values.length; i++) {
        const sub = String(values[i][1] || '').trim();
        if (sub) {
          subjectSet[sub] = true;
        }
      }
    } catch (e) {
      // Ignore missing term sheet
    }
  });
  return Object.keys(subjectSet).sort();
}

/**
 * Saves subject results granularly without overwriting other teachers' subjects.
 * Performs upsert (update if exists, append if new) on (studentId, subject) pair.
 */
function saveResults(data) {
  const term = data.term;
  const defaultStudentId = String(data.studentId || '').trim();
  const subjects = data.subjects || []; // Array of { studentId?, subject, test, note, assignment, exam, signatureBase64 }

  const sheetName = TERM_SHEETS[term];
  if (!sheetName) throw new Error('Invalid term: ' + term);

  const sheet = getSheetByName(sheetName);
  let values = sheet.getDataRange().getValues();
  const startIndex = getSheetStartIndex(values);

  // Map existing rows by studentId + "|||" + subject.toLowerCase() -> 1-based rowIndex
  const rowMap = {};
  for (let i = startIndex; i < values.length; i++) {
    const rId = String(values[i][0] || '').trim();
    const rSub = String(values[i][1] || '').trim().toLowerCase();
    if (rId && rSub) {
      rowMap[rId + '|||' + rSub] = i + 1; // 1-based row index
    }
  }

  let updatedCount = 0;
  let insertedCount = 0;

  subjects.forEach(sub => {
    const studentId = String(sub.studentId || defaultStudentId).trim();
    const subject = String(sub.subject || '').trim();
    if (!studentId || !subject) return;

    const test = Number(sub.test) || 0;
    const note = Number(sub.note) || 0;
    const assignment = Number(sub.assignment) || 0;
    const exam = Number(sub.exam) || 0;
    const caTotal = Math.min(40, test + note + assignment);
    const total = Math.min(100, caTotal + exam);
    const signatureBase64 = String(sub.signatureBase64 || '').trim();

    const key = studentId + '|||' + subject.toLowerCase();

    if (rowMap[key]) {
      // Update existing row
      const rowIndex = rowMap[key];
      const existingRow = values[rowIndex - 1] || [];
      const grade = existingRow[8] || '';
      const remark = existingRow[9] || '';
      const subjectPosition = existingRow[10] || '';
      const existingSig = existingRow[11] || '';

      sheet.getRange(rowIndex, 1, 1, 12).setValues([[
        studentId,
        subject,
        test,
        note,
        assignment,
        caTotal,
        exam,
        total,
        grade,
        remark,
        subjectPosition,
        signatureBase64 || existingSig
      ]]);
      updatedCount++;
    } else {
      // Append new row
      sheet.appendRow([
        studentId,
        subject,
        test,
        note,
        assignment,
        caTotal,
        exam,
        total,
        '', // Grade
        '', // Remark
        '', // Subject Position
        signatureBase64
      ]);
      insertedCount++;
    }
  });

  return { success: true, updatedCount: updatedCount, insertedCount: insertedCount };
}

/**
 * Deletes a specific subject result row for a student
 */
function deleteSubjectResult(data) {
  const term = data.term;
  const studentId = String(data.studentId || '').trim();
  const subject = String(data.subject || '').trim().toLowerCase();

  if (!studentId || !subject) {
    throw new Error('studentId and subject are required');
  }

  const sheetName = TERM_SHEETS[term];
  if (!sheetName) throw new Error('Invalid term: ' + term);

  const sheet = getSheetByName(sheetName);
  let values = sheet.getDataRange().getValues();

  let deletedCount = 0;
  for (let i = values.length - 1; i >= 1; i--) {
    if (String(values[i][0]).trim() === studentId && String(values[i][1]).trim().toLowerCase() === subject) {
      sheet.deleteRow(i + 1);
      deletedCount++;
    }
  }

  return { success: true, deletedCount: deletedCount };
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
  const nextTermBegins = String(data.nextTermBegins || '').trim();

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
    // Update columns: Present(7), Opened(8), TeacherComment(9), PrincipalComment(10), NextTermBegins(13)
    sheet.getRange(targetRowIndex, 7).setValue(timesPresent);
    sheet.getRange(targetRowIndex, 8).setValue(timesOpened);
    sheet.getRange(targetRowIndex, 9).setValue(teacherComment);
    sheet.getRange(targetRowIndex, 10).setValue(principalComment);
    sheet.getRange(targetRowIndex, 13).setValue(nextTermBegins);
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
      '', // pdfGeneratedAt
      nextTermBegins // Col M
    ]);
  }

  return { success: true };
}

/**
 * Helper to determine the next class for a student upon promotion (Term 3 -> Term 1 next session)
 */
function getNextClass(currentClass) {
  if (!currentClass) return '';
  const c = String(currentClass).trim();
  
  const classOrder = [
    'Creche', 'Toddler',
    'Nursery 1', 'Nursery 2', 'Nursery 3',
    'KG 1', 'KG 2',
    'Primary 1', 'Primary 2', 'Primary 3', 'Primary 4', 'Primary 5', 'Primary 6',
    'Basic 1', 'Basic 2', 'Basic 3', 'Basic 4', 'Basic 5', 'Basic 6', 'Basic 7', 'Basic 8', 'Basic 9',
    'JSS 1', 'JSS 2', 'JSS 3',
    'SSS 1', 'SSS 2', 'SSS 3'
  ];

  const idx = classOrder.findIndex(item => item.toLowerCase() === c.toLowerCase());
  if (idx !== -1 && idx < classOrder.length - 1) {
    return classOrder[idx + 1];
  }

  const match = c.match(/^(.*?)\s*(\d+)$/);
  if (match) {
    const prefix = match[1];
    const num = parseInt(match[2], 10);
    return (prefix + ' ' + (num + 1)).trim();
  }

  return c;
}

/**
 * Returns fee items for a given term and optional class name from FeeItems tab.
 * Structure of FeeItems tab: Column A: Term, Column B: Class, Column C: Fee Item Name, Column D: Amount, Column E: Active
 */
/**
 * Hardcoded default fee structure fallback
 */
function getDefaultFeeItems(term, className) {
  const t = Number(term) || 1;
  const cls = className || 'JSS 1';
  if (t === 3) {
    return [
      { term: 3, className: cls, name: 'Tuition Fee', amount: 19000, active: true },
      { term: 3, className: cls, name: 'Exam Fee', amount: 2500, active: true },
      { term: 3, className: cls, name: 'Lesson Fee', amount: 2500, active: true }
    ];
  }
  return [
    { term: t, className: cls, name: 'Tuition Fee', amount: 17000, active: true },
    { term: t, className: cls, name: 'Exam Fee', amount: 4000, active: true },
    { term: t, className: cls, name: 'Lesson Fee', amount: 3000, active: true }
  ];
}

function getFeeItems(term, className, includeInactive, exactClass) {
  let sheet;
  try {
    sheet = getSheetByName('FeeItems');
  } catch (e) {
    return [];
  }
  const values = sheet.getDataRange().getValues();
  if (!values || values.length === 0) return [];

  const startIndex = getSheetStartIndex(values);
  if (values.length <= startIndex) return [];

  const targetTerm = Number(term);
  const targetClassLower = String(className || '').trim().toLowerCase();

  const items = [];
  for (let i = startIndex; i < values.length; i++) {
    const row = values[i];
    if (row[0] === '' || row[0] === null || row[0] === undefined) continue;

    const rowTerm = Number(row[0]);
    const rowClass = String(row[1] || 'All Classes').trim();
    const rowClassLower = rowClass.toLowerCase();

    const termMatches = exactClass ? (rowTerm === targetTerm) : (rowTerm === targetTerm || rowTerm === 0);
    const classMatches = exactClass
      ? (rowClassLower === targetClassLower || (targetClassLower === 'all classes' && (rowClassLower === 'all' || rowClassLower === '')))
      : (
          !targetClassLower ||
          rowClassLower === targetClassLower ||
          rowClassLower === 'all classes' ||
          rowClassLower === 'all' ||
          rowClassLower === ''
        );

    if (termMatches && classMatches) {
      items.push({
        term: rowTerm,
        className: rowClass,
        name: String(row[2] || '').trim(),
        amount: Number(row[3]) || 0,
        active: row[4] === true || String(row[4]).trim().toUpperCase() === 'TRUE' || row[4] === 1
      });
    }
  }

  return includeInactive ? items : items.filter(f => f.active);
}

/**
 * Saves (replaces) all fee items for a specific term and class
 */
function saveFeeItems(data) {
  const term = Number(data.term);
  const className = String(data.className || 'All Classes').trim();
  const items = data.items || []; // Array of { name, amount, active }

  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sheet = ss.getSheetByName('FeeItems');
  if (!sheet) {
    sheet = ss.insertSheet('FeeItems');
    sheet.appendRow(['Term', 'Class', 'Fee Item Name', 'Amount', 'Active']);
  }

  const values = sheet.getDataRange().getValues();
  const startIndex = getSheetStartIndex(values);
  const targetClassLower = className.toLowerCase();
  // Delete existing rows for this (term, className) in reverse
  for (let i = values.length - 1; i >= startIndex; i--) {
    const rowClassLower = String(values[i][1] || '').trim().toLowerCase();
    const classMatches =
      rowClassLower === targetClassLower ||
      (targetClassLower === 'all classes' && (rowClassLower === 'all' || rowClassLower === ''));
    if (Number(values[i][0]) === term && classMatches) {
      sheet.deleteRow(i + 1);
    }
  }

  // Append new items
  items.forEach(item => {
    if (!item.name || !String(item.name).trim()) return;
    sheet.appendRow([
      term,
      className,
      String(item.name).trim(),
      Number(item.amount) || 0,
      item.active !== false
    ]);
  });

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
        sum.principalComment || '',
        sum.nextTermBegins || 'To be announced',
        sum.pdfUrl || ''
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
    firstCell.includes('pin') ||
    firstCell.includes('term')
  ) {
    return 1;
  }
  return 0;
}

/**
 * Clears all data rows in a sheet while preserving its header row (if present).
 */
function clearSheetDataPreservingHeader(sheetName) {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) return false;

  const lastRow = sheet.getLastRow();
  const lastCol = sheet.getLastColumn();
  if (lastRow < 1 || lastCol < 1) return true;

  const values = sheet.getDataRange().getValues();
  const startIndex = getSheetStartIndex(values);

  if (startIndex === 1) {
    if (lastRow > 1) {
      sheet.getRange(2, 1, lastRow - 1, lastCol).clearContent();
    }
  } else {
    sheet.getRange(1, 1, lastRow, lastCol).clearContent();
  }
  return true;
}

/**
 * Archives the current Google Sheet into Google Drive ("Tarom Archives"),
 * clears term results, summaries, and PublishedData for the new session,
 * and promotes students to their next class.
 */
function archiveAndRolloverSession(options) {
  const opts = options || {};
  const archivedLabel = String(opts.archivedSessionLabel || '2025-2026').trim();
  const shouldPromote = opts.promoteStudents !== false;

  // 1. Create a full backup copy of the spreadsheet in Drive -> Tarom Archives
  const ss = SpreadsheetApp.openById(SHEET_ID);
  const rootFolder = DriveApp.getFolderById(DRIVE_FOLDER_ID);
  const archiveFolder = getOrCreateSubFolder(rootFolder, 'Tarom Archives');
  const timestamp = formatDateTimeHelper(new Date()).replace(/[: ]/g, '-');
  const backupName = ss.getName() + ' - Archive ' + archivedLabel + ' (' + timestamp + ')';
  const backupFile = DriveApp.getFileById(SHEET_ID).makeCopy(backupName, archiveFolder);

  // 2. Clear term results, Term_Summaries, and PublishedData (preserving headers)
  const sheetsToClear = ['Term1_Results', 'Term2_Results', 'Term3_Results', 'Term_Summaries', 'PublishedData'];
  const clearedSheets = [];
  sheetsToClear.forEach(function (name) {
    if (clearSheetDataPreservingHeader(name)) {
      clearedSheets.push(name);
    }
  });

  // 3. Auto-promote students in the Students tab
  let promotedCount = 0;
  if (shouldPromote) {
    const studentsSheet = getSheetByName('Students');
    const values = studentsSheet.getDataRange().getValues();
    const startIndex = getSheetStartIndex(values);

    if (values.length > startIndex) {
      for (let i = startIndex; i < values.length; i++) {
        if (!values[i][0]) continue;
        const currentClass = String(values[i][2] || '').trim();
        if (!currentClass) continue;
        const nextClass = getNextClass(currentClass);
        if (nextClass && nextClass !== currentClass) {
          values[i][2] = nextClass;
          promotedCount++;
        }
      }
      studentsSheet.getRange(1, 1, values.length, values[0].length).setValues(values);
    }
  }

  return {
    success: true,
    backupName: backupName,
    backupUrl: backupFile.getUrl(),
    clearedSheets: clearedSheets,
    promotedCount: promotedCount
  };
}
