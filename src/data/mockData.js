// Mock database for GeoAudit – Smart Fitness Certification Verification System
// Client: Bannari Amman Institute of Technology (BIT), Sathyamangalam, Tamil Nadu

export const MOCK_AUDITORS = [
  {
    id: "AUD-001",
    name: "Dr. A. Ramesh",
    dept: "Department of Biotechnology",
    email: "ramesh.a@bitsathy.ac.in",
    username: "auditor1",
    password: "password123",
    avatar: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=150&h=150&q=80",
    lastActive: "2026-07-25"
  },
  {
    id: "AUD-002",
    name: "Mrs. S. Priya",
    dept: "Department of Biomedical Engineering",
    email: "priya.s@bitsathy.ac.in",
    username: "auditor2",
    password: "password123",
    avatar: "https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&w=150&h=150&q=80",
    lastActive: "2026-07-28"
  },
  {
    id: "AUD-003",
    name: "Dr. K. Srinivasan",
    dept: "Department of Food Technology",
    email: "srinivasan.k@bitsathy.ac.in",
    username: "auditor3",
    password: "password123",
    avatar: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=150&h=150&q=80",
    lastActive: "2026-07-15"
  }
];

export const MOCK_ADMINS = [
  {
    id: "ADM-001",
    name: "Prof. R. M. Chidambaram",
    role: "Dean - Student Affairs / Chief Administrative Officer",
    email: "dean.sa@bitsathy.ac.in",
    username: "admin1",
    password: "password123",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&h=150&q=80"
  }
];

export const DEFAULT_GEOFENCE_SETTINGS = {
  centerLat: 11.5034,
  centerLng: 77.2444,
  radiusMeters: 50,
  targetIP: "172.16.",
  dynamicToken: "BIT-MED-7724",
  lastTokenRotated: "2026-07-28T16:45:00+05:30"
};

export const DEFAULT_CHECKLIST_TEMPLATE = [
  {
    id: "INF-01",
    category: "Emergency Infrastructure",
    question: "Oxygen Cylinders & Flowmeters",
    description: "Check if at least 2 oxygen cylinders are present, properly mounted, pressure is above 100 bar, and flowmeters are functional.",
    weight: 15
  },
  {
    id: "INF-02",
    category: "Emergency Infrastructure",
    question: "Nebulizer & Suction Machine",
    description: "Verify that the nebulizer is clean, tubing is sterile, and the suction apparatus has correct vacuum levels upon testing.",
    weight: 10
  },
  {
    id: "INF-03",
    category: "Emergency Infrastructure",
    question: "Defibrillator (AED) Operations",
    description: "Inspect battery status indicator (green flashing light), pad expiration date, and presence of shaver and scissors kit.",
    weight: 15
  },
  {
    id: "MED-01",
    category: "Pharmacy & Consumables",
    question: "Life-Saving Drug Stock Verification",
    description: "Verify that critical emergency drugs (Adrenaline, Atropine, Hydrocortisone, Sorbitrate) are in stock and stored securely.",
    weight: 15
  },
  {
    id: "MED-02",
    category: "Pharmacy & Consumables",
    question: "Medicine Expiration Check",
    description: "Sample at least 15 active drug packages in the pharmacy. Zero expired medicines should be present on pharmacy shelves.",
    weight: 15
  },
  {
    id: "AMB-01",
    category: "Ambulance Readiness",
    question: "Ambulance Oxygen and First Aid Kit",
    description: "Verify ambulance-mounted oxygen cylinder fill status, regulator functionality, and completeness of the emergency trauma bag inside the vehicle.",
    weight: 10
  },
  {
    id: "AMB-02",
    category: "Ambulance Readiness",
    question: "Ambulance Fitness & Maintenance Certificates",
    description: "Verify valid Fitness Certificate (FC), vehicle pollution certificate, insurance documentation, and check fuel indicator (above half tank).",
    weight: 10
  },
  {
    id: "SAN-01",
    category: "Sanitation & Bio-Waste",
    question: "Bio-Medical Waste Segregation & Disposal Logs",
    description: "Check if color-coded bins (Red, Yellow, Blue, Black) are present with bags. Verify disposal log entries match periodic pickup intervals.",
    weight: 10
  }
];

