import {
  AudienceSegment,
  BeneficiaryCase,
  BookedSession,
  Career,
  Counselor,
  CounselorRecommendation,
  DevelopmentStep,
  KnowledgeResourceItem,
  LaborMarketReport,
  OrgTrainingPackage,
  OrgTrainingRequest,
  ParentConsultationRequest,
  ParentDependentProfile,
  ParentGuideTopic,
  PartnerCandidate,
  PartnerOpportunity,
  PartnerRegistration,
  RiasecKey,
  RiasecQuestion,
  TrainingProgram,
  VocationalQualificationLevel,
} from '../types/platform';
import { AppLanguage } from '../utils/preferences';

export const RIASEC_EN_DESCRIPTIONS: Record<RiasecKey, string> = {
  R: 'Hands-on technical work, field engineering systems, applied equipment, and tangible outcomes.',
  I: 'Scientific inquiry, data modeling, root-cause diagnostics, and structured logical analysis.',
  A: 'Creative design systems, user experience framing, visual storytelling, and original concepts.',
  S: 'Empowering people, career coaching, academic mentoring, and collaborative team leadership.',
  E: 'Strategic project ownership, stakeholder negotiation, leadership, and business execution.',
  C: 'Governance, regulatory precision, quality assurance, compliance, and structured workflows.',
};

const TEXT_MAP_EN: Record<string, string> = {
  // Sectors
  'التقنية والذكاء الاصطناعي': 'Technology & AI',
  'النقل والخدمات اللوجستية': 'Transport & Logistics',
  'الطاقة المتجددة والصناعة': 'Renewable Energy & Industry',
  'الرعاية الصحية': 'Healthcare',
  'المالية والأعمال': 'Finance & Business',
  'شامل جميع القطاعات': 'All Key Sectors',
  'اللوجستيات والأمن الصناعي': 'Logistics & Industrial Safety',
  'سوق حديثي التخرج': 'Fresh Graduates Market',
  'الكل': 'All',

  // Demand Levels
  'مرتفع جداً': 'Very High Demand',
  'متنامي': 'Growing',
  'مستقر': 'Steady',

  // Qualifications
  'ثانوية عامة': 'High School Diploma',
  'ثانوية': 'High School',
  'دبلوم تقني': 'Technical Diploma',
  'دبلوم': 'Diploma',
  'بكالوريوس': "Bachelor's Degree",
  'ماجستير': "Master's Degree",
  'دراسات عليا / شهادات احترافية': 'Postgraduate / Pro Certs',

  // Training Categories & Modes
  'معسكرات تقنية': 'Tech Bootcamps',
  'شهادات احترافية': 'Professional Certs',
  'برامج التوطين': 'Localization Tracks',
  'تأهيل العسكريين': 'Military Transition',
  'مسارات الدبلوم التنفيذي': 'Executive Diplomas',
  'عن بُعد': 'Online',
  'حضوري': 'In-Person',
  'مدمج': 'Hybrid',

  // Org Package Categories & Modes
  'تطوير الفرق التقنية': 'Tech Team Upskilling',
  'توطين وتأهيل منتهي بالتوظيف': 'Hire-Train-Deploy',
  'القيادة والأمن الصناعي': 'Leadership & Industrial Safety',
  'حضوري في مقر الجهة': 'On-Site at Employer',
  'مدمج تفاعلي': 'Interactive Hybrid',
  'عن بُعد مباشر': 'Live Virtual',
  'قيد المراجعة الفنية': 'Under Technical Review',
  'تم تأكيد استلام الطلب': 'Request Confirmed',

  // Counselors
  'التوجيه الأكاديمي': 'Academic Advising',
  'التحول المهني': 'Career Transition',
  'تأهيل الكفاءات العسكرية': 'Military Transition',
  'التقنية والهندسة': 'Tech & Engineering',
  'ريادة الأعمال': 'Entrepreneurship',
  'متاح اليوم': 'Available Today',
  'هذا الأسبوع': 'This Week',

  // Sessions
  'جلسة مرئية عن بُعد': 'Live Video Session',
  'استشارة حضورية': 'In-Person Session',
  'مراجعة السيرة والمسار': 'Resume & Track Review',
  'مؤكدة': 'Confirmed',
  'جارية الآن': 'In Progress',
  'مكتملة': 'Completed',
  'ملغاة': 'Cancelled',

  // IDP Categories
  'تقييم': 'Assessment',
  'تأهيل': 'Training',
  'إرشاد': 'Counseling',
  'جاهزية سوق العمل': 'Job Readiness',

  // Recommendations
  'عاجل': 'Urgent',
  'قياسي': 'Standard',
  'تطويري': 'Developmental',
  'المرشد المهني المعتمد': 'Certified Career Counselor',

  // Parent Consultation Channels & Status
  'اتصال هاتفي': 'Phone Call',
  'مراسلة إلكترونية': 'Email Advisory',
  'تم استلام الطلب': 'Request Received',
  'تم تأكيد الموعد': 'Appointment Confirmed',

  // Partner Opportunity Types & Statuses
  'توظيف مباشر': 'Direct Hire',
  'تدريب منتهي بالتوظيف': 'Train-to-Hire',
  'برنامج تمهير': 'Tamheer Internship',
  'برنامج تدريبي': 'Training Program',
  'مبادرة دعم وتمويل': 'Funding & Grant',
  'نشط': 'Active',
  'قيد المراجعة': 'Under Review',

  // Cities
  'الرياض': 'Riyadh',
  'جدة': 'Jeddah',
  'الدمام': 'Dammam',
  'الخبر': 'Khobar',
  'نيوم': 'NEOM',

  // Eligibility Statuses
  'طالب': 'Student',
  'باحث عن عمل': 'Job Seeker',
  'على رأس العمل': 'Employed',
  'عسكري متقاعد / منسرح': 'Military Retiree / Transitioner',

  // Counselors & Names
  'د. عبدالعزيز السبيعي': 'Dr. Abdulaziz Al-Subaie',
  'أ. ريم الشمري': 'Reem Al-Shammari',
  'اللواء م. طارق الغامدي': 'Maj. Gen. (Ret.) Tariq Al-Ghamdi',
  'أ. مشاري الزهراني': 'Mishari Al-Zahrani',
  'أ. لمياء العجلان': 'Lamia Al-Ajlan',
  'م. عمر البقمي': 'Eng. Omar Al-Buqami',

  // Common Dates / Labels
  'مكتمل': 'Completed',
  'اليوم · 27 نوفمبر': 'Today · Nov 27',
  'اليوم · 27 نوفمبر 2026': 'Today · Nov 27, 2026',
  'الآن · 27 نوفمبر 2026': 'Just Now · Nov 27, 2026',
  'أمس · 26 نوفمبر': 'Yesterday · Nov 26',
  '20 نوفمبر 2026': 'Nov 20, 2026',
  '23 نوفمبر 2026': 'Nov 23, 2026',
  '24 نوفمبر 2026': 'Nov 24, 2026',
  '25 نوفمبر 2026': 'Nov 25, 2026',
  '26 نوفمبر 2026': 'Nov 26, 2026',
  '05 ديسمبر 2026': 'Dec 05, 2026',
  '12 ديسمبر 2026': 'Dec 12, 2026',
  '18 ديسمبر 2026': 'Dec 18, 2026',
  '25 ديسمبر 2026': 'Dec 25, 2026',
  '28 ديسمبر 2026': 'Dec 28, 2026',
  '30 ديسمبر 2026': 'Dec 30, 2026',
  'يُحدد وفق الأهلية': 'Based on Eligibility',
  'مهارات تخصصية معتمدة': 'Accredited Role Skills',
  'الفترة المسائية (4:00 م - 8:00 م)': 'Evening Window (4:00 PM - 8:00 PM)',
  'مواءمة المسار الأكاديمي والمهني': 'Academic & Career Pathway Alignment',
  'توظيف الكفاءات العسكرية المتحولة': 'Military-to-Civilian Talent Hiring',
  'استقطاب خريجي المعسكرات والتدريب المنتهي بالتوظيف': 'Bootcamp Graduate Hiring & Train-to-Deploy',
  'تقديم برامج تدريبية أو مبادرات تمويلية': 'Training Programs & Funding Initiatives',
  'تحليل البيانات': 'Data Analytics',
  'إدارة المشاريع': 'Project Management',
  'الأمن السيبراني': 'Cybersecurity',
};

