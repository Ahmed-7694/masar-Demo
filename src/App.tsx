import { useMemo, useState } from 'react';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { PreferencesProvider, usePreferences } from './context/PreferencesContext';
import { AssessmentsView } from './components/views/AssessmentsView';
import { CareersView } from './components/views/CareersView';
import { CounselorsView } from './components/views/CounselorsView';
import { DashboardView } from './components/views/DashboardView';
import { LandingView } from './components/views/LandingView';
import { ParentsView } from './components/views/ParentsView';
import { PartnersView } from './components/views/PartnersView';
import { ResourcesView } from './components/views/ResourcesView';
import { TrainingView } from './components/views/TrainingView';
import {
  INITIAL_BENEFICIARY_CASES,
  INITIAL_CANDIDATES,
  INITIAL_COUNSELOR_RECOMMENDATIONS,
  INITIAL_IDP_STEPS,
  INITIAL_OPPORTUNITIES,
  INITIAL_ORG_TRAINING_REQUESTS,
  INITIAL_PARENT_CONSULTATIONS,
  INITIAL_SESSIONS,
  RIASEC_QUESTIONS,
} from './data/mockData';
import {
  AppView,
  AudienceSegment,
  BeneficiaryCase,
  BookedSession,
  CounselorRecommendation,
  DevelopmentStep,
  KnowledgeResourceTab,
  OrgTrainingRequest,
  ParentConsultationRequest,
  PartnerCandidate,
  PartnerOpportunity,
  PartnerRegistration,
} from './types/platform';
import { computeRiasecScores, getHollandCode } from './utils/riasec';
import { SavedAssessmentRecord, ScaleId } from './utils/assessments';
import { updateSessionStatusInList } from './utils/portals';

const INITIAL_ANSWERS: Record<string, number> = {
  'rq-1': 4,
  'rq-3': 5,
  'rq-4': 5,
  'rq-9': 4,
  'rq-11': 4,
  'rq-12': 4,
};

