/**
 * resume.ts
 * ---------------------------------------------------------------------------
 * Single source of truth for every piece of resume content on the site.
 * The home page, the /resume (ATS) page, JSON-LD, sitemap and metadata all
 * read from here — edit this file and the whole site updates.
 *
 * Rule: only facts from Syed Ahsan Ali's resume. No invented metrics/links.
 * The phone number is shown (Contact + /resume) at the owner's request.
 */

/* ----------------------------------------------------------------------------
 * Types
 * ------------------------------------------------------------------------- */

/** Basic identity + contact details shown in the hero, footer and /resume. */
export interface Profile {
  /** Full name, rendered as the page's single <h1>. */
  name: string;
  /** Professional positioning line under the name. */
  title: string;
  /** Hero role line (the three hats he wears, all resume-backed). */
  roleLine: string;
  /** Supporting line under the role line. */
  roleSupport: string;
  /** One-sentence hero tagline. */
  tagline: string;
  location: string;
  email: string;
  /** Phone in display form, e.g. "+92 303 0266005". */
  phone: string;
  /** Phone in E.164 digits (no "+"/spaces), used for tel: and wa.me links. */
  phoneDigits: string;
  linkedin: string;
  /** Public path of the downloadable PDF resume (inside /public). */
  resumePdf: string;
}

/** A headline number shown by the animated stat counters. */
export interface Stat {
  /** Numeric value the counter animates up to. */
  value: number;
  /** Text rendered before the number, e.g. "<". */
  prefix?: string;
  /** Text rendered after the number, e.g. "+" or " min". */
  suffix?: string;
  label: string;
}

/** A named group of skills (rendered as a semantic list). */
export interface SkillGroup {
  title: string;
  skills: string[];
}

/** One role in the experience timeline. */
export interface Role {
  company: string;
  role: string;
  /** Human-readable start date, e.g. "June 2024". */
  start: string;
  /** Human-readable end date or "Present". */
  end: string;
  /** Short one-line summary used on the timeline card. */
  summary: string;
  /** Full bullet points (all shown on the card and on /resume). */
  highlights: string[];
}

/** A featured project card. */
export interface Project {
  name: string;
  /** Role or context of the work, if stated on the resume. */
  role?: string;
  description: string;
  tech: string[];
  platforms: string;
  /** Public URL, only when the resume lists one. */
  url?: string;
}

/** A bento-grid highlight (only facts stated on the resume). */
export interface Highlight {
  /** Short label, e.g. "Leadership". */
  kicker: string;
  title: string;
  description: string;
  /** Visual size in the bento grid. */
  size: "lg" | "md" | "sm";
}

/** An education entry. */
export interface Education {
  degree: string;
  school: string;
  start: string;
  end: string;
}

/* ----------------------------------------------------------------------------
 * Content
 * ------------------------------------------------------------------------- */

export const profile: Profile = {
  name: "Syed Ahsan Ali",
  title: "Senior Software Engineer | Solution Architect | Project & Delivery Lead",
  // Resume: "Solution Architect and Full-Stack Lead" (PITB), "Senior Project Manager"
  // (Senarios), "Co-Founder & Project Manager" (Mettlesol).
  roleLine: "Senior Software Engineer · Solution Architect · Project & Delivery Lead",
  roleSupport:
    "Owns system architecture across frontend, backend and AI services, and leads cross-functional teams from sprint planning to on-time release.",
  tagline:
    "10 years building and scaling modern web applications, from frontend architecture to AI-powered platforms.",
  location: "Lahore, Pakistan",
  email: "syedahsanali995@gmail.com",
  phone: "+92 303 0266005",
  phoneDigits: "923030266005",
  linkedin: "https://www.linkedin.com/in/syed-ahsan-ali-60644513a/",
  resumePdf: "/Syed-Ahsan-Ali-Resume.pdf",
};

export const summary =
  "Senior Software Engineer with 10 years of experience building and scaling modern web applications, from frontend architecture to AI-powered platforms. Deep expertise in component-driven design, performance optimization and system architecture across complex, production-scale systems. Leads cross-functional teams, sets coding standards and drives best practices for UI/UX, accessibility and maintainability, while mentoring developers and delivering high-quality work on time. Seeking a senior engineering or technical leadership role where technical depth and execution excellence drive business impact.";

