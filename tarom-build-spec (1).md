# Tarom School Portal — Full Build Specification v2
> This document is a complete technical spec for an AI coding agent (Gemini CLI) to build in full. Read every section before writing any code. Do not stub, skip, or leave TODOs. Every feature described here must be implemented.

---

## 0. Project Summary

Build a lightweight school result management system for **Tarom Private School** with three layers:

1. **Google Sheets + Google Apps Script** — database, computation engine, PDF generator, Web App API endpoint
2. **Next.js static site on Vercel** — three distinct portals under one domain:
   - `/staff` — password-protected result entry for teachers
   - `/admin` — password-protected school manager portal (super admin)
   - `/results` — public parent result lookup
   - `/` `/about` `/admissions` `/contact` — public school brochure
3. **Google Drive** — PDF report card archive

**Staff never see or interact with Google Sheets directly.** All data entry happens through the web UI. The Sheet is the invisible backend.

---

## 1. Authentication

No user accounts. Two hardcoded passwords from environment variables.

| Portal | Route | Password Env Var | Access |
|---|---|---|---|
| Staff Portal | `/staff` | `STAFF_PASSWORD` | All teachers share one password |
| Admin Portal | `/admin` | `ADMIN_PASSWORD` | School manager only |
| Public | `/results`, `/`, etc. | None | Open |

**Implementation:**
- On visiting `/staff` or `/admin`, show a full-page password prompt (no username field)
- On correct password: store a flag in `sessionStorage` (`staff_auth=true` or `admin_auth=true`)
- On incorrect password: show "Incorrect password" error
- All `/staff/*` and `/admin/*` routes check `sessionStorage` on mount — redirect to login page if flag missing
- Passwords are `NEXT_PUBLIC_*` env vars (acceptable for this scale — this is not a bank)
- No JWT, no cookies, no NextAuth — keep it simple

---

## 2. Data Flow (End to End)

```
[Staff fills form on /staff]
        ↓
[Data saves to localStorage on every field change]
        ↓
[Staff clicks "Save Results"]
        ↓
[POST to AppScript Web App URL (doPost)]
        ↓
[AppScript writes rows to Google Sheet]
        ↓
[Admin clicks "Compute Results" on /admin]
        ↓
[GET to AppScript Web App (doGet?action=compute)]
        ↓
[AppScript computes grades, positions, averages, writes to Sheet]
        ↓
[Admin adds comments/remarks on /admin → POST to AppScript]
        ↓
[Admin clicks "Generate PDFs" on /admin]
        ↓
[AppScript generates branded PDFs, saves to Google Drive]
        ↓
[AppScript runs refreshPublishedData() → writes PublishedData tab]
        ↓
[Parent visits /results → PIN lookup → fetches published CSV → sees results]
        ↓
[School manager downloads PDFs from Drive links on /admin]
        ↓
[School manager manually sends PDFs to parents via personal WhatsApp]
```

---

## 3. Google Sheets Structure

### File name
`Tarom Private School — Results 2025/2026`

### Sheet Tabs

#### Tab: `Students`
| Column | Field |
|---|---|
| A | Student ID (e.g. TPS-001) |
| B | Full Name |
| C | Class (e.g. JSS 2) |
| D | Gender |
| E | Date of Birth |
| F | Guardian Name |
| G | Guardian Phone (WhatsApp, with country code e.g. 2348012345678) |
| H | Guardian Email (optional) |
| I | Home Address |
| J | Result PIN (4-digit, set by admin) |
| K | Admission Number |
| L | Date of Admission |
| M | Student Photo URL (Google Drive direct link, optional) |

#### Tabs: `Term1_Results`, `Term2_Results`, `Term3_Results`
One tab per term, identical structure. One row per (Student × Subject).

| Column | Field |
|---|---|
| A | Student ID |
| B | Subject |
| C | Test (max 15) |
| D | Note/Classwork (max 15) |
| E | Assignment (max 10) |
| F | CA Total (auto-computed by AppScript: C+D+E, max 40) |
| G | Exam (max 60) |
| H | Total (auto-computed: F+G, max 100) |
| I | Grade (auto-computed) |
| J | Remark (auto-computed) |
| K | Subject Position (auto-computed: rank within subject across all students) |
| L | Teacher Signature Base64 (stored as text, used in PDF) |

