# Capacitor.js Mobile App Configuration & App Store Guide
# የሞባይል አፕሊኬሽን ማዘጋጃና አፕ ስቶር (App Store) መጫኛ መመሪያ

This guide explains how to convert this maternal care web application into a fully-packaged native Android and iOS mobile application using **Capacitor.js**, and how to upload it to the Apple App Store.

ይህ መመሪያ ይህንን የእናቶች ጤና አፕሊኬሽን **Capacitor.js** በመጠቀም ወደ አንድሮይድ (Android) እና አይኦኤስ (iOS - iPhone) የሞባይል አፕ እንዴት እንደሚቀይሩ እና ወደ አፕል ስቶር (App Store) እንዴት እንደሚጭኑ በዝርዝር ያብራራል።

---

## 🔗 Official Links / ይፋዊ ሊንኮች
*   **Capacitor.js Official Website:** [https://capacitorjs.com](https://capacitorjs.com)
*   **Capacitor Docs:** [https://capacitorjs.com/docs](https://capacitorjs.com/docs)
*   **iOS Guide:** [https://capacitorjs.com/docs/ios](https://capacitorjs.com/docs/ios)
*   **Android Guide:** [https://capacitorjs.com/docs/android](https://capacitorjs.com/docs/android)

---

## 📦 Step 1: Preparation (Local Installation)
## ደረጃ 1፦ የአካባቢ ዝግጅት (በኮምፒተርዎ ላይ መጫን)

Since iOS and Android app building requires a local machine (Xcode for iOS/Mac and Android Studio for Android), you must first export your code.
የሞባይል አፕሊኬሽኑን ለመገንባት ማክ ኮምፒተር (ለiOS Xcode) ወይም ዊንዶውስ/ሊኑክስ (ለአንድሮይድ) ስለሚያስፈልግ በመጀመሪያ ፕሮጀክቱን **በSettings -> Export ZIP** አማካኝነት ያውርዱት።

Thereafter, open your terminal (Command Prompt) inside the extracted local project folder and run the following commands:
ከዚያም የወረደውን ማህደር (ZIP File) ኮምፒተርዎ ላይ ዘርግተው በተርሚናል ወይም በኮማንድ ፕሮምፕት (CMD) ውስጥ በመግባት የሚከተሉትን ትዕዛዞች ያሂዱ፡

```bash
# 1. Install dependencies
# 1. የፕሮጀክቱን ረዳት ፋይሎች ይጫኑ
npm install

# 2. Install Capacitor Core & CLI
# 2. የካፓሲተር ሞተሮችን ይጫኑ
npm install @capacitor/core @capacitor/cli

# 3. Add mobile platforms (iOS and Android)
# 3. የአይኦኤስ እና አንድሮይድ ክፍሎችን ይጨምሩ
npm install @capacitor/ios @capacitor/android
npx cap add ios
npx cap add android
```

---

## 🛠️ Step 2: Build & Sync
## ደረጃ 2፦ አፑን ማዘጋጀት ድህረ-ማመሳሰል (Build & Sync)

Every time you change something in your React code, compile the static files and sync them to iOS/Android. You can now use the pre-configured shortcuts we added to `package.json`:
በኮድዎ ላይ ለውጥ ባደረጉ ቁጥር በመጀመሪያ ፋይሎቹን አዘጋጅተው ወደ ሞባይል ፕላትፎርሞች ያመሳስሏቸው። አሁን በ `package.json` ውስጥ ያዘጋጀናቸውን አጫጭር ትዕዛዞች በቀጥታ መጠቀም ይችላሉ፦

```bash
# 1. Automatically build the React web app and sync files to native platform directories
# 1. ዌብ አፑን ሰርቶ በቀጥታ ወደ ሞባይል አፕሊኬሽን ማህደር የሚያመሳስል
npm run cap:sync

# 2. Open the native Android Studio project
# 2. የአንድሮይድ ፕሮጀክት መቆጣጠሪያውን ለመክፈት
npm run cap:open:android

# 3. Open the native Xcode project (on a Mac)
# 3. የአይኦኤስ (iOS - iPhone) ፕሮጀክት በXcode ለመክፈት
npm run cap:open:ios
```

Alternatively, you can run the raw Capacitor CLI commands if preferred:
ወይም የተለመዱትን የካፓሲተር ቀጥተኛ ኮማንዶች መጠቀም ይችላሉ፡

```bash
# Build the React web application
npm run build

# Copy web files to android/ios directories
npx cap sync
```

---

## 📱 Step 3: Open in Xcode (For Apple App Store)
## ደረጃ 3፦ በኤክስ-ኮድ መክፈት (ለአፕል አፕ ስቶር)

To publish on the App Store, you **must use a Mac computer** with Xcode installed.
ወደ አፕል አፕ ስቶር ለመጫን የግድ ማክ ኮምፒተር (Mac) እና በላዩ ላይ የተጫነ ኤክስኮድ (Xcode) ያስፈልግዎታል።

```bash
# Open the iOS native project in Xcode
# አይኦኤስ ፕሮጀክቱን በXcode ውስጥ ይክፈቱ
npx cap open ios
```

Once Xcode opens:
Xcode ከከፈተልዎ በኋላ፡

1. **Sign in with Developer Account:** Go to *Xcode Preferences -> Accounts* and log in with your Apple Developer account ($99/year).
   * **የአፕል አካውንት ያስገቡ፡** ወደ *Xcode Preferences -> Accounts* በመግባት በአመታዊ ክፍያ የተመዘገቡበትን የአፕል ዴቨሎፐር አካውንት አስገቡ።
2. **Setup Bundle Identifier:** In the project settings, select the **Signing & Capabilities** tab. Ensure "Automatically manage signing" is checked and select your developer team.
   * **የመለያ ቁጥር (Bundle ID) ያዘጋጁ፡** በፕሮጀክቱ ዋና ገጽ *Signing & Capabilities* ውስጥ ገብተው የድርጅትዎን ወይም የእርስዎን ስም (Development Team) ይምረጡ።
3. **Configure Icons & Splash Screen:** Provide clean high-resolution launcher icons. You can generate them easily using CLI assets:
   * **የአፕ ምስል (Icons) ያዘጋጁ፡** ንጹህና ማራኪ ምስል ያሰናዱ። በቀላሉ ለማዘጋጀት የሚከተለውን ኮማንድ መጻፍ ይችላሉ፡
     ```bash
     npm install -g @capacitor/assets
     npx capacitor-assets generate
     ```

---

## 🚀 Step 4: Publish to Apple App Store
## ደረጃ 4፦ ወደ አፕ ስቶር መጫን

1. **Build the Archive:** In Xcode, change the build target destination from a simulator to **Any iOS Device (arm64)**.
   * **አፑን አሽጉ (Archive):** በXcode ላይ የላይኛውን ሰሌዳ ከሲሙሌተር ወደ **Any iOS Device (arm64)** ይቀይሩት።
2. Go to the top menu and select **Product -> Archive**.
   * ከላይ ባለው ሜኑ ላይ **Product -> Archive** የሚለውን ይጫኑ።
3. Once the build finishes, the Organizer window will open. Click **Distribute App**.
   * ግንባታው ሲያልቅ በሚመጣው መስኮት ላይ **Distribute App** የሚለውን ይምረጡ።
4. Choose **App Store Connect** and click **Upload** to send the binaries directly to Apple's deployment server.
   * **App Store Connect** የሚለውን መርጠው በመጫን አፑን በቀጥታ ወደ አፕል ሰርቨር ይላኩት።
5. **App Store Connect Website:** Go to [https://appstoreconnect.apple.com](https://appstoreconnect.apple.com).
   * **ወደ አፕ ስቶር ኮኔክት ይግቡ፡** በድረ-ገጽ [https://appstoreconnect.apple.com](https://appstoreconnect.apple.com) ላይ ይግቡ።
6. Create your new app listing, fill out the descriptions (Amharic context, privacy policy, and age rating), choose the uploaded build build, and submit it for Apple's standard review!
   * አዲስ አፕ ፈጥረው ዝርዝር መግለጫዎችን በመጻፍ፣ የስክሪን ፎቶዎችን በመጫንና የጫኑትን የኮድ ስሪት መርጠው ለአፕል ገምጋሚዎች (Review) ይላኩ። ከ1-3 ቀናት ውስጥ ይጸድቃል።
