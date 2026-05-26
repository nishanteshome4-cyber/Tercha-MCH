import React, { useState, useEffect } from 'react';
import { facilitiesInTercha } from '../facilitiesData';
import { Language, HealthFacility } from '../types';
import { 
  Phone, 
  MapPin, 
  Search, 
  ShieldAlert, 
  Heart, 
  Calendar, 
  Clock, 
  Star, 
  Navigation, 
  Compass, 
  Info, 
  Check, 
  Route,
  Plus,
  RefreshCw,
  Edit2,
  Trash2,
  Save
} from 'lucide-react';

interface DirectoryPanelProps {
  language: Language;
}

interface MapLocation {
  id: string;
  name: string;
  nameAm: string;
  type: string;
  typeAm: string;
  x: number; // Percentage coordinate on map
  y: number; // Percentage coordinate on map
  distanceKm: string;
  distanceKmAm: string;
  walkTime: string;
  walkTimeAm: string;
  bajajTime: string;
  bajajTimeAm: string;
  landmark: string;
  landmarkAm: string;
  phone: string;
  color: string;
  accentBg: string;
  services: string[];
  servicesAm: string[];
}

const mapLocations: MapLocation[] = [
  {
    id: 'thc',
    name: 'Tercha Health Center',
    nameAm: 'ታርጫ ጤና ጣቢያ',
    type: 'Primary Care Facility',
    typeAm: 'መደበኛ የቅድመ/ድህረ ወልድ ክትትል ከተማ ጣቢያ',
    x: 35,
    y: 65,
    distanceKm: '0.4 km from Central Sq',
    distanceKmAm: '0.4 ኪ.ሜ ከከተማው ማዕከላዊ አደባባይ',
    walkTime: '5 min walk',
    walkTimeAm: '5 ደቂቃ በእግር',
    bajajTime: '2 min ride',
    bajajTimeAm: '2 ደቂቃ በባጃጅ',
    landmark: 'Central Market Road, opposite Commercial Bank of Ethiopia',
    landmarkAm: 'በማዕከላዊ ገበያ መንገድ፣ ከኢትዮጵያ ንግድ ባንክ ፊት ለፊት',
    phone: '+251465551042',
    color: '#14B8A6', // teal-500
    accentBg: 'bg-teal-50 border-teal-200 text-teal-950',
    services: [
      'Standard antenatal care (ANC) contacts',
      'Normal vaginal deliveries',
      'Routine Childhood Immunizations (Free)',
      'Family planning & counseling',
      'Postnatal care visits (PNC)'
    ],
    servicesAm: [
      'መደበኛ የቅድመ ወልድ ክትትል (ANC)',
      'የተፈጥሮ ወሊድ አገልግሎት',
      'መደበኛ የህፃናት ክትባቶች (በነጻ የሚሰጡ)',
      'የቤተሰብ እቅድ እና ምክር',
      'የድህረ ወልድ ክትትል (PNC)'
    ]
  },
  {
    id: 'dzhd',
    name: 'Dawro Zone Health Department',
    nameAm: 'የዳውሮ ዞን ጤና መምሪያ',
    type: 'Administrative Headquarters',
    typeAm: 'የዞን ጤና ስትራቴጂክ ማስተባበሪያ መምሪያ',
    x: 75,
    y: 35,
    distanceKm: '1.2 km from Central Sq',
    distanceKmAm: '1.2 ኪ.ሜ ከከተማው ማዕከላዊ አደባባይ',
    walkTime: '15 min walk',
    walkTimeAm: '15 ደቂቃ በእግር',
    bajajTime: '4 min ride',
    bajajTimeAm: '4 ደቂቃ በባጃጅ',
    landmark: 'Regional Government Zone Office Compound',
    landmarkAm: 'በዳውሮ ዞን የመንግስት መሥሪያ ቤቶች ግቢ ውስጥ',
    phone: '+251465551020',
    color: '#8B5CF6', // violet-500
    accentBg: 'bg-violet-50 border-violet-200 text-violet-950',
    services: [
      'Maternal health guidelines & policy documentation',
      'Vaccine safety coordination',
      'Community health worker oversight'
    ],
    servicesAm: [
      'የእናቶች የጤና መመሪያዎችና ፖሊሲዎች ማስተባበሪያ',
      'የክትባት ደህንነት ቁጥጥርና ዝግጅት',
      'የጤና ኤክስቴንሽን ባለሙያዎች ቁጥጥርና ስልጠና'
    ]
  },
  {
    id: 'ttho',
    name: 'Tercha Town Health Office',
    nameAm: 'የታርጫ ከተማ ጤና ጽሕፈት ቤት',
    type: 'Municipal Health Authority',
    typeAm: 'የከተማ ጤና ጥበቃ ማዘጋጃ ቤት ቢሮ',
    x: 52,
    y: 48,
    distanceKm: '0.7 km from Central Sq',
    distanceKmAm: '0.7 ኪ.ሜ ከከተማው ማዕከላዊ አደባባይ',
    walkTime: '9 min walk',
    walkTimeAm: '9 ደቂቃ በእግር',
    bajajTime: '2-3 min ride',
    bajajTimeAm: '2-3 ደቂቃ በባጃጅ',
    landmark: 'Beside the Cultural Community Hall',
    landmarkAm: 'ከባህል ማህበረሰብ አዳራሽ በስተቀኝ ጎን',
    phone: '+251465551020',
    color: '#F59E0B', // amber-500
    accentBg: 'bg-amber-50 border-amber-200 text-amber-950',
    services: [
      'Kebele health posts administration',
      'Sanitation drive coordination & outreach',
      'MCH SMS reminder enrollment guidance'
    ],
    servicesAm: [
      'የቀበሌ የጤና ኬላዎች አስተዳደርና ክትትል',
      'የአካባቢ ጽዳትና ንፅህና ዘመቻዎች ማስተባበር',
      'የእናቶች የኤስኤምኤስ (SMS) ምዝገባ ድጋፍ'
    ]
  },
  {
    id: 'mad',
    name: 'Maternity Ambulance Depot',
    nameAm: 'የታርጫ አምቡላንስ ድንገተኛ መናኸሪያ',
    type: 'Emergency Dispatch Hub',
    typeAm: 'የ24 ሰዓት ድንገተኛ አምቡላንስ ጣቢያ',
    x: 20,
    y: 75,
    distanceKm: '0.2 km from Central Sq',
    distanceKmAm: '0.2 ኪ.ሜ ከከተማው ማዕከላዊ አደባባይ',
    walkTime: '3 min walk',
    walkTimeAm: '3 ደቂቃ በእግር',
    bajajTime: '1 min ride',
    bajajTimeAm: '1 ደቂቃ በባጃጅ',
    landmark: 'Behind central regional bus terminal, Station Road',
    landmarkAm: 'ከማዕከላዊ አውቶቡስ መቆሚያ በስተጀርባ፣ ስቴሽን መንገድ',
    phone: '0926105982',
    color: '#EF4444', // red-500
    accentBg: 'bg-rose-50 border-rose-250 text-rose-950',
    services: [
      '24/7 Maternal emergency transport to Hospital',
      'Obstetric emergency referral dispatcher',
      'Antenatal care crisis rescue ambulance'
    ],
    servicesAm: [
      'ለእናቶች የተመደበ የ24 ሰዓት ድንገተኛ አምቡላንስ',
      'ከቀበሌ ወደ ሆስፒታል የሪፈራል ማጓጓዣ ድጋፍ',
      'የወሊድ ድንገተኛ አደጋ ፈጣን Rescue አገልግሎት'
    ]
  }
];