export const stats: Stat[] = [
  { value: 10, suffix: "+", label: "Years building web applications" },
  { value: 25, suffix: "+", label: "Engineers, designers & QA led" },
  { value: 10, prefix: "<", suffix: " min", label: "Bot deployment time (FlexAgents)" },
  { value: 7, label: "Featured projects delivered" },
];

/** A large "lead" capability card shown first in the Skills section. */
export interface LeadSkill {
  title: string;
  /** One-line summary (resume wording). */
  summary: string;
  skills: string[];
  /** Where the resume shows this capability (role — company / project). */
  proof: string[];
}

/**
 * The two lead capabilities (Solution Architecture, Project & Delivery
 * Management). Every line is taken from resume bullets / core skills.
 */
export const leadSkills: LeadSkill[] = [
  {
    title: "Solution Architecture",
    summary:
      "Owns system architecture across frontend, backend and AI services, from requirement discovery and system design to production deployment.",
    skills: [
      "System design across frontend, backend & AI services",
      "Microservices architecture & service communication",
      "Web application design & scalability",
      "AWS cloud infrastructure (EC2, ECS, Lambda, S3, CloudFront, RDS, SNS, API Gateway)",
      "API design, development & integration",
      "Authentication & role-based access control",
      "CI/CD with automated testing, deployment & rollback",
      "Frontend architecture & technical leadership",
    ],
    proof: [
      "Solution Architect & Full-Stack Lead — PITB Call Center Transformation",
      "Modular RAG chatbot architecture — Senarios",
    ],
  },
  {
    title: "Project & Delivery Management",
    summary:
      "Leads cross-functional teams through planning, estimation and sprint execution to on-time, within-budget delivery.",
    skills: [
      "Agile / Scrum methodologies",
      "Sprint planning, estimation & road-mapping",
      "Backlog grooming & sprint execution",
      "Stakeholder communication & requirement analysis",
      "Cross-functional team leadership (teams of 25+)",
      "Release management & production readiness",
      "Code reviews, mentorship & quality assurance",
      "Engineering processes, coding standards & review workflows",
    ],
    proof: ["Senior Project Manager — Senarios", "Co-Founder & Project Manager — Mettlesol"],
  },
];

export const skillGroups: SkillGroup[] = [
  {
    title: "Frontend & Architecture",
    skills: [
      "Frontend Architecture & Technical Leadership",
      "Web Application Design & Scalability",
      "JavaScript (ES6+)",
      "TypeScript",
      "React.js",
      "Redux",
      "AngularJS",
      "Vue.js",
      "Progressive Web Apps (PWA)",
    ],
  },
  {
    title: "Backend & APIs",
    skills: [
      "Node.js",
      "Express.js",
      "Electron.js",
      "MERN Stack",
      "MEAN Stack",
      "API Design, Development & Integration",
      "REST APIs",
      "WebSockets",
      "Python",
      "Flask",
    ],
  },
  {
    title: "AI & Conversational Systems",
    skills: [
      "OpenAI LLMs",
      "RAG-based chatbot architecture (LangGraph-inspired)",
      "NER / Natural Language Processing",
      "AI-to-human agent handoff",
      "Live call/chat transcription",
    ],
  },
  {
    title: "Data & Search",
    skills: ["PostgreSQL", "MongoDB", "MySQL", "Elasticsearch", "Firebase"],
  },
  {
    title: "Cloud & DevOps",
    skills: [
      "AWS (EC2, ECS, Lambda, S3, CloudFront, RDS, SNS, API Gateway)",
      "Docker",
      "NGINX",
      "GitHub Actions CI/CD",
      "Microservices Architecture",
    ],
  },
  {
    title: "Project & Delivery Management",
    skills: [
      "Agile / Scrum Methodologies",
      "Sprint Planning, Estimation & Road-mapping",
      "Cross-Functional Team Leadership",
      "Stakeholder Communication & Requirement Analysis",
      "Code Reviews, Mentorship & Quality Assurance",
      "Release Management & Production Readiness",
    ],
  },
];

/**
 * Short labels floating on the interactive 3D skills sphere.
 * Keep them short (they are drawn onto small textures).
 */