#### Tab: `Term_Summaries`
One row per (Student × Term). Written by AppScript after computation.

| Column | Field |
|---|---|
| A | Student ID |
| B | Term (1 / 2 / 3) |
| C | Total Score (sum of all subject Totals) |
| D | Number of Subjects |
| E | Average Score |
| F | Overall Position (rank among all students this term) |
| G | Times Present |
| H | Times School Opened |
| I | Class Teacher Comment (written by admin via /admin) |
| J | Principal's Comment (written by admin via /admin) |
| K | PDF Drive URL (populated after PDF generation) |
| L | PDF Generated At (timestamp) |

#### Tab: `GradingScale`
| A (Min Score) | B (Grade) | C (Remark) |
|---|---|---|
| 70 | A1 | Excellent |
| 65 | B2 | Very Good |
| 60 | B3 | Good |
| 55 | C4 | Above Average |
| 50 | C5 | Average |
| 45 | D7 | Pass |
| 40 | E8 | Poor |
| 0 | F9 | Fail |

#### Tab: `PublishedData`
Written by AppScript. Published to web as CSV. Read by the Next.js `/results` page.
One row per (Student × Term × Subject).

| Col | Field |
|---|---|
| A | Student ID |
| B | PIN |
| C | Full Name |
| D | Class |
| E | Guardian Name |
| F | Term |
| G | Subject |
| H | Test |
| I | Note |
| J | Assignment |
| K | CA Total |
| L | Exam |
| M | Total |
| N | Grade |
| O | Remark |
| P | Subject Position |
| Q | Overall Average |
| R | Overall Position |
| S | Times Present |
| T | Times School Opened |
| U | Teacher Comment |
| V | Principal Comment |

---

## 4. Google Apps Script (Code.gs)

### Overview
Attached to the Google Sheet. Deployed as a **Web App** (Execute as: Me, Who has access: Anyone). This gives a public HTTPS URL that the Next.js frontend POSTs and GETs to.

The Web App URL is stored in the Next.js env var `NEXT_PUBLIC_APPS_SCRIPT_URL`.

### Constants (top of Code.gs)
```javascript
const SHEET_ID = SpreadsheetApp.getActiveSpreadsheet().getId();
const DRIVE_FOLDER_ID = '1xrTfpfFp-89qAw_8kA-OPASlOUNrN468';
const SCHOOL_NAME = 'Tarom Private School';
const SCHOOL_ADDRESS = 'Zone 6, Agodongbo Area, Araromi, Oyo';
const SCHOOL_PHONE = '';
const SCHOOL_EMAIL = '';
const SCHOOL_LOGO_URL = 'https://drive.google.com/uc?id=1IsoYTk29spbVQwOuFFoCZ-vxyfCl5AgQ';
const SCHOOL_PRIMARY_COLOR = '#006400';
const SCHOOL_SECONDARY_COLOR = '#FFD700';
const SESSION = '2025/2026';

const TERM_SHEETS = {
  1: 'Term1_Results',
  2: 'Term2_Results',
  3: 'Term3_Results'
};
```

### `doPost(e)` — handles all write operations from the frontend

```javascript
function doPost(e) {
  const data = JSON.parse(e.postData.contents);
  const action = data.action;

  let result;
  if (action === 'saveResults') result = saveResults(data);
  else if (action === 'saveStudent') result = saveStudent(data);
  else if (action === 'saveComments') result = saveComments(data);
  else if (action === 'saveAttendance') result = saveAttendance(data);
  else result = { success: false, error: 'Unknown action' };

  return ContentService
    .createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}
```

### `doGet(e)` — handles all read + trigger operations from the frontend

