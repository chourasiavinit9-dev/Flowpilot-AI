import { JobMatch } from './types';

export interface JobSearchParams {
  role: string;
  location: string;
  minSalaryLPA: number;
  skills: string[];
  experienceYears: number;
  remotePreference: 'Hybrid' | 'Remote' | 'On-site' | 'Any';
}

export const DEFAULT_JOB_PARAMS: JobSearchParams = {
  role: 'Backend Engineer',
  location: 'Bangalore',
  minSalaryLPA: 18,
  skills: ['Node.js', 'Go', 'PostgreSQL', 'AWS', 'Distributed Systems'],
  experienceYears: 4,
  remotePreference: 'Hybrid',
};

export const SEED_JOB_MATCHES: JobMatch[] = [
  {
    id: 'job-1',
    company: 'Razorpay',
    companyLogo: '💳',
    role: 'Senior Backend Engineer - Core Payments',
    location: 'Bangalore (Koramangala)',
    workMode: 'Hybrid',
    salaryRange: '₹26 - 32 LPA',
    salaryMinLPA: 26,
    skillsMatched: ['Go', 'PostgreSQL', 'Distributed Systems', 'Kafka', 'AWS'],
    matchScore: 98,
    postedTime: '2 hours ago',
    hiringManager: {
      name: 'Priya Sharma',
      role: 'Director of Engineering, Payments Core',
      email: 'priya.sharma@razorpay.com',
    },
    emailDraft: {
      subject: 'Senior Backend Engineer (Payments Core) — Quick Note on Distributed Systems & Kafka',
      body: `Hi Priya,\n\nI noticed Razorpay is scaling its Core Payments backend architecture. With 4+ years building high-throughput distributed transaction engines using Go, PostgreSQL, and Kafka (handling 25k+ QPS with sub-50ms p99 latency), I'd love to contribute to Razorpay's multi-region settlement pipeline.\n\nWould you be open to a brief 10-minute chat this Thursday at 3 PM IST to see if my background aligns with your engineering roadmap?\n\nBest regards,\nArjun Mehta\ngithub.com/arjunmehta | +91 98765 43210`,
      keyHighlights: [
        'Matches Go + PostgreSQL + Kafka requirements (100% fit)',
        'Salary ₹26 LPA exceeds ₹18 LPA target floor (+44%)',
        'Hybrid Koramangala matches location preference',
        'Posted 2h ago — First 10 applicants priority window',
      ],
    },
    verification: {
      duplicateCheck: true,
      salaryValidated: true,
      locationVerified: true,
      companyActive: true,
      jobLive: true,
      emailGenerated: true,
    },
    status: 'escalated',
  },
  {
    id: 'job-2',
    company: 'Google India',
    companyLogo: '🌐',
    role: 'Software Engineer III - Cloud Infrastructure',
    location: 'Bangalore (Whitefield)',
    workMode: 'Hybrid',
    salaryRange: '₹34 - 42 LPA + Stock',
    salaryMinLPA: 34,
    skillsMatched: ['Go', 'Distributed Systems', 'GCP', 'Kubernetes', 'gRPC'],
    matchScore: 96,
    postedTime: '5 hours ago',
    hiringManager: {
      name: 'Rohan Deshmukh',
      role: 'Staff Engineering Manager, Cloud Infra',
      email: 'rohan.deshmukh@google.com',
    },
    emailDraft: {
      subject: 'SWE III Cloud Infra — Background in Cloud Resiliency & gRPC Mesh',
      body: `Hi Rohan,\n\nI saw your team is hiring for SWE III in Cloud Infrastructure at Google Bangalore. Having architected resilient microservices and distributed storage primitives with Go and gRPC, I am very excited by Google Cloud's developer platform scale.\n\nI've attached my technical portfolio demonstrating multi-tenant observability pipelines. Could we connect for 10 minutes next week?\n\nWarm regards,\nArjun Mehta\nlinkedin.com/in/arjunmehta-ops`,
      keyHighlights: [
        'Top 1% Engineering tier match for Cloud Mesh & Go',
        'Salary ₹34 LPA exceeds ₹18 LPA target (+88%)',
        'Whitefield campus verified active hiring requisition',
      ],
    },
    verification: {
      duplicateCheck: true,
      salaryValidated: true,
      locationVerified: true,
      companyActive: true,
      jobLive: true,
      emailGenerated: true,
    },
    status: 'escalated',
  },
  {
    id: 'job-3',
    company: 'Swiggy',
    companyLogo: '🛵',
    role: 'Backend Lead - Real-Time Dispatch Engine',
    location: 'Bangalore (Outer Ring Road)',
    workMode: 'Hybrid',
    salaryRange: '₹28 - 35 LPA',
    salaryMinLPA: 28,
    skillsMatched: ['Node.js', 'Go', 'Redis', 'PostgreSQL', 'Geospatial Indexing'],
    matchScore: 95,
    postedTime: '8 hours ago',
    hiringManager: {
      name: 'Ananya Roy',
      role: 'VP Engineering, Logistics & Dispatch',
      email: 'ananya.roy@swiggy.in',
    },
    emailDraft: {
      subject: 'Backend Lead (Dispatch) — Low-latency Order Routing Engine Experience',
      body: `Hi Ananya,\n\nI came across Swiggy's opening for Backend Lead on the real-time logistics engine. Having optimized geospatial routing trees and in-memory caches using Redis and Go for delivery matching under peak monsoon loads, I believe I can immediately add value to your dispatch SLA.\n\nAre you free for a brief sync early next week?\n\nBest,\nArjun Mehta`,
      keyHighlights: [
        'Matches Node.js + Go + Redis stack',
        'Salary ₹28 LPA verified within budget bracket',
        'SLA routing experience matches Swiggy dispatch needs',
      ],
    },
    verification: {
      duplicateCheck: true,
      salaryValidated: true,
      locationVerified: true,
      companyActive: true,
      jobLive: true,
      emailGenerated: true,
    },
    status: 'escalated',
  },
  {
    id: 'job-4',
    company: 'Cred',
    companyLogo: '💳',
    role: 'Backend Platform Engineer - High Scale Core',
    location: 'Bangalore (Indiranagar)',
    workMode: 'On-site',
    salaryRange: '₹30 - 38 LPA',
    salaryMinLPA: 30,
    skillsMatched: ['Go', 'PostgreSQL', 'AWS', 'Kafka', 'Event Driven'],
    matchScore: 94,
    postedTime: '1 day ago',
    hiringManager: {
      name: 'Vikramaditya Rao',
      role: 'Head of Core Platform Engineering',
      email: 'vikram@cred.club',
    },
    emailDraft: {
      subject: 'Backend Platform Engineer — High-throughput event systems',
      body: `Hi Vikram,\n\nI love Cred's focus on pristine craftsmanship and zero-downtime event-driven backends. With deep Go and PostgreSQL expertise architecting idempotent reward-settlement ledgers, I would love to explore open roles on your core platform.\n\nLet me know if you have 10 minutes for a coffee or Google Meet!\n\nBest,\nArjun`,
      keyHighlights: [
        'Event-driven ledger architecture expertise match',
        'Indiranagar location verified',
        'Salary ₹30 LPA well above floor',
      ],
    },
    verification: {
      duplicateCheck: true,
      salaryValidated: true,
      locationVerified: true,
      companyActive: true,
      jobLive: true,
      emailGenerated: true,
    },
    status: 'shortlisted',
  },
  {
    id: 'job-5',
    company: 'Flipkart',
    companyLogo: '🛒',
    role: 'Software Development Engineer II - Catalog & Search',
    location: 'Bangalore (Bellandur)',
    workMode: 'Hybrid',
    salaryRange: '₹24 - 30 LPA',
    salaryMinLPA: 24,
    skillsMatched: ['Java', 'Node.js', 'Elasticsearch', 'PostgreSQL'],
    matchScore: 92,
    postedTime: '1 day ago',
    hiringManager: {
      name: 'Deepak Nair',
      role: 'Engineering Manager, Catalog Platform',
      email: 'deepak.nair@flipkart.com',
    },
    emailDraft: {
      subject: 'SDE II Catalog — Search Indexing & Query Latency Optimization',
      body: `Hi Deepak,\n\nI noticed your opening for SDE II on Flipkart's Catalog platform. Having scaled inverted indices and search query caching with Elasticsearch and Node.js for high-volume SKU catalogs, I would love to discuss how I can help optimize listing discovery.\n\nBest regards,\nArjun Mehta`,
      keyHighlights: [
        'Elasticsearch + Node.js catalog indexing experience',
        'Bellandur campus verified',
      ],
    },
    verification: {
      duplicateCheck: true,
      salaryValidated: true,
      locationVerified: true,
      companyActive: true,
      jobLive: true,
      emailGenerated: true,
    },
    status: 'shortlisted',
  },
  {
    id: 'job-6',
    company: 'Zerodha',
    companyLogo: '📈',
    role: 'Backend Systems Engineer - Kite Order Routing',
    location: 'Bangalore (JP Nagar)',
    workMode: 'Hybrid',
    salaryRange: '₹22 - 28 LPA',
    salaryMinLPA: 22,
    skillsMatched: ['Go', 'PostgreSQL', 'WebSockets', 'Linux Kernel'],
    matchScore: 97,
    postedTime: '3 hours ago',
    hiringManager: {
      name: 'Kailash Nadh',
      role: 'CTO',
      email: 'kailash@zerodha.com',
    },
    emailDraft: {
      subject: 'Backend Systems Engineer — Minimalist Go Architecture & High Tick Rates',
      body: `Hi Kailash,\n\nI deeply admire Zerodha's ethos of building lean, self-hosted Go backends without unnecessary bloat. Having designed ultra-low-latency WebSocket broadcast engines and memory-efficient Go concurrency pools, I'd love to be considered for Kite systems engineering.\n\nBest regards,\nArjun Mehta`,
      keyHighlights: [
        'Go minimalist philosophy match (100%)',
        'High tick rate WebSocket architecture experience',
      ],
    },
    verification: {
      duplicateCheck: true,
      salaryValidated: true,
      locationVerified: true,
      companyActive: true,
      jobLive: true,
      emailGenerated: true,
    },
    status: 'shortlisted',
  },
];

export function runJobSearchSimulation(params: JobSearchParams = DEFAULT_JOB_PARAMS): {
  totalJobsFound: number;
  shortlistedMatches: JobMatch[];
  telemetry: {
    searchedApis: string[];
    duplicatesRemoved: number;
    salaryFilteredCount: number;
    averageConfidence: number;
    outreachDrafted: number;
  };
} {
  const filtered = SEED_JOB_MATCHES.filter(
    j => j.salaryMinLPA >= (params.minSalaryLPA || 18)
  );

  return {
    totalJobsFound: 134,
    shortlistedMatches: filtered,
    telemetry: {
      searchedApis: ['JSearch RapidAPI', 'Adzuna India Jobs API', 'LinkedIn Jobs Feed'],
      duplicatesRemoved: 42,
      salaryFilteredCount: 18,
      averageConfidence: 96.4,
      outreachDrafted: filtered.length,
    },
  };
}
