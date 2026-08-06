// lib/results.ts

export interface PublishedResult {
  studentId: string;
  pin: string;
  fullName: string;
  className: string;
  guardianName: string;
  term: number;
  subject: string;
  test: string | number;
  note: string | number;
  assignment: string | number;
  caTotal: string | number;
  exam: string | number;
  total: string | number;
  grade: string;
  remark: string;
  subjectPosition: string;
  overallAverage: string | number;
  overallPosition: string;
  timesPresent: string | number;
  timesOpened: string | number;
  teacherComment: string;
  principalComment: string;
  nextTermBegins: string;
  pdfUrl: string;
}

export async function fetchAllResults(): Promise<PublishedResult[]> {
  const sheetUrl = process.env.NEXT_PUBLIC_SHEET_URL;
  if (!sheetUrl) {
    throw new Error('NEXT_PUBLIC_SHEET_URL environment variable is not defined.');
  }

  // Add a cache-busting timestamp query parameter to bypass Vercel/browser cache
  const cacheBustUrl = `${sheetUrl}${sheetUrl.includes('?') ? '&' : '?'}_t=${Date.now()}`;
  
  const res = await fetch(cacheBustUrl, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`Failed to fetch published results sheet: ${res.statusText}`);
  }
  
  const text = await res.text();
  const lines = text.split(/\r?\n/);
  
  if (lines.length <= 1) return [];

  // Map each line to a result object, skipping header row (lines[0])
  const results: PublishedResult[] = [];
  
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue; // Skip empty lines

    const values = parseCSVLine(line);
    
    // Safety check: ensure we have columns
    if (values.length < 7) continue;

    results.push({
      studentId: values[0]?.trim() || '',
      pin: values[1]?.trim() || '',
      fullName: values[2]?.trim() || '',
      className: values[3]?.trim() || '',
      guardianName: values[4]?.trim() || '',
      term: Number(values[5]) || 1,
      subject: values[6]?.trim() || '',
      test: values[7] || 0,
      note: values[8] || 0,
      assignment: values[9] || 0,
      caTotal: values[10] || 0,
      exam: values[11] || 0,
      total: values[12] || 0,
      grade: values[13]?.trim() || '',
      remark: values[14]?.trim() || '',
      subjectPosition: values[15]?.trim() || '',
      overallAverage: values[16] || 0,
      overallPosition: values[17]?.trim() || '',
      timesPresent: values[18] || 0,
      timesOpened: values[19] || 0,
      teacherComment: values[20]?.trim() || '',
      principalComment: values[21]?.trim() || '',
      nextTermBegins: values[22]?.trim() || '14th September 2026',
      pdfUrl: values[23]?.trim() || '',
    });
  }

  return results;
}

// Proper CSV parser that handles quoted fields containing commas
function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    if (line[i] === '"') {
      inQuotes = !inQuotes;
    } else if (line[i] === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += line[i];
    }
  }
  result.push(current);
  
  // Strip outer quotes if present
  return result.map(val => {
    let cleaned = val.trim();
    if (cleaned.startsWith('"') && cleaned.endsWith('"')) {
      cleaned = cleaned.substring(1, cleaned.length - 1);
    }
    return cleaned;
  });
}