```javascript
function doGet(e) {
  const action = e.parameter.action;

  let result;
  if (action === 'getStudents') result = getStudents();
  else if (action === 'getResults') result = getResults(e.parameter.term);
  else if (action === 'getSummaries') result = getSummaries();
  else if (action === 'compute') result = computeResults();
  else if (action === 'generatePDF') result = generatePDF(e.parameter.studentId, e.parameter.term);
  else if (action === 'generateAllPDFs') result = generateAllPDFs(e.parameter.term);
  else if (action === 'refreshPublished') result = refreshPublishedData();
  else result = { success: false, error: 'Unknown action' };

  return ContentService
    .createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}
```

### `saveResults(data)`
- `data.term` (1/2/3), `data.studentId`, `data.subjects` (array of subject score objects)
- Each subject object: `{ subject, test, note, assignment, exam, signatureBase64 }`
- Opens the relevant term sheet
- Finds existing rows for this studentId and deletes them (full replace, not append)
- Writes new rows — one per subject
- Returns `{ success: true, rowsWritten: N }`

### `saveStudent(data)`
- `data.student` object with all fields from the Students tab
- If Student ID exists: update the row. If not: append new row.
- Returns `{ success: true }`

### `saveComments(data)`
- `data.studentId`, `data.term`, `data.teacherComment`, `data.principalComment`, `data.timesPresent`, `data.timesOpened`
- Finds or creates the row in `Term_Summaries` for this student+term
- Updates columns I, J, G, H
- Returns `{ success: true }`

### `getStudents()`
- Reads all rows from `Students` tab
- Returns array of student objects (all fields)

### `getResults(term)`
- Reads all rows from the relevant term sheet
- Returns array of result row objects grouped by studentId

### `getSummaries()`
- Reads all rows from `Term_Summaries`
- Returns array

### `computeResults()`
- For each term (1, 2, 3):
  - Read all rows from that term's sheet
  - For each row: compute CA Total (C+D+E, cap at 40), Total (F+G, cap at 100), Grade (lookup GradingScale), Remark
  - For each subject across all students: compute Subject Position (rank by Total desc, ties get same position)
  - Write computed values back to columns F–K
  - Group rows by studentId: compute Total Score (sum of all Totals), Number of Subjects, Average Score
  - Rank students by Average Score for Overall Position
  - Write/update rows in `Term_Summaries` columns A–F
- Returns `{ success: true, message: 'Results computed for all 3 terms' }`

### `generatePDF(studentId, termNumber)`
- Reads student bio from `Students` tab
- Reads result rows for this student+term from the term sheet
- Reads summary row from `Term_Summaries`
- Builds HTML string using `buildReportCardHTML(student, results, summary, termNumber)`
- Converts to PDF:
```javascript
function htmlToPdf(htmlContent, fileName, folderId) {
  const folder = DriveApp.getFolderById(folderId);
  const tempFile = folder.createFile(fileName + '.html', htmlContent, MimeType.HTML);
  const pdfBlob = tempFile.getAs(MimeType.PDF);
  const pdfFile = folder.createFile(pdfBlob).setName(fileName + '.pdf');
  tempFile.setTrashed(true);
  pdfFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return pdfFile.getUrl();
}
```
- Saves to Drive folder `Tarom Results/2025-2026/Term{N}/`
- Names file: `{StudentID}_{FullName}_Term{N}_2025-2026.pdf`
- Updates `Term_Summaries` columns K and L (URL + timestamp)
- Returns `{ success: true, url: pdfUrl, studentId, term: termNumber }`

### `generateAllPDFs(termNumber)`
- Gets all student IDs from `Students` tab
- Calls `generatePDF(studentId, termNumber)` for each
- Returns `{ success: true, generated: [ { studentId, url }, ... ] }`

### `refreshPublishedData()`
- Clears `PublishedData` tab (keep header row — row 1)
- Reads Students, all 3 term result sheets, Term_Summaries
- Joins data and writes flat rows to PublishedData
- Returns `{ success: true, rowsWritten: N }`

### `buildReportCardHTML(student, results, summary, termNumber)`
Returns a complete self-contained HTML string for the report card PDF.

**Report card layout (A4 portrait, all styles inline):**

