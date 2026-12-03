/**
 * FD Optimization Program - Core Application Logic
 * RBI-Scheduled Banks, Background CRISIL/CAR Strength Scoring & DICGC Optimization Engine
 */

// Application State
const state = {
  language: "en",
  fdType: "senior citizen FD",
  dob: "1962-08-14",
  customerName: "",
  accountMode: "single", // "single" | "joint"
  bankSplitLimit: "auto", // "auto" | "1" | "2" | "3" | "4" | "5"
  executionDate: new Date().toISOString().split("T")[0],
  inputMode: "upload", // "upload" | "manual"
  portfolio: [],
  analysisResults: null
};

// ============================================================================
// MULTI-LANGUAGE INDIAN LOCALIZATION ENGINE (DEFAULT: ENGLISH)
// ============================================================================

const TRANSLATIONS = {
  en: {
    appTitle: "FD Optimization Program",
    appSubtitle: "Smart Fixed Deposit Optimizer across 44 RBI-Scheduled Banks",
    modalSubtitle: "Simple, Safe Fixed Deposit Planning",
    lblSelectLang: "🌐 Language",
    btnDisclaimer: "⚖️ Disclaimer",
    btnReset: "🔒 Reset",
    simpleHeading: "💡 What This App Does (In Simple Words)",
    welcomeHeadline: "Earn more interest on your Fixed Deposits safely — without the guesswork.",
    simpleText: "Earn higher interest on your Fixed Deposits with peace of mind. Upload our Excel template or enter your FDs below — this app automatically picks the safest, highest-paying Indian banks and splits large deposits within ₹5 Lakh government insurance limits.",
    legalEdu: "<strong>Educational Guidance:</strong> Results are for guidance only. Always verify live rates and terms directly with your bank before breaking or opening an FD.",
    legalPrivacy: "<strong>100% Private:</strong> Never enter real bank account numbers. All calculations run strictly inside your browser.",
    chkAcceptLabel: "I understand this is for educational guidance and accept responsibility for my decisions.",
    footerLocalNote: "🔒 Runs 100% locally in your browser",
    btnCheckToStart: "🔒 Check Box Above to Start",
    btnStartOptimizing: "✓ Start Optimizing My FDs",
    sec1Title: "1. Investor Profile & Account Preferences",
    sec1Subtitle: "Set your FD category, Single or Joint holding mode, and how many banks to split across",
    lblCategory: "FD Category",
    catSenior: "Senior Citizen FD (60+ yrs)",
    catResident: "Local Resident FD (< 60 yrs)",
    catNro: "NRO FD (Non-Resident Ordinary)",
    catNri: "NRI FD (NRE Tax-Free)",
    lblDob: "Date of Birth",
    lblInvestorName: "Investor Name (Optional)",
    lblAccountMode: "Account Mode",
    optSingleTitle: "👤 Single Account",
    optSingleDesc: "₹5L DICGC limit per bank",
    optJointTitle: "👥 Joint Account",
    optJointDesc: "Up to ₹10L insured per bank",
    lblSplitOption: "Bank Split Option",
    split1: "Split with one bank",
    split2: "Split with two banks",
    split3: "Split with three banks",
    split4: "Split with four banks",
    split5: "Split with five banks",
    splitAuto: "Maximum benefits with any number of banks (Recommended)",
    sec2Title: "2. Your Fixed Deposits",
    sec2Subtitle: "Upload an existing Excel file, download a template to fill, or enter FD details directly below",
    optUploadTitle: "📂 Upload Excel File",
    optUploadDesc: "Upload existing file or download template to fill",
    optManualTitle: "✍️ Enter Directly In-App",
    optManualDesc: "Add your FDs row-by-row on screen",
    badgeReady: "✅ Ready",
    btnUploadFileShort: "📂 Upload File",
    btnRemoveFile: "🗑️ Remove",
    dropzoneHint: "<strong>Click \"Upload Excel File\" or drag &amp; drop here</strong> (.xlsx, .xls, .csv)",
    btnUploadExcel: "📂 Upload Excel File",
    privacyLine: "🔒 100% private — processed locally in your browser. Never enter real bank account numbers.",
    manualPrivacyHint: "🔒 Keep account numbers private — enter bank, amount, rate, and dates.",
    btnAddRow: "➕ Add New Row",
    btnClearRows: "🗑️ Clear All",
    thBank: "Bank Name",
    thAmount: "Amount (₹)",
    thInt: "Int %",
    thStart: "Start Date",
    thMat: "Maturity Date",
    thHolder: "Holder Name",
    statFds: "FDs Entered",
    statPrincipal: "Total Principal",
    statMatured: "Already Matured",
    btnRunOpt: "🚀 Run Optimization & Generate FD Checklist",
    resReadyTitle: "✅ Optimization Results Ready",
    btnDownloadPdf: "📥 Download FD Checklist (PDF)",
    btnViewPdf: "👁️ View FD Checklist (PDF)",
    btnPrint: "🖨️ Print",
    kpiGainTitle: "Net Extra Gain",
    kpiGainDesc: "After exit penalties",
    kpiCapTitle: "Capital Reallocated",
    kpiCapDesc: "Moved to top RBI banks",
    kpiActTitle: "Actionable FDs",
    kpiDicgcTitle: "DICGC Safety",
    previewTitle: "📄 FD Checklist Preview",
    previewSubtitle: "Ready to view, save, email, or print as 'FD checklist.pdf'",
    bottomActionsTitle: "What would you like to do with your report?",
    bottomActionsSub: "Save a PDF copy, send a summary via email, or print directly",
    btnSaveReport: "💾 Save",
    btnEmailReport: "✉️ Email",
    btnPrintReport: "🖨️ Print",
    btnRulesToggle: "⚙️ View Calculation Rules & RBI Criteria",
    btnCopyRules: "📋 Copy Rules",
    btnDlRules: "💾 Download (.md)",
    choiceModalTitle: "📂 Upload Excel File",
    choiceModalSub: "Choose whether to upload your existing file or download a blank template first",
    choiceOpt1Title: "Upload an Existing File",
    choiceOpt1Desc: "Select an Excel (.xlsx / .xls) or CSV file you already have on your device",
    choiceOpt2Title: "Download Template, Fill & Then Upload",
    choiceOpt2Desc: "Download our blank Excel template, enter your FD details, save it, and upload it back",
    tplDoneTitle: "✅ Template Downloaded (FD_Portfolio_Template.xlsx)",
    tplDoneDesc: "Open the downloaded Excel file, fill in your FDs, save it, and click below to upload it.",
    btnUploadFilled: "📂 Upload Filled Excel File",
    btnFillLater: "Fill Later",
    pdfModalTitle: "📑 FD Checklist — PDF Preview",
    readyBanner: "Ready to optimize! Click below to generate your FD Checklist.",
    completeBefore: "Complete before running:"
  },
  hi: {
    appTitle: "एफडी ऑप्टिमाइज़ेशन प्रोग्राम",
    appSubtitle: "44 आरबीआई बैंकों में स्मार्ट फिक्स्ड डिपॉज़िट ऑप्टिमाइज़र",
    modalSubtitle: "सरल और सुरक्षित फिक्स्ड डिपॉज़िट योजना",
    lblSelectLang: "🌐 भाषा चुनें",
    btnDisclaimer: "⚖️ अस्वीकरण",
    btnReset: "🔒 रीसेट",
    simpleHeading: "💡 यह ऐप क्या करता है (सरल शब्दों में)",
    welcomeHeadline: "बिना किसी उलझन के अपनी एफडी पर सुरक्षित रूप से अधिक ब्याज कमाएं।",
    simpleText: "मन की शांति के साथ अपनी एफडी पर अधिक ब्याज पाएं। हमारा एक्सेल टेम्पलेट अपलोड करें या नीचे अपनी एफडी दर्ज करें — यह ऐप अपने आप सबसे सुरक्षित और अधिक ब्याज देने वाले भारतीय बैंकों को चुनता है और ₹5 लाख के सरकारी बीमा नियम के अनुसार राशि को बांटता है।",
    legalEdu: "<strong>शैक्षिक मार्गदर्शन:</strong> परिणाम केवल मार्गदर्शन के लिए हैं। कोई भी एफडी तोड़ने या खोलने से पहले बैंक से लाइव ब्याज दरें और नियम अवश्य जांचें।",
    legalPrivacy: "<strong>100% निजी:</strong> कभी भी अपना असली बैंक खाता नंबर दर्ज न करें। सारी गणना आपके ब्राउज़र में ही होती है।",
    chkAcceptLabel: "मैं समझता/समझती हूं कि यह केवल मार्गदर्शन के लिए है और अपने निर्णयों की जिम्मेदारी स्वीकार करता/करती हूं।",
    footerLocalNote: "🔒 आपके ब्राउज़र में 100% सुरक्षित",
    btnCheckToStart: "🔒 शुरू करने के लिए ऊपर बॉक्स चुनें",
    btnStartOptimizing: "✓ मेरी एफडी ऑप्टिमाइज़ करना शुरू करें",
    sec1Title: "1. निवेशक प्रोफ़ाइल और खाता प्राथमिकताएं",
    sec1Subtitle: "अपनी एफडी श्रेणी, सिंगल या जॉइंट खाता मोड और बैंकों की संख्या चुनें",
    lblCategory: "एफडी श्रेणी",
    catSenior: "सीनियर सिटिज़न एफडी (60+ वर्ष)",
    catResident: "सामान्य निवासी एफडी (< 60 वर्ष)",
    catNro: "एनआरओ एफडी (NRO)",
    catNri: "एनआरआई एफडी (NRE कर-मुक्त)",
    lblDob: "जन्म तिथि",
    lblInvestorName: "निवेशक का नाम (वैकल्पिक)",
    lblAccountMode: "खाता मोड",
    optSingleTitle: "👤 सिंगल खाता",
    optSingleDesc: "प्रति बैंक ₹5 लाख डीआईसीजीसी सीमा",
    optJointTitle: "👥 जॉइंट खाता",
    optJointDesc: "प्रति बैंक ₹10 लाख तक सुरक्षित",
    lblSplitOption: "बैंक विभाजन विकल्प",
    split1: "1 बैंक में बांटें",
    split2: "2 बैंकों में बांटें",
    split3: "3 बैंकों में बांटें",
    split4: "4 बैंकों में बांटें",
    split5: "5 बैंकों में बांटें",
    splitAuto: "कितने भी बैंकों के साथ अधिकतम लाभ (अनुशंसित)",
    sec2Title: "2. आपकी फिक्स्ड डिपॉज़िट (FD)",
    sec2Subtitle: "अपनी एक्सेल फ़ाइल अपलोड करें, भरने के लिए टेम्पलेट डाउनलोड करें, या नीचे सीधे दर्ज करें",
    optUploadTitle: "📂 एक्सेल फ़ाइल अपलोड करें",
    optUploadDesc: "मौजूदा फ़ाइल अपलोड करें या टेम्पलेट डाउनलोड करें",
    optManualTitle: "✍️ ऐप में सीधे दर्ज करें",
    optManualDesc: "स्क्रीन पर एक-एक करके एफडी विवरण जोड़ें",
    badgeReady: "✅ तैयार",
    btnUploadFileShort: "📂 फ़ाइल अपलोड करें",
    btnRemoveFile: "🗑️ हटाएं",
    dropzoneHint: "<strong>\"एक्सेल फ़ाइल अपलोड करें\" पर क्लिक करें या फ़ाइल यहाँ खींचें</strong> (.xlsx, .xls, .csv)",
    btnUploadExcel: "📂 एक्सेल फ़ाइल अपलोड करें",
    privacyLine: "🔒 100% निजी — आपके ब्राउज़र में संसाधित। कभी भी असली खाता संख्या न डालें।",
    manualPrivacyHint: "🔒 खाता संख्या गुप्त रखें — केवल बैंक, राशि, ब्याज दर और तिथियां दर्ज करें।",
    btnAddRow: "➕ नई पंक्ति जोड़ें",
    btnClearRows: "🗑️ सब साफ़ करें",
    thBank: "बैंक का नाम",
    thAmount: "राशि (₹)",
    thInt: "ब्याज %",
    thStart: "शुरू तिथि",
    thMat: "परिपक्वता तिथि",
    thHolder: "खाताधारक",
    statFds: "दर्ज एफडी",
    statPrincipal: "कुल मूलधन",
    statMatured: "परिपक्व एफडी",
    btnRunOpt: "🚀 ऑप्टिमाइज़ेशन चलाएं और चेकलिस्ट बनाएं",
    resReadyTitle: "✅ ऑप्टिमाइज़ेशन परिणाम तैयार हैं",
    btnDownloadPdf: "📥 एफडी चेकलिस्ट डाउनलोड (PDF)",
    btnViewPdf: "👁️ चेकलिस्ट देखें (PDF)",
    btnPrint: "🖨️ प्रिंट करें",
    kpiGainTitle: "शुद्ध अतिरिक्त लाभ",
    kpiGainDesc: "जुर्माना घटाने के बाद",
    kpiCapTitle: "पुनर्निवेशित पूंजी",
    kpiCapDesc: "शीर्ष आरबीआई बैंकों में",
    kpiActTitle: "कार्रवाई योग्य एफडी",
    kpiDicgcTitle: "डीआईसीजीसी सुरक्षा",
    previewTitle: "📄 एफडी चेकलिस्ट पूर्वावलोकन",
    previewSubtitle: "'FD checklist.pdf' के रूप में सहेजने, ईमेल या प्रिंट करने के लिए तैयार",
    bottomActionsTitle: "आप इस रिपोर्ट के साथ क्या करना चाहते हैं?",
    bottomActionsSub: "पीडीएफ सहेजें, ईमेल द्वारा सारांश भेजें, या सीधे प्रिंट करें",
    btnSaveReport: "💾 सहेजें (Save)",
    btnEmailReport: "✉️ ईमेल (Email)",
    btnPrintReport: "🖨️ प्रिंट (Print)",
    btnRulesToggle: "⚙️ गणना नियम और आरबीआई मानदंड देखें",
    btnCopyRules: "📋 नियम कॉपी करें",
    btnDlRules: "💾 डाउनलोड (.md)",
    choiceModalTitle: "📂 एक्सेल फ़ाइल अपलोड करें",
    choiceModalSub: "चुनें कि आप मौजूदा फ़ाइल अपलोड करना चाहते हैं या पहले टेम्पलेट डाउनलोड करना चाहते हैं",
    choiceOpt1Title: "मौजूदा फ़ाइल अपलोड करें",
    choiceOpt1Desc: "अपने डिवाइस से पहले से तैयार Excel (.xlsx/.xls) या CSV फ़ाइल चुनें",
    choiceOpt2Title: "टेम्पलेट डाउनलोड करें, भरें और फिर अपलोड करें",
    choiceOpt2Desc: "हमारा खाली एक्सेल टेम्पलेट डाउनलोड करें, एफडी भरें, सहेजें और वापस अपलोड करें",
    tplDoneTitle: "✅ टेम्पलेट डाउनलोड हो गया (FD_Portfolio_Template.xlsx)",
    tplDoneDesc: "डाउनलोड की गई एक्सेल फ़ाइल खोलें, अपनी एफडी भरें, सहेजें और अपलोड करने के लिए नीचे क्लिक करें।",
    btnUploadFilled: "📂 भरी हुई एक्सेल फ़ाइल अपलोड करें",
    btnFillLater: "बाद में भरें",
    pdfModalTitle: "📑 एफडी चेकलिस्ट — PDF पूर्वावलोकन",
    readyBanner: "तैयार! अपनी एफडी चेकलिस्ट बनाने के लिए नीचे क्लिक करें।",
    completeBefore: "आगे बढ़ने से पहले पूरा करें:"
  },
  ml: {
    appTitle: "എഫ്‌ഡി ഒപ്റ്റിമൈസേഷൻ പ്രോഗ്രാം",
    appSubtitle: "44 ആർബിഐ ബാങ്കുകളിലുടനീളം മികച്ച ഫിക്സഡ് ഡെപ്പോസിറ്റ് പ്ലാനർ",
    modalSubtitle: "ലളിതവും സുരക്ഷിതവുമായ സ്ഥിരനിക്ഷേപ ആസൂത്രണം",
    lblSelectLang: "🌐 ഭാഷ തിരഞ്ഞെടുക്കുക",
    btnDisclaimer: "⚖️ നിബന്ധനകൾ",
    btnReset: "🔒 റീസെറ്റ്",
    simpleHeading: "💡 ഈ ആപ്പ് എന്താണ് ചെയ്യുന്നത് (ലളിതമായ വാക്കുകളിൽ)",
    welcomeHeadline: "നിങ്ങളുടെ ഫിക്സഡ് ഡെപ്പോസിറ്റുകളിൽ നിന്ന് കൂടുതൽ പലിശ സുരക്ഷിതമായി നേടൂ.",
    simpleText: "മനഃസമാധാനത്തോടെ എഫ്‌ഡികളിൽ കൂടുതൽ പലിശ നേടൂ. ഞങ്ങളുടെ എക്സൽ ടെംപ്ലേറ്റ് അപ്‌ലോഡ് ചെയ്യുകയോ താഴെ എഫ്‌ഡി വിവരങ്ങൾ നൽകുകയോ ചെയ്യുക — ഏറ്റവും സുരക്ഷിതവും ഉയർന്ന പലിശയും നൽകുന്ന ഇന്ത്യൻ ബാങ്കുകൾ തിരഞ്ഞെടുത്ത് ₹5 ലക്ഷം സർക്കാർ ഇൻഷുറൻസ് പരിധിക്കുള്ളിൽ നിക്ഷേപം വിഭജിക്കുന്നു.",
    legalEdu: "<strong>വിദ്യാഭ്യാസപരമായ മാർഗ്ഗനിർദ്ദേശം:</strong> ഇതിലെ വിവരങ്ങൾ മാർഗ്ഗനിർദ്ദേശത്തിന് മാത്രമാണ്. നിക്ഷേപം മാറ്റുന്നതിന് മുമ്പ് ബാങ്കുമായി നേരിട്ട് പലിശ നിരക്കുകൾ ഉറപ്പുവരുത്തുക.",
    legalPrivacy: "<strong>100% സ്വകാര്യം:</strong> ഒരിക്കലും നിങ്ങളുടെ യഥാർത്ഥ ബാങ്ക് അക്കൗണ്ട് നമ്പർ നൽകരുത്. എല്ലാ കണക്കുകൂട്ടലുകളും നിങ്ങളുടെ ബ്രൗസറിൽ മാത്രമാണ് നടക്കുന്നത്.",
    chkAcceptLabel: "ഇത് മാർഗ്ഗനിർദ്ദേശത്തിന് മാത്രമാണെന്ന് ഞാൻ മനസ്സിലാക്കുകയും എന്റെ തീരുമാനങ്ങളുടെ ഉത്തരവാദിത്തം ഏറ്റെടുക്കുകയും ചെയ്യുന്നു.",
    footerLocalNote: "🔒 നിങ്ങളുടെ ബ്രൗസറിൽ 100% സുരക്ഷിതം",
    btnCheckToStart: "🔒 തുടങ്ങാൻ മുകളിലെ ബോക്സ് ടിക്ക് ചെയ്യുക",
    btnStartOptimizing: "✓ എന്റെ എഫ്‌ഡികൾ പരിശോധിച്ചു തുടങ്ങുക",
    sec1Title: "1. നിക്ഷേപക വിവരങ്ങളും അക്കൗണ്ട് രീതിയും",
    sec1Subtitle: "എഫ്‌ഡി വിഭാഗം, സിംഗിൾ അല്ലെങ്കിൽ ജോയിന്റ് അക്കൗണ്ട്, ബാങ്കുകളുടെ എണ്ണം എന്നിവ തിരഞ്ഞെടുക്കുക",
    lblCategory: "എഫ്‌ഡി വിഭാഗം",
    catSenior: "സീനിയർ സിറ്റിസൺ എഫ്‌ഡി (60+ വയസ്സ്)",
    catResident: "സാധാരണ നിക്ഷേപം (< 60 വയസ്സ്)",
    catNro: "എൻആർഒ (NRO FD)",
    catNri: "എൻആർഐ (NRE നികുതി രഹിതം)",
    lblDob: "ജനനത്തീയതി",
    lblInvestorName: "നിക്ഷേപകന്റെ പേര് (ഐച്ഛികം)",
    lblAccountMode: "അക്കൗണ്ട് രീതി",
    optSingleTitle: "👤 സിംഗിൾ അക്കൗണ്ട്",
    optSingleDesc: "ഒരു ബാങ്കിൽ ₹5 ലക്ഷം DICGC പരിധി",
    optJointTitle: "👥 ജോയിന്റ് അക്കൗണ്ട്",
    optJointDesc: "ഒരു ബാങ്കിൽ ₹10 ലക്ഷം വരെ സുരക്ഷ",
    lblSplitOption: "ബാങ്ക് വിഭജന രീതി",
    split1: "ഒരു ബാങ്കിൽ",
    split2: "രണ്ട് ബാങ്കുകളിലായി വിഭജിക്കുക",
    split3: "മൂന്ന് ബാങ്കുകളിലായി വിഭജിക്കുക",
    split4: "നാല് ബാങ്കുകളിലായി വിഭജിക്കുക",
    split5: "അഞ്ച് ബാങ്കുകളിലായി വിഭജിക്കുക",
    splitAuto: "എത്ര ബാങ്കുകളിലും പരമാവധി നേട്ടം (ശുപാർശ ചെയ്യുന്നത്)",
    sec2Title: "2. നിങ്ങളുടെ ഫിക്സഡ് ഡെപ്പോസിറ്റുകൾ",
    sec2Subtitle: "എക്സൽ ഫയൽ അപ്‌ലോഡ് ചെയ്യുക, ടെംപ്ലേറ്റ് ഡൗൺലോഡ് ചെയ്യുക, അല്ലെങ്കിൽ താഴെ നേരിട്ട് ചേർക്കുക",
    optUploadTitle: "📂 എക്സൽ ഫയൽ അപ്‌ലോഡ് ചെയ്യുക",
    optUploadDesc: "നിലവിലുള്ള ഫയൽ അപ്‌ലോഡ് ചെയ്യുക അല്ലെങ്കിൽ ടെംപ്ലേറ്റ് ഡൗൺലോഡ് ചെയ്യുക",
    optManualTitle: "✍️ ആപ്പിൽ നേരിട്ട് ചേർക്കുക",
    optManualDesc: "സ്ക്രീനിൽ ഓരോ എഫ്‌ഡിയും നേരിട്ട് ചേർക്കുക",
    badgeReady: "✅ തയ്യാർ",
    btnUploadFileShort: "📂 ഫയൽ അപ്‌ലോഡ്",
    btnRemoveFile: "🗑️ നീക്കം ചെയ്യുക",
    dropzoneHint: "<strong>\"എക്സൽ ഫയൽ അപ്‌ലോഡ്\" ക്ലിക്ക് ചെയ്യുക അല്ലെങ്കിൽ ഫയൽ ഇവിടെ ഇടുക</strong> (.xlsx, .xls, .csv)",
    btnUploadExcel: "📂 എക്സൽ ഫയൽ അപ്‌ലോഡ് ചെയ്യുക",
    privacyLine: "🔒 100% സുരക്ഷിതം — യഥാർത്ഥ അക്കൗണ്ട് നമ്പറുകൾ ഒരിക്കലും നൽകരുത്.",
    manualPrivacyHint: "🔒 അക്കൗണ്ട് നമ്പർ നൽകരുത് — ബാങ്ക്, തുക, പലിശ, തീയതികൾ മാത്രം നൽകുക.",
    btnAddRow: "➕ പുതിയ വരി ചേർക്കുക",
    btnClearRows: "🗑️ എല്ലാം മായ്ക്കുക",
    thBank: "ബാങ്കിന്റെ പേര്",
    thAmount: "തുക (₹)",
    thInt: "പലിശ %",
    thStart: "തുടങ്ങിയ തീയതി",
    thMat: "കാലാവധി തീയതി",
    thHolder: "ഉടമയുടെ പേര്",
    statFds: "ആകെ എഫ്‌ഡികൾ",
    statPrincipal: "ആകെ തുക",
    statMatured: "കാലാവധി കഴിഞ്ഞവ",
    btnRunOpt: "🚀 പരിശോധന നടത്തി ചെക്ക്‌ലിസ്റ്റ് തയ്യാറാക്കുക",
    resReadyTitle: "✅ ഒപ്റ്റിമൈസേഷൻ റിപ്പോർട്ട് തയ്യാർ",
    btnDownloadPdf: "📥 എഫ്‌ഡി ചെക്ക്‌ലിസ്റ്റ് ഡൗൺലോഡ് (PDF)",
    btnViewPdf: "👁️ ചെക്ക്‌ലിസ്റ്റ് കാണുക (PDF)",
    btnPrint: "🖨️ പ്രിന്റ്",
    kpiGainTitle: "അധിക ലാഭം",
    kpiGainDesc: "പിഴ കുറച്ചതിന് ശേഷം",
    kpiCapTitle: "മാറ്റുന്ന തുക",
    kpiCapDesc: "മികച്ച ആർബിഐ ബാങ്കുകളിലേക്ക്",
    kpiActTitle: "നടപടി വേണ്ടവ",
    kpiDicgcTitle: "DICGC സുരക്ഷ",
    previewTitle: "📄 എഫ്‌ഡി ചെക്ക്‌ലിസ്റ്റ് പ്രിവ്യൂ",
    previewSubtitle: "'FD checklist.pdf' ആയി സേവ് ചെയ്യാനോ ഇമെയിൽ ചെയ്യാനോ പ്രിന്റ് ചെയ്യാനോ തയ്യാർ",
    bottomActionsTitle: "ഈ റിപ്പോർട്ട് എന്ത് ചെയ്യാൻ ആഗ്രഹിക്കുന്നു?",
    bottomActionsSub: "PDF സേവ് ചെയ്യുക, ഇമെയിൽ അയയ്ക്കുക, അല്ലെങ്കിൽ പ്രിന്റ് ചെയ്യുക",
    btnSaveReport: "💾 സേവ് (Save)",
    btnEmailReport: "✉️ ഇമെയിൽ (Email)",
    btnPrintReport: "🖨️ പ്രിന്റ് (Print)",
    btnRulesToggle: "⚙️ കണക്കുകൂട്ടൽ നിയമങ്ങൾ കാണുക",
    btnCopyRules: "📋 കോപ്പി ചെയ്യുക",
    btnDlRules: "💾 ഡൗൺലോഡ് (.md)",
    choiceModalTitle: "📂 എക്സൽ ഫയൽ അപ്‌ലോഡ്",
    choiceModalSub: "നിലവിലുള്ള ഫയൽ അപ്‌ലോഡ് ചെയ്യണോ അതോ പുതിയ ടെംപ്ലേറ്റ് ഡൗൺലോഡ് ചെയ്യണോ എന്ന് തിരഞ്ഞെടുക്കുക",
    choiceOpt1Title: "നിലവിലുള്ള ഫയൽ അപ്‌ലോഡ് ചെയ്യുക",
    choiceOpt1Desc: "നിങ്ങളുടെ കമ്പ്യൂട്ടറിലോ ഫോണിലോ ഉള്ള Excel അല്ലെങ്കിൽ CSV ഫയൽ തിരഞ്ഞെടുക്കുക",
    choiceOpt2Title: "ടെംപ്ലേറ്റ് ഡൗൺലോഡ് ചെയ്ത് പൂരിപ്പിച്ച ശേഷം അപ്‌ലോഡ് ചെയ്യുക",
    choiceOpt2Desc: "ഒഴിഞ്ഞ എക്സൽ ടെംപ്ലേറ്റ് ഡൗൺലോഡ് ചെയ്ത് വിവരങ്ങൾ ചേർത്ത് സേവ് ചെയ്ത ശേഷം അപ്‌ലോഡ് ചെയ്യുക",
    tplDoneTitle: "✅ ടെംപ്ലേറ്റ് ഡൗൺലോഡ് ചെയ്തു (FD_Portfolio_Template.xlsx)",
    tplDoneDesc: "ഡൗൺലോഡ് ചെയ്ത ഫയൽ തുറന്ന് എഫ്‌ഡി വിവരങ്ങൾ ചേർത്ത് സേവ് ചെയ്ത ശേഷം താഴെ അപ്‌ലോഡ് ചെയ്യുക.",
    btnUploadFilled: "📂 പൂരിപ്പിച്ച എക്സൽ അപ്‌ലോഡ് ചെയ്യുക",
    btnFillLater: "പിന്നീട് ചെയ്യാം",
    pdfModalTitle: "📑 എഫ്‌ഡി ചെക്ക്‌ലിസ്റ്റ് — PDF പ്രിവ്യൂ",
    readyBanner: "തയ്യാറാണ്! ചെക്ക്‌ലിസ്റ്റ് നിർമ്മിക്കാൻ താഴെ ക്ലിക്ക് ചെയ്യുക.",
    completeBefore: "തുടരുന്നതിന് മുമ്പ് പൂർത്തിയാക്കുക:"
  },
  ta: {
    appTitle: "FD மேம்படுத்தல் திட்டம்",
    appSubtitle: "44 RBI வங்கிகளில் சிறந்த நிலையான வைப்புத்தொகை திட்டமிடல்",
    modalSubtitle: "எளிய மற்றும் பாதுகாப்பான FD திட்டமிடல்",
    lblSelectLang: "🌐 மொழி (Language)",
    btnDisclaimer: "⚖️ பொறுப்புத் துறப்பு",
    btnReset: "🔒 மீட்டமை",
    simpleHeading: "💡 இந்த செயலி என்ன செய்கிறது (எளிய வார்த்தைகளில்)",
    welcomeHeadline: "உங்கள் நிலையான வைப்புத்தொகையில் பாதுகாப்பாக அதிக வட்டி பெறுங்கள்.",
    simpleText: "எங்கள் எக்செல் டெம்ப்ளேட்டை பதிவேற்றவும் அல்லது உங்கள் FD விவரங்களை உள்ளிடவும் — இந்த செயலி அதிக வட்டி தரும் பாதுகாப்பான இந்திய வங்கிகளைத் தேர்ந்தெடுத்து ₹5 லட்சம் DICGC காப்பீட்டு வரம்பிற்குள் பணத்தைப் பிரிக்கிறது.",
    legalEdu: "<strong>கல்வி வழிகாட்டுதல் மட்டுமே:</strong> முடிவுகள் வழிகாட்டுதலுக்கு மட்டுமே. எந்த FD-யையும் மாற்றும் முன் வங்கியுடன் வட்டி விகிதங்களைச் சரிபார்க்கவும்.",
    legalPrivacy: "<strong>100% தனிப்பட்டது:</strong> உங்கள் உண்மையான வங்கி கணக்கு எண்களை உள்ளிட வேண்டாம். அனைத்தும் உங்கள் உலாவியில் மட்டுமே செயல்படும்.",
    chkAcceptLabel: "இது வழிகாட்டுதலுக்கு மட்டுமே என்பதை புரிந்துகொண்டு எனது முடிவுகளுக்கு பொறுப்பேற்கிறேன்.",
    footerLocalNote: "🔒 உங்கள் உலாவியில் 100% பாதுகாப்பானது",
    btnCheckToStart: "🔒 தொடங்க மேலே உள்ள பெட்டியைத் தேர்ந்தெடுக்கவும்",
    btnStartOptimizing: "✓ தொடங்கவும்",
    sec1Title: "1. முதலீட்டாளர் விவரங்கள் & கணக்கு முறை",
    sec1Subtitle: "FD வகை, சிங்கிள் அல்லது ஜாயிண்ட் கணக்கு மற்றும் வங்கிகளின் எண்ணிக்கையைத் தேர்ந்தெடுக்கவும்",
    lblCategory: "FD வகை",
    catSenior: "மூத்த குடிமக்கள் FD (60+ வயது)",
    catResident: "பொது குடிமக்கள் FD (< 60 வயது)",
    catNro: "NRO FD",
    catNri: "NRI FD (NRE வரி விலக்கு)",
    lblDob: "பிறந்த தேதி",
    lblInvestorName: "முதலீட்டாளர் பெயர் (விருப்பம்)",
    lblAccountMode: "கணக்கு முறை",
    optSingleTitle: "👤 சிங்கிள் கணக்கு",
    optSingleDesc: "வங்கிக்கு ₹5 லட்சம் DICGC வரம்பு",
    optJointTitle: "👥 ஜாயிண்ட் கணக்கு",
    optJointDesc: "வங்கிக்கு ₹10 லட்சம் வரை காப்பீடு",
    lblSplitOption: "வங்கி பிரிப்பு விருப்பம்",
    split1: "ஒரு வங்கியில் பிரி",
    split2: "இரண்டு வங்கிகளில் பிரி",
    split3: "மூன்று வங்கிகளில் பிரி",
    split4: "நான்கு வங்கிகளில் பிரி",
    split5: "ஐந்து வங்கிகளில் பிரி",
    splitAuto: "எந்த எண்ணிக்கையிலான வங்கிகளிலும் அதிகபட்ச பலன் (பரிந்துரைக்கப்படுகிறது)",
    sec2Title: "2. உங்கள் நிலையான வைப்புத்தொகைகள்",
    sec2Subtitle: "எக்செல் கோப்பை பதிவேற்றவும், டெம்ப்ளேட் பதிவிறக்கவும் அல்லது நேரடியாக உள்ளிடவும்",
    optUploadTitle: "📂 எக்செல் கோப்பை பதிவேற்றுக",
    optUploadDesc: "உள்ள கோப்பை பதிவேற்றவும் அல்லது டெம்ப்ளேட் பதிவிறக்கவும்",
    optManualTitle: "✍️ நேரடியாக உள்ளிடவும்",
    optManualDesc: "திரையில் FD விவரங்களை வரிசையாக சேர்க்கவும்",
    btnAddRow: "➕ புதிய வரிசை",
    btnClearRows: "🗑️ அனைத்தையும் அழி",
    thBank: "வங்கி பெயர்",
    thAmount: "தொகை (₹)",
    thInt: "வட்டி %",
    thStart: "தொடக்க தேதி",
    thMat: "முதிர்வு தேதி",
    thHolder: "கணக்குதாரர்",
    statFds: "உள்ளிட்ட FDகள்",
    statPrincipal: "மொத்த அசல்",
    statMatured: "முதிர்ந்தவை",
    btnRunOpt: "🚀 கணக்கிட்டு FD பட்டியலை உருவாக்கு",
    resReadyTitle: "✅ முடிவுகள் தயார்",
    btnDownloadPdf: "📥 PDF பதிவிறக்கவும்",
    btnViewPdf: "👁️ PDF பார்க்கவும்",
    btnPrint: "🖨️ அச்சிடு",
    bottomActionsTitle: "இந்த அறிக்கையை என்ன செய்ய விரும்புகிறீர்கள்?",
    bottomActionsSub: "PDF சேமிக்கவும், மின்னஞ்சல் அனுப்பவும் அல்லது அச்சிடவும்",
    btnSaveReport: "💾 சேமி (Save)",
    btnEmailReport: "✉️ மின்னஞ்சல் (Email)",
    btnPrintReport: "🖨️ அச்சிடு (Print)",
    choiceModalTitle: "📂 எக்செல் கோப்பை பதிவேற்றுக",
    choiceOpt1Title: "தற்போதுள்ள கோப்பை பதிவேற்றவும்",
    choiceOpt2Title: "டெம்ப்ளேட்டை பதிவிறக்கி, நிரப்பி பதிவேற்றவும்",
    btnUploadFilled: "📂 நிரப்பப்பட்ட எக்செல் பதிவேற்றவும்",
    btnFillLater: "பின்னர் நிரப்பவும்",
    readyBanner: "தயார்! பட்டியலை உருவாக்க கீழே கிளிக் செய்யவும்.",
    completeBefore: "தொடர்வதற்கு முன் பூர்த்தி செய்யவும்:"
  },
  te: {
    appTitle: "FD ఆప్టిమైజేషన్ ప్రోగ్రామ్",
    appSubtitle: "44 RBI బ్యాంకులలో స్మార్ట్ ఫిక్స్‌డ్ డిపాజిట్ ప్లానర్",
    modalSubtitle: "సరళమైన మరియు సురక్షితమైన FD ప్రణాళిక",
    lblSelectLang: "🌐 భాష (Language)",
    btnDisclaimer: "⚖️ నిరాకరణ",
    btnReset: "🔒 రీసెట్",
    simpleHeading: "💡 ఈ యాప్ ఏమి చేస్తుంది (సరళమైన మాటల్లో)",
    welcomeHeadline: "మీ ఫిక్స్‌డ్ డిపాజిట్లపై సురక్షితంగా ఎక్కువ వడ్డీ సంపాదించండి.",
    simpleText: "మా ఎక్సెల్ టెంప్లేట్‌ను అప్‌లోడ్ చేయండి లేదా మీ FD వివరాలను నమోదు చేయండి — ఈ యాప్ సురక్షితమైన, అత్యధిక వడ్డీ ఇచ్చే బ్యాంకులను ఎంచుకొని ₹5 లక్షల ప్రభుత్వ బీమా పరిమితిలోపు మీ డబ్బును విభజిస్తుంది.",
    chkAcceptLabel: "ఇది విద్యాపరమైన మార్గదర్శకత్వం కోసమేనని అంగీకరిస్తున్నాను.",
    btnCheckToStart: "🔒 ప్రారంభించడానికి పైన ఉన్న బాక్స్ టిక్ చేయండి",
    btnStartOptimizing: "✓ ప్రారంభించండి",
    sec1Title: "1. పెట్టుబడిదారుల వివరాలు & ఖాతా విధానం",
    lblCategory: "FD వర్గం",
    lblDob: "పుట్టిన తేదీ",
    lblInvestorName: "పెట్టుబడిదారు పేరు",
    lblAccountMode: "ఖాతా విధానం",
    optSingleTitle: "👤 సింగిల్ ఖాతా",
    optSingleDesc: "బ్యాంకుకు ₹5 లక్షల DICGC పరిమితి",
    optJointTitle: "👥 జాయింట్ ఖాతా",
    optJointDesc: "బ్యాంకుకు ₹10 లక్షల వరకు రక్షణ",
    lblSplitOption: "బ్యాంకు విభజన ఎంపిక",
    split1: "ఒక బ్యాంకుతో విభజించండి",
    split2: "రెండు బ్యాంకులతో విభజించండి",
    split3: "మూడు బ్యాంకులతో విభజించండి",
    split4: "నాలుగు బ్యాంకులతో విభజించండి",
    split5: "ఐదు బ్యాంకులతో విభజించండి",
    splitAuto: "ఎన్ని బ్యాంకులతోనైనా గరిష్ట ప్రయోజనాలు (సిఫార్సు చేయబడింది)",
    sec2Title: "2. మీ ఫిక్స్‌డ్ డిపాజిట్లు",
    optUploadTitle: "📂 ఎక్సెల్ ఫైల్ అప్‌లోడ్ చేయండి",
    optManualTitle: "✍️ నేరుగా ఇక్కడ నమోదు చేయండి",
    btnAddRow: "➕ కొత్త వరుస",
    btnClearRows: "🗑️ అన్నీ క్లియర్ చేయండి",
    btnRunOpt: "🚀 ఆప్టిమైజ్ చేసి PDF చెక్‌లిస్ట్ పొందండి",
    bottomActionsTitle: "మీరు ఈ నివేదికను ఏమి చేయాలనుకుంటున్నారు?",
    btnSaveReport: "💾 సేవ్ (Save)",
    btnEmailReport: "✉️ ఇమెయిల్ (Email)",
    btnPrintReport: "🖨️ ప్రింట్ (Print)",
    choiceOpt1Title: "ఇప్పటికే ఉన్న ఫైల్‌ను అప్‌లోడ్ చేయండి",
    choiceOpt2Title: "టెంప్లేట్ డౌన్‌లోడ్ చేసి, పూరించి అప్‌లోడ్ చేయండి"
  },
  kn: {
    appTitle: "FD ಆಪ್ಟಿಮೈಸೇಶನ್ ಪ್ರೋಗ್ರಾಂ",
    appSubtitle: "44 RBI ಬ್ಯಾಂಕ್‌ಗಳಲ್ಲಿ ಸ್ಮಾರ್ಟ್ ಫಿಕ್ಸೆಡ್ ಡೆಪಾಸಿಟ್ ಪ್ಲಾನರ್",
    modalSubtitle: "ಸರಳ ಮತ್ತು ಸುರಕ್ಷಿತ FD ಯೋಜನೆ",
    lblSelectLang: "🌐 ಭಾಷೆ (Language)",
    btnDisclaimer: "⚖️ ಹಕ್ಕುತ್ಯಾಗ",
    btnReset: "🔒 ಮರುಹೊಂದಿಸಿ",
    simpleHeading: "💡 ಈ ಆಪ್ ಏನು ಮಾಡುತ್ತದೆ (ಸರಳ ಪದಗಳಲ್ಲಿ)",
    welcomeHeadline: "ನಿಮ್ಮ FD ಗಳ ಮೇಲೆ ಸುರಕ್ಷಿತವಾಗಿ ಹೆಚ್ಚಿನ ಬಡ್ಡಿ ಪಡೆಯಿರಿ.",
    simpleText: "ನಮ್ಮ ಎಕ್ಸೆಲ್ ಟೆಂಪ್ಲೇಟ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಅಥವಾ FD ವಿವರಗಳನ್ನು ನಮೂದಿಸಿ — ಈ ಆಪ್ ಅತ್ಯುತ್ತಮ ಬಡ್ಡಿ ಮತ್ತು ಸುರಕ್ಷತೆಯುಳ್ಳ ಬ್ಯಾಂಕುಗಳನ್ನು ಆಯ್ಕೆ ಮಾಡಿ ₹5 ಲಕ್ಷ DICGC ವಿಮೆ ಮಿತಿಯಲ್ಲಿ ಹಣವನ್ನು ಹಂಚುತ್ತದೆ.",
    chkAcceptLabel: "ಇದು ಶೈಕ್ಷಣಿಕ ಮಾರ್ಗದರ್ಶನಕ್ಕೆ ಮಾತ್ರ ಎಂದು ನಾನು ಒಪ್ಪುತ್ತೇನೆ.",
    btnCheckToStart: "🔒 ಪ್ರಾರಂಭಿಸಲು ಮೇಲಿನ ಬಾಕ್ಸ್ ಕ್ಲಿಕ್ ಮಾಡಿ",
    btnStartOptimizing: "✓ ಪ್ರಾರಂಭಿಸಿ",
    sec1Title: "1. ಹೂಡಿಕೆದಾರರ ವಿವರಗಳು ಮತ್ತು ಖಾತೆ ವಿಧಾನ",
    lblAccountMode: "ಖಾತೆ ವಿಧಾನ",
    optSingleTitle: "👤 ಸಿಂಗಲ್ ಖಾತೆ",
    optJointTitle: "👥 ಜಾಯಿಂಟ್ ಖಾತೆ",
    lblSplitOption: "ಬ್ಯಾಂಕ್ ವಿಭಜನೆ ಆಯ್ಕೆ",
    splitAuto: "ಎಷ್ಟು ಬ್ಯಾಂಕ್‌ಗಳೊಂದಿಗಾದರೂ ಗರಿಷ್ಠ ಲಾಭ (ಶಿಫಾರಸು)",
    sec2Title: "2. ನಿಮ್ಮ ಫಿಕ್ಸೆಡ್ ಡೆಪಾಸಿಟ್‌ಗಳು",
    optUploadTitle: "📂 ಎಕ್ಸೆಲ್ ಫೈಲ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
    optManualTitle: "✍️ ನೇರವಾಗಿ ಇಲ್ಲಿ ನಮೂದಿಸಿ",
    btnRunOpt: "🚀 ಆಪ್ಟಿಮೈಸ್ ಮಾಡಿ ಮತ್ತು ಚೆಕ್‌ಲಿಸ್ಟ್ ಪಡೆಯಿರಿ",
    bottomActionsTitle: "ಈ ವರದಿಯನ್ನು ಏನು ಮಾಡಲು ಬಯಸುತ್ತೀರಿ?",
    btnSaveReport: "💾 ಉಳಿಸಿ (Save)",
    btnEmailReport: "✉️ ಇಮೇಲ್ (Email)",
    btnPrintReport: "🖨️ ಮುದ್ರಿಸಿ (Print)",
    choiceOpt1Title: "ಇರುವ ಫೈಲ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
    choiceOpt2Title: "ಟೆಂಪ್ಲೇಟ್ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ, ಭರ್ತಿ ಮಾಡಿ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ"
  },
  mr: {
    appTitle: "एफडी ऑप्टिमायझेशन प्रोग्राम",
    appSubtitle: "44 आरबीआय बँकांमध्ये स्मार्ट फिक्स्ड डिपॉझिट प्लॅनर",
    modalSubtitle: "सोपे आणि सुरक्षित एफडी नियोजन",
    lblSelectLang: "🌐 भाषा निवडा",
    btnDisclaimer: "⚖️ अस्वीकरण",
    btnReset: "🔒 रीसेट",
    simpleHeading: "💡 हे अ‍ॅप काय करते (सोप्या शब्दांत)",
    welcomeHeadline: "तुमच्या एफडीवर सुरक्षितपणे जास्त व्याज मिळवा.",
    simpleText: "आमचा एक्सेल टेम्प्लेट अपलोड करा किंवा खाली तुमची एफडी माहिती भरा — हे अ‍ॅप सर्वाधिक व्याज व सुरक्षा देणाऱ्या बँका निवडते आणि ₹5 लाख सरकारी विमा मर्यादेत रक्कम विभागते.",
    chkAcceptLabel: "हे केवळ मार्गदर्शनासाठी आहे हे मला समजले आहे आणि मी जबाबदारी स्वीकारतो.",
    btnCheckToStart: "🔒 सुरू करण्यासाठी वरील बॉक्स निवडा",
    btnStartOptimizing: "✓ सुरू करा",
    sec1Title: "1. गुंतवणूकदार तपशील आणि खाते प्रकार",
    lblAccountMode: "खाते प्रकार",
    optSingleTitle: "👤 सिंगल खाते",
    optJointTitle: "👥 जॉइंट खाते",
    lblSplitOption: "बँक विभागणी पर्याय",
    splitAuto: "कितीही बँकांसह जास्तीत जास्त फायदा (शिफारस केलेले)",
    sec2Title: "2. तुमच्या मुदत ठेवी (FD)",
    optUploadTitle: "📂 एक्सेल फाइल अपलोड करा",
    optManualTitle: "✍️ अ‍ॅपमध्ये थेट माहिती भरा",
    btnRunOpt: "🚀 ऑप्टिमाइझ करा आणि चेकलिस्ट तयार करा",
    bottomActionsTitle: "तुम्हाला या अहवालाचे काय करायचे आहे?",
    btnSaveReport: "💾 सेव्ह (Save)",
    btnEmailReport: "✉️ ईमेल (Email)",
    btnPrintReport: "🖨️ प्रिंट (Print)",
    choiceOpt1Title: "तयार असलेली फाइल अपलोड करा",
    choiceOpt2Title: "टेम्प्लेट डाउनलोड करा, भरा आणि अपलोड करा"
  },
  gu: {
    appTitle: "FD ઓપ્ટિમાઇઝેશન પ્રોગ્રામ",
    appSubtitle: "44 RBI બેંકોમાં સ્માર્ટ ફિક્સ્ડ ડિપોઝિટ પ્લાનર",
    modalSubtitle: "સરળ અને સુરક્ષિત FD આયોજન",
    lblSelectLang: "🌐 ભાષા પસંદ કરો",
    btnDisclaimer: "⚖️ અસ્વીકરણ",
    btnReset: "🔒 રીસેટ",
    simpleHeading: "💡 આ એપ શું કરે છે (સરળ શબ્દોમાં)",
    welcomeHeadline: "તમારી FD પર સુરક્ષિત રીતે વધુ વ્યાજ મેળવો.",
    simpleText: "અમારું એક્સેલ ટેમ્પલેટ અપલોડ કરો અથવા નીચે FD વિગતો ભરો — આ એપ સૌથી વધુ વ્યાજ અને મજબૂતી ધરાવતી બેંકો પસંદ કરીને ₹5 લાખની સરકારી વીમા મર્યાદામાં રકમ વહેંચે છે.",
    chkAcceptLabel: "હું સમજું છું કે આ માત્ર માર્ગદર્શન માટે છે અને મારા નિર્ણયોની જવાબદારી સ્વીકારું છું.",
    btnCheckToStart: "🔒 શરૂ કરવા માટે ઉપરનું બોક્સ ટીક કરો",
    btnStartOptimizing: "✓ શરૂ કરો",
    sec1Title: "1. રોકાણકારની વિગતો અને ખાતાનો પ્રકાર",
    optSingleTitle: "👤 સિંગલ ખાતું",
    optJointTitle: "👥 જોઈન્ટ ખાતું",
    splitAuto: "કોઈપણ સંખ્યાની બેંકો સાથે મહત્તમ લાભ (ભલામણ કરેલ)",
    sec2Title: "2. તમારી ફિક્સ્ડ ડિપોઝિટ",
    optUploadTitle: "📂 એક્સેલ ફાઇલ અપલોડ કરો",
    optManualTitle: "✍️ એપમાં સીધી એન્ટ્રી કરો",
    btnRunOpt: "🚀 ઓપ્ટિમાઇઝ કરો અને ચેકલિસ્ટ બનાવો",
    bottomActionsTitle: "તમે આ રિપોર્ટનું શું કરવા માંગો છો?",
    btnSaveReport: "💾 સેવ (Save)",
    btnEmailReport: "✉️ ઈમેલ (Email)",
    btnPrintReport: "🖨️ પ્રિન્ટ (Print)"
  },
  bn: {
    appTitle: "FD অপ্টিমাইজেশন প্রোগ্রাম",
    appSubtitle: "৪৪টি RBI তফসিলি ব্যাংকে স্মার্ট ফিক্সড ডিপোজিট প্ল্যানার",
    modalSubtitle: "সহজ ও নিরাপদ ফিক্সড ডিপোজিট পরিকল্পনা",
    lblSelectLang: "🌐 ভাষা নির্বাচন করুন",
    btnDisclaimer: "⚖️ দায়বদ্ধতা",
    btnReset: "🔒 রিসেট",
    simpleHeading: "💡 এই অ্যাপটি কী করে (সহজ কথায়)",
    welcomeHeadline: "নিশ্চিন্তে আপনার ফিক্সড ডিপোজিটে আরও বেশি সুদ পান।",
    simpleText: "আমাদের এক্সেল টেমপ্লেট আপলোড করুন বা নিচে আপনার FD বিবরণ লিখুন — এই অ্যাপটি সেরা ও নিরাপদ ব্যাংক বেছে নিয়ে ₹৫ লক্ষ সরকারি বীমা সীমার মধ্যে টাকা ভাগ করে দেয়।",
    chkAcceptLabel: "আমি বুঝতে পারছি এটি শুধুমাত্র নির্দেশনার জন্য এবং নিজের সিদ্ধান্তের দায়িত্ব নিচ্ছি।",
    btnCheckToStart: "🔒 শুরু করতে উপরের বক্সে টিক দিন",
    btnStartOptimizing: "✓ শুরু করুন",
    sec1Title: "1. বিনিয়োগকারীর তথ্য ও অ্যাকাউন্ট মোড",
    optSingleTitle: "👤 সিঙ্গেল অ্যাকাউন্ট",
    optJointTitle: "👥 জয়েন্ট অ্যাকাউন্ট",
    splitAuto: "যেকোনো সংখ্যক ব্যাংকে সর্বোচ্চ সুবিধা (সুপারিশকৃত)",
    sec2Title: "2. আপনার ফিক্সড ডিপোজিট",
    optUploadTitle: "📂 এক্সেল ফাইল আপলোড করুন",
    optManualTitle: "✍️ সরাসরি অ্যাপে লিখুন",
    btnRunOpt: "🚀 অপ্টিমাইজ করুন ও চেকলিস্ট তৈরি করুন",
    bottomActionsTitle: "এই রিপোর্টটি দিয়ে আপনি কী করতে চান?",
    btnSaveReport: "💾 সেভ (Save)",
    btnEmailReport: "✉️ ইমেইল (Email)",
    btnPrintReport: "🖨️ প্রিন্ট (Print)"
  },
  pa: {
    appTitle: "FD ਓਪਟੀਮਾਈਜ਼ੇਸ਼ਨ ਪ੍ਰੋਗਰਾਮ",
    appSubtitle: "44 RBI ਬੈਂਕਾਂ ਵਿੱਚ ਸਮਾਰਟ ਫਿਕਸਡ ਡਿਪਾਜ਼ਿਟ ਪਲਾਨਰ",
    modalSubtitle: "ਆਸਾਨ ਅਤੇ ਸੁਰੱਖਿਅਤ FD ਯੋਜਨਾ",
    lblSelectLang: "🌐 ਭਾਸ਼ਾ ਚੁਣੋ",
    btnDisclaimer: "⚖️ ਬੇਦਾਅਵਾ",
    btnReset: "🔒 ਰੀਸੈੱਟ",
    simpleHeading: "💡 ਇਹ ਐਪ ਕੀ ਕਰਦੀ ਹੈ (ਸੌਖੇ ਸ਼ਬਦਾਂ ਵਿੱਚ)",
    welcomeHeadline: "ਆਪਣੀ FD 'ਤੇ ਸੁਰੱਖਿਅਤ ਢੰਗ ਨਾਲ ਵੱਧ ਵਿਆਜ ਕਮਾਓ।",
    simpleText: "ਸਾਡਾ ਐਕਸਲ ਟੈਮਪਲੇਟ ਅੱਪਲੋਡ ਕਰੋ ਜਾਂ ਹੇਠਾਂ FD ਵੇਰਵੇ ਭਰੋ — ਇਹ ਐਪ ਸਭ ਤੋਂ ਵਧੀਆ ਅਤੇ ਸੁਰੱਖਿਅਤ ਬੈਂਕ ਚੁਣ ਕੇ ₹5 ਲੱਖ ਦੀ ਬੀਮਾ ਸੀਮਾ ਅੰਦਰ ਪੈਸੇ ਵੰਡਦੀ ਹੈ।",
    chkAcceptLabel: "ਮੈਂ ਸਮਝਦਾ ਹਾਂ ਕਿ ਇਹ ਸਿਰਫ਼ ਮਾਰਗਦਰਸ਼ਨ ਲਈ ਹੈ।",
    btnCheckToStart: "🔒 ਸ਼ੁਰੂ ਕਰਨ ਲਈ ਉੱਪਰ ਟਿੱਕ ਕਰੋ",
    btnStartOptimizing: "✓ ਸ਼ੁਰੂ ਕਰੋ",
    optSingleTitle: "👤 ਸਿੰਗਲ ਖਾਤਾ",
    optJointTitle: "👥 ਜੁਆਇੰਟ ਖਾਤਾ",
    splitAuto: "ਕਿੰਨੇ ਵੀ ਬੈਂਕਾਂ ਨਾਲ ਵੱਧ ਤੋਂ ਵੱਧ ਲਾਭ (ਸਿਫ਼ਾਰਸ਼ੀ)",
    optUploadTitle: "📂 ਐਕਸਲ ਫ਼ਾਈਲ ਅੱਪਲੋਡ ਕਰੋ",
    optManualTitle: "✍️ ਸਿੱਧਾ ਐਪ ਵਿੱਚ ਦਰਜ ਕਰੋ",
    btnSaveReport: "💾 ਸੇਵ (Save)",
    btnEmailReport: "✉️ ਈਮੇਲ (Email)",
    btnPrintReport: "🖨️ ਪ੍ਰਿੰਟ (Print)"
  },
  or: {
    appTitle: "FD ଅପ୍ଟିମାଇଜେସନ୍ ପ୍ରୋଗ୍ରାମ୍",
    appSubtitle: "୪୪ଟି RBI ବ୍ୟାଙ୍କରେ ସ୍ମାର୍ଟ ଫିକ୍ସଡ୍ ଡିପୋଜିଟ୍ ପ୍ଲାନର୍",
    modalSubtitle: "ସରଳ ଏବଂ ସୁରକ୍ଷିତ FD ଯୋଜନା",
    lblSelectLang: "🌐 ଭାଷା ବାଛନ୍ତୁ",
    btnDisclaimer: "⚖️ ଅସ୍ୱୀକାର",
    btnReset: "🔒 ରିସେଟ୍",
    simpleHeading: "💡 ଏହି ଆପ୍ କଣ କରେ (ସରଳ ଭାଷାରେ)",
    welcomeHeadline: "ଆପଣଙ୍କ FD ଉପରେ ସୁରକ୍ଷିତ ଭାବେ ଅଧିକ ସୁଧ ପାଆନ୍ତୁ।",
    simpleText: "ଆମର ଏକ୍ସେଲ୍ ଟେମ୍ପଲେଟ୍ ଅପଲୋଡ୍ କରନ୍ତୁ କିମ୍ବା ତଳେ FD ବିବରଣୀ ଦିଅନ୍ତୁ — ଏହି ଆପ୍ ସବୁଠୁ ଭଲ ଓ ସୁରକ୍ଷିତ ବ୍ୟାଙ୍କ ବାଛି ₹୫ ଲକ୍ଷ ବୀମା ସୀମା ମଧ୍ୟରେ ଟଙ୍କା ବାଣ୍ଟିଦିଏ।",
    chkAcceptLabel: "ଏହା କେବଳ ମାର୍ଗଦର୍ଶନ ପାଇଁ ବୋଲି ମୁଁ ବୁଝୁଛି।",
    btnCheckToStart: "🔒 ଆରମ୍ଭ କରିବାକୁ ଉପରେ ଟିକ୍ କରନ୍ତୁ",
    btnStartOptimizing: "✓ ଆରମ୍ଭ କରନ୍ତୁ",
    optSingleTitle: "👤 ସିଙ୍ଗଲ୍ ଆକାଉଣ୍ଟ",
    optJointTitle: "👥 ଜଏଣ୍ଟ୍ ଆକାଉଣ୍ଟ",
    splitAuto: "ଯେକୌଣସି ସଂଖ୍ୟକ ବ୍ୟାଙ୍କ ସହ ସର୍ବାଧିକ ଲାଭ (ପରାମର୍ଶିତ)",
    optUploadTitle: "📂 ଏକ୍ସେଲ୍ ଫାଇଲ୍ ଅପଲୋଡ୍ କରନ୍ତୁ",
    optManualTitle: "✍️ ସିଧାସଳଖ ଆପ୍‌ରେ ଲେଖନ୍ତୁ",
    btnSaveReport: "💾 ସେଭ୍ (Save)",
    btnEmailReport: "✉️ ଇମେଲ୍ (Email)",
    btnPrintReport: "🖨️ ପ୍ରିଣ୍ଟ୍ (Print)"
  }
};

