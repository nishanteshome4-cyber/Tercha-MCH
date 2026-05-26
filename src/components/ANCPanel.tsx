import React, { useState, useEffect } from 'react';
import { MotherProfile, ANCContact, Language } from '../types';
import { Calendar, CheckCircle, FileText, PlusCircle, AlertTriangle, Eye, Activity, ChevronLeft, ChevronRight, CalendarDays, MessageSquare, Smartphone, Bell, X, Send, Copy } from 'lucide-react';
import { formatDateBothSystems, getEthiopianDate } from '../utils/ethiopianCalendar';

interface ANCPanelProps {
  language: Language;
  profile: MotherProfile;
  saveProfile: (p: MotherProfile) => void;
}

const defaultANCContacts: ANCContact[] = [
  { contactNumber: 1, recommendedWeeks: 12, completed: false, ironFolateTaken: false },
  { contactNumber: 2, recommendedWeeks: 20, completed: false, ironFolateTaken: false },
  { contactNumber: 3, recommendedWeeks: 26, completed: false, ironFolateTaken: false },
  { contactNumber: 4, recommendedWeeks: 30, completed: false, ironFolateTaken: false },
  { contactNumber: 5, recommendedWeeks: 34, completed: false, ironFolateTaken: false },
  { contactNumber: 6, recommendedWeeks: 36, completed: false, ironFolateTaken: false },
  { contactNumber: 7, recommendedWeeks: 38, completed: false, ironFolateTaken: false },
  { contactNumber: 8, recommendedWeeks: 40, completed: false, ironFolateTaken: false },
];