```
┌──────────────────────────────────────────────────────┐
│  [LOGO]    TAROM PRIVATE SCHOOL                      │
│            Zone 6, Agodongbo Area, Araromi, Oyo      │
│            Tel: ___ | Email: ___                     │
│  ─────────────────────────────────────────────────   │
│       STUDENT ACADEMIC REPORT CARD                   │
│       {Term Name} — Session {SESSION}                │
├───────────────────────┬──────────────────────────────┤
│ Name: _______________ │ Admission No: ______________ │
│ Class: ______________ │ Gender: __________________ │
│ No. of Subjects: ____ │ Times Present: ___ / ___   │
├──────────────────────────────────────────────────────┤
│                  SUBJECT RESULTS                      │
│ Subject|Test/15|Note/15|Asgn/10|CA/40|Exam/60|Total │
│        | Grade | Remark | Position                   │
│ ────── combined into one clean table ─────────────── │
│ (one row per subject, alternating row background)    │
├──────────────────────────────────────────────────────┤
│ Total Score: ___  │ Average: ___  │ Position: ___    │
├──────────────────────────────────────────────────────┤
│                  GRADING KEY                          │
│ A1(70-100)=Excellent  B2(65-69)=Very Good            │
│ B3(60-64)=Good  C4(55-59)=Above Average              │
│ C5(50-54)=Average  D7(45-49)=Pass  E8(40-44)=Poor   │
│ F9(0-39)=Fail                                        │
├──────────────────────────────────────────────────────┤
│ Class Teacher's Comment: __________________________ │
│ Principal's Comment:    __________________________ │
├──────────────────────────┬───────────────────────────┤
│ Class Teacher Signature: │ Principal:               │
│ [SIGNATURE IMAGE]        │ _______________________ │
│ Date: __________________ │ School Stamp:           │
└──────────────────────────┴───────────────────────────┘
```

**Signature rendering in PDF:**
The teacher's signature is stored as a base64 string in the Sheet.
In the HTML template:
```html
<img src="data:image/png;base64,{SIGNATURE_BASE64}" style="max-height:50px; max-width:150px;" />
```
If no signature is present: render a blank line instead.

**Styling rules:**
- All styles must be inline (no `<style>` tags — AppScript PDF renderer may ignore them)
- Font: Arial only
- School primary color for header background (white text)
- School secondary color for table header row
- Alternating subject rows: white / #f9f9f9
- Table borders: 1px solid #ccc, border-collapse: collapse
- Page: A4 dimensions, 15mm margin (set via `@page` in a `<style>` tag — include it anyway, it works in most renderers)
- Logo: top-left, max-height 70px

---

## 5. Next.js Site Structure

### Setup
```bash
npx create-next-app@latest tarom-school --typescript --tailwind --eslint --app --no-src-dir
```

Do not install any additional npm packages. Use only what ships with this command.

### Tailwind Config
Add custom colors to `tailwind.config.ts`:
```typescript
colors: {
  school: {
    primary: process.env.NEXT_PUBLIC_PRIMARY_COLOR || '#006400',
    secondary: process.env.NEXT_PUBLIC_SECONDARY_COLOR || '#FFD700',
    cream: '#FFF8DC',
  }
}
```