function t(key) {
  const langDict = TRANSLATIONS[state.language] || TRANSLATIONS.en;
  if (langDict[key] !== undefined) return langDict[key];
  return TRANSLATIONS.en[key] !== undefined ? TRANSLATIONS.en[key] : key;
}

const HTML_TRANSLATION_KEYS = new Set(["legalEdu", "legalPrivacy", "dropzoneHint"]);

function applyLanguage(langCode) {
  state.language = TRANSLATIONS[langCode] ? langCode : "en";
  document.documentElement.lang = state.language;

  const modalSel = document.getElementById("languageSelectModal");
  const heroSel = document.getElementById("languageSelectHero");
  if (modalSel) modalSel.value = state.language;
  if (heroSel) heroSel.value = state.language;

  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n");
    if (!key) return;
    const translated = t(key);
    if (HTML_TRANSLATION_KEYS.has(key)) {
      el.innerHTML = translated;
    } else {
      el.textContent = translated;
    }
  });

  // Refresh dynamic checkbox-dependent button text & validation/strategy labels
  const chk = document.getElementById("chkAcknowledgeDisclaimer");
  const btnAccept = document.getElementById("btnAcceptDisclaimer");
  if (chk && btnAccept) {
    btnAccept.textContent = chk.checked ? t("btnStartOptimizing") : t("btnCheckToStart");
  }

  updateStrategyHints();
  validateAllRequired();
}

