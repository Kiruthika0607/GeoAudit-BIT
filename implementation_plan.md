# GeoAudit – Smart Fitness Certification Verification System
Implementation Plan for Bannari Amman Institute of Technology (BIT) Medical Center

GeoAudit is a production-ready enterprise web application designed to digitize, verify, and streamline the bi-weekly (15-day) Fitness Certification Verification audits at the BIT Medical Center, Sathyamangalam, Tamil Nadu.

To prevent proxy audits and ensure data authenticity, the application implements active geofencing (GPS alignment), network checks, and real-time photo evidence verification.

---

## Architecture & Product Design

### 1. Information Architecture
```
[GeoAudit Web Application]
 ├── Authentication Module
 │    ├── Login (Role-based Routing)
 │    └── Active Session Guard
 ├── Auditor Workspace (Faculty)
 │    ├── Dashboard (Overview, Next Audit Countdown, Audit History)
 │    ├── Active Audit Wizard
 │    │    ├── Step 1: Geo-Location & Security Handshake (GPS + campus IP + device telemetry)
 │    │    ├── Step 2: Emergency Equipment & Medical Infrastructure Checklist
 │    │    ├── Step 3: Pharmacy, Medicine Stock & Expiry Checklist
 │    │    ├── Step 4: Ambulance Readiness & Fitness Certificate (FC) Check
 │    │    └── Step 5: Verification Code & Live Camera Proof Submission
 │    └── Audit Log History (Detailed review of past auditor submissions)
 └── Admin Command Center (Administrator)
      ├── Executive Analytics (Compliance trends, missed audits, risk heatmaps)
      ├── Audit Registry (Detailed audit inspector, maps, image viewer, signature logs)
      ├── Checklist Manager (Dynamic configuration of audit questions and standards)
      ├── User Directory (Auditor faculty profiles, active devices, credentials)
      └── System Config (Geofence coordinates, tolerance radius, verification mechanisms)
```

### 5. Component Hierarchy
- `App` (Global Context, Theme Provider, State Management)
  - `Login` (Self-contained authenticated portal)
  - `Layout` (Sidebar + Header wrapper)
    - `Sidebar` (Responsive drawer, navigation links)
    - `Header` (Profile info, theme toggler, live Geofence indicator)
    - `AuditorDashboard`
      - `MetricCards` (Compliance rate, days since last audit)
      - `NextAuditBanner` (Compliance schedule and checklist summary)
      - `RecentSubmissionsTable` (Past runs with status badges)
    - `AuditWizard`
      - `VerificationStep` (Geofence status map, IP check, physical token input)
      - `ChecklistForm` (Dynamic categories, status selectors: Pass/Fail/N-A, text notes)
      - `EvidenceUploader` (Simulated camera webcam capture container)
      - `ConfirmationStep` (Summary of audit findings and submission payload)
    - `AdminDashboard`
      - `KPIGrid` (Global compliance score, active alerts, response times)
      - `ComplianceChart` (ECharts line chart showing audit scores over time)
      - `CategoryRadarChart` (ECharts radar showing category-wise performance)
      - `AlertList` (Expired items, failed audits, geofence exceptions)
    - `AdminRecords`
      - `RecordsTable` (Searchable list of audits with verification badges)
      - `RecordDetailsPanel` (Slide-out panel: geolocation coordinates, photo vault, signature pad, PDF generator)

### 6. Responsive Layout Strategy
- **Mobile First Approach:** The Auditor dashboard and Audit Wizard are fully responsive and optimized for mobile devices (smartphones/tablets), as auditors will carry mobile phones or tablets to the Medical Center to complete checks on-site.
- **Admin Optimization:** The Admin dashboard is designed primarily for desktop/tablet screens (`lg` layouts) with comprehensive grid splitting for charts, maps, and detailed lists, collapsing to single-column feeds on smaller viewports.
- **Components:** Flexible CSS Flexbox and Grid layouts using Tailwind CSS. Modal boxes and side panels use screen-height sheets on mobile and right-aligned overlays on desktop.

---

## Technical Details & Architecture

We will build this application using **React + Vite + Tailwind CSS**. Since the project directory is empty, we will initialize a clean, lightweight React single-page app containing both simulated client and administrative panels. State is managed globally in memory and persisted in `localStorage` to create a robust, interactive, and completely operational mock prototype.

### Anti-Proxy Verification System (How it Works)
1. **Geofencing Check:** The app checks the user's current location via `navigator.geolocation`. If the location matches the BIT Medical Center coordinates (Lat: `11.5034`, Lng: `77.2444`) within a `50m` threshold, it unlocks. For testing purposes, we provide a "Simulate Auditor Location" panel so users can mock being "On Campus" or "Off Campus (Proxy Warning)".
2. **Network IP Verification:** Simulates campus intranet checking (e.g., matching the IP mask `10.22.x.x` or `172.16.x.x` for BIT campus Wi-Fi).
3. **Live Evidence Capture:** Uses a simulated camera component that prompts for camera permissions and takes a webcam/device-camera snapshot of the audit site.
4. **Physical Token Verification:** Auditors must enter a "Dynamic Terminal Key". In a real deployment, this key is rotated every 10 minutes on a monitor physically mounted inside the BIT Medical Center.

---

## Proposed Changes

We will generate a modern, fully styled, single-page application structure inside the workspace `c:/Users/User/Desktop/BIT-medicalcenter` using Vite and React.

### Core Structure:
#### [NEW] [package.json](file:///c:/Users/User/Desktop/BIT-medicalcenter/package.json)
Contains all required dependencies: `react`, `react-dom`, `lucide-react`, `echarts`, `echarts-for-react`, `date-fns`, and `tailwindcss` configuration.

