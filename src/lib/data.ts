export type Status =
  | "Saved"
  | "Applied"
  | "Online Assessment"
  | "Interview"
  | "Selected"
  | "Rejected"
  | "Withdrawn";
export type Job = {
  id: string;
  title: string;
  company: string;
  logo: string;
  description: string;
  skills: string[];
  preferred: string[];
  degrees: string[];
  years: number[];
  minCgpa?: number;
  requiredExperience?: string;
  location: string;
  type: "Internship" | "Full-time" | "Unknown";
  mode: "Remote" | "Hybrid" | "On-site" | "Unknown";
  salary: string;
  deadline: string;
  created: string;
  url: string;
  source: string;
  verified: boolean;
  lastVerified?: string;
  published: boolean;
};
export type Student = {
  id: string;
  name: string;
  email: string;
  branch: string;
  year: number;
  cgpa: number | null;
  skills: string[];
  interests: string[];
  types: string[];
  locations: string[];
  remote: boolean;
};
export function localDateString(value = new Date()) {
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
const today = new Date();
const date = (n: number) =>
  localDateString(
    new Date(today.getFullYear(), today.getMonth(), today.getDate() + n),
  );
const specs: [
  string,
  string,
  string[],
  string[],
  number[],
  string,
  string,
  string,
  string,
][] = [
  [
    "Frontend Engineering Intern",
    "Razorpay",
    ["React", "TypeScript", "CSS", "JavaScript"],
    ["Frontend", "Fintech"],
    [2026, 2027],
    "Bengaluru",
    "Internship",
    "Hybrid",
    "₹45,000 / month",
  ],
  [
    "Backend Engineer Intern",
    "Postman",
    ["Node.js", "PostgreSQL", "REST APIs", "TypeScript"],
    ["Backend", "Developer tools"],
    [2026, 2027],
    "Remote",
    "Internship",
    "Remote",
    "₹40,000 / month",
  ],
  [
    "Machine Learning Intern",
    "Sarvam AI",
    ["Python", "PyTorch", "Machine Learning", "NLP"],
    ["AI", "Research"],
    [2026, 2027],
    "Bengaluru",
    "Internship",
    "On-site",
    "₹50,000 / month",
  ],
  [
    "Data Science Intern",
    "Meesho",
    ["Python", "SQL", "Statistics", "Pandas"],
    ["Data", "E-commerce"],
    [2026, 2027],
    "Bengaluru",
    "Internship",
    "Hybrid",
    "₹35,000 / month",
  ],
  [
    "Full Stack Developer",
    "Atlassian",
    ["React", "Node.js", "TypeScript", "PostgreSQL"],
    ["Full-stack", "SaaS"],
    [2026],
    "Bengaluru",
    "Full-time",
    "Hybrid",
    "₹18–24 LPA",
  ],
  [
    "Product Design Intern",
    "Figma",
    ["Figma", "Prototyping", "User Research", "Visual Design"],
    ["Design", "Product"],
    [2026, 2027],
    "Remote",
    "Internship",
    "Remote",
    "₹30,000 / month",
  ],
  [
    "DevOps Engineering Intern",
    "PhonePe",
    ["Linux", "Docker", "Kubernetes", "AWS"],
    ["DevOps", "Infrastructure"],
    [2026, 2027],
    "Pune",
    "Internship",
    "Hybrid",
    "₹40,000 / month",
  ],
  [
    "Software Engineer I",
    "Freshworks",
    ["Java", "Data Structures", "SQL", "REST APIs"],
    ["Backend", "SaaS"],
    [2026],
    "Chennai",
    "Full-time",
    "On-site",
    "₹14–18 LPA",
  ],
  [
    "AI Research Intern",
    "Google Research",
    ["Python", "PyTorch", "Machine Learning", "Research"],
    ["AI", "Research"],
    [2027],
    "Bengaluru",
    "Internship",
    "Hybrid",
    "₹65,000 / month",
  ],
  [
    "Frontend Developer Intern",
    "CRED",
    ["React", "JavaScript", "CSS", "Accessibility"],
    ["Frontend", "Fintech"],
    [2026, 2027],
    "Bengaluru",
    "Internship",
    "Hybrid",
    "₹40,000 / month",
  ],
  [
    "Data Analyst Intern",
    "Swiggy",
    ["SQL", "Python", "Tableau", "Statistics"],
    ["Data", "Analytics"],
    [2026, 2027],
    "Bengaluru",
    "Internship",
    "On-site",
    "₹30,000 / month",
  ],
  [
    "Cloud Platform Intern",
    "Arista Networks",
    ["Linux", "Python", "Networking", "Docker"],
    ["Infrastructure", "Cloud"],
    [2026, 2027],
    "Bengaluru",
    "Internship",
    "On-site",
    "₹45,000 / month",
  ],
  [
    "Product Management Intern",
    "Razorpay",
    ["Product Analytics", "SQL", "Communication", "Figma"],
    ["Product", "Fintech"],
    [2026, 2027],
    "Bengaluru",
    "Internship",
    "Hybrid",
    "₹35,000 / month",
  ],
  [
    "Backend Developer",
    "Groww",
    ["Java", "Spring Boot", "PostgreSQL", "Microservices"],
    ["Backend", "Fintech"],
    [2026],
    "Bengaluru",
    "Full-time",
    "Hybrid",
    "₹20–28 LPA",
  ],
  [
    "UX Research Intern",
    "Microsoft",
    ["User Research", "Figma", "Prototyping", "Communication"],
    ["Design", "Research"],
    [2026, 2027],
    "Hyderabad",
    "Internship",
    "Hybrid",
    "₹55,000 / month",
  ],
  [
    "Data Engineering Intern",
    "Zerodha",
    ["Python", "SQL", "Airflow", "AWS"],
    ["Data", "Infrastructure"],
    [2026, 2027],
    "Remote",
    "Internship",
    "Remote",
    "₹40,000 / month",
  ],
  [
    "Mobile Engineer Intern",
    "Flipkart",
    ["Kotlin", "Android", "Java", "REST APIs"],
    ["Mobile", "E-commerce"],
    [2027],
    "Bengaluru",
    "Internship",
    "Hybrid",
    "₹45,000 / month",
  ],
  [
    "Security Engineering Intern",
    "Cloudflare",
    ["Python", "Linux", "Networking", "Security"],
    ["Security", "Infrastructure"],
    [2026, 2027],
    "Remote",
    "Internship",
    "Remote",
    "₹50,000 / month",
  ],
  [
    "Software Engineering Intern",
    "Adobe",
    ["Java", "React", "Data Structures", "TypeScript"],
    ["Full-stack", "SaaS"],
    [2026, 2027],
    "Noida",
    "Internship",
    "Hybrid",
    "₹45,000 / month",
  ],
  [
    "Visual Design Intern",
    "Canva",
    ["Figma", "Visual Design", "Prototyping", "Illustration"],
    ["Design", "Creative"],
    [2027],
    "Remote",
    "Internship",
    "Remote",
    "₹35,000 / month",
  ],
];
export const jobs: Job[] = specs.map((s, i) => ({
  id: `job-${i + 1}`,
  title: s[0],
  company: s[1],
  logo: s[1]
    .split(" ")
    .map((x) => x[0])
    .join("")
    .slice(0, 2),
  skills: s[2],
  preferred: s[3],
  degrees: i % 5 === 2 ? ["Computer Science", "Data Science"] : [],
  years: s[4],
  location: s[5],
  type: s[6] as Job["type"],
  mode: s[7] as Job["mode"],
  salary: s[8],
  deadline: date(
    [
      18, 26, 12, 31, 40, 22, 16, 35, 9, 28, 14, 30, 19, 11, 25, 33, 7, 21, 38,
      29,
    ][i],
  ),
  created: date(-((i * 3) % 12)),
  url: `https://careers.${s[1].toLowerCase().replaceAll(" ", "")}.com/jobs/${1000 + i}`,
  source: ["Greenhouse", "Lever", "Ashby", "GitHub", "Admin URL Import"][i % 5],
  verified: true,
  published: i !== 19,
  minCgpa: [
    7.5, 7.0, 8.0, 7.5, 7.0, 7.0, 7.0, 7.0, 8.5, 7.0, 7.0, 7.0, 7.5, 7.0, 7.5,
    7.0, 7.0, 7.5, 7.0, 7.0,
  ][i],
  requiredExperience: "Student or entry-level experience accepted",
  description: `Join ${s[1]}'s ${s[0].toLowerCase()} team and help build products used by millions. You will work with experienced engineers and designers, ship production work, and learn through meaningful projects. We value thoughtful problem solving, clear communication, and a strong foundation in your craft. This is a structured opportunity for students who want hands-on experience in a collaborative team.`,
}));
export const students: Student[] = [
  {
    id: "s1",
    name: "Aarav Mehta",
    email: "aarav.mehta@lcc.edu",
    branch: "Computer Science",
    year: 2026,
    cgpa: 8.6,
    skills: ["React", "TypeScript", "JavaScript", "CSS", "Node.js", "Figma"],
    interests: ["Frontend", "Full-stack", "Fintech", "SaaS"],
    types: ["Internship", "Full-time"],
    locations: ["Bengaluru", "Remote"],
    remote: true,
  },
  {
    id: "s2",
    name: "Diya Nair",
    email: "diya.nair@lcc.edu",
    branch: "Data Science",
    year: 2027,
    cgpa: 9.1,
    skills: [
      "Python",
      "SQL",
      "Machine Learning",
      "PyTorch",
      "Statistics",
      "Pandas",
    ],
    interests: ["AI", "Data", "Research"],
    types: ["Internship"],
    locations: ["Bengaluru", "Hyderabad", "Remote"],
    remote: true,
  },
  {
    id: "s3",
    name: "Kabir Shah",
    email: "kabir.shah@lcc.edu",
    branch: "Design",
    year: 2027,
    cgpa: 8.2,
    skills: [
      "Figma",
      "Prototyping",
      "User Research",
      "Visual Design",
      "Illustration",
    ],
    interests: ["Design", "Product", "Creative"],
    types: ["Internship"],
    locations: ["Remote", "Bengaluru"],
    remote: true,
  },
];
export type SourceRecord = {
  id: string;
  source: string;
  externalId: string;
  url: string;
  canonicalUrl?: string;
  raw: Record<string, string>;
  status: "Pending" | "Linked" | "Rejected" | "Draft";
  classification: string;
  lastSeen: string;
  opportunityId?: string;
  warnings: string[];
};
export const initialRecords: SourceRecord[] = [
  {
    id: "rec-1",
    source: "Greenhouse",
    externalId: "gh-88201",
    url: "https://careers.razorpay.com/jobs/1000",
    raw: {
      company: "Razorpay Technologies",
      title: "Frontend Engineering Intern",
      location: "Bangalore, India",
    },
    status: "Linked",
    classification: "Same job, different source",
    lastSeen: date(-1),
    opportunityId: "job-1",
    warnings: [],
  },
  {
    id: "rec-2",
    source: "Google Jobs discovery",
    externalId: "gj-1188",
    url: "https://careers.razorpay.com/jobs/1000?utm_source=google#apply",
    raw: {
      company: "Razorpay",
      title: "Frontend Engineering Intern",
      location: "Bengaluru",
    },
    status: "Linked",
    classification: "Canonical URL match",
    lastSeen: date(0),
    opportunityId: "job-1",
    warnings: [],
  },
  {
    id: "rec-3",
    source: "Lever",
    externalId: "lv-9012",
    url: "https://jobs.razorpay.com/frontend-engineering-intern",
    raw: {
      company: "Razorpay",
      title: "Frontend Engineer Intern",
      location: "Bengaluru",
    },
    status: "Pending",
    classification: "Potential duplicate",
    lastSeen: date(0),
    warnings: [
      "Title similarity 91%; requisition differs from current canonical URL",
    ],
  },
  {
    id: "rec-4",
    source: "Ashby",
    externalId: "as-414",
    url: "https://jobs.ashbyhq.com/postman/backend-intern",
    raw: {
      company: "Postman",
      title: "Backend Engineer Intern",
      location: "Remote",
    },
    status: "Pending",
    classification: "New opportunity",
    lastSeen: date(0),
    warnings: [],
  },
  {
    id: "rec-5",
    source: "GitHub",
    externalId: "gh-issue-42",
    url: "https://github.com/example/jobs/issues/42",
    raw: { company: "Unknown", title: "", location: "India" },
    status: "Pending",
    classification: "Invalid / incomplete",
    lastSeen: date(-1),
    warnings: ["Missing title, company, and application deadline"],
  },
  {
    id: "rec-6",
    source: "Manual Submission",
    externalId: "student-112",
    url: "https://jobs.example.com/roles/ai-intern",
    raw: {
      company: "Sarvam AI",
      title: "Machine Learning Intern",
      location: "Bengaluru",
    },
    status: "Pending",
    classification: "New opportunity",
    lastSeen: date(0),
    warnings: ["Salary not provided"],
  },
  {
    id: "rec-7",
    source: "Greenhouse",
    externalId: "gh-10212",
    url: "https://careers.example.com/data-analyst",
    raw: {
      company: "Swiggy",
      title: "Data Analyst Intern",
      location: "Bangalore",
    },
    status: "Linked",
    classification: "Existing opportunity match",
    lastSeen: date(-2),
    opportunityId: "job-11",
    warnings: [],
  },
  {
    id: "rec-8",
    source: "Admin URL Import",
    externalId: "url-77",
    url: "https://careers.adobe.com/jobs/1018",
    raw: {
      company: "Adobe",
      title: "Software Engineering Intern",
      location: "Noida",
    },
    status: "Linked",
    classification: "New opportunity",
    lastSeen: date(-3),
    opportunityId: "job-19",
    warnings: [],
  },
  {
    id: "rec-9",
    source: "Lever",
    externalId: "lv-221",
    url: "https://jobs.example.com/engineer",
    raw: { company: "Acme", title: "Software Engineer", location: "" },
    status: "Pending",
    classification: "Invalid / incomplete",
    lastSeen: date(0),
    warnings: ["Missing location and deadline"],
  },
  {
    id: "rec-10",
    source: "GitHub",
    externalId: "gh-issue-88",
    url: "https://jobs.example.com/frontend-intern",
    raw: { company: "Northstar", title: "Frontend Intern", location: "Remote" },
    status: "Pending",
    classification: "Invalid / incomplete",
    lastSeen: date(-1),
    warnings: ["Application URL redirects to an unavailable page"],
  },
].map(
  (record) =>
    ({
      ...record,
      canonicalUrl: canonicalUrl(record.url),
    }) as SourceRecord,
);
export function matchJob(job: Job, student: Student) {
  let eligibility: "Eligible" | "Not eligible" | "Eligibility unclear" =
    "Eligible";
  const reasons: string[] = [];
  if (!job.years.length) eligibility = "Eligibility unclear";
  else if (!job.years.includes(student.year)) eligibility = "Not eligible";
  else reasons.push(`Graduation year ${student.year} is eligible`);
  if (
    job.degrees.length &&
    !job.degrees.some((d) => d.toLowerCase() === student.branch.toLowerCase())
  )
    eligibility = "Not eligible";
  if (job.minCgpa && student.cgpa === null)
    eligibility =
      eligibility === "Not eligible" ? "Not eligible" : "Eligibility unclear";
  else if (job.minCgpa && student.cgpa !== null && student.cgpa < job.minCgpa)
    eligibility = "Not eligible";
  const overlap = job.skills.filter((s) =>
    student.skills.some((x) => x.toLowerCase() === s.toLowerCase()),
  ).length;
  const skill = job.skills.length ? overlap / job.skills.length : 0;
  const domain =
    job.preferred.filter((x) =>
      student.interests.some(
        (y) =>
          y.toLowerCase().includes(x.toLowerCase()) ||
          x.toLowerCase().includes(y.toLowerCase()),
      ),
    ).length / Math.max(job.preferred.length, 1);
  const location =
    (job.mode === "Remote" && student.remote) ||
    student.locations.some(
      (x) => x.toLowerCase() === job.location.toLowerCase(),
    )
      ? 1
      : 0;
  const type = student.types.includes(job.type) ? 1 : 0;
  const score = Math.round(
    (skill * 0.5 + domain * 0.2 + location * 0.15 + type * 0.15) * 100,
  );
  if (overlap)
    reasons.unshift(`Matches ${overlap} of ${job.skills.length} listed skills`);
  return { score, eligibility, reasons };
}
export function canonicalUrl(raw: string) {
  try {
    const input = new URL(raw);
    if (
      ["google.com", "www.google.com", "google.co.uk"].includes(
        input.hostname,
      ) &&
      input.pathname === "/url"
    ) {
      const target =
        input.searchParams.get("url") || input.searchParams.get("q");
      if (target) {
        const out = new URL(target);
        if (["http:", "https:"].includes(out.protocol))
          return canonicalUrl(out.toString());
      }
    }
    const u = input;
    [
      "utm_source",
      "utm_medium",
      "utm_campaign",
      "utm_term",
      "utm_content",
      "gclid",
      "fbclid",
      "ref",
      "source",
    ].forEach((x) => u.searchParams.delete(x));
    u.hash = "";
    u.hostname = u.hostname.toLowerCase();
    u.pathname = u.pathname.replace(/\/+$/, "") || "/";
    return u.toString();
  } catch {
    return raw.trim();
  }
}
const tokens = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
export function fingerprint(
  j: Pick<Job, "company" | "title" | "location" | "type" | "description">,
) {
  return [j.company, j.title, j.location, j.type, j.description]
    .map(tokens)
    .join("|");
}
const wordSet = (v: string) =>
  new Set(
    tokens(v)
      .split(" ")
      .filter((x) => x.length > 1),
  );
const dice = (a: string, b: string) => {
  const x = wordSet(a),
    y = wordSet(b);
  if (!x.size && !y.size) return 1;
  if (!x.size || !y.size) return 0;
  let common = 0;
  x.forEach((w) => {
    if (y.has(w)) common++;
  });
  return (2 * common) / (x.size + y.size);
};
export function sourceSimilarity(raw: Record<string, string>, job: Job) {
  const company = dice(raw.company || "", job.company),
    title = dice(raw.title || "", job.title),
    location =
      raw.location && job.location
        ? Number(tokens(raw.location) === tokens(job.location))
        : 0,
    description = raw.description ? dice(raw.description, job.description) : 0;
  return {
    score: company * 0.3 + title * 0.4 + location * 0.15 + description * 0.15,
    company,
    title,
    location,
    description,
  };
}
export function sourceFingerprint(raw: Record<string, string>) {
  return [
    raw.company || "",
    raw.title || "",
    raw.location || "",
    raw.type || "",
    raw.description || "",
  ]
    .map(tokens)
    .join("|");
}
export function exactSourceFingerprint(raw: Record<string, string>, job: Job) {
  if (!raw.description || !raw.type) return false;
  return sourceFingerprint(raw) === fingerprint(job);
}
export const sources = [
  "Greenhouse",
  "Lever",
  "Ashby",
  "GitHub",
  "Google Jobs discovery",
  "Admin URL Import",
  "Manual Submission",
];
