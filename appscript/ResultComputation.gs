/**
 * Main function to compute results across all three terms.
 * Updates grades, remarks, subject positions in TermX_Results sheets,
 * and updates averages and overall positions in Term_Summaries.
 */
function computeResults() {
  const gradingScale = getGradingScale();

  for (let term = 1; term <= 3; term++) {
    const sheetName = TERM_SHEETS[term];
    const sheet = getSheetByName(sheetName);
    const range = sheet.getDataRange();
    const values = range.getValues();
    const startIndex = getSheetStartIndex(values);
    if (values.length <= startIndex) continue; // Skip if term is empty

    // 1. Compute totals, grades and remarks for each row
    // Column index: A(0)=StudentID, B(1)=Subject, C(2)=Test, D(3)=Note, E(4)=Assignment, F(5)=CATotal, G(6)=Exam, H(7)=Total, I(8)=Grade, J(9)=Remark, K(10)=SubjectPosition
    for (let i = startIndex; i < values.length; i++) {
      const row = values[i];
      if (!row[0]) continue;

      const test = Number(row[2]) || 0;
      const note = Number(row[3]) || 0;
      const assignment = Number(row[4]) || 0;
      const exam = Number(row[6]) || 0;

      const caTotal = Math.min(40, test + note + assignment);
      const total = Math.min(100, caTotal + exam);

      // Grading scale lookup
      let grade = 'F9';
      let remark = 'Fail';
      for (let g = 0; g < gradingScale.length; g++) {
        if (total >= gradingScale[g].minScore) {
          grade = gradingScale[g].grade;
          remark = gradingScale[g].remark;
          break;
        }
      }

      values[i][5] = caTotal;
      values[i][7] = total;
      values[i][8] = grade;
      values[i][9] = remark;
    }

    const subjectGroups = {};
    for (let i = startIndex; i < values.length; i++) {
      const row = values[i];
      if (!row[0]) continue;
      const subject = String(row[1]).trim();
      if (!subjectGroups[subject]) {
        subjectGroups[subject] = [];
      }
      subjectGroups[subject].push({ rowIndex: i, total: row[7] });
    }

    // Rank for each subject group
    for (const subject in subjectGroups) {
      const group = subjectGroups[subject];
      // Sort descending by total score
      group.sort((a, b) => b.total - a.total);

      let rank = 1;
      for (let k = 0; k < group.length; k++) {
        if (k > 0 && group[k].total < group[k - 1].total) {
          rank = k + 1;
        }
        const item = group[k];
        values[item.rowIndex][10] = getOrdinal(rank);
      }
    }

    // Write computed results back to TermX_Results sheet
    sheet.getRange(1, 1, values.length, values[0].length).setValues(values);

    // 3. Group by Student to compute Term Summaries
    const studentSummaries = {};
    for (let i = startIndex; i < values.length; i++) {
      const row = values[i];
      if (!row[0]) continue;
      const studentId = String(row[0]).trim();
      const total = Number(row[7]) || 0;

      if (!studentSummaries[studentId]) {
        studentSummaries[studentId] = {
          studentId: studentId,
          totalScore: 0,
          subjectCount: 0
        };
      }
      studentSummaries[studentId].totalScore += total;
      studentSummaries[studentId].subjectCount += 1;
    }

    // Convert summaries to array and compute average
    const summariesArray = [];
    for (const studentId in studentSummaries) {
      const item = studentSummaries[studentId];
      const avg = item.subjectCount > 0 ? (item.totalScore / item.subjectCount) : 0;
      summariesArray.push({
        studentId: studentId,
        totalScore: item.totalScore,
        subjectCount: item.subjectCount,
        averageScore: Number(avg.toFixed(2))
      });
    }

    // Rank overall students by average score
    summariesArray.sort((a, b) => b.averageScore - a.averageScore);
    let overallRank = 1;
    for (let k = 0; k < summariesArray.length; k++) {
      if (k > 0 && summariesArray[k].averageScore < summariesArray[k - 1].averageScore) {
        overallRank = k + 1;
      }
      summariesArray[k].overallPosition = getOrdinal(overallRank);
    }

    // Update Term_Summaries sheet (preserve present days, comments, etc.)
    updateTermSummariesSheet(term, summariesArray);
  }

  return { success: true, message: 'Results computed for all 3 terms' };
}

