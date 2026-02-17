// ──────────────────────────────────────────────
// Types
// ──────────────────────────────────────────────

export interface CustomField {
  id: string;
  label: string;
  value: string;
}

export interface Sponsor {
  name: string;
  logoUrl?: string;
}

export interface Program {
  id: string;
  name: string;
  description: string;
  startDate: string;        // ISO
  endDate: string;          // ISO
  progress: number;         // 0–100
  status: "draft" | "upcoming" | "live" | "completed";
  sponsors: Sponsor[];
  attendeeCount: number;
  registrationLink: string;
  customFields: CustomField[];
}

export interface Event {
  id: string;
  programId: string;        // FK → Program
  name: string;
  description: string;
  date: string;             // ISO
  status: "draft" | "upcoming" | "live" | "completed";
  sponsors: Sponsor[];
  attendeeCount: number;
  registrationLink: string;
  customFields: CustomField[];
}

export interface Person {
  id: string;
  name: string;
  email: string;
  phone: string;
  jobTitle: string;
  company: string;
  attendedPrograms: string[];
  attendedEvents: string[];
}

// ──────────────────────────────────────────────
// Seed Data — Programs
// ──────────────────────────────────────────────

export const initialPrograms: Program[] = [
  {
    id: "prog-1",
    name: "Iraq Tech Leaders Summit",
    description: "A flagship program bringing together Iraq's top technology leaders to discuss digital transformation, AI adoption, and startup ecosystems across the region.",
    startDate: "2026-01-15T09:00:00.000Z",
    endDate: "2026-04-15T17:00:00.000Z",
    progress: 65,
    status: "live",
    sponsors: [
      { name: "Asiacell", logoUrl: "/sponsors/asiacell.png" },
      { name: "Zain Iraq" },
      { name: "IQ Group" },
    ],
    attendeeCount: 245,
    registrationLink: "https://example.com/register/tech-leaders",
    customFields: [{ id: "cf-1", label: "Venue", value: "Baghdad International Fair" }],
  },
  {
    id: "prog-2",
    name: "Young Entrepreneurs Bootcamp",
    description: "An intensive 8-week bootcamp designed to equip young Iraqi entrepreneurs with business strategy, financial literacy, and pitch skills.",
    startDate: "2025-11-01T08:00:00.000Z",
    endDate: "2026-01-10T17:00:00.000Z",
    progress: 100,
    status: "completed",
    sponsors: [{ name: "UNDP Iraq" }, { name: "Al-Rafidain Bank" }],
    attendeeCount: 120,
    registrationLink: "https://example.com/register/bootcamp",
    customFields: [{ id: "cf-2", label: "Cohort", value: "Cohort 4" }],
  },
  {
    id: "prog-3",
    name: "Women in STEM Initiative",
    description: "A mentorship and scholarship program empowering Iraqi women pursuing careers in science, technology, engineering, and mathematics.",
    startDate: "2026-04-01T10:00:00.000Z",
    endDate: "2026-09-01T17:00:00.000Z",
    progress: 0,
    status: "upcoming",
    sponsors: [{ name: "UNESCO" }, { name: "Iraqi Ministry of Education" }],
    attendeeCount: 89,
    registrationLink: "https://example.com/register/women-stem",
    customFields: [],
  },
  {
    id: "prog-4",
    name: "Digital Government Workshop",
    description: "Training government officials on e-governance platforms, cybersecurity best practices, and digital citizen services.",
    startDate: "2026-02-01T09:00:00.000Z",
    endDate: "2026-05-20T17:00:00.000Z",
    progress: 35,
    status: "live",
    sponsors: [{ name: "World Bank" }, { name: "Iraqi Tech Alliance" }],
    attendeeCount: 67,
    registrationLink: "https://example.com/register/digi-gov",
    customFields: [{ id: "cf-3", label: "Ministry", value: "Ministry of Communications" }],
  },
  {
    id: "prog-5",
    name: "Creative Industries Accelerator",
    description: "A 12-week accelerator for Iraqi creatives in film, design, music, and gaming to develop sustainable business models.",
    startDate: "2026-05-10T08:00:00.000Z",
    endDate: "2026-08-10T17:00:00.000Z",
    progress: 0,
    status: "draft",
    sponsors: [{ name: "British Council Iraq" }, { name: "Orange Corners" }],
    attendeeCount: 0,
    registrationLink: "https://example.com/register/creative",
    customFields: [],
  },
  {
    id: "prog-6",
    name: "Agribusiness Modernization Program",
    description: "Bringing modern agricultural techniques and supply chain technology to Iraqi farmers and agribusiness owners.",
    startDate: "2025-08-01T07:00:00.000Z",
    endDate: "2025-11-30T17:00:00.000Z",
    progress: 100,
    status: "completed",
    sponsors: [{ name: "FAO" }, { name: "Al-Zawraa Group" }],
    attendeeCount: 198,
    registrationLink: "https://example.com/register/agri",
    customFields: [{ id: "cf-4", label: "Region", value: "Southern Iraq" }],
  },
];