export const INITIAL_AUDIT_RECORDS = [
  {
    id: "AUD-REC-101",
    date: "2026-07-13T10:30:00+05:30",
    auditorId: "AUD-002",
    auditorName: "Mrs. S. Priya",
    auditorDept: "Department of Biomedical Engineering",
    complianceScore: 95,
    verification: {
      geofence: {
        status: "Pass",
        lat: 11.50342,
        lng: 77.24438,
        distanceMeters: 4.8
      },
      network: {
        status: "Pass",
        ipAddress: "172.16.42.105"
      },
      token: {
        status: "Pass",
        enteredToken: "BIT-MED-1290"
      },
      device: {
        status: "Pass",
        browser: "Chrome Mobile v122",
        os: "Android 14"
      }
    },
    checklist: [
      { id: "INF-01", status: "Pass", notes: "Pressure at 120 bar. Both flowmeters working." },
      { id: "INF-02", status: "Pass", notes: "Suction machine working fine." },
      { id: "INF-03", status: "Pass", notes: "AED checked, green light flashing, pads expire Oct 2027." },
      { id: "MED-01", status: "Pass", notes: "Emergency drug box fully stocked." },
      { id: "MED-02", status: "Pass", notes: "No expired drugs found in the sampled sets." },
      { id: "AMB-01", status: "Pass", notes: "Ambulance kit is complete." },
      { id: "AMB-02", status: "Fail", notes: "Ambulance fuel indicator is just below half tank. Instructed driver to refuel.", penalty: 5 },
      { id: "SAN-01", status: "Pass", notes: "Disposal logs updated, bins are clean and appropriately bagged." }
    ],
    evidencePhotos: [
      {
        itemId: "AMB-02",
        url: "https://images.unsplash.com/photo-1516574187841-cb9cc2ca948b?auto=format&fit=crop&w=400&h=300&q=80",
        description: "Ambulance dashboard fuel check"
      },
      {
        itemId: "INF-01",
        url: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=400&h=300&q=80",
        description: "Oxygen cylinders in Medical Center"
      }
    ],
    status: "Approved",
    adminRemarks: "Good compliance overall. Please ensure the ambulance fuel is topped up as per protocol.",
    reviewedBy: "Prof. R. M. Chidambaram"
  },
  {
    id: "AUD-REC-098",
    date: "2026-06-28T09:15:00+05:30",
    auditorId: "AUD-001",
    auditorName: "Dr. A. Ramesh",
    auditorDept: "Department of Biotechnology",
    complianceScore: 80,
    verification: {
      geofence: {
        status: "Pass",
        lat: 11.50338,
        lng: 77.24445,
        distanceMeters: 6.2
      },
      network: {
        status: "Pass",
        ipAddress: "172.16.12.33"
      },
      token: {
        status: "Pass",
        enteredToken: "BIT-MED-8891"
      },
      device: {
        status: "Pass",
        browser: "Safari Mobile v17.2",
        os: "iOS 17.2"
      }
    },
    checklist: [
      { id: "INF-01", status: "Pass", notes: "Both cylinders functional." },
      { id: "INF-02", status: "Pass", notes: "Nebulizer is functional." },
      { id: "INF-03", status: "Fail", notes: "AED battery showing low battery warning (yellow light). Pad expiration okay.", penalty: 15 },
      { id: "MED-01", status: "Pass", notes: "Emergency box fully stocked." },
      { id: "MED-02", status: "Fail", notes: "Found 2 expired Paracetamol suspensions on shelf. Immediately discarded.", penalty: 5 },
      { id: "AMB-01", status: "Pass", notes: "Ambulance supplies verified." },
      { id: "AMB-02", status: "Pass", notes: "Vehicle fitness cert and logs correct." },
      { id: "SAN-01", status: "Pass", notes: "Segregation followed properly." }
    ],
    evidencePhotos: [
      {
        itemId: "INF-03",
        url: "https://images.unsplash.com/photo-1603398938378-e54eab446dde?auto=format&fit=crop&w=400&h=300&q=80",
        description: "AED unit showing low battery indicator"
      },
      {
        itemId: "MED-02",
        url: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=400&h=300&q=80",
        description: "Discarded expired vials"
      }
    ],
    status: "Warning",
    adminRemarks: "Low battery warning on Defibrillator is critical. Immediate ticket raised to Bio-Medical Engineering department. Verified replacement on 2026-06-29.",
    reviewedBy: "Prof. R. M. Chidambaram"
  },
  {
    id: "AUD-REC-095",
    date: "2026-06-13T14:45:00+05:30",
    auditorId: "AUD-003",
    auditorName: "Dr. K. Srinivasan",
    auditorDept: "Department of Food Technology",
    complianceScore: 100,
    verification: {
      geofence: {
        status: "Pass",
        lat: 11.50341,
        lng: 77.24441,
        distanceMeters: 1.5
      },
      network: {
        status: "Pass",
        ipAddress: "172.16.89.21"
      },
      token: {
        status: "Pass",
        enteredToken: "BIT-MED-2245"
      },
      device: {
        status: "Pass",
        browser: "Chrome v122",
        os: "Windows 11"
      }
    },
    checklist: [
      { id: "INF-01", status: "Pass", notes: "Verified. All okay." },
      { id: "INF-02", status: "Pass", notes: "Nebulizer is functional." },
      { id: "INF-03", status: "Pass", notes: "AED checked, functional." },
      { id: "MED-01", status: "Pass", notes: "All emergency drugs present." },
      { id: "MED-02", status: "Pass", notes: "Verified 20 items, zero expired." },
      { id: "AMB-01", status: "Pass", notes: "Verified." },
      { id: "AMB-02", status: "Pass", notes: "Ambulance fitness is up to date." },
      { id: "SAN-01", status: "Pass", notes: "Disposal protocols verified." }
    ],
    evidencePhotos: [],
    status: "Approved",
    adminRemarks: "Excellent audit. 100% compliance score.",
    reviewedBy: "Prof. R. M. Chidambaram"
  },
  {
    id: "AUD-REC-090",
    date: "2026-05-29T16:00:00+05:30",
    auditorId: "AUD-002",
    auditorName: "Mrs. S. Priya",
    auditorDept: "Department of Biomedical Engineering",
    complianceScore: 65,
    verification: {
      geofence: {
        status: "Fail", // Proxy audit flagged! Location was outside campus
        lat: 11.4988,
        lng: 77.2392,
        distanceMeters: 742.5
      },
      network: {
        status: "Fail",
        ipAddress: "103.88.24.12" // Public IP, not campus intranet
      },
      token: {
        status: "Fail",
        enteredToken: "UNKNOWN"
      },
      device: {
        status: "Pass",
        browser: "Chrome Mobile v121",
        os: "Android 13"
      }
    },
    checklist: [
      { id: "INF-01", status: "Pass", notes: "Assumed ok." },
      { id: "INF-02", status: "Pass", notes: "Assumed ok." },
      { id: "INF-03", status: "Fail", notes: "Unable to inspect physical AED pads.", penalty: 15 },
      { id: "MED-01", status: "Pass", notes: "Assumed ok." },
      { id: "MED-02", status: "Fail", notes: "Stock shelf expiry check not completed physically.", penalty: 10 },
      { id: "AMB-01", status: "Pass", notes: "Assumed ok." },
      { id: "AMB-02", status: "Fail", notes: "Driver not present to inspect logs.", penalty: 10 },
      { id: "SAN-01", status: "Pass", notes: "Assumed ok." }
    ],
    evidencePhotos: [],
    status: "Rejected",
    adminRemarks: "FLAGGED PROXY AUDIT. Location telemetry indicates submission from staff quarters. Network logs show connection via private mobile hotspot. Verification token was incorrect. Audit rejected and faculty notified. Re-audit conducted physically on 2026-05-30.",
    reviewedBy: "Prof. R. M. Chidambaram"
  }
];