/**
 * Loads the grading scale from the sheet, sorted from highest minScore to lowest
 */
function getGradingScale() {
  const sheet = getSheetByName('GradingScale');
  const values = sheet.getDataRange().getValues();
  const startIndex = getSheetStartIndex(values);
  if (values.length <= startIndex) {
    // Default fallback
    return [
      { minScore: 70, grade: 'A1', remark: 'Excellent' },
      { minScore: 65, grade: 'B2', remark: 'Very Good' },
      { minScore: 60, grade: 'B3', remark: 'Good' },
      { minScore: 55, grade: 'C4', remark: 'Above Average' },
      { minScore: 50, grade: 'C5', remark: 'Average' },
      { minScore: 45, grade: 'D7', remark: 'Pass' },
      { minScore: 40, grade: 'E8', remark: 'Poor' },
      { minScore: 0, grade: 'F9', remark: 'Fail' }
    ];
  }

  const scale = [];
  for (let i = startIndex; i < values.length; i++) {
    const row = values[i];
    if (row[0] === '') continue;
    scale.push({
      minScore: Number(row[0]),
      grade: String(row[1]).trim(),
      remark: String(row[2]).trim()
    });
  }

  // Sort descending by minScore
  scale.sort((a, b) => b.minScore - a.minScore);
  return scale;
}

/**
 * Helper to update Term_Summaries tab while preserving manually entered fields (attendance, remarks, URLs)
 */
function updateTermSummariesSheet(term, summariesArray) {
  const sheet = getSheetByName('Term_Summaries');
  const range = sheet.getDataRange();
  const values = range.getValues();

  // Map student summaries by student ID
  const summaryMap = {};
  summariesArray.forEach(s => {
    summaryMap[s.studentId] = s;
  });

  // Keep track of which student rows were updated
  const updatedStudents = new Set();

  const startIndex = getSheetStartIndex(values);
  
  // Column index: A(0)=StudentID, B(1)=Term, C(2)=TotalScore, D(3)=NumSubjects, E(4)=AverageScore, F(5)=OverallPosition, G(6)=TimesPresent, H(7)=TimesOpened, I(8)=TeacherComment, J(9)=PrincipalComment, K(10)=PdfUrl, L(11)=GeneratedAt
  for (let i = startIndex; i < values.length; i++) {
    const row = values[i];
    const sId = String(row[0]).trim();
    const sTerm = Number(row[1]);

    if (sTerm === term && summaryMap[sId]) {
      const stats = summaryMap[sId];
      values[i][2] = stats.totalScore;
      values[i][3] = stats.subjectCount;
      values[i][4] = stats.averageScore;
      values[i][5] = stats.overallPosition;
      updatedStudents.add(sId);
    }
  }

  // Set the modified values back to sheet
  if (values.length > startIndex) {
    sheet.getRange(1, 1, values.length, values[0].length).setValues(values);
  }

  // If there are students who don't have a summary row yet, append them
  summariesArray.forEach(stats => {
    if (!updatedStudents.has(stats.studentId)) {
      sheet.appendRow([
        stats.studentId,
        term,
        stats.totalScore,
        stats.subjectCount,
        stats.averageScore,
        stats.overallPosition,
        0, // Times Present
        0, // Times School Opened
        '', // Teacher Comment
        '', // Principal Comment
        '', // PDF URL
        '', // PDF Generated At
        ''  // Next Term Begins Date (Col M)
      ]);
    }
  });
}

/**
 * Utility to convert index to ordinal representation (e.g. 1st, 2nd, 3rd)
 */
function getOrdinal(n) {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}
