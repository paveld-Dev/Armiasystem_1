export type IconName =
  | "workflow"
  | "bolt"
  | "leads"
  | "analytics"
  | "shield"
  | "globe"
  | "arrow";

export const NAV_LINKS = [
  { label: "Who We Are", href: "#who-we-are" },
  { label: "Services", href: "#services" },
  { label: "Process", href: "#how-it-works" },
  { label: "Solutions", href: "#solutions" },
  { label: "Contact", href: "#footer" },
] as const;

export const CLIENT_LOGOS = [
  "Ford",
  "Bridgestone",
  "Ferrara Pan",
  "SupportPRO",
  "iScripts",
  "Eatyn",
] as const;

export const STATS = [
  {
    value: "20+",
    label: "Years in business",
    bars: 10,
    filled: 8,
  },
  {
    value: "180+",
    label: "Global engineers & specialists",
    bars: 10,
    filled: 7,
  },
  {
    value: "90%",
    label: "Client return & retention",
    bars: 10,
    filled: 9,
  },
  {
    value: "24/7",
    label: "Cloud & server support",
    bars: 10,
    filled: 6,
  },
] as const;

export interface DetailedService {
  id: string;
  category: string;
  headline: string;
  tags: readonly string[];
}

export const DETAILED_SERVICES: DetailedService[] = [
  {
    id: "01",
    category: "Custom Software & Web Apps",
    headline: "Full-cycle web platforms engineered for scale and reliability.",
    tags: [
      "Enterprise Web Apps",
      "SaaS Platforms",
      "API Architecture",
      "Legacy Modernization",
    ],
  },
  {
    id: "02",
    category: "Mobile App Development",
    headline: "Native and cross-platform apps built for retention and speed.",
    tags: [
      "iOS & Android",
      "React Native",
      "On-Demand Mobility",
      "UI/UX Engineering",
    ],
  },
  {
    id: "03",
    category: "Dedicated Dev Teams",
    headline: "Scale capacity with vetted offshore engineers aligned to your roadmap.",
    tags: [
      "Team Augmentation",
      "Full-Stack Developers",
      "QA & Automation",
      "DevOps Engineers",
    ],
  },
  {
    id: "04",
    category: "24/7 Cloud & Server Support",
    headline: "Always-on infrastructure management powered by SupportPRO.",
    tags: [
      "AWS & Azure Ops",
      "Hosting Support",
      "Security Hardening",
      "Server Monitoring",
    ],
  },
];

export const PROCESS_STEPS = [
  {
    step: "Phase 1",
    title: "Discovery & Audit",
    description:
      "We map your business goals, technical requirements, and architecture roadmap.",
  },
  {
    step: "Phase 2",
    title: "Solution Design",
    description:
      "Custom system blueprints, UI/UX prototypes, and sprint plans tailored to your product.",
  },
  {
    step: "Phase 3",
    title: "Build & Test",
    description:
      "Agile development from Chicago and Kochi with continuous QA and transparent demos.",
  },
  {
    step: "Phase 4",
    title: "Deploy & Support",
    description:
      "Zero-downtime launch backed by 24/7 monitoring, scaling, and ongoing maintenance.",
  },
] as const;

export const POST_LAUNCH = [
  {
    title: "Continuous Monitoring",
    description:
      "Real-time uptime tracking, server health checks, and proactive incident response via SupportPRO.",
  },
  {
    title: "Ongoing Optimization",
    description:
      "Performance tuning, cloud cost optimization, and iterative feature enhancements as you grow.",
  },
  {
    title: "Dedicated Support",
    description:
      "Direct access to engineers across US and India time zones for seamless collaboration.",
  },
] as const;

export const SOLUTIONS = [
  {
    tag: "iScripts",
    title: "Marketplace & Multi-Vendor Platforms",
    description:
      "Turnkey shopping carts, recurring billing, and multi-vendor marketplace software trusted by entrepreneurs worldwide.",
  },
  {
    tag: "SupportPRO",
    title: "24/7 Web Hosting & Server Management",
    description:
      "Outsourced technical support, cloud operations, and server administration for hosting providers and SaaS teams.",
  },
  {
    tag: "Eatyn",
    title: "Mobility, Logistics & On-Demand",
    description:
      "White-label ordering, dispatch, and delivery apps engineered for food tech, logistics, and fintech startups.",
  },
] as const;

export const OFFICES = {
  usa: {
    name: "USA Office",
    company: "Armia Systems Inc.",
    address: "1020 Milwaukee Ave, #245, Deerfield, IL 60015",
    phone: "(312) 423-6728",
    phoneHref: "tel:+13124236728",
  },
  india: {
    name: "India Office",
    company: "Armia Systems Pvt Ltd",
    address: "Wing-1, 3rd Floor, Jyothirmaya Bldg, Infopark Phase II, Kochi 682303",
    phone: "+91-484-2973123",
    phoneHref: "tel:+914842973123",
  },
  email: "info@armia.com",
} as const;

export const FOOTER_NAV = [
  { label: "Home", href: "#top" },
  { label: "Who We Are", href: "#who-we-are" },
  { label: "Services", href: "#services" },
  { label: "Process", href: "#how-it-works" },
  { label: "Solutions", href: "#solutions" },
  { label: "Contact", href: "#footer" },
] as const;
