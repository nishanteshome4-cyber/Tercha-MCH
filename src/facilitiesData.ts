import { HealthFacility } from './types';

export const facilitiesInTercha: HealthFacility[] = [
  {
    name: 'Tercha Health Center',
    nameAm: 'ታርጫ ጤና ጣቢያ',
    type: 'Health Center (ጤና ጣቢያ)',
    typeAm: 'ጤና ጣቢያ',
    phone: '+251465551042',
    location: 'Central Market District, Tercha City',
    locationAm: 'መካከለኛ ገበያ ሰፈር፣ ታርጫ ከተማ',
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
    name: 'Dawro Zone Health Department',
    nameAm: 'የዳውሮ ዞን ጤና መምሪያ',
    type: 'Administrative Department (አስተዳደራዊ መምሪያ)',
    typeAm: 'አስተዳደራዊ መምሪያ',
    phone: '+251465551020',
    location: 'Government Zone Office, Tercha City',
    locationAm: 'የዞን ከፍተኛ አመራር ቢሮዎች፣ ታርጫ ከተማ',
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
  }
];
