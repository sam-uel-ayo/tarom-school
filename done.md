# Tarom Private School Portal — Project Handover & Handover Documentation

This file documents the complete architecture, implementation workflow, and detailed guidelines for the **Tarom Private School Portal**.

---

## 🏗️ Core Architecture & Tech Stack

1.  **Frontend Framework**: Next.js App Router (TypeScript) with Tailwind CSS.
2.  **State Management**: Local React state, cookies/sessionStorage for guards, and browser `localStorage` draft caching.
3.  **Core Styling**: Modern flat aesthetic matching the school's brand guidelines:
    *   **Primary Green**: `#006400`
    *   **Secondary Gold**: `#FFD700`
    *   **Cream Accent**: `#FFF8DC`
    *   *No flashy AI gradients*—clean borders, responsive cards, and dynamic hover effects.
4.  **Database & Serverless Engine**: Google Sheets acts as the database. Front-end requests are proxied via Next.js API routes to bypass CORS and mobile app deep-linking limits.
5.  **Compute Engine**: Google Apps Script compiles grade averages, computes subject rankings, calculates class position percentiles, and generates report card PDFs to Google Drive.

---

## 📂 Codebase File Structure

### 1. Next.js Frontend (Root Directory)
*   **Static Pages**:
    *   `app/page.tsx`: Premium landing page with hero header and admissions callouts.
    *   `app/about/page.tsx`: Overview of the school's vision, mission, and academic standards.
    *   `app/admissions/page.tsx`: Enrolment criteria and guidelines.
    *   `app/contact/page.tsx`: Contact enquiry form powered by Formspree.
*   **Authentication & Access Portals**:
    *   `app/results/page.tsx`: Results Lookup screen. Parents enter Student ID and 4-digit PIN to load scorecards.
    *   `app/staff/page.tsx` & `/staff/dashboard/page.tsx`: Teacher portals. Access protected via password (`staffpass123`) and middleware guard.
    *   `app/admin/page.tsx` & `/admin/dashboard/page.tsx`: Manager portals. Access protected via password (`adminpass456`) and administrative guards.
*   **Layout Elements & Components**:
    *   `components/Navbar.tsx`: Custom responsive navigation header. *Automatically hidden on portal routes `/staff` and `/admin`*.
    *   `components/Footer.tsx`: Centralized footer, *automatically hidden on portal routes*, with removed "powered by" text.
    *   `components/admin/ResultReviewer.tsx`: Lets managers inspect raw, uncompiled grades for any student and term before compiling reports.
    *   `components/admin/PDFLinksList.tsx`: Tabulates generated report cards with direct-download action hooks.
    *   `components/admin/PDFControls.tsx`: Action triggers to compute ranks, sync lookup DBs, and compile PDFs.
    *   `components/admin/StudentList.tsx` & `StudentBioForm.tsx`: Directory controls for managing student files.
    *   `components/admin/CommentsForm.tsx`: Form for managers to enter attendance stats and teacher/principal remarks.
    *   `components/staff/ResultsForm.tsx` & `SubjectScoreRow.tsx`: Dynamic sheet for teachers to save grades, select subjects, and upload signatures.
*   **API Routes (Serverless Proxies)**:
    *   `app/api/sheets/route.ts`: CORS-bypass proxy. Relays frontend reads/writes to Google Apps Script.
    *   `app/api/download/route.ts`: Download proxy. Intercepts Google Drive preview links, pulls the PDF stream on the server side, and forces an immediate attachment download to bypass Google Drive account-selection prompts on mobile devices.
*   **Favicon & Assets**:
    *   `app/icon.png`: Dynamic high-resolution favicon automatically mapped to `<link>` tags.
    *   `public/logo.png`: Localized branding logo used across all dashboards.

