import React, { useState, useEffect } from 'react';
import { ChildProfile, ImmunizationDose, Language, MotherProfile } from '../types';
import { Calendar, CheckCircle, PlusCircle, AlertCircle, Baby, UserCheck, ShieldCheck, ChevronRight, CheckSquare, Trash2, MessageSquare, Smartphone, Bell, X, Send, Copy } from 'lucide-react';
import { formatDateBothSystems } from '../utils/ethiopianCalendar';
import NotificationCenter from './NotificationCenter';

interface ImmunizationPanelProps {
  language: Language;
  profile: MotherProfile;
}

const defaultEPIVaccines: ImmunizationDose[] = [
  { id: 'bcg', name: 'BCG', amharicName: 'ቢ.ሲ.ጂ (የሳንባ ነቀርሳ መከላከያ)', diseaseCovered: 'Tuberculosis', diseaseCoveredAm: 'የሳንባ ነቀርሳ (ሳል/ቲቢ)', recommendedAgeWeeks: 0, recommendedAgeLabel: 'At Birth', recommendedAgeLabelAm: 'ከተወለደ በኃላ ወዲያውኑ', completed: false },
  { id: 'opv0', name: 'OPV 0', amharicName: 'ኦ.ፒ.ቪ 0 (የፖሊዮ ጠብታ)', diseaseCovered: 'Poliomyelitis', diseaseCoveredAm: 'የፖሊዮ ሽባነት በሽታ (ጠብታ ወዲያውኑ)', recommendedAgeWeeks: 0, recommendedAgeLabel: 'At Birth', recommendedAgeLabelAm: 'ከተወለደ በኃላ ወዲያውኑ', completed: false },
  
  { id: 'opv1', name: 'OPV 1', amharicName: 'ኦ.ፒ.ቪ 1 (የፖሊዮ ጠብታ)', diseaseCovered: 'Poliomyelitis', diseaseCoveredAm: 'የፖሊዮ ሽባነት በሽታ (ጠብታ)', recommendedAgeWeeks: 6, recommendedAgeLabel: '6 Weeks', recommendedAgeLabelAm: 'በ6 ሳምንት', completed: false },
  { id: 'penta1', name: 'Pentavalent 1', amharicName: 'ፔንታቫለንት 1', diseaseCovered: 'Diphtheria, Pertussis, Tetanus, Hepatitis B, Hib', diseaseCoveredAm: 'የቆሽት ህመም፣ ትክትክ ሳል፣ ዘንጋዳ/ቴታነስ፣ የጉበት በሽታ (ሄፓታይተስ ቢ)፣ እና የሳንባ ምች', recommendedAgeWeeks: 6, recommendedAgeLabel: '6 Weeks', recommendedAgeLabelAm: 'በ6 ሳምንት', completed: false },
  { id: 'pcv1', name: 'PCV 1', amharicName: 'ፒ.ሲ.ቪ 1 (የሳንባ ምች መርፌ)', diseaseCovered: 'Pneumococcus (Pneumonia/Meningitis)', diseaseCoveredAm: 'በሳንባ ምች አምጪ ባክቴሪያ እና በሚኒንጃይተስ በሽታዎች', recommendedAgeWeeks: 6, recommendedAgeLabel: '6 Weeks', recommendedAgeLabelAm: 'በ6 ሳምንት', completed: false },
  { id: 'rota1', name: 'Rotavirus 1', amharicName: 'ሮታቫይረስ 1 (የተቅማጥ ጠብታ)', diseaseCovered: 'Rotavirus Diarrhea', diseaseCoveredAm: 'ከፍተኛ ተቅማጥ እና ማስታወክ አመጪ ቫይረስ', recommendedAgeWeeks: 6, recommendedAgeLabel: '6 Weeks', recommendedAgeLabelAm: 'በ6 ሳምንት (የአፍ ጠብታ)', completed: false },

  { id: 'opv2', name: 'OPV 2', amharicName: 'ኦ.ፒ.ቪ 2 (የፖሊዮ ጠብታ)', diseaseCovered: 'Poliomyelitis', diseaseCoveredAm: 'የፖሊዮ ሽባነት በሽታ', recommendedAgeWeeks: 10, recommendedAgeLabel: '10 Weeks', recommendedAgeLabelAm: 'በ10 ሳምንት', completed: false },
  { id: 'penta2', name: 'Pentavalent 2', amharicName: 'ፔንታቫለንት 2', diseaseCovered: 'Diphtheria, Pertussis, Tetanus, Hepatitis B, Hib', diseaseCoveredAm: 'የቆሽት ህመም፣ ትክትክ ሳል፣ ዘንጋዳ/ቴታነስ፣ የጉበት በሽታ፣ የሳንባ ምች', recommendedAgeWeeks: 10, recommendedAgeLabel: '10 Weeks', recommendedAgeLabelAm: 'በ10 ሳምንት', completed: false },
  { id: 'pcv2', name: 'PCV 2', amharicName: 'ፒ.ሲ.ቪ 2 (የሳንባ ምች መርፌ)', diseaseCovered: 'Pneumocccal diseases', diseaseCoveredAm: 'በሳንባ ምች አምጪ ባክቴሪያ ህመሞች', recommendedAgeWeeks: 10, recommendedAgeLabel: '10 Weeks', recommendedAgeLabelAm: 'በ10 ሳምንት', completed: false },
  { id: 'rota2', name: 'Rotavirus 2', amharicName: 'ሮታቫይረስ 2 (የተቅማጥ ጠብታ)', diseaseCovered: 'Rotavirus Diarrhea', diseaseCoveredAm: 'ተቅማጥ እና ማስታወክ አመጪ ቫይረስ', recommendedAgeWeeks: 10, recommendedAgeLabel: '10 Weeks', recommendedAgeLabelAm: 'በ10 ሳምንት', completed: false },

  { id: 'opv3', name: 'OPV 3', amharicName: 'ኦ.ፒ.ቪ 3 (የፖሊዮ ጠብታ)', diseaseCovered: 'Poliomyelitis', diseaseCoveredAm: 'የፖሊዮ ሽባነት በሽታ', recommendedAgeWeeks: 14, recommendedAgeLabel: '14 Weeks', recommendedAgeLabelAm: 'በ14 ሳምንት', completed: false },
  { id: 'penta3', name: 'Pentavalent 3', amharicName: 'ፔንታቫለንት 3', diseaseCovered: 'Diphtheria, Pertussis, Tetanus, Hepatitis B, Hib', diseaseCoveredAm: 'የቆሽት፣ ትክትክ ሳል፣ ዘንጋዳ/ቴታነስ፣ ጉበት፣ የሳንባ ምች መከላከያ', recommendedAgeWeeks: 14, recommendedAgeLabel: '14 Weeks', recommendedAgeLabelAm: 'በ14 ሳምንት', completed: false },
  { id: 'pcv3', name: 'PCV 3', amharicName: 'ፒ.ሲ.ቪ 3 (የሳንባ ምች መርፌ)', diseaseCovered: 'Pneumocccal diseases', diseaseCoveredAm: 'በሳንባ ምች አምጪ ባክቴሪያ ህመሞች', recommendedAgeWeeks: 14, recommendedAgeLabel: '14 Weeks', recommendedAgeLabelAm: 'በ14 ሳምንት', completed: false },
  { id: 'ipv', name: 'IPV', amharicName: 'አይ.ፒ.ቪ (የፖሊዮ መርፌ ክትባት)', diseaseCovered: 'Poliomyelitis (Inactivated Vaccine)', diseaseCoveredAm: 'የፖሊዮ ሽባነት (በመርፌ የሚሰጥ አስተማማኝ ከፊል መከላከያ)', recommendedAgeWeeks: 14, recommendedAgeLabel: '14 Weeks', recommendedAgeLabelAm: 'በ14 ሳምንት (በመርፌ)', completed: false },

  { id: 'measles1', name: 'Measles 1', amharicName: 'ኩፍኝ 1ኛ ዙር', diseaseCovered: 'Measles', diseaseCoveredAm: 'ኩፍኝ በሽታ መከላከያ', recommendedAgeWeeks: 39, recommendedAgeLabel: '9 Months', recommendedAgeLabelAm: 'በ9 ወር (39 ሳምንት)', completed: false },
  { id: 'measles2', name: 'Measles 2', amharicName: 'ኩፍኝ 2ኛ ዙር', diseaseCovered: 'Measles Booster', diseaseCoveredAm: 'የኩፍኝ ማጠናከሪያ ክትባት', recommendedAgeWeeks: 65, recommendedAgeLabel: '15 Months', recommendedAgeLabelAm: 'በ15 ወር (65 ሳምንት)', completed: false },
];

