export type AppView =
  | 'landing'
  | 'careers'
  | 'assessments'
  | 'training'
  | 'resources'
  | 'parents'
  | 'dashboard'
  | 'counselors'
  | 'partners';

export type AudienceSegment =
  | 'high_school'
  | 'university'
  | 'professional'
  | 'military'
  | 'parents';

export type RiasecKey = 'R' | 'I' | 'A' | 'S' | 'E' | 'C';

export type RiasecScores = Record<RiasecKey, number>;

export type DemandLevel = 'مرتفع جداً' | 'متنامي' | 'مستقر';

export type QualificationLevel = 'ثانوية عامة' | 'دبلوم تقني' | 'بكالوريوس' | 'دراسات عليا / شهادات احترافية';

export interface Career {
  id: string;
  title: string;
  sector: string;
  demandLevel: DemandLevel;
  qualification: QualificationLevel;
  salaryMin: number;
  salaryMax: number;
  growthRate: number;
  riasecCode: string; // e.g. 'I-C-R'
  primaryDimensions: RiasecKey[];
  summary: string;
  dailyTasks: string[];
  requiredSkills: string[];
  certifications: string[];
  openRolesCount: number;
  relatedProgramIds: string[];
}

export interface LaborMarketReport {
  id: string;
  title: string;
  quarter: string;
  sector: string;
  summary: string;
  keyMetricLabel: string;
  keyMetricValue: string;
  highlights: string[];
  sectorGrowthData: { label: string; value: number }[];
}

export interface RiasecQuestion {
  id: string;
  dimension: RiasecKey;
  prompt: string;
  contextHint: string;
}

export interface TrainingProgram {
  id: string;
  title: string;
  provider: string;
  category: 'معسكرات تقنية' | 'شهادات احترافية' | 'برامج التوطين' | 'تأهيل العسكريين' | 'مسارات الدبلوم التنفيذي';
  studyMode: 'عن بُعد' | 'حضوري' | 'مدمج';
  durationWeeks: number;
  startDate: string;
  seatsRemaining: number;
  fundingStatus: string;
  targetAudience: AudienceSegment[];
  minQualification: 'ثانوية' | 'دبلوم' | 'بكالوريوس';
  riasecFocus: RiasecKey[];
  outcomes: string[];
  enrolled?: boolean;
}

export interface EligibilityInput {
  education: 'ثانوية' | 'دبلوم' | 'بكالوريوس' | 'ماجستير';
  status: 'طالب' | 'باحث عن عمل' | 'على رأس العمل' | 'عسكري متقاعد / منسرح';
  yearsExperience: number;
  preferredSector: string;
}

export interface EligibilityResult {
  eligible: boolean;
  supportCoveragePercent: number;
  tierLabel: string;
  notes: string[];
  recommendedProgramIds: string[];
}

export interface Counselor {
  id: string;
  name: string;
  title: string;
  specialty: 'التوجيه الأكاديمي' | 'التحول المهني' | 'تأهيل الكفاءات العسكرية' | 'التقنية والهندسة' | 'ريادة الأعمال';
  yearsExperience: number;
  rating: number;
  sessionsCompleted: number;
  availability: 'متاح اليوم' | 'هذا الأسبوع';
  bio: string;
  credentials: string[];
  availableSlots: string[];
}

export interface BookedSession {
  id: string;
  counselorId: string;
  counselorName: string;
  counselorTitle: string;
  dateLabel: string;
  timeSlot: string;
  sessionType: 'جلسة مرئية عن بُعد' | 'استشارة حضورية' | 'مراجعة السيرة والمسار';
  topic: string;
  status: 'مؤكدة' | 'جارية الآن' | 'مكتملة' | 'ملغاة';
}

export interface DevelopmentStep {
  id: string;
  title: string;
  category: 'تقييم' | 'تأهيل' | 'إرشاد' | 'جاهزية سوق العمل';
  dueDate: string;
  completed: boolean;
}

export type PartnerOpportunityType =
  | 'توظيف مباشر'
  | 'تدريب منتهي بالتوظيف'
  | 'برنامج تمهير'
  | 'برنامج تدريبي'
  | 'مبادرة دعم وتمويل';

