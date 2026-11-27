import React, { useMemo, useState } from 'react';
import { ArrowLeft, ChevronDown, Search } from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import { AppView } from '../types/platform';
import { FAQ_CATEGORIES, FAQ_ITEMS, FaqCategory, filterFaqItems } from '../utils/faq';

interface FaqSectionProps {
  onNavigate: (view: AppView) => void;
}

export const FaqSection: React.FC<FaqSectionProps> = ({ onNavigate }) => {
  const { language } = usePreferences();
  const [selectedCategory, setSelectedCategory] = useState<FaqCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [openIds, setOpenIds] = useState<string[]>(['faq-methodology']);

  const filteredItems = useMemo(
    () => filterFaqItems(FAQ_ITEMS, selectedCategory, searchQuery, language),
    [selectedCategory, searchQuery, language],
  );

  const toggleItem = (id: string) => {
    setOpenIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const go = (view: AppView) => {
    onNavigate(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isAr = language === 'ar';

  return (
    <section
      id="faq-section"
      aria-labelledby="faq-heading"
      className="max-w-[1360px] mx-auto px-4 md:px-10 space-y-8 scroll-mt-24"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#dce4ee] dark:border-[#1e3550] pb-6">
        <div className="space-y-2">
          <p className="text-xs font-bold text-[#006a61] dark:text-[#5eead4]">
            {isAr
              ? 'الأسئلة الشائعة والثقة المؤسسية · إجابات واضحة'
              : 'Frequently Asked Questions · Methodology & Platform Support'}
          </p>
          <h2
            id="faq-heading"
            className="text-2xl md:text-3xl font-bold text-[#001428] dark:text-white text-balance"
          >
            {isAr
              ? 'الأسئلة الشائعة حول المنهجية والبوابات والتدريب'
              : 'Frequently Asked Questions'}
          </h2>
          <p className="text-base text-[#43474d] dark:text-[#a8bdd6] max-w-[65ch]">
            {isAr
              ? 'كل ما تحتاج معرفته حول منهجية الإرشاد المهني، المقاييس التفاعلية، بوابات الأدوار الأربعة، وبرامج التدريب والدعم.'
              : 'Clear answers covering our psychometric methodology, 4 role portals, training tracks, and support channels.'}
          </p>
        </div>

        <div className="text-xs font-semibold text-[#43474d] dark:text-[#a8bdd6] tabular-nums shrink-0">
          {isAr
            ? `الأسئلة المعروضة: ${filteredItems.length} من ${FAQ_ITEMS.length}`
            : `Showing ${filteredItems.length} of ${FAQ_ITEMS.length} questions`}
        </div>
      </div>

      {/* Category Filter Bar & Search Input */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label={isAr ? 'تصنيفات الأسئلة الشائعة' : 'FAQ Categories'}
          className="flex flex-wrap items-center gap-2 p-1.5 rounded-xl bg-[#eef2f6] dark:bg-[#0b1b2e] border border-[#dce4ee] dark:border-[#1e3550]"
        >
          {FAQ_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#0f2942] dark:bg-[#0d9488] text-white shadow-xs'
                    : 'text-[#43474d] dark:text-[#a8bdd6] hover:text-[#0f2942] dark:hover:text-white'
                }`}
              >
                {cat[language]}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-80">
          <label htmlFor="faq-search" className="sr-only">
            {isAr ? 'ابحث في الأسئلة الشائعة' : 'Search frequently asked questions'}
          </label>
          <input
            id="faq-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isAr ? 'ابحث بسؤال أو كلمة مفتاحية...' : 'Search by topic or keyword...'}
            className="w-full h-11 ps-4 pe-10 rounded-xl border border-[#dce4ee] dark:border-[#1e3550] bg-white dark:bg-[#10243b] text-sm text-[#181c1e] dark:text-[#f1f5f9] placeholder:text-[#64748b] dark:placeholder:text-[#7a92ae] focus:outline-none focus:border-[#0d9488]"
          />
          <Search className="w-4 h-4 text-[#43474d] dark:text-[#a8bdd6] absolute end-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>

      {/* Accordion List */}
      {filteredItems.length === 0 ? (
        <div className="card-elevated rounded-2xl p-10 text-center space-y-4">
          <p className="text-base font-bold text-[#001428] dark:text-white">
            {isAr
              ? 'لا توجد أسئلة مطابقة للبحث الحالي'
              : 'No questions matched your current filter'}
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setSearchQuery('');
            }}
            className="px-5 py-2.5 rounded-xl bg-[#0d9488] hover:bg-[#006a61] text-white text-sm font-bold transition-colors"
          >
            {isAr ? 'إعادة ضبط التصفية' : 'Reset FAQ Filters'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5">
          {filteredItems.map((item) => {
            const isOpen = openIds.includes(item.id);
            const copy = item[language];
            const panelId = `${item.id}-panel`;
            const buttonId = `${item.id}-button`;

            return (
              <div
                key={item.id}
                className={`card-elevated rounded-2xl overflow-hidden transition-colors ${
                  isOpen ? 'border-[#0d9488]/60 dark:border-[#2dd4bf]/50' : ''
                }`}
              >
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleItem(item.id)}
                    className="w-full text-start p-5 md:p-6 flex items-center justify-between gap-4 hover:bg-[#f7fafd] dark:hover:bg-[#132b46]/70 transition-colors focus-visible:outline-2 focus-visible:outline-[#0d9488]"
                  >
                    <div className="flex items-start gap-4 min-w-0">
                      <span
                        dir="ltr"
                        className="text-sm font-bold text-[#0d9488] dark:text-[#5eead4] tabular-nums pt-0.5 shrink-0"
                      >
                        {item.number}
                      </span>
                      <div className="space-y-1 min-w-0">
                        <div className="text-xs font-semibold text-[#43474d] dark:text-[#a8bdd6]">
                          {copy.categoryLabel}
                        </div>
                        <div className="text-base md:text-lg font-bold text-[#001428] dark:text-white leading-snug">
                          {copy.question}
                        </div>
                      </div>
                    </div>

                    <ChevronDown
                      className={`w-5 h-5 text-[#0f2942] dark:text-[#a8bdd6] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#0d9488] dark:text-[#5eead4]' : ''
                      }`}
                    />
                  </button>
                </h3>

                {isOpen && (
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className="px-5 md:px-6 pb-6 pt-1 border-t border-[#eef2f6] dark:border-[#1e3550] bg-[#f9fbfd] dark:bg-[#0b1b2e]/60"
                  >
                    <div className="ps-8 space-y-4 pt-3">
                      <p className="text-sm md:text-base text-[#43474d] dark:text-[#cbd5e1] leading-relaxed max-w-[68ch]">
                        {copy.answer}
                      </p>
                      <div>
                        <button
                          type="button"
                          onClick={() => go(item.actionView)}
                          className="inline-flex items-center gap-2 text-xs md:text-sm font-bold text-[#006a61] dark:text-[#5eead4] hover:text-[#d97706] dark:hover:text-[#ffb77d] transition-colors"
                        >
                          <span>{copy.actionLabel}</span>
                          <ArrowLeft className="w-4 h-4 ltr:rotate-180" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