### Full File Tree
```
app/
├── layout.tsx                   ← root layout, Navbar + Footer
├── page.tsx                     ← Home (public)
├── about/page.tsx               ← About (public)
├── admissions/page.tsx          ← Admissions (public)
├── contact/page.tsx             ← Contact (public)
├── results/page.tsx             ← Parent result lookup (public)
├── staff/
│   ├── page.tsx                 ← Staff login page
│   └── dashboard/page.tsx      ← Staff result entry dashboard
└── admin/
    ├── page.tsx                 ← Admin login page
    └── dashboard/page.tsx      ← Admin super dashboard

components/
├── Navbar.tsx
├── Footer.tsx
├── Hero.tsx
├── auth/
│   ├── StaffGuard.tsx           ← checks sessionStorage, redirects if not authed
│   └── AdminGuard.tsx
├── staff/
│   ├── StudentSelector.tsx      ← dropdown to pick which student to enter results for
│   ├── TermSelector.tsx         ← pick Term 1 / 2 / 3
│   ├── SubjectResultRow.tsx     ← one row: subject name + Test + Note + Assignment + Exam fields
│   ├── ResultsForm.tsx          ← full form: list of SubjectResultRows + signature upload
│   └── SignatureUpload.tsx      ← file input for PNG, converts to base64, previews
├── admin/
│   ├── StudentBioForm.tsx       ← add/edit student bio data
│   ├── StudentList.tsx          ← table of all 5 students with edit buttons
│   ├── CommentsForm.tsx         ← per student per term: teacher comment, principal comment, attendance
│   ├── PDFControls.tsx          ← buttons: Compute Results, Generate All PDFs, Refresh Published Data
│   └── PDFLinksList.tsx         ← table of generated PDF Drive URLs per student per term
├── results/
│   ├── ResultLookupForm.tsx     ← Student ID + PIN form
│   ├── TermTabs.tsx             ← tab switcher: Term 1 | Term 2 | Term 3
│   ├── SubjectTable.tsx         ← full results table for one term
│   └── StudentSummary.tsx       ← name, class, average, position, attendance, comments
└── ui/
    ├── Button.tsx
    ├── Input.tsx
    ├── Select.tsx
    └── Card.tsx
```

---

## 6. Feature Specifications (Frontend)

### 6.1 Staff Login (`/staff`)
- Full-page centered card: school logo, "Staff Portal", password input, Login button
- On submit: compare input to `process.env.NEXT_PUBLIC_STAFF_PASSWORD`
- If match: set `sessionStorage.setItem('staff_auth', 'true')` → redirect to `/staff/dashboard`
- If wrong: show inline error "Incorrect password"

### 6.2 Staff Dashboard (`/staff/dashboard`)
- Wrapped in `StaffGuard` — redirects to `/staff` if not authenticated
- Top of page: school logo + "Staff Result Entry Portal" heading + logout button (clears sessionStorage)

**Layout:**
```
[Select Student ▼]    [Select Term ▼]    [Load Results]
──────────────────────────────────────────────────────
RESULTS ENTRY — {Student Name} — {Term} {Session}
──────────────────────────────────────────────────────
Subject          | Test /15 | Note /15 | Asgn /10 | Exam /60
[text input]     | [input]  | [input]  | [input]  | [input]
[+ Add Subject]
──────────────────────────────────────────────────────
Signature Upload:
[Upload PNG with transparent background]
[Preview of uploaded signature]
──────────────────────────────────────────────────────
[Save Results]   ← posts to AppScript
```

**Behaviour:**
- Student selector: hardcoded list of 5 student IDs + names (fetched from AppScript `getStudents` on mount)
- Term selector: Term 1, Term 2, Term 3
- On "Load Results": fetch existing results from AppScript `getResults(term)`, filter by studentId, pre-fill form fields. If no existing results: start with 5 empty subject rows.
- "Add Subject" button: appends a new empty SubjectResultRow
- Every field change: save entire form state to `localStorage` with key `results_{studentId}_{term}` — so if the page reloads, the form restores automatically
- Signature upload: file input accepts PNG only. On file select, use `FileReader` to read as base64. Store base64 string in component state and in localStorage. Show `<img>` preview below the upload button.
- Input validation before save:
  - Test max 15, Note max 15, Assignment max 10, Exam max 60
  - Show red border + tooltip if over limit
  - Subject name must not be empty
  - Show warning (not blocking error) if signature is missing
- "Save Results" button:
  - Shows loading spinner while posting
  - POSTs to AppScript with `action: 'saveResults'`, studentId, term, subjects array (including signatureBase64)
  - On success: show green toast "Results saved successfully"
  - On error: show red toast with error message
  - Clears localStorage entry for this student+term on success

### 6.3 Admin Login (`/admin`)
- Same pattern as staff login but checks `NEXT_PUBLIC_ADMIN_PASSWORD`
- Sets `sessionStorage.setItem('admin_auth', 'true')`
- Redirects to `/admin/dashboard`

### 6.4 Admin Dashboard (`/admin/dashboard`)
- Wrapped in `AdminGuard`
- Top: school logo + "School Manager Portal" + logout