export default function DirectoryPanel({ language }: DirectoryPanelProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLocId, setSelectedLocId] = useState<string>('thc');
  const [mapFilterActive, setMapFilterActive] = useState<boolean>(false);

  // Load Map Locations from LocalStorage or fallback to hardcoded list
  const [localMapLocations, setLocalMapLocations] = useState<MapLocation[]>(() => {
    const saved = localStorage.getItem('tercha_gis_map_locations');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse offline map locations:', e);
      }
    }
    return mapLocations;
  });

  // Load General Facilities directory list from LocalStorage or fallback to hardcoded list
  const [localFacilities, setLocalFacilities] = useState<HealthFacility[]>(() => {
    const saved = localStorage.getItem('tercha_facilities');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse offline facilities database:', e);
      }
    }
    return facilitiesInTercha;
  });

  // Save changes to LocalStorage
  useEffect(() => {
    localStorage.setItem('tercha_gis_map_locations', JSON.stringify(localMapLocations));
  }, [localMapLocations]);

  useEffect(() => {
    localStorage.setItem('tercha_facilities', JSON.stringify(localFacilities));
  }, [localFacilities]);

  // Edition or Addition states
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [isAdding, setIsAdding] = useState<boolean>(false);
  
  // Edit Form state for selected map location
  const [editForm, setEditForm] = useState<{
    name: string;
    nameAm: string;
    type: string;
    typeAm: string;
    phone: string;
    distanceKm: string;
    distanceKmAm: string;
    walkTime: string;
    walkTimeAm: string;
    bajajTime: string;
    bajajTimeAm: string;
    landmark: string;
    landmarkAm: string;
    services: string;
    servicesAm: string;
    color: string;
    x: number;
    y: number;
  }>({
    name: '',
    nameAm: '',
    type: '',
    typeAm: '',
    phone: '',
    distanceKm: '',
    distanceKmAm: '',
    walkTime: '',
    walkTimeAm: '',
    bajajTime: '',
    bajajTimeAm: '',
    landmark: '',
    landmarkAm: '',
    services: '',
    servicesAm: '',
    color: '#14B8A6',
    x: 50,
    y: 50
  });

  const startEditing = (loc: MapLocation) => {
    setEditForm({
      name: loc.name,
      nameAm: loc.nameAm,
      type: loc.type,
      typeAm: loc.typeAm,
      phone: loc.phone,
      distanceKm: loc.distanceKm,
      distanceKmAm: loc.distanceKmAm,
      walkTime: loc.walkTime,
      walkTimeAm: loc.walkTimeAm,
      bajajTime: loc.bajajTime,
      bajajTimeAm: loc.bajajTimeAm,
      landmark: loc.landmark,
      landmarkAm: loc.landmarkAm,
      services: loc.services.join(', '),
      servicesAm: loc.servicesAm.join(', '),
      color: loc.color,
      x: loc.x,
      y: loc.y
    });
    setIsEditing(true);
    setIsAdding(false);
  };

  const startAdding = () => {
    setEditForm({
      name: '',
      nameAm: '',
      type: 'Local Health Post',
      typeAm: 'የቀበሌ የጤና ኬላ',
      phone: '0900000000',
      distanceKm: '0.5 km from Central Sq',
      distanceKmAm: '0.5 ኪ.ሜ ከከተማው ማዕከላዊ አደባባይ',
      walkTime: '6 min walk',
      walkTimeAm: '6 ደቂቃ በእግር',
      bajajTime: '2 min ride',
      bajajTimeAm: '2 ደቂቃ በባጃጅ',
      landmark: 'Near local leadership office',
      landmarkAm: 'በቀበሌ ቢሮ አጠገብ',
      services: 'Primary prenatal checks, immunization guidance',
      servicesAm: 'ቅድመ ወሊድ ምርመራ፣ ክትባት ማስተባበር',
      color: '#06B6D4',
      x: 45,
      y: 55
    });
    setIsAdding(true);
    setIsEditing(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    setLocalMapLocations(prev => prev.map(loc => {
      if (loc.id === selectedLocId) {
        return {
          ...loc,
          name: editForm.name,
          nameAm: editForm.nameAm,
          type: editForm.type,
          typeAm: editForm.typeAm,
          phone: editForm.phone,
          distanceKm: editForm.distanceKm,
          distanceKmAm: editForm.distanceKmAm,
          walkTime: editForm.walkTime,
          walkTimeAm: editForm.walkTimeAm,
          bajajTime: editForm.bajajTime,
          bajajTimeAm: editForm.bajajTimeAm,
          landmark: editForm.landmark,
          landmarkAm: editForm.landmarkAm,
          services: editForm.services.split(',').map(s => s.trim()).filter(Boolean),
          servicesAm: editForm.servicesAm.split(',').map(s => s.trim()).filter(Boolean),
          color: editForm.color,
          x: Number(editForm.x),
          y: Number(editForm.y)
        };
      }
      return loc;
    }));

    // Also update in localFacilities list if names are linked
    setLocalFacilities(prev => prev.map(f => {
      const activeLoc = localMapLocations.find(l => l.id === selectedLocId);
      if (activeLoc && (f.name === activeLoc.name || f.nameAm === activeLoc.nameAm)) {
        return {
          ...f,
          name: editForm.name,
          nameAm: editForm.nameAm,
          phone: editForm.phone,
          location: editForm.landmark,
          locationAm: editForm.landmarkAm,
          services: editForm.services.split(',').map(s => s.trim()).filter(Boolean),
          servicesAm: editForm.servicesAm.split(',').map(s => s.trim()).filter(Boolean)
        };
      }
      return f;
    }));

    setIsEditing(false);
  };

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const newId = 'loc_' + Date.now();
    const newLoc: MapLocation = {
      id: newId,
      name: editForm.name || 'New Facility',
      nameAm: editForm.nameAm || 'አዲስ የጤና ተቋም',
      type: editForm.type,
      typeAm: editForm.typeAm,
      phone: editForm.phone,
      distanceKm: editForm.distanceKm,
      distanceKmAm: editForm.distanceKmAm,
      walkTime: editForm.walkTime,
      walkTimeAm: editForm.walkTimeAm,
      bajajTime: editForm.bajajTime,
      bajajTimeAm: editForm.bajajTimeAm,
      landmark: editForm.landmark,
      landmarkAm: editForm.landmarkAm,
      services: editForm.services.split(',').map(s => s.trim()).filter(Boolean),
      servicesAm: editForm.servicesAm.split(',').map(s => s.trim()).filter(Boolean),
      color: editForm.color,
      accentBg: 'bg-emerald-50 border-emerald-200 text-emerald-950',
      x: Number(editForm.x),
      y: Number(editForm.y)
    };

    setLocalMapLocations(prev => [...prev, newLoc]);
    
    // Also append to the directory cards
    const newFacility: HealthFacility = {
      name: newLoc.name,
      nameAm: newLoc.nameAm,
      type: newLoc.type,
      typeAm: newLoc.typeAm,
      phone: newLoc.phone,
      location: newLoc.landmark,
      locationAm: newLoc.landmarkAm,
      services: newLoc.services,
      servicesAm: newLoc.servicesAm
    };

    setLocalFacilities(prev => [...prev, newFacility]);
    setSelectedLocId(newId);
    setIsAdding(false);
  };

  const handleDeleteLoc = (locId: string) => {
    // Prevent delete for mandatory defaults
    if (['thc', 'dzhd', 'ttho', 'mad'].includes(locId)) {
      alert(language === 'am' ? 'ይህንን ዋና ተቋም መሰረዝ አይችሉም።' : 'You cannot delete this core default facility.');
      return;
    }
    const victim = localMapLocations.find(l => l.id === locId);
    setLocalMapLocations(prev => prev.filter(l => l.id !== locId));
    if (victim) {
      setLocalFacilities(prev => prev.filter(f => f.name !== victim.name && f.nameAm !== victim.nameAm));
    }
    setSelectedLocId('thc');
  };

  const handleResetToDefaults = () => {
    if (window.confirm(language === 'am' ? 'ሁሉንም የካርታ መረጃዎች ወደ መጀመሪያው ሁኔታ መመለስ ይፈልጋሉ?' : 'Are you sure you want to reset all cached map data to default settings?')) {
      localStorage.removeItem('tercha_gis_map_locations');
      localStorage.removeItem('tercha_facilities');
      setLocalMapLocations(mapLocations);
      setLocalFacilities(facilitiesInTercha);
      setSelectedLocId('thc');
      setIsEditing(false);
      setIsAdding(false);
    }
  };

  // Filter facilities list based on search term AND selected map location if filter is active
  const filteredFacilities = localFacilities.filter(f => {
    // If map filter is active, only show the selected facility card(s) matching selectedLocId
    if (mapFilterActive) {
      const activeLoc = localMapLocations.find(l => l.id === selectedLocId);
      if (activeLoc) {
        const matchesName = f.name.toLowerCase().includes(activeLoc.name.toLowerCase().slice(0, 8)) ||
                            f.nameAm.toLowerCase().includes(activeLoc.nameAm.toLowerCase().slice(0, 4));
        if (!matchesName) return false;
      }
    }

    const text = (language === 'am' 
      ? `${f.nameAm} ${f.typeAm} ${f.locationAm} ${f.servicesAm.join(' ')}` 
      : `${f.name} ${f.type} ${f.location} ${f.services.join(' ')}`
    ).toLowerCase();
    
    return text.includes(searchTerm.toLowerCase());
  });

  const activeLoc = localMapLocations.find(l => l.id === selectedLocId) || localMapLocations[0];

  return (
    <div className="space-y-6" id="directory-panel">
      {/* Intro section */}
      <div className="p-6 bg-radial from-slate-900 to-slate-800 text-white rounded-2xl shadow-xs border border-slate-700">
        <div className="flex items-center gap-3">
          <MapPin size={24} className="text-emerald-400" />
          <h2 className="text-xl md:text-2xl font-bold tracking-tight">
            {language === 'am' ? 'የታርጫ ከተማ የጤና ተቋማትና ድንገተኛ አድራሻዎች' : 'Tercha MCH Facilities & Emergency Directory'}
          </h2>
        </div>
        <p className="text-sm text-slate-300 mt-2 max-w-xl">
          {language === 'am'
            ? 'አስቸኳይ አምቡላንስ ጥሪ፣ የቅድመ/ድህረ ወልድ ክትትልና የህፃናት ክትባት በታርጫ ከተማ ውስጥ በነጻና በቅናሽ የሚሰጡባቸውን የጤና ተቋማት ዝርዝር ያግኙ።'
            : 'Find instant contact numbers, services, and locations for maternal emergency clinics, pediatric centers, and state ambulances in the Dawro Zone.'}
        </p>
      </div>

      {/* INTERACTIVE TOWNSHIP GIS CARE MAP & MOBILE NAV HUD */}
      <div className="bg-white border-4 border-black rounded-[2rem] p-5 sm:p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b-2 border-slate-150 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl">📍</span>
              <h3 className="font-black text-slate-900 text-sm sm:text-base uppercase tracking-tight">
                {language === 'am' ? 'የታርጫ ከተማ የጤና ተቋማት ካርታ' : 'Tercha Town Health & Care Map'}
              </h3>
            </div>
            <p className="text-[10px] sm:text-xs text-slate-500 font-bold mt-1">
              {language === 'am' ? 'በካርታው ላይ ያሉትን ምልክቶች በመንካት ርቀት፣ የመጓጓዣ ሰዓት እና ምልክቶችን ይመልከቱ' : 'Tap location pins to view distance, landmarks & walking/Bajaj times'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="font-mono text-[10px] font-black text-slate-600 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-lg">
              GIS: 7.1524° N, 37.2185° E
            </span>
          </div>
        </div>

        {/* Offline Sync & Dynamic Clinic Customization Control Hub */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 border-2 border-black p-3.5 rounded-2xl">
          <div className="flex items-center gap-2.5 text-xs font-black text-slate-800">
            <span className="text-emerald-500 text-base animate-pulse">🗄️</span>
            <div>
              <span className="text-slate-900 text-xs sm:text-xs">
                {language === 'am' ? 'ያለ ኔትወርክ የሚሰራ ከመስመር ውጭ ማከማቻ፡ ንቁ' : 'Offline Local Database: Ready'}
              </span>
              <span className="block text-[10px] text-slate-400 font-bold mt-0.5">
                {language === 'am' ? 'የጤና ተቋማትና ካርታ መገኛ መረጃዎች በስልክዎ ላይ በደህና ተቀምጠዋል' : 'Location markers & address files synced locally'}
              </span>
            </div>
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={startAdding}
              className="flex-1 sm:flex-none justify-center bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[10px] sm:text-xs py-2 px-3.5 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Plus size={12} className="text-emerald-250 font-black" />
              <span>{language === 'am' ? 'አዲስ ተቋም ጨምር' : 'Register Clinic'}</span>
            </button>
            <button
              type="button"
              onClick={handleResetToDefaults}
              title={language === 'am' ? 'ሁሉንም የካርታ መረጃዎች ወደ መጀመሪያው ሁኔታ መልስ' : 'Purge cache & reload factory settings'}
              className="px-3 py-2 bg-slate-100 hover:bg-slate-250 border-2 border-black text-slate-850 text-xs rounded-xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all flex items-center justify-center cursor-pointer"
            >
              <RefreshCw size={12} className="text-slate-640" />
            </button>
          </div>
        </div>

        {/* Visual Map Matrix Grid & SVG Canvas */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          
          {/* SVG Schematic Map Canvas: responsive & fully styled */}
          <div className="lg:col-span-7 bg-slate-950 border-3 border-black rounded-2xl relative overflow-hidden flex flex-col justify-between aspect-video select-none shadow-[4px_4px_0px_0px_rgba(30,41,59,1)] min-h-[240px]">
            {/* GIS coordinate mesh decoration */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:30px_30px] opacity-35"></div>
            
            {/* Top Compass Label */}
            <div className="absolute top-2.5 right-2.5 z-10 bg-slate-900/90 border border-slate-700/80 px-2 py-1.5 rounded-xl flex items-center gap-1.5 font-mono text-[9px] text-slate-350">
              <Compass size={11} className="text-violet-400 rotate-45" />
              <span className="font-bold">{language === 'am' ? 'ሰሜን (N)' : 'NORTH (N)'}</span>
            </div>

            {/* Simulated Waterway - Yeda River flowing across Tercha boundaries */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none">
              {/* Yeda River */}
              <path 
                d="M -20,20 Q 150,40 220,120 T 420,165" 
                fill="none" 
                stroke="#0284C7" 
                strokeWidth="4" 
                strokeLinecap="round"
                className="opacity-70"
              />
              <text x="210" y="110" fill="#0284C7" className="text-[8px] font-mono tracking-widest font-bold rotate-15 opacity-80" referrerPolicy="no-referrer">
                {language === 'am' ? 'ዬዳ ወንዝ (Yeda River)' : 'Yeda River'}
              </text>

              {/* Major Roads Grid */}
              {/* Main Zone Highway */}
              <path 
                d="M 200,-10 L 205,300" 
                fill="none" 
                stroke="#475569" 
                strokeWidth="5" 
                strokeDasharray="4 2"
                className="opacity-60"
              />
              <text x="210" y="20" fill="#94A3B8" className="text-[7px] font-mono font-black" referrerPolicy="no-referrer">
                {language === 'am' ? 'ወደ ሶዶ ሀይዌይ' : 'TO SODO HWY'}
              </text>

              {/* Hospital Bypass linking Clinic & Administrative Dept */}
              <path 
                d="M -10,160 L 412,160" 
                fill="none" 
                stroke="#475569" 
                strokeWidth="5" 
                className="opacity-60"
              />
              <text x="20" y="153" fill="#94A3B8" className="text-[7px] font-mono font-black" referrerPolicy="no-referrer">
                {language === 'am' ? 'የሆስፒታል መንገድ' : 'HOSPITAL BYPASS'}
              </text>

              {/* Zonal Offices Link */}
              <path 
                d="M 200,80 L 380,80 L 380,240" 
                fill="none" 
                stroke="#334155" 
                strokeWidth="3.5" 
                className="opacity-50"
              />
              <text x="260" y="74" fill="#64748B" className="text-[7px] font-mono text-center font-bold uppercase tracking-wider" referrerPolicy="no-referrer">
                {language === 'am' ? 'የመንግስት አመራር ቢሮዎች ጎዳና' : 'ZONAL ADMIN ROAD'}
              </text>

              {/* Market Link Road */}
              <path 
                d="M 80,160 L 80,240" 
                fill="none" 
                stroke="#334155" 
                strokeWidth="3" 
                className="opacity-50"
              />

              {/* Central Roundabout Square landmark marker */}
              <circle cx="202" cy="160" r="12" fill="#1E293B" stroke="#64748B" strokeWidth="2" />
              <circle cx="202" cy="160" r="4" fill="#F59E0B" />
              <text x="202" y="142" fill="#FBBF24" className="text-[8px] font-bold text-center uppercase tracking-wide" textAnchor="middle" referrerPolicy="no-referrer">
                {language === 'am' ? 'ታርጫ አደባባይ (Sq)' : 'Tercha Central Sq'}
              </text>

              {/* Micro Landmark Markers */}
              <g className="opacity-45">
                <rect x="55" y="195" width="45" height="15" rx="3" fill="#1E293B" stroke="#334155" strokeWidth="1" />
                <text x="77" y="205" fill="#94A3B8" className="text-[6px] font-mono font-bold" textAnchor="middle" referrerPolicy="no-referrer">
                  {language === 'am' ? 'ማዕከላዊ ገበያ' : 'Central Market'}
                </text>
              </g>

              {/* River border lines */}
              <g className="opacity-40">
                <rect x="310" y="180" width="55" height="15" rx="3" fill="#1E293B" stroke="#334155" strokeWidth="1" />
                <text x="337" y="190" fill="#94A3B8" className="text-[6px] font-mono font-bold" textAnchor="middle" referrerPolicy="no-referrer">
                  {language === 'am' ? 'የዞን መሥሪያ ቤቶች' : 'Gov Offices'}
                </text>
              </g>
            </svg>

            {/* Interactive Location Node Pins - placed proportionally on the vector Town Map */}
            <div className="absolute inset-0 pointer-events-auto">
              {localMapLocations.map((loc) => {
                const isActive = loc.id === selectedLocId;
                return (
                  <button
                    key={loc.id}
                    onClick={() => {
                      setSelectedLocId(loc.id);
                      // Auto-sync search term to reset if name is clicked
                    }}
                    style={{ left: `${loc.x}%`, top: `${loc.y}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 group transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-white rounded-full z-20 cursor-pointer"
                    title={language === 'am' ? loc.nameAm : loc.name}
                  >
                    {/* Ring highlight aura for active location */}
                    {isActive && (
                      <span className="absolute -inset-4 rounded-full border border-dashed border-white/60 animate-spin opacity-80" />
                    )}
                    {isActive && (
                      <span 
                        style={{ backgroundColor: loc.color }} 
                        className="absolute -inset-3 rounded-full opacity-40 animate-ping" 
                      />
                    )}

                    {/* Outer Map Badge Marker Pin */}
                    <div 
                      style={{ borderColor: isActive ? '#FFFFFF' : '#000000', backgroundColor: loc.color }} 
                      className={`w-7 h-7 rounded-full border-2 flex items-center justify-center shadow-lg transform transition-transform group-hover:scale-125 ${
                        isActive ? 'scale-115 ring-2 ring-white/20' : ''
                      }`}
                    >
                      <MapPin size={13} className="text-white fill-white/10" />
                    </div>

                    {/* Label Overlay text bubble */}
                    <div className={`absolute left-1/2 -translate-x-1/2 -top-8 bg-slate-900 border text-[9px] font-black rounded px-1.5 py-0.5 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-40 shadow-xl ${
                      isActive ? 'opacity-100 border-white text-emerald-400' : 'border-slate-700 text-slate-200'
                    }`}>
                      {language === 'am' ? loc.nameAm : loc.name}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Bottom Map Watermark Label */}
            <div className="p-2.5 bg-slate-900/90 border-t border-slate-800 flex justify-between items-center text-[9px] font-mono font-semibold tracking-wider text-slate-400 z-10">
              <span className="flex items-center gap-1">
                <span className="inline-block w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                {language === 'am' ? 'ታርጫ ጤና ሲስተምስ ንቁ' : 'TERCHA HEALTH NETWORK ACTIIVE'}
              </span>
              <span>DAWRO ZONE MCH GIS</span>
            </div>
          </div>

          {/* Interactive Mobile Distance & Transit HUD Metadata display */}
          <div className="lg:col-span-5 flex flex-col justify-between border-3 border-black rounded-2xl p-4 sm:p-5 bg-slate-50 relative shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <div className="space-y-4">
              
              {/* Type Pin Banner Header */}
              <div className="flex justify-between items-start flex-wrap gap-2">
                <span className="px-2.5 py-1 bg-slate-900 text-white font-extrabold text-[9px] rounded font-mono uppercase tracking-wider">
                  {language === 'am' ? activeLoc.typeAm : activeLoc.type}
                </span>
                <span className="px-2 py-0.5 bg-emerald-50 text-emerald-800 text-[10px] font-black rounded-md border border-emerald-250 uppercase font-mono">
                  {activeLoc.id.toUpperCase()}-GPS
                </span>
              </div>

              {/* Title & Core Details */}
              <div className="space-y-1">
                <div className="flex justify-between items-start gap-2">
                  <h4 className="font-extrabold text-slate-950 text-md sm:text-lg leading-tight">
                    {language === 'am' ? activeLoc.nameAm : activeLoc.name}
                  </h4>
                  <div className="flex gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEditing(activeLoc)}
                      className="bg-sky-50 hover:bg-sky-100 text-sky-850 border border-sky-300 font-black text-[10px] py-1 px-2.5 rounded-lg transition-all flex items-center gap-1 cursor-pointer"
                      title={language === 'am' ? 'የተቋሙን መረጃ አሻሽል' : 'Edit details of this location'}
                    >
                      <Edit2 size={10} />
                      <span>{language === 'am' ? 'አሻሽል' : 'Edit'}</span>
                    </button>
                    {!['thc', 'dzhd', 'ttho', 'mad'].includes(activeLoc.id) && (
                      <button
                        type="button"
                        onClick={() => handleDeleteLoc(activeLoc.id)}
                        className="bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-300 font-black text-[10px] py-1 px-2.5 rounded-lg transition-all flex items-center gap-1 cursor-pointer"
                        title={language === 'am' ? 'ምልክቱን ሰርዝ' : 'Remove this marker'}
                      >
                        <Trash2 size={10} />
                        <span>{language === 'am' ? 'ሰርዝ' : 'Delete'}</span>
                      </button>
                    )}
                  </div>
                </div>
                <p className="text-xs text-rose-700 font-bold flex items-center gap-1 leading-normal font-mono">
                  <span className="text-base text-violet-500">🗺️</span>
                  <span>{language === 'am' ? activeLoc.distanceKmAm : activeLoc.distanceKm}</span>
                </p>
              </div>

              {/* Mobile Walking and Bajaj Travel Stats */}
              <div className="grid grid-cols-2 gap-2 border-t border-b border-slate-200 py-3 font-medium">
                <div className="bg-white border-2 border-slate-200 rounded-xl p-2.5 flex items-center gap-2">
                  <span className="text-lg">🚶</span>
                  <div>
                    <span className="text-[9px] text-slate-400 font-bold block uppercase">{language === 'am' ? 'በእግር ጉዞ' : 'WALKING TIME'}</span>
                    <span className="font-black text-slate-900 text-xs sm:text-xs">
                      {language === 'am' ? activeLoc.walkTimeAm : activeLoc.walkTime}
                    </span>
                  </div>
                </div>
                <div className="bg-white border-2 border-slate-200 rounded-xl p-2.5 flex items-center gap-2">
                  <span className="text-lg">🛺</span>
                  <div>
                    <span className="text-[9px] text-slate-400 font-bold block uppercase">{language === 'am' ? 'በባጃጅ' : 'BAJAJ RIDE'}</span>
                    <span className="font-black text-slate-900 text-xs sm:text-xs">
                      {language === 'am' ? activeLoc.bajajTimeAm : activeLoc.bajajTime}
                    </span>
                  </div>
                </div>
              </div>

              {/* Key Reference Landmark Section */}
              <div className="space-y-1 bg-white border border-slate-200 p-3 rounded-xl">
                <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                  <span className="text-emerald-500">🏢</span>
                  <span>{language === 'am' ? 'ቁልፍ መለያ ምልክት' : 'MCH Landmark Reference'}</span>
                </div>
                <p className="text-slate-800 text-xs font-semibold leading-relaxed">
                  {language === 'am' ? activeLoc.landmarkAm : activeLoc.landmark}
                </p>
              </div>

              {/* Dynamic distance progress meter visual for mobile screen constraints */}
              <div className="space-y-1">
                <div className="flex justify-between text-[9px] font-black text-slate-400 uppercase tracking-wildest">
                  <span>{language === 'am' ? 'አቅራቢያ' : 'Close'}</span>
                  <span>{language === 'am' ? 'ከተማው ርቀት (1.5KM)' : 'Town Radius (1.5km Max)'}</span>
                </div>
                <div className="h-2.5 w-full bg-slate-200 rounded-full overflow-hidden border border-slate-300">
                  <div 
                    style={{ 
                      width: activeLoc.id === 'mad' ? '20%' : 
                             activeLoc.id === 'thc' ? '35%' : 
                             activeLoc.id === 'ttho' ? '55%' : '85%',
                      backgroundColor: activeLoc.color 
                    }} 
                    className="h-full rounded-full transition-all duration-500" 
                  />
                </div>
              </div>

              {/* Mini list of services provided in this mapped point */}
              <div className="space-y-1 bg-white border border-slate-150 p-3 rounded-xl">
                <span className="text-[9px] block text-slate-400 font-black uppercase tracking-wider">
                  {language === 'am' ? 'የቅርብ ክሊኒክ ቁልፍ አገልግሎቶች' : 'Strategic Area MCH Deliverables'}
                </span>
                <div className="space-y-1 text-slate-700 text-[11px] font-bold">
                  {(language === 'am' ? activeLoc.servicesAm : activeLoc.services).slice(0, 2).map((srv, idx) => (
                    <div key={idx} className="flex gap-1.5 items-start">
                      <span className="text-emerald-500 font-extrabold">•</span>
                      <span className="truncate">{srv}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Map-to-List Synchronization Control Actions */}
            <div className="pt-4 mt-4 border-t border-slate-200 flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                onClick={() => {
                  setMapFilterActive(!mapFilterActive);
                  // Optional: clear standard search text to highlight GIS result clearly
                  setSearchTerm('');
                }}
                className={`flex-1 text-center font-black text-[11px] sm:text-xs py-2.5 px-3 rounded-xl border-b-4 transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  mapFilterActive 
                    ? 'bg-rose-100 border-rose-300 text-rose-800 border-b-rose-450 hover:bg-rose-150' 
                    : 'bg-slate-900 border-black text-white border-b-black hover:bg-black'
                }`}
              >
                {mapFilterActive ? '✕' : '🔍'}
                <span>
                  {mapFilterActive 
                    ? (language === 'am' ? 'ሁሉንም ተቋማት አሳይ' : 'Clear Map Filter') 
                    : (language === 'am' ? 'በዚህ ተቋም ብቻ ዝርዝሩን አጣራ' : 'Filter Directory Cards')}
                </span>
              </button>

              <a 
                href={`tel:${activeLoc.phone}`}
                className="bg-emerald-600 hover:bg-emerald-700 hover:border-emerald-800 text-white font-black text-[11px] sm:text-xs py-2.5 px-3 rounded-xl border-b-4 border-emerald-800 transition-all flex items-center justify-center gap-1.5 shadow-xs"
              >
                <Phone size={12} className="text-white" />
                <span>{language === 'am' ? 'ወደ ቢሮው ደውል' : 'Call Department'}</span>
              </a>
            </div>

          </div>

        </div>

        {/* Quick Horizontal Map Station Selector Carousel icons for mobile touch screen */}
        <div className="flex gap-2 overflow-x-auto pb-1 mt-2 no-scrollbar scroll-smooth">
          {localMapLocations.map((loc) => {
            const isSel = loc.id === selectedLocId;
            return (
              <button
                type="button"
                key={loc.id}
                onClick={() => setSelectedLocId(loc.id)}
                className={`py-2 px-3.5 rounded-xl text-xs font-bold transition-all border shrink-0 flex items-center gap-1.5 cursor-pointer ${
                  isSel 
                    ? 'bg-[#1E293B] text-white border-black shadow-xs font-extrabold ring-1 ring-slate-400' 
                    : 'bg-white text-slate-700 hover:text-slate-900 border-slate-150 hover:bg-slate-50'
                }`}
              >
                <span style={{ color: loc.color }}>●</span>
                <span>{language === 'am' ? loc.nameAm : loc.name}</span>
              </button>
            );
          })}
        </div>
      </div>


      {/* Primary Administrative & Care Contacts Hub */}
      <div className="bg-[#FAF9F6] border-4 border-black p-5 rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] space-y-4">
        <div className="flex items-center gap-2 border-b-2 border-slate-100 pb-3">
          <span className="p-2 bg-[#A78BFA] border-2 border-black rounded-lg text-white shadow-xs">
            <Heart size={16} className="text-white" />
          </span>
          <div>
            <h3 className="font-black text-xs sm:text-sm text-slate-900 uppercase tracking-tight">
              {language === 'am' ? 'የታርጫ ከተማ የጤና ጽሕፈት ቤት ወሳኝ የእውቂያ ስልኮች' : 'Tercha Town Health Coordination Hotlines'}
            </h3>
            <p className="text-[10px] text-slate-500 font-bold">
              {language === 'am' ? 'ለአስተዳደር፣ ክትትልና ድንገተኛ ሁኔታዎች በቀጥታ ይደውሉ' : 'Direct lines for program steering, immunizations & emergency backups'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {/* Health Center Manager */}
          <div className="bg-white border-2 border-black p-3.5 rounded-xl flex items-center justify-between gap-3 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-0.5 transition-all">
            <div className="min-w-0 flex-1">
              <span className="text-[9px] bg-sky-50 text-sky-800 border border-sky-250 px-1.5 py-0.5 rounded font-black tracking-wider uppercase block w-fit mb-1">
                {language === 'am' ? 'ሥራ አስኪያጅ' : 'HC manager'}
              </span>
              <h4 className="font-extrabold text-slate-900 text-xs sm:text-xs truncate">
                {language === 'am' ? 'የታርጫ ከተማ ጤና ጣቢያ ሥራ አስኪያጅ' : 'Tercha Health Center Manager'}
              </h4>
              <p className="font-mono text-xs text-teal-600 font-extrabold mt-1">0946816753</p>
            </div>
            <a 
              href="tel:0946816753" 
              className="px-3.5 py-2.5 bg-teal-50 hover:bg-teal-100 border-2 border-black text-teal-900 rounded-lg font-black text-xs transition-all flex items-center gap-1 shrink-0"
            >
              <Phone size={12} />
              <span>{language === 'am' ? 'ደውል' : 'Call'}</span>
            </a>
          </div>

          {/* MCH Coordinator */}
          <div className="bg-white border-2 border-black p-3.5 rounded-xl flex items-center justify-between gap-3 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-0.5 transition-all">
            <div className="min-w-0 flex-1">
              <span className="text-[9px] bg-purple-50 text-purple-800 border border-purple-250 px-1.5 py-0.5 rounded font-black tracking-wider uppercase block w-fit mb-1">
                {language === 'am' ? 'የMCH አስተባባሪ' : 'MCH lead'}
              </span>
              <h4 className="font-extrabold text-slate-900 text-xs sm:text-xs truncate">
                {language === 'am' ? 'የMCH አስተባባሪ' : 'MCH Coordinator'}
              </h4>
              <p className="font-mono text-xs text-teal-600 font-extrabold mt-1">0910185660</p>
            </div>
            <a 
              href="tel:0910185660" 
              className="px-3.5 py-2.5 bg-teal-50 hover:bg-teal-100 border-2 border-black text-teal-900 rounded-lg font-black text-xs transition-all flex items-center gap-1 shrink-0"
            >
              <Phone size={12} />
              <span>{language === 'am' ? 'ደውል' : 'Call'}</span>
            </a>
          </div>

          {/* Immunization Department */}
          <div className="bg-white border-2 border-black p-3.5 rounded-xl flex items-center justify-between gap-3 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-0.5 transition-all">
            <div className="min-w-0 flex-1">
              <span className="text-[9px] bg-emerald-50 text-emerald-800 border border-emerald-250 px-1.5 py-0.5 rounded font-black tracking-wider uppercase block w-fit mb-1">
                {language === 'am' ? 'የክትባት ክፍል' : 'EPI vaccine'}
              </span>
              <h4 className="font-extrabold text-slate-900 text-xs sm:text-xs truncate">
                {language === 'am' ? 'የክትባት ክፍል የጥሪ መስመር' : 'Immunization Department'}
              </h4>
              <p className="font-mono text-xs text-teal-600 font-extrabold mt-1">0974981872</p>
            </div>
            <a 
              href="tel:0974981872" 
              className="px-3.5 py-2.5 bg-teal-50 hover:bg-teal-100 border-2 border-black text-teal-900 rounded-lg font-black text-xs transition-all flex items-center gap-1 shrink-0"
            >
              <Phone size={12} />
              <span>{language === 'am' ? 'ደውል' : 'Call'}</span>
            </a>
          </div>

          {/* Special Ambulance */}
          <div className="bg-rose-50 border-2 border-rose-600 p-3.5 rounded-xl flex items-center justify-between gap-3 shadow-[2px_2px_0px_0px_rgba(220,38,38,1)] hover:-translate-y-0.5 transition-all">
            <div className="min-w-0 flex-1">
              <span className="text-[9px] bg-rose-100 text-rose-800 border border-rose-350 px-1.5 py-0.5 rounded font-black tracking-wider uppercase block w-fit mb-1">
                {language === 'am' ? 'አምቡላንስ ቀጥታ' : 'Ambulance Direct'}
              </span>
              <h4 className="font-extrabold text-slate-900 text-xs sm:text-xs truncate">
                {language === 'am' ? 'የታርጫ አምቡላንስ (አስቸኳይ)' : 'Ambulance Hotline'}
              </h4>
              <p className="font-mono text-xs text-rose-700 font-black mt-1">0926105982</p>
            </div>
            <a 
              href="tel:0926105982" 
              className="px-3.5 py-2.5 bg-rose-600 hover:bg-rose-700 border-2 border-black text-white rounded-lg font-black text-xs transition-all flex items-center gap-1 shrink-0 shadow-xs"
            >
              <Phone size={12} className="text-white" />
              <span>{language === 'am' ? 'ደውል' : 'Call'}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
        <input 
          type="text"
          placeholder={language === 'am' ? 'የጤና ተቋም ወይም አገልግሎቶችን ይፈልጉ...' : 'Search facilities, hospital services, etc...'}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-400"
        />
      </div>

      {/* Grid of facilities */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredFacilities.map((facility, index) => {
          const isAmbulanceCard = facility.isAmbulance;
          return (
            <div 
              key={index}
              className={`p-5 rounded-2xl border flex flex-col justify-between ${
                isAmbulanceCard 
                  ? 'bg-rose-50/20 border-rose-100 hover:border-rose-200' 
                  : 'bg-white border-slate-100 hover:border-slate-200 shadow-3xs'
              } transition-all`}
            >
              <div className="space-y-3">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <span className={`inline-block px-1.5 py-0.5 rounded-sm text-[10px] uppercase font-bold ${
                      isAmbulanceCard ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-800'
                    }`}>
                      {language === 'am' ? facility.typeAm : facility.type}
                    </span>
                    <h3 className="font-bold text-slate-900 mt-1.5 text-md">
                      {language === 'am' ? facility.nameAm : facility.name}
                    </h3>
                  </div>
                  {isAmbulanceCard && (
                    <span className="text-xs bg-rose-600 text-white font-bold px-2 py-0.5 rounded-md">
                      EMERGENCY
                    </span>
                  )}
                </div>

                <div className="text-xs text-slate-500 space-y-1">
                  <p className="flex items-center gap-1.5">
                    <MapPin size={12} className="text-slate-400 shrink-0" />
                    <span>{language === 'am' ? facility.locationAm : facility.location}</span>
                  </p>
                  <p className="flex items-center gap-1.5 font-mono">
                    <Phone size={12} className="text-slate-400 shrink-0" />
                    <span className="font-bold text-slate-700">{facility.phone}</span>
                  </p>
                </div>

                {/* Local MCH services listed on card */}
                <div className="space-y-2 border-t border-slate-50 pt-3">
                  <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase block">
                    {language === 'am' ? 'የሚሰጡ የእናቶችና የህጻናት አገልግሎቶች' : 'MCH SERVICES PROVIDED'}
                  </span>
                  <div className="space-y-1.5">
                    {(language === 'am' ? facility.servicesAm : facility.services).map((srv, sIdx) => (
                      <div key={sIdx} className="flex gap-2 items-start text-slate-705 text-slate-700 text-xs">
                        <span className="text-emerald-500 font-bold shrink-0">•</span>
                        <span>{srv}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Call button */}
              <div className="pt-4 mt-4 border-t border-slate-50 flex items-center justify-between">
                <a 
                  href={`tel:${facility.phone}`}
                  className={`w-full text-center font-bold text-xs py-2 px-4 rounded-lg flex items-center justify-center gap-1.5 transition-colors ${
                    isAmbulanceCard
                      ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-xs'
                      : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-850 font-bold'
                  }`}
                >
                  <Phone size={12} />
                  <span>
                    {language === 'am' ? `${facility.phone} ደውል` : `Dial ${facility.phone}`}
                  </span>
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {/* ADD/EDIT MODAL MAP DEVICE */}
      {(isEditing || isAdding) && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl border-4 border-black p-6 sm:p-8 max-w-lg w-full shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] space-y-4 my-8">
            <div className="flex justify-between items-start border-b-2 border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="text-xl">🛠️</span>
                <h3 className="font-extrabold text-slate-900 text-sm sm:text-base mb-0">
                  {isAdding 
                    ? (language === 'am' ? 'አዲስ የጤና ተቋም መገኛ ይመዝግቡ' : 'Register New Mapped Facility') 
                    : (language === 'am' ? `${editForm.nameAm} መረጃ ማስተካከያ` : `Edit ${editForm.name} Information`)}
                </h3>
              </div>
              <button 
                onClick={() => { setIsEditing(false); setIsAdding(false); }} 
                className="p-1 hover:bg-slate-100 rounded-lg cursor-pointer text-slate-500 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={isAdding ? handleSaveAdd : handleSaveEdit} className="space-y-3.5 text-xs font-semibold text-slate-800">
              
              {/* Names */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block font-black text-slate-700">{language === 'am' ? 'የተቋሙ ስም (EN)' : 'Facility Name (EN)'}</label>
                  <input
                    type="text"
                    required
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    className="w-full p-2.5 rounded-xl border-2 border-black bg-white text-slate-850 text-xs focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block font-black text-slate-700">{language === 'am' ? 'የተቋሙ ስም (AM)' : 'Facility Name (AM)'}</label>
                  <input
                    type="text"
                    required
                    value={editForm.nameAm}
                    onChange={(e) => setEditForm({ ...editForm, nameAm: e.target.value })}
                    className="w-full p-2.5 rounded-xl border-2 border-black bg-white text-slate-850 text-xs focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Type Category */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block font-black text-slate-700">{language === 'am' ? 'የተቋሙ አይነት (EN)' : 'Type Class (EN)'}</label>
                  <input
                    type="text"
                    required
                    value={editForm.type}
                    onChange={(e) => setEditForm({ ...editForm, type: e.target.value })}
                    className="w-full p-2.5 rounded-xl border-2 border-black bg-white text-slate-850 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block font-black text-slate-700">{language === 'am' ? 'የተቋሙ አይነት (AM)' : 'Type Class (AM)'}</label>
                  <input
                    type="text"
                    required
                    value={editForm.typeAm}
                    onChange={(e) => setEditForm({ ...editForm, typeAm: e.target.value })}
                    className="w-full p-2.5 rounded-xl border-2 border-black bg-white text-slate-850 text-xs"
                  />
                </div>
              </div>

              {/* Coordinates: X (0-100), Y (0-100) */}
              <div className="bg-slate-50 border-2 border-dashed border-slate-350 p-3 rounded-2xl space-y-2">
                <span className="text-[10px] block font-black text-slate-400 uppercase tracking-wider">🗺️ {language === 'am' ? 'በካርታው ላይ መገኛ መጋጠሚያዎች' : 'Interactive Map Placement Coordinates'}</span>
                <div className="grid grid-cols-2 gap-3 font-mono">
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-bold">
                      <span>X: {editForm.x}%</span>
                      <span className="text-slate-400">{language === 'am' ? 'አግድም' : 'Horiz'}</span>
                    </div>
                    <input
                      type="range"
                      min="5"
                      max="95"
                      value={editForm.x}
                      onChange={(e) => setEditForm({ ...editForm, x: Number(e.target.value) })}
                      className="w-full accent-slate-900"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-bold">
                      <span>Y: {editForm.y}%</span>
                      <span className="text-slate-400">{language === 'am' ? 'ቁልቁል' : 'Vert'}</span>
                    </div>
                    <input
                      type="range"
                      min="5"
                      max="95"
                      value={editForm.y}
                      onChange={(e) => setEditForm({ ...editForm, y: Number(e.target.value) })}
                      className="w-full accent-slate-900"
                    />
                  </div>
                </div>
              </div>

              {/* Phone */}
              <div className="space-y-1">
                <label className="block font-black text-slate-700">{language === 'am' ? 'የስልክ ቁጥር' : 'Contact Phone Number'}</label>
                <input
                  type="text"
                  required
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  className="w-full p-2.5 rounded-xl border-2 border-black bg-white font-mono text-slate-850 text-xs focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              {/* Distance and Address Details */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block font-black text-slate-700">{language === 'am' ? 'ምልክት ርቀት (EN)' : 'Central distance (EN)'}</label>
                  <input
                    type="text"
                    value={editForm.distanceKm}
                    onChange={(e) => setEditForm({ ...editForm, distanceKm: e.target.value })}
                    className="w-full p-2.5 rounded-xl border-2 border-black bg-white text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block font-black text-slate-700">{language === 'am' ? 'ምልክት ርቀት (AM)' : 'Central distance (AM)'}</label>
                  <input
                    type="text"
                    value={editForm.distanceKmAm}
                    onChange={(e) => setEditForm({ ...editForm, distanceKmAm: e.target.value })}
                    className="w-full p-2.5 rounded-xl border-2 border-black bg-white text-xs"
                  />
                </div>
              </div>

              {/* Times */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block font-black text-slate-700">{language === 'am' ? 'በእግር ጉዞ ጊዜ (EN)' : 'Walk duration (EN)'}</label>
                  <input
                    type="text"
                    value={editForm.walkTime}
                    onChange={(e) => setEditForm({ ...editForm, walkTime: e.target.value })}
                    className="w-full p-2.5 rounded-xl border-2 border-black bg-white text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block font-black text-slate-700">{language === 'am' ? 'በባጃጅ ጉዞ ጊዜ (EN)' : 'Bajaj duration (EN)'}</label>
                  <input
                    type="text"
                    value={editForm.bajajTime}
                    onChange={(e) => setEditForm({ ...editForm, bajajTime: e.target.value })}
                    className="w-full p-2.5 rounded-xl border-2 border-black bg-white text-xs"
                  />
                </div>
              </div>

              {/* Times (AM) */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block font-black text-slate-700">{language === 'am' ? 'በእግር ጉዞ ጊዜ (AM)' : 'Walk duration (AM)'}</label>
                  <input
                    type="text"
                    value={editForm.walkTimeAm}
                    onChange={(e) => setEditForm({ ...editForm, walkTimeAm: e.target.value })}
                    className="w-full p-2.5 rounded-xl border-2 border-black bg-white text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block font-black text-slate-700">{language === 'am' ? 'በባጃጅ ጉዞ ጊዜ (AM)' : 'Bajaj duration (AM)'}</label>
                  <input
                    type="text"
                    value={editForm.bajajTimeAm}
                    onChange={(e) => setEditForm({ ...editForm, bajajTimeAm: e.target.value })}
                    className="w-full p-2.5 rounded-xl border-2 border-black bg-white text-xs"
                  />
                </div>
              </div>

              {/* Landmark info */}
              <div className="space-y-1">
                <label className="block font-black text-slate-700">{language === 'am' ? 'መለያ ምልክት/አድራሻ (EN)' : 'Landmark / Address (EN)'}</label>
                <input
                  type="text"
                  required
                  value={editForm.landmark}
                  onChange={(e) => setEditForm({ ...editForm, landmark: e.target.value })}
                  className="w-full p-2.5 rounded-xl border-2 border-black bg-[#FFFFFF] text-slate-850 text-xs focus:ring-1 focus:ring-emerald-500"
                />
              </div>
              <div className="space-y-1">
                <label className="block font-black text-slate-700">{language === 'am' ? 'መለያ ምልክት/አድራሻ (AM)' : 'Landmark / Address (AM)'}</label>
                <input
                  type="text"
                  required
                  value={editForm.landmarkAm}
                  onChange={(e) => setEditForm({ ...editForm, landmarkAm: e.target.value })}
                  className="w-full p-2.5 rounded-xl border-2 border-black bg-[#FFFFFF] text-slate-850 text-xs focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              {/* Services List Comma Separated */}
              <div className="grid grid-cols-1 gap-2.5">
                <div className="space-y-1">
                  <label className="block font-black text-slate-700">{language === 'am' ? 'አገልግሎቶች (በኮማ የተለዩ - EN)' : 'MCH Services (Comma separated - EN)'}</label>
                  <textarea
                    rows={2}
                    value={editForm.services}
                    onChange={(e) => setEditForm({ ...editForm, services: e.target.value })}
                    className="w-full p-2.5 rounded-xl border-2 border-black bg-white text-slate-850 text-xs focus:ring-1 focus:ring-emerald-500 font-medium"
                    placeholder="e.g. Normal Deliveries, Childhood immunization"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block font-black text-slate-700">{language === 'am' ? 'አገልግሎቶች (በኮማ የተለዩ - AM)' : 'MCH Services (Comma separated - AM)'}</label>
                  <textarea
                    rows={2}
                    value={editForm.servicesAm}
                    onChange={(e) => setEditForm({ ...editForm, servicesAm: e.target.value })}
                    className="w-full p-2.5 rounded-xl border-2 border-black bg-[#FFFFFF] text-slate-850 text-xs focus:ring-1 focus:ring-emerald-500 font-medium"
                    placeholder="ምሳሌ፡ የተፈጥሮ ወሊድ አገልግሎት፣ የህፃናት ክትባቶች"
                  />
                </div>
              </div>

              {/* Marker Color */}
              <div>
                <label className="block font-black text-slate-700 pb-1">{language === 'am' ? 'የቅርጽ ቀለም' : 'Marker Pin Color hue'}</label>
                <div className="flex gap-2">
                  {['#14B8A6', '#8B5CF6', '#F59E0B', '#EF4444', '#06B6D4', '#EC4899', '#10B981'].map((c) => (
                    <button
                      type="button"
                      key={c}
                      onClick={() => setEditForm({ ...editForm, color: c })}
                      style={{ backgroundColor: c }}
                      className={`w-6 h-6 rounded-full border-2 transition-transform cursor-pointer ${
                        editForm.color === c ? 'scale-125 border-slate-900 ring-2 ring-slate-400' : 'border-slate-300'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="flex gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => { setIsEditing(false); setIsAdding(false); }}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-800 font-black py-2.5 rounded-xl border-b-4 border-slate-350 hover:border-black transition-all text-xs cursor-pointer"
                >
                  {language === 'am' ? 'አጥፋ' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-slate-950 hover:bg-black text-[#FFFFFF] font-black py-2.5 rounded-xl border-b-4 border-black transition-all text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Save size={13} className="text-emerald-450" />
                  <span>{language === 'am' ? 'አስቀምጥ' : 'Save Offline'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
