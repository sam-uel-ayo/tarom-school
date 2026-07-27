# Tarom School Portal — Change Request Spec
> Feed this to Gemini CLI alongside the existing codebase. These are targeted changes to the existing build — do not rebuild from scratch. Read every section, understand what exists, then apply changes precisely.

---

## 0. Context

The portal is already built and working at tarom-school.vercel.app. The stack is:
- Next.js (App Router, TypeScript, Tailwind CSS) on Vercel
- Google Sheets as database
- Google Apps Script as compute engine + PDF generator
- AppScript files live in `appscript/` folder

**Do not change the stack. Do not migrate to JSON or any other database. All changes below are surgical — touch only what is described.**

---

## 1. Report Card Redesign (`appscript/PDFGenerator.gs`)

This is the largest change. The entire `buildReportCardHTML()` function needs to be rewritten with the following requirements. All styles remain inline (AppScript PDF renderer).

### 1.1 Logo
- Replace the current logo image with the new transparent-background version 
- The logo URL constant in `Code.gs` will be updated by Samuel — leave it reading from `SCHOOL_LOGO_URL` as before (Samuel here, I already replaced the link)
- Logo placement: top-left, max-height 75px, `object-fit: contain`

### 1.2 Header Layout & Typography
Current header is basic. Replace with this layout:

```
┌─────────────────────────────────────────────────────────┐
│  [LOGO]                                                 │
│              TAROM PRIVATE SCHOOL                       │  ← center, large, bold, serif font
│         Zone 6, Agodongbo Area, Araromi, Oyo            │  ← center, smaller, color: #006400
│              Tel: {phone} | {email}                     │  ← center, small, #006400
│  ─────────────────────────────────────────────────────  │
│         STUDENT ACADEMIC REPORT CARD                    │  ← center, bold, uppercase, letter-spacing
│         {Term Name} Report - Session {SESSION}          │  ← center, normal weight
└─────────────────────────────────────────────────────────┘
```

**Typography requirements:**
- School name: `font-family: Georgia, 'Times New Roman', serif; font-size: 22px; font-weight: bold; letter-spacing: 1.5px; color: #006400`
- Address line: `font-family: Georgia, serif; font-size: 11px; color: #006400; font-style: italic`
- "STUDENT ACADEMIC REPORT CARD": `font-family: Arial, sans-serif; font-size: 13px; font-weight: bold; letter-spacing: 2px; text-transform: uppercase; color: #333`
- All other body text: `font-family: Arial, sans-serif`
- The goal is "designed" — not default browser rendering. Use letter-spacing, line-height, and font mixing intentionally.

### 1.3 Student Info Block
Add **Next Term Begins** date field alongside existing student fields:

```
┌──────────────────────────┬──────────────────────────────┐
│ Name: _______________    │ Admission No: _____________  │
│ Class: ______________    │ Gender: ________________     │
│ Next Term Begins: ____   │ Times Present: ___ / ___     │
│ No. of Subjects: ____    │ Overall Position: ___        │
└──────────────────────────┴──────────────────────────────┘
```

The **Next Term Begins** date is pulled from the `Term_Summaries` sheet — see Section 3 for where it's stored. Render it as a formatted date string (e.g., "9th September, 2025").

### 1.4 Session Average Column in Subject Table

The subject results table gains additional columns depending on which term the report card is for.

**Term 1 report card — subject table columns:**
```
Subject | Test/15 | Note/15 | Ass/10 | CA/40 | Exam/60 | Total/100 | Grade | Remark | Pos
```

**Term 2 report card — subject table columns:**
```
Subject | Test/15 | Note/15 | Ass/10 | CA/40 | Exam/60 | Total/100 | Session Avg | Grade | Remark | Pos
```
- `Session Avg` = (Term1 Total + Term2 Total) / 2 for this subject, rounded to 1 decimal place
- Column header label: "Session Average"
- If Term 1 result for this subject doesn't exist for this student: show "—"
- Put a note with the grading scale what all those info mean, test, note, assignment, CA = test + note + ass, Exam, total, session average - previous terms + plus this average. Grade is still based on the terms own not seesion average remark and position too

**Term 3 report card — subject table columns:**
```
Subject | Test/15 | Note/15 | Ass/10 | CA/40 | Exam/60 | Total/100 | Session Avg | Grade | Remark | Pos
```
- `Session Avg` = (Term1 Total + Term2 Total + Term3 Total) / 3 for this subject, rounded to 1 decimal place
- Column header label: "Session Average"
- If any prior term result is missing for this subject: use only available terms in the average, still show the value
- Put a note with the grading scale what all those info mean, test, note, assignment, CA = test + note + ass, Exam, total, session average - previous terms + plus this average. Grade is still based on the terms own not seesion average remark and position too