export function translateTerm(value: string, language: AppLanguage): string {
  if (language === 'ar') return value;
  if (TEXT_MAP_EN[value]) return TEXT_MAP_EN[value];
  // Dynamic date/slot helpers
  return value
    .replace(/اليوم\s*·\s*27 نوفمبر 2026/g, 'Today · Nov 27, 2026')
    .replace(/اليوم\s*·\s*27 نوفمبر/g, 'Today · Nov 27')
    .replace(/الآن\s*·\s*27 نوفمبر 2026/g, 'Just Now · Nov 27, 2026')
    .replace(/اليوم\s+/g, 'Today ')
    .replace(/غداً\s+/g, 'Tomorrow ')
    .replace(/الأحد\s+/g, 'Sun ')
    .replace(/الإثنين\s+/g, 'Mon ')
    .replace(/الثلاثاء\s+/g, 'Tue ')
    .replace(/الأربعاء\s+/g, 'Wed ')
    .replace(/(\d{1,2}:\d{2})\s*ص/g, '$1 AM')
    .replace(/(\d{1,2}:\d{2})\s*م/g, '$1 PM')
    .replace(/ر\.س/g, 'SAR');
}

const AUDIENCE_EN: Record<
  AudienceSegment,
  {
    userPersonaName: string;
    userRoleLabel: string;
    defaultCareerTarget: string;
  }
> = {
  high_school: {
    userPersonaName: 'Faisal Al-Otaibi',
    userRoleLabel: 'High School Student · Advanced STEM Track',
    defaultCareerTarget: 'AI & Data Engineering',
  },
  university: {
    userPersonaName: 'Noura Al-Dosari',
    userRoleLabel: 'CS Graduate · King Saud University',
    defaultCareerTarget: 'Cybersecurity & SOC Analyst',
  },
  professional: {
    userPersonaName: 'Ahmed Al-Qahtani',
    userRoleLabel: 'Operations Specialist · 5 Years Exp.',
    defaultCareerTarget: 'Digital Transformation Project Manager',
  },
  military: {
    userPersonaName: 'Salman Al-Harbi',
    userRoleLabel: 'Civilian Transitioner · 14 Years Field Command',
    defaultCareerTarget: 'Supply Chain Operations & Industrial Safety Lead',
  },
  parents: {
    userPersonaName: 'Khalid Al-Mansour',
    userRoleLabel: 'Parent · Academic & Career Follow-Up',
    defaultCareerTarget: 'AI & Data Engineering (Student Track)',
  },
};

export function getLocalizedAudiencePersona(
  segment: AudienceSegment,
  arData: {
    userPersonaName: string;
    userRoleLabel: string;
    defaultCareerTarget: string;
  },
  language: AppLanguage,
) {
  if (language === 'ar') return arData;
  return AUDIENCE_EN[segment] ?? arData;
}

const CAREERS_EN: Record<
  string,
  Pick<Career, 'title' | 'summary' | 'dailyTasks' | 'requiredSkills' | 'certifications'>
> = {
  'career-ai-eng': {
    title: 'AI & Data Engineer',
    summary:
      'Design and deploy machine learning models and enterprise data pipelines to power intelligent automation and analytics.',
    dailyTasks: [
      'Build and train machine learning models over large-scale datasets',
      'Integrate predictive pipelines with enterprise cloud infrastructure',
      'Audit data quality, lineage, and model governance controls',
    ],
    requiredSkills: ['Python', 'Data Engineering', 'Machine Learning', 'Cloud Computing', 'SQL'],
    certifications: ['Certified Cloud Data Engineer', 'Applied ML Specialist'],
  },
  'career-cyber-soc': {
    title: 'Cybersecurity & SOC Analyst',
    summary:
      'Monitor digital infrastructure 24/7, detect cyber threats early, and lead rapid incident response operations.',
    dailyTasks: [
      'Triage SIEM security alerts and inspect network telemetry logs',
      'Assess vulnerabilities and execute preventive penetration audits',
      'Enforce national cybersecurity controls across critical assets',
    ],
    requiredSkills: ['Network Security', 'Incident Response', 'SIEM', 'Cyber Risk Management'],
    certifications: ['CompTIA Security+', 'CySA+', 'Certified Cybersecurity Analyst'],
  },
  'career-supply-chain': {
    title: 'Supply Chain & Logistics Operations Manager',
    summary:
      'Direct freight, warehousing, fleet routing, and port logistics operations at high efficiency and optimal cost.',
    dailyTasks: [
      'Coordinate procurement schedules, freight dispatch, and customs flows',
      'Track warehouse SLA KPIs and cold-chain reliability metrics',
      'Lead field operations teams and execute contingency protocols',
    ],
    requiredSkills: ['Supply Chain Management', 'Operations Planning', 'Risk Management', 'ERP Systems'],
    certifications: ['APICS CSCP', 'Advanced Logistics Operations Diploma'],
  },
  'career-renewable-eng': {
    title: 'Renewable Energy & Smart Grid Engineer',
    summary:
      'Design and commission solar and wind power plants and integrate clean generation with smart national distribution grids.',
    dailyTasks: [
      'Model PV array, wind turbine, and battery storage performance',
      'Supervise field commissioning tests and predictive maintenance',
      'Ensure strict compliance with sustainability and industrial safety codes',
    ],
    requiredSkills: ['Power Engineering', 'Energy Modeling', 'Engineering PM', 'Industrial Safety'],
    certifications: ['CEM Certified Energy Manager', 'Clean Energy Project Cert'],
  },
  'career-health-informatics': {
    title: 'Health Informatics & Clinical Data Specialist',
    summary:
      'Develop unified electronic health record workflows and analyze clinical metrics to improve patient safety and care quality.',
    dailyTasks: [
      'Manage hospital digital integration and EHR data exchange standards',
      'Analyze clinical quality KPIs and build medical analytics dashboards',
      'Train clinical teams on modern digital health systems',
    ],
    requiredSkills: ['Health Informatics', 'HL7 / FHIR Standards', 'Data Analytics', 'Clinical Data Governance'],
    certifications: ['HIMSS CPHIMS', 'Digital Health Transformation Cert'],
  },
  'career-fintech-analyst': {
    title: 'FinTech & Banking Compliance Analyst',
    summary:
      'Evaluate digital payment and open-banking products while ensuring full regulatory compliance and financial risk controls.',
    dailyTasks: [
      'Analyze digital transaction flows and detect anomalous patterns',
      'Review regulatory compliance rules and modern FinTech policies',
      'Prepare feasibility and risk briefs for new financial products',
    ],
    requiredSkills: ['Financial Analysis', 'Regulatory Compliance', 'FinTech Systems', 'Power BI'],
    certifications: ['CFA Level I', 'Banking Compliance & Anti-Fraud Cert'],
  },
  'career-ux-architect': {
    title: 'UX Architect & Digital Service Designer',
    summary:
      'Conduct user research and craft accessible, intuitive interfaces for national digital platforms and public services.',
    dailyTasks: [
      'Run usability testing sessions and behavioral journey analysis',
      'Design bilingual RTL/LTR component systems meeting accessibility standards',
      'Partner with engineering teams to safeguard end-to-end polish',
    ],
    requiredSkills: ['UX Research', 'Design Systems', 'Figma', 'Digital Accessibility'],
    certifications: ['Certified UX Professional', 'Digital Product Design Diploma'],
  },
  'career-industrial-safety': {
    title: 'Industrial Safety & Crisis Lead',
    summary:
      'Protect industrial and critical infrastructure sites, lead emergency response teams, and enforce global HSE standards.',
    dailyTasks: [
      'Conduct site safety inspections and operational hazard assessments',
      'Lead emergency evacuation drills and crisis command rooms',
      'Maintain audit compliance under OSHA and NEBOSH frameworks',
    ],
    requiredSkills: ['Crisis Management', 'NEBOSH Safety', 'Field Leadership', 'Risk Assessment'],
    certifications: ['NEBOSH IGC', 'Certified Industrial Safety Specialist'],
  },
  'career-career-counselor': {
    title: 'Career Guidance & Talent Specialist',
    summary:
      'Empower individuals and organizations to build succession plans, measure competencies, and guide academic and career paths.',
    dailyTasks: [
      'Administer career inclination scales and interpret competency profiles',
      'Design Individual Development Plans (IDPs) for learners and job seekers',
      'Facilitate advisory workshops and structured career interviews',
    ],
    requiredSkills: ['NCDA Career Advising', 'HR Development', 'Competency Mapping', 'Coaching'],
    certifications: ['CDF / GCDF', 'SHRM-CP'],
  },
};