export default function ImmunizationPanel({ language, profile }: ImmunizationPanelProps) {
  const [children, setChildren] = useState<ChildProfile[]>([]);
  const [selectedChildIndex, setSelectedChildIndex] = useState<number | null>(null);
  const [doseRecords, setDoseRecords] = useState<{ [childName: string]: ImmunizationDose[] }>({});
  const [reloadTrigger, setReloadTrigger] = useState(0);
  
  // New Child Form
  const [isAddingChild, setIsAddingChild] = useState(false);
  const [childName, setChildName] = useState('');
  const [childDob, setChildDob] = useState('');
  const [childGender, setChildGender] = useState<'male' | 'female'>('male');

  // SMS scheduling states
  const [activeSmsDose, setActiveSmsDose] = useState<ImmunizationDose | null>(null);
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

  // Auto-draft immunization SMS text when a vaccine dose is selected
  useEffect(() => {
    if (activeSmsDose && selectedChildIndex !== null) {
      const activeChildName = children[selectedChildIndex]?.name || (language === 'am' ? 'ህጻኑ' : 'the child');
      const vaccineLabel = language === 'am' ? activeSmsDose.amharicName : activeSmsDose.name;
      const amMsg = `ሰላም ወ/ሮ ${profile.name || 'እናት'}፤ የልጅዎ ${activeChildName} የ${vaccineLabel} ክትባት መውሰጃ ሳምንት ደርሷል። እባክዎን በታርጫ ከተማ ክሊኒክ ጤና ጣቢያ ቀበሌ ${profile.kebele || '-'} በመገኘት ክትባቱን በነጻ ያሰጡ። የታርጫ ጤና መምሪያ።`;
      const enMsg = `Dear Mrs. ${profile.name || 'Mother'}, your child ${activeChildName} is scheduled for the ${vaccineLabel} vaccine dose. Please visit Tercha City Health Center (Kebele ${profile.kebele || '-'}). Stay healthy!`;
      setCustomSmsText(language === 'am' ? amMsg : enMsg);
    }
  }, [activeSmsDose, selectedChildIndex, children, profile, language]);

  // Load configuration
  useEffect(() => {
    const savedKids = localStorage.getItem('tercha_children_profiles');
    const savedRecords = localStorage.getItem('tercha_children_doses');
    
    if (savedKids) {
      try {
        const parsedKids = JSON.parse(savedKids);
        setChildren(parsedKids);
        if (parsedKids.length > 0) {
          // Keep selection inside range, default to first or currently active index
          setSelectedChildIndex(prev => {
            if (prev !== null && prev < parsedKids.length) return prev;
            return 0;
          });
        } else {
          setSelectedChildIndex(null);
        }
      } catch (e) {
        setChildren([]);
      }
    } else {
      setChildren([]);
      setSelectedChildIndex(null);
    }
    
    if (savedRecords) {
      try {
        setDoseRecords(JSON.parse(savedRecords));
      } catch (e) {
        setDoseRecords({});
      }
    } else {
      setDoseRecords({});
    }
  }, [reloadTrigger]);

  const saveToLocalStorage = (newChildren: ChildProfile[], newRecords: { [name: string]: ImmunizationDose[] }) => {
    localStorage.setItem('tercha_children_profiles', JSON.stringify(newChildren));
    localStorage.setItem('tercha_children_doses', JSON.stringify(newRecords));
  };

  const handleCreateChild = (e: React.FormEvent) => {
    e.preventDefault();
    if (!childName || !childDob) return;

    // Check if duplicate name
    if (children.some(c => c.name.toLowerCase() === childName.trim().toLowerCase())) {
      alert(language === 'am' ? 'ይህ ስም ቀድሞ ተመዝግቧል፤ እባክዎን ሌላ ስም ይጠቀሙ' : 'A child with this name already exists.');
      return;
    }

    const newChild: ChildProfile = {
      name: childName.trim(),
      dob: childDob,
      gender: childGender
    };

    const updatedChildren = [...children, newChild];
    const updatedRecords = {
      ...doseRecords,
      [newChild.name]: defaultEPIVaccines.map(v => ({ ...v }))
    };

    setChildren(updatedChildren);
    setDoseRecords(updatedRecords);
    saveToLocalStorage(updatedChildren, updatedRecords);
    
    // Select the new child
    setSelectedChildIndex(updatedChildren.length - 1);
    
    // Reset Form
    setChildName('');
    setChildDob('');
    setChildGender('male');
    setIsAddingChild(false);
  };

  const handleToggleDose = (childName: string, doseId: string) => {
    const childDoses = doseRecords[childName] || [];
    const updatedChildDoses = childDoses.map(dose => {
      if (dose.id === doseId) {
        return {
          ...dose,
          completed: !dose.completed,
          dateGiven: !dose.completed ? new Date().toISOString().split('T')[0] : undefined
        };
      }
      return dose;
    });

    const updatedRecords = {
      ...doseRecords,
      [childName]: updatedChildDoses
    };

    setDoseRecords(updatedRecords);
    saveToLocalStorage(children, updatedRecords);
  };

  const handleDeleteChild = (index: number) => {
    if (!confirm(language === 'am' ? 'የዚህን ህጻን መረጃ ሙሉ በሙሉ ለማጥፋት እርግጠኛ ኖት?' : 'Are you sure you want to delete this child archive?')) {
      return;
    }

    const kidToDelete = children[index];
    const updatedChildren = children.filter((_, idx) => idx !== index);
    
    const updatedRecords = { ...doseRecords };
    delete updatedRecords[kidToDelete.name];

    setChildren(updatedChildren);
    setDoseRecords(updatedRecords);
    saveToLocalStorage(updatedChildren, updatedRecords);

    if (updatedChildren.length > 0) {
      setSelectedChildIndex(0);
    } else {
      setSelectedChildIndex(null);
    }
  };

  const calculateVaccineDate = (dobStr: string, weeksNeeded: number): string => {
    const dob = new Date(dobStr);
    dob.setDate(dob.getDate() + (weeksNeeded * 7));
    return formatDateBothSystems(dob, language);
  };

  const currentChild = selectedChildIndex !== null ? children[selectedChildIndex] : null;
  const currentDoses = currentChild ? (doseRecords[currentChild.name] || []) : [];

  return (
    <div className="space-y-8" id="immunization-panel">
      {/* Overview Head */}
      <div className="p-8 bg-[#E1F5FE] text-sky-950 rounded-[2.5rem] border-4 border-[#2DD4BF] flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-[8px_8px_0px_0px_#2DD4BF]">
        <div>
          <h2 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight uppercase">
            {language === 'am' ? 'የህፃናት ክትባት አገልግሎት መከታተያ' : 'Childhood Immunization Tracker'}
          </h2>
          <p className="text-sm mt-1.5 text-slate-900 max-w-xl font-semibold leading-relaxed">
            {language === 'am'
              ? 'የኢትዮጵያ ብሔራዊ የክትባት መርሐግብር (EPI) መሠረት ያደረገ፤ ልጅዎን ከተላላፊ የህፃናት ገዳይ በሽታዎች የሚከላከሉ ክትባቶችን በወቅቱ ይቆጣጠሩ።'
              : 'Keep track of the national immunization schedule for your babies to guarantee high immunity against preventable pediatric conditions.'}
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button 
            onClick={() => setIsAddingChild(!isAddingChild)}
            className="text-xs font-black text-white bg-slate-900 border-b-4 border-black py-3 px-5 rounded-full hover:bg-black transition-all shadow-[2px_2px_0px_0px_rgba(45,212,191,1)] flex items-center gap-1.5"
          >
            <PlusCircle size={15} />
            {language === 'am' ? 'አዲስ ሕፃን መዝግብ' : 'Add Child Profile'}
          </button>
        </div>
      </div>

      {/* Automated Notifications dispatcher link */}
      <NotificationCenter 
        language={language}
        profile={profile}
        onChildAddedOrUpdated={() => setReloadTrigger(prev => prev + 1)}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Children Sidebar / list */}
        <div className="lg:col-span-4 space-y-6">
          {/* Add Child Form Inline */}
          {isAddingChild && (
            <div className="bg-white p-6 rounded-[2.2rem] border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] space-y-4 animate-fade-in">
              <h3 className="font-black text-slate-900 text-sm border-b-2 border-slate-100 pb-2">
                {language === 'am' ? 'አዲስ የሕፃን መገለጫ መዝግብ' : 'Create New Child Profile'}
              </h3>
              <form onSubmit={handleCreateChild} className="space-y-4">
                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1.5">
                    {language === 'am' ? 'የሕፃኑ ሙሉ ስም' : "Child's Full Name"}
                  </label>
                  <input 
                    type="text"
                    required
                    placeholder="e.g. Samuel Dawit"
                    value={childName}
                    onChange={(e) => setChildName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border-2 border-black bg-white text-slate-850 text-xs font-semibold focus:outline-none"
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-black text-slate-705 text-slate-700 mb-1.5">
                    {language === 'am' ? 'የትውልድ ቀን' : 'Date of Birth (DoB)'}
                  </label>
                  <input 
                    type="date"
                    required
                    value={childDob}
                    onChange={(e) => setChildDob(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border-2 border-black bg-white text-slate-850 text-xs font-semibold focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1.5">
                    {language === 'am' ? 'ጾታ' : 'Gender'}
                  </label>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-bold">
                      <input 
                        type="radio" 
                        name="childGender"
                        value="male"
                        checked={childGender === 'male'}
                        onChange={() => setChildGender('male')}
                        className="text-emerald-600 focus:ring-[#2DD4BF] w-4 h-4"
                      />
                      <span>{language === 'am' ? 'ወንድ' : 'Boy'}</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-bold">
                      <input 
                        type="radio" 
                        name="childGender"
                        value="female"
                        checked={childGender === 'female'}
                        onChange={() => setChildGender('female')}
                        className="text-emerald-600 focus:ring-[#2DD4BF] w-4 h-4"
                      />
                      <span>{language === 'am' ? 'ሴት' : 'Girl'}</span>
                    </label>
                  </div>
                </div>

                <div className="flex gap-2.5 pt-2">
                  <button 
                    type="submit"
                    className="flex-1 text-center font-black text-xs text-white bg-slate-900 border-b-4 border-black py-3 rounded-full hover:bg-black transition-all shadow-[2px_2px_0px_0px_rgba(45,212,191,1)]"
                  >
                    {language === 'am' ? 'አስገባ' : 'Save Profile'}
                  </button>
                  <button 
                    type="button"
                    onClick={() => setIsAddingChild(false)}
                    className="text-center font-black text-slate-600 border-2 border-slate-200 hover:bg-slate-100 py-3 px-4 rounded-full text-xs"
                  >
                    {language === 'am' ? 'ተው' : 'Cancel'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* List of Registered Children */}
          <div className="bg-white p-6 rounded-[2.5rem] border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
            <h3 className="font-black text-slate-900 border-b-4 border-slate-100 pb-3.5 flex items-center gap-2 text-md">
              <Baby className="text-[#14B8A6]" size={20} />
              {language === 'am' ? 'የተመዘገቡ ህፃናት' : 'Registered Children Profiles'}
            </h3>

            {children.length === 0 ? (
              <div className="py-8 text-center text-slate-500 text-xs">
                <AlertCircle className="mx-auto text-slate-400 mb-3 animate-pulse" size={24} />
                <p className="font-bold leading-relaxed">{language === 'am' ? 'እስካሁን ምንም ህጻን አልተመዘገበም። መከታተል ለመጀመር የሕጻን መገለጫ ይጨምሩ።' : 'No child profiles logged yet. Click "Add Child" to manage vaccination schedule.'}</p>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {children.map((child, idx) => {
                  const isSelected = selectedChildIndex === idx;
                  const completedCount = (doseRecords[child.name] || []).filter(v => v.completed).length;
                  const totalCount = defaultEPIVaccines.length;

                  return (
                    <div 
                      key={idx}
                      className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between ${
                        isSelected 
                          ? 'bg-teal-50 border-[#14B8A6] ring-2 ring-[#2DD4BF]/10' 
                          : 'bg-slate-50 border-slate-200 hover:bg-slate-100 hover:border-slate-350'
                      }`}
                      onClick={() => setSelectedChildIndex(idx)}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-2.5 rounded-full ${child.gender === 'male' ? 'bg-sky-100 text-sky-600 border border-sky-300' : 'bg-pink-100 text-pink-600 border border-pink-300'}`}>
                          <Baby size={18} />
                        </div>
                        <div>
                          <h4 className="font-black text-slate-900 text-sm">{child.name}</h4>
                          <p className="text-xs text-slate-500 font-mono mt-0.5">DoB: {child.dob}</p>
                          <div className="flex items-center gap-1.5 mt-1.5">
                            <span className="text-[10px] font-black text-teal-800 bg-[#E0F2F1] border border-[#2DD4BF] px-2 py-0.5 rounded-md">
                              {completedCount} / {totalCount} {language === 'am' ? 'ክትባቶች' : 'Doses done'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <button 
                        onClick={(e) => { e.stopPropagation(); handleDeleteChild(idx); }}
                        className="text-slate-300 hover:text-rose-600 p-2 rounded-xl transition-all"
                        title="Delete Child Profile"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Vaccines Timeline Detail */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-white p-8 rounded-[2.5rem] border-4 border-[#FBBF24] shadow-[8px_8px_0px_0px_#FBBF24]">
            {currentChild ? (
              <div>
                <div className="border-b-4 border-slate-100 pb-4 flex flex-col md:flex-row justify-between gap-3 md:items-center">
                  <div>
                    <span className="text-xs text-slate-400 font-black uppercase tracking-wider">{language === 'am' ? 'የግል መርሐግብር ዝርዝር' : "CHILD'S IMMUNIZATION AGENDA"}</span>
                    <h3 className="font-black text-slate-900 text-lg flex items-center gap-2 mt-0.5">
                      <UserCheck className="text-[#14B8A6]" size={22} />
                      {currentChild.name} {language === 'am' ? 'ክትባቶች ካርድ' : 'Vaccination Card'}
                    </h3>
                  </div>
                  <div className="text-xs font-black text-amber-950 bg-amber-50 px-3.5 py-2 rounded-xl border-2 border-[#FBBF24] self-start">
                    {language === 'am' ? 'የትውልድ ቀን: ' : 'DoB: '} <span className="font-mono font-bold text-slate-700">{currentChild.dob}</span>
                  </div>
                </div>

                {/* Grid of vaccines */}
                <div className="mt-6 space-y-4 max-h-[580px] overflow-y-auto pr-1">
                  {currentDoses.map((dose) => {
                    const scheduledDate = calculateVaccineDate(currentChild.dob, dose.recommendedAgeWeeks);
                    return (
                      <div 
                        key={dose.id}
                        onClick={() => handleToggleDose(currentChild.name, dose.id)}
                        className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-start gap-4 select-none ${
                          dose.completed 
                            ? 'bg-slate-50 border-slate-200 opacity-80' 
                            : 'bg-white border-slate-200 hover:border-black'
                        }`}
                      >
                        {/* Checkbox block */}
                        <div className={`mt-0.5 w-6 h-6 rounded-lg border-2 border-black flex items-center justify-center transition-all ${
                          dose.completed 
                            ? 'bg-[#14B8A6] text-white' 
                            : 'bg-white text-transparent'
                        }`}>
                          <CheckSquare size={14} className="stroke-[3px]" />
                        </div>

                        {/* Text Block */}
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-1.5">
                            <h4 className="font-black text-slate-900 text-sm">
                              {language === 'am' ? dose.amharicName : dose.name}
                            </h4>
                            <span className="text-[10px] font-black text-[#A78BFA] bg-[#F5F3FF] border border-[#A78BFA] px-2.5 py-1 rounded-full self-start md:self-auto uppercase">
                              {language === 'am' ? dose.recommendedAgeLabelAm : dose.recommendedAgeLabel}
                            </span>
                          </div>

                          <p className="text-xs text-slate-500 mt-1 pb-1.5 leading-relaxed">
                            <span className="font-black text-slate-600">
                              {language === 'am' ? 'ለመከላከል የሚያገለግለው:' : 'Prevents:'}
                            </span>{' '}
                            {language === 'am' ? dose.diseaseCoveredAm : dose.diseaseCovered}
                          </p>

                          {/* Suggested Date block */}
                          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 border-t-2 border-slate-100 pt-2.5 font-bold">
                            <span className="text-slate-500 text-xs">
                              {language === 'am' ? 'የክትባቱ ግምታዊ ቀን: ' : 'Recommended Target Date: '}
                              <b className="text-slate-800 font-mono font-black">{scheduledDate}</b>
                            </span>

                            <div className="flex items-center gap-2">
                              {!dose.completed && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setActiveSmsDose(dose);
                                  }}
                                  className="text-[11px] font-black text-violet-750 bg-violet-50 hover:bg-violet-100 border border-violet-200 py-1.5 px-3 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                                  title={language === 'am' ? 'የክትባት አስታዋሽ በስልክ ለመላክ' : 'Send Vaccine SMS Reminder'}
                                >
                                  <MessageSquare size={11} />
                                  <span>{language === 'am' ? 'SMS ላክ' : 'SMS'}</span>
                                </button>
                              )}

                              {dose.completed && (
                                <span className="text-[10px] font-extrabold text-[#14B8A6] bg-[#E0F2F1] border border-[#14B8A6] px-2.5 py-0.5 rounded-md">
                                  ✓ {language === 'am' ? 'ተወግቷል (የተሳካ)' : 'Administered'}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="py-16 text-center text-slate-500">
                <ShieldCheck className="mx-auto text-[#FBBF24] mb-3.5 animate-bounce" size={44} />
                <p className="text-sm font-black text-slate-800">
                  {language === 'am' ? 'እባክዎን ከግራ በኩል ህጻን መገለጫ ይምረጡ' : 'Please select a child profile or register one'}
                </p>
                <p className="text-xs font-semibold text-slate-500 max-w-sm mx-auto mt-2 leading-relaxed">
                  {language === 'am' ? 'የክትባት ዝርዝሮችን፣ መርሐግብሮችን እና የተገናኙ ቀናቶችን ለማየት መጀመሪያ የልጅዎን መረጃ ያክሉ።' : 'Log a child inside the left panel and click their card to compute their target clinic immunizations.'}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* SMS Reminder Composer Modal */}
      {activeSmsDose !== null && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border-4 border-black p-6 sm:p-8 max-w-lg w-full shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] space-y-5">
            <div className="flex justify-between items-start border-b-2 border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Smartphone size={22} className="text-[#14B8A6]" />
                <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">
                  {language === 'am' ? 'የልጅ ክትባት አስታዋሽ ያዘጋጁ' : 'Draft Child Vaccine SMS Reminder'}
                </h3>
              </div>
              <button onClick={() => setActiveSmsDose(null)} className="p-1 hover:bg-slate-105 rounded-lg cursor-pointer font-black text-slate-800">
                <X size={18} />
              </button>
            </div>

            {!profile.phone ? (
              <div className="bg-amber-50 p-4 border-2 border-amber-300 rounded-2xl text-xs font-semibold text-amber-955 space-y-2">
                <p>⚠️ {language === 'am' ? 'የእናት አስታዋሽ ስልክ ቁጥር አልተመዘገበም!' : 'Mother phone number is missing!'}</p>
                <p className="text-[10px] text-amber-800 font-medium">
                  {language === 'am' ? 'እባክዎ መጀመሪያ በመገለጫ ገጽ ላይ የእናቲቱን ስልክ ቁጥር ይሙሉ ከዚያ አስታዋሽ መላክ ይችላሉ።' : 'Please configure the maternal phone number in the Profile setup page.'}</p>
              </div>
            ) : (
              <div className="space-y-4 text-xs font-semibold text-slate-700">
                <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3.5 border border-slate-200 rounded-xl font-mono">
                  <div>
                    <span className="text-[9px] text-slate-400 block uppercase font-bold">{language === 'am' ? 'ተቀባይ እናት' : 'Recipient Mother'}</span>
                    <span className="text-slate-900 truncate block">{profile.name}</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 block uppercase font-bold">{language === 'am' ? 'የስልክ ቁጥር' : 'Phone Number'}</span>
                    <span className="text-teal-800 block">{profile.phone}</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="block text-xs font-bold text-slate-800">{language === 'am' ? 'የአስታዋሽ ኤስኤምኤስ (ማስተካከል ይችላሉ)' : 'SMS Message Body (Editable)'}</label>
                    <button
                      type="button"
                      onClick={handleCopyToClipboard}
                      className="text-[10px] font-black text-teal-700 hover:text-teal-900 flex items-center gap-1 bg-teal-50/50 hover:bg-teal-100 px-2.5 py-1 rounded-lg border border-teal-205 transition-all cursor-pointer"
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
                    className="w-full p-3 rounded-xl border-2 border-black bg-white text-slate-800 text-xs focus:ring-2 focus:ring-[#14B8A6] font-medium leading-relaxed"
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-2 pt-2">
                  <a 
                    href={`sms:${profile.phone}?body=${encodeURIComponent(customSmsText)}`}
                    onClick={() => setShowSmsSimulation(true)}
                    className="flex-1 text-center bg-[#14B8A6] hover:bg-teal-700 text-white font-black py-2.5 rounded-xl border-b-4 border-teal-900 hover:border-black transition-all text-xs flex items-center justify-center gap-1.5"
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
                <span className="text-teal-400">💬 {language === 'am' ? 'የታርጫ ጤና መምሪያ' : 'Tercha Clinic'}</span>
                <span>{language === 'am' ? 'አሁን' : 'Now'}</span>
              </div>
              <p className="text-[11px] text-slate-200 leading-relaxed font-semibold">
                {customSmsText || (language === 'am' ? 'ባዶ መልዕክት' : 'Empty')}
              </p>
              <p className="text-[9px] text-[#2DD4BF] font-black pt-1 block text-right">📱 {language === 'am' ? 'ለወ/ሮ ' + profile.name + ' ደርሷል' : 'Delivered to ' + profile.phone}</p>
            </div>

            <div className="p-2 text-center text-slate-500 text-[10px] font-bold">
              {language === 'am' ? 'የኤስኤምኤስ አገልግሎት መልካም ሆኗል' : 'Childhood vaccination test OK!'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
