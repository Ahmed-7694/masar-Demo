import { AppView } from '../types/platform';
import { AppLanguage } from './preferences';

export type FaqCategory = 'all' | 'methodology' | 'portals' | 'training_support';

export interface FaqItem {
  id: string;
  number: string;
  category: Exclude<FaqCategory, 'all'>;
  ar: {
    question: string;
    answer: string;
    categoryLabel: string;
    actionLabel: string;
  };
  en: {
    question: string;
    answer: string;
    categoryLabel: string;
    actionLabel: string;
  };
  actionView: AppView;
}

export const FAQ_CATEGORIES: {
  id: FaqCategory;
  ar: string;
  en: string;
}[] = [
  { id: 'all', ar: 'جميع الأسئلة', en: 'All Questions' },
  { id: 'methodology', ar: 'المنهجية والمقاييس', en: 'Methodology & Assessments' },
  { id: 'portals', ar: 'البوابات والأدوار', en: 'Role Portals' },
  { id: 'training_support', ar: 'التدريب والدعم', en: 'Training & Support' },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-methodology',
    number: '01',
    category: 'methodology',
    actionView: 'assessments',
    ar: {
      categoryLabel: 'منهجية التوجيه والإرشاد',
      question: 'كيف تعمل منهجية التوجيه المهني في منصة مسار المهني؟',
      answer:
        'تعتمد المنصة منهجية علمية من 4 مراحل مترابطة: تبدأ بالقياس النفسي والمهني (مقياس هولاند RIASEC والقيم والجاهزية)، ثم تحليل فجوة المهارات ومواءمتها مع بيانات العرض والطلب في سوق العمل، تليها جلسة التوجيه الفردي مع مرشد معتمد، وأخيراً بناء خطة تطوير فردية (IDP) مرتبطة ببرامج التدريب والفرص الوظيفية.',
      actionLabel: 'استكشاف المقاييس المهنية',
    },
    en: {
      categoryLabel: 'Guidance Methodology',
      question: 'How does the career guidance methodology work on Masar?',
      answer:
        'Masar follows a structured 4-stage progression: scientific assessment via Holland RIASEC and readiness scales, alignment against live labor-market demand and salary benchmarks, 1-on-1 guidance from a certified advisor, and an actionable Individual Development Plan (IDP) linked directly to training and employer tracks.',
      actionLabel: 'Explore Assessments',
    },
  },
  {
    id: 'faq-assessments',
    number: '02',
    category: 'methodology',
    actionView: 'assessments',
    ar: {
      categoryLabel: 'المقاييس والاختبارات',
      question: 'ما المقاييس المتاحة حالياً وهل تصلح للمنتقلين من المسار العسكري أو طلاب التدريب التقني؟',
      answer:
        'يتضمن المحاكي 5 مقاييس متخصصة: مقياس هولاند للميول المهنية (RIASEC)، مقياس القيم والاعتبارات الوظيفية، مقياس الجاهزية الأكاديمية لطلاب الثانوي والجامعة، مقياس معادلة الكفاءات للانتقال من الحياة العسكرية إلى المدنية، ومقياس الاستعداد المهني لمسارات التدريب التقني والتطبيقي (TVET). ويمكن إرسال النتيجة مباشرة إلى المرشد المهني.',
      actionLabel: 'بدء التقييم التفاعلي',
    },
    en: {
      categoryLabel: 'Psychometric Scales',
      question: 'Which assessments are available, and do they cover military transition and TVET learners?',
      answer:
        'The simulator offers five dedicated scales: Holland RIASEC Interests, Work Values & Motivators, Academic Readiness, Military-to-Civilian Equivalency, and Applied TVET Readiness. Results generate instant career matches and can be sent directly to your counselor.',
      actionLabel: 'Launch Simulator',
    },
  },
  {
    id: 'faq-beneficiary-counselor',
    number: '03',
    category: 'portals',
    actionView: 'dashboard',
    ar: {
      categoryLabel: 'بوابة المستفيد والمرشد',
      question: 'كيف تتكامل بوابة المستفيد مع بوابة المرشد المهني؟',
      answer:
        'تظهر نتائج المقاييس التي يجريها المستفيد تلقائياً في لوحته الشخصية وفي قائمة المرشد المهني. يستطيع المرشد مراجعة ملف المستفيد، تحديث حالة جلسات الإرشاد، وإرسال توصيات مهنية وتطويرية تظهر فـوراً في بوابة المستفيد مع إمكانية اعتمادها وإضافتها إلى خطة التطوير الفردية (IDP).',
      actionLabel: 'فتح لوحة المستفيد',
    },
    en: {
      categoryLabel: 'Beneficiary & Counselor Sync',
      question: 'How do the Beneficiary Hub and Career Counselor Portal work together?',
      answer:
        'Completed assessment records sync automatically to both the Beneficiary Hub and Counselor queue. Counselors review beneficiary profiles, manage consultation statuses, and send targeted recommendations that appear live in the Beneficiary Hub for one-click addition to the IDP.',
      actionLabel: 'Open Beneficiary Hub',
    },
  },
  {
    id: 'faq-parents-portal',
    number: '04',
    category: 'portals',
    actionView: 'parents',
    ar: {
      categoryLabel: 'بوابة أولياء الأمور',
      question: 'ما الصلاحيات والأدوات المتاحة لولي الأمر لدعم أبنائه دون تدخل مباشر؟',
      answer:
        'توفر بوابة أولياء الأمور ملخصاً مسموحاً ومبسطاً لمؤشر تقدم الأبناء ونتائج ميولهم المهنية، إلى جانب بطاقات إرشادية عملية حول الحوار الأسري البناء واستكشاف المنح والمسارات التقنية والجامعية، مع نموذج مباشر لطلب استشارة أسرية مع مستشار مختص.',
      actionLabel: 'الدخول لبوابة أولياء الأمور',
    },
    en: {
      categoryLabel: 'Parents Portal',
      question: 'How can parents support their children’s academic and career choices safely?',
      answer:
        'The Parents Portal provides an authorized progress overview of student inclination profiles, practical family guidance cards on constructive decision-making and TVET/scholarship options, and an interactive specialist consultation booking form.',
      actionLabel: 'Open Parents Portal',
    },
  },
  {
    id: 'faq-partners-portal',
    number: '05',
    category: 'portals',
    actionView: 'partners',
    ar: {
      categoryLabel: 'بوابة الشركاء وأرباب العمل',
      question: 'كيف تستفيد الشركات والجهات التدريبية والتمويلية من بوابة الشركاء؟',
      answer:
        'تتيح بوابة الشركاء نشر الوظائف وبرامج التدريب المنتهي بالتوظيف ومبادرات الدعم والتمويل لتضاف مباشرة إلى قائمة الفرص المشتركة، مع استعراض مؤشرات الأداء الفورية ومطابقة المرشحين الأعلى توافقاً وفق رمز هولاند ومؤشر الجاهزية.',
      actionLabel: 'فتح بوابة الشركاء',
    },
    en: {
      categoryLabel: 'Employers & Partners',
      question: 'How do employers, training institutes, and funding entities use the Partners Portal?',
      answer:
        'Partners can publish live job openings, hire-train-deploy cohorts, and funding initiatives that sync directly to the shared opportunities pipeline, alongside real-time breakdown metrics and RIASEC-matched candidate discovery.',
      actionLabel: 'Open Partners Portal',
    },
  },
  {
    id: 'faq-training-org',
    number: '06',
    category: 'training_support',
    actionView: 'training',
    ar: {
      categoryLabel: 'برامج التدريب للأفراد والمؤسسات',
      question: 'ما الفرق بين المسار التدريبي للأفراد والخدمات التدريبية للمؤسسات والجهات؟',
      answer:
        'يشمل مسار الأفراد حاسبة الأهلية للدعم الحكومي والتسجيل الفردي المباشر في المعسكرات التقنية والشهادات الاحترافية والدبلومات التنفيذية. أما مسار المؤسسات والجهات فيتيح مقارنة باقات التوطين وتطوير الفرق وطلب حقيبة تدريبية مخصصة لـ 5 متدربين فأكثر مع تتبع حالة الطلب.',
      actionLabel: 'استعراض برامج التدريب',
    },
    en: {
      categoryLabel: 'Individual & Org Training',
      question: 'What is the difference between individual training and organizational packages?',
      answer:
        'Individual services offer an instant subsidy eligibility calculator and direct enrollment in bootcamps, certifications, and executive diplomas. Organizational services compare custom team upskilling and hire-train-deploy cohorts with a dedicated request workflow.',
      actionLabel: 'View Training Services',
    },
  },
  {
    id: 'faq-directory-knowledge',
    number: '07',
    category: 'training_support',
    actionView: 'resources',
    ar: {
      categoryLabel: 'دليل المهن والمصادر المعرفية',
      question: 'ما الأقسام التي يغطيها دليل المهن ومركز المصادر المعرفية؟',
      answer:
        'يضم دليل المهن التوصيف الوظيفي والمهارات ونطاقات الرواتب ومعدلات النمو ومصفوفة المقارنة، بينما يجمع مركز المصادر المعرفية الموحد: مستويات التدريب التقني والمهني (TVET / NQF)، مكتبة الفيديو التفاعلية، المنح الدراسية بشروطها ومواعيدها، وحدات التعلم الذاتي، وإحصائيات سوق العمل.',
      actionLabel: 'تصفح المصادر المعرفية',
    },
    en: {
      categoryLabel: 'Directory & Knowledge Hub',
      question: 'What resources are covered in the Career Directory and Knowledge Hub?',
      answer:
        'The Career Directory covers occupational profiles, skills, salaries, 5-year demand forecasts, and side-by-side comparison. The unified Knowledge Hub brings together TVET NQF levels, an interactive video library, scholarships with eligibility & deadlines, self-learning modules, and labor-market statistics.',
      actionLabel: 'Open Knowledge Hub',
    },
  },
  {
    id: 'faq-platform-support',
    number: '08',
    category: 'training_support',
    actionView: 'counselors',
    ar: {
      categoryLabel: 'الدعم الفني والإرشادي',
      question: 'كيف يمكنني الحصول على دعم إرشادي مباشر أو مساعدة تقنية لاستخدام المنصة؟',
      answer:
        'يمكنك حجز جلسة إرشادية مرئية أو حضورية مباشرة من صفحة المرشدين المهنيين، أو التواصل مع مركز العناية بالمستفيدين عبر الرقم الموحد 19911 والبريد الإلكتروني support@masar.gov.sa خلال ساعات العمل الرسمية، كما تدعم المنصة التبديل الكامل بين العربية (RTL) والإنجليزية (LTR) والوضعين الفاتح والداكن.',
      actionLabel: 'التواصل وحجز جلسة',
    },
    en: {
      categoryLabel: 'Platform Support',
      question: 'How can I reach platform support or book live career guidance?',
      answer:
        'You can book a live video or in-person advisory session directly via the Counselors portal, or contact Beneficiary Care at 19911 / support@masar.gov.sa during business hours. The entire platform supports bilingual Arabic (RTL) and English (LTR) layouts as well as Light and Dark themes.',
      actionLabel: 'Book Support Session',
    },
  },
];

export function filterFaqItems(
  items: FaqItem[],
  category: FaqCategory,
  searchQuery: string,
  language: AppLanguage = 'ar',
): FaqItem[] {
  const q = searchQuery.trim().toLowerCase();
  return items.filter((item) => {
    const matchCategory = category === 'all' || item.category === category;
    if (!matchCategory) return false;
    if (!q) return true;
    const copy = item[language];
    return (
      copy.question.toLowerCase().includes(q) ||
      copy.answer.toLowerCase().includes(q) ||
      copy.categoryLabel.toLowerCase().includes(q)
    );
  });
}
