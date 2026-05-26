import React, { useState, useEffect } from 'react';
import { ChildProfile, Language, MotherProfile } from '../types';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  ReferenceLine,
  ReferenceArea
} from 'recharts';
import { 
  TrendingUp, 
  Scale, 
  Ruler, 
  PlusCircle, 
  Trash2, 
  Calendar, 
  Baby, 
  Sparkles, 
  HelpCircle, 
  Info, 
  ListOrdered,
  Plus
} from 'lucide-react';
import { formatDateBothSystems } from '../utils/ethiopianCalendar';

interface GrowthTrackerProps {
  language: Language;
  profile: MotherProfile;
  onChildAddedOrUpdated?: () => void;
}

export interface GrowthEntry {
  id: string;
  childName: string;
  date: string; // YYYY-MM-DD
  weight: number; // in kg
  height: number; // in cm
  ageInMonths: number; // calculated at entry
  notes?: string;
}

// WHO Child Growth Standards (0 to 24 Months) - Approximate averages
const WHO_WEIGHT_STANDARDS = [
  { ageMonths: 0, minWeight: 2.5, medianWeight: 3.3, maxWeight: 4.4 },
  { ageMonths: 1, minWeight: 3.2, medianWeight: 4.5, maxWeight: 5.8 },
  { ageMonths: 2, minWeight: 3.9, medianWeight: 5.6, maxWeight: 7.1 },
  { ageMonths: 3, minWeight: 4.5, medianWeight: 6.4, maxWeight: 8.0 },
  { ageMonths: 4, minWeight: 5.0, medianWeight: 7.0, maxWeight: 8.7 },
  { ageMonths: 6, minWeight: 5.7, medianWeight: 7.9, maxWeight: 9.8 },
  { ageMonths: 8, minWeight: 6.3, medianWeight: 8.6, maxWeight: 10.7 },
  { ageMonths: 10, minWeight: 6.8, medianWeight: 9.2, maxWeight: 11.4 },
  { ageMonths: 12, minWeight: 7.2, medianWeight: 9.6, maxWeight: 12.0 },
  { ageMonths: 15, minWeight: 7.8, medianWeight: 10.3, maxWeight: 12.8 },
  { ageMonths: 18, minWeight: 8.4, medianWeight: 10.9, maxWeight: 13.7 },
  { ageMonths: 21, minWeight: 8.9, medianWeight: 11.5, maxWeight: 14.5 },
  { ageMonths: 24, minWeight: 9.4, medianWeight: 12.2, maxWeight: 15.3 }
];

const WHO_HEIGHT_STANDARDS = [
  { ageMonths: 0, minHeight: 46.1, medianHeight: 49.9, maxHeight: 53.7 },
  { ageMonths: 1, minHeight: 50.8, medianHeight: 54.7, maxHeight: 58.6 },
  { ageMonths: 2, minHeight: 54.4, medianHeight: 58.4, maxHeight: 62.4 },
  { ageMonths: 3, minHeight: 57.3, medianHeight: 61.4, maxHeight: 65.5 },
  { ageMonths: 4, minHeight: 59.7, medianHeight: 63.9, maxHeight: 68.0 },
  { ageMonths: 6, minHeight: 63.3, medianHeight: 67.6, maxHeight: 71.9 },
  { ageMonths: 8, minHeight: 66.2, medianHeight: 70.6, maxHeight: 75.0 },
  { ageMonths: 10, minHeight: 68.7, medianHeight: 73.0, maxHeight: 77.3 },
  { ageMonths: 12, minHeight: 71.0, medianHeight: 75.7, maxHeight: 80.5 },
  { ageMonths: 15, minHeight: 74.1, medianHeight: 79.1, maxHeight: 84.1 },
  { ageMonths: 18, minHeight: 76.9, medianHeight: 82.3, maxHeight: 87.7 },
  { ageMonths: 21, minHeight: 79.7, medianHeight: 85.1, maxHeight: 90.5 },
  { ageMonths: 24, minHeight: 82.5, medianHeight: 87.8, maxHeight: 93.1 }
];