export function getLocalizedCareer(career: Career, language: AppLanguage): Career {
  if (language === 'ar') return career;
  const en = CAREERS_EN[career.id];
  return {
    ...career,
    title: en?.title ?? career.title,
    sector: translateTerm(career.sector, 'en'),
    demandLevel: translateTerm(career.demandLevel, 'en') as Career['demandLevel'],
    qualification: translateTerm(career.qualification, 'en') as Career['qualification'],
    summary: en?.summary ?? career.summary,
    dailyTasks: en?.dailyTasks ?? career.dailyTasks,
    requiredSkills: en?.requiredSkills ?? career.requiredSkills,
    certifications: en?.certifications ?? career.certifications,
  };
}

const REPORTS_EN: Record<string, LaborMarketReport> = {
  'rep-2026-q4': {
    id: 'rep-2026-q4',
    title: 'National Skills & High-Growth Occupations Observatory — Q4 2026',
    quarter: 'Q4 2026',
    sector: 'All Key Sectors',
    summary:
      'Comprehensive analysis of 140,000+ posted roles highlighting rapid demand growth across AI, cybersecurity, and logistics operations.',
    keyMetricLabel: 'Digital & Logistics Jobs Growth',
    keyMetricValue: '+31.4%',
    highlights: [
      'Demand for AI & Data Engineers rose 38% year-over-year.',
      '64% localization rate achieved in port and logistics supervisory roles.',
      'Over 42% of modern roles require accredited professional credentials alongside a degree.',
    ],
    sectorGrowthData: [
      { label: 'Technology & AI', value: 38 },
      { label: 'Renewable Energy', value: 35 },
      { label: 'Logistics & Supply Chain', value: 27 },
      { label: 'FinTech & Banking', value: 26 },
      { label: 'Healthcare', value: 24 },
    ],
  },
  'rep-mil-2026': {
    id: 'rep-mil-2026',
    title: 'Military-to-Civilian Workforce Alignment Index',
    quarter: 'Nov 2026',
    sector: 'Logistics & Industrial Safety',
    summary:
      'Field study measuring how credential equivalency accelerates placement of transitioning service members in project, cyber, and safety roles.',
    keyMetricLabel: '90-Day Civilian Placement Rate',
    keyMetricValue: '84%',
    highlights: [
      'Military transitioners outperform benchmarks by 22% in crisis response and operational discipline.',
      'Industrial parks and logistics hubs absorb 49% of transition track graduates.',
      '18 new equivalency certifications added with national accrediting bodies.',
    ],
    sectorGrowthData: [
      { label: 'Industrial Safety & HSE', value: 49 },
      { label: 'Supply Chain Ops', value: 36 },
      { label: 'Field Project Management', value: 31 },
      { label: 'Cyber Defense', value: 22 },
    ],
  },
  'rep-grad-2026': {
    id: 'rep-grad-2026',
    title: 'Graduate Outlook: Skill Gaps & Starting Salary Benchmarks',
    quarter: 'Q3 2026',
    sector: 'Fresh Graduates Market',
    summary:
      'Statistical benchmark mapping entry-level compensation for recent graduates by academic major and supporting certifications.',
    keyMetricLabel: 'Salary Uplift with Pro Certs',
    keyMetricValue: '+24%',
    highlights: [
      'Graduates completing co-op training or applied bootcamps receive offers 2.4x faster.',
      'Strongest starting pay growth recorded in Data Science, Industrial Engineering, and FinTech Compliance.',
    ],
    sectorGrowthData: [
      { label: 'Data Science', value: 34 },
      { label: 'Industrial Engineering', value: 28 },
      { label: 'Finance & Compliance', value: 25 },
      { label: 'UX Design', value: 21 },
    ],
  },
};

export function getLocalizedReport(report: LaborMarketReport, language: AppLanguage): LaborMarketReport {
  if (language === 'ar') return report;
  return REPORTS_EN[report.id] ?? report;
}

const RIASEC_QUESTIONS_EN: Record<string, { prompt: string; contextHint: string }> = {
  'rq-1': {
    prompt: 'I enjoy hands-on work operating technical equipment, hardware, or field engineering systems.',
    contextHint: 'Hands-on & Applied Systems',
  },
  'rq-2': {
    prompt: 'I prefer tasks that produce tangible, measurable results in real operational environments.',
    contextHint: 'Engineering & Field Operations',
  },
  'rq-3': {
    prompt: 'I am drawn to analyzing complex datasets and investigating root causes before making decisions.',
    contextHint: 'Research & Analytical Inquiry',
  },
  'rq-4': {
    prompt: 'I enjoy learning new scientific theories or technologies and testing how they work.',
    contextHint: 'Experimentation & Discovery',
  },
  'rq-5': {
    prompt: 'I devise fresh visual or storytelling approaches to present ideas and digital services clearly.',
    contextHint: 'Creativity & Visual Design',
  },
  'rq-6': {
    prompt: 'I thrive in flexible environments that encourage creative expression and design innovation.',
    contextHint: 'Experience & Content Design',
  },
  'rq-7': {
    prompt: 'I find deep fulfillment in helping, coaching, or mentoring people toward their goals.',
    contextHint: 'Guidance & Human Empowerment',
  },
  'rq-8': {
    prompt: 'I excel at facilitating group discussions and building strong collaboration across teams.',
    contextHint: 'Teamwork & Community Impact',
  },
  'rq-9': {
    prompt: 'I naturally step up to take initiative and lead teams toward ambitious targets.',
    contextHint: 'Leadership & Entrepreneurship',
  },
  'rq-10': {
    prompt: 'I enjoy negotiating, aligning stakeholders, and turning opportunities into viable ventures.',
    contextHint: 'Business Strategy & Decisions',
  },
  'rq-11': {
    prompt: 'I pay close attention to procedural accuracy, structured documentation, and quality standards.',
    contextHint: 'Governance & Precision',
  },
  'rq-12': {
    prompt: 'I prefer structured schedules, organized digital systems, and clear performance KPIs.',
    contextHint: 'Operations & Compliance',
  },
};

export function getLocalizedRiasecQuestion(q: RiasecQuestion, language: AppLanguage): RiasecQuestion {
  if (language === 'ar') return q;
  const en = RIASEC_QUESTIONS_EN[q.id];
  if (!en) return q;
  return { ...q, prompt: en.prompt, contextHint: en.contextHint };
}

const PROGRAMS_EN: Record<
  string,
  Pick<TrainingProgram, 'title' | 'provider' | 'startDate' | 'fundingStatus' | 'outcomes'>
