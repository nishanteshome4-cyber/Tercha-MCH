import React, { useState, useEffect } from 'react';
import { ChildProfile, ImmunizationDose, Language, MotherProfile } from '../types';
import { 
  Bell, 
  BellRing, 
  Smartphone, 
  AlertCircle, 
  CheckCircle, 
  Copy, 
  Send, 
  X, 
  Check, 
  Volume2, 
  CalendarDays, 
  AlertTriangle,
  Zap,
  Clock,
  Trash2,
  Info
} from 'lucide-react';
import { formatDateBothSystems } from '../utils/ethiopianCalendar';

interface NotificationCenterProps {
  language: Language;
  profile: MotherProfile;
  onChildAddedOrUpdated?: () => void;
}

interface UpcomingAlert {
  childName: string;
  dob: string;
  doseId: string;
  vaccineName: string;
  vaccineAmharic: string;
  recommendedWeeks: number;
  dueDate: string;
  daysRemaining: number;
  category: 'tomorrow' | 'today' | 'overdue' | 'future';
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
  { id: 'measles2', name: 'Measles 2', amharicName: 'Measles 2', diseaseCovered: 'Measles Booster', diseaseCoveredAm: 'የኩፍኝ ማጠናከሪያ ክትባት', recommendedAgeWeeks: 65, recommendedAgeLabel: '15 Months', recommendedAgeLabelAm: 'በ15 ወር (65 ሳምንት)', completed: false },
];

