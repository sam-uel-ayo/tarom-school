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

export interface FeeItem {
  term: number;
  className: string;
  name: string;
  amount: number;
  active: boolean;
}

/**
 * Determines the next promoted class for a student upon promotion (Term 3 -> Term 1 next session)
 */
export function getNextClass(currentClass: string): string {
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

  const idx = classOrder.findIndex((item) => item.toLowerCase() === c.toLowerCase());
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
 * Hardcoded default fee structure fallback matching PDFGenerator.gs & SheetHelpers.gs
 */
export function getDefaultFeeItems(term: number, className: string): FeeItem[] {
  const t = Number(term) || 1;
  const cls = className || 'All Classes';
  if (t === 3) {
    return [
      { term: 3, className: cls, name: 'Tuition Fee', amount: 19000, active: true },
      { term: 3, className: cls, name: 'Exam Fee', amount: 2500, active: true },
      { term: 3, className: cls, name: 'Lesson Fee', amount: 2500, active: true },
    ];
  }
  return [
    { term: t, className: cls, name: 'Tuition Fee', amount: 17000, active: true },
    { term: t, className: cls, name: 'Exam Fee', amount: 4000, active: true },
    { term: t, className: cls, name: 'Lesson Fee', amount: 3000, active: true },
  ];
}

/**
 * Fetches fee items for a given term and class with fallback to defaults
 */
export async function fetchNextTermFees(term: number, className: string): Promise<FeeItem[]> {
  try {
    const res = await fetch(`/api/sheets?action=getFeeItems&term=${term}&className=${encodeURIComponent(className)}`);
    if (!res.ok) {
      return getDefaultFeeItems(term, className);
    }
    const data = await res.json();
    if (Array.isArray(data) && data.length > 0) {
      const activeItems = data
        .filter((item: any) => item.active !== false && Boolean(item.name))
        .map((item: any) => ({
          term: Number(item.term) || term,
          className: item.className || className,
          name: String(item.name || '').trim(),
          amount: Number(item.amount) || 0,
          active: true,
        }));
      if (activeItems.length > 0) {
        return activeItems;
      }
    }
    return getDefaultFeeItems(term, className);
  } catch (e) {
    return getDefaultFeeItems(term, className);
  }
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
