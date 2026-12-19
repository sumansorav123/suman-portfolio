export type Project = {
  slug: string;
  name: string;
  eyebrow: string;
  description: string;
  longDescription: string;
  category: string;
  technologies: string[];
  highlights: string[];
  href: string;
  relatedRepository?: string;
  updatedAt: string;
  status: string;
  featured?: boolean;
  metrics?: { value: string; label: string }[];
  architecture: { name: string; detail: string; technology?: string; input?: string; output?: string; checks?: string }[];
  verifiedNotes: string[];
};

export const projects: Project[] = [
  {
    slug: "ecommerce-analytics-platform",
    name: "E-Commerce Analytics Platform",
    eyebrow: "Data engineering · Flagship",
    description:
      "A layered analytics platform for transforming Olist e-commerce data into structured, analytics-ready datasets.",
    longDescription:
      "A practical data engineering project built around the Brazilian E-Commerce Public Dataset by Olist. The repository contains Python ingestion scripts for Bronze and Silver layers, SQL transformations and dimensional models for Gold, data quality work, and six SQL-driven analytics exports. Its README describes the project as in development, so the portfolio presents it as an evolving build rather than a finished production system.",
    category: "Data Engineering",
    technologies: ["Python", "Pandas", "SQL", "PostgreSQL", "Neon", "Power BI"],
    highlights: [
      "Chunked raw ingestion across nine source CSV datasets",
      "Bronze and Silver schema loading using Python and SQLAlchemy",
      "Gold-layer fact and dimension models defined in SQL",
      "Six analytics exports including sales, customer, seller, delivery, and reviews",
    ],
    href: "https://github.com/sumansorav123/ecommerce-analytics-platform",
    updatedAt: "2026-12-10",
    status: "In development",
    featured: true,
    metrics: [
      { value: "9", label: "Source datasets" },
      { value: "1,000,163", label: "Raw geolocation records" },
      { value: "261,831", label: "Duplicate geolocation records removed" },
      { value: "738,332", label: "Cleaned geolocation records" },
      { value: "74", label: "Data quality checks passed" },
      { value: "2", label: "Checks flagged for review" },
      { value: "112,650", label: "Fact table records" },
      { value: "98,666", label: "Distinct orders" },
      { value: "24 months", label: "Analytical reporting period" },
      { value: "6", label: "Analytics exports" },
    ],
    architecture: [
      { name: "Source data", detail: "Nine Olist CSV datasets provide customer, order, item, product, seller, payment, review, and location records.", technology: "CSV · Olist public dataset", input: "Original CSV source files", output: "Nine source datasets ready for ingestion", checks: "Source file presence and expected dataset list." },
      { name: "Bronze", detail: "Python streams raw CSV files in chunks and stores source columns in PostgreSQL's bronze schema.", technology: "Python · Pandas · SQLAlchemy · PostgreSQL", input: "Raw CSV rows (25,000-row chunks)", output: "Source-shaped tables in the bronze schema", checks: "Existing table guard; row counts are reported during ingestion." },
      { name: "Silver", detail: "Python loads cleaned datasets into typed tables; data preparation and quality validation happen before analytics.", technology: "Python · Pandas · PostgreSQL", input: "Prepared, cleaned CSV datasets", output: "Typed tables in the silver schema", checks: "The project documents duplicate, key, missing-value, date, and referential-integrity checks." },
      { name: "Gold", detail: "SQL builds a sales fact table and descriptive dimensions for analytical queries.", technology: "PostgreSQL SQL · dimensional modeling", input: "Silver-layer tables", output: "Gold sales fact and dimension tables", checks: "Model validation should confirm fact grain, unique dimension keys, and referential integrity." },
      { name: "Analytics", detail: "SQL queries export six business views for reporting and Power BI exploration.", technology: "PostgreSQL SQL · CSV exports · Power BI (planned/reporting layer)", input: "Gold facts and dimensions plus review data", output: "Six business analysis CSV exports", checks: "An export validation script is present; report values should be reconciled after each data run." },
    ],
    verifiedNotes: [
      "The repository README identifies the project as in development.",
      "The repository contains Bronze/Silver ingestion scripts, Gold SQL models, and six analytics export queries.",
      "Record-count metrics shown here were supplied in the project brief; refresh them against the current data run before using them in external materials.",
      "The repository contains overlapping SQL versions: some export queries use item_price/purchase_date while the current Gold fact DDL uses price/purchase_date_key. Reconcile the active schema and query sequence before claiming reproducible end-to-end results.",
    ],
  },
  {
    slug: "upwatch-monitoring-system",
    name: "UpWatch",
    eyebrow: "Full-stack engineering",
    description:
      "A multi-user website uptime monitor with scheduled checks, incident detection, and account-level dashboards.",
    longDescription:
      "UpWatch is a MERN-style uptime monitoring application with a React/Vite client and an Express/Mongoose backend. Its repository documentation describes a 60-second checking cycle, outage and recovery incidents, website management, and availability summaries. The backend includes focused tests for authentication, monitoring, rate limits, statistics, and website APIs.",
    category: "Software Development",
    technologies: ["React", "JavaScript", "Node.js", "Express", "MongoDB", "Jest"],
    highlights: [
      "Periodic website monitoring and incident state transitions",
      "User accounts and website management",
      "Availability summaries and recent-check views",
      "Backend test coverage for key application flows",
    ],
    href: "https://github.com/sumansorav123/upWatch-monitoring-System",
    updatedAt: "2026-12-12",
    status: "Public repository",
    architecture: [
      { name: "React client", detail: "Vite-based interface for dashboards, websites, recent checks, and incidents.", technology: "React · Vite", input: "User actions", output: "Dashboard and monitoring views" },
      { name: "Express API", detail: "Node.js backend handles authentication, monitoring, and application requests.", technology: "Node.js · Express", input: "Client HTTP requests", output: "Validated API responses" },
      { name: "Monitoring worker", detail: "Checks active sites on a 60-second cadence and detects state changes.", technology: "Node.js", input: "Active monitored websites", output: "Availability checks and incident changes" },
      { name: "MongoDB", detail: "Mongoose models persist users, monitored sites, checks, and incident records.", technology: "MongoDB · Mongoose", input: "Application records", output: "Persistent user and monitoring data" },
    ],
    verifiedNotes: [
      "The project README and server manifest identify a MERN-style architecture.",
      "The repository includes server tests for authentication, monitoring, rate limiting, statistics, and website routes.",
    ],
  },
  {
    slug: "signbridge",
    name: "SignBridge",
    eyebrow: "Accessibility · AI prototype",
    description:
      "An inclusive live-learning prototype bringing teachers and hearing and deaf students into the same classroom experience.",
    longDescription:
      "The newer SignBridge_education repository documents a React/Vite frontend and FastAPI backend for classrooms, captions, translation status, attendance, and materials, with WebRTC/WebSocket communication. The project is explicitly a functional prototype / pre-production: real-device media, translation providers, TURN traversal, and qualified Indian Sign Language review remain unverified. A prior browser-only SignBridge prototype is linked as related work.",
    category: "AI & Accessibility",
    technologies: ["React", "Vite", "FastAPI", "PostgreSQL", "WebRTC", "MediaPipe", "Three.js"],
    highlights: [
      "Separate React/Vite client and FastAPI service with organized API, database, and feature modules",
      "Classroom-oriented features include captions, enrollment, attendance, and materials",
      "Backend and frontend test suites and deployment documentation are present",
      "Test status documentation distinguishes automated passes from unverified physical-device behavior",
    ],
    href: "https://github.com/sumansorav123/SignBridge_education",
    relatedRepository: "https://github.com/sumansorav123/SignBridge",
    updatedAt: "2026-11-03",
    status: "Functional prototype · pre-production",
    architecture: [
      { name: "React client", detail: "Vite frontend organizes pages, components, hooks, and API calls for teacher and student experiences.", technology: "React 19 · Vite · Tailwind", input: "Teacher/student actions and browser media", output: "Classroom UI, captions, and controls" },
      { name: "FastAPI service", detail: "Python backend organizes API, authentication, data access, and feature-specific services.", technology: "FastAPI · SQLAlchemy · Alembic", input: "Authenticated client requests", output: "Classroom APIs and validated responses" },
      { name: "Live classroom", detail: "WebSocket signaling and WebRTC support live classroom communication; physical media verification remains unrun.", technology: "WebSocket · WebRTC", input: "Approved classroom participants", output: "Signaling, captions, and media paths" },
      { name: "Data layer", detail: "The project documents PostgreSQL for production and explicitly configured SQLite for local development and tests.", technology: "PostgreSQL · SQLite · SQLAlchemy", input: "Users, classrooms, materials, and events", output: "Persistent classroom records" },
      { name: "Experimental capabilities", detail: "Three.js avatar and MediaPipe hand-tracking are demos; the repository states signs are not interpreter-reviewed and hand tracking is not sign recognition.", technology: "Three.js · MediaPipe Tasks Vision", input: "Demo animation / camera frames", output: "Experimental avatar or hand landmarks", checks: "No qualified ISL review; real-device camera and media tests are explicitly not run." },
    ],
    verifiedNotes: [
      "The README labels this project a functional prototype / pre-production and points to test-status documentation.",
      "The feature-status document marks physical WebRTC/media, real translation provider behavior, TURN traversal, and qualified ISL review as unverified or blocked.",
      "A related earlier browser-only SignBridge repository is available at the linked related project URL.",
    ],
  },
];

export const featuredProjects = projects.filter((project) => project.featured || project.slug !== "ecommerce-analytics-platform");

export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug);
}