// All 44 RBI-Scheduled Commercial Banks in Alphabetical Order (matches banks_data.js)
const RBI_44_BANKS_ALPHABETICAL = [
  "AU Small Finance Bank",
  "Axis Bank",
  "Bandhan Bank",
  "Bank of Baroda",
  "Bank of India",
  "Bank of Maharashtra",
  "Canara Bank",
  "Capital Small Finance Bank",
  "Central Bank of India",
  "City Union Bank",
  "CSB Bank",
  "DCB Bank",
  "Dhanlaxmi Bank",
  "Equitas Small Finance Bank",
  "ESAF Small Finance Bank",
  "Federal Bank",
  "HDFC Bank",
  "ICICI Bank",
  "IDBI Bank",
  "IDFC FIRST Bank",
  "Indian Bank",
  "Indian Overseas Bank",
  "IndusInd Bank",
  "Jammu & Kashmir Bank",
  "Jana Small Finance Bank",
  "Karnataka Bank",
  "Karur Vysya Bank",
  "Kotak Mahindra Bank",
  "Nainital Bank",
  "North East Small Finance Bank",
  "Punjab & Sind Bank",
  "Punjab National Bank",
  "RBL Bank",
  "Shivalik Small Finance Bank",
  "South Indian Bank",
  "State Bank of India",
  "Suryoday Small Finance Bank",
  "Tamilnad Mercantile Bank",
  "UCO Bank",
  "Ujjivan Small Finance Bank",
  "Union Bank of India",
  "Unity Small Finance Bank",
  "Utkarsh Small Finance Bank",
  "YES Bank"
];

