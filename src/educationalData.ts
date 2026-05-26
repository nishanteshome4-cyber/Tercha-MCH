export interface EducationArticle {
  id: string;
  category: 'pregnancy' | 'newborn' | 'nutrition' | 'danger_signs';
  title: string;
  titleAm: string;
  summary: string;
  summaryAm: string;
  content: string[];
  contentAm: string[];
  tips: string[];
  tipsAm: string[];
}

export const educationalArticles: EducationArticle[] = [
  {
    id: 'anc-importance',
    category: 'pregnancy',
    title: 'Importance of Antenatal Care (ANC)',
    titleAm: 'የቅድመ ወልድ ክትትል (ANC) አስፈላጊነት',
    summary: 'Why visiting the clinic regularly during pregnancy is crucial for mother and baby.',
    summaryAm: 'በእርግዝና ወቅት አዘውትሮ የጤና ተቋም መጎብኘት ለእናቲቱና ለጽንሱ ያለው የላቀ ጠቀሜታ።',
    content: [
      'Antenatal care (ANC) helps healthcare workers monitor your pregnancy and detect early signs of potential problems.',
      'In Ethiopia, the WHO recommendation of 8 contacts is key to ensuring proper nutrition, vaccination, and screening.',
      'ANC includes testing for anemia, HIV, hepatitis B, syphilis, and checking blood pressure and baby growth.',
      'It is highly recommended to start your first ANC visit within the first 12 weeks of pregnancy.'
    ],
    contentAm: [
      'የቅድመ ወልድ ክትትል (ANC) የጤና ባለሙያዎች የእርግዝናዎን ሁኔታ እንዲከታተሉ እና የችግሮች ቅድመ ምልክቶችን አስቀድመው እንዲያውቁ ይረዳል።',
      'በኢትዮጵያ በዓለም ጤና ድርጅት (WHO) መመሪያ መሰረት የ8 ጊዜ ንክኪዎች ተገቢውን የተመጣጠነ ምግብ፣ ክትባት እና የጤና ምርመራ ለማግኘት ወሳኝ ናቸው።',
      'ክትትሉ የደም ማነስ፣ የኤች.አይ.ቪ፣ የጃንዲስ (ሄፓታይተስ ቢ)፣ የአንቀጥቅጥ (ሲፊሊስ) ምርመራዎችን፣ የደም ግፊትን እና የጽንሱን እድገት መከታተልን ያካትታል።',
      'የመጀመሪያውን የቅድመ ወልድ ክትትል እርግዝናው በታወቀ በመጀመሪያዎቹ 12 ሳምንታት (3 ወራት) ውስጥ መጀመር ይመከራል።'
    ],
    tips: [
      'Attend all scheduled ANC visits even if you feel completely healthy.',
      'Ask your healther worker for Iron and Folic Acid (IFA) supplements and take them daily.'
    ],
    tipsAm: [
      'ፍጹም ጤናማ እንደሆኑ ቢሰማዎትም ሁሉንም የተቀጠሩ የቅድመ ወልድ ክትትል ቀናትን ያክብሩ።',
      'የብረት እና የፎሊክ አሲድ (IFA) እንክብሎችን ከጤና ባለሙያዎ ጠይቀው በየቀኑ ይውሰዱ።'
    ]
  },
  {
    id: 'pregnancy-nutrition',
    category: 'nutrition',
    title: 'Pregnancy Nutrition Guide',
    titleAm: 'በእርግዝና ወቅት የአመጋገብ መመሪያ',
    summary: 'Eating a balanced diet with localized foods to support baby growth.',
    summaryAm: 'የጽንሱን ጤናማ እድገት ለመደገፍ በአካባቢ በሚገኙ ምግቦች የተመጣጠነ ምግብ መመገብ።',
    content: [
      'A pregnant woman needs extra energy, proteins, and essential vitamins to nourish herself and her growing baby.',
      'Local foods like Enset (Kocho), Barley (Bula), Teff injera, Legumes (beans, peas), vegetables, and milk are excellent sources.',
      'In Dawro zone, traditional foods made from root vegetables and grains are enriched with natural nutrients.',
      'Drink plenty of clean water and avoid taking unnecessary medications without prescription.'
    ],
    contentAm: [
      'አንዲት እርጉዝ ሴት ራሷንና እያደገ የመጣውን ጽንስ ለመመገብ ተጨማሪ ጉልበት፣ ፕሮቲኖች እና ወሳኝ ቪታሚኖች ያስፈልጓታል።',
      'ባህላዊ የሆኑት እንደ ቆጮ፣ ቡላ፣ የጤፍ እንጀራ፣ ጥራጥሬዎች (ባቄላ፣ አተር)፣ አትክልቶች እና ወተት እጅግ በጣም ጥሩ የንጥረ ነገር ምንጮች ናቸው።',
      'በዳውሮ ዞን የሚገኙ ከስራስር አትክልቶች እና ጥራጥሬዎች የሚዘጋጁ ምግቦች በተፈጥሯዊ ንጥረ ነገሮች የበለጸጉ ናቸው።',
      'በቂ ንጹህ ውሃ ይጠጡ፣ እንዲሁም ያለ ሀኪም ትዕዛዝ ማንኛውንም አይነት መድሃኒት ከመውሰድ ይቆጠቡ።'
    ],
    tips: [
      'Eat diverse food groups daily: energy foods, bodybuilders (protein), and protective foods (fruits and vegetables).',
      'Avoid high caffeine drinks like strong traditional coffee in excessive quantities.'
    ],
    tipsAm: [
      'በየቀኑ የተለያዩ የምግብ አይነቶችን ይመገቡ፡ ሃይል ሰጪ፣ ሰውነትገንቢ (ፕሮቲን) እና በሽታ ተከላካይ (አትክልትና ፍራፍሬ)።',
      'ባህላዊ ወፍራም ቡናን ከመጠን በላይ ከመጠጣት ይቆጠቡ።'
    ]
  },
  {
    id: 'danger-signs-pregnancy',
    category: 'danger_signs',
    title: 'Pregnancy Danger Signs',
    titleAm: 'በእርግዝና ወቅት ሊታዩ የሚችሉ አስጊ ምልክቶች',
    summary: 'Critical maternal danger signs that require urgent trip to the nearest health facility or clinic.',
    summaryAm: 'በአቅራቢያዎ ወደሚገኝ ጤና ጣቢያ ወይም የጤና ተቋም በአስቸኳይ መሄድ የሚያስፈልጉ ወሳኝ የእናቶች አስጊ ምልክቶች።',
    content: [
      'Knowing the major danger signs during pregnancy can save your life and your baby’s life.',
      'If you notice any of these signs, do NOT wait. Go to the health facility immediately.',
      'Delayed care is one of the primary causes of complications during childbirth in South West Ethiopia.'
    ],
    contentAm: [
      'በእርግዝና ወቅት ዋና ዋና አስጊ ምልክቶችን ማወቅ የእርስዎን እና የልጅዎን ህይወት ሊታደግ ይችላል።',
      'ከነዚህ ምልክቶች መካከል አንዳቸውንም ቢመለከቱ፣ ፈጽሞ አይጠብቁ! ወዲያውኑ ወደ ጤና ተቋም ይሂዱ።',
      'በደቡብ ምዕራብ ኢትዮጵያ በወሊድ ወቅት ለሚያጋጥሙ ችግሮች ዋነኛው ምክንያት ወደ ጤና ተቋም ዘግይቶ መድረስ ነው።'
    ],
    tips: [
      '⚠️ Severe vaginal bleeding (ከባድ የማህፀን ደም መፍሰስ)',
      '⚠️ Strong headache with blurred vision (ከፍተኛ ራስ ምታት እና የእይታ መጋረድ)',
      '⚠️ Severe abdominal pain (ከፍተኛ የሆድ ህመም)',
      '⚠️ High fever or chills (ከፍተኛ ትኩሳት ወይም መንቀጥቀጥ)',
      '⚠️ Swelling of hands, face, or feet (የእጅ፣ የፊት ወይም የእግር እብጠት)',
      '⚠️ Reduced or absent fetal movement/kicks (የጽንሱ እንቅስቃሴ መቀነስ ወይም መቆም።)'
    ],
    tipsAm: [
      '⚠️ ከባድ የማህፀን ደም መፍሰስ',
      '⚠️ ከፍተኛ የራስ ምታት እና የእይታ መጋረድ ወይም ብዥታ',
      '⚠️ ከፍተኛ የሆድ ህመም',
      '⚠️ ከፍተኛ ትኩሳት ወይም ብርድ ብርድ ማለት እና መንቀጥቀጥ',
      '⚠️ የእጅ፣ የእግር ወይም የፊት ድንገት ማበጥ',
      '⚠️ የጽንሱ እንቅስቃሴ (እርግጫ) መቀነስ ወይም ሙሉ በሙሉ መቆም'
    ]
  },
  {
    id: 'pnc-importance',
    category: 'newborn',
    title: 'Postnatal Care (PNC) Guide',
    titleAm: 'የድህረ ወልድ ክትትል (PNC) መመሪያ',
    summary: 'Essential check-ups after delivery to ensure both mother and newborn are safe.',
    summaryAm: 'የእናቲቱና የጨቅላውን ደህንነት ለማረጋገጥ ከወሊድ በኋላ መደረግ ያለባቸው አስፈላጊ ክትትሎች።',
    content: [
      'PNC should be sought within 24 hours of delivery, followed by second visit in 3 days, third visit in 7-14 days, and fourth visit at 6 weeks.',
      'It focuses on maternal healing, breastfeeding support, infection prevention, and family planning discussion.',
      'Exclusive breastfeeding for the first 6 months is the single best nutrition for your baby’s growth and protection from diseases.'
    ],
    contentAm: [
      'የድህረ ወልድ ክትትል ከተወለደ በ24 ሰዓት ውስጥ መጀመር አለበት፣ ሁለተኛው በ3 ቀናት ውስጥ፣ ሦስተኛው በ7-14 ቀናት፣ እና አራተኛው በ6 ሳምንት ውስጥ ይከናወናል።',
      'ይህ ክትትል የእናቲቱን ማገገም፣ ጡት ማጥባትን መደገፍ፣ ከኢንፌክሽን መከላከልን እና የቤተሰብ እቅድ ውይይትን ያካትታል።',
      'ለመጀመሪያዎቹ 6 ወራት ህፃኑን የእናት ጡት ወተት ብቻ መገገብ ለእድገቱ እና ከበሽታዎች ለመከላከል የሚረዳው ተመራጭ የአመጋገብ ዘዴ ነው።'
    ],
    tips: [
      'Initiate breastfeeding within the first hour of birth.',
      'Keep the baby warm, skin-to-skin touch with the mother is highly encouraged (Kangaroo Care).'
    ],
    tipsAm: [
      'ህፃኑ እንደተወለደ በመጀመሪያው አንድ ሰዓት ውስጥ የጡት ወተት ማጥባት ይጀምሩ።',
      'ህፃኑን ሙቅ በሆነ ቦታ ያቆዩት፣ ከእናቱ ጋር የቆዳ ለቆዳ ግንኙነት እንዲኖረው ማድረግ ይመከራል (ካንጋሮ እንክብካቤ)።'
    ]
  },
  {
    id: 'child-vaccination',
    category: 'newborn',
    title: 'Importance of Childhood Immunization',
    titleAm: 'የህፃናት ክትባት አስፈላጊነት',
    summary: 'Protecting your baby from major infectious diseases through timely vaccines.',
    summaryAm: 'ልጅዎን ወቅቱን በጠበቀ ክትባት አማካኝነት ከዋና ዋና ተላላፊ በሽታዎች መከላከል።',
    content: [
      'Vaccines strengthen your child’s immunity to fight diseases like polio, tuberculosis, measles, and pneumonia.',
      'Missing scheduled vaccines puts your child at high risk of preventable childhood illnesses.',
      'In Tercha Health Center, vaccines are provided free of charge under the national Expanded Program on Immunization (EPI).'
    ],
    contentAm: [
      'ክትባቶች የልጅዎን በሽታ የመከላከል አቅም በማጠናከር እንደ ፖሊዮ፣ ሳንባ ነቀርሳ (ሳል)፣ ኩፍኝ እና የሳንባ ምች ያሉ በሽታዎችን እንዲቋቋም ይረዳሉ።',
      'የተቀረጹ የክትባት ቀናትን ማሳለፍ ልጅዎን በቀላሉ ሊከላከሉ ለሚችሉ የህፃናት ህመሞች ያጋልጣል።',
      'በታርጫ ጤና ጣቢያ የኢትዮጵያ ብሄራዊ የክትባት መርሃግብር (EPI) መሰረት ክትባቶች በነጻ ይሰጣሉ።'
    ],
    tips: [
      'Keep the Vaccination Card safe and bring it to every health clinic visit.',
      'Slight fever or swelling at the injection site is normal and shows the vaccine is working. Consult a health worker if severe.'
    ],
    tipsAm: [
      'የክትባት ካርዱን በጥንቃቄ ያስቀምጡ እና ወደማንኛውም የጤና ተቋም ሲሄዱ ይዘው ይሂዱ።',
      'ከክትባት በኋላ መጠነኛ ትኩሳት ወይም መርፌው የተወጋበት ቦታ ላይ እብጠት የተለመደ ነው፣ ይህም ክትባቱ እየሰራ መሆኑን ያሳያል። እየጠነከረ ከሄደ ግን ጤና ጣቢያ ያማክሩ።'
    ]
  },
  {
    id: 'complementary-feeding',
    category: 'nutrition',
    title: 'Complementary Feeding & Hygiene (Solid Foods)',
    titleAm: 'የተጨማሪ ምግብ አጀማመር እና የንጽህና አጠባበቅ',
    summary: 'Guiding your baby safely from breastmilk to safe family solid foods after six months.',
    summaryAm: 'ከስድስት ወር በኋላ ህፃናትን ከእናት ጡት ወተት በተጨማሪ የተመጣጠነ ጠጣር ምግቦችን በንጽህና መስጠት ስለሚቻልበት ዘዴ።',
    content: [
      'At 6 months of age, breast milk alone is no longer sufficient to meet all nutritional requirements of the child. Safe, nutrient-dense complementary foods must be introduced.',
      'Start with soft porridges made from local grains (Teff, Barley, Wheat) enriched with eggs, mashed legumes, and a drop of oil or butter for density.',
      'Introduce one food at a time to check for allergies. Continue on-demand breastfeeding up to 2 years of age or beyond.',
      'Always wash hands with clean water and soap before preparing baby food and before feeding. Contaminated food is a major cause of diarrhea and malnutrition in toddlers.'
    ],
    contentAm: [
      'ልጅዎ 6 ወር ሲሞላው የእናት ጡት ወተት ብቻውን ለሰውነቱ በቂ ስላልሆነ ደህንነታቸው የተጠበቁ እና ንጥረ ነገሮች የበለጸጉ ተጨማሪ ምግቦችን መጀመር አስፈላጊ ነው።',
      'ከአጥቢያ ጥራጥሬዎች (ጤፍ፣ ገብስ፣ ስንዴ) የተዘጋጁ ገንፎዎችን በዕንቁላል፣ በተቀቀሉ ጥራጥሬዎች (አተር፣ ባቄላ) እና ጥቂት ዘይት ወይም ቅቤ በማበልጸግ ለስላሳ አድርገው ማዘጋጀት ይጀምሩ።',
      'ልጁ ምግቦችን እንዲለምድ በአንድ ጊዜ አንድ አይነት ምግብ ብቻ ይጀምሩ። እስከ 2 አመት እና ከዚያ በላይ ደግሞ ጡት ማጥባቱን ይቀጥሉ።',
      'የልጁን ምግብ ከማዘጋጀትዎ እና ከማብላትዎ በፊት ሁል ጊዜ እጅዎን በንጹህ ውሃ እና ሳሙና ይታጠቡ። ንጽህናው ያልተጠበቀ ምግብ ለተቅማጥ እና ለእንቅርት/ቀጫጭ በሽታዎች ዋነኛ መንስኤ ነው።'
    ],
    tips: [
      'Do not give sugary juices, tea, or raw milk to infants under 1 year of age.',
      'Thicken the porridge appropriately; too-watery gruel does not contain enough energy for growing babies.'
    ],
    tipsAm: [
      'ዕድሜያቸው ከ1 ዓመት በታች ለሆኑ ህፃናት ጣፋጭ ጭማቂዎችን፣ ሻይን ወይም ያልፈላ ጥሬ ወተትን በፍጹም አይስጡ።',
      'ገንፎው ወፍራም እና የተመጣጠነ ይሁን፤ በጣም የቀጠነ ገንፎ ለህፃናት አስፈላጊውን ጉልበት እና ንጥረ ነገር አይሰጥም።'
    ]
  },
  {
    id: 'birth-spacing',
    category: 'pregnancy',
    title: 'Healthy Birth Spacing & Family Planning',
    titleAm: 'የወሊድ ክፍተት እና የቤተሰብ እቅድ ጠቀሜታ',
    summary: 'The life-saving benefits of spacing births for maternal recovery and child health.',
    summaryAm: 'ለእናቲቱ አካላዊ ማገገም እና ለልጆች ጤንነት ሲባል በወሊድ መካከል በቂ ክፍተት እንዲኖር የማድረጉ የህይወት አድን ጥቅሞች።',
    content: [
      'Spacing pregnancies by at least 2 to 3 years allows the mother’s body to recover its nutritional stores (such as iron) and heal completely.',
      'Healthy spacing significantly lowers the risk of preterm births, low birth weight, and infant mortality.',
      'Modern family planning methods (pills, implants, injections, and IUCDs) are safe, highly effective, and available free of charge at Tercha Town health facilities.',
      'Discuss family planning options with your healthcare worker during your postnatal care (PNC) check-ups before returning home.'
    ],
    contentAm: [
      'በእርግዝና መካከል ቢያንስ ከ2 እስከ 3 ዓመታት ልዩነት እንዲኖር ማድረግ የእናቲቱ አካል የጠፉትን ማዕድናትና ቫይታሚኖችን (እንደ ብረት) መልሶ እንዲተካ እና ሙሉ በሙሉ እንዲያገግም ይረዳል።',
      'የወሊድ ክፍተትን በአግባቡ መጠበቅ ያለጊዜው መውለድን፣ ዝቅተኛ የልጅ ክብደትን እና የህፃናትን ሞት በከፍተኛ ሁኔታ ይቀንሳል።',
      'ዘመናዊ የቤተሰብ እቅድ አገልግሎቶች (ክኒኖች፣ በክንድ የሚቀበሩ፣ የሚወጉ እና ሌሎችም) አስተማማኝ ሲሆኑ በታርጫ ከተማ የጤና ተቋማት በነጻ ይሰጣሉ።',
      'ከተወለደ በኋላ ባለው የድህረ ወልድ ክትትል (PNC) ወቅት ስለሚስማማዎት የቤተሰብ እቅድ አማራጭ ከጤና ባለሙያዎ ጋር በጥልቀት ይወያዩ።'
    ],
    tips: [
      'Exclusive breastfeeding for 6 months (Lactational Amenorrhea Method) can act as a natural temporary spacer, but is only effective under strict conditions.',
      'Consult the MCH Coordinator at Tercha Health Center to select a method tailored to your health profile.'
    ],
    tipsAm: [
      'ለመጀመሪያዎቹ 6 ወራት ጡትን ብቻ ማጥባት እንደ ተፈጥሯዊ ጊዜያዊ የወሊድ መከላከያ ሊያገለግል ቢችልም የተወሰኑ ቅድመ ሁኔታዎችን ማሟላት ይኖርበታል።',
      'ለእርስዎ የሚስማማውን ምርጥ አማራጭ ለመምረጥ በታርጫ ጤና ጣቢያ የMCH አስተባባሪውን ያማክሩ።'
    ]
  }
];