// ──────────────────────────────────────────────
// Seed Data — Events (each linked to a Program)
// ──────────────────────────────────────────────

export const initialEvents: Event[] = [
  {
    id: "evt-1",
    programId: "prog-1",
    name: "Baghdad Innovation Week",
    description: "A week-long festival of hackathons, panels, and networking events celebrating Iraq's growing innovation ecosystem.",
    date: "2026-03-01T09:00:00.000Z",
    status: "upcoming",
    sponsors: [{ name: "Station Baghdad" }, { name: "Five One Labs" }],
    attendeeCount: 520,
    registrationLink: "https://example.com/register/innovation-week",
    customFields: [{ id: "cf-5", label: "Location", value: "Al-Rasheed Hotel, Baghdad" }],
  },
  {
    id: "evt-2",
    programId: "prog-1",
    name: "Erbil Startup Pitch Night",
    description: "An evening of live startup pitches where entrepreneurs present to a panel of regional investors and mentors.",
    date: "2026-02-14T18:00:00.000Z",
    status: "completed",
    sponsors: [{ name: "Kurdistan Investors Union" }, { name: "KAPITA" }],
    attendeeCount: 150,
    registrationLink: "https://example.com/register/pitch-night",
    customFields: [{ id: "cf-6", label: "Judges", value: "5 investors" }],
  },
  {
    id: "evt-3",
    programId: "prog-3",
    name: "Annual HR & Talent Forum",
    description: "Iraq's premier human resources conference exploring talent retention, remote work trends, and workforce development strategies.",
    date: "2026-04-20T08:30:00.000Z",
    status: "upcoming",
    sponsors: [{ name: "Hays Recruitment" }, { name: "Iraqi HR Association" }],
    attendeeCount: 310,
    registrationLink: "https://example.com/register/hr-forum",
    customFields: [],
  },
  {
    id: "evt-4",
    programId: "prog-4",
    name: "Cybersecurity Awareness Day",
    description: "A one-day event featuring workshops on threat detection, data privacy, and secure software development practices.",
    date: "2026-01-28T09:00:00.000Z",
    status: "completed",
    sponsors: [{ name: "Iraqi CERT" }, { name: "Cisco Iraq" }],
    attendeeCount: 185,
    registrationLink: "https://example.com/register/cybersec",
    customFields: [{ id: "cf-7", label: "Format", value: "Hybrid" }],
  },
  {
    id: "evt-5",
    programId: "prog-3",
    name: "Healthcare Innovation Summit",
    description: "Connecting healthtech startups with hospitals and clinics to showcase AI diagnostics, telemedicine, and digital health records.",
    date: "2026-05-05T10:00:00.000Z",
    status: "upcoming",
    sponsors: [{ name: "WHO Iraq" }, { name: "Médecins Sans Frontières" }],
    attendeeCount: 200,
    registrationLink: "https://example.com/register/healthtech",
    customFields: [],
  },
  {
    id: "evt-6",
    programId: "prog-6",
    name: "Basra Energy Transition Conference",
    description: "A two-day conference on renewable energy opportunities, oil-to-solar transition strategies, and green financing in Iraq.",
    date: "2025-12-10T08:00:00.000Z",
    status: "completed",
    sponsors: [{ name: "IEA" }, { name: "Basra Oil Company" }],
    attendeeCount: 430,
    registrationLink: "https://example.com/register/energy",
    customFields: [{ id: "cf-8", label: "Speakers", value: "22 international speakers" }],
  },
  {
    id: "evt-7",
    programId: "prog-2",
    name: "Mosul Arts & Culture Festival",
    description: "Celebrating Mosul's cultural revival through art exhibitions, musical performances, and storytelling workshops.",
    date: "2026-06-15T16:00:00.000Z",
    status: "upcoming",
    sponsors: [{ name: "UNESCO Heritage Fund" }, { name: "Mosul Cultural Center" }],
    attendeeCount: 780,
    registrationLink: "https://example.com/register/mosul-arts",
    customFields: [],
  },
  {
    id: "evt-8",
    programId: "prog-4",
    name: "E-Government Showcase",
    description: "Live demos of new digital government services including national ID integration, online permits, and smart city dashboards.",
    date: "2026-02-28T10:00:00.000Z",
    status: "live",
    sponsors: [{ name: "Iraqi Ministry of Communications" }],
    attendeeCount: 95,
    registrationLink: "https://example.com/register/egov-showcase",
    customFields: [{ id: "cf-9", label: "Format", value: "In-Person" }],
  },
];