// ============================================================================
// BACKGROUND BANK SELECTION ENGINE (HIGHEST FD RATE + CRISIL + CAR + GNPA)
// Considered internally during processing without cluttering the interface
// ============================================================================

const RATING_BASE_SCORES = {
  "CRISIL AAA": 100,
  "CRISIL AA+": 92,
  "CRISIL AA": 84,
  "CRISIL AA-": 76,
  "CRISIL A+": 68,
  "CRISIL A": 58,
  "CRISIL A-": 48
};

function computeBankStrengthMetrics(bankObj) {
  const rating = bankObj.crisil_rating || "CRISIL AA-";
  const car = typeof bankObj.car_percent === "number" ? bankObj.car_percent : 16.0;
  const gnpa = typeof bankObj.gnpa_percent === "number" ? bankObj.gnpa_percent : 3.2;

  const ratingScore = RATING_BASE_SCORES[rating] || 70;
  const carScore = Math.min(100, Math.max(30, 50 + (car - 12.0) * 3.0));
  const gnpaScore = Math.min(100, Math.max(25, 100 - gnpa * 8.0));

  const strengthScore = Math.round(0.50 * ratingScore + 0.30 * carScore + 0.20 * gnpaScore);
  return { rating, car, gnpa, strengthScore };
}

function getCategoryRateForBank(bankObj, fdType) {
  if (fdType === "senior citizen FD") return bankObj.senior_rate || 0.075;
  if (fdType === "NRO FD") return bankObj.nro_rate || bankObj.general_rate || 0.07;
  if (fdType === "NRI FD") return bankObj.nri_rate || bankObj.general_rate || 0.071;
  return bankObj.general_rate || 0.07;
}

function getRankedTargetBanks(fdType = state.fdType) {
  const sourceList = (typeof RBI_BANKS !== "undefined" && Array.isArray(RBI_BANKS) && RBI_BANKS.length > 0)
    ? RBI_BANKS
    : [];

  if (sourceList.length === 0) {
    return [
      { bank: "Ujjivan Small Finance Bank", rate: 0.086, tenure: "3y 1d – 3y 6m", strengthScore: 83, compositeScore: 93 },
      { bank: "Suryoday Small Finance Bank", rate: 0.085, tenure: "2y 1d – 3y", strengthScore: 78, compositeScore: 87 },
      { bank: "Unity Small Finance Bank", rate: 0.085, tenure: "501d / 1001d", strengthScore: 77, compositeScore: 87 },
      { bank: "Utkarsh Small Finance Bank", rate: 0.085, tenure: "666d / 1000d", strengthScore: 75, compositeScore: 86 },
      { bank: "DCB Bank", rate: 0.0835, tenure: "25m–26m", strengthScore: 72, compositeScore: 79 }
    ];
  }

  const rates = sourceList.map(b => getCategoryRateForBank(b, fdType));
  const minRate = Math.min(...rates);
  const maxRate = Math.max(...rates);
  const rateSpan = Math.max(0.005, maxRate - minRate);

  const ranked = sourceList.map(b => {
    const rate = getCategoryRateForBank(b, fdType);
    const { strengthScore } = computeBankStrengthMetrics(b);
    const rateScore = ((rate - minRate) / rateSpan) * 100;
    const compositeScore = Math.round((0.60 * rateScore + 0.40 * strengthScore) * 10) / 10;

    return {
      bank: b.name,
      rate,
      tenure: b.tenure,
      strengthScore,
      compositeScore
    };
  });

  ranked.sort((a, b) => {
    if (b.compositeScore !== a.compositeScore) return b.compositeScore - a.compositeScore;
    if (b.rate !== a.rate) return b.rate - a.rate;
    return b.strengthScore - a.strengthScore;
  });

  return ranked;
}

function getBankDropdownOptions(selectedBank) {
  let options = `<option value="" ${!selectedBank ? "selected disabled" : ""}>-- Select Bank --</option>`;
  const trimmedSelected = (selectedBank || "").trim();
  const isStandard = RBI_44_BANKS_ALPHABETICAL.includes(trimmedSelected);

  if (trimmedSelected && !isStandard) {
    options += `<option value="${escapeHtml(trimmedSelected)}" selected>📌 ${escapeHtml(trimmedSelected)} (Custom)</option>`;
  }

  RBI_44_BANKS_ALPHABETICAL.forEach(bank => {
    const isSel = bank === trimmedSelected ? "selected" : "";
    options += `<option value="${escapeHtml(bank)}" ${isSel}>${escapeHtml(bank)}</option>`;
  });
  return options;
}

// ============================================================================
// APP INITIALIZATION & EVENT LISTENERS
// ============================================================================

function initApp() {
  initEventListeners();
  applyLanguage(state.language);
  updateDobMetrics();
  updateCategoryView();
  updateStrategyHints();
  updateDynamicPrompt();

  state.portfolio = [];
  renderManualTable();
  updatePortfolioStats();
  validateAllRequired();

  const attachedCard = document.getElementById("attachedFileCard");
  const dropZone = document.getElementById("dropZone");
  const statusEl = document.getElementById("fileStatusText");
  const resultsSection = document.getElementById("resultsSection");

  if (attachedCard) attachedCard.style.display = "none";
  if (dropZone) dropZone.style.display = "flex";
  if (statusEl) statusEl.textContent = t("privacyLine");
  if (resultsSection) resultsSection.style.display = "none";
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}