> = {
  'prog-ai-bootcamp': {
    title: 'Applied Data Engineering & AI Bootcamp',
    provider: 'National Digital Capabilities Academy',
    startDate: 'Dec 12, 2026',
    fundingStatus: '100% Funded',
    outcomes: [
      'Master Python & enterprise data pipelines',
      'Build 3 production AI capstone projects',
      'Prep for international cloud & ML credentials',
    ],
  },
  'prog-cloud-sec': {
    title: 'Cybersecurity Analyst & Network Defense Track',
    provider: 'Advanced Digital Security Institute',
    startDate: 'Dec 20, 2026',
    fundingStatus: '100% Funded',
    outcomes: [
      'Live red/blue team attack simulations',
      'Enterprise SIEM monitoring operations',
      'Full exam voucher for CompTIA Security+',
    ],
  },
  'prog-mil-logistics': {
    title: 'Civilian Transition: Supply Chain & Industrial Safety',
    provider: 'National Talent Qualification Center',
    startDate: 'Jan 05, 2027',
    fundingStatus: '100% Funded + Stipend',
    outcomes: [
      'Field leadership credential equivalency',
      'NEBOSH industrial safety certification',
      'Direct hiring interviews with logistics partners',
    ],
  },
  'prog-pmp-exec': {
    title: 'Executive Project Management & Transformation (PMP)',
    provider: 'Leadership & Management Academy',
    startDate: 'Dec 18, 2026',
    fundingStatus: '100% Reimbursed Upon Pass',
    outcomes: [
      '35 accredited contact hours fulfilled',
      'Applied Agile & PMP enterprise toolkits',
      'Full-length mock exam coaching',
    ],
  },
  'prog-renewable-diploma': {
    title: 'Executive Diploma in Renewable Energy Operations',
    provider: 'Higher Institute for Industrial Tech',
    startDate: 'Jan 10, 2027',
    fundingStatus: '100% Funded',
    outcomes: [
      'Hands-on training at solar & wind sites',
      'Clean energy technician/engineer license',
      'Direct placement across national energy projects',
    ],
  },
  'prog-fintech-pro': {
    title: 'Financial Sector Localization & Digital Compliance',
    provider: 'National Financial Academy',
    startDate: 'Dec 28, 2026',
    fundingStatus: '100% Funded',
    outcomes: [
      'Modern open-banking regulatory frameworks',
      'FinTech product & fraud risk modeling',
      'Placement track with partner banks',
    ],
  },
  'prog-ux-studio': {
    title: 'UX & Bilingual Digital Product Design Bootcamp',
    provider: 'Digital Design Academy',
    startDate: 'Jan 15, 2027',
    fundingStatus: '90% Funded',
    outcomes: [
      'Complete interactive case-study portfolio',
      'Bilingual RTL/LTR user research labs',
      'Figma design systems mastery',
    ],
  },
  'prog-health-data': {
    title: 'Health Informatics & Clinical Data Quality Certificate',
    provider: 'Healthcare Workforce Development Center',
    startDate: 'Jan 02, 2027',
    fundingStatus: '100% Funded',
    outcomes: [
      'HL7 / FHIR interoperability implementation',
      'Hospital quality & safety KPI reporting',
      'CPHIMS certification readiness',
    ],
  },
};

export function getLocalizedProgram(prog: TrainingProgram, language: AppLanguage): TrainingProgram {
  if (language === 'ar') return prog;
  const en = PROGRAMS_EN[prog.id];
  return {
    ...prog,
    title: en?.title ?? prog.title,
    provider: en?.provider ?? prog.provider,
    category: translateTerm(prog.category, 'en') as TrainingProgram['category'],
    studyMode: translateTerm(prog.studyMode, 'en') as TrainingProgram['studyMode'],
    startDate: en?.startDate ?? translateTerm(prog.startDate, 'en'),
    fundingStatus: en?.fundingStatus ?? prog.fundingStatus,
    minQualification: translateTerm(prog.minQualification, 'en') as TrainingProgram['minQualification'],
    outcomes: en?.outcomes ?? prog.outcomes,
  };
}

const COUNSELORS_EN: Record<
  string,
  Pick<Counselor, 'name' | 'title' | 'bio' | 'credentials'>
> = {
  'cns-1': {
    name: 'Dr. Abdulaziz Al-Subaie',
    title: 'Principal Academic & Career Guidance Advisor',
    bio: 'Ph.D. in Career Counseling and NCDA-certified specialist in university major alignment and Holland RIASEC interpretation.',
    credentials: ['NCDA Certified', 'Ph.D. in Career Counseling'],
  },
  'cns-2': {
    name: 'Reem Al-Shammari',
    title: 'Digital Transformation & Tech Talent Strategist',
    bio: 'Led placement and upskilling for 1,200+ specialists across data engineering, cybersecurity, and digital product teams.',
    credentials: ['SHRM-SCP', 'Certified Tech Career Advisor'],
  },
  'cns-3': {
    name: 'Maj. Gen. (Ret.) Tariq Al-Ghamdi',
    title: 'Military-to-Civilian Transition & Operations Advisor',
    bio: 'Specialist in translating military command records into civilian credentials for supply chain and industrial safety roles.',
    credentials: ['PMP', 'Certified Career Transition Advisor'],
  },
  'cns-4': {
    name: 'Mishari Al-Zahrani',
    title: 'Executive Career Pivot & Leadership Coach',
    bio: 'Helps mid-career professionals design structured transitions into high-growth executive and digital leadership tracks.',
    credentials: ['ICF PCC Coach', 'Executive MBA'],
  },
  'cns-5': {
    name: 'Lamia Al-Ajlan',
    title: 'Entrepreneurship & Venture Readiness Advisor',
    bio: 'Guides domain experts and founders in turning technical skills into sustainable ventures and scalable business models.',
    credentials: ['Certified Incubator Mentor', 'M.Sc. Entrepreneurship'],
  },
  'cns-6': {
    name: 'Eng. Omar Al-Buqami',
    title: 'Engineering & Sustainable Energy Career Advisor',
    bio: 'Advises engineers and graduates on accredited licensing and careers across solar, wind, and national grid infrastructure.',
    credentials: ['SCE Senior Advisor', 'CEM Energy Manager'],
  },
};

export function getLocalizedCounselor(c: Counselor, language: AppLanguage): Counselor {
  if (language === 'ar') return c;
  const en = COUNSELORS_EN[c.id];
  return {
    ...c,
    name: en?.name ?? c.name,
    title: en?.title ?? c.title,
    specialty: translateTerm(c.specialty, 'en') as Counselor['specialty'],
    availability: translateTerm(c.availability, 'en') as Counselor['availability'],
    bio: en?.bio ?? c.bio,
    credentials: en?.credentials ?? c.credentials,
    availableSlots: c.availableSlots.map((s) => translateTerm(s, 'en')),
  };
}

const IDP_EN: Record<string, Pick<DevelopmentStep, 'title' | 'dueDate'>> = {
  'idp-1': {
    title: 'Complete the Holland RIASEC assessment and save profile report',
    dueDate: 'Completed',
  },
  'idp-2': {
    title: 'Compare 3 high-growth career tracks in the Career Directory',
    dueDate: 'Dec 05, 2026',
  },
  'idp-3': {
    title: 'Enroll in an accredited training program to close key skill gaps',
    dueDate: 'Dec 12, 2026',
  },
  'idp-4': {
    title: 'Book a 1-on-1 counseling session to review transition roadmap',
    dueDate: 'Dec 18, 2026',
  },
  'idp-5': {
    title: 'Finalize standardized CV and link readiness profile with employers',
    dueDate: 'Dec 28, 2026',
  },
};

export function getLocalizedIdpStep(step: DevelopmentStep, language: AppLanguage): DevelopmentStep {
  if (language === 'ar') return step;
  const en = IDP_EN[step.id];
  return {
    ...step,
    title: en?.title ?? step.title,
    category: translateTerm(step.category, 'en') as DevelopmentStep['category'],
    dueDate: en?.dueDate ?? translateTerm(step.dueDate, 'en'),
  };
}

const SESSIONS_EN: Record<
  string,
  Pick<BookedSession, 'counselorName' | 'counselorTitle' | 'dateLabel' | 'timeSlot' | 'topic'>
> = {
  'ses-101': {
    counselorName: 'Dr. Abdulaziz Al-Subaie',
    counselorTitle: 'Principal Academic & Career Guidance Advisor',
    dateLabel: 'Today · Nov 27',
    timeSlot: '04:00 PM',
    topic: 'Review RIASEC assessment results and Q1 qualification roadmap',
  },
};

export function getLocalizedSession(s: BookedSession, language: AppLanguage): BookedSession {
  if (language === 'ar') return s;
  const en = SESSIONS_EN[s.id];
  const counselorFallback = COUNSELORS_EN[s.counselorId];
  return {
    ...s,
    counselorName: en?.counselorName ?? counselorFallback?.name ?? s.counselorName,
    counselorTitle: en?.counselorTitle ?? counselorFallback?.title ?? s.counselorTitle,
    dateLabel: en?.dateLabel ?? translateTerm(s.dateLabel, 'en'),
    timeSlot: en?.timeSlot ?? translateTerm(s.timeSlot, 'en'),
    sessionType: translateTerm(s.sessionType, 'en') as BookedSession['sessionType'],
    topic: en?.topic ?? s.topic,
    status: translateTerm(s.status, 'en') as BookedSession['status'],
  };
}

const OPPS_EN: Record<
  string,
  Pick<PartnerOpportunity, 'title' | 'organization' | 'salaryRange' | 'skills'>