#### [NEW] [vite.config.js](file:///c:/Users/User/Desktop/BIT-medicalcenter/vite.config.js)
Vite server configuration.

#### [NEW] [tailwind.config.js](file:///c:/Users/User/Desktop/BIT-medicalcenter/tailwind.config.js)
Tailwind configurations, including custom colors (Zinc themes, Emerald success, Rose error) and dark mode utility classes.

#### [NEW] [postcss.config.js](file:///c:/Users/User/Desktop/BIT-medicalcenter/postcss.config.js)
PostCSS configuration for compiling Tailwind CSS.

#### [NEW] [index.html](file:///c:/Users/User/Desktop/BIT-medicalcenter/index.html)
Main HTML file importing the stylesheet and JS entry points. Includes DM Sans and JetBrains Mono fonts.

#### [NEW] [src/index.css](file:///c:/Users/User/Desktop/BIT-medicalcenter/src/index.css)
Global styling sheet setting up Tailwind directives, dark-mode styling variables, custom scrollbars, and interactive transitions.

#### [NEW] [src/main.jsx](file:///c:/Users/User/Desktop/BIT-medicalcenter/src/main.jsx)
React DOM mounting file.

#### [NEW] [src/data/mockData.js](file:///c:/Users/User/Desktop/BIT-medicalcenter/src/data/mockData.js)
Realistic Mock Data including:
- **Auditors list:** Faculty info (e.g., Dr. A. Ramesh, Dept of Biotechnology; Mrs. S. Priya, Dept of Biomedical Engineering).
- **Recent Audits history:** Verification results, GPS log details, category scores, ambulance health status, expired medicines found.
- **Checklist template:** Structured questions (e.g., Emergency oxygen cylinder pressure, Nebulizer operational status, Ambulance fitness cert expiration, first aid inventory levels, duty doctor log validation).

#### [NEW] [src/App.jsx](file:///c:/Users/User/Desktop/BIT-medicalcenter/src/App.jsx)
The main controller of the app, containing:
- Application routing (Login -> Admin/Auditor workspace navigation)
- Theme provider (Light/Dark mode)
- Shared app states (Mock database, active session, geofence customization configuration)

#### [NEW] [src/components/Login.jsx](file:///c:/Users/User/Desktop/BIT-medicalcenter/src/components/Login.jsx)
Premium, responsive Login page with role-specific logins, input error handling, and college branding.

#### [NEW] [src/components/AuditorDashboard.jsx](file:///c:/Users/User/Desktop/BIT-medicalcenter/src/components/AuditorDashboard.jsx)
The dashboard for faculty auditors. Shows metrics, countdowns, and a list of their past audits. Includes a "Start Audit" workflow button.

#### [NEW] [src/components/AuditWizard.jsx](file:///c:/Users/User/Desktop/BIT-medicalcenter/src/components/AuditWizard.jsx)
The multi-step geofenced audit checklist workflow, guiding the auditor through safety validations, live photo taking, and dynamic token validation.

#### [NEW] [src/components/AdminDashboard.jsx](file:///c:/Users/User/Desktop/BIT-medicalcenter/src/components/AdminDashboard.jsx)
The main administrator page: executive graphs (compliance ratings, performance categories, audit records list, and warning lists).

#### [NEW] [src/components/AdminRecords.jsx](file:///c:/Users/User/Desktop/BIT-medicalcenter/src/components/AdminRecords.jsx)
The admin audit inspection console. Features a list of audits and a detailed sliding side inspector showing geofence logs, mapped location pins, compliance scores, individual item answers, and live photo evidence.

#### [NEW] [src/components/AdminChecklistManager.jsx](file:///c:/Users/User/Desktop/BIT-medicalcenter/src/components/AdminChecklistManager.jsx)
Allows the admin to configure checking items and rules.

#### [NEW] [src/components/AdminSettings.jsx](file:///c:/Users/User/Desktop/BIT-medicalcenter/src/components/AdminSettings.jsx)
Admin settings panel, including coordinates of geofence (BIT Medical Center coordinates), IP ranges, and device whitelist records.

---

## Verification Plan

### Automated Build & Lint Verification
1. Run `npm run build` to verify the production compiler runs with zero errors.
2. Run standard styling and TypeScript/ESLint rules.

### Manual Verification Flow (via Browser Subagent)
1. **Verification of Login:**
   - Log in as Auditor (`auditor@bit.edu.in` / `auditor123`) -> Redirect to Auditor Dashboard.
   - Log in as Admin (`admin@bit.edu.in` / `admin123`) -> Redirect to Admin Dashboard.
2. **Verification of Auditor Geofencing & Audit Wizard:**
   - On the auditor dashboard, start a new audit.
   - Test "Off Campus" location simulation -> Verify that the geofence warning appears and prevents proceeding.
   - Toggle to "On Campus" -> Verify that the warning clears and allows starting the audit checklist.
   - Fill out the 4-step checklist (mocking passes, failures, and adding comments).
   - Simulate camera selfie/capture -> Verify that the picture is saved.
   - Enter the Dynamic verification code -> Complete submission and verify that the success state appears.
3. **Verification of Admin Dashboard:**
   - Log in as Admin.
   - Verify that ECharts charts (Compliance over time, category performance radar) render correctly.
   - Go to "Audit Records" -> Click on the newly submitted audit -> Verify that the detail panel opens showing correct auditor name, geofence log status (On-site), photo evidence, and checklist items.
   - Verify theme toggle switches between Light and Dark modes.