export const sphereSkills: string[] = [
  "React",
  "TypeScript",
  "JavaScript",
  "Node.js",
  "Express",
  "Vue.js",
  "AngularJS",
  "Electron",
  "Redux",
  "Python",
  "Flask",
  "OpenAI",
  "RAG",
  "NER / NLP",
  "AWS",
  "Lambda",
  "CloudFront",
  "Docker",
  "NGINX",
  "PostgreSQL",
  "MongoDB",
  "MySQL",
  "Elasticsearch",
  "Firebase",
  "WebSockets",
  "REST APIs",
  "Microservices",
  "GitHub Actions",
  "PWA",
  "Agile / Scrum",
];

export const experience: Role[] = [
  {
    company: "Senarios",
    role: "Senior Project Manager",
    start: "June 2024",
    end: "Present",
    summary:
      "Leading delivery of AI-powered platforms end to end — architecture, AWS infrastructure, CI/CD and cross-functional teams.",
    highlights: [
      "Led the end-to-end delivery of an AI-powered ride-booking platform, enabling single-prompt bookings with support for multi-leg trips, return journeys, and dynamic stop handling using Python, NER, and OpenAI LLMs.",
      "Designed and implemented a modular RAG-based chatbot architecture inspired by LangGraph, enabling rapid creation of domain-specific bots with minimal configuration.",
      "Owned system architecture across frontend, backend, and AI services, coordinating microservices communication, authentication, and role-based access control.",
      "Managed AWS cloud infrastructure including EC2, ECS, Lambda, S3, CloudFront, RDS, SNS, and API Gateway, ensuring scalability, reliability, and cost efficiency.",
      "Established CI/CD pipelines using GitHub Actions with automated testing, deployment, and rollback strategies across multiple environments.",
      "Delivered production-grade conversational AI solutions with seamless AI-to-human agent handoff, live call/chat transcription, and integrated feedback and survey workflows.",
      "Led cross-functional teams (frontend, backend, AI/ML, and QA), driving sprint planning, backlog grooming, estimation, and on-time delivery.",
      "Defined coding standards, review processes, and documentation practices to improve code quality, maintainability, and team velocity.",
      "Acted as the primary technical point of contact for stakeholders, translating business requirements into actionable technical plans and measurable outcomes.",
    ],
  },
  {
    company: "Mettlesol",
    role: "Co-Founder & Project Manager",
    start: "Feb 2021",
    end: "June 2024",
    summary:
      "Co-founded and scaled a technology services company; built and led cross-functional teams of 25+.",
    highlights: [
      "Co-founded and scaled a technology services company, overseeing product delivery, engineering execution, and operational strategy across multiple client engagements.",
      "Led the end-to-end delivery of web and mobile applications, from requirement discovery and system design to development, deployment, and post-launch support.",
      "Built, mentored, and managed cross-functional teams of 25+ engineers, designers, QA specialists, and department heads, establishing clear ownership and delivery accountability.",
      "Defined engineering processes, coding standards, review workflows, and release cycles to improve quality, predictability, and delivery speed.",
      "Owned project planning, estimation, sprint execution, and client communication, ensuring on-time and within-budget delivery across concurrent projects.",
      "Drove cloud adoption and DevOps practices, including CI/CD pipelines, environment management, and production monitoring.",
      "Managed company-wide operations including compliance, taxation, vendor management, HR systems, and internal automation tools.",
      "Acted as the primary stakeholder interface, translating business goals into technical roadmaps and measurable outcomes while maintaining long-term client relationships.",
      "Played a key role in business growth through proposal reviews, technical solutioning, and pre-sales support.",
    ],
  },
  {
    company: "Virtual Force",
    role: "Senior Full-Stack Developer",
    start: "May 2020",
    end: "Feb 2021",
    summary: "Dynamic form builders, real-time dashboards, multi-tenant RBAC and audit tracking.",
    highlights: [
      "Designed and developed complex, dynamic form builders with configurable workflows, validations, and conditional logic to support multiple business use cases.",
      "Built interactive data visualization dashboards enabling real-time insights, reporting, and trend analysis for operational and management teams.",
      "Implemented robust role-based access control (RBAC) and permission systems to support multi-tenant environments and secure data access.",
      "Designed revision history and audit-tracking mechanisms to maintain data integrity, traceability, and compliance requirements.",
      "Collaborated closely with product managers and designers to translate requirements into scalable, maintainable technical solutions.",
      "Optimized frontend performance and backend APIs to improve responsiveness and handle growing data volumes.",
      "Contributed to architectural decisions, code reviews, and mentoring of junior developers to maintain code quality and consistency.",
    ],
  },
  {
    company: "Tkxel",
    role: "Full-Stack Developer",
    start: "Apr 2019",
    end: "May 2020",
    summary: "Cron-based data ingestion services and reusable React components.",
    highlights: [
      "Developed and maintained cron-based data ingestion and processing services to reliably collect, transform, and sync data from multiple internal and third-party sources.",
      "Built modular, reusable React-based frontend components and features aligned with design specifications and product requirements.",
      "Integrated frontend modules with backend APIs, ensuring data consistency, error handling, and smooth user interactions.",
      "Worked closely with senior engineers and product teams to deliver features within agile sprint cycles.",
      "Improved application stability and performance through debugging, refactoring, and incremental optimizations.",
      "Contributed to code reviews and followed established coding standards and best practices.",
    ],
  },
  {
    company: "ITBoost",
    role: "Frontend Developer / Team Lead",
    start: "May 2017",
    end: "Apr 2019",
    summary:
      "Re-architected legacy apps with Vue.js and React; interactive maps, PWA and offline-first support.",
    highlights: [
      "Re-architected and modernized legacy frontend applications using Vue.js and React, improving maintainability, performance, and scalability.",
      "Led frontend development efforts, providing technical direction, task breakdowns, and hands-on support to the team.",
      "Implemented advanced UI features including interactive maps, Progressive Web App (PWA) capabilities, and offline-first support for unreliable network conditions.",
      "Established frontend coding standards, component structures, and best practices to ensure consistency across the codebase.",
      "Collaborated closely with backend, design, and product teams to deliver cohesive, user-centric web experiences.",
      "Actively participated in code reviews, mentoring junior developers, and improving overall frontend quality and delivery speed.",
    ],
  },
  {
    company: "ConsultechSol",
    role: "IT Intern",
    start: "Aug 2016",
    end: "Mar 2017",
    summary: "React UI modules and analytics dashboards for internal web applications.",
    highlights: [
      "Developed interactive React-based UI modules, enhancing the user experience and maintainability of internal web applications.",
      "Built analytics dashboards and reporting components to provide actionable insights for business teams.",
      "Assisted in integrating frontend components with backend APIs, ensuring data consistency and responsiveness.",
      "Participated in team meetings, code reviews, and knowledge-sharing sessions, gaining hands-on exposure to modern web development practices.",
      "Contributed to improving frontend code quality through debugging, testing, and adherence to coding standards.",
    ],
  },
];