> = {
  'opp-1': {
    title: 'Cloud Security & Threat Monitoring Engineer',
    organization: 'National Digital Solutions Corp.',
    salaryRange: '18,000 - 25,000 SAR',
    skills: ['Cloud Security', 'SIEM', 'Risk Management'],
  },
  'opp-2': {
    title: 'Supply Chain & Warehouse Operations Supervisor',
    organization: 'National Ports & Logistics Group',
    salaryRange: '13,500 - 19,000 SAR',
    skills: ['Fleet Operations', 'SAP WMS', 'Field Safety'],
  },
  'opp-3': {
    title: 'Financial Data & KPI Performance Analyst',
    organization: 'Future Digital Bank',
    salaryRange: '8,000 - 12,000 SAR',
    skills: ['SQL', 'Power BI', 'Financial Analysis'],
  },
  'opp-4': {
    title: 'Energy Facility Industrial Safety Specialist',
    organization: 'United Clean Energy Co.',
    salaryRange: '14,000 - 21,000 SAR',
    skills: ['NEBOSH', 'Emergency Response', 'Site Inspection'],
  },
  'opp-5': {
    title: 'Cloud Computing & Advanced Networking Bootcamp',
    organization: 'National Digital Skills Academy',
    salaryRange: '100% Funded · 40 Seats',
    skills: ['AWS', 'Linux', 'Network Security'],
  },
  'opp-6': {
    title: 'Military-to-Civilian Credential Funding Grant',
    organization: 'National Workforce Support Fund',
    salaryRange: 'Up to 15,000 SAR / Credential',
    skills: ['PMP', 'CSCP', 'NEBOSH'],
  },
};

export function getLocalizedOpportunity(opp: PartnerOpportunity, language: AppLanguage): PartnerOpportunity {
  if (language === 'ar') return opp;
  const en = OPPS_EN[opp.id];
  return {
    ...opp,
    title: en?.title ?? opp.title,
    organization: en?.organization ?? opp.organization,
    sector: translateTerm(opp.sector, 'en'),
    type: translateTerm(opp.type, 'en') as PartnerOpportunity['type'],
    city: translateTerm(opp.city, 'en'),
    salaryRange: en?.salaryRange ?? translateTerm(opp.salaryRange, 'en'),
    skills: en?.skills ?? opp.skills.map((s) => translateTerm(s, 'en')),
    status: translateTerm(opp.status, 'en') as PartnerOpportunity['status'],
    postedDate: translateTerm(opp.postedDate, 'en'),
  };
}

const CANDIDATES_EN: Record<
  string,
  Pick<PartnerCandidate, 'initials' | 'codeName' | 'track' | 'qualification' | 'topSkills'>
> = {
  'cand-1': {
    initials: 'S.H',
    codeName: 'Senior Cyber Specialist #4082',
    track: 'Cybersecurity & Cloud Architecture',
    qualification: 'B.Sc. Software Engineering + Security+',
    topSkills: ['SIEM', 'Vulnerability Analysis', 'Python'],
  },
  'cand-2': {
    initials: 'K.M',
    codeName: 'Transition Operations Lead #3190',
    track: 'Supply Chain & Industrial Safety',
    qualification: '14 Years Field Command + NEBOSH IGC',
    topSkills: ['Crisis Management', 'Logistics Planning', 'Team Command'],
  },
  'cand-3': {
    initials: 'M.A',
    codeName: 'Business Data Analyst #5124',
    track: 'AI & Business Intelligence',
    qualification: 'B.Sc. Information Systems + Data Bootcamp',
    topSkills: ['SQL', 'Power BI', 'Machine Learning'],
  },
  'cand-4': {
    initials: 'O.S',
    codeName: 'Renewable Energy Engineer #2741',
    track: 'Solar Systems & Smart Grids',
    qualification: 'B.Sc. Electrical Engineering + CEM',
    topSkills: ['Energy Modeling', 'Predictive Maintenance', 'Project Mgmt'],
  },
};

export function getLocalizedCandidate(c: PartnerCandidate, language: AppLanguage): PartnerCandidate {
  if (language === 'ar') return c;
  const en = CANDIDATES_EN[c.id];
  return en ? { ...c, ...en } : c;
}

const REGISTRATIONS_EN: Record<string, Partial<PartnerRegistration>> = {
  'preg-1': {
    orgName: 'Al-Madar National Logistics Co.',
    sector: 'Transport & Logistics',
    partnershipType: 'Military-to-Civilian Talent Hiring',
    submittedAt: 'Nov 20, 2026',
  },
};

export function getLocalizedRegistration(reg: PartnerRegistration, language: AppLanguage): PartnerRegistration {
  if (language === 'ar') return reg;
  const en = REGISTRATIONS_EN[reg.id];
  return {
    ...reg,
    orgName: en?.orgName ?? reg.orgName,
    sector: en?.sector ?? translateTerm(reg.sector, 'en'),
    partnershipType: en?.partnershipType ?? translateTerm(reg.partnershipType, 'en'),
    submittedAt: en?.submittedAt ?? translateTerm(reg.submittedAt, 'en'),
  };
}

