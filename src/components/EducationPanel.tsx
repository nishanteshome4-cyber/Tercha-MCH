import React, { useState } from 'react';
import { educationalArticles, EducationArticle } from '../educationalData';
import { Language } from '../types';
import { Search, BookOpen, HeartPulse, Sparkles, Filter, ChevronDown, ChevronUp } from 'lucide-react';

interface EducationPanelProps {
  language: Language;
}

export default function EducationPanel({ language }: EducationPanelProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [expandedArticleId, setExpandedArticleId] = useState<string | null>(null);

  // Filter & Search articles
  const filteredArticles = educationalArticles.filter(article => {
    const titleMatch = (language === 'am' ? article.titleAm : article.title)
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    
    const summaryMatch = (language === 'am' ? article.summaryAm : article.summary)
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    
    const categoryMatch = activeCategory === 'all' || article.category === activeCategory;

    return (titleMatch || summaryMatch) && categoryMatch;
  });

  const categories = [
    { id: 'all', am: 'ሁሉም ትምህርቶች', en: 'All Lessons' },
    { id: 'pregnancy', am: 'ለእናቶች (ANC)', en: 'Pregnancy Care' },
    { id: 'nutrition', am: 'አመጋገብ', en: 'Maternal Nutrition' },
    { id: 'danger_signs', am: 'አስጊ ምልክቶች', en: 'Danger Signs' },
    { id: 'newborn', am: 'የጨቅላዎች እንክብካቤ', en: 'Newborn Care' },
  ];

  const toggleExpand = (id: string) => {
    if (expandedArticleId === id) {
      setExpandedArticleId(null);
    } else {
      setExpandedArticleId(id);
    }
  };

  return (
    <div className="space-y-6" id="education-panel">
      {/* Intro block */}
      <div className="p-6 bg-gradient-to-r from-teal-500 to-emerald-600 text-white rounded-2xl shadow-md">
        <div className="flex items-center gap-3">
          <BookOpen size={24} className="text-teal-100" />
          <h2 className="text-xl md:text-2xl font-black tracking-tight">
            {language === 'am' ? 'የእናቶችና ጨቅላዎች ጤና ግንዛቤ ትምህርቶች' : 'Maternal & Child Health Knowledge Library'}
          </h2>
        </div>
        <p className="text-sm text-teal-50 mt-2 max-w-2xl leading-relaxed">
          {language === 'am'
            ? 'በእርግዝና ወቅት እና ከወሊድ በኋላ ጤናዎን ለመጠበቅ፣ የተመጣጠነ ምግብ ለመመገብና የልጅዎን ክትባት ለመቆጣጠር በጤና ባለሙያዎች ደረጃ የተዘጋጁ ትምህርቶች።'
            : 'Access clinical awareness guides about pregnancy, localized diets, infant danger signs, and breastfeeding to safeguard your household.'}
        </p>
      </div>

      {/* Control Actions / Search and Filter */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center bg-white p-4 rounded-xl border border-slate-100 shadow-xs">
        {/* Search Input */}
        <div className="relative md:col-span-1">
          <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
          <input 
            type="text"
            placeholder={language === 'am' ? 'ትምህርቶችን ይፈልጉ...' : 'Search for health guides...'}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-teal-500"
          />
        </div>

        {/* Categories Pills */}
        <div className="flex flex-wrap gap-1.5 md:col-span-2 justify-start md:justify-end">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                activeCategory === cat.id
                  ? 'bg-teal-600 text-white'
                  : 'bg-slate-50 text-slate-650 hover:bg-slate-100 text-slate-700'
              }`}
            >
              {language === 'am' ? cat.am : cat.en}
            </button>
          ))}
        </div>
      </div>

      {/* Articles list */}
      {filteredArticles.length === 0 ? (
        <div className="py-12 bg-white rounded-2xl border border-slate-100 text-center text-slate-500">
          <HeartPulse size={36} className="mx-auto text-slate-300 mb-2" />
          <p className="text-sm font-semibold">
            {language === 'am' ? 'ምንም ትምህርት አልተገኘም' : 'No articles match your search criteria'}
          </p>
          <p className="text-xs text-slate-400 mt-1">
            {language === 'am' ? 'እባክዎን ሌላ ቁልፍ ቃል በመጠቀም ይሞክሩ።' : 'Try searching for other keywords like "nutrition", "LMP", or "bleeding".'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredArticles.map((article) => {
            const isExpanded = expandedArticleId === article.id;
            return (
              <div 
                key={article.id}
                className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-3 hover:border-slate-200 transition-all"
              >
                <div className="flex flex-col md:flex-row justify-between md:items-center gap-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-3xs font-semibold uppercase bg-emerald-50 text-emerald-700 font-mono tracking-wide">
                      {article.category.replace('_', ' ')}
                    </span>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-slate-900 leading-tight">
                    {language === 'am' ? article.titleAm : article.title}
                  </h3>
                  <p className="text-sm text-slate-600 mt-1">
                    {language === 'am' ? article.summaryAm : article.summary}
                  </p>
                </div>

                {/* Expanded text content */}
                {isExpanded && (
                  <div className="pt-4 border-t border-slate-50 space-y-4 animate-fade-in text-slate-800 text-sm">
                    {/* Paragraph List */}
                    <div className="space-y-2.5">
                      {(language === 'am' ? article.contentAm : article.content).map((paragraph, pIdx) => (
                        <p key={pIdx} className="leading-relaxed">
                          {paragraph}
                        </p>
                      ))}
                    </div>

                    {/* Checkpoints or Tips */}
                    {article.tips && article.tips.length > 0 && (
                      <div className="bg-teal-50/50 border border-teal-100 p-4 rounded-xl space-y-2">
                        <h4 className="font-bold text-teal-950 flex items-center gap-1.5 text-xs uppercase tracking-wider">
                          <Sparkles size={14} className="text-teal-600" />
                          {language === 'am' ? 'ዋና ዋና የጤና ምክሮች' : 'Key Health Takeaways'}
                        </h4>
                        <ul className="space-y-1.5 pl-1">
                          {(language === 'am' ? article.tipsAm : article.tips).map((tip, tIdx) => (
                            <li key={tIdx} className="text-xs text-teal-900 flex gap-2 items-start font-medium leading-relaxed">
                              <span className="text-teal-600">•</span>
                              <span>{tip}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                {/* Expand / Collapse Actions */}
                <div className="flex justify-end pt-2">
                  <button
                    onClick={() => toggleExpand(article.id)}
                    className="text-xs font-bold text-teal-600 bg-teal-50 hover:bg-teal-100 py-1.5 px-3 rounded-lg transition-colors flex items-center gap-1"
                  >
                    {isExpanded ? (
                      <>
                        <span>{language === 'am' ? 'ትምህርት አሳንስ' : 'Collapse Details'}</span>
                        <ChevronUp size={14} />
                      </>
                    ) : (
                      <>
                        <span>{language === 'am' ? 'ሙሉ ትምህርት አንብብ' : 'Read Full Lesson'}</span>
                        <ChevronDown size={14} />
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