export const projects: Project[] = [
  {
    name: "PITB Call Center Transformation Platform",
    role: "Solution Architect & Full-Stack Lead",
    description:
      "Large-scale government call center modernization program. Designed and delivered a microservices-based platform for agent management, call handling, QA evaluation, performance reporting, and real-time call state tracking, with dynamic dashboards, automated QA workflows, configurable reporting and telephony event integration. Led architecture, CI/CD pipelines, code standards and cross-team delivery for production-scale deployment.",
    tech: ["React.js", "Node.js", "Express.js", "PostgreSQL", "REST APIs", "WebSockets", "Docker", "NGINX"],
    platforms: "Web, Internal Enterprise Systems",
  },
  {
    name: "ITCurves Ride Booking Platform",
    description:
      "AI-driven ride booking system enabling single-instruction bookings, multi-leg trips, and dynamic stop handling. Leveraged natural language processing to extract user intent and streamline booking workflows.",
    tech: [
      "Python",
      "OpenAI LLM",
      "NER",
      "Flask",
      "React.js",
      "Node.js",
      "AWS Lambda",
      "RDS",
      "S3",
      "CloudFront",
    ],
    platforms: "Web, Mobile",
  },
  {
    name: "FlexAgents RAG Bot Platform",
    description:
      "Rapid creation platform for domain-specific chatbots with AI-to-human handoff, survey integration, and real-time reporting. Reduced bot deployment time to under 10 minutes.",
    tech: [
      "Node.js",
      "React.js",
      "Express.js",
      "PostgreSQL",
      "AWS (EBS, SNS, Lambda)",
      "Docker",
      "Microservices",
    ],
    platforms: "Web",
  },
  {
    name: "SalesKik CRM & Automation Platform",
    description:
      "Web-based CRM and sales automation platform to streamline lead management, agent performance tracking, and campaign reporting, with real-time dashboards, interactive reports, and automated workflows. Led frontend development and collaborated with backend and AI teams.",
    tech: ["React.js", "Node.js", "Express.js", "MongoDB", "PostgreSQL", "AWS (S3, Lambda, CloudFront)"],
    platforms: "Web",
  },
  {
    name: "ITBoost Web Platform",
    role: "Frontend Lead",
    description:
      "Led frontend development and the team modernizing legacy applications using Vue.js and React.js. Implemented interactive maps, Progressive Web App (PWA) functionality, and offline support; re-architected component structures for scalability and maintainability.",
    tech: ["Vue.js", "React.js", "JavaScript (ES6+)", "Node.js", "Express.js", "MySQL"],
    platforms: "Web",
  },
  {
    name: "Aptree Learning Management System",
    role: "Frontend Developer",
    description:
      "Interactive web interfaces and dashboards for an open-source LMS: course management modules, virtual classroom features, and online assessment tools, with backend API integration, UI performance optimization and responsive design.",
    tech: ["React.js", "JavaScript (ES6+)", "Redux", "REST APIs", "Firebase", "AWS (S3, CloudFront)"],
    platforms: "Web",
    url: "https://aptreelearning.com",
  },
  {
    name: "CyGov",
    role: "Full-Stack Developer",
    description:
      "Government-focused web platform: interactive dashboards, dynamic forms, and reporting modules, with API integrations for data management and analytics, focused on scalability, security, and performance.",
    tech: [
      "React.js",
      "Node.js",
      "Express.js",
      "PostgreSQL",
      "MongoDB",
      "REST APIs",
      "AWS (S3, Lambda, CloudFront)",
    ],
    platforms: "Web",
    url: "https://cygov.co",
  },
];