**Implementation note:** `generatePDF(studentId, termNumber)` in `PDFGenerator.gs` already receives `termNumber`. For Term 2 and Term 3, additionally fetch result rows for the prior terms from their respective sheets and pass them into `buildReportCardHTML()`. Match rows by subject name (case-insensitive trim).

### 1.5 Fees Block (Bottom Left)
Add a fees information block at the bottom-left of the report card, before the signature section.

```
┌──────────────────────────────┬──────────────────────────┐
│  FEES FOR NEXT TERM          │  [Comments & Signatures] │
│  ─────────────────────────── │                          │
│  {Fee Item 1}: ₦{Amount}     │                          │
│  {Fee Item 2}: ₦{Amount}     │                          │
│  {Fee Item N}: ₦{Amount}     │                          │
│  ─────────────────────────── │                          │
│  Total: ₦{Sum}               │                          │
└──────────────────────────────┴──────────────────────────┘
```

- Fee items are dynamic — variable number of rows
- Total is auto-summed from the items
- If no fee items are defined: omit this block entirely (do not render an empty box)
- Fee data comes from the `FeeItems` sheet tab — see Section 3
- Styling: left-aligned, small font (10px), #006400 header text, clean borders matching the rest of the card

### 1.6 Watermark
Add a diagonal watermark behind the entire report card content.

```css
/* Watermark implementation — inline div positioned behind content */
position: fixed;
top: 50%;
left: 50%;
transform: translate(-50%, -50%) rotate(-45deg);
font-size: 72px;
font-family: Georgia, serif;
color: rgba(0, 100, 0, 0.06);  /* #006400 at 6% opacity */
font-weight: bold;
letter-spacing: 8px;
white-space: nowrap;
z-index: 0;
pointer-events: none;
user-select: none;
```

Watermark text: `TAROM PRIVATE SCHOOL`

Wrap all report card content in a `position: relative; z-index: 1` container so it renders above the watermark.

**Note:** AppScript PDF rendering via Drive blob uses a headless Chrome-like engine. `position: fixed` and `z-index` are supported. Test after deploying — if the watermark doesn't appear, fall back to repeating it as a background pattern using an absolutely positioned div inside the page wrapper.

---

## 2. New Google Sheet Tab: `FeeItems`

Add a new tab to the Google Sheet called `FeeItems`. - Samuel here (created)

**Structure:**
| Column | Field |
|---|---|
| A | Term (1 / 2 / 3) — which term's report card this fee appears on |
| B | Fee Item Name (e.g., "Tuition Fee", "Exam Fee", "Lesson Fee", "End of Year Party") |
| C | Amount (number, no currency symbol — ₦ is added at render time) |
| D | Active (TRUE / FALSE — allows admin to hide an item without deleting it) |

**Example rows:**
```
1 | Tuition Fee      | 45000 | TRUE
1 | Exam Fee         | 5000  | TRUE
1 | Lesson Fee       | 8000  | TRUE
2 | Tuition Fee      | 45000 | TRUE
3 | Tuition Fee      | 45000 | TRUE
3 | End of Year Party| 3000  | TRUE
```

---

## 3. New Sheet Tab: Updates to `Term_Summaries`

Add two new columns to the existing `Term_Summaries` tab:

| Column | Field |
|---|---|
| M | Next Term Begins Date (text, e.g., "9th September, 2025") |

This is entered by the admin via the dashboard (see Section 4) and read by `generatePDF()` to populate the report card header.

---

## 4. Admin Dashboard Changes (`components/admin/`)

### 4.1 Fee Management UI (new component: `components/admin/FeeManager.tsx`)

Add a new tab in the admin dashboard called **"Fees"** or **"Next Term Fees"**.

**UI layout:**
```
FEES FOR NEXT TERM REPORT CARDS
─────────────────────────────────────────────────
Select Term: [Term 1 ▼] [Term 2 ▼] [Term 3 ▼]
─────────────────────────────────────────────────
Fee Item                Amount (₦)      Active    
────────────────────── ────────────── ──────────
[Tuition Fee        ]  [45000       ]  [✓]  [🗑]
[Exam Fee           ]  [5000        ]  [✓]  [🗑]
[                   ]  [            ]  [ ]       ← empty new row
─────────────────────────────────────────────────
[+ Add Fee Item]                    [Save Fees]
─────────────────────────────────────────────────
Preview Total: ₦50,000
```

- Inline editable rows (no modal needed)
- Add row button appends a new empty row
- Delete button (🗑) marks row for deletion
- Active toggle — unchecked items won't appear on report card
- Save Fees → POST to AppScript `action: 'saveFeeItems'` with `{ term, items: [{name, amount, active}] }`
- Preview Total updates live as amounts are edited

### 4.2 Next Term Begins Date (add to existing `CommentsForm.tsx`)

Add a **"Next Term Begins"** date input field to the existing Comments & Attendance form, below the attendance fields:

