import React, { useState, useEffect } from 'react';
import { Language, MotherProfile } from './types';
import ANCPanel from './components/ANCPanel';
import PNCPanel from './components/PNCPanel';
import ImmunizationPanel from './components/ImmunizationPanel';
import GrowthTracker from './components/GrowthTracker';
import EducationPanel from './components/EducationPanel';
import DirectoryPanel from './components/DirectoryPanel';
import AdvisorPanel from './components/AdvisorPanel';
import NotificationCenter from './components/NotificationCenter';
import { formatEthiopianDate, formatDateBothSystems } from './utils/ethiopianCalendar';
import { 
  Heart, 
  Calendar, 
  Phone, 
  MessageSquare, 
  User, 
  Baby, 
  FileText, 
  LayoutDashboard, 
  Menu, 
  X, 
  Award,
  Clock,
  ShieldCheck,
  Zap,
  CheckCircle,
  Activity,
  MapPin,
  TrendingUp
} from 'lucide-react';

const emptyProfile: MotherProfile = {
  name: '',
  hasDelivered: false
};

export default function App() {
  const [language, setLanguage] = useState<Language>('am');
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [profile, setProfile] = useState<MotherProfile>(emptyProfile);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Dashboard Metrics derived from LocalStorage
  const [ancProgress, setAncProgress] = useState(0);
  const [pncProgress, setPncProgress] = useState(0);
  const [childCount, setChildCount] = useState(0);
  const [growthLogsCount, setGrowthLogsCount] = useState(0);

  // Profile Form States
  const [formName, setFormName] = useState('');
  const [formLmp, setFormLmp] = useState('');
  const [formHasDelivered, setFormHasDelivered] = useState(false);
  const [formDeliveryDate, setFormDeliveryDate] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formKebele, setFormKebele] = useState('');
  const [formAge, setFormAge] = useState('');
  const [formBloodGroup, setFormBloodGroup] = useState('');
  const [formEmergencyName, setFormEmergencyName] = useState('');
  const [formEmergencyPhone, setFormEmergencyPhone] = useState('');
  const [formPreExistingConditions, setFormPreExistingConditions] = useState('');
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  // Load Profile from LocalStorage
  useEffect(() => {
    const savedProfile = localStorage.getItem('tercha_mother_profile');
    if (savedProfile) {
      try {
        const parsed = JSON.parse(savedProfile);
        setProfile(parsed);
        setFormName(parsed.name || '');
        setFormLmp(parsed.lmp || '');
        setFormHasDelivered(parsed.hasDelivered || false);
        setFormDeliveryDate(parsed.deliveryDate || '');
        setFormPhone(parsed.phone || '');
        setFormKebele(parsed.kebele || '');
        setFormAge(parsed.age || '');
        setFormBloodGroup(parsed.bloodGroup || '');
        setFormEmergencyName(parsed.emergencyName || '');
        setFormEmergencyPhone(parsed.emergencyPhone || '');
        setFormPreExistingConditions(parsed.preExistingConditions || '');
      } catch (e) {
        setProfile(emptyProfile);
      }
    } else {
      setIsEditingProfile(true); // Open setup if profile is missing
    }
    updateMetrics();
  }, []);

  const updateMetrics = () => {
    // ANC metrics
    const savedAnc = localStorage.getItem('tercha_anc_contacts');
    if (savedAnc) {
      try {
        const completed = JSON.parse(savedAnc).filter((c: any) => c.completed).length;
        setAncProgress(completed);
      } catch (e) {}
    } else {
      setAncProgress(0);
    }

    // PNC metrics
    const savedPnc = localStorage.getItem('tercha_pnc_contacts');
    if (savedPnc) {
      try {
        const completed = JSON.parse(savedPnc).filter((c: any) => c.completed).length;
        setPncProgress(completed);
      } catch (e) {}
    } else {
      setPncProgress(0);
    }

    // Children count
    const savedKids = localStorage.getItem('tercha_children_profiles');
    if (savedKids) {
      try {
        setChildCount(JSON.parse(savedKids).length);
      } catch (e) {}
    } else {
      setChildCount(0);
    }

    // Growth metrics count
    const savedGrowth = localStorage.getItem('tercha_children_growth');
    if (savedGrowth) {
      try {
        setGrowthLogsCount(JSON.parse(savedGrowth).length);
      } catch (e) {}
    } else {
      setGrowthLogsCount(0);
    }
  };

  // Trigger metrics update whenever activeTab shifts to monitor completed visits
  useEffect(() => {
    updateMetrics();
  }, [activeTab]);

  const handleSaveProfile = (updated: MotherProfile) => {
    setProfile(updated);
    localStorage.setItem('tercha_mother_profile', JSON.stringify(updated));
    setIsEditingProfile(false);
    updateMetrics();
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: MotherProfile = {
      name: formName.trim(),
      lmp: formLmp || undefined,
      hasDelivered: formHasDelivered,
      deliveryDate: formHasDelivered && formDeliveryDate ? formDeliveryDate : undefined,
      phone: formPhone.trim() || undefined,
      kebele: formKebele.trim() || undefined,
      age: formAge.trim() || undefined,
      bloodGroup: formBloodGroup || undefined,
      emergencyName: formEmergencyName.trim() || undefined,
      emergencyPhone: formEmergencyPhone.trim() || undefined,
      preExistingConditions: formPreExistingConditions.trim() || undefined
    };
    handleSaveProfile(updated);
  };

  // Trimester & gestational estimations
  const countWeeks = (): number | null => {
    if (!profile.lmp) return null;
    const lmpDate = new Date(profile.lmp);
    const today = new Date();
    const diff = Math.abs(today.getTime() - lmpDate.getTime());
    return Math.floor(diff / (1000 * 60 * 60 * 24 * 7));
  };
  const weeks = countWeeks();

  // Localized general translation map
  const translations = {
    title: {
      am: 'የእናቶችና ጨቅላ ህፃናት ጤና አጠባበቅ ፖርታል',
      en: 'Maternal & Child Health Care Portal'
    },
    subtitle: {
      am: 'የደቡብ ምዕራብ ኢትዮጵያ ህዝቦች ክልል • የዳውሮ ዞን • የታርጫ ከተማ አስተዳደር',
      en: 'South West Ethiopia Peoples Region • Dawro Zone • Tercha City Administration'
    },
    navDashboard: { am: 'ዋና ገፅ', en: 'Dashboard' },
    navANC: { am: 'የቅድመ ወልድ ክትትል (ANC)', en: 'Prenatal (ANC)' },
    navPNC: { am: 'የድህረ ወልድ ክትትል (PNC)', en: 'Postnatal (PNC)' },
    navImmunization: { am: 'የህፃናት ክትባት', en: 'Immunization' },
    navGrowth: { am: 'የህፃናት እድገት', en: 'Growth Tracker' },
    navEducation: { am: 'የጤና ምክሮች', en: 'MCH Library' },
    navDirectory: { am: 'የጤና ተቋማት', en: 'Facilities Map' },
    navAdvisor: { am: 'አስቴር AI ረዳት', en: 'Aster MCH AI' }
  };

  return (
    <div className="min-h-screen bg-[#FDFCF0] flex flex-col font-sans text-slate-850 selection:bg-teal-200" id="app-root">
      {/* Upper Governance Strip - Shows Administrative Detail */}
      <div className="bg-slate-900 text-[#2DD4BF] text-[10px] md:text-xs py-2 px-4 border-b border-black text-center font-black tracking-wider uppercase">
        {language === 'am' ? translations.subtitle.am : translations.subtitle.en}
      </div>

      {/* Main Header */}
      <header className="bg-[#2DD4BF] sticky top-0 z-40 border-b-4 border-[#14B8A6] shadow-md" id="app-header">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-white border-2 border-[#14B8A6] flex items-center justify-center text-[#2DD4BF] shadow-inner shrink-0 font-bold text-lg select-none">
              ጤ
            </div>
            <div>
              <h1 className="text-sm md:text-base font-black text-white tracking-tight leading-none uppercase">
                {language === 'am' ? 'የታርጫ ከተማ አስተዳደር ጤና መምሪያ' : 'Tercha City Administration Health Department'}
              </h1>
              <p className="text-[10px] text-[#E0F2F1] font-bold mt-1 tracking-widest uppercase">
                {language === 'am' ? 'የእናቶችና ጨቅላዎች ጤና አጠባበቅ ፖርታል' : 'Maternal & Child Health Care Portal'}
              </p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden xl:flex items-center gap-2 text-xs font-semibold">
            {[
              { id: 'dashboard', label: translations.navDashboard, icon: LayoutDashboard },
              { id: 'anc', label: translations.navANC, icon: Calendar },
              { id: 'pnc', label: translations.navPNC, icon: Heart },
              { id: 'immunization', label: translations.navImmunization, icon: Baby },
              { id: 'growth', label: translations.navGrowth, icon: TrendingUp },
              { id: 'education', label: translations.navEducation, icon: FileText },
              { id: 'directory', label: translations.navDirectory, icon: MapPin },
              { id: 'advisor', label: translations.navAdvisor, icon: MessageSquare, badge: true }
            ].map(tab => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-2 px-3.5 rounded-xl flex items-center gap-1.5 transition-all duration-150 ${
                    isActive 
                      ? 'bg-[#FBBF24] text-black border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] font-black scale-102' 
                      : 'text-white hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <tab.icon size={13} className={isActive ? 'text-black' : 'text-teal-100'} />
                  <span>{language === 'am' ? tab.label.am : tab.label.en}</span>
                  {tab.badge && (
                    <span className={`w-2 h-2 rounded-full block ${isActive ? 'bg-red-600 animate-pulse' : 'bg-red-400 animate-ping'}`}></span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Language Toggle and Mobile Menu Button */}
          <div className="flex items-center gap-3">
            {/* Language Switch */}
            <button
              onClick={() => setLanguage(l => l === 'am' ? 'en' : 'am')}
              className="text-xs font-black px-4 py-2 bg-white text-teal-800 rounded-xl border-2 border-[#14B8A6] hover:bg-[#E0F2F1] transition-all shadow-[2px_2px_0px_0px_#14B8A6] active:translate-x-0.5 active:translate-y-0.5"
            >
              {language === 'am' ? 'English' : 'አማርኛ'}
            </button>

            {/* Mobile menu trigger */}
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="xl:hidden text-white hover:text-teal-100 focus:outline-none p-1.5 bg-white/10 rounded-lg border border-white/20"
            >
              {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Dropdown */}
        {isMobileMenuOpen && (
          <div className="xl:hidden bg-[#2DD4BF] border-t border-[#14B8A6] py-3 shadow-lg">
            <div className="px-4 space-y-2 text-xs font-semibold">
              {[
                { id: 'dashboard', label: translations.navDashboard, icon: LayoutDashboard },
                { id: 'anc', label: translations.navANC, icon: Calendar },
                { id: 'pnc', label: translations.navPNC, icon: Heart },
                { id: 'immunization', label: translations.navImmunization, icon: Baby },
                { id: 'growth', label: translations.navGrowth, icon: TrendingUp },
                { id: 'education', label: translations.navEducation, icon: FileText },
                { id: 'directory', label: translations.navDirectory, icon: MapPin },
                { id: 'advisor', label: translations.navAdvisor, icon: MessageSquare }
              ].map(tab => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => { setActiveTab(tab.id); setIsMobileMenuOpen(false); }}
                    className={`w-full text-left py-2.5 px-4 rounded-xl flex items-center gap-2.5 transition-all ${
                      isActive 
                        ? 'bg-[#FBBF24] text-black border-2 border-black font-black' 
                        : 'text-white hover:bg-teal-600'
                    }`}
                  >
                    <tab.icon size={16} />
                    <span>{language === 'am' ? tab.label.am : tab.label.en}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-6 py-6 md:py-8">
        
        {/* Profile incomplete banner or direct editing widget */}
        {isEditingProfile && (
          <div className="bg-white rounded-2xl border border-slate-150 shadow-md p-6 max-w-xl mx-auto mb-8">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-1.5 border-b border-slate-100 pb-2">
              <User className="text-emerald-700" size={18} />
              {language === 'am' ? 'የእናትና ሕፃን መረጃ ማቀናበሪያ' : 'Mother & Baby Health Setup'}
            </h3>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              {language === 'am'
                ? 'የቅድመ ወልድ (ANC) ሳምንታትን እና የልጅዎን ክትባት መርሃግብሮች ለይቶ ለማስላት እባክዎን የወሰኑትን መረጃ እዚህ በትክክል ያስገቡ።'
                : 'Configure maternal names and key pregnancy logs to dynamically render clinical timetables.'}
            </p>

            <form onSubmit={handleFormSubmit} className="space-y-4 text-sm font-medium">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {language === 'am' ? 'የእናት ሙሉ ስም *' : 'Mothers Full Name *'}
                  </label>
                  <input 
                    type="text"
                    required
                    placeholder="e.g. Martha Dawit"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-800 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {language === 'am' ? 'የሞባይል ስልክ ቁጥር *' : 'Mobile Phone Number *'}
                  </label>
                  <input 
                    type="tel"
                    required
                    placeholder="e.g. 0912345678"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-800 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {language === 'am' ? 'ቀበሌ *' : 'Kebele *'}
                  </label>
                  <input 
                    type="text"
                    required
                    placeholder="e.g. 01, 02, Tercha"
                    value={formKebele}
                    onChange={(e) => setFormKebele(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-800 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {language === 'am' ? 'እድሜ' : 'Maternal Age'}
                  </label>
                  <input 
                    type="number"
                    placeholder="e.g. 26"
                    value={formAge}
                    onChange={(e) => setFormAge(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-800 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {language === 'am' ? 'የደም ዓይነት' : 'Blood Group'}
                  </label>
                  <select 
                    value={formBloodGroup}
                    onChange={(e) => setFormBloodGroup(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-800 text-xs font-bold"
                  >
                    <option value="">-- {language === 'am' ? 'ይምረጡ' : 'Select'} --</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {language === 'am' ? 'ቀደምት የጤና እክል / ታሪክ' : 'Pre-existing Conditions'}
                  </label>
                  <input 
                    type="text"
                    placeholder="e.g. None, Hypertension, Diabetes"
                    value={formPreExistingConditions}
                    onChange={(e) => setFormPreExistingConditions(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-800 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-100 pt-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {language === 'am' ? 'ድንገተኛ አደጋ ተጠሪ ስም' : 'Emergency Contact Name'}
                  </label>
                  <input 
                    type="text"
                    placeholder="e.g. Chala Dawit"
                    value={formEmergencyName}
                    onChange={(e) => setFormEmergencyName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-800 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {language === 'am' ? 'ድንገተኛ አደጋ ተጠሪ ስልክ' : 'Emergency Contact Phone'}
                  </label>
                  <input 
                    type="tel"
                    placeholder="e.g. 0911223344"
                    value={formEmergencyPhone}
                    onChange={(e) => setFormEmergencyPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-800 text-xs"
                  />
                </div>
              </div>

              <div className="space-y-2 border-t border-slate-50 pt-3">
                <label className="block text-xs font-semibold text-slate-700">
                  {language === 'am' ? 'ወቅታዊ ሁኔታዎ' : 'Current Maternity Phase'}
                </label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-1.5 cursor-pointer text-xs font-medium">
                    <input 
                      type="radio" 
                      name="hasDelivered"
                      checked={formHasDelivered === false}
                      onChange={() => setFormHasDelivered(false)}
                      className="text-emerald-600"
                    />
                    <span>{language === 'am' ? 'አሁን እርጉዝ ነኝ (ቅድመ ወልድ ክትትል ላይ)' : 'I am Currently Pregnant (ANC Stage)'}</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer text-xs font-medium">
                    <input 
                      type="radio" 
                      name="hasDelivered"
                      checked={formHasDelivered === true}
                      onChange={() => setFormHasDelivered(true)}
                      className="text-emerald-600"
                    />
                    <span>{language === 'am' ? 'ልጅ ወልጃለሁ (ድህረ ወልድ ክትትል ላይ)' : 'I Have Delivered (PNC Stage)'}</span>
                  </label>
                </div>
              </div>

              {!formHasDelivered ? (
                <div>
                  <label className="block text-xs font-semibold text-[#14B8A6] mb-1">
                    {language === 'am' ? 'የመጨረሻ የወር አበባ የመጣበት ቀን (LMP)' : 'Last Menstrual Period (LMP)'}
                  </label>
                  <input 
                    type="date"
                    required={!formHasDelivered}
                    value={formLmp}
                    onChange={(e) => setFormLmp(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border-2 border-black bg-white text-slate-800 text-xs focus:ring-2 focus:ring-[#2DD4BF]"
                  />
                  {formLmp && (
                    <p className="text-xs font-black text-emerald-800 mt-1.5 p-2 bg-emerald-50 rounded-lg border border-emerald-200">
                      📅 {language === 'am' ? 'የኢትዮጵያ ቀን፡ ' : 'Ethiopian Calendar: '} 
                      <span className="font-mono text-xs text-slate-900 font-black">{formatEthiopianDate(formLmp, language)}</span>
                    </p>
                  )}
                  <p className="text-[10px] text-slate-500 mt-1.5 font-semibold">
                    {language === 'am' ? 'ማሳሰቢያ፡ ይህ ቀን የቅድመ ወልድ (ANC) መቼ መታየት እንዳለብዎት ያሰላል።' : 'Note: Used to calculate gestational age and suggested WHO contact dates.'}
                  </p>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-[#A78BFA] mb-1">
                    {language === 'am' ? 'የወሊድ ቀን' : 'Delivery date'}
                  </label>
                  <input 
                    type="date"
                    required={formHasDelivered}
                    value={formDeliveryDate}
                    onChange={(e) => setFormDeliveryDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border-2 border-black bg-white text-slate-800 text-xs focus:ring-2 focus:ring-[#A78BFA]"
                  />
                  {formDeliveryDate && (
                    <p className="text-xs font-black text-violet-800 mt-1.5 p-2 bg-violet-50 rounded-lg border border-violet-200">
                      📅 {language === 'am' ? 'የኢትዮጵያ ቀን፡ ' : 'Ethiopian Calendar: '} 
                      <span className="font-mono text-xs text-slate-900 font-black">{formatEthiopianDate(formDeliveryDate, language)}</span>
                    </p>
                  )}
                  <p className="text-[10px] text-slate-500 mt-1.5 font-semibold">
                    {language === 'am' ? 'ይህ ቀን የድህረ ወልድ (PNC) ቀን መርሐግብራትን በትክክል ያስቀምጣል።' : 'Used to estimate your critical 4 postnatal care visits.'}
                  </p>
                </div>
              )}

              <div className="flex gap-2 pt-3">
                <button
                  type="submit"
                  className="flex-1 text-center font-bold text-xs text-white bg-emerald-600 hover:bg-emerald-700 py-2.5 rounded-lg transition-colors shadow-xs"
                >
                  {language === 'am' ? 'መረጃ አስቀምጥ' : 'Save Details'}
                </button>
                {profile.name && (
                  <button
                    type="button"
                    onClick={() => setIsEditingProfile(false)}
                    className="text-slate-500 border border-slate-200 hover:bg-slate-50 py-2.5 px-4 rounded-lg text-xs"
                  >
                    {language === 'am' ? 'ዝጋ' : 'Close'}
                  </button>
                )}
              </div>
            </form>
          </div>
        )}

        {/* Normal Content Views */}
        {!isEditingProfile && (
          <div className="space-y-6">
            
            {/* Tab: Dashboard View */}
            {activeTab === 'dashboard' && (
              <div className="space-y-6 animate-fade-in">
                {/* Visual Top Panel */}
                <div className="p-8 bg-white text-slate-950 rounded-[2.5rem] border-4 border-[#2DD4BF] flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-[8px_8px_0px_0px_#2DD4BF]">
                  <div className="space-y-1.5">
                    <span className="inline-block bg-[#14B8A6] text-white font-black text-[10px] uppercase px-3 py-1 rounded-full tracking-widest font-mono">
                      {language === 'am' ? 'ሰላምታ ክፍል' : 'WELCOME'}
                    </span>
                    <h2 className="text-xl md:text-3xl font-black text-slate-900 tracking-tight">
                      {language === 'am' ? `ጤና ይስጥልኝ፣ ወ/ሮ ${profile.name || "እናቴ"}` : `Greetings, Mrs. ${profile.name || "Mother"}`}
                    </h2>
                    <p className="text-slate-600 text-xs sm:text-sm font-semibold">
                      {language === 'am'
                        ? 'የታርጫ ከተማ አስተዳደር የእናቶችና የህጻናትን ጤንነት ለመጠበቅ ሁልጊዜ ከጎንዎ ነው።'
                        : 'Tercha City Administration is dedicated to ensuring you and your child remain healthy.'}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2.5 shrink-0 self-start md:self-auto">
                    <button 
                      onClick={() => setIsEditingProfile(true)}
                      className="text-xs font-black text-[#14B8A6] bg-[#E0F2F1] hover:bg-[#B2DFDB] border-2 border-[#14B8A6] py-2.5 px-4 rounded-full transition-all"
                    >
                      {language === 'am' ? 'መገለጫ ቀይር' : 'Update Profile'}
                    </button>
                    <button 
                      onClick={() => setActiveTab('advisor')}
                      className="text-xs font-black text-white bg-slate-900 hover:bg-black py-2.5 px-5 rounded-full border-b-4 border-black shadow-md tracking-wider uppercase flex items-center gap-1.5 transition-all"
                    >
                      <MessageSquare size={13} />
                      <span>{language === 'am' ? 'ባለሙያ አማክር' : 'Chat Aster AI'}</span>
                    </button>
                  </div>
                </div>

                {/* Notification Center Alerts */}
                <NotificationCenter 
                  language={language}
                  profile={profile}
                  onChildAddedOrUpdated={updateMetrics}
                />

                {/* Mother's Clinical Profile Details Card */}
                {profile.phone ? (
                  <div className="bg-white p-6 sm:p-8 rounded-[2.5rem] border-4 border-black shadow-[8px_8px_0px_0px_#14B8A6] space-y-4">
                    <div className="flex justify-between items-center border-b-2 border-slate-100 pb-3 flex-wrap gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">📋</span>
                        <h3 className="font-extrabold text-slate-900 text-sm sm:text-base uppercase tracking-tight">
                          {language === 'am' ? 'የእናት ሙሉ የጤና መረጃ ማህደር' : 'Maternal Comprehensive Health Record'}
                        </h3>
                      </div>
                      <span className="px-3 py-1 bg-emerald-50 text-emerald-800 text-[10px] font-black rounded-lg border border-emerald-300 font-mono uppercase">
                        ID: {profile.name.replace(/\s+/g, '-').toLowerCase() || 'mch-p'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 text-xs">
                      <div className="p-3 bg-slate-50 border border-slate-150 rounded-xl space-y-0.5">
                        <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">{language === 'am' ? 'የሞባይል ስልክ' : 'Mobile Phone'}</span>
                        <span className="font-mono font-black text-slate-950 block">{profile.phone}</span>
                      </div>
                      <div className="p-3 bg-slate-50 border border-slate-150 rounded-xl space-y-0.5">
                        <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">{language === 'am' ? 'ቀበሌ' : 'Kebele'}</span>
                        <span className="font-extrabold text-slate-950 block">{profile.kebele}</span>
                      </div>
                      <div className="p-3 bg-slate-50 border border-slate-150 rounded-xl space-y-0.5">
                        <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">{language === 'am' ? 'እድሜ' : 'Age'}</span>
                        <span className="font-extrabold text-slate-950 block">{profile.age ? `${profile.age} ${language === 'am' ? 'ዓመት' : 'Y/O'}` : '-'}</span>
                      </div>
                      <div className="p-3 bg-slate-50 border border-slate-150 rounded-xl space-y-0.5">
                        <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">{language === 'am' ? 'የደም ዓይነት' : 'Blood Group'}</span>
                        <span className="font-black text-rose-750 block text-sm leading-none mt-0.5">{profile.bloodGroup || '-'}</span>
                      </div>
                      <div className="p-3 bg-slate-50 border border-slate-150 rounded-xl space-y-0.5 md:col-span-2">
                        <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">{language === 'am' ? 'ቀደምት የጤና ታሪክ' : 'Pre-existing Risks'}</span>
                        <span className="font-bold text-amber-700 block truncate" title={profile.preExistingConditions}>{profile.preExistingConditions || (language === 'am' ? 'የለም' : 'None') }</span>
                      </div>
                    </div>

                    {(profile.emergencyName || profile.emergencyPhone) && (
                      <div className="mt-3 bg-red-50/50 p-4 border border-red-200 rounded-2xl flex items-center justify-between text-xs font-semibold hover:bg-red-50 transition-colors">
                        <div className="flex items-center gap-2">
                          <span className="text-base">🚨</span>
                          <div>
                            <p className="font-black text-red-950">{language === 'am' ? 'የድንገተኛ አደጋ ተጠሪ እውቂያ' : 'Emergency Contact Person'}</p>
                            <p className="text-[10px] text-red-600 mt-0.5">{language === 'am' ? `ስም፦ ${profile.emergencyName || '-'}` : `Name: ${profile.emergencyName || '-'}`}</p>
                          </div>
                        </div>
                        {profile.emergencyPhone && (
                          <a href={`tel:${profile.emergencyPhone}`} className="px-4 py-1.5 bg-rose-600 text-white font-black text-xs rounded-xl border-b-2 border-rose-800 hover:bg-rose-700 font-mono">
                            📞 {profile.emergencyPhone}
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="bg-amber-50 p-6 rounded-3xl border-2 border-amber-300 flex items-center justify-between gap-4 flex-wrap md:flex-nowrap">
                    <div className="space-y-1">
                      <p className="text-sm font-black text-amber-950">⚠️ {language === 'am' ? 'የስልክ ቁጥርና ቀበሌ መረጃ አልተሞላም' : 'Contact Information Incomplete'}</p>
                      <p className="text-xs text-amber-850 font-medium">
                        {language === 'am' 
                          ? 'የአጭር መልዕክት (SMS) ቀጠሮ ማሳሰቢያዎችን ወደ ስልክዎ ለመላክ እባክዎ "መገለጫ ቀይር" የሚለውን በመጫን ስልክዎና ቀበሌዎን በትክክል ይመዝግቡ።' 
                          : 'To receive automated SMS follow-up alerts, please fill out your mobile phone number and kebele.'}
                      </p>
                    </div>
                    <button onClick={() => setIsEditingProfile(true)} className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl shrink-0 cursor-pointer">
                      {language === 'am' ? 'አሁን ሙሉ መረጃዎን ይሙሉ' : 'Complete Profile Now'}
                    </button>
                  </div>
                )}

                {/* Grid metrics summary */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  
                  {/* Metric: ANC Progress */}
                  <div className="bg-white p-6 rounded-[2.2rem] border-4 border-[#2DD4BF] flex items-center justify-between shadow-[8px_8px_0px_0px_#2DD4BF] hover:translate-x-0.5 hover:translate-y-0.5 transition-all">
                    <div>
                      <span className="text-[10px] uppercase font-black text-[#14B8A6] tracking-wider font-mono block">
                        {language === 'am' ? 'የቅድመ ወልድ (ANC)' : 'PRENATAL PROGRESS'}
                      </span>
                      <p className="text-3xl font-black text-slate-900 mt-2 leading-none">
                        {ancProgress} / 8 <span className="text-xs text-slate-500 font-bold">{language === 'am' ? 'ጉብኝቶች' : 'contacts'}</span>
                      </p>
                      <button 
                        onClick={() => setActiveTab('anc')}
                        className="text-[10px] font-black text-white bg-[#2DD4BF] border-b-2 border-[#14B8A6] px-3 py-1.5 rounded-lg mt-4 hover:bg-[#14B8A6] transition-colors uppercase flex items-center gap-1"
                      >
                        <span>{language === 'am' ? 'ክፈት' : 'Record visits'}</span>
                        <span>→</span>
                      </button>
                    </div>
                    <div className="p-3.5 bg-[#E0F2F1] border-2 border-[#2DD4BF] rounded-full text-[#14B8A6]">
                      <Calendar size={24} className="stroke-[2.5px]" />
                    </div>
                  </div>

                  {/* Metric: PNC Progress */}
                  <div className="bg-white p-6 rounded-[2.2rem] border-4 border-[#A78BFA] flex items-center justify-between shadow-[8px_8px_0px_0px_#A78BFA] hover:translate-x-0.5 hover:translate-y-0.5 transition-all">
                    <div>
                      <span className="text-[10px] uppercase font-black text-[#7C3AED] tracking-wider font-mono block">
                        {language === 'am' ? 'የድህረ ወልድ (PNC)' : 'POSTNATAL VISITS'}
                      </span>
                      <p className="text-3xl font-black text-slate-900 mt-2 leading-none">
                        {profile.hasDelivered ? `${pncProgress} / 4` : '--'} <span className="text-xs text-slate-500 font-bold">{language === 'am' ? 'ጉብኝቶች' : 'contacts'}</span>
                      </p>
                      <button 
                        onClick={() => profile.hasDelivered ? setActiveTab('pnc') : setIsEditingProfile(true)}
                        className="text-[10px] font-black text-white bg-[#A78BFA] border-b-2 border-[#7C3AED] px-3 py-1.5 rounded-lg mt-4 hover:bg-[#7C3AED] transition-colors uppercase flex items-center gap-1"
                      >
                        <span>{language === 'am' ? 'ክፈት' : 'Record visits'}</span>
                        <span>→</span>
                      </button>
                    </div>
                    <div className="p-3.5 bg-[#F5F3FF] border-2 border-[#A78BFA] rounded-full text-[#7C3AED]">
                      <Heart size={24} className="stroke-[2.5px]" />
                    </div>
                  </div>

                  {/* Metric: Child vaccines */}
                  <div className="bg-white p-6 rounded-[2.2rem] border-4 border-[#FBBF24] flex items-center justify-between shadow-[8px_8px_0px_0px_#FBBF24] hover:translate-x-0.5 hover:translate-y-0.5 transition-all">
                    <div>
                      <span className="text-[10px] uppercase font-black text-[#D97706] tracking-wider font-mono block">
                        {language === 'am' ? 'የህፃናት ክትባቶች' : 'IMMUNIZATION ARCHIVES'}
                      </span>
                      <p className="text-3xl font-black text-slate-900 mt-2 leading-none">
                        {childCount} <span className="text-xs text-slate-500 font-bold">{language === 'am' ? 'ልጆች' : 'children'}</span>
                      </p>
                      <button 
                        onClick={() => setActiveTab('immunization')}
                        className="text-[10px] font-black text-slate-900 bg-[#FBBF24] border-b-2 border-[#D97706] px-3 py-1.5 rounded-lg mt-4 hover:bg-[#D97706] hover:text-white transition-all uppercase flex items-center gap-1"
                      >
                        <span>{language === 'am' ? 'ይግቡ' : 'Manage vaccines'}</span>
                        <span>→</span>
                      </button>
                    </div>
                    <div className="p-3.5 bg-[#FFFBEB] border-2 border-[#FBBF24] rounded-full text-[#D97706]">
                      <Baby size={24} className="stroke-[2.5px]" />
                    </div>
                  </div>

                  {/* Metric: Growth Tracker Logs */}
                  <div className="bg-white p-6 rounded-[2.2rem] border-4 border-[#10B981] flex items-center justify-between shadow-[8px_8px_0px_0px_#10B981] hover:translate-x-0.5 hover:translate-y-0.5 transition-all">
                    <div>
                      <span className="text-[10px] uppercase font-black text-[#059669] tracking-wider font-mono block">
                        {language === 'am' ? 'የህፃናት እድገት' : 'GROWTH RECORDS'}
                      </span>
                      <p className="text-3xl font-black text-slate-900 mt-2 leading-none">
                        {growthLogsCount} <span className="text-xs text-slate-500 font-bold">{language === 'am' ? 'መለኪያዎች' : 'entries'}</span>
                      </p>
                      <button 
                        onClick={() => setActiveTab('growth')}
                        className="text-[10px] font-black text-white bg-[#10B981] border-b-2 border-[#059669] px-3 py-1.5 rounded-lg mt-4 hover:bg-[#059669] transition-all uppercase flex items-center gap-1"
                      >
                        <span>{language === 'am' ? 'እድገት መዝግብ' : 'Track growth'}</span>
                        <span>→</span>
                      </button>
                    </div>
                    <div className="p-3.5 bg-[#ECFDF5] border-2 border-[#10B981] rounded-full text-[#059669]">
                      <TrendingUp size={24} className="stroke-[2.5px]" />
                    </div>
                  </div>

                </div>

                {/* Middle Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-4">
                  
                  {/* Left: Welcome information guide & tips */}
                  <div className="lg:col-span-8 space-y-8">
                    <div className="bg-white p-8 rounded-[2.5rem] border-4 border-[#FB7185] shadow-[8px_8px_0px_0px_#FB7185] space-y-6">
                      <h3 className="font-black text-slate-900 text-lg border-b-4 border-slate-100 pb-3 flex items-center gap-2">
                        <Zap className="text-[#FB7185] animate-bounce" size={20} />
                        {language === 'am' ? 'ፈጣን የማስፈጸሚያ መመሪያዎች' : 'Quick Interactive Clinical Guide'}
                      </h3>

                      <p className="text-xs text-slate-600 leading-relaxed font-semibold">
                        {language === 'am' 
                          ? 'በደቡብ ምዕራብ ኢትዮጵያ ህዝቦች ክልል በዳውሮ ዞን የታርጫ ከተማ የእናቶችና ጨቅላዎችን ጤንነት ለመጠበቅ የሚረዱ ዋና ዋና የተግባር መመሪያዎች እዚህ ይገኛሉ፡'
                          : 'Your clinical executive portal coordinates maternal health protocols, tracks milestones, and schedules automated immunizations:'}
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                        <div className="p-5 rounded-2xl border-2 border-[#14B8A6] bg-[#FDFCF0] space-y-2">
                          <h4 className="font-black text-xs text-teal-850 flex items-center gap-1.5 uppercase">
                            <span className="w-2.5 h-2.5 rounded-full bg-[#14B8A6] inline-block"></span>
                            {language === 'am' ? 'የቅድመ ወልድ (ANC)' : 'Prenatal Protocols'}
                          </h4>
                          <p className="text-[11px] text-slate-600 leading-relaxed font-medium">
                            {language === 'am'
                              ? 'የመጀመሪያውን የቅድመ ወልድ ክትትል ከተፀነሰ በ3 ወር ውስጥ ጀምሩ። የብረትና ፎሊክ እንክብሎችን በየቀኑ መውሰድ የደም ማነስን ይከላከላል።'
                              : 'Log 8 key medical visits. Focus on daily Iron-Folate (IFA) supplements of 1 tablet to protect babies.'}
                          </p>
                        </div>

                        <div className="p-5 rounded-2xl border-2 border-[#A78BFA] bg-[#FDFCF0] space-y-2">
                          <h4 className="font-black text-xs text-indigo-950 flex items-center gap-1.5 uppercase">
                            <span className="w-2.5 h-2.5 rounded-full bg-[#A78BFA] inline-block"></span>
                            {language === 'am' ? 'የድህረ ወልድ (PNC)' : 'Postnatal Protocols'}
                          </h4>
                          <p className="text-[11px] text-slate-600 leading-relaxed font-medium">
                            {language === 'am'
                              ? 'ከተወለደ በ24 ሰዓት ውስጥ የመጀመሪያውን የድህረ ወልድ ምርመራ ያድርጉ። ህፃኑን የመጀመሪያዎቹ 6 ወራት የእናት ጡት ወተት ብቻ መገገብ።'
                              : 'Perform crucial visits within 24 hours of childbirth. Focus on exclusive breastfeeding for 6 months.'}
                          </p>
                        </div>

                        <div className="p-5 rounded-2xl border-2 border-[#FBBF24] bg-[#FDFCF0] space-y-2">
                          <h4 className="font-black text-xs text-amber-950 flex items-center gap-1.5 uppercase">
                            <span className="w-2.5 h-2.5 rounded-full bg-[#FBBF24] inline-block"></span>
                            {language === 'am' ? 'ወቅቱን የጠበቀ ክትባት' : 'Childhood Vaccines'}
                          </h4>
                          <p className="text-[11px] text-slate-600 leading-relaxed font-medium">
                            {language === 'am'
                              ? 'ቢ.ሲ.ጂ፣ ፖሊዮ፣ ፔንታ እና ፒ.ሲ.ቪ ጨምሮ ሁሉንም የብሄራዊ EPI ክትባቶች በታርጫ ጤና ጣቢያ በነጻ ማግኘት ይችላሉ።'
                              : 'Obtain critical vaccines like BCG, OPV, Penta, PCV, and Measles on birth and 6-10-14 weeks milestones.'}
                          </p>
                        </div>

                        <div className="p-5 rounded-2xl border-2 border-[#FB7185] bg-[#FDFCF0] space-y-2">
                          <h4 className="font-black text-xs text-rose-950 flex items-center gap-1.5 uppercase">
                            <span className="w-2.5 h-2.5 rounded-full bg-[#FB7185] inline-block"></span>
                            {language === 'am' ? 'ባለሙያ አስቴር AI' : 'Sister Aster'}
                          </h4>
                          <p className="text-[11px] text-slate-600 leading-relaxed font-medium">
                            {language === 'am'
                              ? 'በዳውሮ ዞን ታርጫ ከተማ የጤና ኤክስቴንሽን መመሪያዎች መሠረት ባለሙያ አስቴር AIን በማናገር ፈጣን ጤና ነክ ምላሾችን ያግኙ።'
                              : 'Chat with our virtual Health Extension Worker Aster in Amharic about localized pediatric safety standards.'}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Fun retro-stylized daily reminder - Tilted with rotation! */}
                    <div className="transform -rotate-1 bg-[#FBBF24] p-6 rounded-[2.2rem] border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] text-[#1E293B] space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">💡</span>
                        <h4 className="font-black text-sm uppercase tracking-wider text-black">
                          {language === 'am' ? 'የቀኑ የጤና መልዕክት' : 'Daily Health Insight'}
                        </h4>
                      </div>
                      <p className="text-xs md:text-sm font-bold leading-relaxed">
                        {language === 'am'
                          ? '"ውድ እናት፤ ጤናማና ብርቱ ልጅ ለመውለድ በጥቅሉ በየቀኑ የብረትና ፎሊክ አሲድ (IFA) እንክብሎችን መውሰድዎን በፍጹም አይርሱ!"'
                          : '"Dear Mother; To deliver a healthy and strong infant, never forget to take your daily Iron and Folic Acid (IFA) supplements!"'}
                      </p>
                    </div>
                  </div>

                  {/* Right: Side Statistics Panel & Hotlines */}
                  <div className="lg:col-span-4 space-y-8">
                    
                    {/* Retro Stat Display tilted rotate-1 */}
                    <div className="transform rotate-1 bg-slate-900 text-white p-6 rounded-[2.2rem] border-4 border-black shadow-[8px_8px_0px_0px_#A78BFA] space-y-4">
                      <h4 className="font-black text-xs text-[#2DD4BF] uppercase tracking-wider font-mono">
                        📊 {language === 'am' ? 'የዛሬ የታርጫ ከተማ ስታቲስቲክስ' : 'Tercha Active Stats'}
                      </h4>
                      <div className="divide-y divide-slate-800 space-y-3 pt-1">
                        <div className="flex justify-between items-center text-xs font-bold pt-2">
                          <span className="text-slate-400">{language === 'am' ? 'የተመዘገቡ እናቶች' : 'Mothers Target'}</span>
                          <span className="text-[#FBBF24] font-mono font-black text-sm">4,812</span>
                        </div>
                        <div className="flex justify-between items-center text-xs font-bold pt-2">
                          <span className="text-slate-400">{language === 'am' ? 'የተከተቡ ህፃናት' : 'Immunization Target'}</span>
                          <span className="text-[#2DD4BF] font-mono font-black text-sm">98.1%</span>
                        </div>
                        <div className="flex justify-between items-center text-xs font-bold pt-2">
                          <span className="text-slate-400">{language === 'am' ? 'ክሊኒካዊ አልጋዎች' : 'Admissions status'}</span>
                          <span className="text-[#FB7185] font-black uppercase text-[10px] bg-rose-950 px-2 py-0.5 rounded border border-rose-850">24/7 Live</span>
                        </div>
                      </div>
                    </div>

                    {/* Hotline list */}
                    <div className="bg-white p-6 rounded-[2.5rem] border-4 border-[#2DD4BF] shadow-[8px_8px_0px_0px_#2DD4BF] space-y-4">
                      <h3 className="font-black text-slate-900 text-sm flex items-center gap-2 uppercase tracking-tight">
                        <Phone className="text-[#14B8A6]" size={18} />
                        {language === 'am' ? 'የጥሪና የጤና እውቂያ ስልኮች' : 'Tercha Health Hotlines'}
                      </h3>
                      <p className="text-xs text-slate-500 font-semibold leading-relaxed">
                        {language === 'am' ? 'ለአስተዳደር፣ ክትትልና የጤና ጥያቄዎች በቀጥታ በእነዚህ ስልኮች ይደውሉ፡' : 'Call these coordinator numbers directly for maternal healthcare and vaccination tracking:'}
                      </p>

                      <div className="space-y-3 pt-1">
                        <div className="p-3 bg-[#FAF9F6] rounded-2xl flex items-center justify-between border-2 border-black">
                          <div>
                            <p className="text-xs font-black text-slate-950">{language === 'am' ? 'ጤና ጣቢያ ሥራ አስኪያጅ' : 'Health Center Manager'}</p>
                            <p className="text-[10px] text-slate-500 font-bold">Tercha HC Manager</p>
                          </div>
                          <a href="tel:0946816753" className="bg-slate-900 text-white font-black text-xs px-3.5 py-1.5 rounded-xl border-b-2 border-black hover:bg-black font-mono">0946816753</a>
                        </div>

                        <div className="p-3 bg-[#FAF9F6] rounded-2xl flex items-center justify-between border-2 border-black">
                          <div>
                            <p className="text-xs font-black text-[#8B5CF6]">{language === 'am' ? 'የMCH አስተባባሪ' : 'MCH Coordinator'}</p>
                            <p className="text-[10px] text-slate-500 font-semibold">Maternal Program Lead</p>
                          </div>
                          <a href="tel:0910185660" className="bg-[#8B5CF6] text-white font-bold text-xs px-3.5 py-1.5 rounded-xl border-b-2 border-black hover:bg-violet-700 font-mono">0910185660</a>
                        </div>
                        
                        <div className="p-3 bg-[#FAF9F6] rounded-2xl flex items-center justify-between border-2 border-black">
                          <div>
                            <p className="text-xs font-black text-emerald-800">{language === 'am' ? 'የክትባት ክፍል' : 'Vaccination Office'}</p>
                            <p className="text-[10px] text-slate-500 font-semibold">EPI Immunizations</p>
                          </div>
                          <a href="tel:0974981872" className="bg-[#14B8A6] text-white font-bold text-xs px-3.5 py-1.5 rounded-xl border-b-2 border-black hover:bg-[#0D9488] font-mono">0974981872</a>
                        </div>

                        <div className="p-3 bg-rose-50 rounded-2xl flex items-center justify-between border-2 border-rose-600 shadow-[3px_3px_0px_0px_rgba(220,38,38,1)]">
                          <div>
                            <p className="text-xs font-black text-rose-950">{language === 'am' ? 'ልዩ አምቡላንስ የስልክ ጥሪ' : 'Ambulance Hotline'}</p>
                            <p className="text-[10px] text-rose-600 font-bold">Tercha Direct Ambulance</p>
                          </div>
                          <a href="tel:0926105982" className="bg-rose-600 text-white font-black text-xs px-3.5 py-1.5 rounded-xl border-b-2 border-rose-800 hover:bg-rose-700 font-mono">0926105982</a>
                        </div>
                      </div>
                    </div>
                  </div>

                </div>

              </div>
            )}

            {/* Tab: ANC Panel */}
            {activeTab === 'anc' && (
              <ANCPanel 
                language={language}
                profile={profile}
                saveProfile={handleSaveProfile}
              />
            )}

            {/* Tab: PNC Panel */}
            {activeTab === 'pnc' && (
              <PNCPanel 
                language={language}
                profile={profile}
                saveProfile={handleSaveProfile}
              />
            )}

            {/* Tab: Immunization EPI Panel */}
            {activeTab === 'immunization' && (
              <ImmunizationPanel 
                language={language}
                profile={profile}
              />
            )}

            {/* Tab: Growth Tracker */}
            {activeTab === 'growth' && (
              <GrowthTracker 
                language={language}
                profile={profile}
                onChildAddedOrUpdated={updateMetrics}
              />
            )}

            {/* Tab: Education Knowledge Library */}
            {activeTab === 'education' && (
              <EducationPanel 
                language={language}
              />
            )}

            {/* Tab: Facilities Directories */}
            {activeTab === 'directory' && (
              <DirectoryPanel 
                language={language}
              />
            )}

            {/* Tab: Chat Advisor Assistant (Sister Aster) */}
            {activeTab === 'advisor' && (
              <AdvisorPanel 
                language={language}
                profile={profile}
              />
            )}

          </div>
        )}

      </main>

      {/* Page Footer */}
      <footer className="bg-slate-900 border-t-4 border-black py-8 text-slate-300 text-center text-xs mt-auto">
        <div className="max-w-7xl mx-auto px-4 md:px-6 space-y-4">
          <p className="font-black text-white uppercase tracking-wider">
            {language === 'am' 
              ? 'የደቡብ ምዕራብ ኢትዮጵያ ህዝቦች ክልል • የዳውሮ ዞን • የታርጫ ከተማ አስተዳደር ጤና ጥበቃ መምሪያ' 
              : 'South West Ethiopia Peoples Region • Dawro Zone • Tercha City Administration MCH Program'}
          </p>
          <div className="flex justify-center items-center gap-1.5 text-[10px] text-slate-400 font-bold uppercase tracking-widest">
            <span className="w-2 h-2 rounded-full bg-[#2DD4BF]"></span>
            <span>{language === 'am' ? 'የዳውሮ ታርጫ ከተማ አስተዳደር ጤና ዲፓርትመንት' : 'Dawro Zone Tercha Administrative Health Unit'}</span>
          </div>

          {/* App Creator / MCH Officer Attribution */}
          <div className="inline-flex flex-col sm:flex-row items-center justify-center gap-2 bg-slate-800/80 border-2 border-slate-700 p-3.5 rounded-2xl max-w-2xl mx-auto text-slate-300 text-[11px] sm:text-xs">
            <span className="font-black text-[#A78BFA] uppercase tracking-wider whitespace-nowrap">
              {language === 'am' ? 'ባለቤት / መሪ አስተባባሪ፦' : 'App Maker / Lead Coordinator:'}
            </span>
            <span className="font-extrabold text-white">
              Nishan Teshome Mengesha
            </span>
            <span className="hidden sm:inline text-slate-500">|</span>
            <span className="font-semibold text-teal-400">
              {language === 'am' ? 'የታርጫ ከተማ ጤና ጽሕፈት ቤት የእናቶችና ሕፃናት ጤና (MCH) ኦፊሰር' : 'Tercha Town Health Office MCH Officer'}
            </span>
          </div>

          <p className="text-slate-500 font-medium">
            {language === 'am'
              ? '© 2026 የታርጫ ከተማ የእናቶችና ህፃናት ጤና አጠባበቅ ማስፈጸሚያ ረዳት AI ፖርታል። መብቱ በህግ የተጠበቀ ነው።'
              : '© 2026 Tercha City Maternal & Child Health Support Applet. Dedicatedly developed for mothers, community health workers and HEWs.'}
          </p>
        </div>
      </footer>
    </div>
  );
}
