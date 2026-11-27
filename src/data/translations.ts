import { AppView, AudienceSegment } from '../types/platform';
import { AppLanguage } from '../utils/preferences';

export interface ShellTranslations {
  brand: string;
  brandTagline: string;
  morePortals: string;
  dashboardCta: string;
  dashboardMobileCta: string;
  languageSwitchLabel: string;
  languageSwitchAria: string;
  themeToDark: string;
  themeToLight: string;
  openMenuAria: string;
  closeMenuAria: string;
  nav: Record<AppView, string>;
  footer: {
    summary: string;
    primaryCta: string;
    quickNavTitle: string;
    faqLink: string;
    portalsTitle: string;
    supportTitle: string;
    supportPhoneLabel: string;
    supportPhoneValue: string;
    supportEmailLabel: string;
    supportEmailValue: string;
    supportHours: string;
    supportCta: string;
    partnersTitle: string;
    partnersDesc: string;
    partnersCta: string;
    copyright: string;
    privacyNote: string;
    editionNote: string;
  };
  audienceLabels: Record<AudienceSegment, string>;
  audienceCopy: Record<
    AudienceSegment,
    {
      headline: string;
      subtitle: string;
      primaryCta: string;
      recommendedTrack: string;
    }
  >;
  sections: {
    landing: {
      heroKicker: string;
      heroTitle: string;
      heroSubtitle: string;
      primaryCta: string;
      secondaryCta: string;
      heroTrustLine: string;
      showcaseWebTitle: string;
      showcaseMobileTitle: string;
      showcaseMobileSub: string;
      showcaseAction: string;
      audiencesKicker: string;
      audiencesTitle: string;
      audiencesSubtitle: string;
      recommendedPathLabel: string;
      methodologyKicker: string;
      methodologyTitle: string;
      methodologySubtitle: string;
      placeholdersKicker: string;
      placeholdersTitle: string;
      placeholdersSubtitle: string;
    };
    careers: {
      kicker: string;
      title: string;
      subtitle: string;
      compareBtn: string;
      reportsTitle: string;
      reportsSubtitle: string;
    };
    assessments: {
      kicker: string;
      title: string;
      subtitle: string;
      quickPresetLabel: string;
      createReportBtn: string;
      catalogTitle: string;
      catalogSubtitle: string;
      stageFilterLabel: string;
      typeFilterLabel: string;
      launchScaleBtn: string;
      previewSampleBtn: string;
      activeScaleBadge: string;
      sendToCounselorBtn: string;
      sentToCounselorMsg: string;
      saveAndGoDashboardBtn: string;
      backToCatalogBtn: string;
    };
    training: {
      kicker: string;
      title: string;
      subtitle: string;
      enrolledLabel: string;
      eligTitle: string;
      eligSubtitle: string;
    };
    resources: {
      kicker: string;
      title: string;
      subtitle: string;
      savedLabel: string;
    };
    parents: {
      kicker: string;
      title: string;
      subtitle: string;
      bookFamilyBtn: string;
    };
    dashboard: {
      kickerPrefix: string;
      welcomePrefix: string;
      readinessLabel: string;
      idpTitle: string;
      idpSubtitle: string;
    };
    counselors: {
      kicker: string;
      title: string;
      subtitle: string;
      mySessionsBtn: string;
    };
    partners: {
      kicker: string;
      title: string;
      subtitle: string;
    };
  };
}