### 2. Google Apps Script Codebase (`appscript/` Directory)
*   `Code.gs`: Web App router endpoints. Directs `doGet` and `doPost` requests to respective spreadsheet helpers.
*   `SheetHelpers.gs`: Core CRUD functions:
    *   `getSheetStartIndex(values)`: **Header Auto-Detection Utility**. Inspects the top-left cell. If it contains data (like `TEST-001`), it reads from row 1. If it contains a header name (like `ID`), it starts from row 2.
    *   `getStudents()`, `getResults()`, `getSummaries()`: Fetching operations that respect auto-detected header bounds.
    *   `formatDateHelper(cell)` / `formatDateTimeHelper(cell)`: Custom pure JS formatting utilities to replace unstable Google Apps Script calendar formatters.
    *   `saveStudent()`, `saveComments()`: Directory update operations.
    *   `refreshPublishedData()`: Compiles all results, averages, and remarks into a flat lookup sheet.
*   `ResultComputation.gs`:
    *   `computeResults()`: Calculates test/notes/assignment totals (capped at 40), exam totals (capped at 60), loops through grading scale, calculates subject positions, and aggregates class rankings.
    *   `updateTermSummariesSheet()`: Preserves attendance/comments while updating score totals.
*   `PDFGenerator.gs`:
    *   `generatePDF()`: Dynamically renders report cards as highly styled HTML structures (including stamp graphics, headers, teacher signatures, and result tables) and exports them as PDFs into a Google Drive folder.

---

## 🛠️ Environment Variables (.env.local)

Provide these keys inside your Vercel deployment parameters to run the app:

```env
# Credentials
NEXT_PUBLIC_STAFF_PASSWORD=staffpass123
NEXT_PUBLIC_ADMIN_PASSWORD=adminpass456

# Google Apps Script Web App Deployment URL
NEXT_PUBLIC_APPS_SCRIPT_URL=https://script.google.com/macros/s/.../exec
APPS_SCRIPT_URL=https://script.google.com/macros/s/.../exec

# Public Spreadsheet URL (Export CSV link for parents checker)
NEXT_PUBLIC_SHEET_URL=https://docs.google.com/spreadsheets/d/.../export?format=csv&gid=GID_OF_PUBLISHED_DATA

# School Information
NEXT_PUBLIC_SCHOOL_NAME=Tarom Private School
NEXT_PUBLIC_SCHOOL_ADDRESS=Zone 6, Agodongbo Area, Araromi, Oyo
NEXT_PUBLIC_SCHOOL_PHONE=+2349070642191
NEXT_PUBLIC_SCHOOL_EMAIL=info@taromschool.com

# Formspree
NEXT_PUBLIC_FORMSPREE_ID=your-formspree-id
```

---

## 📈 Testing Guide (End-to-End Workflow)

Follow these steps to test the entire data cycle:

1.  **Add Student Profile**: 
    Go to `/admin` &rarr; log in &rarr; go to **Student Directory** &rarr; click **Add Student**. Create a student with PIN `1234`.
2.  **Add Comments & Attendance**: 
    Go to **Comments & Attendance** tab &rarr; select student &rarr; enter attendance counts and teacher/principal remarks &rarr; click **Save Comments**.
3.  **Enter Academic Grades**:
    Go to `/staff` &rarr; log in &rarr; select student and Term 1 &rarr; click **Load Student Results**. Enter scores for a few subjects (e.g., Mathematics and English) &rarr; upload signature image &rarr; click **Save Results**.
4.  **Compute & Publish**:
    Go back to `/admin/dashboard` &rarr; open **Review Results** tab to verify teacher drafts.
    Go to **Result Actions** &rarr; click **Compute All Results** &rarr; select Term 1 and click **Generate Term 1 PDFs** &rarr; click **Sync Public Database**.
5.  **Parent Lookup**:
    Go to `/results` &rarr; enter student ID and PIN `1234` &rarr; view report card scoreboard.
6.  **Direct Download**:
    Go to `/admin/dashboard` &rarr; open **Report Cards** tab &rarr; click **Download PDF** to test proxy attachment download.

---