export default function GrowthTracker({ language, profile, onChildAddedOrUpdated }: GrowthTrackerProps) {
  const [children, setChildren] = useState<ChildProfile[]>([]);
  const [selectedChildName, setSelectedChildName] = useState<string>('');
  const [growthEntries, setGrowthEntries] = useState<GrowthEntry[]>([]);
  const [chartMetric, setChartMetric] = useState<'weight' | 'height'>('weight');

  // Input Form States
  const [inputWeight, setInputWeight] = useState<string>('');
  const [inputHeight, setInputHeight] = useState<string>('');
  const [inputDate, setInputDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [inputNotes, setInputNotes] = useState<string>('');

  // Auxiliary Simple Child Registration Form State
  const [isAddingChild, setIsAddingChild] = useState(false);
  const [newChildName, setNewChildName] = useState('');
  const [newChildDob, setNewChildDob] = useState('');
  const [newChildGender, setNewChildGender] = useState<'male' | 'female'>('male');

  // Load profiles and logs from localStorage
  const loadData = () => {
    const savedKids = localStorage.getItem('tercha_children_profiles');
    if (savedKids) {
      try {
        const parsed: ChildProfile[] = JSON.parse(savedKids);
        setChildren(parsed);
        if (parsed.length > 0) {
          // Pre-select the first child if none is currently selected
          setSelectedChildName(prev => {
            const stillExists = parsed.some(c => c.name === prev);
            return stillExists ? prev : parsed[0].name;
          });
        } else {
          setSelectedChildName('');
        }
      } catch (e) {
        console.error('Error parsed kids', e);
      }
    }

    const savedGrowth = localStorage.getItem('tercha_children_growth');
    if (savedGrowth) {
      try {
        setGrowthEntries(JSON.parse(savedGrowth));
      } catch (e) {
        console.error('Error parsed growth', e);
      }
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Sync state whenever children length or selection changes
  const activeChild = children.find(c => c.name === selectedChildName);
  const activeEntries = growthEntries
    .filter(entry => entry.childName === selectedChildName)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // Generate customized chart data combined with WHO references
  const getChartData = () => {
    // Generate an array of ages to plot (0 to 24 months)
    const dataPoints: any[] = [];
    
    // Fill the chart structure first with WHO references
    const standards = chartMetric === 'weight' ? WHO_WEIGHT_STANDARDS : WHO_HEIGHT_STANDARDS;
    standards.forEach(std => {
      dataPoints.push({
        ageMonths: std.ageMonths,
        // Plot standard curves
        minWHO: chartMetric === 'weight' ? (std as any).minWeight : (std as any).minHeight,
        medianWHO: chartMetric === 'weight' ? (std as any).medianWeight : (std as any).medianHeight,
        maxWHO: chartMetric === 'weight' ? (std as any).maxWeight : (std as any).maxHeight,
        // Prepare slot for user data
        actualValue: null,
        entryDate: null,
        entryNotes: null
      });
    });

    // Merge child actual logs
    activeEntries.forEach(entry => {
      // Find the closest month or insert as distinct visual point
      const matched = dataPoints.find(dp => Math.abs(dp.ageMonths - entry.ageInMonths) < 0.25);
      if (matched) {
        matched.actualValue = chartMetric === 'weight' ? entry.weight : entry.height;
        matched.entryDate = entry.date;
        matched.entryNotes = entry.notes;
      } else {
        // Insert exact custom age fractional point for fine visual fidelity
        dataPoints.push({
          ageMonths: parseFloat(entry.ageInMonths.toFixed(1)),
          actualValue: chartMetric === 'weight' ? entry.weight : entry.height,
          entryDate: entry.date,
          entryNotes: entry.notes,
          // Interpolate approximate WHO benchmarks for contextual comparisons
          isCustomPoint: true
        });
      }
    });

    // Sort to keep chart line flow sequential
    return dataPoints.sort((a, b) => a.ageMonths - b.ageMonths);
  };

  const handleCreateChild = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChildName.trim() || !newChildDob) return;

    if (children.some(c => c.name.toLowerCase() === newChildName.trim().toLowerCase())) {
      alert(language === 'am' ? 'ይህ ስም ቀድሞ ተመዝግቧል፤ እባክዎን ሌላ ስም ይጠቀሙ' : 'A child with this name already exists.');
      return;
    }

    const nChild: ChildProfile = {
      name: newChildName.trim(),
      dob: newChildDob,
      gender: newChildGender
    };

    const updated = [...children, nChild];
    localStorage.setItem('tercha_children_profiles', JSON.stringify(updated));
    
    // Seed default blank immunization record in sync with standard behaviors
    const savedRecords = localStorage.getItem('tercha_children_doses');
    const doseRecords = savedRecords ? JSON.parse(savedRecords) : {};
    const updatedRecords = {
      ...doseRecords,
      [nChild.name]: []
    };
    localStorage.setItem('tercha_children_doses', JSON.stringify(updatedRecords));

    setChildren(updated);
    setSelectedChildName(nChild.name);
    setIsAddingChild(false);
    
    // Clear Form
    setNewChildName('');
    setNewChildDob('');

    if (onChildAddedOrUpdated) {
      onChildAddedOrUpdated();
    }
  };

  const calculateAgeInMonths = (dobStr: string, logDateStr: string): number => {
    const dob = new Date(dobStr);
    const logDate = new Date(logDateStr);
    const diffTime = logDate.getTime() - dob.getTime();
    const diffDays = diffTime / (1000 * 60 * 60 * 24);
    const months = diffDays / 30.4375; // average days per month
    return Math.max(0, months);
  };

  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChild || !inputWeight || !inputHeight || !inputDate) {
      alert(language === 'am' ? 'እባክዎን ሁሉንም መስኮች በትክክል ይሙሉ' : 'Please complete all required fields.');
      return;
    }

    const weightNum = parseFloat(inputWeight);
    const heightNum = parseFloat(inputHeight);

    if (isNaN(weightNum) || weightNum <= 0 || weightNum > 50) {
      alert(language === 'am' ? 'እባክዎን ትክክለኛ ክብደት ያስገቡ (ለምሳሌ 3.5)' : 'Please input a valid weight between 0.1 and 50 kg.');
      return;
    }
    if (isNaN(heightNum) || heightNum <= 20 || heightNum > 150) {
      alert(language === 'am' ? 'እባክዎን ትክክለኛ ቁመት ያስገቡ (ለምሳሌ 52)' : 'Please input a valid height between 20 and 150 cm.');
      return;
    }

    // Verify entry date is not prior to birth date
    const dob = new Date(activeChild.dob);
    const logDate = new Date(inputDate);
    if (logDate < dob) {
      alert(
        language === 'am' 
          ? 'ክስተቱ የተመዘገበበት ቀን ከልጁ የልደት ቀን ቀደም ብሎ መሆን አይችልም!' 
          : 'The log date cannot be before the child\'s birth date!'
      );
      return;
    }

    const computedAge = calculateAgeInMonths(activeChild.dob, inputDate);

    const newEntry: GrowthEntry = {
      id: `growth-${Date.now()}`,
      childName: activeChild.name,
      date: inputDate,
      weight: weightNum,
      height: heightNum,
      ageInMonths: computedAge,
      notes: inputNotes.trim() || undefined
    };

    const updated = [newEntry, ...growthEntries];
    setGrowthEntries(updated);
    localStorage.setItem('tercha_children_growth', JSON.stringify(updated));

    // Reset fields
    setInputWeight('');
    setInputHeight('');
    setInputNotes('');
    
    alert(language === 'am' ? 'የእድገት መረጃ በተሳካ ሁኔታ ተመዝግቧል!' : 'Growth entry logged successfully!');
  };

  const handleDeleteEntry = (entryId: string) => {
    if (!window.confirm(language === 'am' ? 'ይህንን የመለኪያ መረጃ ለመሰረዝ እርግጠኛ ነዎት?' : 'Confirm deletion of this growth measurement?')) return;
    const updated = growthEntries.filter(entry => entry.id !== entryId);
    setGrowthEntries(updated);
    localStorage.setItem('tercha_children_growth', JSON.stringify(updated));
  };

  // Helper translations Helper Map
  const growthTrans = {
    title: { am: 'የህፃናት እድገት መከታተያ (Growth Tracker)', en: 'Child Growth & Anthropometry Tracker' },
    subtitle: { 
      am: 'የሕፃናትን ክብደትና ቁመት በየጊዜው በመመዝገብ ከዓለም ጤና ድርጅት (WHO) ደረጃዎች ጋር ያወዳድሩ።', 
      en: 'Track infant weight & height metrics over time alongside WHO healthy development standards.' 
    },
    selectChild: { am: 'ልጅ ይምረጡ፦', en: 'Select Child Profile:' },
    addChild: { am: 'አዲስ ልጅ መዝግብ', en: 'Register Child' },
    emptyKids: { am: 'ምንም ህጻን አልተመዘገበም', en: 'No registered children profiles found.' },
    emptyKidsSub: { am: 'እባክዎን መጀመሪያ ከታች ያለውን ቅጽ በመጠቀም የልጅዎን ስም እና የልደት ቀን ይመዝግቡ።', en: 'Please register your baby inside this tracker to generate clinical development logs.' },
    btnRegister: { am: 'ልጅን መዝግብ', en: 'Register Child' },
    formDate: { am: 'የልኬት ቀን (Gregorian Calendar)', en: 'Measurement Date:' },
    formWeight: { am: 'ክብደት (ኪሎግራም - kg)', en: 'Weight (kg):' },
    formHeight: { am: 'ቁመት (ሴንቲሜትር - cm)', en: 'Height (cm):' },
    formNotes: { am: 'ክሊኒካዊ አስተያየት / ማስታወሻ (እንደ አማራጭ)', en: 'Clinical Observation Notes (Optional):' },
    btnSubmit: { am: 'ልኬቱን መዝግብ', en: 'Save Measurement' },
    weightTab: { am: 'የክብደት እድገት ሰንጠረዥ (kg)', en: 'Weight Expansion Curve (kg)' },
    heightTab: { am: 'የቁመት እድገት ሰንጠረዥ (cm)', en: 'Height Expansion Curve (cm)' },
    historyTitle: { am: 'የተመዘገቡ ታሪካዊ መረጃዎች', en: 'Anthropometric History Ledger' },
    colDate: { am: 'ቀን', en: 'Date' },
    colAge: { am: 'ዕድሜ (ወራት)', en: 'Age' },
    colWeight: { am: 'ክብደት', en: 'Weight (kg)' },
    colHeight: { am: 'ቁመት', en: 'Height (cm)' },
    colNotes: { am: 'ማስታወሻ', en: 'Observations' },
    colAction: { am: 'እርምጃ', en: 'Action' },
    whoRef: { am: 'የዓለም ጤና ድርጅት (WHO) የማጣቀሻ መስመሮች', en: 'World Health Organization (WHO) Benchmarks' },
    healthyWHO: { am: 'ውጤቱ በWHO የጤናማ ክልል ውስጥ ይገኛል', en: 'Optimal growth paths' },
    metricToggle: { am: 'መለኪያ ለመቀየር ቁልፍ', en: 'Toggle Metric:' },
  };

  return (
    <div className="space-y-8" id="growth-tracker-panel">
      {/* Visual Header Card - Teal Accent */}
      <div className="bg-white p-6 sm:p-8 rounded-[2.5rem] border-4 border-[#14B8A6] shadow-[8px_8px_0px_0px_rgba(20,184,166,1)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-teal-50 rounded-2xl border border-teal-300 text-teal-600 animate-pulse">
              <TrendingUp size={24} />
            </div>
            <div>
              <h2 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight leading-none">
                {language === 'am' ? growthTrans.title.am : growthTrans.title.en}
              </h2>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-wide mt-1">
                {language === 'am' ? growthTrans.subtitle.am : growthTrans.subtitle.en}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!isAddingChild && (
              <button
                onClick={() => setIsAddingChild(true)}
                className="bg-teal-500 hover:bg-teal-600 text-[#FDFCF0] text-xs font-black py-2.5 px-4 rounded-xl border-b-4 border-teal-700 active:translate-y-0.5 transition-all flex items-center gap-1 cursor-pointer"
              >
                <Plus size={14} />
                <span>{language === 'am' ? growthTrans.addChild.am : growthTrans.addChild.en}</span>
              </button>
            )}
          </div>
        </div>

        {/* Dynamic Select Child Selection widget */}
        {children.length > 0 && (
          <div className="bg-slate-50 p-4 border-2 border-slate-200 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-slate-800">{language === 'am' ? growthTrans.selectChild.am : growthTrans.selectChild.en}</span>
              <select
                value={selectedChildName}
                onChange={(e) => setSelectedChildName(e.target.value)}
                className="bg-white border-2 border-slate-350 text-xs font-black px-3 py-1.5 rounded-xl text-slate-900 focus:outline-none"
              >
                {children.map(c => (
                  <option key={c.name} value={c.name}>{c.name} ({language === 'am' ? (c.gender === 'male' ? 'ወንድ' : 'ሴት') : c.gender})</option>
                ))}
              </select>
            </div>
            
            {activeChild && (
              <span className="text-xs bg-[#B2DFDB] text-teal-900 border border-teal-300 font-black px-3.5 py-1.5 rounded-xl uppercase tracking-wider font-mono">
                {language === 'am' ? 'የልደት ቀን፦' : 'DOB:'} {activeChild.dob} ({language === 'am' ? 'ጾታ፦' : 'Gender:'} {language === 'am' ? (activeChild.gender === 'male' ? 'ወንድ' : 'ሴት') : activeChild.gender})
              </span>
            )}
          </div>
        )}
      </div>

      {isAddingChild && (
        <div className="bg-[#FAF9F6] p-6 rounded-[2rem] border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] space-y-4 animate-fade-in">
          <div className="flex justify-between items-center border-b border-slate-200 pb-2">
            <h3 className="font-black text-slate-900 text-sm">{language === 'am' ? 'አዲስ የህጻን መገለጫ መዝገብ' : 'Quick Register Baby Profile'}</h3>
            <button onClick={() => setIsAddingChild(false)} className="text-xs text-slate-500 hover:text-red-600 transition-colors font-black">✕ {language === 'am' ? 'ዝጋ' : 'Cancel'}</button>
          </div>
          <form onSubmit={handleCreateChild} className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-bold items-end">
            <div>
              <label className="block text-[10px] text-slate-500 mb-1 uppercase tracking-wider">{language === 'am' ? 'የልጁ ሙሉ ስም' : 'Child Name:'}</label>
              <input 
                type="text" 
                required 
                placeholder="e.g. Martha" 
                value={newChildName}
                onChange={e => setNewChildName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border-2 border-slate-300 bg-white"
              />
            </div>
            <div>
              <label className="block text-[10px] text-slate-500 mb-1 uppercase tracking-wider">{language === 'am' ? 'የልደት ቀን (Gregorian)' : 'Date of Birth:'}</label>
              <input 
                type="date" 
                required 
                max={new Date().toISOString().split('T')[0]}
                value={newChildDob}
                onChange={e => setNewChildDob(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border-2 border-slate-300 bg-white"
              />
            </div>
            <div>
              <label className="block text-[10px] text-slate-500 mb-1 uppercase tracking-wider">{language === 'am' ? 'ጾታ' : 'Gender:'}</label>
              <select 
                value={newChildGender} 
                onChange={e => setNewChildGender(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl border-2 border-slate-300 bg-white"
              >
                <option value="male">{language === 'am' ? 'ወንድ (Male)' : 'Male'}</option>
                <option value="female">{language === 'am' ? 'ሴት (Female)' : 'Female'}</option>
              </select>
            </div>
            <button 
              type="submit" 
              className="w-full bg-slate-900 text-white font-extrabold py-2.5 rounded-xl hover:bg-black transition-colors border-b-4 border-black"
            >
              {language === 'am' ? 'አስገባ' : 'Save Profile'}
            </button>
          </form>
        </div>
      )}

      {children.length === 0 ? (
        <div className="bg-amber-50 border-4 border-amber-300 p-8 rounded-[2.5rem] text-center space-y-4">
          <Baby size={48} className="mx-auto text-amber-500 animate-bounce" />
          <h3 className="text-lg font-black text-amber-950">{language === 'am' ? growthTrans.emptyKids.am : growthTrans.emptyKids.en}</h3>
          <p className="text-xs text-amber-850 font-semibold max-w-sm mx-auto leading-relaxed">
            {language === 'am' ? growthTrans.emptyKidsSub.am : growthTrans.emptyKidsSub.en}
          </p>
          <div className="pt-2">
            <button
              onClick={() => setIsAddingChild(true)}
              className="bg-amber-500 hover:bg-amber-600 border-2 border-amber-600 shadow-[4px_4px_0px_0px_#78350F] text-white font-black py-2.5 px-6 rounded-xl transition-all cursor-pointer"
            >
              {language === 'am' ? 'ልጅ አሁኑኑ መዝግብ' : 'Add Child Profile Now'}
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left panel: Graphical visualization (weight/height curves) */}
          <div className="lg:col-span-8 bg-white p-6 sm:p-8 rounded-[2.5rem] border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] space-y-6">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-b-2 border-slate-100 pb-3">
              <div>
                <h3 className="font-extrabold text-slate-900 text-sm sm:text-base leading-none">
                  {chartMetric === 'weight' ? (language === 'am' ? growthTrans.weightTab.am : growthTrans.weightTab.en) : (language === 'am' ? growthTrans.heightTab.am : growthTrans.heightTab.en)}
                </h3>
                <span className="block text-[10px] text-slate-400 font-bold uppercase mt-1">
                  {language === 'am' ? 'በዓለም ጤና ድርጅት (WHO) መስፈርቶች ታጅቦ ዝግጁ የሆነ' : 'Drawn relative to WHO healthy development percentiles'}
                </span>
              </div>

              {/* Chart Metric Select Toggle */}
              <div className="flex bg-slate-100 p-1.5 rounded-xl border border-slate-200">
                <button
                  onClick={() => setChartMetric('weight')}
                  className={`text-[11px] font-black px-4 py-1.5 rounded-lg transition-all ${
                    chartMetric === 'weight' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Scale size={11} className="inline mr-1" />
                  {language === 'am' ? 'ክብደት (kg)' : 'Weight (kg)'}
                </button>
                <button
                  onClick={() => setChartMetric('height')}
                  className={`text-[11px] font-black px-4 py-1.5 rounded-lg transition-all ${
                    chartMetric === 'height' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Ruler size={11} className="inline mr-1" />
                  {language === 'am' ? 'ቁመት (cm)' : 'Height (cm)'}
                </button>
              </div>
            </div>

            {/* Custom Tooltip customization for Ethiopian-friendly logs */}
            {activeEntries.length === 0 ? (
              <div className="bg-indigo-50/50 p-12 text-center rounded-3xl border border-indigo-200/50 space-y-2">
                <p className="text-xs font-black text-indigo-950">📈 {language === 'am' ? 'ምንም የእድገት መረጃ የለም' : 'No entries registered yet for this infant.'}</p>
                <p className="text-[10px] text-indigo-700 font-medium max-w-sm mx-auto leading-relaxed">
                  {language === 'am' 
                    ? 'ከቀኝ በኩል ያለውን ቅጽ በመጠቀም ክብደትና ቁመትን የመዘግቡ። መረጃዎችን ሲያስገቡ ሥርዓቱ ወዲያውኑ በእድገት ሰንጠረዥ ላይ በመንደፍ ቀጥታ ያሳያል።' 
                    : 'Input weights & heights in the adjacent logger. A customized progression curve will automatically scale here.'}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="w-full h-[320px] sm:h-[350px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={getChartData()}
                      margin={{ top: 20, right: 30, left: 0, bottom: 20 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis 
                        dataKey="ageMonths" 
                        label={{ value: language === 'am' ? 'ዕድሜ (ወራት)' : 'Age (Months)', position: 'bottom', offset: -5, style: { fontWeight: 'bold', fill: '#0f172a', fontSize: 11 } }}
                        tick={{ fontSize: 10, fontWeight: 'medium' }}
                      />
                      <YAxis 
                        label={{ value: chartMetric === 'weight' ? 'kg' : 'cm', angle: -90, position: 'insideLeft', offset: 15, style: { fontWeight: 'bold', fill: '#0f172a', fontSize: 11 } }}
                        domain={chartMetric === 'weight' ? [1, 18] : [40, 105]}
                        tick={{ fontSize: 10, fontWeight: 'medium' }}
                      />
                      <Tooltip 
                        content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                            const data = payload[0].payload;
                            return (
                              <div className="bg-slate-900 border border-slate-700 text-white p-3 rounded-2xl shadow-xl space-y-1 font-sans text-[11px]">
                                <p className="font-extrabold text-teal-300">Age: {data.ageMonths} {language === 'am' ? 'ወራት' : 'Months'}</p>
                                {data.entryDate && (
                                  <p className="text-slate-400 font-bold">{language === 'am' ? 'ቀን፦' : 'Log:'} {formatDateBothSystems(data.entryDate, language)}</p>
                                )}
                                {data.actualValue !== null && (
                                  <p className="font-black text-white text-xs py-0.5 bg-slate-800 px-2 rounded-lg inline-block border border-slate-700">
                                    {language === 'am' ? 'ልኬት፦' : 'Child Measure:'} {data.actualValue} {chartMetric === 'weight' ? 'kg' : 'cm'}
                                  </p>
                                )}
                                <p className="text-slate-400">WHO 50th Perc: {data.medianWHO} {chartMetric === 'weight' ? 'kg' : 'cm'}</p>
                                <p className="text-slate-400">WHO Std Green Zone: {data.minWHO} - {data.maxWHO} {chartMetric === 'weight' ? 'kg' : 'cm'}</p>
                                {data.entryNotes && (
                                  <p className="text-yellow-300 italic border-t border-slate-800 pt-1 mt-1 font-medium">{language === 'am' ? 'ሪፖርት፦' : 'Notes:'} {data.entryNotes}</p>
                                )}
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: 10, fontWeight: 'bold' }} />
                      
                      {/* WHO Median standard path */}
                      <Line 
                        type="monotone" 
                        dataKey="medianWHO" 
                        name={language === 'am' ? 'WHO መካከለኛ እድገት (50th %)' : 'WHO Standard Average'} 
                        stroke="#059669" 
                        strokeWidth={2}
                        dot={false}
                      />
                      {/* WHO Healthy limits */}
                      <Line 
                        type="monotone" 
                        dataKey="minWHO" 
                        name={language === 'am' ? 'WHO ዝቅተኛ ገደብ (3rd %)' : 'WHO Healthy Bottom Range'} 
                        stroke="#dc2626" 
                        strokeDasharray="5 5" 
                        dot={false}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="maxWHO" 
                        name={language === 'am' ? 'WHO ከፍተኛ ገደብ (97th %)' : 'WHO Healthy Top Range'} 
                        stroke="#d97706" 
                        strokeDasharray="5 5" 
                        dot={false}
                      />
                      
                      {/* Actual measurements mapped by parents */}
                      <Line 
                        type="monotone" 
                        dataKey="actualValue" 
                        name={language === 'am' ? 'የልጁ ትክክለኛ ዕድገት' : 'Actual Tracked Growth'} 
                        stroke="#6366f1" 
                        strokeWidth={4} 
                        connectNulls={true}
                        dot={{ r: 6, fill: '#4338ca', stroke: '#ffffff', strokeWidth: 2 }} 
                        activeDot={{ r: 8 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                {/* Legend Guidelines */}
                <div className="bg-teal-50/50 p-4 border border-teal-200 rounded-2xl flex items-start gap-2.5 text-[11px] font-bold text-teal-900 leading-relaxed">
                  <Info className="text-teal-700 shrink-0 mt-0.5" size={15} />
                  <div>
                    <span className="font-extrabold uppercase text-[10px] bg-teal-100 text-teal-800 px-2 py-0.5 rounded-md mr-1">{language === 'am' ? 'ልብ ይበሉ' : 'WHO Growth Zone Map'}</span>
                    <p className="font-semibold text-slate-700 mt-1">
                      {language === 'am'
                        ? 'የልጁ ዕድገት መስመር (ሰማያዊ) በሁለቱ የተቆራረጡ ቀይና ቢጫ መስመሮች (WHO Green limits) መካከለኛ ደረጃዎች ውስጥ መሆኑን ያረጋግጡ። መስመሩ ከቀይ በታች ከቀነሰ ከፍተኛ የተመጣጠነ ምግብ እጦትን ሊያመለክት ስለሚችል ጤና ጣቢያ ያማክሩ።'
                        : 'For healthy progress, ensure your child\'s blue trendline stays inside the dashed boundaries (WHO Standard spectrum). A dip under the red threshold may signify growth deficiency.'}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right panel: Log inputs form */}
          <div className="lg:col-span-4 bg-white p-6 rounded-[2.5rem] border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between">
            <div>
              <div className="border-b-2 border-slate-100 pb-3 flex items-center gap-2">
                <PlusCircle className="text-teal-600" size={18} />
                <h3 className="font-extrabold text-slate-900 text-sm">
                  {language === 'am' ? 'የአዲሱ እድገት ልኬት መዝገብ' : 'Log Growth Metric'}
                </h3>
              </div>

              <form onSubmit={handleAddEntry} className="space-y-4 pt-4 text-xs font-bold text-slate-800">
                <div className="space-y-1.5">
                  <label className="block text-[10px] text-slate-500 uppercase tracking-wider">{language === 'am' ? growthTrans.formDate.am : growthTrans.formDate.en}</label>
                  <div className="relative">
                    <input
                      type="date"
                      required
                      value={inputDate}
                      onChange={(e) => setInputDate(e.target.value)}
                      max={new Date().toISOString().split('T')[0]}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border-2 border-slate-300 bg-white focus:outline-none"
                    />
                    <Calendar className="absolute left-3 top-3 text-slate-400" size={14} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="block text-[10px] text-slate-500 uppercase tracking-wider">{language === 'am' ? growthTrans.formWeight.am : growthTrans.formWeight.en}</label>
                    <div className="relative">
                      <input
                        type="number"
                        step="0.01"
                        required
                        placeholder="e.g. 5.6"
                        value={inputWeight}
                        onChange={(e) => setInputWeight(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl border-2 border-slate-300 bg-white focus:outline-none"
                      />
                      <Scale className="absolute left-3 top-3 text-slate-400" size={14} />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[10px] text-slate-500 uppercase tracking-wider">{language === 'am' ? growthTrans.formHeight.am : growthTrans.formHeight.en}</label>
                    <div className="relative">
                      <input
                        type="number"
                        step="0.1"
                        required
                        placeholder="e.g. 64"
                        value={inputHeight}
                        onChange={(e) => setInputHeight(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl border-2 border-slate-300 bg-white focus:outline-none"
                      />
                      <Ruler className="absolute left-3 top-3 text-slate-400" size={14} />
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[10px] text-slate-500 uppercase tracking-wider">{language === 'am' ? growthTrans.formNotes.am : growthTrans.formNotes.en}</label>
                  <textarea
                    rows={3}
                    placeholder={language === 'am' ? 'ለምሳሌ፡ በጥሩ ጤንነት ላይ ነው' : 'e.g. Exclusive breastfeeding continuing, active child'}
                    value={inputNotes}
                    onChange={(e) => setInputNotes(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border-2 border-slate-300 bg-white focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={!activeChild}
                  className="w-full bg-[#14B8A6] hover:bg-teal-600 disabled:bg-slate-200 disabled:border-slate-300 disabled:text-slate-400 text-white font-black py-3 rounded-xl border-b-4 border-teal-850 active:translate-y-0.5 transition-all text-xs tracking-wider uppercase flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <PlusCircle size={14} />
                  <span>{language === 'am' ? growthTrans.btnSubmit.am : growthTrans.btnSubmit.en}</span>
                </button>
              </form>
            </div>

            {activeChild && (
              <div className="mt-6 bg-slate-50 p-4 border border-slate-200 rounded-2xl flex items-center gap-2 text-[10px] font-bold text-slate-500">
                <span className="shrink-0 p-1.5 bg-white border border-slate-200 rounded-lg text-slate-700">📌</span>
                <span>
                  {language === 'am' 
                    ? `ለ${activeChild.name} የምናስገባው መረጃ ዕድሜውን በወራት አስልቶ ከልደቱ ጀምሮ የሚኖረውን የእድገት መስመር ይዘረጋል።` 
                    : `Computing fractional ages dynamically from launch DOB to ensure perfect timeline alignment.`}
                </span>
              </div>
            )}
          </div>

        </div>
      )}

      {/* Anthropology logs Table Ledger */}
      {activeEntries.length > 0 && (
        <div className="bg-white p-6 sm:p-8 rounded-[2.5rem] border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] space-y-4">
          <div className="flex items-center gap-2 border-b-2 border-slate-100 pb-3">
            <ListOrdered className="text-slate-800" size={18} />
            <h3 className="font-extrabold text-slate-900 text-sm">
              {language === 'am' ? growthTrans.historyTitle.am : growthTrans.historyTitle.en} ({activeEntries.length})
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-xs font-bold text-slate-800">
              <thead>
                <tr className="bg-slate-900 text-white border-2 border-black">
                  <th className="py-3 px-4 text-left border-r border-slate-750">{language === 'am' ? growthTrans.colDate.am : growthTrans.colDate.en}</th>
                  <th className="py-3 px-4 text-left border-r border-slate-750">{language === 'am' ? growthTrans.colAge.am : growthTrans.colAge.en}</th>
                  <th className="py-3 px-4 text-left border-r border-slate-750">{language === 'am' ? growthTrans.colWeight.am : growthTrans.colWeight.en}</th>
                  <th className="py-3 px-4 text-left border-r border-slate-750">{language === 'am' ? growthTrans.colHeight.am : growthTrans.colHeight.en}</th>
                  <th className="py-3 px-4 text-left border-r border-slate-750">{language === 'am' ? growthTrans.colNotes.am : growthTrans.colNotes.en}</th>
                  <th className="py-3 px-4 text-center">{language === 'am' ? growthTrans.colAction.am : growthTrans.colAction.en}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {activeEntries.map((entry, index) => (
                  <tr key={entry.id} className="border-x-2 border-b-2 border-black hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4 border-r border-black font-semibold">
                      {formatDateBothSystems(entry.date, language)}
                    </td>
                    <td className="py-3 px-4 border-r border-black font-mono">
                      {entry.ageInMonths.toFixed(1)} {language === 'am' ? 'ወር' : 'months'}
                    </td>
                    <td className="py-3 px-4 border-r border-black font-black text-slate-950">
                      {entry.weight.toFixed(2)} kg
                    </td>
                    <td className="py-3 px-4 border-r border-black font-black text-slate-950">
                      {entry.height.toFixed(1)} cm
                    </td>
                    <td className="py-3 px-4 border-r border-black text-slate-600 font-semibold max-w-xs truncate" title={entry.notes}>
                      {entry.notes || '-'}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => handleDeleteEntry(entry.id)}
                        className="p-2 text-rose-600 hover:text-white hover:bg-rose-600 rounded-xl transition-all cursor-pointer border border-transparent hover:border-black"
                      >
                        <Trash2 size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