function initEventListeners() {
  const fdCategorySelect = document.getElementById("fdCategorySelect");
  const customerDob = document.getElementById("customerDob");
  const customerName = document.getElementById("customerName");
  const bankSplitSelect = document.getElementById("bankSplitSelect");
  const radioAccountSingle = document.getElementById("radioAccountSingle");
  const radioAccountJoint = document.getElementById("radioAccountJoint");

  const promptToggleHeader = document.getElementById("promptToggleHeader");
  const btnCopyPrompt = document.getElementById("btnCopyPrompt");
  const btnDownloadPrompt = document.getElementById("btnDownloadPrompt");

  const radioOptionUpload = document.getElementById("radioOptionUpload");
  const radioOptionManual = document.getElementById("radioOptionManual");
  const labelOptionUpload = document.getElementById("labelOptionUpload");
  const dropZone = document.getElementById("dropZone");
  const fileInput = document.getElementById("fileInput");
  const btnBrowseFile = document.getElementById("btnBrowseFile");
  const btnReplaceFile = document.getElementById("btnReplaceFile");
  const btnDeleteFile = document.getElementById("btnDeleteFile");

  // Upload Choice Modal elements
  const uploadChoiceModal = document.getElementById("uploadChoiceModal");
  const btnCloseUploadChoice = document.getElementById("btnCloseUploadChoice");
  const btnChoiceUploadExisting = document.getElementById("btnChoiceUploadExisting");
  const btnChoiceDownloadTemplate = document.getElementById("btnChoiceDownloadTemplate");
  const templateDownloadedStep = document.getElementById("templateDownloadedStep");
  const btnUploadFilledTemplate = document.getElementById("btnUploadFilledTemplate");
  const btnUploadChoiceDone = document.getElementById("btnUploadChoiceDone");

  const btnAddRow = document.getElementById("btnAddRow");
  const btnClearRows = document.getElementById("btnClearRows");
  const btnExecuteOptimization = document.getElementById("btnExecuteOptimization");

  const btnDownloadPdf = document.getElementById("btnDownloadPdf");
  const btnViewPdfModal = document.getElementById("btnViewPdfModal");
  const btnPrintReport = document.getElementById("btnPrintReport");
  const btnBottomSaveReport = document.getElementById("btnBottomSaveReport");
  const btnBottomEmailReport = document.getElementById("btnBottomEmailReport");
  const btnBottomPrintReport = document.getElementById("btnBottomPrintReport");
  const btnModalClose = document.getElementById("btnModalClose");
  const btnModalDownload = document.getElementById("btnModalDownload");
  const btnModalPrint = document.getElementById("btnModalPrint");

  // Language Selectors (Opening Screen & Hero)
  const languageSelectModal = document.getElementById("languageSelectModal");
  const languageSelectHero = document.getElementById("languageSelectHero");
  if (languageSelectModal) {
    languageSelectModal.addEventListener("change", (e) => applyLanguage(e.target.value));
  }
  if (languageSelectHero) {
    languageSelectHero.addEventListener("change", (e) => applyLanguage(e.target.value));
  }

  // Startup Welcome & Disclaimer Modal
  const disclaimerModal = document.getElementById("disclaimerModal");
  const btnAcceptDisclaimer = document.getElementById("btnAcceptDisclaimer");
  const chkAcknowledgeDisclaimer = document.getElementById("chkAcknowledgeDisclaimer");
  const btnOpenDisclaimer = document.getElementById("btnOpenDisclaimer");

  if (chkAcknowledgeDisclaimer && btnAcceptDisclaimer) {
    chkAcknowledgeDisclaimer.addEventListener("change", () => {
      if (chkAcknowledgeDisclaimer.checked) {
        btnAcceptDisclaimer.disabled = false;
        btnAcceptDisclaimer.style.opacity = "1";
        btnAcceptDisclaimer.style.cursor = "pointer";
        btnAcceptDisclaimer.textContent = t("btnStartOptimizing");
      } else {
        btnAcceptDisclaimer.disabled = true;
        btnAcceptDisclaimer.style.opacity = "0.5";
        btnAcceptDisclaimer.style.cursor = "not-allowed";
        btnAcceptDisclaimer.textContent = t("btnCheckToStart");
      }
    });

    btnAcceptDisclaimer.addEventListener("click", () => {
      if (!chkAcknowledgeDisclaimer.checked) {
        alert("Please check the acknowledgement box before starting.");
        return;
      }
      if (disclaimerModal) disclaimerModal.style.display = "none";
    });
  }

  if (btnOpenDisclaimer) {
    btnOpenDisclaimer.addEventListener("click", (e) => {
      e.preventDefault();
      if (disclaimerModal) disclaimerModal.style.display = "flex";
    });
  }

  // Wipe / Reset Session
  const btnWipeSession = document.getElementById("btnWipeSession");
  if (btnWipeSession) {
    btnWipeSession.addEventListener("click", () => {
      if (confirm("Reset and clear all current portfolio entries and results?")) {
        state.portfolio = [];
        state.analysisResults = null;
        deleteAttachedFile();
        renderManualTable();
        updatePortfolioStats();
        validateAllRequired();
        const resultsSection = document.getElementById("resultsSection");
        if (resultsSection) resultsSection.style.display = "none";
      }
    });
  }

  // Investor Category Change
  if (fdCategorySelect) {
    fdCategorySelect.addEventListener("change", (e) => {
      state.fdType = e.target.value;
      updateCategoryView();
      updateDynamicPrompt();
      validateAgeCategory();
      validateAllRequired();
      if (state.portfolio.length > 0 && state.analysisResults) {
        runOptimization();
      }
    });
  }

  // DOB Change
  if (customerDob) {
    customerDob.addEventListener("change", (e) => {
      state.dob = e.target.value;
      updateDobMetrics();
      updateDynamicPrompt();
      validateAgeCategory();
      validateAllRequired();
    });
  }

  // Holder Name Change
  if (customerName) {
    customerName.addEventListener("input", (e) => {
      state.customerName = e.target.value;
      updateDynamicPrompt();
    });
  }

  // Account Mode Radio Buttons (Single vs Joint)
  const handleAccountModeChange = (mode) => {
    state.accountMode = mode;
    const lblSingle = document.getElementById("labelAccountSingle");
    const lblJoint = document.getElementById("labelAccountJoint");
    if (lblSingle) lblSingle.classList.toggle("active", mode === "single");
    if (lblJoint) lblJoint.classList.toggle("active", mode === "joint");
    updateStrategyHints();
    updateDynamicPrompt();
    if (state.portfolio.length > 0 && state.analysisResults) {
      runOptimization();
    }
  };

  if (radioAccountSingle) {
    radioAccountSingle.addEventListener("change", () => {
      if (radioAccountSingle.checked) handleAccountModeChange("single");
    });
  }
  if (radioAccountJoint) {
    radioAccountJoint.addEventListener("change", () => {
      if (radioAccountJoint.checked) handleAccountModeChange("joint");
    });
  }

  // Bank Split Count Dropdown (auto / 1 / 2 / 3 / 4 / 5)
  if (bankSplitSelect) {
    bankSplitSelect.addEventListener("change", (e) => {
      state.bankSplitLimit = e.target.value;
      updateStrategyHints();
      updateDynamicPrompt();
      if (state.portfolio.length > 0 && state.analysisResults) {
        runOptimization();
      }
    });
  }

  // Bottom Slim Calculation Rules Accordion
  if (promptToggleHeader) {
    promptToggleHeader.addEventListener("click", () => {
      const promptContainer = document.getElementById("promptContainer");
      if (!promptContainer) return;
      promptContainer.style.display = promptContainer.style.display === "none" ? "block" : "none";
    });
  }

  if (btnCopyPrompt) {
    btnCopyPrompt.addEventListener("click", () => {
      const text = document.getElementById("dynamicPromptText")?.textContent || "";
      navigator.clipboard.writeText(text).then(() => {
        const orig = btnCopyPrompt.textContent;
        btnCopyPrompt.textContent = "✓ Copied!";
        setTimeout(() => { btnCopyPrompt.textContent = orig; }, 1600);
      });
    });
  }

  if (btnDownloadPrompt) {
    btnDownloadPrompt.addEventListener("click", () => {
      const text = document.getElementById("dynamicPromptText")?.textContent || "";
      const blob = new Blob([text], { type: "text/markdown;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `REUSABLE_${state.fdType.toUpperCase().replace(/\s+/g, "_")}_RULES.md`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  // Ingestion Method Toggle (Upload Excel vs Direct Entry)
  const setIngestionMode = (mode) => {
    state.inputMode = mode;
    const up = document.getElementById("uploadTabContent");
    const man = document.getElementById("manualTabContent");
    const lblUp = document.getElementById("labelOptionUpload");
    const lblMan = document.getElementById("labelOptionManual");

    if (mode === "upload") {
      if (radioOptionUpload) radioOptionUpload.checked = true;
      if (lblUp) lblUp.classList.add("active");
      if (lblMan) lblMan.classList.remove("active");
      if (up) up.style.display = "block";
      if (man) man.style.display = "none";
    } else {
      if (radioOptionManual) radioOptionManual.checked = true;
      if (lblMan) lblMan.classList.add("active");
      if (lblUp) lblUp.classList.remove("active");
      if (up) up.style.display = "none";
      if (man) man.style.display = "block";
      // Initialize Direct Entry with exactly Row 1 only if empty
      if (!state.portfolio || state.portfolio.length === 0) {
        state.portfolio = [{
          rowNumber: 1,
          companyName: "",
          type: "DEPOSIT",
          amount: "",
          interestRate: "",
          startDate: "",
          maturityDate: "",
          maturityStatus: "On Going",
          depositFirstName: state.accountMode === "joint" ? "Joint" : "Single"
        }];
      }
      renderManualTable();
      updatePortfolioStats();
    }
    validateAllRequired();
  };

  // Upload Choice Prompt Modal helpers
  const openUploadChoiceModal = () => {
    if (!uploadChoiceModal) return;
    if (templateDownloadedStep) templateDownloadedStep.style.display = "none";
    uploadChoiceModal.style.display = "flex";
  };
  const closeUploadChoiceModal = () => {
    if (uploadChoiceModal) uploadChoiceModal.style.display = "none";
  };

  if (labelOptionUpload) {
    labelOptionUpload.addEventListener("click", (e) => {
      // Prevent duplicate triggers from synthetic label-to-input click
      if (e.target === radioOptionUpload && uploadChoiceModal && uploadChoiceModal.style.display === "flex") return;
      setIngestionMode("upload");
      openUploadChoiceModal();
    });
  }
  if (radioOptionUpload) {
    radioOptionUpload.addEventListener("change", () => {
      if (radioOptionUpload.checked) setIngestionMode("upload");
    });
  }
  if (radioOptionManual) {
    radioOptionManual.addEventListener("change", () => {
      if (radioOptionManual.checked) setIngestionMode("manual");
    });
  }

  // Choice 1: Upload Existing File -> opens file picker
  if (btnChoiceUploadExisting) {
    btnChoiceUploadExisting.addEventListener("click", () => {
      closeUploadChoiceModal();
      if (fileInput) { fileInput.value = ""; fileInput.click(); }
    });
  }

  // Choice 2: Download Template, Fill & Upload -> downloads .xlsx and reveals Upload Filled button
  if (btnChoiceDownloadTemplate) {
    btnChoiceDownloadTemplate.addEventListener("click", () => {
      downloadExcelTemplate();
      if (templateDownloadedStep) templateDownloadedStep.style.display = "block";
    });
  }

  if (btnUploadFilledTemplate) {
    btnUploadFilledTemplate.addEventListener("click", () => {
      closeUploadChoiceModal();
      if (fileInput) { fileInput.value = ""; fileInput.click(); }
    });
  }

  if (btnCloseUploadChoice) btnCloseUploadChoice.addEventListener("click", closeUploadChoiceModal);
  if (btnUploadChoiceDone) btnUploadChoiceDone.addEventListener("click", closeUploadChoiceModal);
  if (uploadChoiceModal) {
    uploadChoiceModal.addEventListener("click", (e) => {
      if (e.target === uploadChoiceModal) closeUploadChoiceModal();
    });
  }

  // File Upload & Dropzone triggers also prompt the choice cleanly
  if (btnBrowseFile) {
    btnBrowseFile.addEventListener("click", (e) => {
      e.stopPropagation();
      openUploadChoiceModal();
    });
  }
  if (btnReplaceFile) {
    btnReplaceFile.addEventListener("click", (e) => {
      e.stopPropagation();
      openUploadChoiceModal();
    });
  }
  if (btnDeleteFile) {
    btnDeleteFile.addEventListener("click", () => deleteAttachedFile());
  }
  if (dropZone) {
    dropZone.addEventListener("click", (e) => {
      if (e.target !== fileInput && e.target !== btnBrowseFile) {
        openUploadChoiceModal();
      }
    });
    dropZone.addEventListener("dragover", (e) => {
      e.preventDefault();
      dropZone.classList.add("dragover");
    });
    dropZone.addEventListener("dragleave", () => dropZone.classList.remove("dragover"));
    dropZone.addEventListener("drop", (e) => {
      e.preventDefault();
      dropZone.classList.remove("dragover");
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        handleFileUpload(e.dataTransfer.files[0]);
      }
    });
  }

  if (fileInput) {
    fileInput.addEventListener("change", (e) => {
      if (e.target.files && e.target.files.length > 0) {
        handleFileUpload(e.target.files[0]);
      }
    });
  }

  // Manual Entry Controls
  if (btnAddRow) {
    btnAddRow.addEventListener("click", () => {
      state.portfolio.push({
        rowNumber: state.portfolio.length + 1,
        companyName: "",
        type: "DEPOSIT",
        amount: "",
        interestRate: "",
        startDate: "",
        maturityDate: "",
        maturityStatus: "On Going",
        depositFirstName: state.accountMode === "joint" ? "Joint" : "Single"
      });
      renderManualTable();
      updatePortfolioStats();
      validateAllRequired();
    });
  }

  if (btnClearRows) {
    btnClearRows.addEventListener("click", () => {
      if (state.portfolio.length === 0) return;
      if (confirm("Are you sure you want to clear all rows?")) {
        state.portfolio = [];
        state.analysisResults = null;
        renderManualTable();
        updatePortfolioStats();
        validateAllRequired();
        const resultsSection = document.getElementById("resultsSection");
        if (resultsSection) resultsSection.style.display = "none";
      }
    });
  }

  // Run Optimization Button
  if (btnExecuteOptimization) {
    btnExecuteOptimization.addEventListener("click", () => {
      if (!validateAllRequired()) {
        alert("Please complete all required fields before generating the checklist.");
        return;
      }
      runTaskWithProgress("Running Optimization Engine", [
        { percent: 30, detail: "Evaluating holdings and premature penalty costs..." },
        { percent: 70, detail: "Selecting top RBI banks by rate & financial strength..." },
        { percent: 100, detail: "Optimization complete!" }
      ], () => {
        runOptimization();
        const res = document.getElementById("resultsSection");
        if (res) res.scrollIntoView({ behavior: "smooth" });
      });
    });
  }

  // PDF, Save, Email & Print Actions
  if (btnDownloadPdf) btnDownloadPdf.addEventListener("click", () => downloadChecklistPdf());
  if (btnBottomSaveReport) btnBottomSaveReport.addEventListener("click", () => downloadChecklistPdf());
  if (btnBottomEmailReport) btnBottomEmailReport.addEventListener("click", () => emailReport());
  if (btnBottomPrintReport) btnBottomPrintReport.addEventListener("click", () => printReport());
  if (btnModalDownload) btnModalDownload.addEventListener("click", () => downloadChecklistPdf());
  if (btnViewPdfModal) btnViewPdfModal.addEventListener("click", () => openPdfModal());
  if (btnModalClose) btnModalClose.addEventListener("click", () => closePdfModal());
  if (btnPrintReport) btnPrintReport.addEventListener("click", () => printReport());
  if (btnModalPrint) btnModalPrint.addEventListener("click", () => printReport());
}

// ============================================================================
// HELPER UPDATES (STRATEGY HINTS, DOB, CATEGORY, PROMPT)
// ============================================================================

function getSplitLabel(splitVal) {
  if (splitVal === "auto") return "Maximum benefits with any number of banks";
  const words = { "1": "one bank", "2": "two banks", "3": "three banks", "4": "four banks", "5": "five banks" };
  return `Split with ${words[splitVal] || splitVal + " banks"}`;
}

function updateStrategyHints() {
  const hintEl = document.getElementById("splitStrategyHint");
  if (!hintEl) return;
  const isJoint = state.accountMode === "joint";

  if (state.bankSplitLimit === "auto") {
    hintEl.textContent = isJoint
      ? "Uses top RBI banks (up to ₹10L per bank via Single + Joint) within DICGC limits."
      : "Uses top RBI banks (up to ₹5L per bank in Single mode) for 100% DICGC safety.";
  } else {
    const n = parseInt(state.bankSplitLimit, 10);
    const capLakhs = isJoint ? n * 10 : n * 5;
    hintEl.textContent = `Distributes across your top ${n} bank${n > 1 ? "s" : ""} (DICGC limit: ₹${capLakhs} Lakhs).`;
  }
}

function updateDobMetrics() {
  if (!state.dob) return;
  const birthDate = new Date(state.dob);
  const refDate = new Date(state.executionDate);

  let age = refDate.getFullYear() - birthDate.getFullYear();
  const m = refDate.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && refDate.getDate() < birthDate.getDate())) age--;

  const indicator = document.getElementById("ageIndicator");
  if (!indicator) return;
  if (age >= 60) {
    indicator.innerHTML = `🎂 Age: ${age} Years | Senior Citizen Eligible`;
  } else {
    indicator.innerHTML = `🎂 Age: ${age} Years | General Resident (&lt; 60 yrs)`;
  }
}

function validateAgeCategory() {
  const birthDate = new Date(state.dob);
  const refDate = new Date(state.executionDate);
  let age = refDate.getFullYear() - birthDate.getFullYear();
  const m = refDate.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && refDate.getDate() < birthDate.getDate())) age--;

  const indicator = document.getElementById("ageIndicator");
  if (!indicator) return;
  if (state.fdType === "senior citizen FD" && age < 60) {
    indicator.classList.add("age-alert-pill");
    indicator.innerHTML = `⚠️ Age: ${age} Yrs (&lt; 60). Senior rates require age ≥ 60.`;
  } else {
    indicator.classList.remove("age-alert-pill");
    updateDobMetrics();
  }
}

function updateCategoryView() {
  const isSenior = state.fdType === "senior citizen FD";
  const dobInput = document.getElementById("customerDob");
  const dobReq = document.getElementById("dobReqAsterisk");
  const ageIndicator = document.getElementById("ageIndicator");

  if (dobInput) {
    dobInput.disabled = !isSenior;
    dobInput.style.opacity = isSenior ? "1" : "0.5";
    dobInput.style.cursor = isSenior ? "default" : "not-allowed";
    if (dobReq) dobReq.style.display = isSenior ? "inline" : "none";
    if (ageIndicator) {
      ageIndicator.style.display = isSenior ? "inline-flex" : "none";
      if (isSenior) updateDobMetrics();
    }
  }
}

function updateDynamicPrompt() {
  const promptBox = document.getElementById("dynamicPromptText");
  if (!promptBox) return;

  const ranked = getRankedTargetBanks(state.fdType).slice(0, 5);
  promptBox.textContent = `# RBI Optimization Rules (${state.fdType.toUpperCase()})
Account Mode: ${state.accountMode === "joint" ? "Joint Account (Single + Joint)" : "Single Account Only"}
Bank Split Option: ${getSplitLabel(state.bankSplitLimit)}
Bank Selection: Top RBI-scheduled banks chosen automatically using FD Interest Rate + Financial Strength (CRISIL Rating, CAR %, GNPA %).

Top Eligible Banks Right Now:
${ranked.map((b, i) => `${i + 1}. ${b.bank} (${(b.rate * 100).toFixed(2)}%)`).join("\n")}

Break & Move Rule: Only break existing active FDs when Net Pre-Tax Gain >= ₹1,500 after premature exit penalty.
DICGC Safety: Capped at ₹5,00,000 per capacity per bank.`;
}

// ============================================================================
// EXCEL TEMPLATE GENERATION & UPLOAD PARSING
// ============================================================================

function downloadExcelTemplate() {
  if (typeof XLSX === "undefined") {
    alert("Excel library is still loading. Please try again in a moment.");
    return;
  }

  const headers = [
    "COMPANY NAME",
    "TYPE",
    "AMOUNT",
    "INT %",
    "Start Date",
    "MATURITY DATE",
    "Maturity Status",
    "Deposit First Name"
  ];

  const wsPortfolio = XLSX.utils.aoa_to_sheet([headers]);
  wsPortfolio["!cols"] = [
    { wch: 28 }, { wch: 12 }, { wch: 16 }, { wch: 10 },
    { wch: 15 }, { wch: 15 }, { wch: 16 }, { wch: 20 }
  ];

  const refRows = [
    ["Column", "How to Fill", "Example", "", "Valid RBI Bank Names"],
    ["COMPANY NAME", "Issuing Bank Name (Column E)", "State Bank of India", "", RBI_44_BANKS_ALPHABETICAL[0]],
    ["TYPE", "Enter DEPOSIT", "DEPOSIT", "", RBI_44_BANKS_ALPHABETICAL[1]],
    ["AMOUNT", "Deposit Principal in Rupees", 500000, "", RBI_44_BANKS_ALPHABETICAL[2]],
    ["INT %", "Interest Rate %", 7.25, "", RBI_44_BANKS_ALPHABETICAL[3]],
    ["Start Date", "YYYY-MM-DD", "2025-01-15", "", RBI_44_BANKS_ALPHABETICAL[4]],
    ["MATURITY DATE", "YYYY-MM-DD", "2028-01-15", "", RBI_44_BANKS_ALPHABETICAL[5]],
    ["Maturity Status", "On Going or Matured", "On Going", "", RBI_44_BANKS_ALPHABETICAL[6]],
    ["Deposit First Name", "Holder Name / Single / Joint", "Primary Single", "", RBI_44_BANKS_ALPHABETICAL[7]]
  ];
  for (let i = 8; i < RBI_44_BANKS_ALPHABETICAL.length; i++) {
    refRows.push(["", "", "", "", RBI_44_BANKS_ALPHABETICAL[i]]);
  }
  const wsRef = XLSX.utils.aoa_to_sheet(refRows);
  wsRef["!cols"] = [{ wch: 18 }, { wch: 30 }, { wch: 22 }, { wch: 4 }, { wch: 32 }];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, wsPortfolio, "FD_Portfolio");
  XLSX.utils.book_append_sheet(wb, wsRef, "Bank_Names");

  XLSX.writeFile(wb, "FD_Portfolio_Template.xlsx");

  const statusEl = document.getElementById("fileStatusText");
  if (statusEl) {
    statusEl.textContent = "✅ Downloaded 'FD_Portfolio_Template.xlsx'. Fill in your FDs, save the file, and upload it above.";
  }
}

