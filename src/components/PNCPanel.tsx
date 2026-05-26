import React, { useState, useEffect } from 'react';
import { MotherProfile, PNCContact, Language } from '../types';
import { Calendar, CheckCircle, FileText, PlusCircle, AlertTriangle, Eye, ShieldAlert, MessageSquare, Smartphone, Bell, X, Send, Copy } from 'lucide-react';
import { formatDateBothSystems } from '../utils/ethiopianCalendar';

interface PNCPanelProps {
  language: Language;
  profile: MotherProfile;
  saveProfile: (p: MotherProfile) => void;
}

const defaultPNCContacts: PNCContact[] = [
  { contactNumber: 1, recommendedPeriod: '24 Hours', recommendedPeriodAm: 'በመጀመሪያዎቹ 24 ሰዓታት', recommendedDays: 1, completed: false, motherOk: true, babyOk: true },
  { contactNumber: 2, recommendedPeriod: '48-72 Hours (3 Days)', recommendedPeriodAm: 'በ3ኛው ቀን (48-72 ሰዓታት)', recommendedDays: 3, completed: false, motherOk: true, babyOk: true },
  { contactNumber: 3, recommendedPeriod: '7-14 Days (1-2 Weeks)', recommendedPeriodAm: 'በ7ኛው እስከ 14ኛው ቀን', recommendedDays: 10, completed: false, motherOk: true, babyOk: true },
  { contactNumber: 4, recommendedPeriod: '6 Weeks', recommendedPeriodAm: 'በ6ኛው ሳምንት (42 ቀናት)', recommendedDays: 42, completed: false, motherOk: true, babyOk: true },
];