**Four sections, shown as tabs or accordion:**

#### Section 1: Students
- Table of all students (fetched from AppScript `getStudents` on mount):
  - Columns: Student ID, Name, Class, Guardian, Phone, PIN, Actions
  - "Edit" button opens `StudentBioForm` modal pre-filled with that student's data
  - "Add New Student" button opens blank `StudentBioForm` modal
- `StudentBioForm` modal fields:
  - Student ID (auto-suggest next in sequence, editable)
  - Full Name, Class, Gender, Date of Birth
  - Guardian Name, Guardian Phone, Guardian Email
  - Home Address, Admission Number, Date of Admission, Result PIN
  - Student Photo URL (optional)
  - Save button → POST to AppScript `saveStudent`

#### Section 2: Comments & Attendance
- Student selector + Term selector
- On load: fetch existing summary from `getSummaries`, pre-fill if exists
- Fields:
  - Times Present (number input)
  - Times School Opened (number input)
  - Class Teacher's Comment (textarea)
  - Principal's Comment (textarea)
- Save button → POST to AppScript `saveComments`

#### Section 3: Results Actions
Three action buttons, each with loading state and result display:

**Compute Results**
- Button: "Compute All Results"
- Calls AppScript `doGet?action=compute`
- Shows success message with summary

**Generate PDFs**
- Term selector (1 / 2 / 3) + "Generate All PDFs for This Term" button
- Calls AppScript `doGet?action=generateAllPDFs&term={N}`
- Shows progress/results when done

**Refresh Published Data**
- Button: "Refresh Public Results Data"
- Calls AppScript `doGet?action=refreshPublished`
- Must be clicked after computing results AND after entering comments to update what parents see

#### Section 4: PDF Links
- Table showing all generated PDFs:
  - Columns: Student Name, Term, Generated At, Download Link
  - Fetched from `getSummaries`, filters rows where PDF URL exists
  - Download Link opens Google Drive URL in new tab

### 6.5 Parent Results Lookup (`/results`)

**Step 1 — Lookup form:**
```
┌─────────────────────────────────┐
│  Check Your Child's Results     │
│  Tarom Private School           │
│                                 │
│  Student ID  [____________]     │
│  Result PIN  [____________]     │
│                                 │
│       [Check Results]           │
└─────────────────────────────────┘
```

**Step 2 — On submit:**
- Fetch published CSV from `NEXT_PUBLIC_SHEET_URL` (the published PublishedData tab)
- Parse CSV into array of row objects
- Filter where `studentId === input.id && pin === input.pin` (case-insensitive trim)
- If no match: show "Student ID or PIN not found. Please check and try again."
- If match: show results

**Step 3 — Results display:**
```
┌─────────────────────────────────────────────┐
│ TAROM PRIVATE SCHOOL                        │
│ Academic Report — Session 2025/2026         │
│                                             │
│ Name: ___________  Class: __________        │
│ Guardian: ________                          │
├─────────────────────────────────────────────┤
│  [First Term]  [Second Term]  [Third Term]  │ ← tab switcher
├─────────────────────────────────────────────┤
│ Subject Results Table:                      │
│ Subject | Test | Note | Asgn | CA | Exam | Total | Grade | Remark | Pos │
│ ...                                         │
├─────────────────────────────────────────────┤
│ Average: ___  │ Position: ___               │
│ Attendance: ___ / ___                       │
│                                             │
│ Teacher's Comment: ____________________     │
│ Principal's Comment: __________________     │
└─────────────────────────────────────────────┘
```
- If a term has no data (e.g., results not yet entered): show "Results for this term are not yet available"
- No PDF download button — school manager sends PDFs manually via WhatsApp