export default function ANCPanel({ language, profile, saveProfile }: ANCPanelProps) {
  const [contacts, setContacts] = useState<ANCContact[]>([]);
  const [gestationalWeeks, setGestationalWeeks] = useState<number | null>(null);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  
  // Form input states
  const [visitingDate, setVisitingDate] = useState('');
  const [weight, setWeight] = useState('');
  const [bp, setBp] = useState('');
  const [hb, setHb] = useState('');
  const [tookIFA, setTookIFA] = useState(false);
  const [notes, setNotes] = useState('');

  // SMS scheduling states
  const [activeSmsContact, setActiveSmsContact] = useState<number | null>(null);
  const [showSmsSimulation, setShowSmsSimulation] = useState(false);
  const [customSmsText, setCustomSmsText] = useState('');
  const [copied, setCopied] = useState(false);

  const handleCopyToClipboard = () => {
    if (customSmsText) {
      navigator.clipboard.writeText(customSmsText);
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
      }, 2000);
    }
  };

  // NEW: Interactive ANC Visual Calendar states
  const [currentCalendarDate, setCurrentCalendarDate] = useState<Date>(new Date());
  const [selectedCalendarDay, setSelectedCalendarDay] = useState<Date | null>(new Date());

  // Auto-draft SMS body based on contact and profile details
  useEffect(() => {
    if (activeSmsContact !== null && profile.name) {
      const matchContact = contacts.find(c => c.contactNumber === activeSmsContact);
      if (matchContact) {
        const targetDate = calculateTargetDate(matchContact.recommendedWeeks);
        const amMsg = `ሰላም ወ/ሮ ${profile.name}፤ የእርስዎ የንክኪ ${activeSmsContact} የቅድመ ወልድ (ANC) ክትትል ቀን በ ${targetDate} ደርሷል። እባክዎን በታርጫ ከተማ ክሊኒክ ጤና ጣቢያ (ቀበሌ ${profile.kebele || '-'}) በመገኘት ክትትልዎን ያድርጉ። የታርጫ ጤና መምሪያ።`;
        const enMsg = `Dear Mrs. ${profile.name}, your WHO ANC contact #${activeSmsContact} is scheduled on ${targetDate}. Please visit Tercha City Health Center (Kebele ${profile.kebele || '-'}). Stay healthy!`;
        setCustomSmsText(language === 'am' ? amMsg : enMsg);
      }
    }
  }, [activeSmsContact, profile, language, contacts]);

  // Load log data
  useEffect(() => {
    const saved = localStorage.getItem('tercha_anc_contacts');
    if (saved) {
      try {
        setContacts(JSON.parse(saved));
      } catch (e) {
        setContacts(defaultANCContacts);
      }
    } else {
      setContacts(defaultANCContacts);
    }
  }, []);

  // Calculate Gestational Age based on LMP
  useEffect(() => {
    if (profile.lmp) {
      const lmpDate = new Date(profile.lmp);
      const today = new Date();
      const diffTime = Math.abs(today.getTime() - lmpDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      const weeks = Math.floor(diffDays / 7);
      setGestationalWeeks(weeks <= 42 ? weeks : null);
    } else {
      setGestationalWeeks(null);
    }
  }, [profile.lmp]);

  // Set initial calendar view to next active ANC checkup, or today based on LMP setting
  useEffect(() => {
    if (profile.lmp) {
      let activeContacts = contacts;
      if (contacts.length === 0) {
        const saved = localStorage.getItem('tercha_anc_contacts');
        if (saved) {
          try {
            activeContacts = JSON.parse(saved);
          } catch (e) {
            activeContacts = defaultANCContacts;
          }
        } else {
          activeContacts = defaultANCContacts;
        }
      }
      const upcoming = activeContacts.find(c => !c.completed);
      if (upcoming) {
        const d = new Date(profile.lmp);
        d.setDate(d.getDate() + (upcoming.recommendedWeeks * 7));
        setCurrentCalendarDate(d);
        setSelectedCalendarDay(d);
      } else {
        const today = new Date();
        setCurrentCalendarDate(today);
        setSelectedCalendarDay(today);
      }
    } else {
      const today = new Date();
      setCurrentCalendarDate(today);
      setSelectedCalendarDay(today);
    }
  }, [profile.lmp]);

  const saveContacts = (updated: ANCContact[]) => {
    setContacts(updated);
    localStorage.setItem('tercha_anc_contacts', JSON.stringify(updated));
  };

  const calculateTargetDate = (weeksNeeded: number): string => {
    if (!profile.lmp) return '';
    const lmpDate = new Date(profile.lmp);
    lmpDate.setDate(lmpDate.getDate() + (weeksNeeded * 7));
    return formatDateBothSystems(lmpDate, language);
  };

  const handleSaveContactRecord = (index: number) => {
    const updated = [...contacts];
    updated[index] = {
      ...updated[index],
      completed: true,
      visitedDate: visitingDate || new Date().toISOString().split('T')[0],
      weight: weight ? `${weight} kg` : undefined,
      bp: bp || undefined,
      hbLevel: hb ? `${hb} g/dL` : undefined,
      ironFolateTaken: tookIFA,
      notes: notes || undefined
    };
    saveContacts(updated);
    setEditingIndex(null);
    // Reset states
    setVisitingDate('');
    setWeight('');
    setBp('');
    setHb('');
    setTookIFA(false);
    setNotes('');
  };

  const handleResetRecord = (index: number) => {
    const updated = [...contacts];
    updated[index] = {
      contactNumber: updated[index].contactNumber,
      recommendedWeeks: updated[index].recommendedWeeks,
      completed: false,
      ironFolateTaken: false
    };
    saveContacts(updated);
  };

  const handleEditRecord = (index: number) => {
    const c = contacts[index];
    setVisitingDate(c.visitedDate || new Date().toISOString().split('T')[0]);
    setWeight(c.weight ? c.weight.replace(' kg', '') : '');
    setBp(c.bp || '');
    setHb(c.hbLevel ? c.hbLevel.replace(' g/dL', '') : '');
    setTookIFA(c.ironFolateTaken || false);
    setNotes(c.notes || '');
    setEditingIndex(index);
  };

  // Checklists for pregnancy danger signs
  const dangerSigns = [
    { am: "ከባድ የማህፀን ደም መፍሰስ", en: "Severe vaginal bleeding" },
    { am: "ከፍተኛ ራስ ምታት እና የእይታ ብዥታ", en: "Severe headache and blurred vision" },
    { am: "ድንገተኛ የእግር፣ የፊትና የአጅ ማበጥ", en: "Sudden swelling of hands, face, or feet" },
    { am: "ከፍተኛ የሆድ ህመም ወይም ቁርጠት", en: "Severe abdominal pain or cramping" },
    { am: "ከፍተኛ ትኩሳት እና ብርድ ማለቱ", en: "High fever and chills" },
    { am: "የጽንሱ እንቅስቃሴ መቀነስ ወይም መቆም (ከ6 ወር በኋላ)", en: "Reduced or absent fetal movement" },
    { am: "ድንገተኛ ፈሳሽ ከማህፀን መፍሰስ", en: "Sudden gush of fluid from vagina (water breaking early)" }
  ];

  // Gregorian Days and Months mappings for Interactive visual calendar
  const monthNamesEn = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const monthNamesAm = [
    "ጃንዋሪ (ጥር/የካቲት)", "ፌብሩዋሪ (የካቲት/መጋቢት)", "ማርች (መጋቢት/ሚያዝያ)", "ኤፕሪል (ሚያዝያ/ግንቦት)", "ሜይ (ግንቦት/ሰኔ)", "ጁን (ሰኔ/ሐምሌ)",
    "ጁላይ (ሐምሌ/ነሐሴ)", "ኦገስት (ነሐሴ/መስከረም)", "ሴፕቴምበር (መስከረም/ጥቅምት)", "ኦክቶበር (ጥቅምት/ህዳር)", "ኖቬምበር (ህዳር/ታህሳስ)", "ዲሴምበር (ታህሳስ/ጥር)"
  ];
  const dayNamesEn = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const dayNamesAm = ["እሁድ", "ሰኞ", "ማክሰ", "ረቡዕ", "ሐሙስ", "አርብ", "ቅዳሜ"];

  const handlePrevMonth = () => {
    setCurrentCalendarDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentCalendarDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const year = currentCalendarDate.getFullYear();
  const month = currentCalendarDate.getMonth();

  // Number of days in the current month
  const totalDaysInMonth = new Date(year, month + 1, 0).getDate();
  // First day of week index (0 - Sunday, etc)
  const firstDayIndex = new Date(year, month, 1).getDay();

  // Days from previous month to pad the grid start
  const prevMonthTotalDays = new Date(year, month, 0).getDate();
  const prevMonthDays = Array.from({ length: firstDayIndex }, (_, i) => {
    const dayVal = prevMonthTotalDays - firstDayIndex + i + 1;
    return { day: dayVal, isCurrentMonth: false, date: new Date(year, month - 1, dayVal) };
  });

  // Current month days
  const currentMonthDays = Array.from({ length: totalDaysInMonth }, (_, i) => {
    const dayVal = i + 1;
    return { day: dayVal, isCurrentMonth: true, date: new Date(year, month, dayVal) };
  });

  // Days from next month to pad the grid end (up to multiple of 7, say 42 cells total)
  const totalCellsSoFar = prevMonthDays.length + currentMonthDays.length;
  const remainingCells = 42 - totalCellsSoFar;
  const nextMonthDays = Array.from({ length: remainingCells }, (_, i) => {
    const dayVal = i + 1;
    return { day: dayVal, isCurrentMonth: false, date: new Date(year, month + 1, dayVal) };
  });

  const allCalendarDays = [...prevMonthDays, ...currentMonthDays, ...nextMonthDays];

  const recommendedVisits = contacts.map(c => {
    if (!profile.lmp) return null;
    const d = new Date(profile.lmp);
    d.setDate(d.getDate() + (c.recommendedWeeks * 7));
    return {
      contactNumber: c.contactNumber,
      recommendedWeeks: c.recommendedWeeks,
      date: d,
      completed: c.completed
    };
  }).filter(Boolean) as { contactNumber: number; recommendedWeeks: number; date: Date; completed: boolean }[];

  const isSameDay = (d1: Date, d2: Date) => {
    return d1.getFullYear() === d2.getFullYear() &&
           d1.getMonth() === d2.getMonth() &&
           d1.getDate() === d2.getDate();
  };

  const getRecommendationForDate = (cellDate: Date) => {
    return recommendedVisits.find(v => 
      v.date.getFullYear() === cellDate.getFullYear() &&
      v.date.getMonth() === cellDate.getMonth() &&
      v.date.getDate() === cellDate.getDate()
    );
  };

  const handleJumpToRange = (weeks: number, dateObj: Date) => {
    setCurrentCalendarDate(dateObj);
    setSelectedCalendarDay(dateObj);
  };

  return (
    <div className="space-y-8" id="anc-panel">
      {/* Overview Head */}
      <div className="p-8 bg-[#E0F2F1] text-teal-950 rounded-[2.5rem] border-4 border-[#2DD4BF] flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-[8px_8px_0px_0px_#2DD4BF]">
        <div>
          <h2 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight uppercase">
            {language === 'am' ? 'የቅድመ ወልድ ክትትል (ANC)' : 'Antenatal Care (ANC) Companion'}
          </h2>
          <p className="text-sm mt-1.5 text-teal-900 max-w-xl font-semibold leading-relaxed">
            {language === 'am' 
              ? 'የእናቲቱና የጽንሱን እድገት ለመከታተል የዓለም ጤና ድርጅት (WHO) የአራትና የስምንት ጊዜ ክትትል መርሃግብርን በጥንቃቄ ተግባራዊ ያድርጉ።'
              : 'Use the standard 8 contacts recommended by WHO to ensure a healthy pregnancy journey for both mother and child.'}
          </p>
        </div>
        <div className="flex flex-col items-start md:items-end bg-white py-3 px-5 rounded-2xl border-2 border-[#14B8A6] shadow-sm shrink-0">
          <span className="text-[10px] font-black uppercase tracking-wider text-teal-600 font-mono">
            {language === 'am' ? 'የእርግዝና ሳምንት' : 'Pregnancy Progress'}
          </span>
          <span className="text-2xl font-black text-slate-900 mt-0.5">
            {gestationalWeeks !== null ? `${gestationalWeeks} ${language === 'am' ? 'ሳምንታት' : 'Weeks'}` : '--'}
          </span>
          {profile.lmp && (
            <span className="text-[10px] text-teal-700 mt-1 font-bold">
              LMP: <span className="font-mono bg-teal-50 px-1 py-0.5 rounded">{profile.lmp}</span>
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Contact list Timeline */}
        <div className="lg:col-span-8 space-y-4">
          
          {/* NEW: Interactive ANC Visual Calendar View */}
          <div className="bg-white p-6 sm:p-8 rounded-[2.5rem] border-4 border-black shadow-[8px_8px_0px_0px_rgba(139,92,246,1)] space-y-6">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b-4 border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-violet-100 text-violet-750 flex items-center justify-center border-2 border-black shadow-3xs">
                  <CalendarDays className="stroke-[2.5] text-violet-600" size={20} />
                </div>
                <div>
                  <h3 className="font-black text-slate-900 text-sm sm:text-base">
                    {language === 'am' ? 'የቅድመ ወልድ ቀጠሮዎች መቁጠሪያ' : 'Maternal ANC Appointment Planner'}
                  </h3>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-0.5">
                    {language === 'am' ? 'ከ LMP የሚሰላ አቀላጣፊ የቀን መቁጠሪያ' : 'Dynamic Care Calendar calculated from your LMP'}
                  </p>
                </div>
              </div>
              
              {profile.lmp && (
                <button
                  onClick={() => {
                    const upcoming = contacts.find(c => !c.completed);
                    if (upcoming) {
                      const d = new Date(profile.lmp);
                      d.setDate(d.getDate() + (upcoming.recommendedWeeks * 7));
                      setCurrentCalendarDate(d);
                      setSelectedCalendarDay(d);
                    } else {
                      setCurrentCalendarDate(new Date());
                      setSelectedCalendarDay(new Date());
                    }
                  }}
                  className="text-[11px] font-black uppercase tracking-wider text-violet-750 bg-violet-50 hover:bg-violet-100 border-2 border-violet-200 px-3 py-1.5 rounded-xl transition-all"
                >
                  {language === 'am' ? 'ወደ ቀጣዩ ቀጠሮ ሂድ' : 'Jump to Next Checkup'}
                </button>
              )}
            </div>

            {!profile.lmp ? (
              <div className="py-8 text-center text-slate-500 bg-[#FCFBF4] rounded-2xl border-2 border-dashed border-slate-300">
                <AlertTriangle className="mx-auto text-amber-500 mb-2" size={24} />
                <p className="text-xs font-bold leading-relaxed max-w-sm mx-auto">
                  {language === 'am'
                    ? 'ቀጠሮ መቁጠሪያዎን ለማየት እባክዎ አስቀድመው በመገለጫ ገጽ ላይ የ LMP ቀንዎን ያስገቡ።'
                    : 'LMP not set. Please set your LMP in the Profile tab to render your automated appointment calendar.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* 1. Calendar grid col-span-7 */}
                <div className="lg:col-span-7 space-y-4">
                  {/* Month Title & Toggles */}
                  <div className="flex items-center justify-between bg-slate-50 p-2.5 rounded-2xl border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                    <button
                      onClick={handlePrevMonth}
                      className="p-1.5 hover:bg-slate-200 rounded-lg transition-all border border-transparent hover:border-black"
                    >
                      <ChevronLeft size={18} className="font-bold text-slate-900" />
                    </button>
                    
                    <div className="text-center">
                      <h4 className="font-black text-xs sm:text-sm text-slate-950 leading-tight">
                        {language === 'am' ? monthNamesAm[month] : monthNamesEn[month]} {year}
                      </h4>
                      <p className="text-[8px] text-slate-400 font-extrabold mt-0.5 tracking-wide">
                        {language === 'am' ? 'የኢትዮጵያ ወር ማመሳከሪያ በቅንፍ ውስጥ' : 'Gregorian dates with local seasonal ranges'}
                      </p>
                    </div>

                    <button
                      onClick={handleNextMonth}
                      className="p-1.5 hover:bg-slate-200 rounded-lg transition-all border border-transparent hover:border-black"
                    >
                      <ChevronRight size={18} className="font-bold text-slate-900" />
                    </button>
                  </div>

                  {/* The Grid */}
                  <div className="border-2 border-black bg-[#FCFBF4] p-3.5 rounded-[1.8rem] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                    {/* Weekday Row */}
                    <div className="grid grid-cols-7 gap-1 text-center mb-1.5">
                      {(language === 'am' ? dayNamesAm : dayNamesEn).map((day, dIdx) => (
                        <span key={dIdx} className="text-[10px] font-black text-slate-400 uppercase tracking-wider py-1">
                          {day}
                        </span>
                      ))}
                    </div>

                    {/* Days Grid */}
                    <div className="grid grid-cols-7 gap-1">
                      {allCalendarDays.map((dayObj, cellIdx) => {
                        const isTodayVal = isSameDay(dayObj.date, new Date());
                        const recommendation = getRecommendationForDate(dayObj.date);
                        const isSelected = selectedCalendarDay && isSameDay(dayObj.date, selectedCalendarDay);
                        
                        let cellClass = "h-10 sm:h-11 border border-slate-150 rounded-xl relative flex flex-col items-center justify-center text-xs transition-all font-black cursor-pointer ";
                        
                        if (!dayObj.isCurrentMonth) {
                          cellClass += "text-slate-300 bg-slate-50/25 ";
                        } else {
                          cellClass += "text-slate-850 ";
                        }
                        
                        if (isTodayVal) {
                          cellClass += "ring-2 ring-teal-500 border-teal-500 ";
                        }
                        
                        if (isSelected) {
                          cellClass += "border-black bg-violet-50 text-violet-950 shadow-[2px_2px_0px_0px_rgba(139,92,246,1)] z-10 scale-[1.03] ";
                        } else if (recommendation) {
                          if (recommendation.completed) {
                            cellClass += "bg-emerald-50 text-emerald-950 border-emerald-500 shadow-[3px_3px_0px_0px_rgba(16,185,129,1)] hover:scale-[1.02] ";
                          } else {
                            cellClass += "bg-amber-50 text-amber-950 border-amber-500 shadow-[3px_3px_0px_0px_rgba(245,158,11,1)] hover:scale-[1.02] ";
                          }
                        } else {
                          cellClass += "bg-white hover:bg-slate-50 ";
                        }

                        return (
                          <div 
                            key={cellIdx}
                            onClick={() => setSelectedCalendarDay(dayObj.date)}
                            className={cellClass}
                          >
                            <span className={`text-[10px] sm:text-xs font-black ${isSelected ? 'text-violet-750' : ''}`}>
                              {dayObj.day}
                            </span>
                            
                            {/* ANC Flag Badge */}
                            {recommendation && (
                              <span className={`text-[8px] font-black px-1.5 py-0.5 rounded absolute bottom-1 ${
                                recommendation.completed ? 'bg-emerald-600 text-white' : 'bg-amber-500 text-white animate-pulse'
                              }`}>
                                ANC {recommendation.contactNumber}
                              </span>
                            )}

                            {/* Tiny dot index indicating selected */}
                            {isSelected && !recommendation && (
                              <span className="w-1 h-1 rounded-full bg-violet-600 block absolute bottom-1"></span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Legend */}
                  <div className="flex flex-wrap gap-3 px-1 text-[9px] sm:text-[10px] font-bold text-slate-500">
                    <div className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded bg-amber-50 border border-amber-400 block shadow-[1px_1px_0px_0px_rgba(245,158,11,1)]"></span>
                      <span>{language === 'am' ? 'የታሰበ ቀጠሮ' : 'Suggested Checkup'}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded bg-emerald-50 border border-emerald-400 block shadow-[1px_1px_0px_0px_rgba(16,185,129,1)]"></span>
                      <span>{language === 'am' ? 'የተጎበኘ' : 'Completed Visit'}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded bg-violet-50 border border-black block shadow-[1px_1px_0px_0px_rgba(139,92,246,1)]"></span>
                      <span>{language === 'am' ? 'የተመረጠ ቀን' : 'Selected'}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded bg-white border border-teal-500 block"></span>
                      <span>{language === 'am' ? 'ዛሬ' : 'Today'}</span>
                    </div>
                  </div>
                </div>

                {/* 2. Selection Detail & Fast jumper list col-span-5 */}
                <div className="lg:col-span-5 space-y-4 flex flex-col justify-between">
                  {/* Day Details Card */}
                  <div className="bg-[#FAF9F6] border-2 border-slate-900 p-4 rounded-2xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex-1 min-h-[160px] flex flex-col justify-between">
                    <div>
                      <h4 className="text-[10px] uppercase font-black text-slate-400 tracking-wider flex items-center gap-1.5">
                        <CalendarDays size={12} className="text-violet-500" />
                        {language === 'am' ? 'የቀን መረጃ ማሳያ' : 'Date Inspector'}
                      </h4>
                      
                      {selectedCalendarDay ? (() => {
                        const recommendation = getRecommendationForDate(selectedCalendarDay);
                        const formattedSelected = formatDateBothSystems(selectedCalendarDay, language);

                        return (
                          <div className="mt-3">
                            <p className="text-xs font-black text-slate-800 leading-snug">
                              {formattedSelected}
                            </p>
                            
                            {recommendation ? (
                              <div className="mt-2 text-left bg-white border-2 border-black p-3 rounded-xl shadow-[2px_2px_0px_0px_rgba(245,158,11,1)] space-y-2">
                                <div className="flex justify-between items-center">
                                  <span className="text-[9px] font-black bg-amber-500 text-white px-2 py-0.5 rounded-md uppercase">
                                    {language === 'am' ? `ንክኪ ${recommendation.contactNumber}` : `ANC Contact ${recommendation.contactNumber}`}
                                  </span>
                                  <span className="text-[9px] font-bold text-slate-500">
                                    {language === 'am' ? `በ ${recommendation.recommendedWeeks}ኛው ሳምንት` : `Week ${recommendation.recommendedWeeks}`}
                                  </span>
                                </div>
                                <p className="text-[11px] font-bold text-slate-800 leading-relaxed">
                                  {language === 'am' 
                                    ? `የቅድመ ወልድ (${recommendation.recommendedWeeks} ሳምንት) ክትትልዎን በታርጫ ጤና ጣቢያ ያድርጉ።` 
                                    : `Routine medical check at Tercha Town Health Center for your Week ${recommendation.recommendedWeeks} program.`
                                  }
                                </p>
                                
                                {recommendation.completed ? (
                                  <div className="bg-emerald-50 text-emerald-800 p-2 rounded-lg text-[10px] font-black flex items-center gap-1">
                                    <CheckCircle size={10} className="text-emerald-600 fill-white" />
                                    <span>{language === 'am' ? 'ክትትሉ ተመዝግቧል!' : 'Already logged!'}</span>
                                  </div>
                                ) : (
                                  <p className="text-[10px] text-teal-700 font-extrabold flex items-center gap-1.5 pt-1 border-t border-slate-100">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#14B8A6] animate-pulse"></span>
                                    <span>{language === 'am' ? 'ሲጎበኙ ከታች ይመዝግቡት' : 'Log this visit in the list below.'}</span>
                                  </p>
                                )}
                              </div>
                            ) : (
                              <div className="mt-3 bg-white p-3 rounded-xl border border-slate-200 text-xs text-slate-500 font-semibold space-y-1">
                                <p>
                                  {language === 'am' 
                                    ? 'በዚህ ቀን ቅድመ-ውሳኔ የተደረገ የሕክምና ቀጠሮ የለም። ጤናማ የአኗኗር ዘይቤን ይቀጥሉ።'
                                    : 'No standard WHO appointments projected on this day. Maintain healthy nutrition.'
                                  }
                                </p>
                              </div>
                            )}
                          </div>
                        );
                      })() : (
                        <p className="text-xs text-slate-400 mt-4 font-bold">
                          {language === 'am' ? 'ለመረጃ ቀን ይምረጡ' : 'Click any calendar day to inspect.'}
                        </p>
                      )}
                    </div>

                    {/* ANC Calendar Jumpers list */}
                    <div className="border-t border-slate-250 pt-2.5 mt-3">
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-2">
                        {language === 'am' ? 'ቀጥታ መዝለል (8ቱ ንክኪዎች)' : 'Quick Jump to Schedule Month'}
                      </span>
                      <div className="grid grid-cols-4 gap-1">
                        {contacts.map((c, cIdx) => {
                          if (!profile.lmp) return null;
                          const d = new Date(profile.lmp);
                          d.setDate(d.getDate() + (c.recommendedWeeks * 7));
                          
                          const isSelected = selectedCalendarDay && isSameDay(d, selectedCalendarDay);

                          return (
                            <button
                              key={cIdx}
                              type="button"
                              onClick={() => handleJumpToRange(c.recommendedWeeks, d)}
                              className={`p-1 text-center rounded-lg border text-[9px] font-black transition-all ${
                                isSelected
                                  ? 'bg-violet-650 text-white border-black shadow-xs'
                                  : c.completed
                                    ? 'bg-emerald-50 text-emerald-800 border-emerald-350 hover:bg-emerald-100'
                                    : 'bg-white hover:bg-slate-100 text-slate-800 border-slate-250 hover:border-black'
                              }`}
                            >
                              C{c.contactNumber}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="bg-white p-8 rounded-[2.5rem] border-4 border-[#2DD4BF] shadow-[8px_8px_0px_0px_#2DD4BF]">
            <h3 className="font-black text-slate-900 border-b-4 border-slate-100 pb-3.5 flex items-center gap-2 text-lg">
              <Calendar className="text-[#14B8A6]" size={22} />
              {language === 'am' ? 'የቅድመ ወልድ ንክኪዎች መርሐግብር (8ቱ ክሊኒካዊ ቀጠሮዎች)' : 'WHO Recommended ANC Timeline (8 Contacts)'}
            </h3>

            {!profile.lmp ? (
              <div className="py-12 text-center text-slate-500">
                <AlertTriangle className="mx-auto text-[#FBBF24] mb-3 animate-bounce" size={32} />
                <p className="text-sm font-bold max-w-md mx-auto leading-relaxed">
                  {language === 'am' 
                    ? 'መርሃግብርዎን ለይተው ለማወቅ በመገለጫ ገጽ ላይ የመጨረሻ ክፍለ ጊዜዎን (LMP) ቀን ያስገቡ።' 
                    : 'Please configure your Last Menstrual Period (LMP) in the Profile tab to calculate your personalized appointment dates.'}
                </p>
              </div>
            ) : (
              <div className="mt-6 relative pl-4 border-l-4 border-teal-100 space-y-6">
                {contacts.map((contact, idx) => {
                  const targetDateStr = calculateTargetDate(contact.recommendedWeeks);
                  const isMatchGest = gestationalWeeks !== null && gestationalWeeks >= (contact.recommendedWeeks - 2) && gestationalWeeks <= (contact.recommendedWeeks + 2);
                  
                  return (
                    <div key={idx} className="relative group pl-6">
                      {/* Timeline dot */}
                      <div className={`absolute -left-[30px] top-1 flex items-center justify-center w-6 h-6 rounded-full border-2 ${
                        contact.completed 
                          ? 'bg-teal-500 border-slate-950 text-white' 
                          : isMatchGest
                            ? 'bg-amber-100 border-amber-500 text-amber-600 animate-pulse'
                            : 'bg-white border-teal-200 text-teal-300'
                      }`}>
                        {contact.completed && <CheckCircle size={12} className="fill-current text-white" />}
                      </div>

                      {/* Content Card */}
                      <div className={`p-5 rounded-2xl border-2 transition-all ${
                        contact.completed 
                          ? 'bg-slate-50 border-slate-200' 
                          : isMatchGest
                            ? 'bg-amber-50 border-amber-300 ring-2 ring-amber-500/10'
                            : 'bg-white border-slate-150 hover:border-slate-350'
                      }`}>
                        <div className="flex flex-col md:flex-row justify-between md:items-center gap-3">
                          <div>
                            <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-black bg-teal-50 text-teal-700 font-mono">
                              {language === 'am' ? `ንክኪ ${contact.contactNumber}` : `Contact ${contact.contactNumber}`}
                            </span>
                            <span className="ml-3 text-xs text-slate-500 font-bold">
                              {language === 'am' ? `በ ${contact.recommendedWeeks}ኛው ሳምንት` : `At ${contact.recommendedWeeks} Weeks`}
                            </span>
                            
                            <h4 className="font-black text-slate-900 mt-2">
                              {language === 'am' 
                                ? `የቅድመ ወልድ ጉብኝት - ${contact.recommendedWeeks} ሳምንት`
                                : `Antenatal Visit - Week ${contact.recommendedWeeks}`}
                            </h4>
                            {targetDateStr && (
                              <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                                <span className="font-mono text-teal-700 font-bold">
                                  {language === 'am' ? 'ግምታዊ ቀን: ' : 'Suggested Date: '} {targetDateStr}
                                </span>
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-2 justify-end flex-wrap">
                            {contact.completed ? (
                              <button 
                                onClick={() => handleEditRecord(idx)}
                                className="text-xs font-semibold text-teal-600 bg-teal-50 hover:bg-teal-150 py-1.5 px-3 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                              >
                                <Eye size={12} />
                                {language === 'am' ? 'ዝርዝር አሳይ' : 'View Record'}
                              </button>
                            ) : (
                              <>
                                <button 
                                  onClick={() => setActiveSmsContact(contact.contactNumber)}
                                  className="text-xs font-black text-violet-700 bg-violet-50 hover:bg-violet-100 border border-violet-200 py-1.5 px-3 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                                  title={language === 'am' ? 'የቀጠሮ አስታዋሽ በስልክ ለመላክ' : 'Send Appointment SMS Reminder'}
                                >
                                  <MessageSquare size={12} />
                                  <span>{language === 'am' ? 'SMS ላክ' : 'SMS Reminder'}</span>
                                </button>
                                <button 
                                  onClick={() => handleEditRecord(idx)}
                                  className="text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 py-1.5 px-3 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                                >
                                  <PlusCircle size={12} />
                                  {language === 'am' ? 'ውሂብ መዝግብ' : 'Log Visit'}
                                </button>
                              </>
                            )}
                          </div>
                        </div>

                        {/* If visited details exist, summarize them */}
                        {contact.completed && (
                          <div className="mt-3 bg-white p-3 rounded-lg border border-slate-100 text-xs text-slate-600 grid grid-cols-2 md:grid-cols-4 gap-2">
                            <div>
                              <p className="text-slate-400">{language === 'am' ? 'የጉብኝት ቀን' : 'Visit Date'}</p>
                              <p className="font-bold text-slate-800">{contact.visitedDate}</p>
                            </div>
                            <div>
                              <p className="text-slate-400">{language === 'am' ? 'የእናት ክብደት' : 'Maternal Weight'}</p>
                              <p className="font-bold text-slate-800">{contact.weight || '-'}</p>
                            </div>
                            <div>
                              <p className="text-slate-400">{language === 'am' ? 'የደም ግፊት' : 'Blood Pressure'}</p>
                              <p className="font-bold text-slate-800">{contact.bp || '-'}</p>
                            </div>
                            <div>
                              <p className="text-slate-400">{language === 'am' ? 'የብረት እንክብል' : 'Iron/Folate (IFA)'}</p>
                              <p className={`font-bold ${contact.ironFolateTaken ? 'text-teal-600' : 'text-slate-400'}`}>
                                {contact.ironFolateTaken 
                                  ? (language === 'am' ? 'ተወስዷል' : 'Received') 
                                  : (language === 'am' ? 'አልተወሰደም' : 'Not taken')}
                              </p>
                            </div>
                            {contact.notes && (
                              <div className="col-span-2 md:col-span-4 border-t-2 border-slate-100 pt-2 mt-1.5 leading-relaxed font-semibold">
                                <p className="text-slate-400">{language === 'am' ? 'ማስታወሻ' : 'Notes'}</p>
                                <p className="italic text-slate-700">{contact.notes}</p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Info panel + editing modals */}
        <div className="lg:col-span-4 space-y-6">
          {/* Modal / Inline editor */}
          {editingIndex !== null && (
            <div className="bg-white border-4 border-black p-6 rounded-[2.2rem] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] space-y-4">
              <div className="flex justify-between items-center border-b-2 border-slate-100 pb-2">
                <h4 className="font-black text-slate-900 text-sm">
                  {language === 'am' 
                    ? `ንክኪ ${contacts[editingIndex].contactNumber} ዝርዝር መዝገብ` 
                    : `Log Visit Details for Contact ${contacts[editingIndex].contactNumber}`}
                </h4>
                <button 
                  onClick={() => setEditingIndex(null)}
                  className="text-xs font-black text-slate-400 hover:text-black"
                >
                  {language === 'am' ? 'ዝጋ' : 'Cancel'}
                </button>
              </div>

              <div className="space-y-4 text-sm font-semibold">
                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1.5">
                    {language === 'am' ? 'የጉብኝት ቀን (የጤና ጣቢያ የመጡበት)' : 'Visited Date'}
                  </label>
                  <input 
                    type="date"
                    value={visitingDate}
                    onChange={(e) => setVisitingDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border-2 border-black bg-white text-slate-800 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-black text-slate-700 mb-1.5">
                      {language === 'am' ? 'ክብደት (kg)' : 'Weight (kg)'}
                    </label>
                    <input 
                      type="number"
                      step="0.1"
                      placeholder="e.g. 62"
                      value={weight}
                      onChange={(e) => setWeight(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border-2 border-black bg-white text-slate-800 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-slate-700 mb-1.5">
                      {language === 'am' ? 'የደም ግፊት' : 'BP (mmHg)'}
                    </label>
                    <input 
                      type="text"
                      placeholder="e.g. 115/75"
                      value={bp}
                      onChange={(e) => setBp(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border-2 border-black bg-white text-slate-800 text-xs font-mono font-bold focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2">
                  <div>
                    <label className="block text-xs font-black text-slate-700 mb-1.5">
                      {language === 'am' ? 'የሂሞግሎቢን መጠን (Hb)' : 'Hemoglobin (g/dL)'}
                    </label>
                    <input 
                      type="number"
                      step="0.1"
                      placeholder="e.g. 12"
                      value={hb}
                      onChange={(e) => setHb(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border-2 border-black bg-white text-slate-800 text-xs font-semibold focus:outline-none"
                    />
                  </div>
                  <div className="flex items-center pt-2">
                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input 
                        type="checkbox"
                        checked={tookIFA}
                        onChange={(e) => setTookIFA(e.target.checked)}
                        className="rounded border-2 border-black text-[#2DD4BF] focus:ring-[#14B8A6] w-4.5 h-4.5"
                      />
                      <span className="text-xs font-black text-slate-850">
                        {language === 'am' ? 'የብረት እንክብል ወስጃለሁ' : 'Received IFA Pills'}
                      </span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1.5">
                    {language === 'am' ? 'የጤና ባለሙያ ማሳሰቢያ / ተጨማሪ ማስታወሻ' : 'Professional Advice / Notes'}
                  </label>
                  <textarea 
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={language === 'am' ? 'ለምሳሌ፡ የብረት እንክብል በቀን አንድ ጊዜ መውሰድ፣ በቂ አመጋገብ' : 'Write down what the clinic told you...'}
                    className="w-full px-3 py-2 rounded-xl border-2 border-black bg-white text-slate-850 text-xs font-semibold focus:outline-none"
                  />
                </div>

                <div className="flex gap-2.5 pt-2">
                  <button 
                    onClick={() => handleSaveContactRecord(editingIndex)}
                    className="flex-1 text-center font-black text-xs text-white bg-slate-900 border-b-4 border-black py-3 rounded-full hover:bg-black transition-all shadow-[2px_2px_0px_0px_rgba(45,212,191,1)]"
                  >
                    {language === 'am' ? 'መዝግብ' : 'Save Record'}
                  </button>
                  {contacts[editingIndex].completed && (
                    <button 
                      onClick={() => { if (confirm(language === 'am' ? 'መረጃውን ማጥፋት እርግጠኛ ኖት?' : 'Reset this record?')) handleResetRecord(editingIndex); }}
                      className="text-center font-black text-xs text-rose-600 bg-rose-50 border-2 border-[#FB7185] hover:bg-rose-100 py-3 px-4 rounded-full transition-all"
                    >
                      {language === 'am' ? 'አጥፋ' : 'Reset'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Danger Signs Checklist */}
          <div className="bg-white border-4 border-[#FB7185] p-6 rounded-[2.5rem] shadow-[8px_8px_0px_0px_#FB7185] space-y-4">
            <h3 className="font-black text-rose-950 flex items-center gap-2 text-md">
              <AlertTriangle className="text-rose-600 animate-bounce" size={20} />
              {language === 'am' ? 'በእርግዝና ወቅት አስጊ ምልክቶች!' : 'Pregnancy Danger Signs!'}
            </h3>
            <p className="text-xs text-rose-800 font-bold leading-relaxed">
              {language === 'am'
                ? 'እነዚህን ምልክቶች ካዩ በአስቸኳይ በአቅራቢያዎ ወደሚገኝ የጤና ተቋም ይሂዱ ወይም ጤና ጣቢያ ይደውሉ። ፈጽሞ ዝም ብለው አይጠብቁ!'
                : 'If you experience any of these symptoms, go immediately to your nearest health facility or contact the health center!'}
            </p>
            <div className="space-y-2 pt-2 border-t border-rose-100">
              {dangerSigns.map((sign, index) => (
                <div key={index} className="flex gap-2 items-start text-xs text-rose-950 font-black bg-rose-50 p-2.5 rounded-xl border border-rose-200 shadow-3xs">
                  <span className="text-rose-600 font-black">•</span>
                  <span>{language === 'am' ? sign.am : sign.en}</span>
                </div>
              ))}
            </div>
          </div>

          {/* SMS Reminder Composer Modal */}
          {activeSmsContact !== null && (
            <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
              <div className="bg-white rounded-3xl border-4 border-black p-6 sm:p-8 max-w-lg w-full shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] space-y-5">
                <div className="flex justify-between items-start border-b-2 border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <Smartphone size={22} className="text-violet-600" />
                    <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">
                      {language === 'am' ? 'የቅድመ ወልድ (ANC) አስታዋሽ ያዘጋጁ' : 'Draft ANC SMS Reminder'}
                    </h3>
                  </div>
                  <button onClick={() => setActiveSmsContact(null)} className="p-1 hover:bg-slate-105 rounded-lg cursor-pointer">
                    <X size={18} />
                  </button>
                </div>

                {!profile.phone ? (
                  <div className="bg-amber-50 p-4 border-2 border-amber-300 rounded-2xl text-xs font-semibold text-amber-950 space-y-2">
                    <p>⚠️ {language === 'am' ? 'የእናት አስታዋሽ ስልክ ቁጥር አልተመዘገበም!' : 'Mother phone number is missing!'}</p>
                    <p className="text-[10px] text-amber-800 font-medium">
                      {language === 'am' ? 'እባክዎ መጀመሪያ በመገለጫ ገጽ ላይ የእናቲቱን ስልክ ቁጥር ይሙሉ ከዚያ አስታዋሽ መላክ ይችላሉ።' : 'Please configure the maternal phone number in the Profile setup page.'}</p>
                  </div>
                ) : (
                  <div className="space-y-4 text-xs font-semibold text-slate-700">
                    <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3.5 border border-slate-200 rounded-xl font-mono">
                      <div>
                        <span className="text-[9px] text-slate-400 block uppercase font-bold">{language === 'am' ? 'ተቀባይ እናት' : 'Mother Name'}</span>
                        <span className="text-slate-900 truncate block">{profile.name}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 block uppercase font-bold">{language === 'am' ? 'የስልክ ቁጥር' : 'Phone Number'}</span>
                        <span className="text-violet-850 block">{profile.phone}</span>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center">
                        <label className="block text-xs font-bold text-slate-800">{language === 'am' ? 'የመልዕክት ፅሁፍ (ማስተካከል ይችላሉ)' : 'SMS Message Body (Editable)'}</label>
                        <button
                          type="button"
                          onClick={handleCopyToClipboard}
                          className="text-[10px] font-black text-violet-700 hover:text-violet-900 flex items-center gap-1 bg-violet-50 hover:bg-violet-100 px-2.5 py-1 rounded-lg border border-violet-250 transition-all cursor-pointer"
                        >
                          {copied ? (
                            <>
                              <CheckCircle size={10} className="text-emerald-600 fill-white" />
                              <span>{language === 'am' ? 'ተቀድቷል!' : 'Copied!'}</span>
                            </>
                          ) : (
                            <>
                              <Copy size={10} />
                              <span>{language === 'am' ? 'ገልብጥ' : 'Copy'}</span>
                            </>
                          )}
                        </button>
                      </div>
                      <textarea
                        rows={5}
                        value={customSmsText}
                        onChange={(e) => setCustomSmsText(e.target.value)}
                        className="w-full p-3 rounded-xl border-2 border-black bg-white text-slate-800 text-xs focus:ring-2 focus:ring-violet-500 font-medium leading-relaxed"
                      />
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2 pt-2">
                      <a 
                        href={`sms:${profile.phone}?body=${encodeURIComponent(customSmsText)}`}
                        onClick={() => setShowSmsSimulation(true)}
                        className="flex-1 text-center bg-violet-600 hover:bg-violet-700 text-white font-black py-2.5 rounded-xl border-b-4 border-violet-800 hover:border-violet-900 transition-all text-xs flex items-center justify-center gap-1.5"
                      >
                        <Send size={13} />
                        {language === 'am' ? 'በስልኬ መተግበሪያ ላክ (Native App)' : 'Send via Native SMS Link'}
                      </a>
                      <button 
                        type="button"
                        onClick={handleCopyToClipboard}
                        className="flex-1 text-center bg-emerald-50 hover:bg-emerald-100 text-emerald-950 font-black py-2.5 rounded-xl border-b-4 border-emerald-300 hover:border-emerald-450 transition-all text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        {copied ? (
                          <>
                            <CheckCircle size={13} className="text-emerald-600 fill-white" />
                            <span>{language === 'am' ? 'ተቀድቷል!' : 'Copied!'}</span>
                          </>
                        ) : (
                          <>
                            <Copy size={13} className="text-teal-700" />
                            <span>{language === 'am' ? 'ኮፒ አድርግ' : 'Copy Message'}</span>
                          </>
                        )}
                      </button>
                      <button 
                        type="button"
                        onClick={() => setShowSmsSimulation(true)}
                        className="bg-slate-900 hover:bg-black text-white font-black py-2.5 px-4 rounded-xl border-b-4 border-black transition-all text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Bell size={13} className="text-[#FBBF24]" />
                        {language === 'am' ? 'በዚህ ስልክ ላይ አስመስል' : 'Simulate Delivery Here'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Interactive Smartphone SMS Delivery Simulator Widget */}
          {showSmsSimulation && (
            <div className="fixed bottom-4 right-4 z-50 max-w-[280px]">
              <div className="bg-slate-950 text-white rounded-[2rem] border-4 border-slate-800 p-3 shadow-2xl relative overflow-hidden ring-4 ring-black/10">
                {/* Speaker pill */}
                <div className="w-16 h-3 bg-slate-800 rounded-full mx-auto mb-2 relative"></div>
                <button 
                  onClick={() => setShowSmsSimulation(false)}
                  className="absolute top-2 right-3 text-[10px] bg-slate-800 hover:bg-slate-700 font-extrabold text-slate-300 w-5 h-5 flex items-center justify-center rounded-full cursor-pointer"
                >
                  ✕
                </button>

                <div className="space-y-2 text-center pt-2 pb-1">
                  <p className="text-[10px] text-teal-400 font-bold tracking-widest uppercase">📱 {language === 'am' ? 'የተላከ አስታዋሽ' : 'SMS DELIVERED'}</p>
                </div>

                {/* SMS Text Bubble Bubble slide-in */}
                <div className="bg-slate-900 p-3 rounded-2xl border border-slate-800 space-y-1.5 text-left font-sans">
                  <div className="flex justify-between items-center text-[9px] font-bold text-slate-400 border-b border-slate-800 pb-1">
                    <span className="text-violet-400">💬 {language === 'am' ? 'የታርጫ ጤና መምሪያ' : 'Tercha Health Dept'}</span>
                    <span>{language === 'am' ? 'አሁን' : 'Now'}</span>
                  </div>
                  <p className="text-[11px] text-slate-200 leading-relaxed font-semibold">
                    {customSmsText || (language === 'am' ? 'ባዶ መልዕክት' : 'Empty')}
                  </p>
                  <p className="text-[9px] text-[#2DD4BF] font-black pt-1 block text-right">📱 {language === 'am' ? 'ለወ/ሮ ' + profile.name + ' ደርሷል' : 'Delivered to ' + profile.phone}</p>
                </div>

                <div className="p-2 text-center text-slate-500 text-[10px] font-bold">
                  {language === 'am' ? 'የኤስኤምኤስ አገልግሎት መልካም ሆኗል' : 'MCH SMS framework tested!'}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