```
Next Term Begins: [________________] (date picker or text input)
```

- Saves alongside comments via the existing `saveComments` POST action
- Add `nextTermBegins` to the payload
- AppScript `saveComments()` writes this to column M of `Term_Summaries`

---

## 5. AppScript Changes (`appscript/`)

### 5.1 `SheetHelpers.gs` — add `getFeeItems(term)` and `saveFeeItems(data)`

```javascript
function getFeeItems(term) {
  const sheet = ss.getSheetByName('FeeItems');
  if (!sheet) return [];
  const values = sheet.getDataRange().getValues();
  const start = getSheetStartIndex(values);
  return values.slice(start)
    .filter(row => String(row[0]) === String(term) && row[3] === true)
    .map(row => ({ name: row[1], amount: Number(row[2]) }));
}

function saveFeeItems(data) {
  // data.term, data.items = [{name, amount, active}]
  const sheet = ss.getSheetByName('FeeItems');
  // Delete existing rows for this term
  const values = sheet.getDataRange().getValues();
  // Rebuild: delete all rows for this term, then append new ones
  // Use sheet.deleteRow() carefully — iterate in reverse
  // Then append data.items as new rows with term in col A
}
```

### 5.2 `doGet` and `doPost` in `Code.gs` — add routing for new actions

In `doGet`:
```javascript
else if (action === 'getFeeItems') result = getFeeItems(e.parameter.term);
```

In `doPost`:
```javascript
else if (action === 'saveFeeItems') result = saveFeeItems(data);
```

Also update `saveComments()` in `SheetHelpers.gs` to write `data.nextTermBegins` to column M of `Term_Summaries`.

### 5.3 `PDFGenerator.gs` — update `generatePDF()`

```javascript
function generatePDF(studentId, termNumber) {
  // ... existing student + results fetch ...

  // NEW: fetch fee items for this term
  const feeItems = getFeeItems(termNumber);

  // NEW: fetch prior term results for session average
  let term1Results = [], term2Results = [];
  if (termNumber >= 2) term1Results = getResultsForStudent(studentId, 1);
  if (termNumber >= 3) term2Results = getResultsForStudent(studentId, 2);

  // NEW: fetch nextTermBegins from Term_Summaries col M
  const summary = getSummaryForStudent(studentId, termNumber);
  const nextTermBegins = summary ? summary.nextTermBegins : '';

  const html = buildReportCardHTML(
    student, results, summary, termNumber,
    feeItems, term1Results, term2Results, nextTermBegins
  );
  // ... rest of PDF generation unchanged ...
}
```

Add a helper `getResultsForStudent(studentId, termNumber)` that reads only one student's rows from the relevant term sheet — used for session average computation.

---

## 6. Logo Update

- Samuel will provide the new logo file (transparent background PNG) - done
- Upload to Google Drive, make public, get the `uc?id=` URL
- Update `SCHOOL_LOGO_URL` constant in `appscript/Code.gs` - done
- Also replace `public/logo.png` in the Next.js project with the new file - done 
- No code changes needed beyond the constant and the file replacement

---

## 7. Redeploy Checklist (for Samuel — not Gemini's job)

After Gemini applies all changes:

- [X] Add `FeeItems` tab to Google Sheet manually (Gemini cannot touch the Sheet)
- [ ] Add column M (`Next Term Begins`) to `Term_Summaries` tab header if one exists - no header exist 
- [ ] Update `appscript/Code.gs` constant `SCHOOL_LOGO_URL` with new transparent logo URL
- [ ] Replace `public/logo.png` with new logo file
- [ ] Paste updated `Code.gs`, `SheetHelpers.gs`, `PDFGenerator.gs` into Apps Script editor
- [ ] Redeploy Apps Script as **New Version** (Deploy → Manage Deployments → Edit → New Version)
- [ ] Enter fee items via `/admin` → Fees tab for at least one term
- [ ] Enter "Next Term Begins" date via `/admin` → Comments & Attendance for at least one student/term
- [ ] Regenerate a test PDF and verify: watermark, session average column, fees block, new header typography, next term date
- [ ] Push Next.js changes to GitHub → Vercel auto-deploys

---

## 8. Notes for Gemini CLI

- This is a change request on an existing working codebase — do not regenerate files that are not mentioned here
- The four `appscript/*.gs` files should be fully rewritten (not patched) since the changes touch multiple functions across each file — output complete file contents
- For the Next.js side: only touch `components/admin/CommentsForm.tsx`, `components/admin/PDFControls.tsx`, and create the new `components/admin/FeeManager.tsx` and its integration into the admin dashboard tabs
- Do not change auth, routing, proxy, public brochure pages, staff portal, or parent results page
- After all changes, the end-to-end workflow from the handover doc must still work exactly as documented