**CSV Fetch implementation:**
```typescript
// lib/results.ts
const SHEET_URL = process.env.NEXT_PUBLIC_SHEET_URL!;

export async function fetchAllResults() {
  const res = await fetch(SHEET_URL, { cache: 'no-store' });
  const text = await res.text();
  const lines = text.trim().split('\n');
  // skip header row (row 0)
  return lines.slice(1).map(line => {
    // handle commas inside quoted fields
    const values = parseCSVLine(line);
    return {
      studentId: values[0]?.trim(),
      pin: values[1]?.trim(),
      fullName: values[2]?.trim(),
      className: values[3]?.trim(),
      guardianName: values[4]?.trim(),
      term: values[5]?.trim(),
      subject: values[6]?.trim(),
      test: values[7],
      note: values[8],
      assignment: values[9],
      caTotal: values[10],
      exam: values[11],
      total: values[12],
      grade: values[13]?.trim(),
      remark: values[14]?.trim(),
      subjectPosition: values[15]?.trim(),
      overallAverage: values[16]?.trim(),
      overallPosition: values[17]?.trim(),
      timesPresent: values[18]?.trim(),
      timesOpened: values[19]?.trim(),
      teacherComment: values[20]?.trim(),
      principalComment: values[21]?.trim(),
    };
  });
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
  return result;
}
```

---

## 7. Public Brochure Pages

All public pages share `Navbar` and `Footer`.

### Navbar
- School logo (left) + school name
- Nav links: Home | About | Admissions | Contact | Check Results (highlighted button)
- Mobile: hamburger menu

### Footer
- School name, address, phone, email
- Quick links
- "Portal powered by [nothing — leave blank]"
- Copyright © 2025 Tarom Private School

### Home (`/`)
- **Hero**: full-width section with school primary color background, school logo, school name, tagline, two CTA buttons: "Check Results" → /results and "Admissions Enquiry" → /admissions
- **About snippet**: 3-sentence overview, "Learn More" → /about
- **Why Tarom**: 3 cards (icon + heading + text), e.g. Academic Excellence, Nurturing Environment, Holistic Development — write generic but professional placeholder copy
- **Sections offered**: Nursery | Primary | Secondary — 3 column cards
- **Contact strip**: address + phone + email in one horizontal bar above footer

### About (`/about`)
- Mission and Vision statements
- Brief school history (placeholder text — write something generic and professional)
- Our Values section (4–6 values as cards)
- School sections overview

### Admissions (`/admissions`)
- How to apply: numbered steps (1. Contact the school, 2. Complete an application, 3. Attend interview/assessment, 4. Receive admission letter)
- Requirements: list (birth certificate, passport photos, previous report cards, etc.)
- Application enquiries: phone number and email
- Note: "Online application coming soon"

### Contact (`/contact`)
- Address card
- Phone card
- Email card
- School hours
- Embedded Google Maps iframe for "Zone 6, Agodongbo, Araromi, Oyo" (use a generic iframe embed — free)
- Simple contact form using **Formspree**: `<form action="https://formspree.io/f/FORM_ID">` — leave FORM_ID as a placeholder constant the school manager fills in after signing up at formspree.io (free)

---

## 8. Environment Variables

### `.env.local` (Next.js)
```
NEXT_PUBLIC_STAFF_PASSWORD=staffpass123
NEXT_PUBLIC_ADMIN_PASSWORD=adminpass456
NEXT_PUBLIC_APPS_SCRIPT_URL=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec
NEXT_PUBLIC_SHEET_URL=https://docs.google.com/spreadsheets/d/YOUR_SHEET_ID/export?format=csv&gid=YOUR_GID
NEXT_PUBLIC_SCHOOL_NAME=Tarom Private School
NEXT_PUBLIC_SCHOOL_ADDRESS=Zone 6, Agodongbo Area, Araromi, Oyo
NEXT_PUBLIC_SCHOOL_PHONE=
NEXT_PUBLIC_SCHOOL_EMAIL=
NEXT_PUBLIC_PRIMARY_COLOR=#006400
NEXT_PUBLIC_SECONDARY_COLOR=#FFD700
NEXT_PUBLIC_FORMSPREE_ID=placeholder
```

All `NEXT_PUBLIC_*` variables must also be added to Vercel project → Settings → Environment Variables.

---

## 9. AppScript CORS Handling

