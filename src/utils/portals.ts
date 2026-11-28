import {
  BeneficiaryCase,
  BeneficiaryStageKey,
  BookedSession,
  CounselorRecommendation,
  ParentConsultationRequest,
  PartnerCandidate,
  PartnerOpportunity,
  PartnerOpportunityType,
  PartnerRegistration,
  RecommendationPriority,
} from '../types/platform';

import { getLocalizedBeneficiaryCase } from '../data/enCatalog';
import { AppLanguage } from './preferences';

export type ValidationResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: string };

export function filterBeneficiaryCases(
  cases: BeneficiaryCase[],
  stageFilter: 'all' | BeneficiaryStageKey,
  query: string,
  language: AppLanguage = 'ar',
): BeneficiaryCase[] {
  const normalizedQuery = query.trim().toLowerCase();
  return cases.filter((item) => {
    if (stageFilter !== 'all' && item.stageKey !== stageFilter) return false;
    if (!normalizedQuery) return true;
    const loc = getLocalizedBeneficiaryCase(item, language);
    const haystack = [
      item.name,
      item.stageLabel,
      item.stageLabelEn,
      item.targetTrack,
      item.hollandCode,
      item.assessmentScale,
      item.summaryNote,
      loc.name,
      loc.stageLabel,
      loc.targetTrack,
      loc.assessmentScale,
      loc.summaryNote,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });
}

export function createCounselorRecommendation(
  input: {
    beneficiaryId: string;
    beneficiaryName: string;
    counselorName: string;
    targetTrack: string;
    note: string;
    priority: RecommendationPriority;
    addedToIdp: boolean;
    createdAt?: string;
  },
  language: AppLanguage = 'ar',
): ValidationResult<CounselorRecommendation> {
  const note = input.note.trim();
  const targetTrack = input.targetTrack.trim();
  if (!input.beneficiaryId || !input.beneficiaryName.trim()) {
    return {
      ok: false,
      error: language === 'en' ? 'Please select a target beneficiary.' : 'يرجى اختيار المستفيد المستهدف.',
    };
  }
  if (!targetTrack) {
    return {
      ok: false,
      error:
        language === 'en'
          ? 'Please specify the recommended pathway or program.'
          : 'يرجى تحديد المسار أو البرنامج الموصى به.',
    };
  }
  if (note.length < 5) {
    return {
      ok: false,
      error:
        language === 'en'
          ? 'Please enter a clear recommendation note (at least 5 characters).'
          : 'يرجى كتابة نص توصية واضح (5 أحرف على الأقل).',
    };
  }

  return {
    ok: true,
    value: {
      id: `rec-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      beneficiaryId: input.beneficiaryId,
      beneficiaryName: input.beneficiaryName.trim(),
      counselorName:
        input.counselorName.trim() ||
        (language === 'en' ? 'Certified Career Counselor' : 'المرشد المهني المعتمد'),
      targetTrack,
      note,
      priority: input.priority,
      createdAt:
        input.createdAt ?? (language === 'en' ? 'Just Now · Nov 27, 2026' : 'الآن · 27 نوفمبر 2026'),
      acknowledged: false,
      addedToIdp: input.addedToIdp,
    },
  };
}

export function updateSessionStatusInList(
  sessions: BookedSession[],
  sessionId: string,
  nextStatus: BookedSession['status'],
): BookedSession[] {
  return sessions.map((ses) =>
    ses.id === sessionId ? { ...ses, status: nextStatus } : ses,
  );
}

export function createParentConsultationRequest(
  input: {
    parentName: string;
    contactInfo: string;
    dependentId: string;
    dependentName: string;
    topic: string;
    preferredChannel: ParentConsultationRequest['preferredChannel'];
    preferredTime: string;
    notes: string;
    submittedAt?: string;
  },
  language: AppLanguage = 'ar',
): ValidationResult<ParentConsultationRequest> {
  const parentName = input.parentName.trim();
  const contactInfo = input.contactInfo.trim();
  const notes = input.notes.trim();

  if (parentName.length < 2) {
    return {
      ok: false,
      error: language === 'en' ? 'Please enter the parent or guardian name.' : 'يرجى إدخال اسم ولي الأمر.',
    };
  }
  if (contactInfo.length < 5) {
    return {
      ok: false,
      error:
        language === 'en'
          ? 'Please provide a valid mobile number or email address.'
          : 'يرجى إدخال رقم الجوال أو البريد الإلكتروني للتواصل.',
    };
  }
  if (!input.topic.trim()) {
    return {
      ok: false,
      error: language === 'en' ? 'Please select a consultation topic.' : 'يرجى تحديد موضوع الاستشارة.',
    };
  }

  return {
    ok: true,
    value: {
      id: `pcon-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      parentName,
      contactInfo,
      dependentId: input.dependentId,
      dependentName: input.dependentName,
      topic: input.topic.trim(),
      preferredChannel: input.preferredChannel,
      preferredTime:
        input.preferredTime.trim() ||
        (language === 'en' ? 'Evening Window (4:00 PM - 8:00 PM)' : 'الفترة المسائية (4:00 م - 8:00 م)'),
      notes:
        notes ||
        (language === 'en'
          ? 'Requesting family career advisory consultation.'
          : 'طلب تنسيق استشارة أسرية حول التوجيه الأكاديمي والمهني.'),
      status: 'تم تأكيد الموعد',
      submittedAt:
        input.submittedAt ?? (language === 'en' ? 'Today · Nov 27, 2026' : 'اليوم · 27 نوفمبر 2026'),
    },
  };
}

export function createPartnerOpportunityRecord(
  input: {
    title: string;
    organization: string;
    sector: string;
    type: PartnerOpportunityType;
    city: string;
    salaryRange: string;
    skillsRaw: string;
    postedDate?: string;
  },
  language: AppLanguage = 'ar',
): ValidationResult<PartnerOpportunity> {
  const title = input.title.trim();
  const organization = input.organization.trim();
  if (title.length < 3) {
    return {
      ok: false,
      error:
        language === 'en'
          ? 'Please enter a title for the opportunity, training, or grant.'
          : 'يرجى إدخال عنوان الفرصة أو البرنامج أو المبادرة.',
    };
  }
  if (organization.length < 2) {
    return {
      ok: false,
      error:
        language === 'en'
          ? 'Please enter the organization or employer name.'
          : 'يرجى إدخال اسم الجهة أو الشركة.',
    };
  }

  const skills = input.skillsRaw
    .split(/[،,]/)
    .map((s) => s.trim())
    .filter(Boolean);

  return {
    ok: true,
    value: {
      id: `opp-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      title,
      organization,
      sector: input.sector.trim() || 'التقنية والذكاء الاصطناعي',
      type: input.type,
      city: input.city.trim() || 'الرياض',
      salaryRange: input.salaryRange.trim() || 'يُحدد وفق الأهلية',
      skills: skills.length > 0 ? skills : ['مهارات تخصصية معتمدة'],
      applicantsCount: 0,
      status: 'نشط',
      postedDate:
        input.postedDate ?? (language === 'en' ? 'Today · Nov 27, 2026' : 'اليوم · 27 نوفمبر 2026'),
    },
  };
}

export function filterPartnerOpportunities(
  opportunities: PartnerOpportunity[],
  category: 'all' | 'jobs' | 'training' | 'funding',
): PartnerOpportunity[] {
  if (category === 'all') return opportunities;
  if (category === 'jobs') {
    return opportunities.filter((o) => o.type === 'توظيف مباشر');
  }
  if (category === 'funding') {
    return opportunities.filter((o) => o.type === 'مبادرة دعم وتمويل');
  }
  return opportunities.filter(
    (o) =>
      o.type === 'برنامج تدريبي' ||
      o.type === 'تدريب منتهي بالتوظيف' ||
      o.type === 'برنامج تمهير',
  );
}

export function computePartnerMetrics(
  opportunities: PartnerOpportunity[],
  candidates: PartnerCandidate[],
  registrations: PartnerRegistration[],
): {
  totalOpportunities: number;
  jobsCount: number;
  trainingCount: number;
  fundingCount: number;
  readyCandidatesCount: number;
  invitedCandidatesCount: number;
  partnerOrgsCount: number;
} {
  const jobsCount = opportunities.filter((o) => o.type === 'توظيف مباشر').length;
  const fundingCount = opportunities.filter((o) => o.type === 'مبادرة دعم وتمويل').length;
  const trainingCount = opportunities.length - jobsCount - fundingCount;
  return {
    totalOpportunities: opportunities.length,
    jobsCount,
    trainingCount,
    fundingCount,
    readyCandidatesCount: candidates.length,
    invitedCandidatesCount: candidates.filter((c) => c.invited).length,
    partnerOrgsCount: 18 + registrations.length,
  };
}