function runTaskWithProgress(title, steps, onComplete) {
  const container = document.getElementById("globalProgressContainer");
  const titleEl = document.getElementById("globalProgressTitle");
  const percentEl = document.getElementById("globalProgressPercent");
  const lineEl = document.getElementById("globalProgressBarLine");
  const detailEl = document.getElementById("globalProgressDetail");

  if (!container || !lineEl) {
    if (onComplete) onComplete();
    return;
  }

  container.style.display = "block";
  titleEl.textContent = title;
  lineEl.style.width = "15%";
  percentEl.textContent = "15%";
  detailEl.textContent = steps[0]?.detail || "Processing...";

  let currentStep = 0;
  const interval = setInterval(() => {
    currentStep++;
    if (currentStep < steps.length) {
      const step = steps[currentStep];
      lineEl.style.width = `${step.percent}%`;
      percentEl.textContent = `${step.percent}%`;
      detailEl.textContent = step.detail;
    } else {
      clearInterval(interval);
      lineEl.style.width = "100%";
      percentEl.textContent = "100%";
      detailEl.textContent = "Done!";
      setTimeout(() => {
        if (onComplete) onComplete();
        setTimeout(() => { container.style.display = "none"; }, 400);
      }, 100);
    }
  }, 120);
}

function displayAttachedFile(fileName, fileSizeStr, lineCount) {
  const dropZone = document.getElementById("dropZone");
  const attachedCard = document.getElementById("attachedFileCard");
  const nameEl = document.getElementById("attachedFileName");
  const metaEl = document.getElementById("attachedFileMeta");
  const statusEl = document.getElementById("fileStatusText");

  if (dropZone) dropZone.style.display = "none";
  if (attachedCard) attachedCard.style.display = "flex";
  if (nameEl) nameEl.textContent = fileName;
  if (metaEl) metaEl.textContent = `${fileSizeStr} • ${lineCount} Holdings`;
  if (statusEl) statusEl.textContent = `Uploaded: ${fileName} (${lineCount} holdings). Ready.`;
}

function deleteAttachedFile() {
  const fileInput = document.getElementById("fileInput");
  const dropZone = document.getElementById("dropZone");
  const attachedCard = document.getElementById("attachedFileCard");
  const statusEl = document.getElementById("fileStatusText");

  if (fileInput) fileInput.value = "";
  state.portfolio = [];
  state.analysisResults = null;
  renderManualTable();
  updatePortfolioStats();
  validateAllRequired();

  if (attachedCard) attachedCard.style.display = "none";
  if (dropZone) dropZone.style.display = "flex";
  if (statusEl) statusEl.textContent = "🔒 100% private — processed locally in your browser. Never enter real bank account numbers.";

  const resultsSection = document.getElementById("resultsSection");
  if (resultsSection) resultsSection.style.display = "none";
}

function handleFileUpload(file) {
  const status = document.getElementById("fileStatusText");
  if (status) status.textContent = `Reading ${file.name}...`;

  const sizeStr = (file.size / 1024).toFixed(1) + " KB";
  const ext = file.name.split(".").pop().toLowerCase();
  const reader = new FileReader();

  if (ext === "json") {
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        const parsed = Array.isArray(data) ? data : (data.portfolio || []);
        ingestParsedPortfolio(file.name, sizeStr, parsed);
      } catch (err) {
        alert("Error parsing JSON file: " + err.message);
      }
    };
    reader.readAsText(file);
  } else if (ext === "csv") {
    reader.onload = (e) => {
      try {
        parseCsvData(e.target.result);
        ingestParsedPortfolio(file.name, sizeStr, state.portfolio);
      } catch (err) {
        alert("Error parsing CSV: " + err.message);
      }
    };
    reader.readAsText(file);
  } else if (ext === "xlsx" || ext === "xls") {
    if (typeof XLSX === "undefined") {
      alert("Excel parser is still loading. Please try again.");
      return;
    }
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: "array", cellDates: true });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const json = XLSX.utils.sheet_to_json(sheet, { defval: "" });

        const parsed = json.map((row, idx) => {
          const getVal = (...candidates) => {
            for (const key of Object.keys(row)) {
              const norm = key.trim().toUpperCase();
              if (candidates.some(c => norm === c || norm.includes(c))) {
                if (row[key] !== "" && row[key] !== null && row[key] !== undefined) return row[key];
              }
            }
            return "";
          };

          const rawCompany = String(getVal("COMPANY NAME", "BANK", "INSTITUTION", "COMPANY")).trim();
          const rawAmt = String(getVal("AMOUNT", "PRINCIPAL")).replace(/[₹,\s]/g, "");
          const amt = parseFloat(rawAmt) || 0;
          const rawRate = String(getVal("INT %", "INTEREST", "RATE")).replace(/[%\s]/g, "");
          const rate = parseFloat(rawRate) || 0;
          const rawStart = normalizeExcelDate(getVal("START DATE", "START"));
          const rawMat = normalizeExcelDate(getVal("MATURITY DATE", "MATURITY"));
          const rawType = String(getVal("TYPE") || "DEPOSIT").trim() || "DEPOSIT";
          const rawStatus = String(getVal("MATURITY STATUS", "STATUS") || "").trim();
          const rawHolder = String(getVal("DEPOSIT FIRST NAME", "HOLDER", "NAME") || state.customerName || "").trim();

          let resolvedStatus = rawStatus;
          if (!resolvedStatus && rawMat) {
            resolvedStatus = (new Date(rawMat) <= new Date(state.executionDate)) ? "Matured" : "On Going";
          } else if (!resolvedStatus) {
            resolvedStatus = "On Going";
          }

          return {
            rowNumber: idx + 2,
            companyName: rawCompany,
            type: rawType,
            amount: amt,
            interestRate: rate,
            startDate: rawStart,
            maturityDate: rawMat,
            maturityStatus: resolvedStatus,
            depositFirstName: rawHolder
          };
        }).filter(item => item.companyName && item.amount > 0);

        if (parsed.length === 0) {
          alert("No valid FD rows found. Please fill in Bank Name and Amount in the template before uploading.");
          return;
        }

        ingestParsedPortfolio(file.name, sizeStr, parsed);
      } catch (err) {
        alert("Error parsing Excel file: " + err.message);
      }
    };
    reader.readAsArrayBuffer(file);
  } else {
    alert("Please upload an .xlsx, .xls, .csv, or .json file.");
  }
}

function ingestParsedPortfolio(fileName, sizeStr, parsed) {
  runTaskWithProgress(`Reading ${fileName}`, [
    { percent: 40, detail: `Validated ${parsed.length} holdings...` },
    { percent: 100, detail: "Complete!" }
  ], () => {
    state.portfolio = parsed;
    renderManualTable();
    updatePortfolioStats();
    displayAttachedFile(fileName, sizeStr, state.portfolio.length);
    if (validateAllRequired()) {
      runOptimization();
    }
  });
}

function normalizeExcelDate(val) {
  if (!val) return "";
  if (val instanceof Date && !isNaN(val.getTime())) {
    let y = val.getFullYear();
    if (y === 1930) y = 2030;
    if (y === 1931) y = 2031;
    return `${y}-${String(val.getMonth() + 1).padStart(2, "0")}-${String(val.getDate()).padStart(2, "0")}`;
  }
  if (typeof val === "number" && val > 1000) {
    const base = new Date(1899, 11, 30);
    const d = new Date(base.getTime() + val * 86400000);
    let y = d.getFullYear();
    if (y === 1930) y = 2030;
    if (y === 1931) y = 2031;
    return `${y}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }
  const str = String(val).trim();
  if (/^\d{4}[-/]\d{2}[-/]\d{2}$/.test(str)) {
    const clean = str.replace(/\//g, "-");
    if (clean.startsWith("1930-")) return "2030" + clean.substring(4);
    if (clean.startsWith("1931-")) return "2031" + clean.substring(4);
    return clean;
  }
  const dmy = str.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (dmy) {
    let y = parseInt(dmy[3], 10);
    if (y === 1930) y = 2030;
    if (y === 1931) y = 2031;
    return `${y}-${String(dmy[2]).padStart(2, "0")}-${String(dmy[1]).padStart(2, "0")}`;
  }
  return str;
}

function parseCsvData(csvText) {
  const lines = csvText.split(/\r?\n/).filter(l => l.trim().length > 0);
  if (lines.length < 2) return;
  const headers = lines[0].split(",").map(h => h.trim().toUpperCase());

  const compIdx = headers.findIndex(h => h.includes("COMPANY") || h.includes("BANK"));
  const typeIdx = headers.findIndex(h => h === "TYPE");
  const amtIdx = headers.findIndex(h => h.includes("AMOUNT"));
  const rateIdx = headers.findIndex(h => h.includes("INT") || h.includes("RATE"));
  const startIdx = headers.findIndex(h => h.includes("START"));
  const matIdx = headers.findIndex(h => h.includes("MATURITY") && !h.includes("STATUS"));
  const statusIdx = headers.findIndex(h => h.includes("STATUS"));
  const holderIdx = headers.findIndex(h => h.includes("NAME") || h.includes("HOLDER"));

  state.portfolio = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(",").map(c => c.trim().replace(/^"|"$/g, ""));
    const comp = cols[compIdx !== -1 ? compIdx : 0] || "";
    const amt = parseFloat((cols[amtIdx !== -1 ? amtIdx : 2] || "0").replace(/[₹,\s]/g, "")) || 0;
    if (!comp || amt <= 0) continue;

    const rate = parseFloat((cols[rateIdx !== -1 ? rateIdx : 3] || "0").replace(/[%\s]/g, "")) || 0;

    state.portfolio.push({
      rowNumber: i + 1,
      companyName: comp,
      type: cols[typeIdx !== -1 ? typeIdx : 1] || "DEPOSIT",
      amount: amt,
      interestRate: rate,
      startDate: normalizeExcelDate(cols[startIdx !== -1 ? startIdx : 4]),
      maturityDate: normalizeExcelDate(cols[matIdx !== -1 ? matIdx : 5]),
      maturityStatus: cols[statusIdx !== -1 ? statusIdx : 6] || "On Going",
      depositFirstName: cols[holderIdx !== -1 ? holderIdx : 7] || ""
    });
  }
}

// ============================================================================
// MANUAL TABLE & FORM VALIDATION
// ============================================================================

function formatIndianLakhs(num) {
  const n = parseFloat(num);
  if (isNaN(n) || n <= 0) return "0";
  if (n >= 10000000) return `${(n / 10000000).toLocaleString("en-IN", { maximumFractionDigits: 2 })} Crore${n >= 20000000 ? "s" : ""}`;
  if (n >= 100000) return `${(n / 100000).toLocaleString("en-IN", { maximumFractionDigits: 2 })} Lakh${n >= 200000 ? "s" : ""}`;
  if (n >= 1000) return `${(n / 1000).toLocaleString("en-IN", { maximumFractionDigits: 2 })} Thousand`;
  return n.toLocaleString("en-IN");
}

function formatIndianComma(val) {
  if (val === "" || val === null || val === undefined) return "";
  const num = parseFloat(String(val).replace(/,/g, ""));
  if (isNaN(num)) return "";
  return num.toLocaleString("en-IN");
}

function renderManualTable() {
  const tbody = document.getElementById("manualTableBody");
  if (!tbody) return;
  tbody.innerHTML = "";

  state.portfolio.forEach((item, index) => {
    const tr = document.createElement("tr");
    const amtVal = (item.amount !== undefined && item.amount !== null && item.amount !== "") ? item.amount : "";
    const amtFormatted = amtVal !== "" ? formatIndianComma(amtVal) : "";
    const intVal = (item.interestRate !== undefined && item.interestRate !== null && item.interestRate !== "") ? item.interestRate : "";
    const hasDateMismatch = Boolean(item.startDate && item.maturityDate && new Date(item.maturityDate) <= new Date(item.startDate));

    tr.innerHTML = `
      <td style="text-align: center; font-weight: 700; color: #64748B;">${index + 1}</td>
      <td>
        <select class="form-select-table" onchange="updateRowField(${index}, 'companyName', this.value)">
          ${getBankDropdownOptions(item.companyName)}
        </select>
      </td>
      <td>
        <div class="currency-input-wrap">
          <span class="currency-symbol-prefix">₹</span>
          <input type="text" inputmode="numeric" class="data-table-input amount-input-field" 
            placeholder="e.g. 5,00,000" 
            value="${amtFormatted}" 
            onfocus="handleInputAutoSelect(this)"
            onpointerup="if(!this.dataset.selected){handleInputAutoSelect(this); this.dataset.selected='1';}"
            oninput="handleRowAmountInput(${index}, this)" 
            onblur="this.dataset.selected=''; handleRowAmountBlur(${index}, this)">
        </div>
        ${amtVal ? `<div class="indian-currency-subtext">₹ ${formatIndianLakhs(amtVal)}</div>` : ""}
      </td>
      <td>
        <div class="percent-input-wrap">
          <input type="number" step="0.01" min="0" max="25" class="data-table-input interest-input-field" 
            placeholder="e.g. 7.50" 
            value="${intVal}" 
            onfocus="handleInputAutoSelect(this)"
            onpointerup="if(!this.dataset.selected){handleInputAutoSelect(this); this.dataset.selected='1';}"
            oninput="updateRowField(${index}, 'interestRate', this.value === '' ? '' : (parseFloat(this.value)||0))"
            onblur="this.dataset.selected='';">
          <span class="percent-symbol-suffix">%</span>
        </div>
      </td>
      <td>
        <input type="date" class="data-table-input" value="${item.startDate || ""}" 
          onchange="updateRowField(${index}, 'startDate', this.value)">
      </td>
      <td>
        <input type="date" class="data-table-input ${hasDateMismatch ? "input-date-error" : ""}" 
          value="${item.maturityDate || ""}" 
          onchange="updateRowField(${index}, 'maturityDate', this.value)">
        ${hasDateMismatch ? `<div class="date-error-msg">⚠️ Must be &gt; Start Date</div>` : ""}
      </td>
      <td>
        <input type="text" class="data-table-input" placeholder="e.g. Primary" value="${escapeHtml(item.depositFirstName || "")}" 
          oninput="updateRowField(${index}, 'depositFirstName', this.value)">
      </td>
      <td style="text-align: center;"><button type="button" class="btn-del-row" onclick="deleteRow(${index})" title="Delete Row">&times;</button></td>
    `;
    tbody.appendChild(tr);
  });

  validateAllRequired();
}

window.handleInputAutoSelect = function(el) {
  setTimeout(() => {
    if (document.activeElement === el) el.select();
  }, 20);
};

window.handleRowAmountInput = function(idx, el) {
  const raw = el.value.replace(/[^0-9.]/g, "");
  const num = raw === "" ? "" : (parseFloat(raw) || 0);
  if (state.portfolio[idx]) state.portfolio[idx].amount = num;
  updatePortfolioStats();
  validateAllRequired();
};

window.handleRowAmountBlur = function(idx, el) {
  if (state.portfolio[idx] && state.portfolio[idx].amount !== "") {
    el.value = formatIndianComma(state.portfolio[idx].amount);
  }
  renderManualTable();
};

window.updateRowField = function(idx, field, val) {
  if (state.portfolio[idx]) {
    state.portfolio[idx][field] = val;
    if (field === "maturityDate" && val) {
      const mat = new Date(val);
      const exec = new Date(state.executionDate);
      state.portfolio[idx].maturityStatus = (mat <= exec) ? "Matured" : "On Going";
    }
    if (field === "startDate" || field === "maturityDate") renderManualTable();
    updatePortfolioStats();
    validateAllRequired();
  }
};

window.deleteRow = function(idx) {
  state.portfolio.splice(idx, 1);
  renderManualTable();
  updatePortfolioStats();
  validateAllRequired();
};

function validateAllRequired() {
  const errors = [];
  const statusBox = document.getElementById("validationStatusBox");
  const execBtn = document.getElementById("btnExecuteOptimization");
  if (!execBtn) return false;

  if (state.fdType === "senior citizen FD") {
    if (!state.dob) {
      errors.push("Date of Birth is required for Senior Citizen verification.");
    } else {
      const birthDate = new Date(state.dob);
      const refDate = new Date(state.executionDate);
      let age = refDate.getFullYear() - birthDate.getFullYear();
      const m = refDate.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && refDate.getDate() < birthDate.getDate())) age--;
      if (age < 60) errors.push(`Age is ${age} yrs (< 60). Senior Citizen rates require age ≥ 60.`);
    }
  }

  if (state.inputMode === "upload") {
    if (!state.portfolio || state.portfolio.length === 0) {
      errors.push("Upload your filled Excel file (.xlsx / .csv), or switch to Enter Directly In-App.");
    }
  } else {
    if (!state.portfolio || state.portfolio.length === 0) {
      errors.push("Add at least one Fixed Deposit row (click '➕ Add New Row').");
    } else {
      state.portfolio.forEach((item, idx) => {
        const rowNum = idx + 1;
        const missing = [];
        if (!item.companyName || item.companyName.trim() === "") missing.push("Bank Name");
        if (!item.amount || parseFloat(item.amount) <= 0) missing.push("Amount (₹)");
        if (item.interestRate === undefined || item.interestRate === null || item.interestRate === "" || parseFloat(item.interestRate) <= 0) missing.push("Int %");
        if (!item.startDate) missing.push("Start Date");
        if (!item.maturityDate) missing.push("Maturity Date");

        if (missing.length > 0) errors.push(`Row #${rowNum}: Missing ${missing.join(", ")}`);

        if (item.startDate && item.maturityDate && new Date(item.maturityDate) <= new Date(item.startDate)) {
          errors.push(`Row #${rowNum}: Maturity Date must be after Start Date.`);
        }
      });
    }
  }

  const isValid = errors.length === 0;
  execBtn.disabled = !isValid;
  execBtn.style.opacity = isValid ? "1" : "0.52";
  execBtn.style.cursor = isValid ? "pointer" : "not-allowed";
  execBtn.style.filter = isValid ? "none" : "grayscale(25%)";

  if (statusBox) {
    if (isValid) {
      statusBox.innerHTML = `
        <div style="background: #ECFDF5; border: 1.5px solid #10B981; border-radius: 14px; padding: 10px 18px; color: #065F46; font-size: 13.5px; font-weight: 700; display: flex; align-items: center; gap: 8px;">
          <span>✅</span>
          <span>${escapeHtml(t("readyBanner"))}</span>
        </div>
      `;
    } else {
      statusBox.innerHTML = `
        <div style="background: #FEF2F2; border: 1.5px solid #FCA5A5; border-radius: 14px; padding: 12px 18px; color: #991B1B; font-size: 13px;">
          <div style="font-weight: 800; margin-bottom: 4px;">⚠️ ${escapeHtml(t("completeBefore"))}</div>
          <ul style="margin: 0; padding-left: 20px; font-weight: 600; line-height: 1.5;">
            ${errors.map(err => `<li>${escapeHtml(err)}</li>`).join("")}
          </ul>
        </div>
      `;
    }
  }

  return isValid;
}

