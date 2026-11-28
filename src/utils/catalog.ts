import {
  Career,
  DemandLevel,
  KnowledgeHubFilter,
  KnowledgeResourceItem,
  OrgTrainingRequest,
  QualificationLevel,
  RiasecScores,
  TrainingProgram,
} from '../types/platform';
import { getLocalizedCareer, getLocalizedProgram, getLocalizedResource } from '../data/enCatalog';
import { AppLanguage } from './preferences';
import { calculateCareerMatch } from './riasec';

export type CareerSortKey = 'match' | 'growth' | 'salary';

export interface CareerFilterOptions {
  searchQuery: string;
  sector: string;
  demand: 'الكل' | DemandLevel;
  qualification: 'الكل' | QualificationLevel;
  sortBy?: CareerSortKey;
}

export function filterCareerDirectory(
  careers: Career[],
  options: CareerFilterOptions,
  riasecScores: RiasecScores,
  language: AppLanguage = 'ar',
): Career[] {
  const q = options.searchQuery.trim().toLowerCase();

  const filtered = careers.filter((career) => {
    if (options.sector !== 'الكل' && career.sector !== options.sector) return false;
    if (options.demand !== 'الكل' && career.demandLevel !== options.demand) return false;
    if (options.qualification !== 'الكل' && career.qualification !== options.qualification) return false;
    if (q) {
      const loc = getLocalizedCareer(career, language);
      const hay = `${career.title} ${career.sector} ${career.summary} ${career.requiredSkills.join(' ')} ${career.certifications.join(' ')} ${loc.title} ${loc.sector} ${loc.summary} ${loc.requiredSkills.join(' ')} ${loc.certifications.join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const sortBy = options.sortBy ?? 'match';
  return [...filtered].sort((a, b) => {
    if (sortBy === 'growth') return b.growthRate - a.growthRate;
    if (sortBy === 'salary') return b.salaryMax - a.salaryMax;
    return calculateCareerMatch(b, riasecScores) - calculateCareerMatch(a, riasecScores);
  });
}

export function filterKnowledgeHub(
  items: KnowledgeResourceItem[],
  activeCategory: KnowledgeHubFilter,
  query: string,
  vocationalLevelCode = 'الكل',
  language: AppLanguage = 'ar',
): KnowledgeResourceItem[] {
  const q = query.trim().toLowerCase();
  return items.filter((item) => {
    if (activeCategory !== 'all' && item.tab !== activeCategory) return false;
    if (
      activeCategory === 'tvet' &&
      vocationalLevelCode !== 'الكل' &&
      item.vocationalLevelCode !== vocationalLevelCode
    ) {
      return false;
    }
    if (!q) return true;
    const loc = getLocalizedResource(item, language);
    const hay = `${item.title} ${item.provider} ${item.badge} ${item.summary} ${item.targetAudience} ${item.eligibilitySummary ?? ''} ${item.highlights.join(' ')} ${loc.title} ${loc.provider} ${loc.badge} ${loc.summary} ${loc.targetAudience} ${loc.eligibilitySummary ?? ''} ${loc.highlights.join(' ')}`.toLowerCase();
    return hay.includes(q);
  });
}

export function filterTrainingCatalog(
  programs: TrainingProgram[],
  category: string,
  studyMode: string,
  query: string,
  language: AppLanguage = 'ar',
): TrainingProgram[] {
  const q = query.trim().toLowerCase();
  return programs.filter((prog) => {
    if (category !== 'الكل' && prog.category !== category) return false;
    if (studyMode !== 'الكل' && prog.studyMode !== studyMode) return false;
    if (q) {
      const loc = getLocalizedProgram(prog, language);
      const hay = `${prog.title} ${prog.provider} ${prog.category} ${prog.outcomes.join(' ')} ${loc.title} ${loc.provider} ${loc.category} ${loc.outcomes.join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export interface CreateOrgRequestInput {
  organizationName: string;
  contactName: string;
  contactEmail: string;
  packageId: string;
  packageTitle: string;
  traineesCount: number;
  preferredMode: OrgTrainingRequest['preferredMode'];
  notes: string;
}

export function createOrgTrainingRequest(
  input: CreateOrgRequestInput,
  language: AppLanguage = 'ar',
): { ok: true; request: OrgTrainingRequest } | { ok: false; error: string } {
  const org = input.organizationName.trim();
  const contact = input.contactName.trim();
  const email = input.contactEmail.trim();
  const count = Number(input.traineesCount);

  if (org.length < 3) {
    return {
      ok: false,
      error:
        language === 'en'
          ? 'Please enter a valid organization or company name (at least 3 characters).'
          : 'يرجى إدخال اسم الجهة أو الشركة بشكل صحيح (3 أحرف على الأقل).',
    };
  }
  if (contact.length < 2) {
    return {
      ok: false,
      error:
        language === 'en'
          ? 'Please enter the training coordinator name.'
          : 'يرجى إدخال اسم منسق التدريب بالجهة.',
    };
  }
  if (!email.includes('@') || !email.includes('.')) {
    return {
      ok: false,
      error:
        language === 'en'
          ? 'Please enter a valid corporate email address.'
          : 'يرجى إدخال بريد إلكتروني مؤسسي صحيح.',
    };
  }
  if (!Number.isFinite(count) || count < 5) {
    return {
      ok: false,
      error:
        language === 'en'
          ? 'Minimum cohort size for corporate training requests is 5 trainees.'
          : 'الحد الأدنى لطلبات التدريب المؤسسي هو 5 متدربين.',
    };
  }

  return {
    ok: true,
    request: {
      id: `org-req-${Date.now()}`,
      organizationName: org,
      contactName: contact,
      contactEmail: email,
      packageId: input.packageId,
      packageTitle: input.packageTitle,
      traineesCount: Math.round(count),
      preferredMode: input.preferredMode,
      notes:
        input.notes.trim() ||
        (language === 'en'
          ? 'Align curriculum modules with internal competency framework.'
          : 'مواءمة الحقائب التدريبية مع مصفوفة جدارات الجهة.'),
      status: 'تم تأكيد استلام الطلب',
      submittedAt: 'اليوم · 27 نوفمبر 2026',
    },
  };
}