// ──────────────────────────────────────────────
// Seed Data — People
// ──────────────────────────────────────────────

export const initialPeople: Person[] = [
  {
    id: "ppl-1",
    name: "Ahmed Al-Bayati",
    email: "ahmed.bayati@example.com",
    phone: "+964 770 123 4567",
    jobTitle: "CTO",
    company: "IQ Group",
    attendedPrograms: ["prog-1", "prog-4"],
    attendedEvents: ["evt-1", "evt-4"],
  },
  {
    id: "ppl-2",
    name: "Noor Ibrahim",
    email: "noor.ibrahim@example.com",
    phone: "+964 750 234 5678",
    jobTitle: "Founder & CEO",
    company: "TechBridge Iraq",
    attendedPrograms: ["prog-1"],
    attendedEvents: ["evt-1", "evt-2"],
  },
  {
    id: "ppl-3",
    name: "Layla Mustafa",
    email: "layla.mustafa@example.com",
    phone: "+964 780 345 6789",
    jobTitle: "HR Director",
    company: "Al-Rafidain Bank",
    attendedPrograms: ["prog-2"],
    attendedEvents: ["evt-3"],
  },
  {
    id: "ppl-4",
    name: "Omar Kareem",
    email: "omar.kareem@example.com",
    phone: "+964 770 456 7890",
    jobTitle: "Software Engineer",
    company: "Asiacell",
    attendedPrograms: ["prog-1", "prog-2"],
    attendedEvents: ["evt-4", "evt-6"],
  },
  {
    id: "ppl-5",
    name: "Zainab Hassan",
    email: "zainab.hassan@example.com",
    phone: "+964 751 567 8901",
    jobTitle: "Product Manager",
    company: "Miswag",
    attendedPrograms: ["prog-3"],
    attendedEvents: ["evt-1", "evt-5"],
  },
  {
    id: "ppl-6",
    name: "Tariq Al-Saadi",
    email: "tariq.saadi@example.com",
    phone: "+964 782 678 9012",
    jobTitle: "Investment Analyst",
    company: "Kurdistan Investors Union",
    attendedPrograms: [],
    attendedEvents: ["evt-2", "evt-6"],
  },
  {
    id: "ppl-7",
    name: "Dina Rasheed",
    email: "dina.rasheed@example.com",
    phone: "+964 770 789 0123",
    jobTitle: "Program Coordinator",
    company: "UNDP Iraq",
    attendedPrograms: ["prog-2", "prog-3", "prog-6"],
    attendedEvents: ["evt-3", "evt-7"],
  },
  {
    id: "ppl-8",
    name: "Yousif Al-Ani",
    email: "yousif.ani@example.com",
    phone: "+964 750 890 1234",
    jobTitle: "Cybersecurity Lead",
    company: "Iraqi CERT",
    attendedPrograms: ["prog-4"],
    attendedEvents: ["evt-4"],
  },
  {
    id: "ppl-9",
    name: "Sara Chalabi",
    email: "sara.chalabi@example.com",
    phone: "+964 780 901 2345",
    jobTitle: "Creative Director",
    company: "Meem Studio",
    attendedPrograms: ["prog-5"],
    attendedEvents: ["evt-7"],
  },
  {
    id: "ppl-10",
    name: "Hassan Majid",
    email: "hassan.majid@example.com",
    phone: "+964 770 012 3456",
    jobTitle: "Agronomist",
    company: "Al-Zawraa Group",
    attendedPrograms: ["prog-6"],
    attendedEvents: ["evt-6"],
  },
];