const RESOURCES_EN: Record<string, Partial<KnowledgeResourceItem>> = {
  'res-sch-1': {
    title: 'Custodian of the Two Holy Mosques Scholarship — Imdad & Pioneers',
    provider: 'Ministry of Education',
    badge: 'Full Scholarship',
    levelOrFormat: "Bachelor's & Master's",
    durationOrDeadline: 'Deadline: Feb 15, 2027',
    coverageOrCost: '100% Tuition + Monthly Stipend',
    summary:
      'Direct admission scholarship to top 200 global universities in AI, renewable energy, and supply chain management.',
    highlights: [
      'Covers full tuition, annual flights, and health insurance',
      'Priority for unconditional offers in engineering and digital majors',
      'Direct post-graduation national employment placement',
    ],
    targetAudience: 'High-achieving high school and university graduates',
    eligibilitySummary: 'Minimum 90% / 3.5 GPA + unconditional offer from a ranked university',
  },
  'res-sch-2': {
    title: 'Research & Tech Excellence Fellowship — KAUST',
    provider: 'King Abdullah University of Science & Technology',
    badge: 'Funded Research Grant',
    levelOrFormat: "Master's & Ph.D.",
    durationOrDeadline: 'Deadline: Jan 10, 2027',
    coverageOrCost: 'Full Funding + Campus Housing',
    summary:
      'Full research fellowships in data science, robotics, and cybersecurity within world-class research laboratories.',
    highlights: [
      'Competitive annual stipend and full research lab funding',
      'Faculty mentorship with international researchers and industry labs',
      'Summer preparatory research programs for undergraduates',
    ],
    targetAudience: 'Science and engineering university graduates',
    eligibilitySummary: "Distinction Bachelor's degree + English proficiency (IELTS 6.5)",
  },
  'res-sch-3': {
    title: 'Accredited Professional Certifications Grant — Digital Localization',
    provider: 'Human Resources Development Fund (HRDF)',
    badge: 'Instant Fee Reimbursement',
    levelOrFormat: 'Global Pro Certifications',
    durationOrDeadline: 'Open Year-Round',
    coverageOrCost: '100% Refund Upon Passing',
    summary:
      'Full reimbursement for training and exam fees across global credentials including PMP, Security+, CFA, and NEBOSH.',
    highlights: [
      'Covers up to two international professional credentials per beneficiary',
      'Open to both job seekers and employed nationals',
      'Direct bank disbursement upon certificate verification',
    ],
    targetAudience: 'Professionals & Job Seekers',
    eligibilitySummary: 'Pass accredited exam + pre-registration via national portal',
  },
  'res-self-1': {
    title: 'Digital Skills & Applied AI Tracks — Doroob Platform',
    provider: 'Doroob National E-Learning',
    badge: 'Certified Self-Paced',
    levelOrFormat: 'Interactive Online Modules',
    durationOrDeadline: '8 – 24 Training Hours',
    coverageOrCost: '100% Free',
    summary:
      'Self-paced digital learning tracks covering data analytics, cybersecurity foundations, and workplace readiness.',
    highlights: [
      'Verified completion certificates synced to career record',
      'Interactive exercises and instant skill checks',
      'Flexible anytime access with zero schedule constraints',
    ],
    targetAudience: 'Students, job seekers, and working professionals',
  },
  'res-self-2': {
    title: 'Ethrai Platform for Leadership & Modern Management',
    provider: 'Institute of Public Administration',
    badge: 'Leadership Development',
    levelOrFormat: 'Focused Micro-Courses',
    durationOrDeadline: '4 – 12 Hours per Course',
    coverageOrCost: 'Free with Official Certificate',
    summary:
      'Applied tracks in project governance, digital transformation, institutional compliance, and executive communication.',
    highlights: [
      'Real case studies from public and enterprise operations',
      'Designed for competency building and promotion readiness',
      'Pre- and post-course mastery assessments',
    ],
    targetAudience: 'Professionals & Career Switchers',
  },
  'res-self-3': {
    title: 'Satr Coding Platform & Applied Developer Labs',
    provider: 'Tuwaiq Academy × Satr',
    badge: 'Hands-On Coding',
    levelOrFormat: 'Guided Coding Challenges',
    durationOrDeadline: 'Open Self-Paced Access',
    coverageOrCost: '100% Free',
    summary:
      'Interactive developer learning hub for Python, SQL databases, and modern web interfaces step by step.',
    highlights: [
      'In-browser code editor with automated grading',
      'Portfolio-ready mini-projects upon completion',
      'Ideal foundation before intensive tech bootcamps',
    ],
    targetAudience: 'High school, university students, and beginners',
  },
  'res-tvet-1': {
    title: 'Applied Technical College Diplomas — Networks & Clean Energy',
    provider: 'TVTC (Technical & Vocational Training Corp.)',
    badge: 'TVET Applied Track',
    levelOrFormat: 'Applied Diploma (70% Hands-On)',
    durationOrDeadline: '2 Semesters + Co-op Placement',
    coverageOrCost: 'Publicly Funded + Monthly Stipend',
    summary:
      'Hands-on workshop training in industrial maintenance, cloud networking, and solar power systems aligned with industry codes.',
    highlights: [
      'Intensive practical lab instruction with real industrial hardware',
      'Supervised field co-op semester at private-sector employers',
      'High graduate employment rate across industrial hubs',
    ],
    targetAudience: 'High school graduates seeking practical technical tracks',
  },
  'res-tvet-2': {
    title: 'National Academy for Logistics & Supply Chain Operations',
    provider: 'Strategic Transport Sector Partnership',
    badge: 'Train-to-Hire',
    levelOrFormat: 'In-Person Vocational Diploma · Level 4',
    durationOrDeadline: '12 Months Full Training',
    coverageOrCost: 'Funded + Signed Job Offer at Entry',
    summary:
      'Specialized vocational qualification in port management, smart warehouse systems, and cold-chain logistics safety.',
    highlights: [
      'Priority seats for military transitioners and national youth',
      'Curriculum co-designed with leading logistics operators',
      'Includes accredited safety and operations licenses',
    ],
    targetAudience: 'High school graduates & transitioning military personnel',
  },
  'res-tvet-3': {
    title: 'Industrial Apprenticeship & Occupational Safety (HSE)',
    provider: 'Accredited TVET Partner Institutes',
    badge: 'Certified Field Program',
    levelOrFormat: 'Intensive Vocational · Level 3',
    durationOrDeadline: '16 Weeks',
    coverageOrCost: '100% Covered by HRDF',
    summary:
      'Certifies site technicians and supervisors in OSHA/NEBOSH safety compliance and operational hazard mitigation.',
    highlights: [
      'Realistic simulations of energy and industrial construction sites',
      'Employer-recognized occupational licensing assessment',
      'Direct hiring pipeline via Partners Portal',
    ],
    targetAudience: 'Technical talent & field military transitioners',
  },
  'res-vid-1': {
    title: 'How to Choose Your University Major Using RIASEC & Labor Data?',
    provider: 'Dr. Abdulaziz Al-Subaie · Career Guidance',
    badge: 'Interactive Video',
    levelOrFormat: 'Academic Advising',
    durationOrDeadline: '11:45 mins',
    coverageOrCost: 'Open Access',
    summary:
      'Practical walkthrough for high school students and parents linking RIASEC profiles with 2030 sector growth and salary ranges.',
    highlights: [
      'Distinguishing temporary interests from lasting career inclinations',
      'Reading 2030 high-growth university major forecasts',
      'Constructive family conversation guide without pressure',
    ],
    targetAudience: 'High school students & parents',
    videoChapters: [
      { time: '00:00', label: 'Intro: Why school grades alone are not enough' },
      { time: '03:20', label: 'Understanding the 6 RIASEC dimensions with real examples' },
      { time: '07:15', label: 'Matching majors against supply & demand reports' },
    ],
  },
  'res-vid-2': {
    title: 'A Day in the Life of a Cloud Security Engineer: Skills & Certs',
    provider: 'Reem Al-Shammari · Tech Advisory',
    badge: 'Expert Spotlight',
    levelOrFormat: 'Occupation Deep-Dive',
    durationOrDeadline: '09:30 mins',
    coverageOrCost: 'Open Access',
    summary:
      'Inside a live cloud cybersecurity team: recommended learning pathway, daily workflows, and essential entry credentials.',
    highlights: [
      'Daily alert triage inside a Security Operations Center (SOC)',
      'Building a hands-on security lab portfolio from scratch',
      '5-year salary progression and specialization options',
    ],
    targetAudience: 'University students & tech career switchers',
    videoChapters: [
      { time: '00:00', label: 'Cloud security job market overview' },
      { time: '04:05', label: 'Top 3 certifications employers look for first' },
      { time: '07:40', label: 'Practical tips to ace technical interviews' },
    ],
  },
  'res-vid-3': {
    title: 'From Field Command to Private-Sector Supply Chain Leadership',
    provider: 'Maj. Gen. (Ret.) Tariq Al-Ghamdi · Transition Unit',
    badge: 'Transition Guide',
    levelOrFormat: 'Military-to-Civilian Pivot',
    durationOrDeadline: '13:15 mins',
    coverageOrCost: 'Open Access',
    summary:
      'Step-by-step guidance on equating military experience, framing leadership in civilian resumes, and claiming full funding.',
    highlights: [
      'Translating field command into project and crisis management KPIs',
      'Civilian sectors actively recruiting disciplined leadership talent',
      '90-day roadmap from training enrollment to placement',
    ],
    targetAudience: 'Retiring & transitioning military personnel',
    videoChapters: [
      { time: '00:00', label: 'Core leadership strengths of service members' },
      { time: '05:10', label: 'Most valued equivalency credentials (NEBOSH / PMP)' },
      { time: '10:00', label: 'Preparing for partner employer interviews' },
    ],
  },
  'res-stat-1': {
    title: '2030 Digital & Logistics Occupation Growth Index',
    provider: 'National Labor Market Observatory',
    badge: 'Quarterly Sector Study',
    levelOrFormat: 'Q4 2026 · 142K Roles Analyzed',
    durationOrDeadline: 'Updated Nov 2026',
    coverageOrCost: 'Avg Annual Growth: +31.4%',
    summary:
      'Quantitative tracking of accelerating demand across AI engineering, cybersecurity, clean energy, and supply chain roles.',
    highlights: [
      'Data & AI engineering demand expanded +38% year-over-year',
      '64% localization rate reached in port and logistics supervision',
      '42% of vacancies pair degree requirements with a pro credential',
    ],
    targetAudience: 'Students, job seekers, counselors & employers',
    keyStatLabel: 'Digital Skills Demand Growth',
    keyStatValue: '+31.4%',
    chartData: [
      { label: 'AI & Data Engineering', value: 38 },
      { label: 'Renewable Energy & Grids', value: 35 },
      { label: 'Cybersecurity SOC', value: 32 },
      { label: 'Supply Chain & Logistics', value: 27 },
    ],
  },
  'res-stat-2': {
    title: 'Impact of Pro Certifications & TVET on Hiring Speed',
    provider: 'Qualification Efficacy Unit',
    badge: 'Wages & Readiness Index',
    levelOrFormat: 'Sample: 28,400 Graduates',
    durationOrDeadline: 'Q3 2026',
    coverageOrCost: 'Starting Pay Uplift: +24%',
    summary:
      'Statistical comparison of job offer speed and starting compensation for certification holders and applied TVET graduates.',
    highlights: [
      '84% placement within 90 days for certified military transitioners',
      '2.4x faster hiring speed with co-op or bootcamp experience',
      '36% higher promotion velocity during the first two years',
    ],
    targetAudience: 'Fresh graduates & career advancers',
    keyStatLabel: '90-Day Employment Placement',
    keyStatValue: '84%',
    chartData: [
      { label: 'Pro Cert + Applied Training', value: 84 },
      { label: 'Applied TVET Diploma', value: 76 },
      { label: 'Intensive Tech Bootcamps', value: 79 },
      { label: 'Theory-Only Qualification', value: 48 },
    ],
  },
  'res-stat-3': {
    title: 'Regional Job Distribution & Skill Gap Atlas',
    provider: 'Regional Employment Indicators Hub',
    badge: 'Regional Localization Report',
    levelOrFormat: 'Riyadh · Eastern · Makkah · NEOM',
    durationOrDeadline: 'Q4 2026',
    coverageOrCost: 'Tracked Open Roles: 2,140+',
    summary:
      'Spatial breakdown of tech, industrial, and logistics roles across regions alongside top priority employer skill gaps.',
    highlights: [
      'Riyadh accounts for 51% of digital, AI, and FinTech vacancies',
      'Eastern Region & Jeddah capture 61% of energy and logistics jobs',
      'Remote and hybrid tech roles expanded by 29% year-over-year',
    ],
    targetAudience: 'Job seekers & regional employers',
    keyStatLabel: 'Energy & Logistics Share (East/West)',
    keyStatValue: '61%',
    chartData: [
      { label: 'Riyadh (Tech & Finance)', value: 51 },
      { label: 'Eastern Province (Energy)', value: 34 },
      { label: 'Makkah & Jeddah (Logistics)', value: 27 },
      { label: 'Remote / Hybrid Tracks', value: 29 },
    ],
  },
};