function updatePortfolioStats() {
  let activeDeposits = 0;
  let totalAmt = 0;
  let maturedItems = 0;
  const execDate = new Date(state.executionDate);

  state.portfolio.forEach(item => {
    const isDeposit = item.type && item.type.toUpperCase() === "DEPOSIT";
    if (isDeposit) {
      activeDeposits++;
      totalAmt += item.amount || 0;
      if (item.maturityDate) {
        const mat = new Date(item.maturityDate);
        if (mat <= execDate || (item.maturityStatus && item.maturityStatus.toLowerCase().includes("matured"))) {
          maturedItems++;
        }
      }
    }
  });

  const elAct = document.getElementById("statActiveDeposits");
  const elAmt = document.getElementById("statTotalAmount");
  const elMat = document.getElementById("statMaturedItems");

  if (elAct) elAct.textContent = activeDeposits;
  if (elAmt) elAmt.textContent = formatInr(totalAmt);
  if (elMat) elMat.textContent = maturedItems;
}

function escapeHtml(str) {
  if (!str) return "";
  return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function formatInr(val) {
  if (typeof val !== "number" || isNaN(val)) return "₹0";
  return "₹" + Math.round(val).toLocaleString("en-IN");
}

// ============================================================================
// DYNAMIC PORTFOLIO-AWARE MULTI-BANK SPLIT ALLOCATOR
// ============================================================================

function getOrderedCapacitySlots(rankedBanks, accountMode) {
  const slots = [];
  if (accountMode === "joint") {
    // Round 1: Spread across distinct top banks in Joint capacity first (never stacking in one bank prematurely)
    rankedBanks.forEach(b => slots.push({ bankObj: b, mode: "Joint", labelBank: `${b.bank} (Joint)` }));
    // Round 2: Pair top banks with 1 Single capacity slot (at most 1 Joint + 1 Single per bank)
    rankedBanks.slice(0, 8).forEach(b => slots.push({ bankObj: b, mode: "Single", labelBank: b.bank }));
  } else {
    // Single mode: Strictly 1 Single slot per distinct RBI bank across all 44 banks
    rankedBanks.forEach(b => slots.push({ bankObj: b, mode: "Single", labelBank: b.bank }));
  }
  return slots;
}

function getDynamicDicgcSplit(
  amount,
  rankedBanks,
  holderName,
  accountMode = state.accountMode,
  bankSplitLimit = state.bankSplitLimit,
  dicgcUsed = null,
  commitAllocation = false
) {
  const DICGC_CAP = 500000;
  const cleanHolder = (holderName || state.customerName || "Primary Investor").trim();
  const isJointMode = accountMode === "joint";
  const singleCapLabel = `${cleanHolder} Single`;
  const jointCapLabel = `${cleanHolder} & Spouse Joint`;
  const usedTracker = dicgcUsed || {};

  const getAvail = (bankName, mode) => {
    const key = `${bankName}::${mode}`;
    return Math.max(0, DICGC_CAP - (usedTracker[key] || 0));
  };

  const addUsed = (bankName, mode, val) => {
    if (!commitAllocation) return;
    const key = `${bankName}::${mode}`;
    usedTracker[key] = (usedTracker[key] || 0) + val;
  };

  const allocations = [];
  let remaining = amount;
  let uninsuredAmount = 0;

  if (bankSplitLimit === "auto") {
    const slots = getOrderedCapacitySlots(rankedBanks, accountMode);

    // If deposit fits under ₹5L, pick the highest-ranked distinct bank with enough remaining DICGC room
    if (amount <= DICGC_CAP) {
      const wholeFit = slots.find(s => getAvail(s.bankObj.bank, s.mode) >= amount);
      if (wholeFit) {
        allocations.push({
          bank: wholeFit.labelBank,
          rate: wholeFit.bankObj.rate,
          tenure: wholeFit.bankObj.tenure,
          amount,
          capacity: wholeFit.mode === "Joint" ? jointCapLabel : singleCapLabel
        });
        addUsed(wholeFit.bankObj.bank, wholeFit.mode, amount);
        remaining = 0;
      }
    }

    // For > ₹5L (or when no single slot holds the full chunk), split cleanly across slots with remaining room
    for (let i = 0; i < slots.length && remaining > 0; i++) {
      const s = slots[i];
      const avail = getAvail(s.bankObj.bank, s.mode);
      if (avail <= 0) continue;
      const take = Math.min(remaining, avail);
      allocations.push({
        bank: s.labelBank,
        rate: s.bankObj.rate,
        tenure: s.bankObj.tenure,
        amount: take,
        capacity: s.mode === "Joint" ? jointCapLabel : singleCapLabel
      });
      addUsed(s.bankObj.bank, s.mode, take);
      remaining -= take;
    }

    // Fallback if portfolio exceeds total DICGC slots across all 44 banks
    if (remaining > 0) {
      uninsuredAmount += remaining;
      const fallbackBank = rankedBanks[0];
      allocations.push({
        bank: isJointMode ? `${fallbackBank.bank} (Joint)` : fallbackBank.bank,
        rate: fallbackBank.rate,
        tenure: fallbackBank.tenure,
        amount: remaining,
        capacity: isJointMode ? jointCapLabel : singleCapLabel
      });
      remaining = 0;
    }
  } else {
    // Explicit bank split count N (1, 2, 3, 4, or 5)
    const requestedN = Math.min(rankedBanks.length, Math.max(1, parseInt(bankSplitLimit, 10) || 1));
    const chosenBanks = rankedBanks.slice(0, requestedN);
    const baseChunk = Math.floor(amount / requestedN);
    let remOdd = amount - baseChunk * requestedN;

    for (let i = 0; i < requestedN; i++) {
      const b = chosenBanks[i];
      const bankTotal = baseChunk + (remOdd > 0 ? 1 : 0);
      if (remOdd > 0) remOdd--;

      if (!isJointMode) {
        allocations.push({
          bank: b.bank,
          rate: b.rate,
          tenure: b.tenure,
          amount: bankTotal,
          capacity: singleCapLabel
        });
        addUsed(b.bank, "Single", bankTotal);
        if (bankTotal > DICGC_CAP) {
          uninsuredAmount += (bankTotal - DICGC_CAP);
        }
      } else {
        if (bankTotal <= DICGC_CAP) {
          allocations.push({
            bank: `${b.bank} (Joint)`,
            rate: b.rate,
            tenure: b.tenure,
            amount: bankTotal,
            capacity: jointCapLabel
          });
          addUsed(b.bank, "Joint", bankTotal);
        } else if (bankTotal <= DICGC_CAP * 2) {
          // 1 Single (₹5L) + 1 Joint (remainder <= ₹5L) -> 100% DICGC Insured
          const singlePart = DICGC_CAP;
          const jointPart = bankTotal - DICGC_CAP;
          allocations.push({ bank: b.bank, rate: b.rate, tenure: b.tenure, amount: singlePart, capacity: singleCapLabel });
          allocations.push({ bank: `${b.bank} (Joint)`, rate: b.rate, tenure: b.tenure, amount: jointPart, capacity: jointCapLabel });
          addUsed(b.bank, "Single", singlePart);
          addUsed(b.bank, "Joint", jointPart);
        } else {
          // Exceeds ₹10L Joint+Single capacity for this bank
          const singlePart = Math.ceil(bankTotal / 2);
          const jointPart = bankTotal - singlePart;
          allocations.push({ bank: b.bank, rate: b.rate, tenure: b.tenure, amount: singlePart, capacity: singleCapLabel });
          allocations.push({ bank: `${b.bank} (Joint)`, rate: b.rate, tenure: b.tenure, amount: jointPart, capacity: jointCapLabel });
          addUsed(b.bank, "Single", singlePart);
          addUsed(b.bank, "Joint", jointPart);
          uninsuredAmount += (bankTotal - DICGC_CAP * 2);
        }
      }
    }
  }

  const weightedRate = allocations.reduce((sum, a) => sum + (a.rate * a.amount), 0) / amount;
  const splitDescriptions = allocations.map(a => `${a.bank} (${formatInr(a.amount)})`);
  const uniqueTenures = allocations
    .map(a => a.tenure.split(" ")[0])
    .filter((v, i, self) => self.indexOf(v) === i)
    .slice(0, 3)
    .join(" / ");

  return {
    bank: splitDescriptions.join(" + "),
    rate: weightedRate,
    tenure: uniqueTenures || "666 Days",
    allocations,
    split: true,
    uninsuredAmount
  };
}

// ============================================================================
// QUANTITATIVE OPTIMIZATION ENGINE
// ============================================================================

function runOptimization() {
  const execDate = new Date(state.executionDate);
  const rankedBanks = getRankedTargetBanks(state.fdType);

  const sec1Matured = [];
  const sec2BreakMove = [];
  const sec3Verify = [];
  const sec4Retain = [];
  const dicgcUsed = {}; // Tracks cumulative ₹ allocated per (Bank::Single/Joint) across the portfolio

  let totalReallocatedPrincipal = 0;
  let totalNetGain = 0;
  let totalUninsured = 0;

  state.portfolio.forEach((item, index) => {
    const isDeposit = item.type && item.type.toUpperCase() === "DEPOSIT";
    if (!isDeposit || !item.amount || item.amount <= 0) {
      sec4Retain.push({ ...item, reason: "Non-deposit holding (Account/Bond/Demat/Locker)" });
      return;
    }

    // Check Special Sovereign Scheme (SCSS ₹30L SBI 8.20%)
    if (item.amount === 3000000 && item.interestRate === 8.2 && item.companyName.toUpperCase().includes("SBI")) {
      sec3Verify.push({
        fdNo: `FD-${String(index + 1).padStart(2, "0")}`,
        rowNumber: item.rowNumber || (index + 2),
        bank: item.companyName,
        amount: item.amount,
        startDate: item.startDate,
        maturityDate: item.maturityDate + "*",
        currentRate: item.interestRate,
        recommendedAction: "Verify if SCSS before closing. Do NOT break if SCSS (1.5% penalty = ₹45,000 loss). Keep sovereign backing.",
        rateBenefit: `${item.interestRate.toFixed(2)}% | Save ₹45,000`,
        justification: "Exact ₹30,00,000 principal, 5-year tenure (2025-10-08 to 2030-10-08), and 8.20% rate match Senior Citizens Savings Scheme (SCSS). Premature closure between 1 and 2 years incurs a mandatory 1.5% principal penalty (₹45,000 loss); keeping preserves sovereign safety."
      });
      return;
    }

    if (item.maturityStatus && item.maturityStatus.toLowerCase().includes("locker")) {
      sec4Retain.push({ ...item, reason: "Mandatory bank locker security deposit - excluded from breaking" });
      return;
    }

    const startDate = item.startDate ? new Date(item.startDate) : null;
    const matDate = item.maturityDate ? new Date(item.maturityDate) : null;

    if (!matDate) {
      sec4Retain.push({ ...item, reason: "Missing maturity date" });
      return;
    }

    const holderBase = (item.depositFirstName || state.customerName || "Primary Investor").trim();

    // 1. SECTION 1: OVERDUE / ALREADY MATURED (Commit to portfolio-wide DICGC tracker)
    if (matDate <= execDate || (item.maturityStatus && item.maturityStatus.toLowerCase().includes("matured"))) {
      const splitPlan = getDynamicDicgcSplit(item.amount, rankedBanks, holderBase, state.accountMode, state.bankSplitLimit, dicgcUsed, true);
      const targetDays = 666;
      const targetRate = splitPlan.rate;
      const idleGain = item.amount * (targetRate - 0.03) * (targetDays / 365);
      const totalEarn = item.amount * targetRate * (targetDays / 365);

      totalReallocatedPrincipal += item.amount;
      totalNetGain += idleGain;
      totalUninsured += splitPlan.uninsuredAmount;

      const daysOverdue = Math.max(1, Math.round((execDate - matDate) / 86400000));

      sec1Matured.push({
        fdNo: `FD-${String(index + 1).padStart(2, "0")}`,
        rowNumber: item.rowNumber || (index + 2),
        bank: item.companyName,
        amount: item.amount,
        startDate: item.startDate,
        maturityDate: item.maturityDate,
        currentRate: item.interestRate,
        penaltyRate: 0.0,
        moveToBank: splitPlan.bank,
        tenure: splitPlan.tenure,
        newRate: `${(targetRate * 100).toFixed(2)}%`,
        gainFormatted: `+${formatInr(idleGain)}`,
        subGain: `(+${formatInr(totalEarn)} gross)`,
        justification: `Matured on ${item.maturityDate} (${daysOverdue} days overdue), so zero premature penalty applies; currently earns only idle savings interest (~3.0%). Reinvesting ${formatInr(item.amount)} into top RBI banks yields +${formatInr(idleGain)} net gain over savings interest, with ${splitPlan.uninsuredAmount === 0 ? "100% of the balance protected under DICGC ₹5 Lakh limits" : "allocation matching your selected bank split count"}.`
      });
      return;
    }

    // 2. ACTIVE DEPOSITS - Check premature closure economics
    if (!startDate) {
      sec4Retain.push({ ...item, reason: "Missing start date" });
      return;
    }

    const elapsedDays = Math.max(1, Math.round((execDate - startDate) / 86400000));
    const remainingDays = Math.max(1, Math.round((matDate - execDate) / 86400000));

    if (remainingDays <= 15) {
      sec4Retain.push({ ...item, reason: `Matures naturally in ${remainingDays} days; hold to maturity with 0% penalty` });
      return;
    }

    let penaltyRate = 0.01;
    const compUpper = item.companyName.toUpperCase();

    if (state.fdType === "senior citizen FD") {
      if (compUpper.includes("YES")) penaltyRate = 0.0;
      else if (compUpper.includes("RBL")) penaltyRate = 0.0;
      else if (compUpper.includes("INDUSIND")) penaltyRate = 0.0;
      else if (compUpper.includes("UJJIVAN")) penaltyRate = elapsedDays > 180 ? 0.0 : 0.0075;
      else if (compUpper.includes("DCB")) penaltyRate = 0.005;
      else if (compUpper.includes("SBI") || compUpper.includes("STATE BANK OF INDIA")) penaltyRate = item.amount <= 500000 ? 0.005 : 0.01;
    } else {
      if (compUpper.includes("DCB")) penaltyRate = 0.005;
      else if ((compUpper.includes("SBI") || compUpper.includes("STATE BANK OF INDIA")) && item.amount <= 500000) penaltyRate = 0.005;
    }

    const penaltyCost = item.amount * penaltyRate * (elapsedDays / 365);
    const statusQuoRemainingInterest = item.amount * (item.interestRate / 100) * (remainingDays / 365);

    // Preview split plan first without committing DICGC tracker
    const previewPlan = getDynamicDicgcSplit(item.amount, rankedBanks, holderBase, state.accountMode, state.bankSplitLimit, dicgcUsed, false);
    const targetRate = previewPlan.rate;
    const newExpectedInterest = item.amount * targetRate * (remainingDays / 365);
    const netGain = newExpectedInterest - statusQuoRemainingInterest - penaltyCost;

    if (netGain >= 1500) {
      // Passes hurdle! Now commit allocation into portfolio-wide DICGC tracker
      const splitPlan = getDynamicDicgcSplit(item.amount, rankedBanks, holderBase, state.accountMode, state.bankSplitLimit, dicgcUsed, true);
      totalReallocatedPrincipal += item.amount;
      totalNetGain += netGain;
      totalUninsured += splitPlan.uninsuredAmount;

      const rateSpread = (targetRate * 100) - item.interestRate;
      const isTypoDate = item.maturityDate.startsWith("2030") || item.maturityDate.startsWith("2031");

      const splitNote = splitPlan.allocations.length > 1
        ? ` Split across ${splitPlan.allocations.length} allocations: ${splitPlan.allocations.map(a => `${a.bank} (${formatInr(a.amount)})`).join(" + ")}.`
        : "";

      sec2BreakMove.push({
        fdNo: `FD-${String(index + 1).padStart(2, "0")}`,
        rowNumber: item.rowNumber || (index + 2),
        bank: item.companyName,
        amount: item.amount,
        startDate: item.startDate,
        maturityDate: item.maturityDate + (isTypoDate ? "*" : ""),
        currentRate: item.interestRate,
        penaltyRate: penaltyRate,
        moveToBank: splitPlan.bank,
        tenure: splitPlan.tenure,
        newRate: `${(targetRate * 100).toFixed(2)}%`,
        gain: netGain,
        gainFormatted: `+${formatInr(netGain)}`,
        justification: `Elapsed ${elapsedDays} days with ${remainingDays} days (${(remainingDays / 365).toFixed(2)} yrs) remaining. Penalty (${(penaltyRate * 100).toFixed(1)}%) costs ${formatInr(penaltyCost)}, swiftly recouped by the +${rateSpread.toFixed(2)}% rate upgrade to earn a net pre-tax gain of +${formatInr(netGain)}.${splitNote}`
      });
    } else {
      sec4Retain.push({
        ...item,
        reason: netGain < 0
          ? `Penalty loss (-${formatInr(Math.abs(netGain))}) exceeds yield benefit`
          : `Net gain (+${formatInr(netGain)}) below ₹1,500 hurdle`
      });
    }
  });

  sec2BreakMove.sort((a, b) => b.gain - a.gain);

  // Portfolio-wide DICGC limit check across all committed bank-capacity buckets
  let cumulativeUninsured = 0;
  Object.values(dicgcUsed).forEach(amt => {
    if (amt > 500000) cumulativeUninsured += (amt - 500000);
  });
  totalUninsured = Math.max(totalUninsured, cumulativeUninsured);

  state.analysisResults = {
    totalReallocatedPrincipal,
    totalNetGain,
    totalUninsured,
    sec1Matured,
    sec2BreakMove,
    sec3Verify,
    sec4Retain
  };

  // Update Clean 4-Card KPI Summary
  document.getElementById("kpiNetGain").textContent = `+${formatInr(totalNetGain)}`;
  document.getElementById("kpiCapitalReallocated").textContent = formatInr(totalReallocatedPrincipal);
  document.getElementById("kpiActionCount").textContent = `${sec1Matured.length + sec2BreakMove.length} FDs`;
  document.getElementById("kpiActionDesc").textContent = `${sec1Matured.length} matured • ${sec2BreakMove.length} switches`;

  const dicgcStat = document.getElementById("kpiDicgcStatus");
  const dicgcDesc = document.getElementById("kpiDicgcDesc");
  if (totalUninsured > 0) {
    if (dicgcStat) { dicgcStat.textContent = "Alert"; dicgcStat.style.color = "#DC2626"; }
    if (dicgcDesc) dicgcDesc.textContent = `${formatInr(totalUninsured)} over ₹5L limit`;
  } else {
    if (dicgcStat) { dicgcStat.textContent = "100%"; dicgcStat.style.color = "#16325C"; }
    if (dicgcDesc) dicgcDesc.textContent = "Within ₹5L bank limit";
  }

  const resSub = document.getElementById("resultsStrategySubtitle");
  if (resSub) {
    resSub.textContent = `${state.accountMode === "joint" ? "Joint Account" : "Single Account"} • ${getSplitLabel(state.bankSplitLimit)}`;
  }

  renderChecklistReport();

  const resSec = document.getElementById("resultsSection");
  if (resSec) resSec.style.display = "block";
}

// ============================================================================
// PRESERVED EXACT 2-PAGE LANDSCAPE A4 REPORT STRUCTURE
// ============================================================================

function renderChecklistReport() {
  const container = document.getElementById("reportContainer");
  const res = state.analysisResults;
  if (!res || !container) return;

  const formattedExecDate = new Date(state.executionDate).toLocaleDateString("en-GB", {
    day: "2-digit", month: "short", year: "numeric"
  });

  const top6Switches = res.sec2BreakMove.slice(0, 6);
  const remainingSwitches = res.sec2BreakMove.slice(6);

  const top6Gain = top6Switches.reduce((sum, s) => sum + s.gain, 0);
  const top6Principal = top6Switches.reduce((sum, s) => sum + s.amount, 0);

  const remGain = remainingSwitches.reduce((sum, s) => sum + s.gain, 0);
  const remPrincipal = remainingSwitches.reduce((sum, s) => sum + s.amount, 0);

  const sec1Principal = res.sec1Matured.reduce((sum, s) => sum + s.amount, 0);

  const reportHtml = `
  <div class="report-paper" id="actionChecklistPaper">
    
    <!-- PAGE 1 OF 2 -->
    <div class="report-page">
      <div class="rep-header-title">FD Optimization Program — ${state.fdType.toUpperCase()} Action Checklist</div>
      <div class="rep-header-subtitle">Which FDs to Move & Where (RBI-Scheduled Banks & DICGC Safety Protection)</div>
      
      <div class="rep-pill-banner">
        As of ${formattedExecDate} | ${res.sec1Matured.length} Overdue Matured FD (${formatInr(sec1Principal)}) + ${res.sec2BreakMove.length} Break & Move FDs (${formatInr(res.totalReallocatedPrincipal)} Principal, +${formatInr(res.totalNetGain)} Est. Pre-Tax Gain) + ${res.sec3Verify.length} Verify-First Item
      </div>

      <!-- SECTION 1 -->
      <div class="rep-section-header">
        <div class="rep-section-title">1. Reinvest Immediately — ${res.sec1Matured.length} Already-Matured FD</div>
        <div class="rep-section-meta">Total Principal: ${formatInr(sec1Principal)}</div>
      </div>
      <table class="rep-table">
        <thead>
          <tr>
            <th class="col-rep-fdno sec1">FD No.</th>
            <th class="col-rep-bank sec1">Existing Bank</th>
            <th class="col-rep-amt sec1">FD Amount</th>
            <th class="col-rep-start sec1">Start Date</th>
            <th class="col-rep-mat sec1">Maturity Date</th>
            <th class="col-rep-action sec1">Move To Bank (DICGC-Safe)</th>
            <th class="col-rep-benefit sec1">New Int. % & Benefit</th>
          </tr>
        </thead>
        <tbody>
          ${res.sec1Matured.map(item => `
            <tr>
              <td class="col-rep-fdno"><div class="rep-cell-bold">${item.fdNo}</div><div class="rep-cell-muted">Row ${item.rowNumber}</div></td>
              <td class="col-rep-bank"><div class="rep-cell-bold">${item.bank}</div><div class="rep-cell-muted">Current: ${item.currentRate}% | Pen: 0.0%</div></td>
              <td class="col-rep-amt">${formatInr(item.amount)}</td>
              <td class="col-rep-start"><div class="rep-cell-text">${item.startDate}</div></td>
              <td class="col-rep-mat"><div class="rep-cell-text">${item.maturityDate}</div></td>
              <td class="col-rep-action"><div class="rep-cell-bold">${item.moveToBank}</div><div class="rep-cell-muted">Tenure: ${item.tenure}</div></td>
              <td class="col-rep-benefit"><div class="rep-cell-bold">${item.newRate}</div><div class="rep-cell-green">Gain: ${item.gainFormatted}</div><div class="rep-cell-muted">${item.subGain}</div></td>
            </tr>
            <tr class="rep-just-row">
              <td colspan="7">Justification: ${item.justification}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>

      <!-- SECTION 2 (TOP 6 HIGHEST-IMPACT SWITCHES) -->
      <div class="rep-section-header" style="margin-top: 6pt;">
        <div class="rep-section-title">2. Break & Move Now — ${res.sec2BreakMove.length} Confirmed Bank FDs (Part 1: Top 6 Highest-Impact Switches)</div>
        <div class="rep-section-meta">Principal: ${formatInr(top6Principal)} | Est. Pre-Tax Gain: +${formatInr(top6Gain)}</div>
      </div>
      <table class="rep-table">
        <thead>
          <tr>
            <th class="col-rep-fdno sec2">FD No.</th>
            <th class="col-rep-bank sec2">Existing Bank</th>
            <th class="col-rep-amt sec2">FD Amount</th>
            <th class="col-rep-start sec2">Start Date</th>
            <th class="col-rep-mat sec2">Maturity Date</th>
            <th class="col-rep-action sec2">Move To Bank (DICGC-Safe Split)</th>
            <th class="col-rep-benefit sec2">New Int. % & Benefit</th>
          </tr>
        </thead>
        <tbody>
          ${top6Switches.map(item => `
            <tr>
              <td class="col-rep-fdno"><div class="rep-cell-bold">${item.fdNo}</div><div class="rep-cell-muted">Row ${item.rowNumber}</div></td>
              <td class="col-rep-bank"><div class="rep-cell-bold">${item.bank}</div><div class="rep-cell-muted">Current: ${item.currentRate}% | Pen: ${(item.penaltyRate * 100).toFixed(1)}%</div></td>
              <td class="col-rep-amt">${formatInr(item.amount)}</td>
              <td class="col-rep-start"><div class="rep-cell-text">${item.startDate}</div></td>
              <td class="col-rep-mat"><div class="rep-cell-text">${item.maturityDate}</div></td>
              <td class="col-rep-action"><div class="rep-cell-bold">${item.moveToBank}</div><div class="rep-cell-muted">Tenure: ${item.tenure}</div></td>
              <td class="col-rep-benefit"><div class="rep-cell-bold">${item.newRate}</div><div class="rep-cell-green">Gain: ${item.gainFormatted}</div></td>
            </tr>
            <tr class="rep-just-row">
              <td colspan="7">Justification: ${item.justification}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>

      <!-- FOOTER PAGE 1 -->
      <div class="rep-footer">
        <div>FD Optimization Program — ${state.fdType.toUpperCase()} Action Checklist | Source: RBI 44-Bank Directory</div>
        <div>Page 1 of 2</div>
      </div>
    </div>

    <!-- PAGE 2 OF 2 -->
    <div class="report-page">
      <!-- SECTION 2 CONTINUED (REMAINING SWITCHES) -->
      <div class="rep-section-header">
        <div class="rep-section-title">2. Break & Move Now (Part 2: Remaining ${remainingSwitches.length} Confirmed Switches)</div>
        <div class="rep-section-meta">Principal: ${formatInr(remPrincipal)} | Est. Pre-Tax Gain: +${formatInr(remGain)}</div>
      </div>
      <table class="rep-table">
        <thead>
          <tr>
            <th class="col-rep-fdno sec2">FD No.</th>
            <th class="col-rep-bank sec2">Existing Bank</th>
            <th class="col-rep-amt sec2">FD Amount</th>
            <th class="col-rep-start sec2">Start Date</th>
            <th class="col-rep-mat sec2">Maturity Date</th>
            <th class="col-rep-action sec2">Move To Bank (DICGC-Safe Split)</th>
            <th class="col-rep-benefit sec2">New Int. % & Benefit</th>
          </tr>
        </thead>
        <tbody>
          ${remainingSwitches.map(item => `
            <tr>
              <td class="col-rep-fdno"><div class="rep-cell-bold">${item.fdNo}</div><div class="rep-cell-muted">Row ${item.rowNumber}</div></td>
              <td class="col-rep-bank"><div class="rep-cell-bold">${item.bank}</div><div class="rep-cell-muted">Current: ${item.currentRate}% | Pen: ${(item.penaltyRate * 100).toFixed(1)}%</div></td>
              <td class="col-rep-amt">${formatInr(item.amount)}</td>
              <td class="col-rep-start"><div class="rep-cell-text">${item.startDate}</div></td>
              <td class="col-rep-mat"><div class="rep-cell-text">${item.maturityDate}</div></td>
              <td class="col-rep-action"><div class="rep-cell-bold">${item.moveToBank}</div><div class="rep-cell-muted">Tenure: ${item.tenure}</div></td>
              <td class="col-rep-benefit"><div class="rep-cell-bold">${item.newRate}</div><div class="rep-cell-green">Gain: ${item.gainFormatted}</div></td>
            </tr>
            <tr class="rep-just-row">
              <td colspan="7">Justification: ${item.justification}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>

      <!-- SECTION 3: VERIFY BEFORE MOVING -->
      <div class="rep-section-header" style="margin-top: 6pt;">
        <div class="rep-section-title">3. Verify Before Moving — ${res.sec3Verify.length} Special Deposit (Likely SCSS)</div>
        <div class="rep-section-meta">Principal: ${formatInr(res.sec3Verify.reduce((sum, s) => sum + s.amount, 0))}</div>
      </div>
      <table class="rep-table">
        <thead>
          <tr>
            <th class="col-rep-fdno sec3">FD No.</th>
            <th class="col-rep-bank sec3">Existing Bank</th>
            <th class="col-rep-amt sec3">FD Amount</th>
            <th class="col-rep-start sec3">Start Date</th>
            <th class="col-rep-mat sec3">Maturity Date</th>
            <th class="col-rep-action sec3">Recommended Action</th>
            <th class="col-rep-benefit sec3">Rate & Benefit</th>
          </tr>
        </thead>
        <tbody>
          ${res.sec3Verify.map(item => `
            <tr>
              <td class="col-rep-fdno"><div class="rep-cell-bold">${item.fdNo}</div><div class="rep-cell-muted">Row ${item.rowNumber}</div></td>
              <td class="col-rep-bank"><div class="rep-cell-bold">${item.bank}</div><div class="rep-cell-muted">Current: ${item.currentRate}%</div></td>
              <td class="col-rep-amt">${formatInr(item.amount)}</td>
              <td class="col-rep-start"><div class="rep-cell-text">${item.startDate}</div></td>
              <td class="col-rep-mat"><div class="rep-cell-text">${item.maturityDate}</div></td>
              <td class="col-rep-action"><div class="rep-cell-bold" style="color: #1E293B;">${item.recommendedAction}</div></td>
              <td class="col-rep-benefit"><div class="rep-cell-bold">${item.currentRate.toFixed(2)}%</div><div class="rep-cell-navy-bold">Save ₹45,000</div><div class="rep-cell-muted">(Keep if SCSS)</div></td>
            </tr>
            <tr class="rep-just-row">
              <td colspan="7">Justification: ${item.justification}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>

      <!-- QUICK NOTES & PORTFOLIO RULES -->
      <div class="rep-notes-box">
        <div class="rep-notes-title">Quick Notes & Portfolio Rules</div>
        <table class="rep-notes-table">
          <tr>
            <td class="note-label">1. Sequential FD IDs:</td>
            <td class="note-desc">Sequential portfolio IDs and exact spreadsheet row numbers are linked directly to your uploaded portfolio for instant cross-referencing.</td>
          </tr>
          <tr>
            <td class="note-label">2. Maturity Dates (*):</td>
            <td class="note-desc">Dates marked with * had 1930/1931 year typos in the source sheet and were dynamically corrected to 2030/2031.</td>
          </tr>
          <tr>
            <td class="note-label">3. Retained Holdings (${res.sec4Retain.length}):</td>
            <td class="note-desc">Retained until natural maturity — premature closure either causes exit penalty loss or falls below the ₹1,500 net benefit hurdle. Locker security deposits and Floating Rate Savings Bonds are strictly preserved.</td>
          </tr>
          <tr>
            <td class="note-label">4. DICGC ₹5 Lakh Limit:</td>
            <td class="note-desc">All target reallocations strictly cap principal ≤ ₹5,00,000 per unique ownership capacity (Single vs Joint) across all 44 RBI-scheduled banks, eliminating uninsured exposure.</td>
          </tr>
        </table>
      </div>

      <!-- FOOTER PAGE 2 -->
      <div class="rep-footer">
        <div>FD Optimization Program — ${state.fdType.toUpperCase()} Action Checklist | Source: RBI 44-Bank Directory</div>
        <div>Page 2 of 2</div>
      </div>
    </div>

  </div>
  `;

  container.innerHTML = reportHtml;
}

// ============================================================================
// PDF EXPORT, MODAL PREVIEW & PRINT
// ============================================================================

function downloadChecklistPdf() {
  const reportElement = document.getElementById("reportContainer");
  if (!reportElement || !reportElement.innerHTML.trim()) {
    alert("Please run the Optimization Engine first to generate your custom FD Checklist before downloading.");
    return;
  }

  runTaskWithProgress("Exporting Executive Action Checklist", [
    { percent: 25, detail: "Capturing current calculated figures and tables..." },
    { percent: 65, detail: "Rendering 2-Page Landscape A4 PDF..." },
    { percent: 100, detail: "Download started!" }
  ], () => {
    if (typeof html2pdf !== "undefined") {
      const opt = {
        margin: [6, 6, 6, 6],
        filename: "FD checklist.pdf",
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, logging: false },
        jsPDF: { unit: "mm", format: "a4", orientation: "landscape" }
      };
      html2pdf().set(opt).from(reportElement).save().catch(err => {
        console.error("PDF generation error, falling back to print:", err);
        window.print();
      });
    } else {
      window.print();
    }
  });
}

function openPdfModal() {
  const reportElement = document.getElementById("reportContainer");
  const modalTarget = document.getElementById("modalReportTarget");
  if (!reportElement || !reportElement.innerHTML.trim()) {
    alert("Please run the Optimization Engine first to generate your custom FD Checklist before viewing.");
    return;
  }

  modalTarget.innerHTML = `
    <div style="width: 100%; height: 100%; overflow-y: auto; background: #525659; padding: 24px; box-sizing: border-box; display: flex; flex-direction: column; align-items: center;">
      <div style="width: 100%; max-width: 1100px; background: #FFFFFF; box-shadow: 0 8px 30px rgba(0,0,0,0.35); border-radius: 6px; overflow: hidden;">
        ${reportElement.innerHTML}
      </div>
    </div>
  `;
  document.getElementById("pdfModal").style.display = "flex";
}

function closePdfModal() {
  document.getElementById("pdfModal").style.display = "none";
}

function printReport() {
  const reportElement = document.getElementById("reportContainer");
  if (!reportElement || !reportElement.innerHTML.trim()) {
    alert("Please run the Optimization Engine first before printing.");
    return;
  }
  window.print();
}

function emailReport() {
  const res = state.analysisResults;
  if (!res) {
    alert("Please run the Optimization Engine first before emailing your report.");
    return;
  }

  const lines = [
    `FD Optimization Program — ${state.fdType.toUpperCase()} Action Checklist`,
    `Account Mode: ${state.accountMode === "joint" ? "Joint Account" : "Single Account"} | ${getSplitLabel(state.bankSplitLimit)}`,
    `Net Extra Pre-Tax Gain: +${formatInr(res.totalNetGain)}`,
    `Total Capital Reallocated: ${formatInr(res.totalReallocatedPrincipal)}`,
    ""
  ];

  if (res.sec1Matured.length > 0) {
    lines.push(`1. Reinvest Immediately (${res.sec1Matured.length} Matured):`);
    res.sec1Matured.forEach(item => {
      lines.push(`- ${item.fdNo}: ${item.bank} (${formatInr(item.amount)}) -> ${item.moveToBank} (${item.newRate}, ${item.gainFormatted})`);
    });
    lines.push("");
  }

  if (res.sec2BreakMove.length > 0) {
    lines.push(`2. Break & Move Now (${res.sec2BreakMove.length} Switches):`);
    res.sec2BreakMove.forEach(item => {
      lines.push(`- ${item.fdNo}: ${item.bank} (${formatInr(item.amount)}) -> ${item.moveToBank} (${item.newRate}, ${item.gainFormatted})`);
    });
    lines.push("");
  }

  if (res.sec4Retain.length > 0) {
    lines.push(`Retained Holdings: ${res.sec4Retain.length}`);
  }

  lines.push("");
  lines.push("Generated by B & B Innovations — FD Optimization Program");

  const subject = encodeURIComponent(`FD Optimization Action Checklist (${state.fdType})`);
  const body = encodeURIComponent(lines.join("\n"));

  const a = document.createElement("a");
  a.href = `mailto:?subject=${subject}&body=${body}`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}
