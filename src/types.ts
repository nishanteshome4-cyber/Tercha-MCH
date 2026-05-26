export type Language = 'am' | 'en';

export interface MotherProfile {
  name: string;
  lmp?: string; // Last Menstrual Period (YYYY-MM-DD)
  edd?: string; // Estimated Delivery Date (calculated or set)
  hasDelivered: boolean;
  deliveryDate?: string; // YYYY-MM-DD
  phone?: string; // Mobile phone number
  kebele?: string; // Kebele name or number
  age?: string; // Age of the mother
  bloodGroup?: string; // Blood Group (A+, B+, O+, AB+, etc)
  emergencyName?: string; // emergency contact name
  emergencyPhone?: string; // emergency contact phone
  preExistingConditions?: string; // Pre-existing conditions (e.g. hypertension, diabetes, none)
}

export interface ChildProfile {
  name: string;
  dob: string; // Date of Birth (YYYY-MM-DD)
  gender: 'male' | 'female';
}

export interface ANCContact {
  contactNumber: number;
  recommendedWeeks: number;
  completed: boolean;
  visitedDate?: string;
  notes?: string;
  weight?: string;
  bp?: string;
  hbLevel?: string; // Hemoglobin
  ironFolateTaken: boolean;
}

export interface PNCContact {
  contactNumber: number;
  recommendedPeriod: string;
  recommendedPeriodAm: string;
  recommendedDays: number;
  completed: boolean;
  visitedDate?: string;
  notes?: string;
  motherOk: boolean;
  babyOk: boolean;
}

export interface ImmunizationDose {
  id: string;
  name: string;
  amharicName: string;
  diseaseCovered: string;
  diseaseCoveredAm: string;
  recommendedAgeWeeks: number;
  recommendedAgeLabel: string;
  recommendedAgeLabelAm: string;
  completed: boolean;
  dateGiven?: string;
  notes?: string;
}

export interface HealthFacility {
  name: string;
  nameAm: string;
  type: string;
  typeAm: string;
  phone: string;
  location: string;
  locationAm: string;
  services: string[];
  servicesAm: string[];
  isAmbulance?: boolean;
}