export function getLocalizedResource(item: KnowledgeResourceItem, language: AppLanguage): KnowledgeResourceItem {
  if (language === 'ar') return item;
  const en = RESOURCES_EN[item.id];
  return en ? { ...item, ...en } : item;
}

const DEPENDENTS_EN: Record<string, Partial<ParentDependentProfile>> = {
  'dep-1': {
    name: 'Faisal Khalid Al-Mansour',
    gradeOrStage: 'Grade 12 · Advanced STEM Track',
    trackInterest: 'Engineering Sciences & Computing',
    recommendedMajors: [
      'Data Engineering & Artificial Intelligence',
      'Cybersecurity & Network Engineering',
      'Electrical & Renewable Energy Engineering',
    ],
    nextMilestone: 'Book a joint family advisory session before university admissions close',
  },
  'dep-2': {
    name: 'Sarah Khalid Al-Mansour',
    gradeOrStage: 'University Prep Year · Business Track',
    trackInterest: 'FinTech & Digital Experience Design',
    recommendedMajors: [
      'FinTech & Banking Compliance',
      'Business Intelligence & Data Analytics',
      'Digital Product Management',
    ],
    nextMilestone: 'Complete foundational digital skills track on Doroob',
  },
};

export function getLocalizedDependent(dep: ParentDependentProfile, language: AppLanguage): ParentDependentProfile {
  if (language === 'ar') return dep;
  const en = DEPENDENTS_EN[dep.id];
  return en ? { ...dep, ...en } : dep;
}

const PARENT_TOPICS_EN: Record<string, Partial<ParentGuideTopic>> = {
  'pg-1': {
    title: 'How to discuss RIASEC assessment results together without pressure',
    stageTag: 'Family Dialogue Guide',
    summary:
      'Use assessment charts to spark constructive conversation linking natural strengths with future market demand, rather than forcing one preset title.',
    actionTips: [
      'Review the top 3 hexagon dimensions together and ask which daily tasks feel energizing.',
      'Compare 3 alternative majors inside the Career Directory by salary and 5-year growth.',
    ],
  },
  'pg-2': {
    title: 'University Degrees vs. Applied TVET Diplomas & Tech Bootcamps',
    stageTag: 'Diverse Learning Paths',
    summary:
      'Modern employers value verified applied skills and professional credentials alongside academic degrees—several TVET tracks offer direct hiring within 12 months.',
    actionTips: [
      'Explore the TVET tab in the Knowledge Hub to review funded applied diplomas.',
      'Compare time-to-first-job and internship placement rates across pathways.',
    ],
  },
  'pg-3': {
    title: 'Financial Readiness & Early Scholarship Planning',
    stageTag: 'Financial & Grant Planning',
    summary:
      'Tracking scholarship deadlines and domestic fee-reimbursement grants early unlocks major opportunities and reduces family tuition burden.',
    actionTips: [
      'Check language proficiency and standardized test requirements 6 months before deadlines.',
      'Bookmark target scholarships inside the Knowledge Hub for joint family review.',
    ],
  },
};

export function getLocalizedParentTopic(topic: ParentGuideTopic, language: AppLanguage): ParentGuideTopic {
  if (language === 'ar') return topic;
  const en = PARENT_TOPICS_EN[topic.id];
  return en ? { ...topic, ...en } : topic;
}

const PARENT_CHECKLIST_EN: Record<string, string> = {
  'pc-1': 'Review the RIASEC inclination report together and discuss core strengths',
  'pc-2': 'Compare 3 majors in the Career Directory by future demand and salary benchmarks',
  'pc-3': 'Explore eligible scholarships and accredited TVET vocational tracks',
  'pc-4': 'Schedule a joint family academic & career session with a certified advisor',
};

export function getLocalizedParentChecklistLabel(id: string, arLabel: string, language: AppLanguage): string {
  if (language === 'ar') return arLabel;
  return PARENT_CHECKLIST_EN[id] ?? arLabel;
}

const CASES_EN: Record<string, Partial<BeneficiaryCase>> = {
  'ben-1': {
    name: 'Faisal Al-Otaibi',
    assessmentScale: 'Validated Holland Scale (RIASEC) + Academic Readiness',
    targetTrack: 'Data Engineering & Artificial Intelligence',
    lastActivity: 'Today · Nov 27',
    summaryNote:
      'Strong quantitative and analytical profile; needs comparison across 3 scholarship tracks prior to admission deadline.',
  },
  'ben-2': {
    name: 'Salman Al-Harbi',
    assessmentScale: 'Military-to-Civilian Transition Readiness',
    targetTrack: 'Supply Chain Operations & Industrial Safety',
    lastActivity: 'Today · Nov 27',
    summaryNote:
      '14 years field command experience; eligible for 100% funded NEBOSH & CSCP equivalency and port partner placement.',
  },
  'ben-3': {
    name: 'Noura Al-Dosari',
    assessmentScale: 'Holland Scale (RIASEC)',
    targetTrack: 'Cybersecurity & SOC Analyst',
    lastActivity: 'Yesterday · Nov 26',
    summaryNote:
      'Completed network security capstone; preparing for Security+ exam voucher and Tamheer placement.',
  },
  'ben-4': {
    name: 'Ahmed Al-Qahtani',
    assessmentScale: 'Work Values & Career Considerations Scale',
    targetTrack: 'Digital Transformation & Business Intelligence',
    lastActivity: 'Nov 25, 2026',
    summaryNote:
      '5 years in operations management seeking transition into business analytics and digital project delivery.',
  },
};

export function getLocalizedBeneficiaryCase(c: BeneficiaryCase, language: AppLanguage): BeneficiaryCase {
  if (language === 'ar') return c;
  const en = CASES_EN[c.id];
  return {
    ...c,
    name: en?.name ?? c.name,
    stageLabel: c.stageLabelEn || translateTerm(c.stageLabel, 'en'),
    assessmentScale: en?.assessmentScale ?? c.assessmentScale,
    targetTrack: en?.targetTrack ?? translateTerm(c.targetTrack, 'en'),
    lastActivity: en?.lastActivity ?? translateTerm(c.lastActivity, 'en'),
    summaryNote: en?.summaryNote ?? c.summaryNote,
  };
}

const RECS_EN: Record<string, Partial<CounselorRecommendation>> = {
  'rec-101': {
    beneficiaryName: 'Ahmed Al-Qahtani',
    counselorName: 'Dr. Abdulaziz Al-Subaie',
    targetTrack: 'Applied Data Engineering & AI Bootcamp',
    note: 'Based on your investigative and conventional scores, enroll in the upcoming data bootcamp and add a Power BI dashboard to your portfolio.',
    createdAt: 'Nov 25, 2026',
  },
  'rec-102': {
    beneficiaryName: 'Salman Al-Harbi',
    counselorName: 'Maj. Gen. (Ret.) Tariq Al-Ghamdi',
    targetTrack: 'NEBOSH IGC + Supply Chain Operations Track',
    note: 'Complete your field equivalency grant for 100% funding and apply directly to logistics supervisor openings in Dammam and Jeddah.',
    createdAt: 'Nov 26, 2026',
  },
};