export default function NotificationCenter({ language, profile, onChildAddedOrUpdated }: NotificationCenterProps) {
  const [alerts, setAlerts] = useState<UpcomingAlert[]>([]);
  const [permissionStatus, setPermissionStatus] = useState<string>('default');
  const [isSimulationOpen, setIsSimulationOpen] = useState(false);
  const [activeToast, setActiveToast] = useState<{ message: string; subMessage: string; isSms?: boolean } | null>(null);
  const [lastNotificationTime, setLastNotificationTime] = useState<number>(0);

  // Monitor browser API permission status
  useEffect(() => {
    if ('Notification' in window) {
      setPermissionStatus(Notification.permission);
    }
  }, []);

  // Request native browser notifications permission
  const requestNotificationPermission = async () => {
    if (!('Notification' in window)) {
      alert(language === 'am' ? 'የእርስዎ አሳሽ የዴስክቶፕ ማሳወቂያዎችን አይደግፍም' : 'Your browser does not support desktop alerts.');
      return;
    }
    try {
      const permission = await Notification.requestPermission();
      setPermissionStatus(permission);
      if (permission === 'granted') {
        triggerDesktopNotification(
          language === 'am' ? 'ማሳወቂያዎች በርተዋል!' : 'Notifications Activated!',
          language === 'am' ? 'የክትባት አስታዋሾችን እዚህ ያገኛሉ' : 'You will receive clinic alerts here a day before milestones!'
        );
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Run dynamic scanning on child schedules
  const scanMaternalMilestones = () => {
    const savedKids = localStorage.getItem('tercha_children_profiles');
    const savedRecords = localStorage.getItem('tercha_children_doses');
    
    if (!savedKids) {
      setAlerts([]);
      return;
    }

    try {
      const children: ChildProfile[] = JSON.parse(savedKids);
      const doseRecords: { [childName: string]: ImmunizationDose[] } = savedRecords ? JSON.parse(savedRecords) : {};
      const newAlerts: UpcomingAlert[] = [];
      
      const today = new Date();
      // Reset hours to align accurate day differences
      const todayDateOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());

      children.forEach(child => {
        const childDoses = doseRecords[child.name] || [];
        const birthDate = new Date(child.dob);
        const birthDateOnly = new Date(birthDate.getFullYear(), birthDate.getMonth(), birthDate.getDate());

        childDoses.forEach(dose => {
          // If already completed, no reminder needed
          if (dose.completed) return;

          // Milestone due date
          const dueDate = new Date(birthDateOnly.getTime());
          dueDate.setDate(dueDate.getDate() + (dose.recommendedAgeWeeks * 7));

          // Difference in days
          const diffTime = dueDate.getTime() - todayDateOnly.getTime();
          const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

          let category: 'tomorrow' | 'today' | 'overdue' | 'future' = 'future';
          if (diffDays === 1) {
            category = 'tomorrow';
          } else if (diffDays === 0) {
            category = 'today';
          } else if (diffDays < 0) {
            category = 'overdue';
          }

          // Register in alert deck if it is upcoming tomorrow, today, or overdue
          if (category === 'tomorrow' || category === 'today' || (category === 'overdue' && diffDays >= -60)) {
            newAlerts.push({
              childName: child.name,
              dob: child.dob,
              doseId: dose.id,
              vaccineName: dose.name,
              vaccineAmharic: dose.amharicName,
              recommendedWeeks: dose.recommendedAgeWeeks,
              dueDate: dueDate.toISOString().split('T')[0],
              daysRemaining: diffDays,
              category
            });
          }
        });
      });

      // Sort: urgent tomorrow first, then today, then overdue
      newAlerts.sort((a, b) => {
        const order = { tomorrow: 1, today: 2, overdue: 3, future: 4 };
        return order[a.category] - order[b.category] || a.daysRemaining - b.daysRemaining;
      });

      setAlerts(newAlerts);

      // Trigger standard local notification if change detected and has dynamic permissions
      const tomorrowAlerts = newAlerts.filter(a => a.category === 'tomorrow');
      if (tomorrowAlerts.length > 0 && Notification.permission === 'granted') {
        const now = Date.now();
        // Prevent spam throttle (once every 10 seconds)
        if (now - lastNotificationTime > 10000) {
          const first = tomorrowAlerts[0];
          const textEN = `Milestone Alert: Tomorrow is ${first.childName}'s due date for ${first.vaccineName}!`;
          const textAM = `የክትባት አስታዋሽ፡ ነገ የልጅዎ ${first.childName} የ${first.vaccineAmharic} ክትባት ቀን ነው!`;
          triggerDesktopNotification(
            language === 'am' ? 'ነገ ክትባት አለ!' : 'Vaccination Milestone Tomorrow!',
            language === 'am' ? textAM : textEN
          );
          setLastNotificationTime(now);
        }
      }

    } catch (e) {
      console.error('Error scanning milestones', e);
    }
  };

  // Run alert scans on mount & every 3 seconds to capture dynamic modifications
  useEffect(() => {
    scanMaternalMilestones();
    const interval = setInterval(scanMaternalMilestones, 3000);
    return () => clearInterval(interval);
  }, [language, lastNotificationTime]);

  const triggerDesktopNotification = (title: string, body: string) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        const option = {
          body,
          icon: '/favicon.ico',
          silent: false,
          requireInteraction: true
        };
        new Notification(title, option);
      } catch (err) {
        console.warn('Native alert failed in sandboxed iframe setup.', err);
      }
    }

    // Trigger in-app beautiful sliding dynamic alert popup
    setActiveToast({
      message: title,
      subMessage: body,
      isSms: false
    });

    // Auto dismiss after 10s
    setTimeout(() => {
      setActiveToast(null);
    }, 10000);
  };

  // Setup testing suite of clinics & mothers
  const runSimulation = (weeksOffset: number, mockName: string, gender: 'male' | 'female' = 'male') => {
    try {
      const savedKids = localStorage.getItem('tercha_children_profiles');
      const savedRecords = localStorage.getItem('tercha_children_doses');
      
      const children: ChildProfile[] = savedKids ? JSON.parse(savedKids) : [];
      const doseRecords: { [childName: string]: ImmunizationDose[] } = savedRecords ? JSON.parse(savedRecords) : {};

      // Calculate perfect DOB for tomorrow milestone
      // We want `birth + recommendedAgeWeeks * 7 - today = 1 day`
      // So DOB must be exactly `recommendedAgeWeeks * 7 - 1` days ago!
      const daysAgo = (weeksOffset * 7) - 1;
      const calculatedDob = new Date();
      calculatedDob.setDate(calculatedDob.getDate() - daysAgo);
      const dobString = calculatedDob.toISOString().split('T')[0];

      // Clean duplicate
      const refinedName = `${mockName} [Test]`;
      const targetChildren = children.filter(c => c.name !== refinedName);
      
      const newChild: ChildProfile = {
        name: refinedName,
        dob: dobString,
        gender
      };

      const updatedChildren = [newChild, ...targetChildren];
      const updatedRecords = {
        ...doseRecords,
        [newChild.name]: defaultEPIVaccines.map(v => ({ ...v, completed: false }))
      };

      localStorage.setItem('tercha_children_profiles', JSON.stringify(updatedChildren));
      localStorage.setItem('tercha_children_doses', JSON.stringify(updatedRecords));

      // Close modal
      setIsSimulationOpen(false);

      // Trigger callback if defined
      if (onChildAddedOrUpdated) {
        onChildAddedOrUpdated();
      }

      // Re-scan immediately
      setTimeout(() => {
        scanMaternalMilestones();
        // Show simulated notification alert!
        const doseToHighlight = defaultEPIVaccines.find(v => v.recommendedAgeWeeks === weeksOffset) || defaultEPIVaccines[2];
        const titleEN = `🔔 Milestones Triggered: Tomorrow!`;
        const descEN = `Child ${refinedName} is exactly a day away from ${doseToHighlight.name} vaccination milestone.`;
        const titleAM = `🔔 የኢጊፒ ክትባት መርሐግብር ቀስቅሷል!`;
        const descAM = `የልጅዎ ${refinedName} ነገ የ${doseToHighlight.amharicName} ክtበት መውሰጃ ቀን ነው።`;
        
        triggerDesktopNotification(
          language === 'am' ? titleAM : titleEN,
          language === 'am' ? descAM : descEN
        );
      }, 500);

    } catch (e) {
      console.error(e);
    }
  };

  // Purge test simulations to keep local storage clean
  const purgeSimulations = () => {
    try {
      const savedKids = localStorage.getItem('tercha_children_profiles');
      const savedRecords = localStorage.getItem('tercha_children_doses');
      if (!savedKids) return;

      const children: ChildProfile[] = JSON.parse(savedKids);
      const doseRecords = savedRecords ? JSON.parse(savedRecords) : {};

      const refinedKids = children.filter(c => !c.name.includes('[Test]'));
      const refinedRecords: any = {};
      
      refinedKids.forEach(c => {
        refinedRecords[c.name] = doseRecords[c.name];
      });

      localStorage.setItem('tercha_children_profiles', JSON.stringify(refinedKids));
      localStorage.setItem('tercha_children_doses', JSON.stringify(refinedRecords));

      if (onChildAddedOrUpdated) {
        onChildAddedOrUpdated();
      }
      scanMaternalMilestones();

      alert(language === 'am' ? 'የሙከራ ህጻናት መረጃዎች በተሳካ ሁኔታ ተሰርዘዋል!' : 'All mock simulation profiles purged from storage!');
    } catch (err) {
      console.error(err);
    }
  };

  const currentPhone = profile.phone || '0910185660';

  return (
    <div className="space-y-4" id="notification-center">
      {/* Dynamic Toast / SMS Simulated Alert Pop */}
      {activeToast && (
        <div className="fixed top-24 left-4 right-4 md:left-auto md:right-6 md:w-[380px] z-50 animate-fade-in">
          <div className="bg-slate-950 text-white rounded-3xl border-4 border-black p-5 shadow-[5px_5px_0px_0px_rgba(20,184,166,1)] space-y-3 relative">
            <button 
              onClick={() => setActiveToast(null)} 
              className="absolute top-3 right-3 text-slate-400 hover:text-white transition-all text-xs font-bold"
            >
              ✕
            </button>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-teal-500 text-slate-950 shrink-0">
                <BellRing size={20} className="animate-bounce" />
              </div>
              <div>
                <h4 className="font-black text-teal-400 text-xs sm:text-sm">{activeToast.message}</h4>
                <p className="text-[10px] text-slate-400 font-bold uppercase">{language === 'am' ? 'የመሳሪያዎ ማሳወቂያ' : 'SYSTEM LOCAL ALERT'}</p>
              </div>
            </div>
            <p className="text-slate-200 text-xs leading-relaxed font-semibold bg-slate-900 p-3 rounded-2xl border border-slate-800">
              {activeToast.subMessage}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(activeToast.subMessage);
                  alert(language === 'am' ? 'የኤስኤምኤስ አስታዋሽ ተገልብጧል!' : 'SMS draft copied to clipboard!');
                }}
                className="flex-1 bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 text-[10px] font-black py-2 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Copy size={11} className="text-teal-400" />
                <span>{language === 'am' ? 'ፅሁፉን ቅዳ' : 'Copy SMS Text'}</span>
              </button>
              <a
                href={`sms:${currentPhone}?body=${encodeURIComponent(activeToast.subMessage)}`}
                className="flex-1 bg-teal-500 hover:bg-teal-600 text-slate-950 text-[10px] font-black py-2 rounded-xl transition-all flex items-center justify-center gap-1.5"
              >
                <Send size={11} />
                <span>{language === 'am' ? 'አስነሳ/ላክ' : 'Send via SMS'}</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Primary Card */}
      <div className="bg-white p-6 rounded-[2.5rem] border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 bg-rose-50 rounded-2xl border border-rose-300 text-rose-500 relative">
              <Bell size={22} className={alerts.length > 0 ? 'animate-swing origin-top' : ''} />
              {alerts.length > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-600 text-white rounded-full flex items-center justify-center text-[10px] font-black animate-pulse">
                  {alerts.length}
                </span>
              )}
            </div>
            <div>
              <h3 className="font-extrabold text-slate-950 text-sm sm:text-base leading-tight">
                {language === 'am' ? 'የተቀናጀ የክትባት አስታዋሾችና ኤስኤምኤስ' : 'Automated MCH Alert Dispatcher'}
              </h3>
              <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">
                {language === 'am' ? 'የዳውሮ ታርጫ ዞን ክሊኒካል ኔትወርክ' : 'Tercha Maternal Notification Dispatch System'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 text-[11px]">
            {permissionStatus !== 'granted' ? (
              <button
                onClick={requestNotificationPermission}
                className="bg-amber-100 hover:bg-amber-200 text-amber-950 border-2 border-amber-300 px-3 py-1.5 rounded-xl font-extrabold flex items-center gap-1 transition-all"
                title="Enable Native OS Desktop alerts"
              >
                <Volume2 size={12} className="text-amber-700 animate-pulse" />
                <span>{language === 'am' ? 'የስልክ ማሳወቂያ ፍቀድ' : 'Enable Device Alerts'}</span>
              </button>
            ) : (
              <span className="bg-emerald-50 text-emerald-800 border border-emerald-300 px-3 py-1.5 rounded-xl font-extrabold flex items-center gap-1 cursor-default">
                <Check size={12} className="text-emerald-600 font-extrabold" />
                <span>{language === 'am' ? 'የስልክ ማሳወቂያ በርቷል' : 'Device Alerts Enabled'}</span>
              </span>
            )}

            <button
              onClick={() => setIsSimulationOpen(true)}
              className="bg-purple-50 hover:bg-purple-100 text-purple-900 border-2 border-purple-300 px-3 py-1.5 rounded-xl font-extrabold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Zap size={12} className="text-purple-600 fill-purple-301 animate-bounce" />
              <span>{language === 'am' ? 'ሙከራ ቀስቅስ (Test Engine)' : 'Trigger Alert Test'}</span>
            </button>
          </div>
        </div>

        {/* Live Active Notifications Center Deck status */}
        {alerts.length === 0 ? (
          <div className="bg-slate-50 border-2 border-dashed border-slate-200 p-8 rounded-3xl text-center space-y-2">
            <span className="text-2xl block animate-bounce">🛡️</span>
            <p className="text-xs font-black text-slate-700">
              {language === 'am' ? 'ምንም ወቅታዊ አስታዋሽ የለም (ደህንነት ደረጃ፡ ከፍተኛ)' : 'No pending vaccinations due today or tomorrow!'}
            </p>
            <p className="text-[10px] text-slate-400 max-w-md mx-auto leading-relaxed font-bold">
              {language === 'am' 
                ? 'ምንም ህጻን ነገ መውሰድ ያለበት ወሳኝ ክትባት የለም። ለሙከራ ከላይ "ሙከራ ቀስቅስ" የሚለውን በመጫን በየቀኑ የሚደረጉትን ማሳወቂያዎች አስመስለው ያረጋግጡ።' 
                : 'All child vaccination charts are fully current. To evaluate real-time notifications, click the "Trigger Alert Test" button.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3 max-h-[290px] overflow-y-auto pr-1">
            <div className="bg-teal-50 border border-teal-200 p-3 rounded-2xl flex items-start gap-2 text-[11px] font-bold text-teal-950">
              <Info size={14} className="text-teal-700 shrink-0 mt-0.5" />
              <div>
                <span>{language === 'am' ? 'ወቅታዊ አስታዋሽ ተገኝቷል!' : 'Upcoming Active Schedule Alert!'}</span>
                <p className="text-[10px] text-teal-800 font-medium mt-0.5">
                  {language === 'am' 
                    ? 'ከታች የተዘረዘሩት ክትባቶች በ1 ቀን ውስጥ ለሚወሰዱ ህፃናት የተዘጋጁ ናቸው። የተዘጋጀውን ኤስኤምኤስ በእርሰዎ ስልክ native መተግበሪያ ለመላክ "እርምጃ" ቁልፎችን ይጠቀሙ።'
                    : 'The immunization milestones below are scheduled for tomorrow. Click the actions to trigger notification text or pre-formatted SMS.'}
                </p>
              </div>
            </div>

            {alerts.map((alert, i) => {
              const isTomorrow = alert.category === 'tomorrow';
              const isToday = alert.category === 'today';
              const isOverdue = alert.category === 'overdue';

              const vaccineLabel = language === 'am' ? alert.vaccineAmharic : alert.vaccineName;
              const alertSmsText = language === 'am'
                ? `ሰላም ወ/ሮ ${profile.name || 'እናት'}፤ የልጅዎ ${alert.childName} የ${vaccineLabel} ክትባት ነገ መወሰድ አለበት። እባክዎን በታርጫ ከተማ ጤና ጣቢያ ቀበሌ ${profile.kebele || '-'} በመገኘት በነጻ ያሰጡ።`
                : `Dear Mrs. ${profile.name || 'Mother'}, your baby ${alert.childName} is due for ${vaccineLabel} tomorrow ${alert.dueDate}. Please visit Tercha City Health Center.`;

              return (
                <div 
                  key={i}
                  className={`p-4 rounded-2xl border-2 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    isTomorrow 
                      ? 'bg-amber-50 border-amber-300' 
                      : isToday 
                        ? 'bg-rose-50 border-rose-300' 
                        : 'bg-indigo-50 border-indigo-200'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className={`text-[9px] font-black px-2 py-0.5 rounded-md uppercase border ${
                        isTomorrow 
                          ? 'bg-amber-600 text-white border-amber-700' 
                          : isToday 
                            ? 'bg-rose-600 text-white border-rose-700' 
                            : 'bg-indigo-600 text-white border-indigo-700'
                      }`}>
                        {isTomorrow 
                          ? (language === 'am' ? 'ነገ የሚወሰድ' : 'Due Tomorrow (24h)') 
                          : isToday 
                            ? (language === 'am' ? 'ዛሬ የሚወሰድ' : 'Due Today') 
                            : (language === 'am' ? 'ማለፊያ ቀን ያለፈው' : `Overdue (${Math.abs(alert.daysRemaining)} days)`)}
                      </span>
                      <span className="font-mono text-[11px] text-slate-500">Scheduled: {alert.dueDate}</span>
                    </div>

                    <h4 className="font-black text-slate-900 text-xs sm:text-sm">
                      {alert.childName} • {language === 'am' ? alert.vaccineAmharic : alert.vaccineName}
                    </h4>
                    
                    <p className="text-[11px] text-slate-500 font-semibold leading-relaxed">
                      {language === 'am' 
                        ? `ነገ ህጻኑ ${alert.recommendedWeeks} ሳምንት ይሞላዋል። ክትባት መውሰድ ያለበት በሽታ እክል፡ ${language === 'am' ? 'ለሕፃናት ገዳይ በሽታዎች' : 'preventable conditions.'}`
                        : `Vaccination target milestone: Week ${alert.recommendedWeeks} post-birth.`}
                    </p>
                  </div>

                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(alertSmsText);
                        alert(language === 'am' ? 'አስታዋሽ ኤስኤምኤስ በጥንቃቄ ተገልብጧል!' : 'SMS draft copied successfully!');
                      }}
                      className="bg-slate-900 text-white hover:bg-black text-[10px] font-black py-2 px-3 rounded-xl border-b-2 border-black flex items-center gap-1 cursor-pointer transition-colors"
                      title="Copy SMS text"
                    >
                      <Copy size={11} className="text-teal-400" />
                      <span>{language === 'am' ? 'ገልብጥ' : 'Copy SMS'}</span>
                    </button>

                    <a
                      href={`sms:${currentPhone}?body=${encodeURIComponent(alertSmsText)}`}
                      className="bg-teal-500 hover:bg-teal-600 text-slate-950 font-black text-[10px] py-2 px-3 rounded-xl border-b-2 border-teal-700 flex items-center gap-1 transition-colors"
                    >
                      <Send size={11} />
                      <span>{language === 'am' ? 'ላክ (SMS)' : 'Launch SMS'}</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Simulator setup popup backdrop */}
      {isSimulationOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border-4 border-black p-6 sm:p-8 max-w-md w-full shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] space-y-5">
            <div className="flex justify-between items-start border-b-2 border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Zap size={20} className="text-purple-600 fill-purple-200" />
                <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">
                  {language === 'am' ? 'የህፃናት ክትባት አስታዋሽ ማስመሰያ' : 'MCH Vaccination Test Center'}
                </h3>
              </div>
              <button onClick={() => setIsSimulationOpen(false)} className="p-1 hover:bg-slate-100 rounded-lg cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <p className="text-xs text-slate-500 font-semibold leading-relaxed">
              {language === 'am'
                ? 'ለማሳያነት በትክክል ነገ ክትባት የሚወስድ ሕፃን መገለጫ በስልክዎ ላይ ይፍጠሩ። ስርዓቱ ዕድሜውን አሰልቶ ነገ ክትባት እንዳለበት ይደርስበታል።'
                : 'Instantly insert a mock baby whose birth date falls exactly a day before standard EPI vaccination checkpoints, allowing full live notification triggers:'}
            </p>

            <div className="grid grid-cols-1 gap-2.5 pt-2">
              <button
                onClick={() => runSimulation(6, 'Yosef Chala', 'male')}
                className="w-full text-left p-3.5 rounded-2xl border-2 border-black bg-purple-50 hover:bg-purple-100 transition-all text-xs font-black text-purple-950 flex justify-between items-center cursor-pointer"
              >
                <div>
                  <span>👶 {language === 'am' ? 'ሳሙኤል ዳዊት (የ6ኛ ሳምንት ክትባት)' : 'Yosef Chala (6-Week Milestone)'}</span>
                  <span className="block text-[10px] text-purple-600 font-bold mt-0.5">
                    {language === 'am' ? 'ነገ Pentagon 1 እና Rota 1 ይፈልጋል' : 'Due tomorrow: Pentavalent 1, OPV 1, PCV 1, Rota 1'}
                  </span>
                </div>
                <Zap size={14} className="text-purple-600" />
              </button>

              <button
                onClick={() => runSimulation(14, 'Martha Abera', 'female')}
                className="w-full text-left p-3.5 rounded-2xl border-2 border-black bg-teal-50 hover:bg-teal-100 transition-all text-xs font-black text-teal-950 flex justify-between items-center cursor-pointer"
              >
                <div>
                  <span>👧 {language === 'am' ? 'ማርታ አበራ (የ14ኛ ሳምንት ክትባት)' : 'Martha Abera (14-Week Milestone)'}</span>
                  <span className="block text-[10px] text-teal-600 font-bold mt-0.5">
                    {language === 'am' ? 'ነገ Pentavalent 3 እና IPV ይፈልጋል' : 'Due tomorrow: Pentavalent 3, OPV 3, PCV 3, IPV'}
                  </span>
                </div>
                <Zap size={14} className="text-teal-600" />
              </button>

              <button
                onClick={() => runSimulation(39, 'Dawit Chanyalew', 'male')}
                className="w-full text-left p-3.5 rounded-2xl border-2 border-black bg-rose-50 hover:bg-rose-100 transition-all text-xs font-black text-rose-950 flex justify-between items-center cursor-pointer"
              >
                <div>
                  <span>👶 {language === 'am' ? 'ዳዊት ጫንያለው (የ9ኛ ወር ኩፍኝ ክትባት)' : 'Dawit Chanyalew (9-Month Measles)'}</span>
                  <span className="block text-[10px] text-rose-500 font-bold mt-0.5">
                    {language === 'am' ? 'ነገ የኩፍኝ መከላከያ ክትባት ይፈልጋል' : 'Due tomorrow: Measles 1 Vaccine'}
                  </span>
                </div>
                <Zap size={14} className="text-rose-500" />
              </button>
            </div>

            <div className="flex gap-2 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={purgeSimulations}
                className="flex-1 bg-red-50 hover:bg-red-100 text-red-800 font-black py-2.5 rounded-xl border border-red-200 text-xs transition-colors cursor-pointer"
              >
                🗑️ {language === 'am' ? 'የሙከራ ህጻናት አጥፋ' : 'Purge Mock Kids'}
              </button>
              <button
                type="button"
                onClick={() => setIsSimulationOpen(false)}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-800 font-black py-2.5 rounded-xl border border-slate-200 text-xs transition-colors cursor-pointer"
              >
                {language === 'am' ? 'ዝጋ' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