export const TRANSLATIONS: Record<AppLanguage, ShellTranslations> = {
  ar: {
    brand: 'مسار المهني',
    brandTagline: 'المنظومة الوطنية للتوجيه والإرشاد المهني',
    morePortals: 'المزيد والبوابات',
    dashboardCta: 'لوحة المستفيد',
    dashboardMobileCta: 'لوحة المستفيد الشخصية',
    languageSwitchLabel: 'EN',
    languageSwitchAria: 'التبديل إلى اللغة الإنجليزية',
    themeToDark: 'الوضع الداكن',
    themeToLight: 'الوضع الفاتح',
    openMenuAria: 'فتح قائمة التنقل',
    closeMenuAria: 'إغلاق القائمة',
    nav: {
      landing: 'الرئيسية',
      careers: 'دليل المهن',
      assessments: 'المحاكي والتقييم',
      training: 'برامج التدريب',
      resources: 'المصادر المعرفية',
      parents: 'أولياء الأمور',
      dashboard: 'لوحة المستفيد',
      counselors: 'المرشدون',
      partners: 'بوابة الشركاء',
    },
    footer: {
      summary:
        'المنظومة الوطنية الموحدة للتوجيه الأكاديمي والإرشاد المهني، وتأهيل الكفاءات الوطنية وفق متطلبات سوق العمل وتقارير العرض والطلب.',
      primaryCta: 'ابدأ التقييم المهني',
      quickNavTitle: 'التنقل السريع',
      faqLink: 'الأسئلة الشائعة',
      portalsTitle: 'بوابات الأدوار',
      supportTitle: 'الدعم والتواصل المؤسسي',
      supportPhoneLabel: 'المركز الموحد:',
      supportPhoneValue: '19911',
      supportEmailLabel: 'البريد المساند:',
      supportEmailValue: 'support@masar.gov.sa',
      supportHours: 'الأحد – الخميس · 08:00 ص – 04:00 م',
      supportCta: 'حجز استشارة مهنية',
      partnersTitle: 'شركاء التوظيف والتدريب',
      partnersDesc:
        'تعاون مباشر مع الجهات الحكومية وشركات القطاع الخاص لاستقطاب الكفاءات المؤهلة.',
      partnersCta: 'الدخول لبوابة الشركاء',
      copyright: '© 2026 منظومة مسار المهني الوطنية. جميع الحقوق محفوظة.',
      privacyNote: 'سياسة الخصوصية وحوكمة البيانات الإرشادية · نسخة العرض التفاعلية',
      editionNote: 'التصنيف المهني الوطني المعتمد · متوافق RTL/LTR',
    },
    audienceLabels: {
      high_school: 'طالب ثانوي',
      university: 'طالب جامعي وخريج',
      professional: 'موظف ومطور مسار',
      military: 'عسكري متقاعد / منسرح',
      parents: 'ولي أمر',
    },
    audienceCopy: {
      high_school: {
        headline: 'ارسم تخصصك الجامعي ومسارك المستقبلي بناءً على بيانات سوق العمل',
        subtitle:
          'اكتشف ميولك الأكاديمية عبر مقياس هولاند المعتمد، وقارن التخصصات الجامعية بنسب الطلب الفعلي والرواتب المتوقعة حتى عام 2030.',
        primaryCta: 'اكتشف تخصصك الجامعي',
        recommendedTrack: 'مسار الذكاء الاصطناعي والهندسة الرقمية',
      },
      university: {
        headline: 'حوّل شهادتك الأكاديمية إلى جاهزية مهنية مطلوبة لدى كبرى الجهات',
        subtitle:
          'قم بمواءمة مهاراتك الجامعية مع الفجوات المهارية في السوق، والتحق بالمعسكرات التخصصية وبرامج تمهير المعتمدة.',
        primaryCta: 'ابدأ تقييم الجاهزية المهنية',
        recommendedTrack: 'معسكرات تحليل الأعمال والأمن السيبراني',
      },
      professional: {
        headline: 'طوّر مسارك الوظيفي وانتقل إلى المهن القيادية والتقنية الأعلى نمواً',
        subtitle:
          'استفد من تقييم الكفاءات التنفيذية، والشهادات الاحترافية المدعومة، وجلسات الإرشاد المتخصصة لتسريع نموك المهني.',
        primaryCta: 'خطط لنقلة مسارك القادمة',
        recommendedTrack: 'القيادة الرقمية وإدارة التحول المؤسسي',
      },
      military: {
        headline: 'استثمر خبرتك القيادية والميدانية في مسارات القطاع المدني واللوجستي',
        subtitle:
          'منظومة وطنية مخصصة لمعادلة الخبرات العسكرية بشهادات مهنية معتمدة، وتأهيل مباشر لوظائف إدارة الأزمات، الأمن الصناعي، وسلاسل الإمداد.',
        primaryCta: 'ابدأ معادلة الخبرات العسكرية',
        recommendedTrack: 'إدارة العمليات اللوجستية والأمن الصناعي',
      },
      parents: {
        headline: 'ساند أبناءك في اختيار التخصص الجامعي والمسار المهني بثقة ومعطيات موثوقة',
        subtitle:
          'دليل أسري متكامل لمتابعة نتائج مقياس هولاند للأبناء، استكشاف المنح الدراسية والتدريب التقني، والتشاور مع المرشدين المعتمدين دون ضغط تقليدي.',
        primaryCta: 'الدخول لبوابة أولياء الأمور',
        recommendedTrack: 'التوجيه الأسري واختيار التخصصات الواعدة',
      },
    },
    sections: {
      landing: {
        heroKicker: 'المنظومة الوطنية للتدريب والإرشاد المهني · بيانات سوق العمل المحدثة',
        heroTitle: 'مسارك المهني يبدأ من قياس علمي دقيق وربط مباشر بفرص المستقبل',
        heroSubtitle:
          'منصة وطنية شاملة تدعم الطلبة، والباحثين عن عمل، وطلاب الجامعات، وطلاب التدريب المهني، والمنتقلين من الحياة العسكرية إلى الحياة المدنية عبر مقاييس موثوقة وإرشاد مهني وتأهيل عملي.',
        primaryCta: 'ابدأ الاختبار المهني الآن',
        secondaryCta: 'استكشف المهن والمسارات',
        heroTrustLine: 'مقياس هولاند المعتمد RIASEC · جلسات مع مرشدين معتمدين · ربط مباشر بالتأهيل والتوظيف',
        showcaseWebTitle: 'معاينة المنصة الرقمية',
        showcaseMobileTitle: 'تطبيق مسار',
        showcaseMobileSub: 'مؤشر الجاهزية اليومي',
        showcaseAction: 'فتح لوحة المستفيد',
        audiencesKicker: 'الفئات المستفيدة ومؤشرات الثقة',
        audiencesTitle: 'توجيه متخصص لكل مرحلة تعليمية وانتقالية',
        audiencesSubtitle:
          'اختر الفئة المستهدفة لاستعراض المسار الإرشادي الأنسب، من مقاعد الدراسة والتدريب المهني حتى سوق العمل والانتقال المدني.',
        recommendedPathLabel: 'المسار المقترح للفئة:',
        methodologyKicker: 'منهجية مسار المهني · 4 مراحل مترابطة',
        methodologyTitle: 'كيف تعمل المنصة',
        methodologySubtitle:
          'رحلة إرشادية متسلسلة تبدأ بالقياس العلمي وتمر بالتحليل والإرشاد الفردي وتنتهي بالربط الفعلي بالمسار الأنسب.',
        placeholdersKicker: 'وحدات المنظومة المتكاملة · وصول مباشر',
        placeholdersTitle: 'المحاكي والدليل وبوابات الأدوار الأربعة',
        placeholdersSubtitle:
          'انتقل مباشرة إلى محرك التقييم الشامل، دليل المهن والمصادر المعرفية، وبرامج التدريب، أو بدّل بين بوابات الأدوار الأربعة.',
      },
      careers: {
        kicker: 'المرصد الوطني للوظائف والمهارات · محدث للربع الرابع 2026',
        title: 'دليل المهن وتقارير سوق العمل',
        subtitle:
          'ابحث في التصنيف الوطني للمهن، قارن الرواتب ومعدلات النمو المتوقعة، واطّلع على التوافق المباشر مع ملفك المهني.',
        compareBtn: 'مقارنة المهن',
        reportsTitle: 'تقارير سوق العمل ومؤشرات الطلب الوطنية',
        reportsSubtitle: 'تقارير تحليلية دورية تستعرض نمو القطاعات ومواءمة المهارات المستقبلية.',
      },
      assessments: {
        kicker: 'منظومة الاختبارات والمقاييس المهنية المعتمدة · تقييم تفاعلي حي',
        title: 'المقاييس المهنية والمحاكي التفاعلي',
        subtitle:
          'اختر المقياس المناسب لمرحلتك، أجب عن الأسئلة التفاعلية خطوة بخطوة، واستعرض التقرير الموصى به مع إمكانية إرساله مباشرة للمرشد المهني.',
        quickPresetLabel: 'تعبئة تجربة سريعة:',
        createReportBtn: 'إنهاء وعرض التقرير والنتائج',
        catalogTitle: 'دليل المقاييس المهنية والأكاديمية',
        catalogSubtitle:
          'صفِّ المقاييس حسب الفئة المستهدفة أو نوع القياس، ثم ابدأ التقييم التفاعلي أو عاين نموذج النتيجة.',
        stageFilterLabel: 'الفئة المستهدفة:',
        typeFilterLabel: 'نوع المقياس:',
        launchScaleBtn: 'ابدأ المقياس',
        previewSampleBtn: 'معاينة نموذج النتيجة',
        activeScaleBadge: 'المقياس النشط حالياً',
        sendToCounselorBtn: 'إرسال النتيجة للمرشد المهني',
        sentToCounselorMsg: 'تم إرسال النتيجة وتقرير التوصيات إلى ملفك لدى المرشد المهني بنجاح.',
        saveAndGoDashboardBtn: 'حفظ والانتقال إلى لوحة المستفيد',
        backToCatalogBtn: 'اختيار مقياس آخر',
      },
      training: {
        kicker: 'منظومة التدريب والتأهيل الوطني · برامج ممولة ومعتمدة',
        title: 'برامج التدريب والتأهيل المهني',
        subtitle:
          'تحقق من أهليتك للدعم الحكومي، تصفح المعسكرات التقنية والشهادات الاحترافية، وسجل مباشرة في الدفعات القادمة.',
        enrolledLabel: 'البرامج المسجل بها حالياً:',
        eligTitle: 'حاسبة الأهلية ونسبة الدعم الحكومي للتدريب',
        eligSubtitle:
          'أدخل بياناتك الأساسية للتحقق الفوري من نسبة التغطية المالية والمسارات المرشحة لك.',
      },
      resources: {
        kicker: 'مركز المصادر المعرفية الموحد · المنح، التعلم الذاتي، TVET، والفيديو',
        title: 'المصادر المعرفية والتأهيلية',
        subtitle:
          'دليل منظم يجمع المنح الدراسية المعتمدة، منصات التعلم الذاتي، مسارات التدريب التقني والمهني، ومكتبة الفيديو الإرشادية في مكان واحد.',
        savedLabel: 'المصادر المحفوظة:',
      },
      parents: {
        kicker: 'بوابة الأسرة والتوجيه المشترك · دعم قرار الأبناء',
        title: 'بوابة أولياء الأمور',
        subtitle:
          'مساحة مخصصة للأهل لمتابعة ميول الأبناء المهنية، فهم تقارير سوق العمل، واستكشاف المنح والمسارات التقنية والجامعية بثقة وهدوء.',
        bookFamilyBtn: 'حجز جلسة إرشاد أسري',
      },
      dashboard: {
        kickerPrefix: 'لوحة المستفيد الموحدة',
        welcomePrefix: 'مرحباً،',
        readinessLabel: 'مؤشر الجاهزية المهنية',
        idpTitle: 'خطة التطوير الفردية (IDP)',
        idpSubtitle: 'أنجز المهام التالية لرفع مؤشر جاهزيتك المهنية أمام شركاء التوظيف.',
      },
      counselors: {
        kicker: 'شبكة المستشارين الوطنيين المعتمدين · جلسات إرشاد فردية',
        title: 'المرشدون والاستشارات المهنية',
        subtitle:
          'اختر مستشارك بناءً على التخصص والخبرة، واحجز جلسة مرئية أو مراجعة مخصصة لمسارك الأكاديمي والمهني.',
        mySessionsBtn: 'متابعة جلساتي المحجوزة',
      },
      partners: {
        kicker: 'منصة أصحاب العمل والشركاء الاستراتيجيين (B2B)',
        title: 'بوابة الشركاء واستقطاب الكفاءات',
        subtitle:
          'انشر الفرص الوظيفية وبرامج التدريب المنتهي بالتوظيف، واستقطب الكفاءات الوطنية الأعلى جاهزية وفق مقياس RIASEC.',
      },
    },
  },
  en: {
    brand: 'Masar Career',
    brandTagline: 'National Career Guidance & Training Platform',
    morePortals: 'More Portals',
    dashboardCta: 'Beneficiary Hub',
    dashboardMobileCta: 'Personal Beneficiary Hub',
    languageSwitchLabel: 'عربي',
    languageSwitchAria: 'Switch language to Arabic',
    themeToDark: 'Dark Mode',
    themeToLight: 'Light Mode',
    openMenuAria: 'Open navigation menu',
    closeMenuAria: 'Close navigation menu',
    nav: {
      landing: 'Home',
      careers: 'Career Directory',
      assessments: 'RIASEC Simulator',
      training: 'Training',
      resources: 'Knowledge Hub',
      parents: 'Parents Portal',
      dashboard: 'Beneficiary Hub',
      counselors: 'Counselors',
      partners: 'Partners (B2B)',
    },
    footer: {
      summary:
        'A unified national ecosystem for academic guidance, career counseling, and workforce qualification aligned with real labor-market supply and demand intelligence.',
      primaryCta: 'Start Assessment',
      quickNavTitle: 'Quick Navigation',
      faqLink: 'FAQ & Methodology',
      portalsTitle: 'Role Portals',
      supportTitle: 'Support & Institutional Contact',
      supportPhoneLabel: 'Unified Care:',
      supportPhoneValue: '19911',
      supportEmailLabel: 'Support Desk:',
      supportEmailValue: 'support@masar.gov.sa',
      supportHours: 'Sun – Thu · 08:00 AM – 04:00 PM',
      supportCta: 'Book Advisory Session',
      partnersTitle: 'Employment & Training Partners',
      partnersDesc:
        'Direct collaboration with public agencies and private employers to recruit verified national talent.',
      partnersCta: 'Enter Partners Portal',
      copyright: '© 2026 Masar National Career Platform. All rights reserved.',
      privacyNote: 'Guidance Data Governance & Privacy · Interactive Proposal Prototype',
      editionNote: 'Verified Labor Taxonomy · Bilingual RTL/LTR Ready',
    },
    audienceLabels: {
      high_school: 'High School',
      university: 'University & Graduate',
      professional: 'Working Professional',
      military: 'Military Transition',
      parents: 'Parent / Guardian',
    },
    audienceCopy: {
      high_school: {
        headline: 'Choose your university major and future career backed by live labor data',
        subtitle:
          'Discover your academic inclinations with the validated Holland RIASEC assessment and compare majors against 2030 market demand and salary benchmarks.',
        primaryCta: 'Discover Your Major',
        recommendedTrack: 'AI & Digital Engineering Track',
      },
      university: {
        headline: 'Turn your academic degree into verified readiness for top employers',
        subtitle:
          'Bridge skill gaps with targeted market reports and enroll directly in specialized bootcamps and accredited apprenticeship tracks.',
        primaryCta: 'Start Readiness Assessment',
        recommendedTrack: 'Business Analytics & Cybersecurity Bootcamps',
      },
      professional: {
        headline: 'Advance your career trajectory into high-growth leadership and tech roles',
        subtitle:
          'Leverage executive competency benchmarks, funded professional certifications, and 1-on-1 career coaching to accelerate your transition.',
        primaryCta: 'Plan Your Next Career Move',
        recommendedTrack: 'Digital Leadership & Enterprise Transformation',
      },
      military: {
        headline: 'Translate your field leadership into high-demand civilian and logistics careers',
        subtitle:
          'A dedicated national pathway equating military service with accredited credentials for crisis management, industrial safety, and supply chain operations.',
        primaryCta: 'Begin Credential Equivalency',
        recommendedTrack: 'Supply Chain Operations & Industrial Safety',
      },
      parents: {
        headline: 'Guide your children’s academic and career choices with clarity and reliable data',
        subtitle:
          'A dedicated family portal to follow RIASEC inclination profiles, explore scholarships and TVET pathways, and consult certified advisors together.',
        primaryCta: 'Enter Parents Portal',
        recommendedTrack: 'Family Guidance & High-Growth Majors',
      },
    },
    sections: {
      landing: {
        heroKicker: 'National Career Training & Guidance Ecosystem · Live Market Data',
        heroTitle: 'Your Career Path Starts with Scientific Assessment and Real Market Alignment',
        heroSubtitle:
          'A unified national platform supporting students, job seekers, university students, vocational training learners, and transitioning military personnel through validated assessments, expert counseling, and direct pathway matching.',
        primaryCta: 'Start Career Assessment Now',
        secondaryCta: 'Explore Careers & Pathways',
        heroTrustLine: 'Validated Holland RIASEC · Certified Career Advisors · Direct Training & Hiring Links',
        showcaseWebTitle: 'Web Portal Preview',
        showcaseMobileTitle: 'Masar Mobile',
        showcaseMobileSub: 'Daily Readiness Index',
        showcaseAction: 'Open Beneficiary Hub',
        audiencesKicker: 'Target Audiences & Credibility Metrics',
        audiencesTitle: 'Dedicated Guidance for Every Educational & Career Stage',
        audiencesSubtitle:
          'Select any audience group below to preview its tailored advisory pathway across school, university, vocational training, job search, and military transition.',
        recommendedPathLabel: 'Recommended Track:',
        methodologyKicker: 'Masar Methodology · 4 Structured Stages',
        methodologyTitle: 'How the Platform Works',
        methodologySubtitle:
          'A clear, step-by-step progression from psychometric assessment and capability analysis to counselor guidance and direct pathway placement.',
        placeholdersKicker: 'Integrated Platform Modules · Direct Access',
        placeholdersTitle: 'Assessment Engine, Directory & Role Portals',
        placeholdersSubtitle:
          'Jump directly into the full assessment simulator, career directory, knowledge hub, training services, or any of the 4 role portals.',
      },
      careers: {
        kicker: 'National Jobs & Skills Observatory · Updated Q4 2026',
        title: 'Career Directory & Labor Market Reports',
        subtitle:
          'Search the national occupation taxonomy, compare salary ranges and 5-year growth forecasts, and inspect live affinity with your profile.',
        compareBtn: 'Compare Careers',
        reportsTitle: 'National Labor Market & Demand Intelligence Reports',
        reportsSubtitle: 'Quarterly analytical briefs tracking sector expansion and emerging skill needs.',
      },
      assessments: {
        kicker: 'Validated Career & Academic Scales · Live Interactive Quiz Flow',
        title: 'Assessments & Career Scales Simulator',
        subtitle:
          'Filter validated scales by target stage or category, complete the interactive step-by-step quiz, and send results straight to your counselor or Beneficiary Hub.',
        quickPresetLabel: 'Quick sample fill:',
        createReportBtn: 'Finish & View Structured Results',
        catalogTitle: 'Career & Academic Assessment Catalog',
        catalogSubtitle:
          'Filter scales by target audience or assessment type, then launch an interactive run or preview sample outcomes.',
        stageFilterLabel: 'Target Audience:',
        typeFilterLabel: 'Scale Type:',
        launchScaleBtn: 'Launch Scale',
        previewSampleBtn: 'Preview Sample Result',
        activeScaleBadge: 'Active Scale',
        sendToCounselorBtn: 'Send Result to Career Counselor',
        sentToCounselorMsg: 'Assessment summary has been shared with your Career Counselor queue.',
        saveAndGoDashboardBtn: 'Save & Open Beneficiary Hub',
        backToCatalogBtn: 'Choose Another Scale',
      },
      training: {
        kicker: 'National Training & Qualification · Funded & Accredited Tracks',
        title: 'Training & Qualification Programs',
        subtitle:
          'Verify your public training subsidy eligibility, filter tech bootcamps and professional certificates, and enroll in upcoming cohorts.',
        enrolledLabel: 'Currently Enrolled Programs:',
        eligTitle: 'Training Support & Subsidy Eligibility Calculator',
        eligSubtitle:
          'Enter your qualification and employment status to compute coverage tier and recommended tracks.',
      },
      resources: {
        kicker: 'Unified Knowledge Center · Scholarships, Self-Learning, TVET & Video',
        title: 'Knowledge & Qualification Resources',
        subtitle:
          'Structured resource tabs bringing together national scholarships, self-paced MOOC platforms, technical & vocational pathways (TVET), and advisory videos.',
        savedLabel: 'Saved Resources:',
      },
      parents: {
        kicker: 'Family & Joint Guidance Portal · Supporting Student Decisions',
        title: 'Parents & Guardians Portal',
        subtitle:
          'A dedicated space for parents to review student RIASEC insights, explore scholarships and TVET alternatives, and send recommendations to their IDP.',
        bookFamilyBtn: 'Book Family Consultation',
      },
      dashboard: {
        kickerPrefix: 'Unified Beneficiary Hub',
        welcomePrefix: 'Welcome,',
        readinessLabel: 'Career Readiness Index',
        idpTitle: 'Individual Development Plan (IDP)',
        idpSubtitle: 'Complete the milestones below to raise your readiness score for partner employers.',
      },
      counselors: {
        kicker: 'Certified National Advisors Network · 1-on-1 Sessions',
        title: 'Career Counselors & Consultations',
        subtitle:
          'Browse certified advisors by specialty and experience, and reserve a live video or portfolio review session.',
        mySessionsBtn: 'My Booked Sessions',
      },
      partners: {
        kicker: 'Strategic Employers & B2B Talent Portal',
        title: 'Partners Portal & Talent Acquisition',
        subtitle:
          'Publish jobs and hire-train-deploy cohorts, and invite vetted candidates matched by RIASEC profile and readiness index.',
      },
    },
  },
};