export const education: Education[] = [
  {
    degree: "Bachelor of Computer Science",
    school: "Punjab University College of Information Technology (PUCIT)",
    start: "2013",
    end: "2017",
  },
];

/** Date shown in sitemap.ts as lastModified (static, so builds stay deterministic). */
export const lastUpdated = "2026-12-08";

/**
 * Bento-grid highlights. Every statement is taken from the resume
 * (summary, experience bullets and project descriptions).
 */
export const highlights: Highlight[] = [
  {
    kicker: "Leadership",
    title: "Built and led teams of 25+",
    description:
      "At Mettlesol, built, mentored, and managed cross-functional teams of 25+ engineers, designers, QA specialists, and department heads.",
    size: "lg",
  },
  {
    kicker: "AI",
    title: "Modular RAG chatbot architecture",
    description:
      "Designed and implemented a modular RAG-based chatbot architecture inspired by LangGraph, enabling rapid creation of domain-specific bots.",
    size: "md",
  },
  {
    kicker: "Cloud & DevOps",
    title: "AWS infrastructure & GitHub Actions CI/CD",
    description:
      "Managed EC2, ECS, Lambda, S3, CloudFront, RDS, SNS, and API Gateway; established CI/CD with automated testing, deployment, and rollback.",
    size: "md",
  },
  {
    kicker: "Conversational AI",
    title: "AI-to-human handoff & live transcription",
    description:
      "Delivered production-grade conversational AI with seamless AI-to-human agent handoff and live call/chat transcription.",
    size: "sm",
  },
  {
    kicker: "Government scale",
    title: "PITB Call Center Transformation",
    description:
      "Solution Architect and Full-Stack Lead on a large-scale government call center modernization program.",
    size: "sm",
  },
  {
    kicker: "Frontend",
    title: "Architecture & performance",
    description:
      "Proven expertise in frontend architecture, component-driven design, and performance optimization across complex systems.",
    size: "sm",
  },
];
