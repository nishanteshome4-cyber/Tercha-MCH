// Utility for Ethiopian Calendar conversions
// የኢትዮጵያ ዘመን አቆጣጠር መለወጫ መገልገያ

export interface EthiopianDateInfo {
  year: number;
  month: number;
  day: number;
  monthName: string;
  monthNameAm: string;
}

export const ETHIOPIAN_MONTHS_EN = [
  "", // 1-based index
  "Meskerem",
  "Tikimt",
  "Hidar",
  "Tahsas",
  "Tir",
  "Yekatit",
  "Megabit",
  "Miazia",
  "Ginbot",
  "Sene",
  "Hamle",
  "Nehase",
  "Pagume"
];

export const ETHIOPIAN_MONTHS_AM = [
  "", // 1-based index
  "መስከረም",
  "ጥቅምት",
  "ህዳር",
  "ታህሳስ",
  "ጥር",
  "የካቲት",
  "መጋቢት",
  "ሚያዝያ",
  "ግንቦት",
  "ሰኔ",
  "ሐምሌ",
  "ነሐሴ",
  "ጳጉሜ"
];

const startDayOfEthiopian = (year: number): number => {
  const newYearDay = Math.floor(year / 100) - Math.floor(year / 400) - 4;
  return (year - 1) % 4 === 3 ? newYearDay + 1 : newYearDay;
};

/**
 * Converts a Gregorian Date to Ethiopian Date
 * @returns [year, month, day]
 */
export const gregorianToEthiopian = (year: number, month: number, date: number): [number, number, number] => {
  if (month === 10 && date >= 5 && date <= 14 && year === 1582) {
    throw new Error("Invalid Date between 5-14 May 1582.");
  }

  const gregorianMonths = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const ethiopianMonths = [0, 30, 30, 30, 30, 30, 30, 30, 30, 30, 5, 30, 30, 30, 30];

  // If leap year
  if ((year % 4 === 0 && year % 100 !== 0) || year % 400 === 0) {
    gregorianMonths[2] = 29;
  }

  let ethiopianYear = year - 8;

  if (ethiopianYear % 4 === 3) {
    ethiopianMonths[10] = 6;
  }

  const newYearDay = startDayOfEthiopian(year - 8);

  let until = 0;
  for (let i = 1; i < month; i++) {
    until += gregorianMonths[i];
  }
  until += date;

  let tahissas = ethiopianYear % 4 === 0 ? 26 : 25;

  if (year < 1582) {
    ethiopianMonths[1] = 0;
    ethiopianMonths[2] = tahissas;
  } else if (until <= 277 && year === 1582) {
    ethiopianMonths[1] = 0;
    ethiopianMonths[2] = tahissas;
  } else {
    tahissas = newYearDay - 3;
    ethiopianMonths[1] = tahissas;
  }

  let m = 0;
  let ethiopianDate = 0;
  for (m = 1; m < ethiopianMonths.length; m++) {
    if (until <= ethiopianMonths[m]) {
      ethiopianDate = m === 1 || ethiopianMonths[m] === 0 ? until + (30 - tahissas) : until;
      break;
    } else {
      until -= ethiopianMonths[m];
    }
  }

  if (m > 10) {
    ethiopianYear += 1;
  }

  const order = [0, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 1, 2, 3, 4];
  const ethiopianMonth = order[m];

  return [ethiopianYear, ethiopianMonth, ethiopianDate];
};

/**
 * Converts any standard date or string date representation to Ethiopian details
 */
export const getEthiopianDate = (dateParam?: Date | string | null): EthiopianDateInfo | null => {
  if (!dateParam) return null;
  const d = typeof dateParam === "string" ? new Date(dateParam) : dateParam;
  
  if (isNaN(d.getTime())) return null;

  const gYear = d.getFullYear();
  const gMonth = d.getMonth() + 1; // getMonth() is 0-indexed
  const gDay = d.getDate();

  try {
    const [eYear, eMonth, eDay] = gregorianToEthiopian(gYear, gMonth, gDay);
    return {
      year: eYear,
      month: eMonth,
      day: eDay,
      monthName: ETHIOPIAN_MONTHS_EN[eMonth],
      monthNameAm: ETHIOPIAN_MONTHS_AM[eMonth]
    };
  } catch (error) {
    console.error("Ethiopian date conversion error:", error);
    return null;
  }
};

/**
 * Format date string directly
 */
export const formatEthiopianDate = (dateParam?: Date | string | null, language: "am" | "en" = "am"): string => {
  const conv = getEthiopianDate(dateParam);
  if (!conv) return "";

  if (language === "am") {
    return `${conv.monthNameAm} ${conv.day} ቀን ${conv.year} ዓ.ም`;
  } else {
    return `${conv.monthName} ${conv.day}, ${conv.year} EC`;
  }
};

/**
 * Converts standard Gregorian YYYY-MM-DD input field dates or formats to localized Ethiopian representations
 */
export const formatDateBothSystems = (dateStr?: string | Date | null, language: "am" | "en" = "am"): string => {
  if (!dateStr) return "";
  const d = typeof dateStr === "string" ? new Date(dateStr) : dateStr;
  if (isNaN(d.getTime())) return "";

  const gregStr = d.toLocaleDateString(language === "am" ? "am-ET" : "en-US", {
    year: "numeric",
    month: "long",
    day: "numeric"
  });

  const ethStr = formatEthiopianDate(d, language);

  if (language === "am") {
    return `${ethStr} (${gregStr})`;
  } else {
    return `${ethStr} (${gregStr})`;
  }
};