AppScript Web Apps do not support CORS preflight (OPTIONS requests) by default. The Next.js frontend must call AppScript using `no-cors` mode for POST requests, which means:
- POST requests: use `mode: 'no-cors'` — you will not be able to read the response body
- To work around this: for POST (write) operations, assume success if no network error. Use GET with query params for operations where you need to read the response.

Alternatively — and preferably — route all AppScript calls through a **Next.js API route** (`/api/sheets`) that acts as a proxy. This avoids CORS entirely since the API route runs server-side:

```typescript
// app/api/sheets/route.ts
export async function POST(request: Request) {
  const body = await request.json();
  const res = await fetch(process.env.APPS_SCRIPT_URL!, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  return Response.json(data);
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const params = searchParams.toString();
  const res = await fetch(`${process.env.APPS_SCRIPT_URL}?${params}`);
  const data = await res.json();
  return Response.json(data);
}
```

Frontend always calls `/api/sheets` (same origin, no CORS). The API route calls AppScript server-side.

Add a non-public env var for the API route:
```
APPS_SCRIPT_URL=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec
```
(without `NEXT_PUBLIC_` prefix — never exposed to the browser)

---

## 10. Manual Setup Steps (Done by Samuel — not Gemini's job)

- [x] Create Google Sheet with all 7 tabs ✅
- [x] Fill GradingScale tab (8 rows) ✅
- [x] Create Google Drive folder → Folder ID: `1xrTfpfFp-89qAw_8kA-OPASlOUNrN468` ✅
- [x] School logo public Drive URL: `https://drive.google.com/uc?id=1IsoYTk29spbVQwOuFFoCZ-vxyfCl5AgQ` ✅
- [x] Brand colors: Primary `#006400`, Secondary `#FFD700`, Cream `#FFF8DC` ✅
- [ ] Paste each `appscript/*.gs` file into Extensions → Apps Script (one file per tab in editor)
- [ ] Deploy AppScript as Web App → copy deployment URL → paste into `.env.local` and Vercel as `APPS_SCRIPT_URL`
- [ ] Add all 5 student records via `/admin` dashboard
- [ ] Run `Compute Results` after all result data is entered
- [ ] Run `Generate All PDFs` per term
- [ ] Run `Refresh Published Data`
- [ ] Publish `PublishedData` tab to web as CSV → copy URL → paste into `.env.local` as `NEXT_PUBLIC_SHEET_URL`
- [ ] Push Next.js project to GitHub
- [ ] Connect GitHub repo to Vercel → add all env vars in Vercel dashboard → deploy
- [ ] Sign up at formspree.io → create form → paste form ID into env var
- [ ] Test result lookup end-to-end with a real student ID + PIN
- [ ] Test PDF generation, confirm Drive links work
- [ ] Download all PDFs → send to parents via school manager's WhatsApp

---

## 11. AppScript File Delivery

**Gemini CLI does not have access to Google Apps Script. Do not attempt to deploy or interact with Apps Script directly.**

All AppScript code must be written as plain `.gs` files that Samuel will copy-paste manually into the Apps Script editor.

**Output all AppScript code into a folder called `appscript/` at the root of the project repo.**

Create exactly these four files:

| File | Contents |
|---|---|
| `appscript/Code.gs` | Constants, `onOpen()`, `doGet()`, `doPost()` router |
| `appscript/SheetHelpers.gs` | `getStudents()`, `getResults()`, `getSummaries()`, `saveResults()`, `saveStudent()`, `saveComments()`, `refreshPublishedData()` |
| `appscript/ResultComputation.gs` | `computeResults()` and all grading/ranking helpers |
| `appscript/PDFGenerator.gs` | `generatePDF()`, `generateAllPDFs()`, `htmlToPdf()`, `buildReportCardHTML()` |

At the very top of `appscript/Code.gs`, include this comment block exactly:

```javascript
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
```

---

## 12. Out of Scope (Explicitly — for Phase 2 Laravel portal)

- Email delivery (requires school domain)
- WhatsApp Business API (school manager sends manually)
- USSD
- Fee management
- Attendance tracking
- Timetable
- Per-teacher login with assigned subjects
- Student application/admission flow online
- Any authentication beyond shared passwords