export function getLocalizedRecommendation(
  rec: CounselorRecommendation,
  language: AppLanguage,
): CounselorRecommendation {
  if (language === 'ar') return rec;
  const en = RECS_EN[rec.id];
  return {
    ...rec,
    beneficiaryName: en?.beneficiaryName ?? rec.beneficiaryName,
    counselorName: en?.counselorName ?? translateTerm(rec.counselorName, 'en'),
    targetTrack: en?.targetTrack ?? translateTerm(rec.targetTrack, 'en'),
    note: en?.note ?? rec.note,
    priority: translateTerm(rec.priority, 'en') as CounselorRecommendation['priority'],
    createdAt: en?.createdAt ?? translateTerm(rec.createdAt, 'en'),
  };
}

const PARENT_CONSULTS_EN: Record<string, Partial<ParentConsultationRequest>> = {
  'pcon-101': {
    parentName: 'Khalid Al-Mansour',
    dependentName: 'Faisal Khalid Al-Mansour',
    topic: 'Aligning University Major with Holland RIASEC & Labor Market',
    preferredTime: 'Sunday · 06:00 PM',
    notes: 'Compare opportunities across Data Engineering, Industrial Engineering, and available scholarships.',
    submittedAt: 'Nov 24, 2026',
  },
};

export function getLocalizedParentConsultation(
  req: ParentConsultationRequest,
  language: AppLanguage,
): ParentConsultationRequest {
  if (language === 'ar') return req;
  const en = PARENT_CONSULTS_EN[req.id];
  return {
    ...req,
    parentName: en?.parentName ?? req.parentName,
    dependentName: en?.dependentName ?? DEPENDENTS_EN[req.dependentId]?.name ?? req.dependentName,
    topic: en?.topic ?? translateTerm(req.topic, 'en'),
    preferredChannel: translateTerm(req.preferredChannel, 'en') as ParentConsultationRequest['preferredChannel'],
    preferredTime: en?.preferredTime ?? translateTerm(req.preferredTime, 'en'),
    notes: en?.notes ?? req.notes,
    status: translateTerm(req.status, 'en') as ParentConsultationRequest['status'],
    submittedAt: en?.submittedAt ?? translateTerm(req.submittedAt, 'en'),
  };
}

const TVET_LEVELS_EN: Record<string, Partial<VocationalQualificationLevel>> = {
  'tvet-l1': {
    title: 'Foundational & Core Vocational Proficiency',
    duration: '12 – 16 Weeks',
    entryRequirement: 'Intermediate or High School Certificate',
    careerOutcomes: ['Field Operations Technician', 'Junior Safety Inspector', 'Warehouse Ops Assistant'],
    sampleCerts: ['OSHA Safety License', 'Foundational Warehouse Ops Cert'],
  },
  'tvet-l2': {
    title: 'Applied Vocational Diploma & Train-to-Hire',
    duration: '12 Months (60% Field Practicum)',
    entryRequirement: 'High School or Equivalent Field Experience',
    careerOutcomes: ['Supply Chain Supervisor', 'NEBOSH Safety Specialist', 'Cloud Network Technician'],
    sampleCerts: ['NEBOSH IGC', 'Port & Logistics Management Diploma'],
  },
  'tvet-l3': {
    title: 'Advanced Technical Associate Diploma (TVTC)',
    duration: '2 – 4 Semesters + Co-op Placement',
    entryRequirement: 'Science/Tech High School or Vocational Diploma',
    careerOutcomes: ['Energy Systems Maintenance Lead', 'UX & Front-End Developer', 'Network Security Analyst'],
    sampleCerts: ['Accredited TVTC Diploma', 'CompTIA Network+ / Security+'],
  },
  'tvet-l4': {
    title: 'Applied Specialist & Executive Equivalency (Level 6)',
    duration: '16 – 24 Weeks (Executive Tracks)',
    entryRequirement: "Technical Diploma, Bachelor's, or Field Command Exp.",
    careerOutcomes: ['Logistics Operations Manager', 'Digital Transformation PM', 'Renewable Energy Advisor'],
    sampleCerts: ['PMP', 'CSCP', 'CEM Energy Manager'],
  },
};

export function getLocalizedVocationalLevel(
  lvl: VocationalQualificationLevel,
  language: AppLanguage,
): VocationalQualificationLevel {
  if (language === 'ar') return lvl;
  const en = TVET_LEVELS_EN[lvl.id];
  return en ? { ...lvl, ...en } : lvl;
}

const ORG_PACKAGES_EN: Record<string, Partial<OrgTrainingPackage>> = {
  'org-pkg-1': {
    title: 'Enterprise Digital Transformation & Data Engineering Suite',
    fundingSupport: 'Up to 70% public co-funding for registered employers',
    summary:
      'Upskill operations and analytics staff in Power BI, Python automation, and enterprise data governance.',
    deliverables: [
      'Pre- and post-training competency gap diagnostics per employee',
      '3 applied capstone projects built on company datasets',
      'Readiness reports and accredited certification exam prep',
    ],
  },
  'org-pkg-2': {
    title: 'National Localization & Hire-Train-Deploy Cohort',
    fundingSupport: 'Up to 100% joint HRDF funding coverage',
    summary:
      'Custom pre-hire academy sourcing graduates and military transitioners matched to your exact job specs.',
    deliverables: [
      'Candidate pre-screening using Holland RIASEC alignment',
      'Bespoke curriculum tailored to employer role standards',
      '90-day post-placement onboarding and advisory follow-up',
    ],
  },
  'org-pkg-3': {
    title: 'Operational Leadership & Industrial Safety Academy',
    fundingSupport: 'Full reimbursement for global safety & PM credentials',
    summary:
      'Elevate plant and logistics supervisors in NEBOSH HSE standards, crisis response, and supply chain execution.',
    deliverables: [
      'Live emergency and industrial hazard simulations',
      'Direct exam prep for NEBOSH, CSCP, and PMP credentials',
      'Employer completion dashboard and compliance audit trail',
    ],
  },
};

export function getLocalizedOrgPackage(pkg: OrgTrainingPackage, language: AppLanguage): OrgTrainingPackage {
  if (language === 'ar') return pkg;
  const en = ORG_PACKAGES_EN[pkg.id];
  return {
    ...pkg,
    title: en?.title ?? pkg.title,
    category: translateTerm(pkg.category, 'en') as OrgTrainingPackage['category'],
    deliveryMode: translateTerm(pkg.deliveryMode, 'en') as OrgTrainingPackage['deliveryMode'],
    fundingSupport: en?.fundingSupport ?? pkg.fundingSupport,
    summary: en?.summary ?? pkg.summary,
    deliverables: en?.deliverables ?? pkg.deliverables,
  };
}

const ORG_REQUESTS_EN: Record<string, Partial<OrgTrainingRequest>> = {
  'org-req-101': {
    organizationName: 'Al-Madar National Logistics Co.',
    contactName: 'Turki Al-Dosari',
    packageTitle: 'National Localization & Hire-Train-Deploy Cohort',
    notes: 'Upskill a cohort of port and warehouse operations supervisors across Jeddah and Dammam.',
    submittedAt: 'Nov 23, 2026',
  },
};

export function getLocalizedOrgRequest(req: OrgTrainingRequest, language: AppLanguage): OrgTrainingRequest {
  if (language === 'ar') return req;
  const en = ORG_REQUESTS_EN[req.id];
  return {
    ...req,
    organizationName: en?.organizationName ?? req.organizationName,
    contactName: en?.contactName ?? req.contactName,
    packageTitle: en?.packageTitle ?? ORG_PACKAGES_EN[req.packageId]?.title ?? req.packageTitle,
    preferredMode: translateTerm(req.preferredMode, 'en') as OrgTrainingRequest['preferredMode'],
    notes: en?.notes ?? req.notes,
    status: translateTerm(req.status, 'en') as OrgTrainingRequest['status'],
    submittedAt: en?.submittedAt ?? translateTerm(req.submittedAt, 'en'),
  };
}