function AppContent() {
  const { language, direction } = usePreferences();
  const [currentView, setCurrentView] = useState<AppView>('landing');
  const [audience, setAudience] = useState<AudienceSegment>('professional');
  const [selectedCareerForDetail, setSelectedCareerForDetail] = useState<string | null>(null);

  // RIASEC & Multi-Scale Assessment State
  const [activeScaleId, setActiveScaleId] = useState<ScaleId>('riasec');
  const [riasecAnswers, setRiasecAnswers] = useState<Record<string, number>>(INITIAL_ANSWERS);
  const [extraScaleAnswers, setExtraScaleAnswers] = useState<
    Record<Exclude<ScaleId, 'riasec'>, Record<string, number>>
  >({
    work_values: {},
    academic_readiness: {},
    military_transition: {},
    tvet_applied: {},
  });
  const [assessmentSaved, setAssessmentSaved] = useState(false);
  const [savedAssessmentRecord, setSavedAssessmentRecord] =
    useState<SavedAssessmentRecord | null>(null);
  const [counselorSharedResults, setCounselorSharedResults] = useState<SavedAssessmentRecord[]>([]);

  const riasecScores = useMemo(
    () => computeRiasecScores(riasecAnswers, RIASEC_QUESTIONS),
    [riasecAnswers],
  );
  const { code: hollandCode } = useMemo(() => getHollandCode(riasecScores), [riasecScores]);

  // Saved Careers, Resources & Enrolled Programs
  const [savedCareerIds, setSavedCareerIds] = useState<string[]>([
    'career-ai-eng',
    'career-supply-chain',
  ]);
  const [enrolledProgramIds, setEnrolledProgramIds] = useState<string[]>(['prog-ai-bootcamp']);
  const [activeResourceTab, setActiveResourceTab] = useState<KnowledgeResourceTab>('scholarships');
  const [savedResourceIds, setSavedResourceIds] = useState<string[]>(['res-sch-1', 'res-self-1']);

  // Beneficiary IDP Steps
  const [idpSteps, setIdpSteps] = useState<DevelopmentStep[]>(INITIAL_IDP_STEPS);

  // Counseling Sessions
  const [sessions, setSessions] = useState<BookedSession[]>(INITIAL_SESSIONS);

  // Partners B2B State
  const [opportunities, setOpportunities] = useState<PartnerOpportunity[]>(INITIAL_OPPORTUNITIES);
  const [candidates, setCandidates] = useState<PartnerCandidate[]>(INITIAL_CANDIDATES);
  const [partnerRegistrations, setPartnerRegistrations] = useState<PartnerRegistration[]>([
    {
      id: 'preg-1',
      orgName: 'شركة المدار اللوجستية الوطنية',
      crNumber: '1010482910',
      sector: 'النقل والخدمات اللوجستية',
      partnershipType: 'توظيف الكفاءات العسكرية المتحولة',
      email: 'talent@madar-logistics.sa',
      submittedAt: '20 نوفمبر 2026',
    },
  ]);

  // 4-Role Portals Shared State: Counselor Recommendations & Parent Consultations
  const [counselorRecommendations, setCounselorRecommendations] = useState<
    CounselorRecommendation[]
  >(INITIAL_COUNSELOR_RECOMMENDATIONS);
  const [parentConsultations, setParentConsultations] = useState<ParentConsultationRequest[]>(
    INITIAL_PARENT_CONSULTATIONS,
  );
  const [orgTrainingRequests, setOrgTrainingRequests] = useState<OrgTrainingRequest[]>(
    INITIAL_ORG_TRAINING_REQUESTS,
  );

  const beneficiaryCases: BeneficiaryCase[] = useMemo(() => {
    const activeScore = savedAssessmentRecord?.alignmentScore ?? 82;
    const activeScale =
      savedAssessmentRecord?.scaleTitle ??
      (language === 'en'
        ? 'Validated Holland Scale (RIASEC)'
        : 'مقياس هولاند المعتمد (RIASEC)');
    const activeCode = savedAssessmentRecord?.scoreCode ?? hollandCode;

    return INITIAL_BENEFICIARY_CASES.map((item) => {
      if (
        (audience === 'high_school' && item.id === 'ben-1') ||
        (audience === 'military' && item.id === 'ben-2') ||
        (audience === 'university' && item.id === 'ben-3') ||
        (audience === 'professional' && item.id === 'ben-4')
      ) {
        return {
          ...item,
          assessmentScale: activeScale,
          hollandCode: activeCode,
          readinessScore: activeScore,
          lastActivity: savedAssessmentRecord?.savedAtLabel ?? item.lastActivity,
        };
      }
      return item;
    });
  }, [audience, hollandCode, savedAssessmentRecord, language]);

  const handleSelectCareerFromLanding = (careerId: string) => {
    setSelectedCareerForDetail(careerId);
    setCurrentView('careers');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleSaveCareer = (careerId: string) => {
    setSavedCareerIds((prev) =>
      prev.includes(careerId) ? prev.filter((id) => id !== careerId) : [...prev, careerId],
    );
  };

  const handleEnrollProgram = (programId: string) => {
    setEnrolledProgramIds((prev) => (prev.includes(programId) ? prev : [...prev, programId]));
    setIdpSteps((prev) =>
      prev.map((step) => (step.id === 'idp-3' ? { ...step, completed: true } : step)),
    );
  };

  const handleToggleSaveResource = (resourceId: string) => {
    setSavedResourceIds((prev) =>
      prev.includes(resourceId) ? prev.filter((id) => id !== resourceId) : [...prev, resourceId],
    );
  };

  const handleOpenResourceTab = (tab: KnowledgeResourceTab) => {
    setActiveResourceTab(tab);
    setCurrentView('resources');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleIdpStep = (stepId: string) => {
    setIdpSteps((prev) =>
      prev.map((s) => (s.id === stepId ? { ...s, completed: !s.completed } : s)),
    );
  };

  const handleAddIdpStep = (title: string, category: DevelopmentStep['category']) => {
    setIdpSteps((prev) => [
      ...prev,
      {
        id: `idp-${Date.now()}`,
        title,
        category,
        dueDate: language === 'en' ? 'Dec 30, 2026' : '30 ديسمبر 2026',
        completed: false,
      },
    ]);
  };

  const handleDeleteIdpStep = (stepId: string) => {
    setIdpSteps((prev) => prev.filter((s) => s.id !== stepId));
  };

  const handleBookSession = (sessionData: Omit<BookedSession, 'id' | 'status'>) => {
    setSessions((prev) => [
      {
        ...sessionData,
        id: `ses-${Date.now()}`,
        status: 'مؤكدة',
      },
      ...prev,
    ]);
    setIdpSteps((prev) =>
      prev.map((step) => (step.id === 'idp-4' ? { ...step, completed: true } : step)),
    );
  };

  const handleCancelSession = (sessionId: string) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === sessionId ? { ...s, status: 'ملغاة' } : s)),
    );
  };

  const handleAddOpportunity = (
    opp: Omit<PartnerOpportunity, 'id' | 'applicantsCount' | 'status' | 'postedDate'>,
  ) => {
    setOpportunities((prev) => [
      {
        ...opp,
        id: `opp-${Date.now()}`,
        applicantsCount: 0,
        status: 'نشط',
        postedDate: 'اليوم · 27 نوفمبر 2026',
      },
      ...prev,
    ]);
  };

  const handleInviteCandidate = (candidateId: string) => {
    setCandidates((prev) =>
      prev.map((c) => (c.id === candidateId ? { ...c, invited: true } : c)),
    );
  };

  const handleRegisterPartner = (reg: Omit<PartnerRegistration, 'id' | 'submittedAt'>) => {
    setPartnerRegistrations((prev) => [
      {
        ...reg,
        id: `preg-${Date.now()}`,
        submittedAt: 'اليوم · 27 نوفمبر 2026',
      },
      ...prev,
    ]);
  };

  const handleUpdateSessionStatus = (sessionId: string, nextStatus: BookedSession['status']) => {
    setSessions((prev) => updateSessionStatusInList(prev, sessionId, nextStatus));
  };

  const handleSendCounselorRecommendation = (rec: CounselorRecommendation) => {
    setCounselorRecommendations((prev) => [rec, ...prev]);
    if (rec.addedToIdp) {
      setIdpSteps((prev) => [
        {
          id: `idp-rec-${Date.now()}`,
          title:
            language === 'en'
              ? `Advisor Note (${rec.targetTrack}): ${rec.note}`
              : `توصية المرشد (${rec.targetTrack}): ${rec.note}`,
          category: 'إرشاد',
          dueDate: language === 'en' ? 'Dec 25, 2026' : '25 ديسمبر 2026',
          completed: false,
        },
        ...prev,
      ]);
    }
  };

  const handleAcknowledgeRecommendation = (recId: string) => {
    setCounselorRecommendations((prev) =>
      prev.map((r) => (r.id === recId ? { ...r, acknowledged: true } : r)),
    );
  };

  const handleAddRecommendationToIdp = (rec: CounselorRecommendation) => {
    if (!rec.addedToIdp) {
      setIdpSteps((prev) => [
        {
          id: `idp-rec-${Date.now()}`,
          title:
            language === 'en'
              ? `Advisor Note (${rec.targetTrack}): ${rec.note}`
              : `توصية المرشد (${rec.targetTrack}): ${rec.note}`,
          category: 'إرشاد',
          dueDate: language === 'en' ? 'Dec 25, 2026' : '25 ديسمبر 2026',
          completed: false,
        },
        ...prev,
      ]);
      setCounselorRecommendations((prev) =>
        prev.map((r) => (r.id === rec.id ? { ...r, addedToIdp: true } : r)),
      );
    }
  };

  const handleSubmitParentConsultation = (req: ParentConsultationRequest) => {
    setParentConsultations((prev) => [req, ...prev]);
  };

  const handleOpenFaq = () => {
    setCurrentView('landing');
    window.setTimeout(() => {
      document.getElementById('faq-section')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  return (
    <div
      dir={direction}
      className="min-h-screen flex flex-col bg-[#f4f7fa] dark:bg-[#071321] text-[#181c1e] dark:text-[#f1f5f9] transition-colors duration-200"
    >
      <Navbar currentView={currentView} onNavigate={setCurrentView} />

      <main className="flex-1">
        <div key={currentView} className="animate-view-enter">
        {currentView === 'landing' && (
          <LandingView
            audience={audience}
            onAudienceChange={setAudience}
            onNavigate={setCurrentView}
            onSelectCareerFromLanding={handleSelectCareerFromLanding}
            riasecScores={riasecScores}
            hollandCode={hollandCode}
          />
        )}

        {currentView === 'careers' && (
          <CareersView
            riasecScores={riasecScores}
            savedCareerIds={savedCareerIds}
            onToggleSaveCareer={handleToggleSaveCareer}
            initialSelectedCareerId={selectedCareerForDetail}
            onClearInitialCareer={() => setSelectedCareerForDetail(null)}
            onOpenResourceTab={handleOpenResourceTab}
            onNavigate={setCurrentView}
          />
        )}

        {currentView === 'assessments' && (
          <AssessmentsView
            activeScaleId={activeScaleId}
            onActiveScaleChange={setActiveScaleId}
            answers={riasecAnswers}
            extraScaleAnswers={extraScaleAnswers}
            onUpdateAnswer={(qId, val) => {
              setAssessmentSaved(false);
              setRiasecAnswers((prev) => ({ ...prev, [qId]: val }));
            }}
            onUpdateExtraScaleAnswer={(scaleId, qId, val) => {
              setAssessmentSaved(false);
              setExtraScaleAnswers((prev) => ({
                ...prev,
                [scaleId]: { ...prev[scaleId], [qId]: val },
              }));
            }}
            onApplyExtraScalePreset={(scaleId, preset) => {
              setAssessmentSaved(false);
              setExtraScaleAnswers((prev) => ({
                ...prev,
                [scaleId]: preset,
              }));
            }}
            onResetExtraScale={(scaleId) => {
              setAssessmentSaved(false);
              setExtraScaleAnswers((prev) => ({
                ...prev,
                [scaleId]: {},
              }));
            }}
            onApplyPreset={(preset) => {
              setAssessmentSaved(false);
              setRiasecAnswers(preset);
            }}
            onResetAnswers={() => {
              setAssessmentSaved(false);
              setRiasecAnswers({});
            }}
            onSaveReportToDashboard={(_code, record) => {
              setAssessmentSaved(true);
              if (record) {
                setSavedAssessmentRecord(record);
              }
              setIdpSteps((prev) =>
                prev.map((step) => (step.id === 'idp-1' ? { ...step, completed: true } : step)),
              );
            }}
            onSendResultToCounselor={(record) => {
              setCounselorSharedResults((prev) => {
                const filtered = prev.filter((item) => item.scaleId !== record.scaleId);
                return [record, ...filtered];
              });
              setSavedAssessmentRecord(record);
              setAssessmentSaved(true);
              setIdpSteps((prev) =>
                prev.map((step) => (step.id === 'idp-1' ? { ...step, completed: true } : step)),
              );
            }}
            reportSaved={assessmentSaved}
            sentScaleIds={counselorSharedResults.map((r) => r.scaleId)}
            onNavigate={setCurrentView}
          />
        )}

        {currentView === 'training' && (
          <TrainingView
            enrolledProgramIds={enrolledProgramIds}
            onEnrollProgram={handleEnrollProgram}
            orgRequests={orgTrainingRequests}
            onSubmitOrgRequest={(req) => setOrgTrainingRequests((prev) => [req, ...prev])}
            onOpenResourceTab={handleOpenResourceTab}
            onNavigate={setCurrentView}
          />
        )}

        {currentView === 'resources' && (
          <ResourcesView
            activeTab={activeResourceTab}
            onTabChange={setActiveResourceTab}
            savedResourceIds={savedResourceIds}
            onToggleSaveResource={handleToggleSaveResource}
            onAddIdpStep={handleAddIdpStep}
            onNavigate={setCurrentView}
          />
        )}

        {currentView === 'parents' && (
          <ParentsView
            hollandCode={hollandCode}
            riasecScores={riasecScores}
            consultations={parentConsultations}
            onSubmitConsultation={handleSubmitParentConsultation}
            onAddIdpStep={handleAddIdpStep}
            onOpenResourceTab={handleOpenResourceTab}
            onNavigate={setCurrentView}
          />
        )}

        {currentView === 'dashboard' && (
          <DashboardView
            audience={audience}
            onAudienceChange={setAudience}
            hollandCode={hollandCode}
            riasecScores={riasecScores}
            assessmentCompleted={
              assessmentSaved || Object.keys(riasecAnswers).length >= RIASEC_QUESTIONS.length / 2
            }
            savedAssessment={savedAssessmentRecord}
            sharedAssessments={counselorSharedResults}
            counselorRecommendations={counselorRecommendations}
            onAcknowledgeRecommendation={handleAcknowledgeRecommendation}
            onAddRecommendationToIdp={handleAddRecommendationToIdp}
            idpSteps={idpSteps}
            onToggleIdpStep={handleToggleIdpStep}
            onAddIdpStep={handleAddIdpStep}
            onDeleteIdpStep={handleDeleteIdpStep}
            enrolledProgramIds={enrolledProgramIds}
            partnerOpportunities={opportunities}
            sessions={sessions}
            onCancelSession={handleCancelSession}
            savedCareerIds={savedCareerIds}
            onNavigate={setCurrentView}
          />
        )}

        {currentView === 'counselors' && (
          <CounselorsView
            sessions={sessions}
            sharedAssessments={counselorSharedResults}
            beneficiaryCases={beneficiaryCases}
            recommendations={counselorRecommendations}
            onSendRecommendation={handleSendCounselorRecommendation}
            onUpdateSessionStatus={handleUpdateSessionStatus}
            onBookSession={handleBookSession}
            onNavigate={setCurrentView}
          />
        )}

        {currentView === 'partners' && (
          <PartnersView
            opportunities={opportunities}
            onAddOpportunity={handleAddOpportunity}
            candidates={candidates}
            onInviteCandidate={handleInviteCandidate}
            registrations={partnerRegistrations}
            onRegisterPartner={handleRegisterPartner}
            onNavigate={setCurrentView}
          />
        )}
        </div>
      </main>

      <Footer onNavigate={setCurrentView} onOpenFaq={handleOpenFaq} />
    </div>
  );
}

export default function App() {
  return (
    <PreferencesProvider>
      <AppContent />
    </PreferencesProvider>
  );
}