export interface PartnerOpportunity {
  id: string;
  title: string;
  organization: string;
  sector: string;
  type: PartnerOpportunityType;
  city: string;
  salaryRange: string;
  skills: string[];
  applicantsCount: number;
  status: 'نشط' | 'قيد المراجعة';
  postedDate: string;
}

export interface PartnerCandidate {
  id: string;
  initials: string;
  codeName: string;
  track: string;
  riasecCode: string;
  readinessScore: number;
  qualification: string;
  topSkills: string[];
  invited: boolean;
}

export interface PartnerRegistration {
  id: string;
  orgName: string;
  crNumber: string;
  sector: string;
  partnershipType: string;
  email: string;
  submittedAt: string;
}

export type BeneficiaryStageKey = 'student' | 'university' | 'job_seeker' | 'military_transition';

export interface BeneficiaryCase {
  id: string;
  name: string;
  stageKey: BeneficiaryStageKey;
  stageLabel: string;
  stageLabelEn: string;
  assessmentScale: string;
  hollandCode: string;
  readinessScore: number;
  targetTrack: string;
  lastActivity: string;
  summaryNote: string;
}

export type RecommendationPriority = 'عاجل' | 'قياسي' | 'تطويري';

export interface CounselorRecommendation {
  id: string;
  beneficiaryId: string;
  beneficiaryName: string;
  counselorName: string;
  targetTrack: string;
  note: string;
  priority: RecommendationPriority;
  createdAt: string;
  acknowledged: boolean;
  addedToIdp: boolean;
}

export interface ParentConsultationRequest {
  id: string;
  parentName: string;
  contactInfo: string;
  dependentId: string;
  dependentName: string;
  topic: string;
  preferredChannel: 'جلسة مرئية عن بُعد' | 'اتصال هاتفي' | 'مراسلة إلكترونية';
  preferredTime: string;
  notes: string;
  status: 'تم استلام الطلب' | 'تم تأكيد الموعد';
  submittedAt: string;
}

export type KnowledgeResourceTab = 'scholarships' | 'self_learning' | 'tvet' | 'video' | 'labor_stats';

export type KnowledgeHubFilter = 'all' | KnowledgeResourceTab;

export interface KnowledgeResourceItem {
  id: string;
  tab: KnowledgeResourceTab;
  title: string;
  provider: string;
  badge: string;
  levelOrFormat: string;
  durationOrDeadline: string;
  coverageOrCost: string;
  summary: string;
  highlights: string[];
  targetAudience: string;
  vocationalLevelCode?: string;
  eligibilitySummary?: string;
  keyStatLabel?: string;
  keyStatValue?: string;
  chartData?: { label: string; value: number }[];
  videoChapters?: { time: string; label: string }[];
}

export interface VocationalQualificationLevel {
  id: string;
  levelNumber: number;
  code: string;
  title: string;
  titleEn: string;
  duration: string;
  entryRequirement: string;
  careerOutcomes: string[];
  sampleCerts: string[];
}

export interface OrgTrainingPackage {
  id: string;
  title: string;
  category: 'تطوير الفرق التقنية' | 'توطين وتأهيل منتهي بالتوظيف' | 'القيادة والأمن الصناعي';
  deliveryMode: 'حضوري في مقر الجهة' | 'مدمج تفاعلي' | 'عن بُعد مباشر';
  durationWeeks: number;
  minCohortSize: number;
  fundingSupport: string;
  summary: string;
  deliverables: string[];
}

export interface OrgTrainingRequest {
  id: string;
  organizationName: string;
  contactName: string;
  contactEmail: string;
  packageId: string;
  packageTitle: string;
  traineesCount: number;
  preferredMode: 'حضوري في مقر الجهة' | 'مدمج تفاعلي' | 'عن بُعد مباشر';
  notes: string;
  status: 'قيد المراجعة الفنية' | 'تم تأكيد استلام الطلب';
  submittedAt: string;
}

export interface ParentDependentProfile {
  id: string;
  name: string;
  gradeOrStage: string;
  trackInterest: string;
  riasecCode: string;
  readinessScore: number;
  recommendedMajors: string[];
  nextMilestone: string;
}

export interface ParentGuideTopic {
  id: string;
  title: string;
  stageTag: string;
  summary: string;
  actionTips: string[];
}