export default function PNCPanel({ language, profile, saveProfile }: PNCPanelProps) {
  const [contacts, setContacts] = useState<PNCContact[]>([]);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  // Form states
  const [visitingDate, setVisitingDate] = useState('');
  const [motherHealthOk, setMotherHealthOk] = useState(true);
  const [babyHealthOk, setBabyHealthOk] = useState(true);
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

  // Auto-draft PNC message
  useEffect(() => {
    if (activeSmsContact !== null && profile.name) {
      const matchContact = contacts.find(c => c.contactNumber === activeSmsContact);
      if (matchContact) {
        const periodStr = language === 'am' ? matchContact.recommendedPeriodAm : matchContact.recommendedPeriod;
        const amMsg = `ሰላም ወ/ሮ ${profile.name}፤ የእርስዎ የድህረ ወልድ (PNC) እርዳታ ንክኪ ${activeSmsContact} (${periodStr}) የክትትል ቀን ቀርቧል። እባክዎን ህጻኑን ይዘው በታርጫ ከተማ ክሊኒክ ጤና ጣቢያ ቀበሌ ${profile.kebele || '-'} ይገኙ። የታርጫ ጤና መምሪያ።`;
        const enMsg = `Dear Mrs. ${profile.name}, your postpartum PNC visit #${activeSmsContact} (${periodStr}) is scheduled. Please visit Tercha City Health Center (Kebele ${profile.kebele || '-'}) with your child. Stay healthy!`;
        setCustomSmsText(language === 'am' ? amMsg : enMsg);
      }
    }
  }, [activeSmsContact, profile, language, contacts]);

  // Load PNC logs
  useEffect(() => {
    const saved = localStorage.getItem('tercha_pnc_contacts');
    if (saved) {
      try {
        setContacts(JSON.parse(saved));
      } catch (e) {
        setContacts(defaultPNCContacts);
      }
    } else {
      setContacts(defaultPNCContacts);
    }
  }, []);

  const saveContacts = (updated: PNCContact[]) => {
    setContacts(updated);
    localStorage.setItem('tercha_pnc_contacts', JSON.stringify(updated));
  };

  const calculatePNCDate = (daysNeeded: number): string => {
    if (!profile.deliveryDate) return '';
    const delDate = new Date(profile.deliveryDate);
    delDate.setDate(delDate.getDate() + daysNeeded);
    return formatDateBothSystems(delDate, language);
  };

  const handleSavePNCRecord = (index: number) => {
    const updated = [...contacts];
    updated[index] = {
      ...updated[index],
      completed: true,
      visitedDate: visitingDate || new Date().toISOString().split('T')[0],
      motherOk: motherHealthOk,
      babyOk: babyHealthOk,
      notes: notes || undefined
    };
    saveContacts(updated);
    setEditingIndex(null);
    setVisitingDate('');
    setMotherHealthOk(true);
    setBabyHealthOk(true);
    setNotes('');
  };

  const handleResetPNCRecord = (index: number) => {
    const updated = [...contacts];
    updated[index] = {
      ...updated[index],
      completed: false,
      visitedDate: undefined,
      notes: undefined
    };
    saveContacts(updated);
  };

  const handleEditPNCRecord = (index: number) => {
    const c = contacts[index];
    setVisitingDate(c.visitedDate || new Date().toISOString().split('T')[0]);
    setMotherHealthOk(c.motherOk);
    setBabyHealthOk(c.babyOk);
    setNotes(c.notes || '');
    setEditingIndex(index);
  };

  const babyDangerSigns = [
    { am: "ጡት ለመጥባት እምቢ ማለት ወይም አለመቻል", en: "Inability to suckle or poor breastfeeding" },
    { am: "ከፍተኛ ትኩሳት (ከ 37.5°C በላይ) ወይም የሰውነት ቅዝቃዜ (ከ 35.5°C በታች)", en: "High fever (>37.5°C) or very cold body (<35.5°C)" },
    { am: "ፈጣን ወይም አስቸጋሪ አተነፋፈስ (በደቂቃ 60 እና ከዚያ በላይ)", en: "Fast breathing (60+ breaths per minute) or grunting" },
    { am: "የእምብርት ማበጥ፣ መቅላት ወይም መግል መውጣት", en: "Swelling, redness, or pus at the umbilical cord" },
    { am: "የሰውነት መንቀጥቀጥ ወይም መስነፍ (መንቀሳቀስ መተው)", en: "Fits/convulsions or lethargy/no movement" },
    { am: "አይን ወይም ሰውነት በጣም ቢጫ መሆን (ጃንዲስ)", en: "Yellow eyes or skin (neonatal jaundice)" }
  ];

  return (
    <div className="space-y-8" id="pnc-panel">
      {/* Header banner */}
      <div className="p-8 bg-[#F5F3FF] text-[#7C3AED] rounded-[2.5rem] border-4 border-[#A78BFA] flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-[8px_8px_0px_0px_#A78BFA]">
        <div>
          <h2 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight uppercase">
            {language === 'am' ? 'የድህረ ወልድ ክትትል (PNC)' : 'Postnatal Care (PNC) Tracker'}
          </h2>
          <p className="text-sm mt-1.5 text-indigo-950 max-w-xl font-semibold leading-relaxed">
            {language === 'am'
              ? 'ከወሊድ በኋላ ባሉት የመጀመሪያ ቀናትና ሳምንታት የእናትን መዳን እንዲሁም የጨቅላውን ጤንነት በትኩረት ለማረጋገጥ የሚሰጥ ወሳኝ ክሊኒካዊ ክትትል።'
              : 'Keep track of the crucial 4 checkups for mother and baby after delivery to prevent complications and support newborn growth.'}
          </p>
        </div>
        <div className="flex flex-col items-start md:items-end bg-white py-3 px-5 rounded-2xl border-2 border-[#A78BFA] shadow-sm shrink-0 font-bold">
          <span className="text-[10px] font-black uppercase tracking-wider text-[#7C3AED] font-mono">
            {language === 'am' ? 'የወሊድ ሁኔታ' : 'Delivery Status'}
          </span>
          {profile.hasDelivered ? (
            <div className="text-right">
              <span className="inline-block text-xs font-black text-white bg-[#7C3AED] px-2.5 py-1 rounded-full mt-1.5 uppercase">
                {language === 'am' ? 'ልጅ ተወልዷል' : 'Given Birth'}
              </span>
              <p className="text-[10px] text-indigo-805 mt-1.5 font-mono font-black">
                DoB: {profile.deliveryDate}
              </p>
            </div>
          ) : (
            <span className="text-xs text-slate-500 font-black mt-1 uppercase">
              {language === 'am' ? 'እየተጠበቀ ነው' : 'Awaiting delivery'}
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* PNC timeline */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-white p-8 rounded-[2.5rem] border-4 border-[#A78BFA] shadow-[8px_8px_0px_0px_#A78BFA]">
            <h3 className="font-black text-slate-900 border-b-4 border-slate-100 pb-3.5 flex items-center gap-2 text-lg">
              <Calendar className="text-[#7C3AED]" size={22} />
              {language === 'am' ? 'የድህረ ወልድ ጉብኝት መርሐግብር (4ቱ ወሳኝ ቀጠሮዎች)' : 'Postnatal Visit Schedule (4 Critical Contacts)'}
            </h3>

            {!profile.hasDelivered ? (
              <div className="py-12 text-center text-slate-500">
                <ShieldAlert className="mx-auto text-[#FBBF24] mb-3 animate-bounce" size={32} />
                <p className="text-sm font-black pb-1 text-slate-800">
                  {language === 'am' ? 'ይህ ክፍል የሚነቃው ከወሊድ በኋላ ነው' : 'This section activates after child birth'}
                </p>
                <p className="text-xs font-semibold text-slate-500 max-w-sm mx-auto leading-relaxed">
                  {language === 'am'
                    ? 'በመገለጫ ገፅ ላይ "ልጅ ተወልዷል" የሚለውን መርጠው የወሊድ ቀን ማስገባትዎን ያረጋግጡ።'
                    : 'Configure the delivery details in the Profile section to unlock your tailored PNC agenda.'}
                </p>
              </div>
            ) : (
              <div className="mt-6 relative pl-4 border-l-4 border-indigo-150 space-y-6">
                {contacts.map((contact, idx) => {
                  const targetDateStr = calculatePNCDate(contact.recommendedDays);
                  return (
                    <div key={idx} className="relative group pl-6">
                      {/* Timeline dot */}
                      <div className={`absolute -left-[30px] top-1 flex items-center justify-center w-6 h-6 rounded-full border-2 ${
                        contact.completed 
                          ? 'bg-[#7C3AED] border-slate-950 text-white' 
                          : 'bg-white border-indigo-200'
                      }`}>
                        {contact.completed && <CheckCircle size={12} className="fill-current text-white" />}
                      </div>

                      {/* Card block */}
                      <div className={`p-5 rounded-2xl border-2 transition-all ${
                        contact.completed 
                          ? 'bg-slate-50 border-slate-200' 
                          : 'bg-white border-slate-150 hover:border-slate-350'
                      }`}>
                        <div className="flex flex-col md:flex-row justify-between md:items-center gap-3">
                          <div>
                            <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-black bg-indigo-50 text-indigo-700 font-mono">
                              {language === 'am' ? `ንክኪ ${contact.contactNumber}` : `Contact ${contact.contactNumber}`}
                            </span>
                            <span className="ml-3 text-xs text-slate-500 font-bold">
                              {language === 'am' ? contact.recommendedPeriodAm : contact.recommendedPeriod}
                            </span>

                            <h4 className="font-black text-slate-900 mt-2">
                              {language === 'am'
                                ? `የድህረ ወልድ ክትትል - ${contact.recommendedPeriodAm}`
                                : `Postnatal Visit - ${contact.recommendedPeriod}`}
                            </h4>
                            {targetDateStr && (
                              <p className="text-xs text-slate-500 mt-1">
                                <span className="font-mono text-indigo-700 font-bold">
                                  {language === 'am' ? 'ቀጠሮ ቀን: ' : 'Suggested Target Date: '} {targetDateStr}
                                </span>
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-2 justify-end flex-wrap">
                            {contact.completed ? (
                              <button 
                                onClick={() => handleEditPNCRecord(idx)}
                                className="text-xs font-black text-indigo-600 bg-indigo-50 hover:bg-indigo-100 py-2 px-3.5 rounded-xl transition-all flex items-center gap-1.5 border border-indigo-200 cursor-pointer"
                              >
                                <Eye size={13} />
                                {language === 'am' ? 'ዝርዝር አሳይ' : 'View Record'}
                              </button>
                            ) : (
                              <>
                                <button 
                                  onClick={() => setActiveSmsContact(contact.contactNumber)}
                                  className="text-xs font-black text-violet-700 bg-violet-50 hover:bg-violet-100 border border-violet-200 py-2 px-3.5 rounded-xl transition-colors flex items-center gap-1.2 cursor-pointer"
                                  title={language === 'am' ? 'የቀጠሮ አስታዋሽ በስልክ ለመላክ' : 'Send Appointment SMS Reminder'}
                                >
                                  <MessageSquare size={12} />
                                  <span>{language === 'am' ? 'SMS ላክ' : 'SMS'}</span>
                                </button>
                                <button 
                                  onClick={() => handleEditPNCRecord(idx)}
                                  className="text-xs font-black text-white bg-[#7C3AED] hover:bg-indigo-800 py-2 px-3.5 rounded-xl transition-all flex items-center gap-1.5 border-b-2 border-black cursor-pointer"
                                >
                                  <PlusCircle size={13} />
                                  {language === 'am' ? 'ውሂብ መዝግብ' : 'Log Visit'}
                                </button>
                              </>
                            )}
                          </div>
                        </div>

                        {contact.completed && (
                          <div className="mt-4 bg-slate-50 p-4 rounded-xl border-2 border-slate-200 text-xs text-slate-700 grid grid-cols-1 md:grid-cols-3 gap-3">
                            <div>
                              <p className="text-slate-400 font-bold uppercase">{language === 'am' ? 'የሪፖርት ቀን' : 'Visit Date'}</p>
                              <p className="font-black text-slate-800 font-mono mt-0.5">{contact.visitedDate}</p>
                            </div>
                            <div>
                              <p className="text-slate-400 font-bold uppercase">{language === 'am' ? 'የእናት ጤንነት' : "Mother Health"}</p>
                              <p className={`font-black mt-0.5 ${contact.motherOk ? 'text-teal-600' : 'text-rose-600'}`}>
                                {contact.motherOk ? (language === 'am' ? '● ፍጹም ጤናማ' : '● Good / Normal') : (language === 'am' ? '● አስጊ ምልክቶች አሉ' : '● Has Concerns')}
                              </p>
                            </div>
                            <div>
                              <p className="text-slate-400 font-bold uppercase">{language === 'am' ? 'የጨቅላው ጤንነት' : "Baby's Health"}</p>
                              <p className={`font-black mt-0.5 ${contact.babyOk ? 'text-teal-600' : 'text-rose-600'}`}>
                                {contact.babyOk ? (language === 'am' ? '● ጤናማና ንቁ' : '● Has Concerns') : (language === 'am' ? '● አስጊ ምልክት አለ' : '● Needs Medical Team')}
                              </p>
                            </div>
                            {contact.notes && (
                              <div className="col-span-1 md:col-span-3 border-t-2 border-slate-200 pt-3 mt-1 font-semibold leading-relaxed">
                                <p className="text-slate-400 font-bold">{language === 'am' ? 'የጤና እክሎች/ ምክረ-ሀሳብ' : 'Counseling Notes'}</p>
                                <p className="italic text-slate-800 mt-1">{contact.notes}</p>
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

        {/* Danger signs side block */}
        <div className="lg:col-span-4 space-y-6">
          {/* Edit PNC details */}
          {editingIndex !== null && (
            <div className="bg-white border-4 border-black p-6 rounded-[2.2rem] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] space-y-4">
              <div className="flex justify-between items-center border-b-2 border-slate-100 pb-2">
                <h4 className="font-black text-slate-900 text-sm">
                  {language === 'am' 
                    ? `ንክኪ ${contacts[editingIndex].contactNumber} ሪፖርት መሙያ` 
                    : `Postnatal Visit Report ${contacts[editingIndex].contactNumber}`}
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
                    {language === 'am' ? 'የጉብኝት ቀን' : 'Visit Date'}
                  </label>
                  <input 
                    type="date"
                    value={visitingDate}
                    onChange={(e) => setVisitingDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border-2 border-black bg-white text-slate-850 text-xs font-semibold focus:outline-none"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-black text-slate-700">
                    {language === 'am' ? 'የእናት ማገገም ሁኔታ' : 'Maternal Status'}
                  </label>
                  <div className="flex flex-col gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-bold">
                      <input 
                        type="radio" 
                        name="motherHealth"
                        checked={motherHealthOk === true}
                        onChange={() => setMotherHealthOk(true)}
                        className="text-[#7C3AED] focus:ring-[#A78BFA] w-4 h-4"
                      />
                      <span>{language === 'am' ? 'መልካም / መደበኛ' : 'Healthy / Routine'}</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-bold">
                      <input 
                        type="radio" 
                        name="motherHealth"
                        checked={motherHealthOk === false}
                        onChange={() => setMotherHealthOk(false)}
                        className="text-rose-600 focus:ring-[#A78BFA] w-4 h-4"
                      />
                      <span className="text-rose-600 font-extrabold">{language === 'am' ? 'ህመም አለብኝ' : 'Having Complications'}</span>
                    </label>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-black text-slate-700">
                    {language === 'am' ? 'የሕፃኑ ሁኔታ' : 'Baby Status'}
                  </label>
                  <div className="flex flex-col gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-bold">
                      <input 
                        type="radio" 
                        name="babyHealth"
                        checked={babyHealthOk === true}
                        onChange={() => setBabyHealthOk(true)}
                        className="text-[#7C3AED] focus:ring-[#A78BFA] w-4 h-4"
                      />
                      <span>{language === 'am' ? 'ጤናማና ንቁ' : 'Healthy / Sleepy/Active'}</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-bold">
                      <input 
                        type="radio" 
                        name="babyHealth"
                        checked={babyHealthOk === false}
                        onChange={() => setBabyHealthOk(false)}
                        className="text-rose-600 focus:ring-[#A78BFA] w-4 h-4"
                      />
                      <span className="text-rose-600 font-extrabold">{language === 'am' ? 'ማሳሰቢያ አለብኝ' : 'Sick / Warning signs'}</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1.5">
                    {language === 'am' ? 'ተጨማሪ አስተያየቶች/ማስታወሻዎች' : 'Additional Notes / Symptoms'}
                  </label>
                  <textarea 
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={language === 'am' ? 'ለምሳሌ፡ የጡት ማጥባት ሁኔታ፣ የእምብርት ጤንነት...' : 'e.g. Cord is dry, breastfeeding 8-12 times a day.'}
                    className="w-full px-3 py-2 rounded-xl border-2 border-black bg-white text-slate-850 text-xs font-semibold focus:outline-none"
                  />
                </div>

                <div className="flex gap-2.5 pt-2">
                  <button 
                    onClick={() => handleSavePNCRecord(editingIndex)}
                    className="flex-1 text-center font-black text-xs text-white bg-slate-900 border-b-4 border-black py-3 rounded-full hover:bg-black transition-all shadow-[2px_2px_0px_0px_rgba(167,139,250,1)]"
                  >
                    {language === 'am' ? 'አስቀምጥ' : 'Save Details'}
                  </button>
                  {contacts[editingIndex].completed && (
                    <button 
                      onClick={() => { if (confirm(language === 'am' ? 'መረጃውን ማጥፋት ይፈልጋሉ?' : 'Reset this?')) handleResetPNCRecord(editingIndex); }}
                      className="text-center font-black text-rose-650 bg-rose-50 border-2 border-[#FB7185] hover:bg-rose-100 py-3 px-4 rounded-full text-xs transition-all"
                    >
                      {language === 'am' ? 'አጥፋ' : 'Reset'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Newborn Danger Signs */}
          <div className="bg-white border-4 border-[#FBBF24] p-6 rounded-[2.5rem] shadow-[8px_8px_0px_0px_#FBBF24] space-y-4">
            <h3 className="font-black text-amber-950 flex items-center gap-2 text-md">
              <AlertTriangle className="text-amber-600" size={20} />
              {language === 'am' ? 'የጨቅላ ህፃናት ድንገተኛ አስጊ ምልክቶች!' : 'Newborn Emergency Warning Signs!'}
            </h3>
            <p className="text-xs text-amber-900 font-bold leading-relaxed">
              {language === 'am'
                ? 'ጨቅላ ህጻን በጣም ደካማ በመሆናቸው ከነዚህ ምልክቶች አንዳቸውን ካዩ በደቂቃዎች ውስጥ ወደ ጤና ተቋም ይውሰዱት!'
                : 'Newborns are fragile. If you spot any of these signs, take your infant to a health facility immediately without waiting!'}
            </p>
            <div className="space-y-2 pt-2 border-t border-amber-200">
              {babyDangerSigns.map((sign, index) => (
                <div key={index} className="flex gap-2 items-start text-xs text-amber-950 font-black bg-amber-50 p-2.5 rounded-xl border border-amber-200">
                  <span className="text-amber-600 font-extrabold">•</span>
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
                    <Smartphone size={22} className="text-indigo-600" />
                    <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">
                      {language === 'am' ? 'የድህረ ወልድ (PNC) አስታዋሽ ያዘጋጁ' : 'Draft PNC SMS Reminder'}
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
                        <span className="text-indigo-850 block">{profile.phone}</span>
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
                        className="w-full p-3 rounded-xl border-2 border-black bg-white text-slate-800 text-xs focus:ring-2 focus:ring-[#7C3AED] font-medium leading-relaxed"
                      />
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2 pt-2">
                      <a 
                        href={`sms:${profile.phone}?body=${encodeURIComponent(customSmsText)}`}
                        onClick={() => setShowSmsSimulation(true)}
                        className="flex-1 text-center bg-[#7C3AED] hover:bg-indigo-700 text-white font-black py-2.5 rounded-xl border-b-4 border-indigo-950 hover:border-black transition-all text-xs flex items-center justify-center gap-1.5"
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
                  <p className="text-[10px] text-indigo-400 font-bold tracking-widest uppercase">📱 {language === 'am' ? 'የተላከ አስታዋሽ' : 'SMS DELIVERED'}</p>
                </div>

                {/* SMS Text Bubble Bubble slide-in */}
                <div className="bg-slate-900 p-3 rounded-2xl border border-slate-800 space-y-1.5 text-left font-sans">
                  <div className="flex justify-between items-center text-[9px] font-bold text-slate-400 border-b border-slate-800 pb-1">
                    <span className="text-[#A78BFA]">💬 {language === 'am' ? 'የታርጫ ጤና መምሪያ' : 'Tercha Health Dept'}</span>
                    <span>{language === 'am' ? 'አሁን' : 'Now'}</span>
                  </div>
                  <p className="text-[11px] text-slate-200 leading-relaxed font-semibold">
                    {customSmsText || (language === 'am' ? 'ባዶ መልዕክት' : 'Empty')}
                  </p>
                  <p className="text-[9px] text-[#2DD4BF] font-black pt-1 block text-right">📱 {language === 'am' ? 'ለወ/ሮ ' + profile.name + ' ደርሷል' : 'Delivered to ' + profile.phone}</p>
                </div>

                <div className="p-2 text-center text-slate-500 text-[10px] font-bold">
                  {language === 'am' ? 'የኤስኤምኤስ አገልግሎት መልካም ሆኗል' : 'Postpartum SMS tested successfully!'}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
