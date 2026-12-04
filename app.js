/**
 * FD Optimization Program - Core Application Logic
 * RBI-Scheduled Banks, Background CRISIL/CAR Strength Scoring & DICGC Optimization Engine
 */

function getTodayLocalIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// Application State
const state = {
  language: "en",
  fdType: "senior citizen FD",
  dob: "1962-08-14",
  customerName: "",
  accountMode: "single", // "single" | "joint"
  bankSplitLimit: "auto", // "auto" | "1" | "2" | "3" | "4" | "5"
  executionDate: getTodayLocalIso(),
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
    modalWhatAppDoesHeading: "What This App Does For You",
    simpleHeading: "💡 What This App Does (In Simple Words)",
    welcomeHeadline: "Earn more interest on your Fixed Deposits safely — without the guesswork.",
    simpleText: "Earn higher interest on your Fixed Deposits with peace of mind. Upload our Excel template or enter your FDs below — this app automatically picks the safest, highest-paying Indian banks and splits large deposits within ₹5 Lakh government insurance limits.",
    legalEdu: "<strong>Educational Guidance:</strong> Results are for guidance only. Always verify live rates and terms directly with your bank before breaking or opening an FD.",
    legalPrivacy: "<strong>100% Private:</strong> Never enter real bank account numbers. All calculations run strictly inside your browser.",
    chkAcceptLabel: "I have read and accept the verification requirement and disclaimer above, and take full responsibility for my decisions.",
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
    hintAutoJoint: "Uses top RBI banks (up to ₹10L per bank via Single + Joint) within DICGC limits.",
    hintAutoSingle: "Uses top RBI banks (up to ₹5L per bank in Single mode) for 100% DICGC safety.",
    hintFixedN: "Distributes across your top {n} bank(s) (DICGC limit: ₹{cap} Lakhs).",
    ageEligible: "🎂 Age: {age} Years | Senior Citizen Eligible",
    ageResident: "🎂 Age: {age} Years | General Resident (< 60 yrs)",
    ageWarn: "⚠️ Age: {age} Yrs (< 60). Senior rates require age ≥ 60.",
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
    kpiFdsSuffix: "{count} FDs",
    kpiMaturedSwitches: "{matured} matured • {switches} switches",
    kpiDicgcSafe: "Within ₹5L bank limit",
    kpiDicgcOver: "{amt} over ₹5L limit",
    kpiAlert: "Alert",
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
    completeBefore: "Complete before running:",
    // Report translations
    repTitle: "FD Optimization Program — {category} Action Checklist",
    repSubtitle: "Which FDs to Move & Where (RBI-Scheduled Banks & DICGC Safety Protection)",
    repBannerSummary: "As of {date} | {sec1Count} Matured FD ({sec1Amt}) + {sec2Count} Break & Move FDs ({sec2Amt}, +{gain} Est. Pre-Tax Gain) + {sec3Count} Verify-First Item",
    repSec1Title: "1. Reinvest Immediately — {count} Already-Matured FD(s)",
    repSec2PartTitle: "2. Break & Move Now — {total} Confirmed Bank FD(s) (Part {part}: Priority Switches)",
    repSec2ContTitle: "2. Break & Move Now (Part {part}: Remaining {count} Confirmed Switch(es))",
    repSec2SingleTitle: "2. Break & Move Now — {total} Confirmed Bank FD(s)",
    repSec3Title: "3. Verify Before Moving — {count} Special Deposit (Likely SCSS)",
    repTotalPrincipal: "Total Principal: {amt}",
    repPrincipalEstGain: "Principal: {amt} | Est. Pre-Tax Gain: +{gain}",
    thRepFdNo: "FD No.",
    thRepBank: "Existing Bank",
    thRepAmt: "FD Amount",
    thRepStart: "Start Date",
    thRepMat: "Maturity Date",
    thRepActionMove: "Move To Bank (DICGC-Safe Split)",
    thRepActionRec: "Recommended Action",
    thRepBenefit: "New Int. % & Benefit",
    thRepRateBenefit: "Rate & Benefit",
    lblRow: "Row {row}",
    lblCurrent: "Current: {rate}%",
    lblPen: "Pen: {pen}%",
    lblTenure: "Tenure: {tenure}",
    lblGain: "Gain: {gain}",
    lblGross: "(+{gross} gross)",
    lblJustification: "Justification:",
    lblSave45k: "Save ₹45,000",
    lblKeepIfScss: "(Keep if SCSS)",
    jointSuffix: " (Joint)",
    repNotesTitle: "Quick Notes & Portfolio Rules",
    note1Label: "1. Sequential FD IDs:",
    note1Desc: "Sequential portfolio IDs and exact spreadsheet row numbers are linked directly to your uploaded portfolio for instant cross-referencing.",
    note2Label: "2. Maturity Dates (*):",
    note2Desc: "Dates marked with * had 1930/1931 year typos in the source sheet and were dynamically corrected to 2030/2031.",
    note3Label: "3. Retained Holdings ({count}):",
    note3Desc: "Retained until natural maturity — premature closure either causes exit penalty loss or falls below the ₹1,500 net benefit hurdle. Locker security deposits and Floating Rate Savings Bonds are strictly preserved.",
    note4Label: "4. DICGC ₹5 Lakh Limit:",
    note4Desc: "All target reallocations strictly cap principal ≤ ₹5,00,000 per unique ownership capacity (Single vs Joint) across all 44 RBI-scheduled banks, eliminating uninsured exposure.",
    repFooterSource: "FD Optimization Program — {category} Action Checklist | Source: RBI 44-Bank Directory",
    repPageOf: "Page {current} of {total}",
    justMatured: "Matured on {matDate} ({days} days overdue), so 0% premature penalty applies (currently earning ~3.0% savings rate). Reinvesting {amt} into top RBI banks yields +{gain} net extra gain over savings interest, with {safety}.",
    justSafetyFull: "100% DICGC protection within ₹5 Lakh limits",
    justSafetySplit: "allocation matching your selected bank split count",
    justSwitch: "Elapsed {elapsed} days with {remDays} days ({remYrs} yrs) remaining. Penalty ({pen}%) costs {penCost}, swiftly recouped by +{spread}% rate upgrade for +{gain} net pre-tax gain.{splitNote}",
    justSplitAddon: " Split across {count} allocations: {details}.",
    justScssAction: "Verify if SCSS before closing. Do NOT break if SCSS (1.5% penalty = ₹45,000 loss). Keep sovereign backing.",
    justScssBody: "Exact ₹30,00,000 principal, 5-year tenure (2025-10-08 to 2030-10-08), and 8.20% rate match Senior Citizens Savings Scheme (SCSS). Premature closure incurs a mandatory 1.5% penalty (₹45,000 loss); keeping preserves sovereign safety.",
    emailAccountLine: "Account Mode: {mode} | {split}",
    emailNetGain: "Net Extra Pre-Tax Gain: +{gain}",
    emailTotalCap: "Total Capital Reallocated: {amt}",
    emailRetained: "Retained Holdings: {count}",
    emailGeneratedBy: "Generated by BB Innovators — FD Optimization Program"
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
    simpleText: "मन की शांति के साथ अपनी एफडी पर अधिक ब्याज पाएं। हमारा एक्सेल टेम्पलेट अपलोड करें या नीचे अपनी एफडी दर्ज करें — यह ऐप सबसे सुरक्षित और अधिक ब्याज देने वाले भारतीय बैंकों को चुनता है और ₹5 लाख के सरकारी बीमा नियम के अनुसार राशि को बांटता है।",
    legalEdu: "<strong>शैक्षिक मार्गदर्शन:</strong> परिणाम केवल मार्गदर्शन के लिए हैं। एफडी तोड़ने या खोलने से पहले बैंक से लाइव दरें अवश्य जांचें।",
    legalPrivacy: "<strong>100% निजी:</strong> कभी भी असली बैंक खाता नंबर दर्ज न करें। सारी गणना आपके ब्राउज़र में होती है।",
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
    hintAutoJoint: "डीआईसीजीसी सीमा के भीतर शीर्ष आरबीआई बैंकों (सिंगल + जॉइंट में ₹10 लाख प्रति बैंक) का उपयोग करता है।",
    hintAutoSingle: "100% डीआईसीजीसी सुरक्षा के लिए शीर्ष आरबीआई बैंकों (₹5 लाख प्रति बैंक) का उपयोग करता है।",
    hintFixedN: "शीर्ष {n} बैंक(बैंकों) में बांटता है (डीआईसीजीसी सीमा: ₹{cap} लाख)।",
    ageEligible: "🎂 आयु: {age} वर्ष | सीनियर सिटिज़न पात्र",
    ageResident: "🎂 आयु: {age} वर्ष | सामान्य निवासी (< 60 वर्ष)",
    ageWarn: "⚠️ आयु: {age} वर्ष (< 60)। सीनियर दरों के लिए आयु ≥ 60 आवश्यक है।",
    sec2Title: "2. आपकी फिक्स्ड डिपॉज़िट (FD)",
    sec2Subtitle: "एक्सेल फ़ाइल अपलोड करें, टेम्पलेट डाउनलोड करें, या नीचे सीधे दर्ज करें",
    optUploadTitle: "📂 एक्सेल फ़ाइल अपलोड करें",
    optUploadDesc: "मौजूदा फ़ाइल अपलोड करें या टेम्पलेट डाउनलोड करें",
    optManualTitle: "✍️ ऐप में सीधे दर्ज करें",
    optManualDesc: "स्क्रीन पर एक-एक करके एफडी जोड़ें",
    badgeReady: "✅ तैयार",
    btnUploadFileShort: "📂 फ़ाइल अपलोड करें",
    btnRemoveFile: "🗑️ हटाएं",
    dropzoneHint: "<strong>\"एक्सेल फ़ाइल अपलोड करें\" पर क्लिक करें या फ़ाइल यहाँ खींचें</strong> (.xlsx, .xls, .csv)",
    btnUploadExcel: "📂 एक्सेल फ़ाइल अपलोड करें",
    privacyLine: "🔒 100% निजी — आपके ब्राउज़र में संसाधित। असली खाता संख्या न डालें।",
    manualPrivacyHint: "🔒 खाता संख्या गुप्त रखें — बैंक, राशि, ब्याज दर और तिथियां दर्ज करें।",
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
    kpiFdsSuffix: "{count} एफडी",
    kpiMaturedSwitches: "{matured} परिपक्व • {switches} बदलाव",
    kpiDicgcSafe: "₹5 लाख बैंक सीमा के भीतर",
    kpiDicgcOver: "₹5 लाख सीमा से {amt} अधिक",
    kpiAlert: "चेतावनी",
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
    choiceOpt1Desc: "अपने डिवाइस से Excel (.xlsx/.xls) या CSV फ़ाइल चुनें",
    choiceOpt2Title: "टेम्पलेट डाउनलोड करें, भरें और फिर अपलोड करें",
    choiceOpt2Desc: "खाली एक्सेल टेम्पलेट डाउनलोड करें, एफडी भरें, सहेजें और अपलोड करें",
    tplDoneTitle: "✅ टेम्पलेट डाउनलोड हो गया (FD_Portfolio_Template.xlsx)",
    tplDoneDesc: "डाउनलोड की गई फ़ाइल खोलें, अपनी एफडी भरें, सहेजें और नीचे क्लिक करके अपलोड करें।",
    btnUploadFilled: "📂 भरी हुई एक्सेल फ़ाइल अपलोड करें",
    btnFillLater: "बाद में भरें",
    pdfModalTitle: "📑 एफडी चेकलिस्ट — PDF पूर्वावलोकन",
    readyBanner: "तैयार! अपनी एफडी चेकलिस्ट बनाने के लिए नीचे क्लिक करें।",
    completeBefore: "आगे बढ़ने से पहले पूरा करें:",
    repTitle: "एफडी ऑप्टिमाइज़ेशन प्रोग्राम — {category} कार्य चेकलिस्ट",
    repSubtitle: "कौन सी एफडी बदलें और कहाँ लगाएं (आरबीआई बैंक और डीआईसीजीसी सुरक्षा)",
    repBannerSummary: "दिनांक {date} तक | {sec1Count} परिपक्व एफडी ({sec1Amt}) + {sec2Count} तोड़ें और बदलें एफडी ({sec2Amt}, +{gain} अनुमानित लाभ) + {sec3Count} जांचने योग्य जमा",
    repSec1Title: "1. तुरंत पुनर्निवेश करें — {count} पहले से परिपक्व एफडी",
    repSec2PartTitle: "2. अभी तोड़ें और स्थानांतरित करें — {total} पक्की एफडी (भाग {part}: मुख्य बदलाव)",
    repSec2ContTitle: "2. अभी तोड़ें और स्थानांतरित करें (भाग {part}: शेष {count} बदलाव)",
    repSec2SingleTitle: "2. अभी तोड़ें और स्थानांतरित करें — {total} पक्की एफडी",
    repSec3Title: "3. बदलने से पहले जांचें — {count} विशेष जमा (संभावित SCSS)",
    repTotalPrincipal: "कुल मूलधन: {amt}",
    repPrincipalEstGain: "मूलधन: {amt} | अनुमानित लाभ: +{gain}",
    thRepFdNo: "एफडी क्र.",
    thRepBank: "मौजूदा बैंक",
    thRepAmt: "एफडी राशि",
    thRepStart: "शुरू तिथि",
    thRepMat: "परिपक्वता तिथि",
    thRepActionMove: "नया बैंक (डीआईसीजीसी-सुरक्षित)",
    thRepActionRec: "सुझाई गई कार्रवाई",
    thRepBenefit: "नई दर % और लाभ",
    thRepRateBenefit: "दर और लाभ",
    lblRow: "पंक्ति {row}",
    lblCurrent: "वर्तमान: {rate}%",
    lblPen: "जुर्माना: {pen}%",
    lblTenure: "अवधि: {tenure}",
    lblGain: "लाभ: {gain}",
    lblGross: "(+{gross} कुल)",
    lblJustification: "विवरण:",
    lblSave45k: "₹45,000 बचाएं",
    lblKeepIfScss: "(SCSS हो तो रखें)",
    jointSuffix: " (जॉइंट)",
    repNotesTitle: "महत्वपूर्ण नोट्स और पोर्टफोलियो नियम",
    note1Label: "1. क्रमबद्ध एफडी आईडी:",
    note1Desc: "प्रत्येक एफडी आईडी और स्प्रेडशीट पंक्ति संख्या आपकी अपलोड फ़ाइल से सीधे जुड़ी है।",
    note2Label: "2. परिपक्वता तिथियाँ (*):",
    note2Desc: "* चिह्नित तिथियों में स्रोत शीट के 1930/1931 वर्ष टाइपिंग दोष को 2030/2031 में सुधारा गया है।",
    note3Label: "3. सुरक्षित रखी गई एफडी ({count}):",
    note3Desc: "परिपक्वता तक रखी गईं — समयपूर्व निकासी से जुर्माना हानि होती या शुद्ध लाभ ₹1,500 से कम था। लॉकर जमा और बॉन्ड सुरक्षित रखे गए हैं।",
    note4Label: "4. डीआईसीजीसी ₹5 लाख सीमा:",
    note4Desc: "सभी 44 आरबीआई बैंकों में प्रति खाता स्वामित्व मूलधन ≤ ₹5,00,000 तक सीमित रखा गया है।",
    repFooterSource: "एफडी ऑप्टिमाइज़ेशन प्रोग्राम — {category} चेकलिस्ट | स्रोत: आरबीआई 44-बैंक निर्देशिका",
    repPageOf: "पृष्ठ {current} / {total}",
    justMatured: "{matDate} को परिपक्व ({days} दिन अधिक), अतः 0% जुर्माना (अभी ~3.0% बचत ब्याज)। शीर्ष आरबीआई बैंकों में {amt} पुनर्निवेश करने से +{gain} अतिरिक्त शुद्ध लाभ और {safety} मिलती है।",
    justSafetyFull: "₹5 लाख सीमा के भीतर 100% डीआईसीजीसी सुरक्षा",
    justSafetySplit: "चयनित बैंक विभाजन के अनुसार आवंटन",
    justSwitch: "{elapsed} दिन पूरे, {remDays} दिन ({remYrs} वर्ष) शेष। जुर्माना ({pen}%) लागत {penCost}, +{spread}% अधिक ब्याज से तुरंत वसूल होकर +{gain} शुद्ध कर-पूर्व लाभ।{splitNote}",
    justSplitAddon: " {count} भागों में विभाजित: {details}।",
    justScssAction: "बंद करने से पहले जांचें कि यह SCSS तो नहीं। SCSS होने पर न तोड़ें (1.5% जुर्माना = ₹45,000 हानि)।",
    justScssBody: "₹30,00,000 मूलधन, 5 वर्ष अवधि (2025-10-08 से 2030-10-08) और 8.20% दर SCSS से मेल खाती है। समयपूर्व बंद करने पर 1.5% जुर्माना (₹45,000 हानि) लगेगा।",
    emailAccountLine: "खाता मोड: {mode} | {split}",
    emailNetGain: "शुद्ध अतिरिक्त लाभ: +{gain}",
    emailTotalCap: "कुल पुनर्निवेशित पूंजी: {amt}",
    emailRetained: "सुरक्षित रखी गई जमा: {count}",
    emailGeneratedBy: "BB Innovators द्वारा जनित — एफडी ऑप्टिमाइज़ेशन प्रोग्राम"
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
    hintAutoJoint: "DICGC പരിധിക്കുള്ളിൽ മികച്ച RBI ബാങ്കുകൾ (സിംഗിൾ + ജോയിന്റ് വഴി ബാങ്കിന് ₹10 ലക്ഷം വരെ) ഉപയോഗിക്കുന്നു.",
    hintAutoSingle: "100% DICGC സുരക്ഷയ്ക്കായി മികച്ച RBI ബാങ്കുകൾ (സിംഗിൾ മോഡിൽ ബാങ്കിന് ₹5 ലക്ഷം വരെ) ഉപയോഗിക്കുന്നു.",
    hintFixedN: "മികച്ച {n} ബാങ്കുകളിലായി വിഭജിക്കുന്നു (DICGC പരിധി: ₹{cap} ലക്ഷം).",
    ageEligible: "🎂 പ്രായം: {age} വയസ്സ് | സീനിയർ സിറ്റിസൺ ആനുകൂല്യത്തിന് അർഹം",
    ageResident: "🎂 പ്രായം: {age} വയസ്സ് | സാധാരണ നിക്ഷേപകൻ (< 60 വയസ്സ്)",
    ageWarn: "⚠️ പ്രായം: {age} വയസ്സ് (< 60). സീനിയർ നിരക്കുകൾക്ക് 60 വയസ്സ് വേണം.",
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
    privacyLine: "🔒 100% സുരക്ഷിതം — യഥാർത്ഥ അക്കൗണ്ട് നമ്പറുകൾ നൽകരുത്.",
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
    kpiFdsSuffix: "{count} എഫ്‌ഡികൾ",
    kpiMaturedSwitches: "{matured} കാലാവധി കഴിഞ്ഞത് • {switches} മാറ്റങ്ങൾ",
    kpiDicgcSafe: "₹5 ലക്ഷം ബാങ്ക് പരിധിക്കുള്ളിൽ",
    kpiDicgcOver: "₹5 ലക്ഷം പരിധിക്ക് മുകളിൽ {amt}",
    kpiAlert: "മുന്നറിയിപ്പ്",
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
    completeBefore: "തുടരുന്നതിന് മുമ്പ് പൂർത്തിയാക്കുക:",
    repTitle: "എഫ്‌ഡി ഒപ്റ്റിമൈസേഷൻ പ്രോഗ്രാം — {category} കർമ്മ ചെക്ക്‌ലിസ്റ്റ്",
    repSubtitle: "ഏതൊക്കെ എഫ്‌ഡികൾ മാറ്റണം, എവിടേക്ക് മാറ്റണം (ആർബിഐ ബാങ്കുകളും DICGC സുരക്ഷയും)",
    repBannerSummary: "{date} പ്രകാരം | {sec1Count} കാലാവധി കഴിഞ്ഞ എഫ്‌ഡി ({sec1Amt}) + {sec2Count} മാറ്റി നിക്ഷേപിക്കാവുന്നവ ({sec2Amt}, +{gain} ഏകദേശ അധിക ലാഭം) + {sec3Count} പരിശോധിക്കേണ്ടത്",
    repSec1Title: "1. ഉടൻ പുനർനിക്ഷേപിക്കുക — {count} കാലാവധി കഴിഞ്ഞ എഫ്‌ഡി",
    repSec2PartTitle: "2. ഇപ്പോൾ പിൻവലിച്ച് മാറ്റുക — {total} ഉറപ്പായ എഫ്‌ഡികൾ (ഭാഗം {part}: പ്രധാന മാറ്റങ്ങൾ)",
    repSec2ContTitle: "2. ഇപ്പോൾ പിൻവലിച്ച് മാറ്റുക (ഭാഗം {part}: ബാക്കി {count} മാറ്റങ്ങൾ)",
    repSec2SingleTitle: "2. ഇപ്പോൾ പിൻവലിച്ച് മാറ്റുക — {total} ഉറപ്പായ എഫ്‌ഡികൾ",
    repSec3Title: "3. മാറ്റുന്നതിന് മുമ്പ് പരിശോധിക്കുക — {count} പ്രത്യേക നിക്ഷേപം (SCSS സാധ്യത)",
    repTotalPrincipal: "ആകെ തുക: {amt}",
    repPrincipalEstGain: "തുക: {amt} | ഏകദേശ ലാഭം: +{gain}",
    thRepFdNo: "എഫ്‌ഡി നം.",
    thRepBank: "നിലവിലെ ബാങ്ക്",
    thRepAmt: "തുക",
    thRepStart: "തുടങ്ങിയ തീയതി",
    thRepMat: "കാലാവധി",
    thRepActionMove: "പുതിയ ബാങ്ക് (DICGC സുരക്ഷിതം)",
    thRepActionRec: "നിർദ്ദേശിച്ച നടപടി",
    thRepBenefit: "പുതിയ പലിശ & നേട്ടം",
    thRepRateBenefit: "നിരക്ക് & നേട്ടം",
    lblRow: "വരി {row}",
    lblCurrent: "നിലവിൽ: {rate}%",
    lblPen: "പിഴ: {pen}%",
    lblTenure: "കാലയളവ്: {tenure}",
    lblGain: "നേട്ടം: {gain}",
    lblGross: "(+{gross} മൊത്തം)",
    lblJustification: "വിശദീകരണം:",
    lblSave45k: "₹45,000 ലാഭിക്കാം",
    lblKeepIfScss: "(SCSS ആണെങ്കിൽ തുടരുക)",
    jointSuffix: " (ജോയിന്റ്)",
    repNotesTitle: "പ്രധാന കുറിപ്പുകളും നിബന്ധനകളും",
    note1Label: "1. എഫ്‌ഡി നമ്പറുകൾ:",
    note1Desc: "ഓരോ എഫ്‌ഡി നമ്പറും എക്സൽ വരി നമ്പറും നിങ്ങളുടെ ഫയലുമായി നേരിട്ട് ബന്ധിപ്പിച്ചിരിക്കുന്നു.",
    note2Label: "2. കാലാവധി തീയതി (*):",
    note2Desc: "* അടയാളപ്പെടുത്തിയവയിലെ 1930/1931 വർഷ പിശകുകൾ 2030/2031 ആയി ശരിയാക്കിയിട്ടുണ്ട്.",
    note3Label: "3. നിലനിർത്തിയവ ({count}):",
    note3Desc: "കാലാവധി വരെ തുടരേണ്ടവ — പിഴ നഷ്ടം വരുന്നതോ ₹1,500-ൽ താഴെ ലാഭമുള്ളതോ ലോക്കർ/ബോണ്ട് നിക്ഷേപങ്ങളോ മാറ്റാതെ നിലനിർത്തി.",
    note4Label: "4. DICGC ₹5 ലക്ഷം പരിധി:",
    note4Desc: "44 ആർബിഐ ബാങ്കുകളിലും ഓരോ അക്കൗണ്ട് ഉടമസ്ഥതയ്ക്കും പരമാവധി ₹5,00,000 പരിധി പാലിച്ചിട്ടുണ്ട്.",
    repFooterSource: "എഫ്‌ഡി ഒപ്റ്റിമൈസേഷൻ പ്രോഗ്രാം — {category} ചെക്ക്‌ലിസ്റ്റ് | ഉറവിടം: ആർബിഐ 44-ബാങ്ക് പട്ടിക",
    repPageOf: "പേജ് {current} / {total}",
    justMatured: "{matDate}-ന് കാലാവധി കഴിഞ്ഞു ({days} ദിവസം പിന്നിട്ടു), പിഴ 0% ആണ് (നിലവിൽ ~3.0% സേവിംഗ്സ് പലിശ മാത്രം). {amt} മികച്ച ആർബിഐ ബാങ്കുകളിലേക്ക് മാറ്റിയാൽ +{gain} അധിക ലാഭവും {safety} ലഭിക്കും.",
    justSafetyFull: "₹5 ലക്ഷം പരിധിക്കുള്ളിൽ 100% DICGC സുരക്ഷയും",
    justSafetySplit: "തിരഞ്ഞെടുത്ത ബാങ്ക് വിഭജന പ്രകാരമുള്ള ക്രമീകരണവും",
    justSwitch: "{elapsed} ദിവസം പിന്നിട്ടു; {remDays} ദിവസം ({remYrs} വർഷം) ബാക്കിയുണ്ട്. {pen}% പിഴയായ {penCost} കുറച്ചാലും +{spread}% അധിക പലിശയിലൂടെ +{gain} അറ്റ ലാഭം ലഭിക്കും.{splitNote}",
    justSplitAddon: " {count} ഭാഗങ്ങളായി വിഭജിച്ചു: {details}.",
    justScssAction: "മാറ്റുന്നതിന് മുമ്പ് SCSS ആണോ എന്ന് പരിശോധിക്കുക. SCSS ആണെങ്കിൽ പിൻവലിക്കരുത് (1.5% പിഴ = ₹45,000 നഷ്ടം).",
    justScssBody: "₹30,00,000 തുകയും 5 വർഷ കാലാവധിയും (2025-10-08 മുതൽ 2030-10-08 വരെ) 8.20% പലിശയും SCSS സ്കീമുമായി പൊരുത്തപ്പെടുന്നു.",
    emailAccountLine: "അക്കൗണ്ട് രീതി: {mode} | {split}",
    emailNetGain: "അധിക അറ്റ ലാഭം: +{gain}",
    emailTotalCap: "ആകെ മാറ്റുന്ന തുക: {amt}",
    emailRetained: "നിലനിർത്തിയ എഫ്‌ഡികൾ: {count}",
    emailGeneratedBy: "BB Innovators തയ്യാറാക്കിയത് — എഫ്‌ഡി ഒപ്റ്റിമൈസേഷൻ പ്രോഗ്രാം"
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
    legalEdu: "<strong>கல்வி வழிகாட்டுதல்:</strong> முடிவுகள் வழிகாட்டுதலுக்கு மட்டுமே. எந்த FD-யையும் மாற்றும் முன் வங்கியுடன் வட்டி விகிதங்களைச் சரிபார்க்கவும்.",
    legalPrivacy: "<strong>100% தனிப்பட்டது:</strong> உங்கள் உண்மையான வங்கி கணக்கு எண்களை உள்ளிட வேண்டாம்.",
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
    hintAutoJoint: "DICGC வரம்பிற்குள் சிறந்த RBI வங்கிகளைப் பயன்படுத்துகிறது (வங்கிக்கு ₹10L வரை).",
    hintAutoSingle: "100% DICGC பாதுகாப்பிற்காக சிறந்த RBI வங்கிகளைப் பயன்படுத்துகிறது (₹5L வரை).",
    hintFixedN: "சிறந்த {n} வங்கிகளில் பிரிக்கிறது (DICGC வரம்பு: ₹{cap} லட்சம்).",
    ageEligible: "🎂 வயது: {age} | மூத்த குடிமக்கள் தகுதி உண்டு",
    ageResident: "🎂 வயது: {age} | பொது முதலீட்டாளர் (< 60)",
    ageWarn: "⚠️ வயது: {age} (< 60). மூத்த குடிமக்கள் விகிதத்திற்கு ≥ 60 தேவை.",
    sec2Title: "2. உங்கள் நிலையான வைப்புத்தொகைகள்",
    sec2Subtitle: "எக்செல் கோப்பை பதிவேற்றவும், டெம்ப்ளேட் பதிவிறக்கவும் அல்லது நேரடியாக உள்ளிடவும்",
    optUploadTitle: "📂 எக்செல் கோப்பை பதிவேற்றுக",
    optUploadDesc: "உள்ள கோப்பை பதிவேற்றவும் அல்லது டெம்ப்ளேட் பதிவிறக்கவும்",
    optManualTitle: "✍️ நேரடியாக உள்ளிடவும்",
    optManualDesc: "திரையில் FD விவரங்களை வரிசையாக சேர்க்கவும்",
    badgeReady: "✅ தயார்",
    btnUploadFileShort: "📂 கோப்பை பதிவேற்று",
    btnRemoveFile: "🗑️ நீக்கு",
    dropzoneHint: "<strong>\"எக்செல் கோப்பை பதிவேற்றுக\" கிளிக் செய்யவும்</strong> (.xlsx, .xls, .csv)",
    btnUploadExcel: "📂 எக்செல் கோப்பை பதிவேற்றுக",
    privacyLine: "🔒 100% தனிப்பட்டது — உண்மையான கணக்கு எண்களை உள்ளிட வேண்டாம்.",
    manualPrivacyHint: "🔒 கணக்கு எண்களைத் தவிர்த்து வங்கி, தொகை, வட்டி மற்றும் தேதிகளை உள்ளிடவும்.",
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
    kpiGainTitle: "நிகர கூடுதல் லாபம்",
    kpiGainDesc: "அபராதம் கழித்த பின்",
    kpiCapTitle: "மாற்றப்படும் மூலதனம்",
    kpiCapDesc: "சிறந்த RBI வங்கிகளுக்கு",
    kpiActTitle: "செயல்பட வேண்டிய FDகள்",
    kpiDicgcTitle: "DICGC பாதுகாப்பு",
    kpiFdsSuffix: "{count} FDகள்",
    kpiMaturedSwitches: "{matured} முதிர்ந்தவை • {switches} மாற்றங்கள்",
    kpiDicgcSafe: "₹5L வங்கி வரம்பிற்குள்",
    kpiDicgcOver: "₹5L வரம்பிற்கு மேல் {amt}",
    kpiAlert: "எச்சரிக்கை",
    previewTitle: "📄 FD சரிபார்ப்பு பட்டியல் முன்னோட்டம்",
    previewSubtitle: "'FD checklist.pdf' ஆக சேமிக்க, மின்னஞ்சல் அனுப்ப அல்லது அச்சிட தயார்",
    bottomActionsTitle: "இந்த அறிக்கையை என்ன செய்ய விரும்புகிறீர்கள்?",
    bottomActionsSub: "PDF சேமிக்கவும், மின்னஞ்சல் அனுப்பவும் அல்லது அச்சிடவும்",
    btnSaveReport: "💾 சேமி (Save)",
    btnEmailReport: "✉️ மின்னஞ்சல் (Email)",
    btnPrintReport: "🖨️ அச்சிடு (Print)",
    btnRulesToggle: "⚙️ கணக்கீட்டு விதிகள் & RBI அளவுகோல்கள்",
    btnCopyRules: "📋 விதிகளை நகலெடு",
    btnDlRules: "💾 பதிவிறக்கு (.md)",
    choiceModalTitle: "📂 எக்செல் கோப்பை பதிவேற்றுக",
    choiceModalSub: "தற்போதுள்ள கோப்பை பதிவேற்றவா அல்லது டெம்ப்ளேட்டை பதிவிறக்கவா என்பதைத் தேர்ந்தெடுக்கவும்",
    choiceOpt1Title: "தற்போதுள்ள கோப்பை பதிவேற்றவும்",
    choiceOpt1Desc: "உங்கள் சாதனத்தில் உள்ள Excel அல்லது CSV கோப்பைத் தேர்ந்தெடுக்கவும்",
    choiceOpt2Title: "டெம்ப்ளேட்டை பதிவிறக்கி, நிரப்பி பதிவேற்றவும்",
    choiceOpt2Desc: "காலியான எக்செல் டெம்ப்ளேட்டை பதிவிறக்கி, விவரங்களை நிரப்பி பதிவேற்றவும்",
    tplDoneTitle: "✅ டெம்ப்ளேட் பதிவிறக்கப்பட்டது (FD_Portfolio_Template.xlsx)",
    tplDoneDesc: "பதிவிறக்கிய கோப்பை திறந்து FD விவரங்களை நிரப்பி சேமித்து கீழே பதிவேற்றவும்.",
    btnUploadFilled: "📂 நிரப்பப்பட்ட எக்செல் பதிவேற்றவும்",
    btnFillLater: "பின்னர் நிரப்பவும்",
    pdfModalTitle: "📑 FD சரிபார்ப்பு பட்டியல் — PDF முன்னோட்டம்",
    readyBanner: "தயார்! பட்டியலை உருவாக்க கீழே கிளிக் செய்யவும்.",
    completeBefore: "தொடர்வதற்கு முன் பூர்த்தி செய்யவும்:",
    repTitle: "FD மேம்படுத்தல் திட்டம் — {category} செயல் பட்டியல்",
    repSubtitle: "எந்த FD-களை எங்கு மாற்றுவது (RBI வங்கிகள் & DICGC பாதுகாப்பு)",
    repBannerSummary: "{date} நிலவரப்படி | {sec1Count} முதிர்ந்த FD ({sec1Amt}) + {sec2Count} மாற்ற வேண்டிய FD ({sec2Amt}, +{gain} மதிப்பீட்டு லாபம்) + {sec3Count} சரிபார்க்க வேண்டியது",
    repSec1Title: "1. உடனடியாக மறுமுதலீடு செய்க — {count} முதிர்ந்த FD",
    repSec2PartTitle: "2. இப்போது உடைத்து மாற்றவும் — {total} FDகள் (பகுதி {part}: முக்கிய மாற்றங்கள்)",
    repSec2ContTitle: "2. இப்போது உடைத்து மாற்றவும் (பகுதி {part}: மீதமுள்ள {count} மாற்றங்கள்)",
    repSec2SingleTitle: "2. இப்போது உடைத்து மாற்றவும் — {total} FDகள்",
    repSec3Title: "3. மாற்றும் முன் சரிபார்க்கவும் — {count} சிறப்பு வைப்பு (SCSS ஆக இருக்கலாம்)",
    repTotalPrincipal: "மொத்த அசல்: {amt}",
    repPrincipalEstGain: "அசல்: {amt} | மதிப்பீட்டு லாபம்: +{gain}",
    thRepFdNo: "FD எண்",
    thRepBank: "தற்போதைய வங்கி",
    thRepAmt: "FD தொகை",
    thRepStart: "தொடக்க தேதி",
    thRepMat: "முதிர்வு தேதி",
    thRepActionMove: "புதிய வங்கி (DICGC-பாதுகாப்பு)",
    thRepActionRec: "பரிந்துரைக்கப்பட்ட செயல்",
    thRepBenefit: "புதிய வட்டி % & பலன்",
    thRepRateBenefit: "விகிதம் & பலன்",
    lblRow: "வரிசை {row}",
    lblCurrent: "தற்போது: {rate}%",
    lblPen: "அபராதம்: {pen}%",
    lblTenure: "காலம்: {tenure}",
    lblGain: "லாபம்: {gain}",
    lblGross: "(+{gross} மொத்தம்)",
    lblJustification: "விளக்கம்:",
    lblSave45k: "₹45,000 சேமிப்பு",
    lblKeepIfScss: "(SCSS எனில் தொடரவும்)",
    jointSuffix: " (ஜாயிண்ட்)",
    repNotesTitle: "முக்கிய குறிப்புகள் & விதிகள்",
    note1Label: "1. வரிசை FD எண்கள்:",
    note1Desc: "உங்கள் எக்செல் வரிசை எண்கள் நேரடியாக இணைக்கப்பட்டுள்ளன.",
    note2Label: "2. முதிர்வு தேதிகள் (*):",
    note2Desc: "* குறியிடப்பட்ட தேதிகளில் உள்ள 1930/1931 பிழை 2030/2031 என திருத்தப்பட்டது.",
    note3Label: "3. தக்கவைக்கப்பட்டவை ({count}):",
    note3Desc: "முதிர்வு வரை மாற்றாதவை — அபராதம் அல்லது ₹1,500-க்கு குறைவான லாபம், லாக்கர்/பத்திரம் ஆகியவை பாதுகாக்கப்பட்டன.",
    note4Label: "4. DICGC ₹5 லட்சம் வரம்பு:",
    note4Desc: "44 RBI வங்கிகளிலும் ஒரு கணக்கு உரிமைக்கு ₹5,00,000 வரை மட்டுமே பிரித்து வைக்கப்படுகிறது.",
    repFooterSource: "FD மேம்படுத்தல் திட்டம் — {category} பட்டியல் | ஆதாரம்: RBI 44-வங்கி பட்டியல்",
    repPageOf: "பக்கம் {current} / {total}",
    justMatured: "{matDate} அன்று முதிர்ந்தது ({days} நாட்கள் கடந்தன), 0% அபராதம். {amt} தொகையை சிறந்த RBI வங்கிகளில் முதலீடு செய்வதால் +{gain} கூடுதல் லாபமும் {safety} கிடைக்கும்.",
    justSafetyFull: "₹5 லட்சம் வரம்பிற்குள் 100% DICGC பாதுகாப்பும்",
    justSafetySplit: "தேர்ந்தெடுக்கப்பட்ட வங்கி பிரிப்புக்கு ஏற்ப ஒதுக்கீடும்",
    justSwitch: "{elapsed} நாட்கள் முடிந்தன; {remDays} நாட்கள் ({remYrs} ஆண்டுகள்) மீதமுள்ளன. {pen}% அபராதம் ({penCost}) கழித்தும் +{spread}% உயர்வால் +{gain} நிகர லாபம்.{splitNote}",
    justSplitAddon: " {count} பகுதிகளாகப் பிரிக்கப்பட்டது: {details}.",
    justScssAction: "மூடும் முன் SCSS-ஆ எனச் சரிபார்க்கவும் (1.5% அபராதம் = ₹45,000 இழப்பு).",
    justScssBody: "₹30,00,000 அசல், 5 ஆண்டு காலம் மற்றும் 8.20% வட்டி SCSS திட்டத்துடன் பொருந்துகிறது.",
    emailAccountLine: "கணக்கு முறை: {mode} | {split}",
    emailNetGain: "நிகர கூடுதல் லாபம்: +{gain}",
    emailTotalCap: "மொத்த மாற்றப்பட்ட அசல்: {amt}",
    emailRetained: "தக்கவைக்கப்பட்டவை: {count}",
    emailGeneratedBy: "BB Innovators — FD மேம்படுத்தல் திட்டம்"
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
    legalEdu: "<strong>విద్యాపరమైన మార్గదర్శకత్వం:</strong> ఫలితాలు మార్గదర్శకత్వం కోసం మాత్రమే. ఏదైనా FDని మార్చే ముందు బ్యాంక్ వడ్డీ రేట్లను నిర్ధారించుకోండి.",
    legalPrivacy: "<strong>100% ప్రైవేట్:</strong> నిజమైన బ్యాంక్ ఖాతా నంబర్లను ఎప్పుడూ నమోదు చేయవద్దు.",
    chkAcceptLabel: "ఇది విద్యాపరమైన మార్గదర్శకత్వం కోసమేనని అంగీకరిస్తున్నాను.",
    footerLocalNote: "🔒 మీ బ్రౌజర్‌లో 100% సురక్షితం",
    btnCheckToStart: "🔒 ప్రారంభించడానికి పైన ఉన్న బాక్స్ టిక్ చేయండి",
    btnStartOptimizing: "✓ ప్రారంభించండి",
    sec1Title: "1. పెట్టుబడిదారుల వివరాలు & ఖాతా విధానం",
    sec1Subtitle: "FD వర్గం, సింగిల్ లేదా జాయింట్ ఖాతా మరియు బ్యాంకుల సంఖ్యను ఎంచుకోండి",
    lblCategory: "FD వర్గం",
    catSenior: "సీనియర్ సిటిజన్ FD (60+ సం.)",
    catResident: "సాధారణ FD (< 60 సం.)",
    catNro: "NRO FD",
    catNri: "NRI FD (NRE పన్ను రహిత)",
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
    hintAutoJoint: "DICGC పరిమితిలోపు అత్యుత్తమ RBI బ్యాంకులను (₹10L వరకు) ఉపయోగిస్తుంది.",
    hintAutoSingle: "100% DICGC రక్షణ కోసం అత్యుత్తమ RBI బ్యాంకులను (₹5L వరకు) ఉపయోగిస్తుంది.",
    hintFixedN: "టాప్ {n} బ్యాంకులలో విభజిస్తుంది (DICGC పరిమితి: ₹{cap} లక్షలు).",
    ageEligible: "🎂 వయస్సు: {age} సం. | సీనియర్ సిటిజన్ అర్హత ఉంది",
    ageResident: "🎂 వయస్సు: {age} సం. | సాధారణ నివాసి (< 60)",
    ageWarn: "⚠️ వయస్సు: {age} (< 60). సీనియర్ రేట్ల కోసం ≥ 60 అవసరం.",
    sec2Title: "2. మీ ఫిక్స్‌డ్ డిపాజిట్లు",
    sec2Subtitle: "ఎక్సెల్ ఫైల్ అప్‌లోడ్ చేయండి లేదా నేరుగా ఇక్కడ నమోదు చేయండి",
    optUploadTitle: "📂 ఎక్సెల్ ఫైల్ అప్‌లోడ్ చేయండి",
    optUploadDesc: "ఫైల్ అప్‌లోడ్ చేయండి లేదా టెంప్లేట్ డౌన్‌లోడ్ చేయండి",
    optManualTitle: "✍️ నేరుగా ఇక్కడ నమోదు చేయండి",
    optManualDesc: "స్క్రీన్‌పై వరుసగా FD వివరాలు జోడించండి",
    badgeReady: "✅ సిద్ధం",
    btnUploadFileShort: "📂 ఫైల్ అప్‌లోడ్",
    btnRemoveFile: "🗑️ తొలగించు",
    dropzoneHint: "<strong>\"ఎక్సెల్ ఫైల్ అప్‌లోడ్\" క్లిక్ చేయండి</strong> (.xlsx, .xls, .csv)",
    btnUploadExcel: "📂 ఎక్సెల్ ఫైల్ అప్‌లోడ్ చేయండి",
    privacyLine: "🔒 100% ప్రైవేట్ — అసలు ఖాతా నంబర్లు నమోదు చేయవద్దు.",
    manualPrivacyHint: "🔒 బ్యాంక్, మొత్తం, వడ్డీ, తేదీలు మాత్రమే నమోదు చేయండి.",
    btnAddRow: "➕ కొత్త వరుస",
    btnClearRows: "🗑️ అన్నీ క్లియర్ చేయండి",
    thBank: "బ్యాంకు పేరు",
    thAmount: "మొత్తం (₹)",
    thInt: "వడ్డీ %",
    thStart: "ప్రారంభ తేదీ",
    thMat: "మెచ్యూరిటీ తేదీ",
    thHolder: "ఖాతాదారు",
    statFds: "నమోదు చేసిన FDలు",
    statPrincipal: "మొత్తం అసలు",
    statMatured: "మెచ్యూర్ అయినవి",
    btnRunOpt: "🚀 ఆప్టిమైజ్ చేసి చెక్‌లిస్ట్ పొందండి",
    resReadyTitle: "✅ ఫలితాలు సిద్ధంగా ఉన్నాయి",
    btnDownloadPdf: "📥 PDF డౌన్‌లోడ్ చేయండి",
    btnViewPdf: "👁️ PDF చూడండి",
    btnPrint: "🖨️ ప్రింట్",
    kpiGainTitle: "నికర అదనపు లాభం",
    kpiGainDesc: "జరిమానా తర్వాత",
    kpiCapTitle: "మార్చబడిన మూలధనం",
    kpiCapDesc: "టాప్ RBI బ్యాంకులకు",
    kpiActTitle: "చర్య తీసుకోవలసిన FDలు",
    kpiDicgcTitle: "DICGC భద్రత",
    kpiFdsSuffix: "{count} FDలు",
    kpiMaturedSwitches: "{matured} మెచ్యూర్ • {switches} మార్పులు",
    kpiDicgcSafe: "₹5L బ్యాంక్ పరిమితిలోపు",
    kpiDicgcOver: "₹5L పరిమితికి మించి {amt}",
    kpiAlert: "హెచ్చరిక",
    previewTitle: "📄 FD చెక్‌లిస్ట్ ప్రివ్యూ",
    previewSubtitle: "'FD checklist.pdf'గా సేవ్, ఇమెయిల్ లేదా ప్రింట్ చేయడానికి సిద్ధం",
    bottomActionsTitle: "మీరు ఈ నివేదికను ఏమి చేయాలనుకుంటున్నారు?",
    bottomActionsSub: "PDF సేవ్ చేయండి, ఇమెయిల్ పంపండి లేదా ప్రింట్ చేయండి",
    btnSaveReport: "💾 సేవ్ (Save)",
    btnEmailReport: "✉️ ఇమెయిల్ (Email)",
    btnPrintReport: "🖨️ ప్రింట్ (Print)",
    btnRulesToggle: "⚙️ లెక్కింపు నియమాలు & RBI ప్రమాణాలు",
    btnCopyRules: "📋 కాపీ",
    btnDlRules: "💾 డౌన్‌లోడ్ (.md)",
    choiceModalTitle: "📂 ఎక్సెల్ ఫైల్ అప్‌లోడ్",
    choiceModalSub: "ఉన్న ఫైల్ అప్‌లోడ్ చేయాలా లేదా టెంప్లేట్ డౌన్‌లోడ్ చేయాలా ఎంచుకోండి",
    choiceOpt1Title: "ఇప్పటికే ఉన్న ఫైల్‌ను అప్‌లోడ్ చేయండి",
    choiceOpt1Desc: "మీ పరికరంలోని Excel లేదా CSV ఫైల్‌ను ఎంచుకోండి",
    choiceOpt2Title: "టెంప్లేట్ డౌన్‌లోడ్ చేసి, పూరించి అప్‌లోడ్ చేయండి",
    choiceOpt2Desc: "ఖాళీ ఎక్సెల్ టెంప్లేట్ డౌన్‌లోడ్ చేసి వివరాలను పూరించండి",
    tplDoneTitle: "✅ టెంప్లేట్ డౌన్‌లోడ్ అయింది (FD_Portfolio_Template.xlsx)",
    tplDoneDesc: "ఫైల్‌ను పూరించి సేవ్ చేసిన తర్వాత క్రింద అప్‌లోడ్ చేయండి.",
    btnUploadFilled: "📂 పూరించిన ఎక్సెల్ అప్‌లోడ్",
    btnFillLater: "తర్వాత",
    pdfModalTitle: "📑 FD చెక్‌లిస్ట్ — PDF ప్రివ్యూ",
    readyBanner: "సిద్ధంగా ఉంది! చెక్‌లిస్ట్ పొందడానికి క్రింద క్లిక్ చేయండి.",
    completeBefore: "ముందుగా వీటిని పూర్తి చేయండి:",
    repTitle: "FD ఆప్టిమైజేషన్ ప్రోగ్రామ్ — {category} కార్యాచరణ చెక్‌లిస్ట్",
    repSubtitle: "ఏ FDలను ఎక్కడికి మార్చాలి (RBI బ్యాంకులు & DICGC రక్షణ)",
    repBannerSummary: "{date} నాటికి | {sec1Count} మెచ్యూర్ FD ({sec1Amt}) + {sec2Count} మార్పు FDలు ({sec2Amt}, +{gain} లాభం) + {sec3Count} తనిఖీ అంశం",
    repSec1Title: "1. వెంటనే పునఃపెట్టుబడి పెట్టండి — {count} మెచ్యూర్ FD",
    repSec2PartTitle: "2. ఇప్పుడే మార్చండి — {total} FDలు (భాగం {part})",
    repSec2ContTitle: "2. ఇప్పుడే మార్చండి (భాగం {part}: మిగిలిన {count})",
    repSec2SingleTitle: "2. ఇప్పుడే మార్చండి — {total} FDలు",
    repSec3Title: "3. మార్చే ముందు నిర్ధారించండి — {count} ప్రత్యేక డిపాజిట్ (SCSS)",
    repTotalPrincipal: "మొత్తం అసలు: {amt}",
    repPrincipalEstGain: "అసలు: {amt} | అంచనా లాభం: +{gain}",
    thRepFdNo: "FD సంఖ్య",
    thRepBank: "ప్రస్తుత బ్యాంక్",
    thRepAmt: "FD మొత్తం",
    thRepStart: "ప్రారంభ తేదీ",
    thRepMat: "మెచ్యూరిటీ తేదీ",
    thRepActionMove: "కొత్త బ్యాంక్ (DICGC-సురక్షితం)",
    thRepActionRec: "సూచించిన చర్య",
    thRepBenefit: "కొత్త వడ్డీ % & లాభం",
    thRepRateBenefit: "రేటు & లాభం",
    lblRow: "వరుస {row}",
    lblCurrent: "ప్రస్తుతం: {rate}%",
    lblPen: "జరిమానా: {pen}%",
    lblTenure: "కాలం: {tenure}",
    lblGain: "లాభం: {gain}",
    lblGross: "(+{gross} మొత్తం)",
    lblJustification: "వివరణ:",
    lblSave45k: "₹45,000 ఆదా",
    lblKeepIfScss: "(SCSS అయితే ఉంచండి)",
    jointSuffix: " (జాయింట్)",
    repNotesTitle: "ముఖ్య గమనికలు & నియమాలు",
    note1Label: "1. వరుస FD IDలు:",
    note1Desc: "అప్‌లోడ్ చేసిన ఎక్సెల్ వరుస సంఖ్యలు నేరుగా లింక్ చేయబడ్డాయి.",
    note2Label: "2. మెచ్యూరిటీ తేదీలు (*):",
    note2Desc: "* గుర్తు గల తేదీలలోని 1930/1931 తప్పులు 2030/2031కి సరిచేయబడ్డాయి.",
    note3Label: "3. కొనసాగించినవి ({count}):",
    note3Desc: "నష్టం లేదా ₹1,500 కంటే తక్కువ లాభం ఉన్న FDలు మరియు లాకర్/బాండ్లు అలాగే ఉంచబడ్డాయి.",
    note4Label: "4. DICGC ₹5 లక్షల పరిమితి:",
    note4Desc: "44 RBI బ్యాంకులలో ఒక్కో ఖాతా రకానికి ₹5,00,000 లోపు మాత్రమే కేటాయించబడింది.",
    repFooterSource: "FD ఆప్టిమైజేషన్ ప్రోగ్రామ్ — {category} చెక్‌లిస్ట్ | మూలం: RBI 44-బ్యాంకుల జాబితా",
    repPageOf: "పేజీ {current} / {total}",
    justMatured: "{matDate}న మెచ్యూర్ అయింది ({days} రోజులు దాటాయి), 0% జరిమానా. {amt}ను టాప్ RBI బ్యాంకుల్లో పెడితే +{gain} అదనపు లాభం మరియు {safety}.",
    justSafetyFull: "₹5 లక్షల పరిమితిలోపు 100% DICGC భద్రత",
    justSafetySplit: "ఎంచుకున్న బ్యాంకు విభజన ప్రకారం కేటాయింపు",
    justSwitch: "{elapsed} రోజులు పూర్తయ్యాయి; {remDays} రోజులు ({remYrs} సం.) మిగిలి ఉన్నాయి. {pen}% జరిమానా ({penCost}) పోనూ +{spread}% పెరుగుదలతో +{gain} నికర లాభం.{splitNote}",
    justSplitAddon: " {count} భాగాలుగా విభజించబడింది: {details}.",
    justScssAction: "మూసివేసే ముందు SCSS కాదో తనిఖీ చేయండి (1.5% జరిమానా = ₹45,000 నష్టం).",
    justScssBody: "₹30,00,000 అసలు, 5 సం. కాలం మరియు 8.20% వడ్డీ SCSS పథకంతో సరిపోలుతున్నాయి.",
    emailAccountLine: "ఖాతా: {mode} | {split}",
    emailNetGain: "నికర అదనపు లాభం: +{gain}",
    emailTotalCap: "మార్చబడిన మొత్తం: {amt}",
    emailRetained: "ఉంచిన FDలు: {count}",
    emailGeneratedBy: "BB Innovators — FD ఆప్టిమైజేషన్ ప్రోగ్రామ్"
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
    legalEdu: "<strong>ಶೈಕ್ಷಣಿಕ ಮಾರ್ಗದರ್ಶನ:</strong> ಫಲಿತಾಂಶಗಳು ಕೇವಲ ಮಾರ್ಗದರ್ಶನಕ್ಕೆ ಮಾತ್ರ.",
    legalPrivacy: "<strong>100% ಖಾಸಗಿ:</strong> ನಿಜವಾದ ಬ್ಯಾಂಕ್ ಖಾತೆ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಬೇಡಿ.",
    chkAcceptLabel: "ಇದು ಶೈಕ್ಷಣಿಕ ಮಾರ್ಗದರ್ಶನಕ್ಕೆ ಮಾತ್ರ ಎಂದು ನಾನು ಒಪ್ಪುತ್ತೇನೆ.",
    footerLocalNote: "🔒 ನಿಮ್ಮ ಬ್ರೌಸರ್‌ನಲ್ಲಿ 100% ಸುರಕ್ಷಿತ",
    btnCheckToStart: "🔒 ಪ್ರಾರಂಭಿಸಲು ಮೇಲಿನ ಬಾಕ್ಸ್ ಕ್ಲಿಕ್ ಮಾಡಿ",
    btnStartOptimizing: "✓ ಪ್ರಾರಂಭಿಸಿ",
    sec1Title: "1. ಹೂಡಿಕೆದಾರರ ವಿವರಗಳು ಮತ್ತು ಖಾತೆ ವಿಧಾನ",
    sec1Subtitle: "FD ವರ್ಗ, ಸಿಂಗಲ್ ಅಥವಾ ಜಾಯಿಂಟ್ ಖಾತೆ ಮತ್ತು ಬ್ಯಾಂಕ್ ಸಂಖ್ಯೆಯನ್ನು ಆಯ್ಕೆ ಮಾಡಿ",
    lblCategory: "FD ವರ್ಗ",
    catSenior: "ಹಿರಿಯ ನಾಗರಿಕರ FD (60+ ವರ್ಷ)",
    catResident: "ಸಾಮಾನ್ಯ FD (< 60 ವರ್ಷ)",
    catNro: "NRO FD",
    catNri: "NRI FD (NRE ತೆರಿಗೆ ಮುಕ್ತ)",
    lblDob: "ಜನ್ಮ ದಿನಾಂಕ",
    lblInvestorName: "ಹೂಡಿಕೆದಾರರ ಹೆಸರು",
    lblAccountMode: "ಖಾತೆ ವಿಧಾನ",
    optSingleTitle: "👤 ಸಿಂಗಲ್ ಖಾತೆ",
    optSingleDesc: "ಬ್ಯಾಂಕ್‌ಗೆ ₹5 ಲಕ್ಷ DICGC ಮಿತಿ",
    optJointTitle: "👥 ಜಾಯಿಂಟ್ ಖಾತೆ",
    optJointDesc: "ಬ್ಯಾಂಕ್‌ಗೆ ₹10 ಲಕ್ಷದವರೆಗೆ ವಿಮೆ",
    lblSplitOption: "ಬ್ಯಾಂಕ್ ವಿಭಜನೆ ಆಯ್ಕೆ",
    split1: "ಒಂದು ಬ್ಯಾಂಕ್‌ನಲ್ಲಿ ವಿಭಜಿಸಿ",
    split2: "ಎರಡು ಬ್ಯಾಂಕ್‌ಗಳಲ್ಲಿ ವಿಭಜಿಸಿ",
    split3: "ಮೂರು ಬ್ಯಾಂಕ್‌ಗಳಲ್ಲಿ ವಿಭಜಿಸಿ",
    split4: "ನಾಲ್ಕು ಬ್ಯಾಂಕ್‌ಗಳಲ್ಲಿ ವಿಭಜಿಸಿ",
    split5: "ಐದು ಬ್ಯಾಂಕ್‌ಗಳಲ್ಲಿ ವಿಭಜಿಸಿ",
    splitAuto: "ಎಷ್ಟು ಬ್ಯಾಂಕ್‌ಗಳೊಂದಿಗಾದರೂ ಗರಿಷ್ಠ ಲಾಭ (ಶಿಫಾರಸು)",
    hintAutoJoint: "DICGC ಮಿತಿಯೊಳಗೆ ಪ್ರಮುಖ RBI ಬ್ಯಾಂಕುಗಳನ್ನು (₹10L ವರೆಗೆ) ಬಳಸುತ್ತದೆ.",
    hintAutoSingle: "100% DICGC ಸುರಕ್ಷತೆಗಾಗಿ ಪ್ರಮುಖ RBI ಬ್ಯಾಂಕುಗಳನ್ನು (₹5L ವರೆಗೆ) ಬಳಸುತ್ತದೆ.",
    hintFixedN: "ಟಾಪ್ {n} ಬ್ಯಾಂಕ್‌ಗಳಲ್ಲಿ ಹಂಚುತ್ತದೆ (DICGC ಮಿತಿ: ₹{cap} ಲಕ್ಷ).",
    ageEligible: "🎂 ವಯಸ್ಸು: {age} ವರ್ಷ | ಹಿರಿಯ ನಾಗರಿಕ ಅರ್ಹತೆ",
    ageResident: "🎂 ವಯಸ್ಸು: {age} ವರ್ಷ | ಸಾಮಾನ್ಯ (< 60)",
    ageWarn: "⚠️ ವಯಸ್ಸು: {age} (< 60). ಹಿರಿಯ ದರಕ್ಕೆ ≥ 60 ಅಗತ್ಯ.",
    sec2Title: "2. ನಿಮ್ಮ ಫಿಕ್ಸೆಡ್ ಡೆಪಾಸಿಟ್‌ಗಳು",
    sec2Subtitle: "ಎಕ್ಸೆಲ್ ಫೈಲ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಅಥವಾ ನೇರವಾಗಿ ನಮೂದಿಸಿ",
    optUploadTitle: "📂 ಎಕ್ಸೆಲ್ ಫೈಲ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
    optUploadDesc: "ಫೈಲ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಅಥವಾ ಟೆಂಪ್ಲೇಟ್ ಪಡೆಯಿರಿ",
    optManualTitle: "✍️ ನೇರವಾಗಿ ಇಲ್ಲಿ ನಮೂದಿಸಿ",
    optManualDesc: "ಪರದೆಯ ಮೇಲೆ FD ವಿವರಗಳನ್ನು ಸೇರಿಸಿ",
    badgeReady: "✅ ಸಿದ್ಧವಾಗಿದೆ",
    btnUploadFileShort: "📂 ಫೈಲ್ ಅಪ್‌ಲೋಡ್",
    btnRemoveFile: "🗑️ ತೆಗೆದುಹಾಕಿ",
    dropzoneHint: "<strong>\"ಎಕ್ಸೆಲ್ ಫೈಲ್ ಅಪ್‌ಲೋಡ್\" ಕ್ಲಿಕ್ ಮಾಡಿ</strong> (.xlsx, .xls, .csv)",
    btnUploadExcel: "📂 ಎಕ್ಸೆಲ್ ಫೈಲ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
    privacyLine: "🔒 100% ಖಾಸಗಿ — ಬ್ಯಾಂಕ್ ಖಾತೆ ಸಂಖ್ಯೆ ನಮೂದಿಸಬೇಡಿ.",
    manualPrivacyHint: "🔒 ಬ್ಯಾಂಕ್, ಮೊತ್ತ, ಬಡ್ಡಿ, ದಿನಾಂಕ ಮಾತ್ರ ನಮೂದಿಸಿ.",
    btnAddRow: "➕ ಹೊಸ ಸಾಲು",
    btnClearRows: "🗑️ ಎಲ್ಲಾ ಅಳಿಸಿ",
    thBank: "ಬ್ಯಾಂಕ್ ಹೆಸರು",
    thAmount: "ಮೊತ್ತ (₹)",
    thInt: "ಬಡ್ಡಿ %",
    thStart: "ಪ್ರಾರಂಭ ದಿನಾಂಕ",
    thMat: "ಮುಕ್ತಾಯ ದಿನಾಂಕ",
    thHolder: "ಖಾತೆದಾರ",
    statFds: "ನಮೂದಿಸಿದ FDಗಳು",
    statPrincipal: "ಒಟ್ಟು ಅಸಲು",
    statMatured: "ಮುಕ್ತಾಯವಾದವು",
    btnRunOpt: "🚀 ಆಪ್ಟಿಮೈಸ್ ಮಾಡಿ ಮತ್ತು ಚೆಕ್‌ಲಿಸ್ಟ್ ಪಡೆಯಿರಿ",
    resReadyTitle: "✅ ಫಲಿತಾಂಶಗಳು ಸಿದ್ಧವಾಗಿವೆ",
    btnDownloadPdf: "📥 PDF ಡೌನ್‌ಲೋಡ್",
    btnViewPdf: "👁️ PDF ವೀಕ್ಷಿಸಿ",
    btnPrint: "🖨️ ಮುದ್ರಿಸಿ",
    kpiGainTitle: "ನಿವ್ವಳ ಹೆಚ್ಚುವರಿ ಲಾಭ",
    kpiGainDesc: "ದಂಡ ಕಳೆದ ನಂತರ",
    kpiCapTitle: "ಮರುಹೂಡಿಕೆ ಬಂಡವಾಳ",
    kpiCapDesc: "ಉತ್ತಮ RBI ಬ್ಯಾಂಕುಗಳಿಗೆ",
    kpiActTitle: "ಕ್ರಿಯಾತ್ಮಕ FDಗಳು",
    kpiDicgcTitle: "DICGC ಸುರಕ್ಷತೆ",
    kpiFdsSuffix: "{count} FDಗಳು",
    kpiMaturedSwitches: "{matured} ಮುಕ್ತಾಯ • {switches} ಬದಲಾವಣೆ",
    kpiDicgcSafe: "₹5L ಬ್ಯಾಂಕ್ ಮಿತಿಯೊಳಗೆ",
    kpiDicgcOver: "₹5L ಮಿತಿಗಿಂತ {amt} ಹೆಚ್ಚು",
    kpiAlert: "ಎಚ್ಚರಿಕೆ",
    previewTitle: "📄 FD ಚೆಕ್‌ಲಿಸ್ಟ್ ಮುನ್ನೋಟ",
    previewSubtitle: "'FD checklist.pdf' ಉಳಿಸಲು, ಇಮೇಲ್ ಅಥವಾ ಮುದ್ರಿಸಲು ಸಿದ್ಧವಾಗಿದೆ",
    bottomActionsTitle: "ಈ ವರದಿಯನ್ನು ಏನು ಮಾಡಲು ಬಯಸುತ್ತೀರಿ?",
    bottomActionsSub: "PDF ಉಳಿಸಿ, ಇಮೇಲ್ ಕಳುಹಿಸಿ ಅಥವಾ ಮುದ್ರಿಸಿ",
    btnSaveReport: "💾 ಉಳಿಸಿ (Save)",
    btnEmailReport: "✉️ ಇಮೇಲ್ (Email)",
    btnPrintReport: "🖨️ ಮುದ್ರಿಸಿ (Print)",
    btnRulesToggle: "⚙️ ಲೆಕ್ಕಾಚಾರದ ನಿಯಮಗಳು & RBI ಮಾನದಂಡಗಳು",
    btnCopyRules: "📋 ನಕಲಿಸಿ",
    btnDlRules: "💾 ಡೌನ್‌ಲೋಡ್ (.md)",
    choiceModalTitle: "📂 ಎಕ್ಸೆಲ್ ಫೈಲ್ ಅಪ್‌ಲೋಡ್",
    choiceModalSub: "ಇರುವ ಫೈಲ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಬೇಕೇ ಅಥವಾ ಟೆಂಪ್ಲೇಟ್ ಪಡೆಯಬೇಕೇ ಆಯ್ಕೆ ಮಾಡಿ",
    choiceOpt1Title: "ಇರುವ ಫೈಲ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
    choiceOpt1Desc: "ನಿಮ್ಮ ಸಾಧನದಲ್ಲಿರುವ Excel ಅಥವಾ CSV ಫೈಲ್ ಆಯ್ಕೆ ಮಾಡಿ",
    choiceOpt2Title: "ಟೆಂಪ್ಲೇಟ್ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ, ಭರ್ತಿ ಮಾಡಿ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
    choiceOpt2Desc: "ಖಾಲಿ ಟೆಂಪ್ಲೇಟ್ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ ವಿವರಗಳನ್ನು ಸೇರಿಸಿ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
    tplDoneTitle: "✅ ಟೆಂಪ್ಲೇಟ್ ಡೌನ್‌ಲೋಡ್ ಆಗಿದೆ (FD_Portfolio_Template.xlsx)",
    tplDoneDesc: "ಫೈಲ್ ಭರ್ತಿ ಮಾಡಿ ಉಳಿಸಿದ ನಂತರ ಕೆಳಗೆ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.",
    btnUploadFilled: "📂 ಭರ್ತಿ ಮಾಡಿದ ಎಕ್ಸೆಲ್ ಅಪ್‌ಲೋಡ್",
    btnFillLater: "ನಂತರ",
    pdfModalTitle: "📑 FD ಚೆಕ್‌ಲಿಸ್ಟ್ — PDF ಮುನ್ನೋಟ",
    readyBanner: "ಸಿದ್ಧವಾಗಿದೆ! ಚೆಕ್‌ಲಿಸ್ಟ್ ಪಡೆಯಲು ಕೆಳಗೆ ಕ್ಲಿಕ್ ಮಾಡಿ.",
    completeBefore: "ಮುಂದುವರಿಯುವ ಮೊದಲು ಪೂರ್ಣಗೊಳಿಸಿ:",
    repTitle: "FD ಆಪ್ಟಿಮೈಸೇಶನ್ ಪ್ರೋಗ್ರಾಂ — {category} ಕ್ರಿಯಾ ಪಟ್ಟಿ",
    repSubtitle: "ಯಾವ FD ಗಳನ್ನು ಎಲ್ಲಿಗೆ ಬದಲಾಯಿಸಬೇಕು (RBI ಬ್ಯಾಂಕುಗಳು & DICGC ರಕ್ಷಣೆ)",
    repBannerSummary: "{date} ರಂತೆ | {sec1Count} ಮುಕ್ತಾಯ FD ({sec1Amt}) + {sec2Count} ಬದಲಾವಣೆ FD ({sec2Amt}, +{gain} ಲಾಭ) + {sec3Count} ಪರಿಶೀಲನೆ",
    repSec1Title: "1. ತಕ್ಷಣ ಮರುಹೂಡಿಕೆ ಮಾಡಿ — {count} ಮುಕ್ತಾಯ FD",
    repSec2PartTitle: "2. ಈಗಲೇ ಬದಲಾಯಿಸಿ — {total} FDಗಳು (ಭಾಗ {part})",
    repSec2ContTitle: "2. ಈಗಲೇ ಬದಲಾಯಿಸಿ (ಭಾಗ {part}: ಉಳಿದ {count})",
    repSec2SingleTitle: "2. ಈಗಲೇ ಬದಲಾಯಿಸಿ — {total} FDಗಳು",
    repSec3Title: "3. ಬದಲಾಯಿಸುವ ಮೊದಲು ಪರಿಶೀಲಿಸಿ — {count} ವಿಶೇಷ ಠೇವಣಿ (SCSS)",
    repTotalPrincipal: "ಒಟ್ಟು ಅಸಲು: {amt}",
    repPrincipalEstGain: "ಅಸಲು: {amt} | ಅಂದಾಜು ಲಾಭ: +{gain}",
    thRepFdNo: "FD ಸಂ.",
    thRepBank: "ಪ್ರಸ್ತುತ ಬ್ಯಾಂಕ್",
    thRepAmt: "FD ಮೊತ್ತ",
    thRepStart: "ಪ್ರಾರಂಭ ದಿನಾಂಕ",
    thRepMat: "ಮುಕ್ತಾಯ ದಿನಾಂಕ",
    thRepActionMove: "ಹೊಸ ಬ್ಯಾಂಕ್ (DICGC-ಸುರಕ್ಷಿತ)",
    thRepActionRec: "ಶಿಫಾರಸು ಕ್ರಮ",
    thRepBenefit: "ಹೊಸ ಬಡ್ಡಿ % & ಲಾಭ",
    thRepRateBenefit: "ದರ & ಲಾಭ",
    lblRow: "ಸಾಲು {row}",
    lblCurrent: "ಪ್ರಸ್ತುತ: {rate}%",
    lblPen: "ದಂಡ: {pen}%",
    lblTenure: "ಅವಧಿ: {tenure}",
    lblGain: "ಲಾಭ: {gain}",
    lblGross: "(+{gross} ಒಟ್ಟು)",
    lblJustification: "ವಿವರಣೆ:",
    lblSave45k: "₹45,000 ಉಳಿತಾಯ",
    lblKeepIfScss: "(SCSS ಆದರೆ ಇರಿಸಿ)",
    jointSuffix: " (ಜಾಯಿಂಟ್)",
    repNotesTitle: "ಪ್ರಮುಖ ಟಿಪ್ಪಣಿಗಳು & ನಿಯಮಗಳು",
    note1Label: "1. ಕ್ರಮಬದ್ಧ FD IDಗಳು:",
    note1Desc: "ನಿಮ್ಮ ಎಕ್ಸೆಲ್ ಸಾಲು ಸಂಖ್ಯೆಗಳು ನೇರವಾಗಿ ಲಿಂಕ್ ಆಗಿವೆ.",
    note2Label: "2. ಮುಕ್ತಾಯ ದಿನಾಂಕಗಳು (*):",
    note2Desc: "* ಗುರುತಿನ 1930/1931 ತಪ್ಪುಗಳನ್ನು 2030/2031 ಕ್ಕೆ ಸರಿಪಡಿಸಲಾಗಿದೆ.",
    note3Label: "3. ಉಳಿಸಿಕೊಂಡವು ({count}):",
    note3Desc: "ನಷ್ಟ ಅಥವಾ ₹1,500 ಕ್ಕಿಂತ ಕಡಿಮೆ ಲಾಭದ FDಗಳು ಮತ್ತು ಲಾಕರ್/ಬಾಂಡ್‌ಗಳನ್ನು ಉಳಿಸಲಾಗಿದೆ.",
    note4Label: "4. DICGC ₹5 ಲಕ್ಷ ಮಿತಿ:",
    note4Desc: "44 RBI ಬ್ಯಾಂಕುಗಳಲ್ಲಿ ಪ್ರತಿ ಖಾತೆಗೆ ₹5,00,000 ಮಿತಿ ಪಾಲಿಸಲಾಗಿದೆ.",
    repFooterSource: "FD ಆಪ್ಟಿಮೈಸೇಶನ್ ಪ್ರೋಗ್ರಾಂ — {category} ಚೆಕ್‌ಲಿಸ್ಟ್ | ಮೂಲ: RBI 44-ಬ್ಯಾಂಕ್ ಪಟ್ಟಿ",
    repPageOf: "ಪುಟ {current} / {total}",
    justMatured: "{matDate} ರಂದು ಮುಕ್ತಾಯವಾಗಿದೆ ({days} ದಿನ ಮೀರಿದೆ), 0% ದಂಡ. {amt} ಮರುಹೂಡಿಕೆಯಿಂದ +{gain} ಹೆಚ್ಚುವರಿ ಲಾಭ ಹಾಗೂ {safety}.",
    justSafetyFull: "₹5 ಲಕ್ಷ ಮಿತಿಯೊಳಗೆ 100% DICGC ಸುರಕ್ಷತೆ",
    justSafetySplit: "ಆಯ್ಕೆ ಮಾಡಿದ ಬ್ಯಾಂಕ್ ವಿಭಜನೆಗೆ ಅನುಗುಣ ಹಂಚಿಕೆ",
    justSwitch: "{elapsed} ದಿನ ಕಳೆದಿವೆ; {remDays} ದಿನ ({remYrs} ವರ್ಷ) ಬಾಕಿ. {pen}% ದಂಡ ({penCost}) ಕಳೆದರೂ +{spread}% ಹೆಚ್ಚಳದಿಂದ +{gain} ನಿವ್ವಳ ಲಾಭ.{splitNote}",
    justSplitAddon: " {count} ಭಾಗಗಳಾಗಿ ವಿಭಜನೆ: {details}.",
    justScssAction: "ಮುಚ್ಚುವ ಮೊದಲು SCSS ಎಂದು ಪರಿಶೀಲಿಸಿ (1.5% ದಂಡ = ₹45,000 ನಷ್ಟ).",
    justScssBody: "₹30,00,000 ಅಸಲು, 5 ವರ್ಷ ಅವಧಿ ಮತ್ತು 8.20% ಬಡ್ಡಿ SCSS ಯೋಜನೆಗೆ ಹೊಂದುತ್ತದೆ.",
    emailAccountLine: "ಖಾತೆ: {mode} | {split}",
    emailNetGain: "ನಿವ್ವಳ ಹೆಚ್ಚುವರಿ ಲಾಭ: +{gain}",
    emailTotalCap: "ಒಟ್ಟು ಮರುಹೂಡಿಕೆ: {amt}",
    emailRetained: "ಉಳಿಸಿದ FDಗಳು: {count}",
    emailGeneratedBy: "BB Innovators — FD ಆಪ್ಟಿಮೈಸೇಶನ್ ಪ್ರೋಗ್ರಾಂ"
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
    legalEdu: "<strong>शैक्षणिक मार्गदर्शन:</strong> परिणाम केवळ मार्गदर्शनासाठी आहेत. एफडी बदलण्यापूर्वी बँकेचे थेट दर तपासा.",
    legalPrivacy: "<strong>100% खाजगी:</strong> खरे बँक खाते क्रमांक कधीही प्रविष्ट करू नका.",
    chkAcceptLabel: "हे केवळ मार्गदर्शनासाठी आहे हे मला समजले आहे आणि मी जबाबदारी स्वीकारतो.",
    footerLocalNote: "🔒 तुमच्या ब्राउझरमध्ये 100% सुरक्षित",
    btnCheckToStart: "🔒 सुरू करण्यासाठी वरील बॉक्स निवडा",
    btnStartOptimizing: "✓ सुरू करा",
    sec1Title: "1. गुंतवणूकदार तपशील आणि खाते प्रकार",
    sec1Subtitle: "एफडी प्रकार, सिंगल किंवा जॉइंट खाते आणि बँकांची संख्या निवडा",
    lblCategory: "एफडी प्रकार",
    catSenior: "ज्येष्ठ नागरिक एफडी (60+ वर्षे)",
    catResident: "सामान्य एफडी (< 60 वर्षे)",
    catNro: "NRO FD",
    catNri: "NRI FD (NRE करमुक्त)",
    lblDob: "जन्मतारीख",
    lblInvestorName: "गुंतवणूकदाराचे नाव",
    lblAccountMode: "खाते प्रकार",
    optSingleTitle: "👤 सिंगल खाते",
    optSingleDesc: "प्रति बँक ₹5 लाख DICGC मर्यादा",
    optJointTitle: "👥 जॉइंट खाते",
    optJointDesc: "प्रति बँक ₹10 लाखांपर्यंत संरक्षण",
    lblSplitOption: "बँक विभागणी पर्याय",
    split1: "1 बँकेत विभागा",
    split2: "2 बँकांमध्ये विभागा",
    split3: "3 बँकांमध्ये विभागा",
    split4: "4 बँकांमध्ये विभागा",
    split5: "5 बँकांमध्ये विभागा",
    splitAuto: "कितीही बँकांसह जास्तीत जास्त फायदा (शिफारस केलेले)",
    hintAutoJoint: "DICGC मर्यादेत शीर्ष आरबीआय बँका (प्रति बँक ₹10 लाखांपर्यंत) वापरते.",
    hintAutoSingle: "100% DICGC सुरक्षेसाठी शीर्ष आरबीआय बँका (₹5 लाख प्रति बँक) वापरते.",
    hintFixedN: "शीर्ष {n} बँकांमध्ये विभागणी (DICGC मर्यादा: ₹{cap} लाख).",
    ageEligible: "🎂 वय: {age} वर्षे | ज्येष्ठ नागरिक पात्र",
    ageResident: "🎂 वय: {age} वर्षे | सामान्य रहिवासी (< 60)",
    ageWarn: "⚠️ वय: {age} (< 60). ज्येष्ठ दरांसाठी वय ≥ 60 आवश्यक.",
    sec2Title: "2. तुमच्या मुदत ठेवी (FD)",
    sec2Subtitle: "एक्सेल फाइल अपलोड करा किंवा खाली थेट माहिती भरा",
    optUploadTitle: "📂 एक्सेल फाइल अपलोड करा",
    optUploadDesc: "असलेली फाइल अपलोड करा किंवा टेम्प्लेट डाउनलोड करा",
    optManualTitle: "✍️ अ‍ॅपमध्ये थेट माहिती भरा",
    optManualDesc: "स्क्रीनवर एक-एक FD तपशील जोडा",
    badgeReady: "✅ तयार",
    btnUploadFileShort: "📂 फाइल अपलोड",
    btnRemoveFile: "🗑️ काढून टाका",
    dropzoneHint: "<strong>\"एक्सेल फाइल अपलोड करा\" क्लिक करा</strong> (.xlsx, .xls, .csv)",
    btnUploadExcel: "📂 एक्सेल फाइल अपलोड करा",
    privacyLine: "🔒 100% खाजगी — खरे खाते क्रमांक देऊ नका.",
    manualPrivacyHint: "🔒 फक्त बँक, रक्कम, व्याज दर आणि तारखा भरा.",
    btnAddRow: "➕ नवीन ओळ जोडा",
    btnClearRows: "🗑️ सर्व साफ करा",
    thBank: "बँकेचे नाव",
    thAmount: "रक्कम (₹)",
    thInt: "व्याज %",
    thStart: "सुरू तारीख",
    thMat: "मुदत तारीख",
    thHolder: "खातेधारक",
    statFds: "नोंदवलेल्या FD",
    statPrincipal: "एकूण मुद्दल",
    statMatured: "मुदत संपलेल्या",
    btnRunOpt: "🚀 ऑप्टिमाइझ करा आणि चेकलिस्ट तयार करा",
    resReadyTitle: "✅ परिणाम तयार आहेत",
    btnDownloadPdf: "📥 PDF डाउनलोड करा",
    btnViewPdf: "👁️ PDF पहा",
    btnPrint: "🖨️ प्रिंट करा",
    kpiGainTitle: "निव्वळ अतिरिक्त नफा",
    kpiGainDesc: "दंड वजा केल्यानंतर",
    kpiCapTitle: "पुनर्गुंतवलेले भांडवल",
    kpiCapDesc: "शीर्ष आरबीआय बँकांमध्ये",
    kpiActTitle: "कारवाईयोग्य FD",
    kpiDicgcTitle: "DICGC सुरक्षा",
    kpiFdsSuffix: "{count} FD",
    kpiMaturedSwitches: "{matured} मुदत पूर्ण • {switches} बदल",
    kpiDicgcSafe: "₹5 लाख बँक मर्यादेत",
    kpiDicgcOver: "₹5 लाख मर्यादेपेक्षा {amt} जास्त",
    kpiAlert: "इशारा",
    previewTitle: "📄 FD चेकलिस्ट पूर्वावलोकन",
    previewSubtitle: "'FD checklist.pdf' जतन, ईमेल किंवा प्रिंट करण्यासाठी तयार",
    bottomActionsTitle: "तुम्हाला या अहवालाचे काय करायचे आहे?",
    bottomActionsSub: "PDF जतन करा, ईमेल पाठवा किंवा थेट प्रिंट करा",
    btnSaveReport: "💾 सेव्ह (Save)",
    btnEmailReport: "✉️ ईमेल (Email)",
    btnPrintReport: "🖨️ प्रिंट (Print)",
    btnRulesToggle: "⚙️ गणना नियम आणि RBI निकष पहा",
    btnCopyRules: "📋 नियम कॉपी करा",
    btnDlRules: "💾 डाउनलोड (.md)",
    choiceModalTitle: "📂 एक्सेल फाइल अपलोड करा",
    choiceModalSub: "तयार फाइल अपलोड करायची की आधी टेम्प्लेट डाउनलोड करायचे निवडा",
    choiceOpt1Title: "तयार असलेली फाइल अपलोड करा",
    choiceOpt1Desc: "तुमच्या डिव्हाइसवरील Excel किंवा CSV फाइल निवडा",
    choiceOpt2Title: "टेम्प्लेट डाउनलोड करा, भरा आणि अपलोड करा",
    choiceOpt2Desc: "रिकामा टेम्प्लेट डाउनलोड करा, माहिती भरा आणि पुन्हा अपलोड करा",
    tplDoneTitle: "✅ टेम्प्लेट डाउनलोड झाले (FD_Portfolio_Template.xlsx)",
    tplDoneDesc: "फाइल उघडून FD तपशील भरा, जतन करा आणि खाली अपलोड करा.",
    btnUploadFilled: "📂 भरलेली एक्सेल अपलोड करा",
    btnFillLater: "नंतर भरा",
    pdfModalTitle: "📑 FD चेकलिस्ट — PDF पूर्वावलोकन",
    readyBanner: "तयार! तुमची FD चेकलिस्ट तयार करण्यासाठी खाली क्लिक करा.",
    completeBefore: "पुढे जाण्यापूर्वी पूर्ण करा:",
    repTitle: "एफडी ऑप्टिमायझेशन प्रोग्राम — {category} कृती यादी",
    repSubtitle: "कोणत्या FD कोठे हलवाव्यात (RBI बँका व DICGC सुरक्षा)",
    repBannerSummary: "{date} रोजी | {sec1Count} मुदत पूर्ण FD ({sec1Amt}) + {sec2Count} बदललेल्या FD ({sec2Amt}, +{gain} नफा) + {sec3Count} तपासणी ठेव",
    repSec1Title: "1. त्वरित पुनर्गुंतवणूक करा — {count} मुदत पूर्ण FD",
    repSec2PartTitle: "2. आत्ताच मोडून हलवा — {total} खात्रीशीर FD (भाग {part})",
    repSec2ContTitle: "2. आत्ताच मोडून हलवा (भाग {part}: उर्वरित {count})",
    repSec2SingleTitle: "2. आत्ताच मोडून हलवा — {total} खात्रीशीर FD",
    repSec3Title: "3. हलवण्यापूर्वी तपासा — {count} विशेष ठेव (SCSS शक्य)",
    repTotalPrincipal: "एकूण मुद्दल: {amt}",
    repPrincipalEstGain: "मुद्दल: {amt} | अंदाजे नफा: +{gain}",
    thRepFdNo: "FD क्र.",
    thRepBank: "सध्याची बँक",
    thRepAmt: "FD रक्कम",
    thRepStart: "सुरू तारीख",
    thRepMat: "मुदत तारीख",
    thRepActionMove: "नवीन बँक (DICGC-सुरक्षित)",
    thRepActionRec: "सुचवलेली कृती",
    thRepBenefit: "नवीन व्याज % व लाभ",
    thRepRateBenefit: "दर व लाभ",
    lblRow: "ओळ {row}",
    lblCurrent: "सध्या: {rate}%",
    lblPen: "दंड: {pen}%",
    lblTenure: "कालावधी: {tenure}",
    lblGain: "नफा: {gain}",
    lblGross: "(+{gross} एकूण)",
    lblJustification: "स्पष्टीकरण:",
    lblSave45k: "₹45,000 वाचवा",
    lblKeepIfScss: "(SCSS असल्यास ठेवा)",
    jointSuffix: " (जॉइंट)",
    repNotesTitle: "महत्त्वाच्या टिपा व नियम",
    note1Label: "1. अनुक्रमांक FD ID:",
    note1Desc: "तुमच्या अपलोड केलेल्या फाइलमधील ओळ क्रमांक थेट जोडलेले आहेत.",
    note2Label: "2. मुदत तारखा (*):",
    note2Desc: "* चिन्हांकित 1930/1931 टायपो तारखा 2030/2031 मध्ये दुरुस्त केल्या आहेत.",
    note3Label: "3. कायम ठेवलेल्या ({count}):",
    note3Desc: "मुदतपूर्व तोडल्यास तोटा किंवा ₹1,500 पेक्षा कमी नफा असलेल्या FD आणि लॉकर/बाँड कायम ठेवले आहेत.",
    note4Label: "4. DICGC ₹5 लाख मर्यादा:",
    note4Desc: "सर्व 44 RBI बँकांमध्ये प्रति खाते प्रकारासाठी ₹5,00,000 मर्यादा पाळली आहे.",
    repFooterSource: "एफडी ऑप्टिमायझेशन प्रोग्राम — {category} यादी | स्रोत: RBI 44-बँक निर्देशिका",
    repPageOf: "पृष्ठ {current} / {total}",
    justMatured: "{matDate} रोजी मुदत पूर्ण ({days} दिवस झाले), 0% दंड. {amt} शीर्ष RBI बँकांत ठेवल्यास +{gain} अतिरिक्त नफा व {safety}.",
    justSafetyFull: "₹5 लाख मर्यादेत 100% DICGC सुरक्षा",
    justSafetySplit: "निवडलेल्या बँक विभाजनानुसार वाटप",
    justSwitch: "{elapsed} दिवस पूर्ण; {remDays} दिवस ({remYrs} वर्षे) शिल्लक. {pen}% दंड ({penCost}) वजा जाता +{spread}% दरवाढीने +{gain} निव्वळ नफा.{splitNote}",
    justSplitAddon: " {count} भागांत विभागले: {details}.",
    justScssAction: "बंद करण्यापूर्वी SCSS आहे का ते तपासा (1.5% दंड = ₹45,000 तोटा).",
    justScssBody: "₹30,00,000 मुद्दल, 5 वर्षे कालावधी आणि 8.20% दर SCSS योजनेशी जुळतात.",
    emailAccountLine: "खाते: {mode} | {split}",
    emailNetGain: "निव्वळ अतिरिक्त नफा: +{gain}",
    emailTotalCap: "एकूण हलवलेले भांडवल: {amt}",
    emailRetained: "कायम ठेवलेल्या FD: {count}",
    emailGeneratedBy: "BB Innovators — FD ऑप्टिमायझेशन प्रोग्राम"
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
    legalEdu: "<strong>શૈક્ષણિક માર્ગદર્શન:</strong> પરિણામો માત્ર માર્ગદર્શન માટે છે.",
    legalPrivacy: "<strong>100% ખાનગી:</strong> સાચા બેંક ખાતા નંબર ક્યારેય દાખલ કરશો નહીં.",
    chkAcceptLabel: "હું સમજું છું કે આ માત્ર માર્ગદર્શન માટે છે અને મારા નિર્ણયોની જવાબદારી સ્વીકારું છું.",
    footerLocalNote: "🔒 તમારા બ્રાઉઝરમાં 100% સુરક્ષિત",
    btnCheckToStart: "🔒 શરૂ કરવા માટે ઉપરનું બોક્સ ટીક કરો",
    btnStartOptimizing: "✓ શરૂ કરો",
    sec1Title: "1. રોકાણકારની વિગતો અને ખાતાનો પ્રકાર",
    sec1Subtitle: "FD શ્રેણી, સિંગલ કે જોઈન્ટ ખાતું અને બેંકોની સંખ્યા પસંદ કરો",
    lblCategory: "FD શ્રેણી",
    catSenior: "સીનિયર સિટિઝન FD (60+ વર્ષ)",
    catResident: "સામાન્ય FD (< 60 વર્ષ)",
    catNro: "NRO FD",
    catNri: "NRI FD (NRE કરમુક્ત)",
    lblDob: "જન્મ તારીખ",
    lblInvestorName: "રોકાણકારનું નામ",
    lblAccountMode: "ખાતાનો પ્રકાર",
    optSingleTitle: "👤 સિંગલ ખાતું",
    optSingleDesc: "બેંક દીઠ ₹5 લાખ DICGC મર્યાદા",
    optJointTitle: "👥 જોઈન્ટ ખાતું",
    optJointDesc: "બેંક દીઠ ₹10 લાખ સુધી સુરક્ષા",
    lblSplitOption: "બેંક વિભાજન વિકલ્પ",
    split1: "1 બેંકમાં વહેંચો",
    split2: "2 બેંકોમાં વહેંચો",
    split3: "3 બેંકોમાં વહેંચો",
    split4: "4 બેંકોમાં વહેંચો",
    split5: "5 બેંકોમાં વહેંચો",
    splitAuto: "કોઈપણ સંખ્યાની બેંકો સાથે મહત્તમ લાભ (ભલામણ કરેલ)",
    hintAutoJoint: "DICGC મર્યાદામાં ટોચની RBI બેંકો (₹10L સુધી) વાપરે છે.",
    hintAutoSingle: "100% DICGC સુરક્ષા માટે ટોચની RBI બેંકો (₹5L સુધી) વાપરે છે.",
    hintFixedN: "ટોચની {n} બેંકોમાં વહેંચે છે (DICGC મર્યાદા: ₹{cap} લાખ).",
    ageEligible: "🎂 ઉંમર: {age} વર્ષ | સીનિયર સિટિઝન પાત્ર",
    ageResident: "🎂 ઉંમર: {age} વર્ષ | સામાન્ય (< 60)",
    ageWarn: "⚠️ ઉંમર: {age} (< 60). સીનિયર દર માટે ≥ 60 જરૂરી.",
    sec2Title: "2. તમારી ફિક્સ્ડ ડિપોઝિટ",
    sec2Subtitle: "એક્સેલ ફાઇલ અપલોડ કરો અથવા નીચે સીધી એન્ટ્રી કરો",
    optUploadTitle: "📂 એક્સેલ ફાઇલ અપલોડ કરો",
    optUploadDesc: "ફાઇલ અપલોડ કરો અથવા ટેમ્પલેટ ડાઉનલોડ કરો",
    optManualTitle: "✍️ એપમાં સીધી એન્ટ્રી કરો",
    optManualDesc: "સ્ક્રીન પર FD વિગતો ઉમેરો",
    badgeReady: "✅ તૈયાર",
    btnUploadFileShort: "📂 ફાઇલ અપલોડ",
    btnRemoveFile: "🗑️ દૂર કરો",
    dropzoneHint: "<strong>\"એક્સેલ ફાઇલ અપલોડ કરો\" ક્લિક કરો</strong> (.xlsx, .xls, .csv)",
    btnUploadExcel: "📂 એક્સેલ ફાઇલ અપલોડ કરો",
    privacyLine: "🔒 100% ખાનગી — સાચા ખાતા નંબર આપશો નહીં.",
    manualPrivacyHint: "🔒 બેંક, રકમ, વ્યાજ અને તારીખો જ દાખલ કરો.",
    btnAddRow: "➕ નવી લાઇન",
    btnClearRows: "🗑️ બધું સાફ કરો",
    thBank: "બેંકનું નામ",
    thAmount: "રકમ (₹)",
    thInt: "વ્યાજ %",
    thStart: "શરૂઆત તારીખ",
    thMat: "પાકતી તારીખ",
    thHolder: "ખાતેદાર",
    statFds: "દાખલ FD",
    statPrincipal: "કુલ મુદ્દલ",
    statMatured: "પાકી ગયેલ",
    btnRunOpt: "🚀 ઓપ્ટિમાઇઝ કરો અને ચેકલિસ્ટ બનાવો",
    resReadyTitle: "✅ પરિણામો તૈયાર છે",
    btnDownloadPdf: "📥 PDF ડાઉનલોડ",
    btnViewPdf: "👁️ PDF જુઓ",
    btnPrint: "🖨️ પ્રિન્ટ",
    kpiGainTitle: "ચોખ્ખો વધારાનો નફો",
    kpiGainDesc: "દંડ બાદ કર્યા પછી",
    kpiCapTitle: "ફેરબદલ કરેલ મૂડી",
    kpiCapDesc: "ટોચની RBI બેંકોમાં",
    kpiActTitle: "કાર્યવાહી યોગ્ય FD",
    kpiDicgcTitle: "DICGC સુરક્ષા",
    kpiFdsSuffix: "{count} FD",
    kpiMaturedSwitches: "{matured} પાકી ગયેલ • {switches} ફેરફાર",
    kpiDicgcSafe: "₹5L બેંક મર્યાદામાં",
    kpiDicgcOver: "₹5L મર્યાદાથી {amt} વધુ",
    kpiAlert: "ચેતવણી",
    previewTitle: "📄 FD ચેકલિસ્ટ પૂર્વાવલોકન",
    previewSubtitle: "'FD checklist.pdf' તરીકે સાચવવા, ઈમેલ કે પ્રિન્ટ કરવા તૈયાર",
    bottomActionsTitle: "તમે આ રિપોર્ટનું શું કરવા માંગો છો?",
    bottomActionsSub: "PDF સાચવો, ઈમેલ મોકલો અથવા પ્રિન્ટ કરો",
    btnSaveReport: "💾 સેવ (Save)",
    btnEmailReport: "✉️ ઈમેલ (Email)",
    btnPrintReport: "🖨️ પ્રિન્ટ (Print)",
    btnRulesToggle: "⚙️ ગણતરીના નિયમો અને RBI માપદંડો",
    btnCopyRules: "📋 કોપી",
    btnDlRules: "💾 ડાઉનલોડ (.md)",
    choiceModalTitle: "📂 એક્સેલ ફાઇલ અપલોડ",
    choiceModalSub: "હાલની ફાઇલ અપલોડ કરવી કે ટેમ્પલેટ ડાઉનલોડ કરવું તે પસંદ કરો",
    choiceOpt1Title: "હાલની ફાઇલ અપલોડ કરો",
    choiceOpt1Desc: "તમારા ડિવાઇસમાંથી Excel કે CSV ફાઇલ પસંદ કરો",
    choiceOpt2Title: "ટેમ્પલેટ ડાઉનલોડ કરો, ભરો અને અપલોડ કરો",
    choiceOpt2Desc: "ખાલી ટેમ્પલેટ ડાઉનલોડ કરી વિગતો ભરી અપલોડ કરો",
    tplDoneTitle: "✅ ટેમ્પલેટ ડાઉનલોડ થઈ ગયું (FD_Portfolio_Template.xlsx)",
    tplDoneDesc: "ફાઇલમાં FD વિગતો ભરીને નીચે અપલોડ કરો.",
    btnUploadFilled: "📂 ભરેલી એક્સેલ અપલોડ કરો",
    btnFillLater: "પછીથી",
    pdfModalTitle: "📑 FD ચેકલિસ્ટ — PDF પૂર્વાવલોકન",
    readyBanner: "તૈયાર! ચેકલિસ્ટ બનાવવા નીચે ક્લિક કરો.",
    completeBefore: "આગળ વધતા પહેલા પૂર્ણ કરો:",
    repTitle: "FD ઓપ્ટિમાઇઝેશન પ્રોગ્રામ — {category} એક્શન ચેકલિસ્ટ",
    repSubtitle: "કઈ FD ક્યાં ખસેડવી (RBI બેંકો અને DICGC સુરક્ષા)",
    repBannerSummary: "{date} સુધીમાં | {sec1Count} પાકેલ FD ({sec1Amt}) + {sec2Count} ફેરફાર FD ({sec2Amt}, +{gain} નફો) + {sec3Count} ચકાસણી",
    repSec1Title: "1. તરત જ પુનઃરોકાણ કરો — {count} પાકી ગયેલ FD",
    repSec2PartTitle: "2. અત્યારે જ તોડીને ખસેડો — {total} FD (ભાગ {part})",
    repSec2ContTitle: "2. અત્યારે જ તોડીને ખસેડો (ભાગ {part}: બાકી {count})",
    repSec2SingleTitle: "2. અત્યારે જ તોડીને ખસેડો — {total} FD",
    repSec3Title: "3. ખસેડતા પહેલા ચકાસો — {count} ખાસ થાપણ (SCSS)",
    repTotalPrincipal: "કુલ મુદ્દલ: {amt}",
    repPrincipalEstGain: "મુદ્દલ: {amt} | અંદાજિત નફો: +{gain}",
    thRepFdNo: "FD નં.",
    thRepBank: "હાલની બેંક",
    thRepAmt: "FD રકમ",
    thRepStart: "શરૂઆત તારીખ",
    thRepMat: "પાકતી તારીખ",
    thRepActionMove: "નવી બેંક (DICGC-સુરક્ષિત)",
    thRepActionRec: "સૂચવેલ પગલું",
    thRepBenefit: "નવું વ્યાજ % અને લાભ",
    thRepRateBenefit: "દર અને લાભ",
    lblRow: "હરોળ {row}",
    lblCurrent: "હાલ: {rate}%",
    lblPen: "દંડ: {pen}%",
    lblTenure: "મુદત: {tenure}",
    lblGain: "નફો: {gain}",
    lblGross: "(+{gross} કુલ)",
    lblJustification: "કારણ:",
    lblSave45k: "₹45,000 બચાવો",
    lblKeepIfScss: "(SCSS હોય તો રાખો)",
    jointSuffix: " (જોઈન્ટ)",
    repNotesTitle: "મહત્વની નોંધો અને નિયમો",
    note1Label: "1. ક્રમિક FD ID:",
    note1Desc: "તમારી એક્સેલ ફાઇલના હરોળ નંબર સીધા જોડાયેલા છે.",
    note2Label: "2. પાકતી તારીખ (*):",
    note2Desc: "* નિશાનીવાળી 1930/1931 તારીખો સુધારીને 2030/2031 કરવામાં આવી છે.",
    note3Label: "3. જાળવી રાખેલ ({count}):",
    note3Desc: "નુકસાન કે ₹1,500 થી ઓછા નફાવાળી FD અને લોકર/બોન્ડ જાળવી રાખવામાં આવ્યા છે.",
    note4Label: "4. DICGC ₹5 લાખ મર્યાદા:",
    note4Desc: "44 RBI બેંકોમાં પ્રતિ ખાતા પ્રકાર ₹5,00,000 મર્યાદા જાળવવામાં આવી છે.",
    repFooterSource: "FD ઓપ્ટિમાઇઝેશન પ્રોગ્રામ — {category} ચેકલિસ્ટ | સ્ત્રોત: RBI 44-બેંક યાદી",
    repPageOf: "પાનું {current} / {total}",
    justMatured: "{matDate} ના રોજ પાકી ({days} દિવસ થયા), 0% દંડ. {amt} નું પુનઃરોકાણ કરવાથી +{gain} વધુ નફો અને {safety}.",
    justSafetyFull: "₹5 લાખ મર્યાદામાં 100% DICGC સુરક્ષા",
    justSafetySplit: "પસંદ કરેલ બેંક વિભાજન મુજબ ફાળવણી",
    justSwitch: "{elapsed} દિવસ પૂરા; {remDays} દિવસ ({remYrs} વર્ષ) બાકી. {pen}% દંડ ({penCost}) છતાં +{spread}% વધારાથી +{gain} ચોખ્ખો નફો.{splitNote}",
    justSplitAddon: " {count} ભાગમાં વહેંચેલ: {details}.",
    justScssAction: "બંધ કરતા પહેલા SCSS છે કે કેમ તે ચકાસો (1.5% દંડ = ₹45,000 નુકસાન).",
    justScssBody: "₹30,00,000 મુદ્દલ, 5 વર્ષની મુદત અને 8.20% દર SCSS સાથે મેળ ખાય છે.",
    emailAccountLine: "ખાતું: {mode} | {split}",
    emailNetGain: "ચોખ્ખો વધારાનો નફો: +{gain}",
    emailTotalCap: "કુલ ફેરબદલ મૂડી: {amt}",
    emailRetained: "જાળવેલ FD: {count}",
    emailGeneratedBy: "BB Innovators — FD ઓપ્ટિમાઇઝેશન પ્રોગ્રામ"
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
    legalEdu: "<strong>শিক্ষামূলক নির্দেশিকা:</strong> ফলাফল শুধুমাত্র দিকনির্দেশনার জন্য।",
    legalPrivacy: "<strong>১০০% ব্যক্তিগত:</strong> আসল ব্যাংক অ্যাকাউন্ট নম্বর দেবেন না।",
    chkAcceptLabel: "আমি বুঝতে পারছি এটি শুধুমাত্র নির্দেশনার জন্য এবং নিজের সিদ্ধান্তের দায়িত্ব নিচ্ছি।",
    footerLocalNote: "🔒 আপনার ব্রাউজারে ১০০% নিরাপদ",
    btnCheckToStart: "🔒 শুরু করতে উপরের বক্সে টিক দিন",
    btnStartOptimizing: "✓ শুরু করুন",
    sec1Title: "1. বিনিয়োগকারীর তথ্য ও অ্যাকাউন্ট মোড",
    sec1Subtitle: "FD বিভাগ, সিঙ্গেল বা জয়েন্ট অ্যাকাউন্ট ও ব্যাংকের সংখ্যা নির্বাচন করুন",
    lblCategory: "FD বিভাগ",
    catSenior: "সিনিয়র সিটিজেন FD (৬০+ বছর)",
    catResident: "সাধারণ FD (< ৬০ বছর)",
    catNro: "NRO FD",
    catNri: "NRI FD (NRE করমুক্ত)",
    lblDob: "জন্ম তারিখ",
    lblInvestorName: "বিনিয়োগকারীর নাম",
    lblAccountMode: "অ্যাকাউন্ট মোড",
    optSingleTitle: "👤 সিঙ্গেল অ্যাকাউন্ট",
    optSingleDesc: "প্রতি ব্যাংকে ₹৫ লক্ষ DICGC সীমা",
    optJointTitle: "👥 জয়েন্ট অ্যাকাউন্ট",
    optJointDesc: "প্রতি ব্যাংকে ₹১০ লক্ষ পর্যন্ত বীমা",
    lblSplitOption: "ব্যাংক বিভাজন বিকল্প",
    split1: "১টি ব্যাংকে ভাগ করুন",
    split2: "২টি ব্যাংকে ভাগ করুন",
    split3: "৩টি ব্যাংকে ভাগ করুন",
    split4: "৪টি ব্যাংকে ভাগ করুন",
    split5: "৫টি ব্যাংকে ভাগ করুন",
    splitAuto: "যেকোনো সংখ্যক ব্যাংকে সর্বোচ্চ সুবিধা (সুপারিশকৃত)",
    hintAutoJoint: "DICGC সীমার মধ্যে সেরা RBI ব্যাংক (প্রতি ব্যাংকে ₹১০ লক্ষ পর্যন্ত) ব্যবহার করে।",
    hintAutoSingle: "১০০% DICGC নিরাপত্তার জন্য সেরা RBI ব্যাংক (₹৫ লক্ষ পর্যন্ত) ব্যবহার করে।",
    hintFixedN: "শীর্ষ {n}টি ব্যাংকে ভাগ করে (DICGC সীমা: ₹{cap} লক্ষ)।",
    ageEligible: "🎂 বয়স: {age} বছর | সিনিয়র সিটিজেন যোগ্য",
    ageResident: "🎂 বয়স: {age} বছর | সাধারণ (< ৬০)",
    ageWarn: "⚠️ বয়স: {age} (< ৬০)। সিনিয়র হারের জন্য ≥ ৬০ প্রয়োজন।",
    sec2Title: "2. আপনার ফিক্সড ডিপোজিট",
    sec2Subtitle: "এক্সেল ফাইল আপলোড করুন অথবা সরাসরি নিচে লিখুন",
    optUploadTitle: "📂 এক্সেল ফাইল আপলোড করুন",
    optUploadDesc: "ফাইল আপলোড করুন বা টেমপ্লেট ডাউনলোড করুন",
    optManualTitle: "✍️ সরাসরি অ্যাপে লিখুন",
    optManualDesc: "স্ক্রিনে একের পর এক FD যোগ করুন",
    badgeReady: "✅ প্রস্তুত",
    btnUploadFileShort: "📂 ফাইল আপলোড",
    btnRemoveFile: "🗑️ মুছুন",
    dropzoneHint: "<strong>\"এক্সেল ফাইল আপলোড করুন\" ক্লিক করুন</strong> (.xlsx, .xls, .csv)",
    btnUploadExcel: "📂 এক্সেল ফাইল আপলোড করুন",
    privacyLine: "🔒 ১০০% ব্যক্তিগত — আসল অ্যাকাউন্ট নম্বর দেবেন না।",
    manualPrivacyHint: "🔒 ব্যাংক, পরিমাণ, সুদ এবং তারিখ লিখুন।",
    btnAddRow: "➕ নতুন সারি",
    btnClearRows: "🗑️ সব মুছুন",
    thBank: "ব্যাংকের নাম",
    thAmount: "পরিমাণ (₹)",
    thInt: "সুদ %",
    thStart: "শুরুর তারিখ",
    thMat: "মেয়াদ তারিখ",
    thHolder: "হোল্ডারের নাম",
    statFds: "মোট FD",
    statPrincipal: "মোট আসল",
    statMatured: "মেয়াদ উত্তীর্ণ",
    btnRunOpt: "🚀 অপ্টিমাইজ করুন ও চেকলিস্ট তৈরি করুন",
    resReadyTitle: "✅ ফলাফল প্রস্তুত",
    btnDownloadPdf: "📥 PDF ডাউনলোড",
    btnViewPdf: "👁️ PDF দেখুন",
    btnPrint: "🖨️ প্রিন্ট",
    kpiGainTitle: "নিট অতিরিক্ত লাভ",
    kpiGainDesc: "জরিমানা বাদ দেওয়ার পর",
    kpiCapTitle: "পুনঃবিনিয়োগ মূলধন",
    kpiCapDesc: "শীর্ষ RBI ব্যাংকে",
    kpiActTitle: "কার্যকরী FD",
    kpiDicgcTitle: "DICGC নিরাপত্তা",
    kpiFdsSuffix: "{count}টি FD",
    kpiMaturedSwitches: "{matured} মেয়াদ পূর্ণ • {switches} পরিবর্তন",
    kpiDicgcSafe: "₹৫ লক্ষ ব্যাংক সীমার মধ্যে",
    kpiDicgcOver: "₹৫ লক্ষ সীমার চেয়ে {amt} বেশি",
    kpiAlert: "সতর্কতা",
    previewTitle: "📄 FD চেকলিস্ট প্রিভিউ",
    previewSubtitle: "'FD checklist.pdf' সংরক্ষণ, ইমেইল বা প্রিন্ট করার জন্য প্রস্তুত",
    bottomActionsTitle: "এই রিপোর্টটি দিয়ে আপনি কী করতে চান?",
    bottomActionsSub: "PDF সংরক্ষণ করুন, ইমেইল পাঠান বা প্রিন্ট করুন",
    btnSaveReport: "💾 সেভ (Save)",
    btnEmailReport: "✉️ ইমেইল (Email)",
    btnPrintReport: "🖨️ প্রিন্ট (Print)",
    btnRulesToggle: "⚙️ হিসাবের নিয়ম ও RBI শর্তাবলী",
    btnCopyRules: "📋 কপি করুন",
    btnDlRules: "💾 ডাউনলোড (.md)",
    choiceModalTitle: "📂 এক্সেল ফাইল আপলোড",
    choiceModalSub: "ফাইল আপলোড করবেন নাকি টেমপ্লেট ডাউনলোড করবেন বেছে নিন",
    choiceOpt1Title: "বিদ্যমান ফাইল আপলোড করুন",
    choiceOpt1Desc: "আপনার ডিভাইস থেকে Excel বা CSV ফাইল বেছে নিন",
    choiceOpt2Title: "টেমপ্লেট ডাউনলোড করে পূরণ করে আপলোড করুন",
    choiceOpt2Desc: "খালি টেমপ্লেট ডাউনলোড করে FD তথ্য লিখে আপলোড করুন",
    tplDoneTitle: "✅ টেমপ্লেট ডাউনলোড হয়েছে (FD_Portfolio_Template.xlsx)",
    tplDoneDesc: "ফাইলটি পূরণ করে নিচে আপলোড করুন।",
    btnUploadFilled: "📂 পূরণ করা এক্সেল আপলোড",
    btnFillLater: "পরে",
    pdfModalTitle: "📑 FD চেকলিস্ট — PDF প্রিভিউ",
    readyBanner: "প্রস্তুত! চেকলিস্ট তৈরি করতে নিচে ক্লিক করুন।",
    completeBefore: "শুরু করার আগে সম্পূর্ণ করুন:",
    repTitle: "FD অপ্টিমাইজেশন প্রোগ্রাম — {category} অ্যাকশন চেকলিস্ট",
    repSubtitle: "কোন FD কোথায় সরাবেন (RBI ব্যাংক ও DICGC সুরক্ষা)",
    repBannerSummary: "{date} অনুযায়ী | {sec1Count} মেয়াদ পূর্ণ FD ({sec1Amt}) + {sec2Count} পরিবর্তনযোগ্য FD ({sec2Amt}, +{gain} লাভ) + {sec3Count} যাচাইযোগ্য",
    repSec1Title: "1. অবিলম্বে পুনঃবিনিয়োগ করুন — {count} মেয়াদ পূর্ণ FD",
    repSec2PartTitle: "2. এখনই ভেঙে সরান — {total}টি FD (অংশ {part})",
    repSec2ContTitle: "2. এখনই ভেঙে সরান (অংশ {part}: বাকি {count}টি)",
    repSec2SingleTitle: "2. এখনই ভেঙে সরান — {total}টি FD",
    repSec3Title: "3. সরানোর আগে যাচাই করুন — {count} বিশেষ আমানত (SCSS)",
    repTotalPrincipal: "মোট আসল: {amt}",
    repPrincipalEstGain: "আসল: {amt} | সম্ভাব্য লাভ: +{gain}",
    thRepFdNo: "FD নং",
    thRepBank: "বর্তমান ব্যাংক",
    thRepAmt: "FD পরিমাণ",
    thRepStart: "শুরুর তারিখ",
    thRepMat: "মেয়াদ তারিখ",
    thRepActionMove: "নতুন ব্যাংক (DICGC-নিরাপদ)",
    thRepActionRec: "প্রস্তাবিত পদক্ষেপ",
    thRepBenefit: "নতুন সুদ % ও লাভ",
    thRepRateBenefit: "হার ও লাভ",
    lblRow: "সারি {row}",
    lblCurrent: "বর্তমান: {rate}%",
    lblPen: "জরিমানা: {pen}%",
    lblTenure: "মেয়াদ: {tenure}",
    lblGain: "লাভ: {gain}",
    lblGross: "(+{gross} মোট)",
    lblJustification: "ব্যাখ্যা:",
    lblSave45k: "₹45,000 সাশ্রয়",
    lblKeepIfScss: "(SCSS হলে রাখুন)",
    jointSuffix: " (জয়েন্ট)",
    repNotesTitle: "গুরুত্বপূর্ণ নোট ও নিয়মাবলী",
    note1Label: "1. ক্রমিক FD ID:",
    note1Desc: "আপনার এক্সেল সারি নম্বর সরাসরি যুক্ত রয়েছে।",
    note2Label: "2. মেয়াদ তারিখ (*):",
    note2Desc: "* চিহ্নিত ১৯৩০/১৯৩১ সালের ভুল ২০৩০/২০৩১-এ ঠিক করা হয়েছে।",
    note3Label: "3. সংরক্ষিত ({count}):",
    note3Desc: "জরিমানা ক্ষতি বা ₹১,৫০০-এর কম লাভের FD ও লকার/বন্ড রাখা হয়েছে।",
    note4Label: "4. DICGC ₹৫ লক্ষ সীমা:",
    note4Desc: "৪৪টি RBI ব্যাংকে প্রতি অ্যাকাউন্ট ক্ষমতায় ₹৫,০০,০০০ সীমা বজায় রাখা হয়েছে।",
    repFooterSource: "FD অপ্টিমাইজেশন প্রোগ্রাম — {category} চেকলিস্ট | উৎস: RBI ৪৪-ব্যাংক তালিকা",
    repPageOf: "পৃষ্ঠা {current} / {total}",
    justMatured: "{matDate}-এ মেয়াদ পূর্ণ ({days} দিন অতিক্রান্ত), ০% জরিমানা। {amt} পুনঃবিনিয়োগে +{gain} অতিরিক্ত লাভ এবং {safety}।",
    justSafetyFull: "₹৫ লক্ষ সীমার মধ্যে ১০০% DICGC নিরাপত্তা",
    justSafetySplit: "নির্বাচিত ব্যাংক বিভাজন অনুযায়ী বণ্টন",
    justSwitch: "{elapsed} দিন অতিবাহিত; {remDays} দিন ({remYrs} বছর) বাকি। {pen}% জরিমানা ({penCost}) বাদেও +{spread}% বৃদ্ধিতে +{gain} নিট লাভ।{splitNote}",
    justSplitAddon: " {count} ভাগে বিভক্ত: {details}।",
    justScssAction: "ভাঙার আগে SCSS কি না যাচাই করুন (১.৫% জরিমানা = ₹45,000 ক্ষতি)।",
    justScssBody: "₹30,00,000 আসল, ৫ বছর মেয়াদ এবং ৮.২০% সুদ SCSS স্কিমের সাথে মিলে যায়।",
    emailAccountLine: "অ্যাকাউন্ট: {mode} | {split}",
    emailNetGain: "নিট অতিরিক্ত লাভ: +{gain}",
    emailTotalCap: "মোট স্থানান্তরিত মূলধন: {amt}",
    emailRetained: "সংরক্ষিত FD: {count}",
    emailGeneratedBy: "BB Innovators — FD অপ্টিমাইজেশন প্রোগ্রাম"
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
    legalEdu: "<strong>ਸਿੱਖਿਆਦਾਇਕ ਮਾਰਗਦਰਸ਼ਨ:</strong> ਨਤੀਜੇ ਸਿਰਫ਼ ਜਾਣਕਾਰੀ ਲਈ ਹਨ।",
    legalPrivacy: "<strong>100% ਨਿੱਜੀ:</strong> ਅਸਲੀ ਬੈਂਕ ਖਾਤਾ ਨੰਬਰ ਕਦੇ ਨਾ ਭਰੋ।",
    chkAcceptLabel: "ਮੈਂ ਸਮਝਦਾ ਹਾਂ ਕਿ ਇਹ ਸਿਰਫ਼ ਮਾਰਗਦਰਸ਼ਨ ਲਈ ਹੈ।",
    footerLocalNote: "🔒 ਤੁਹਾਡੇ ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ 100% ਸੁਰੱਖਿਅਤ",
    btnCheckToStart: "🔒 ਸ਼ੁਰੂ ਕਰਨ ਲਈ ਉੱਪਰ ਟਿੱਕ ਕਰੋ",
    btnStartOptimizing: "✓ ਸ਼ੁਰੂ ਕਰੋ",
    sec1Title: "1. ਨਿਵੇਸ਼ਕ ਵੇਰਵੇ ਅਤੇ ਖਾਤਾ ਕਿਸਮ",
    sec1Subtitle: "FD ਸ਼੍ਰੇਣੀ, ਸਿੰਗਲ ਜਾਂ ਜੁਆਇੰਟ ਖਾਤਾ ਅਤੇ ਬੈਂਕਾਂ ਦੀ ਗਿਣਤੀ ਚੁਣੋ",
    lblCategory: "FD ਸ਼੍ਰੇਣੀ",
    catSenior: "ਸੀਨੀਅਰ ਸਿਟੀਜ਼ਨ FD (60+ ਸਾਲ)",
    catResident: "ਆਮ FD (< 60 ਸਾਲ)",
    catNro: "NRO FD",
    catNri: "NRI FD (NRE ਟੈਕਸ-ਮੁਕਤ)",
    lblDob: "ਜਨਮ ਮਿਤੀ",
    lblInvestorName: "ਨਿਵੇਸ਼ਕ ਦਾ ਨਾਮ",
    lblAccountMode: "ਖਾਤਾ ਕਿਸਮ",
    optSingleTitle: "👤 ਸਿੰਗਲ ਖਾਤਾ",
    optSingleDesc: "ਪ੍ਰਤੀ ਬੈਂਕ ₹5 ਲੱਖ DICGC ਸੀਮਾ",
    optJointTitle: "👥 ਜੁਆਇੰਟ ਖਾਤਾ",
    optJointDesc: "ਪ੍ਰਤੀ ਬੈਂਕ ₹10 ਲੱਖ ਤੱਕ ਸੁਰੱਖਿਆ",
    lblSplitOption: "ਬੈਂਕ ਵੰਡ ਵਿਕਲਪ",
    split1: "1 ਬੈਂਕ ਵਿੱਚ ਵੰਡੋ",
    split2: "2 ਬੈਂਕਾਂ ਵਿੱਚ ਵੰਡੋ",
    split3: "3 ਬੈਂਕਾਂ ਵਿੱਚ ਵੰਡੋ",
    split4: "4 ਬੈਂਕਾਂ ਵਿੱਚ ਵੰਡੋ",
    split5: "5 ਬੈਂਕਾਂ ਵਿੱਚ ਵੰਡੋ",
    splitAuto: "ਕਿੰਨੇ ਵੀ ਬੈਂਕਾਂ ਨਾਲ ਵੱਧ ਤੋਂ ਵੱਧ ਲਾਭ (ਸਿਫ਼ਾਰਸ਼ੀ)",
    hintAutoJoint: "DICGC ਸੀਮਾ ਅੰਦਰ ਚੋਟੀ ਦੇ RBI ਬੈਂਕ (₹10L ਤੱਕ) ਵਰਤਦਾ ਹੈ।",
    hintAutoSingle: "100% DICGC ਸੁਰੱਖਿਆ ਲਈ ਚੋਟੀ ਦੇ RBI ਬੈਂਕ (₹5L ਤੱਕ) ਵਰਤਦਾ ਹੈ।",
    hintFixedN: "ਚੋਟੀ ਦੇ {n} ਬੈਂਕਾਂ ਵਿੱਚ ਵੰਡ (DICGC ਸੀਮਾ: ₹{cap} ਲੱਖ)।",
    ageEligible: "🎂 ਉਮਰ: {age} ਸਾਲ | ਸੀਨੀਅਰ ਸਿਟੀਜ਼ਨ ਯੋਗ",
    ageResident: "🎂 ਉਮਰ: {age} ਸਾਲ | ਆਮ (< 60)",
    ageWarn: "⚠️ ਉਮਰ: {age} (< 60). ਸੀਨੀਅਰ ਦਰਾਂ ਲਈ ≥ 60 ਲੋੜੀਂਦਾ ਹੈ।",
    sec2Title: "2. ਤੁਹਾਡੀਆਂ ਫਿਕਸਡ ਡਿਪਾਜ਼ਿਟਾਂ",
    sec2Subtitle: "ਐਕਸਲ ਫ਼ਾਈਲ ਅੱਪਲੋਡ ਕਰੋ ਜਾਂ ਸਿੱਧਾ ਹੇਠਾਂ ਦਰਜ ਕਰੋ",
    optUploadTitle: "📂 ਐਕਸਲ ਫ਼ਾਈਲ ਅੱਪਲੋਡ ਕਰੋ",
    optUploadDesc: "ਫ਼ਾਈਲ ਅੱਪਲੋਡ ਕਰੋ ਜਾਂ ਟੈਮਪਲੇਟ ਡਾਊਨਲੋਡ ਕਰੋ",
    optManualTitle: "✍️ ਸਿੱਧਾ ਐਪ ਵਿੱਚ ਦਰਜ ਕਰੋ",
    optManualDesc: "ਸਕ੍ਰੀਨ 'ਤੇ FD ਵੇਰਵੇ ਸ਼ਾਮਲ ਕਰੋ",
    badgeReady: "✅ ਤਿਆਰ",
    btnUploadFileShort: "📂 ਫ਼ਾਈਲ ਅੱਪਲੋਡ",
    btnRemoveFile: "🗑️ ਹਟਾਓ",
    dropzoneHint: "<strong>\"ਐਕਸਲ ਫ਼ਾਈਲ ਅੱਪਲੋਡ ਕਰੋ\" 'ਤੇ ਕਲਿੱਕ ਕਰੋ</strong> (.xlsx, .xls, .csv)",
    btnUploadExcel: "📂 ਐਕਸਲ ਫ਼ਾਈਲ ਅੱਪਲੋਡ ਕਰੋ",
    privacyLine: "🔒 100% ਨਿੱਜੀ — ਅਸਲੀ ਖਾਤਾ ਨੰਬਰ ਨਾ ਭਰੋ।",
    manualPrivacyHint: "🔒 ਬੈਂਕ, ਰਕਮ, ਵਿਆਜ ਅਤੇ ਮਿਤੀਆਂ ਭਰੋ।",
    btnAddRow: "➕ ਨਵੀਂ ਕਤਾਰ",
    btnClearRows: "🗑️ ਸਭ ਸਾਫ਼ ਕਰੋ",
    thBank: "ਬੈਂਕ ਦਾ ਨਾਮ",
    thAmount: "ਰਕਮ (₹)",
    thInt: "ਵਿਆਜ %",
    thStart: "ਸ਼ੁਰੂ ਮਿਤੀ",
    thMat: "ਪੂਰੀ ਮਿਤੀ",
    thHolder: "ਖਾਤਾਧਾਰਕ",
    statFds: "ਦਰਜ FD",
    statPrincipal: "ਕੁੱਲ ਮੂਲਧਨ",
    statMatured: "ਮਿਆਦ ਪੂਰੀ",
    btnRunOpt: "🚀 ਓਪਟੀਮਾਈਜ਼ ਕਰੋ ਅਤੇ ਚੈੱਕਲਿਸਟ ਬਣਾਓ",
    resReadyTitle: "✅ ਨਤੀਜੇ ਤਿਆਰ ਹਨ",
    btnDownloadPdf: "📥 PDF ਡਾਊਨਲੋਡ",
    btnViewPdf: "👁️ PDF ਦੇਖੋ",
    btnPrint: "🖨️ ਪ੍ਰਿੰਟ",
    kpiGainTitle: "ਕੁੱਲ ਵਾਧੂ ਲਾਭ",
    kpiGainDesc: "ਜੁਰਮਾਨਾ ਘਟਾਉਣ ਤੋਂ ਬਾਅਦ",
    kpiCapTitle: "ਮੁੜ-ਨਿਵੇਸ਼ ਪੂੰਜੀ",
    kpiCapDesc: "ਚੋਟੀ ਦੇ RBI ਬੈਂਕਾਂ ਵਿੱਚ",
    kpiActTitle: "ਕਾਰਵਾਈ ਯੋਗ FD",
    kpiDicgcTitle: "DICGC ਸੁਰੱਖਿਆ",
    kpiFdsSuffix: "{count} FD",
    kpiMaturedSwitches: "{matured} ਪੂਰੀ • {switches} ਬਦਲਾਅ",
    kpiDicgcSafe: "₹5L ਬੈਂਕ ਸੀਮਾ ਦੇ ਅੰਦਰ",
    kpiDicgcOver: "₹5L ਸੀਮਾ ਤੋਂ {amt} ਵੱਧ",
    kpiAlert: "ਚੇਤਾਵਨੀ",
    previewTitle: "📄 FD ਚੈੱਕਲਿਸਟ ਪ੍ਰੀਵਿਊ",
    previewSubtitle: "'FD checklist.pdf' ਸੇਵ, ਈਮੇਲ ਜਾਂ ਪ੍ਰਿੰਟ ਕਰਨ ਲਈ ਤਿਆਰ",
    bottomActionsTitle: "ਤੁਸੀਂ ਇਸ ਰਿਪੋਰਟ ਨਾਲ ਕੀ ਕਰਨਾ ਚਾਹੁੰਦੇ ਹੋ?",
    bottomActionsSub: "PDF ਸੇਵ ਕਰੋ, ਈਮੇਲ ਭੇਜੋ ਜਾਂ ਪ੍ਰਿੰਟ ਕਰੋ",
    btnSaveReport: "💾 ਸੇਵ (Save)",
    btnEmailReport: "✉️ ਈਮੇਲ (Email)",
    btnPrintReport: "🖨️ ਪ੍ਰਿੰਟ (Print)",
    btnRulesToggle: "⚙️ ਗਣਨਾ ਨਿਯਮ ਅਤੇ RBI ਮਾਪਦੰਡ",
    btnCopyRules: "📋 ਕਾਪੀ ਕਰੋ",
    btnDlRules: "💾 ਡਾਊਨਲੋਡ (.md)",
    choiceModalTitle: "📂 ਐਕਸਲ ਫ਼ਾਈਲ ਅੱਪਲੋਡ",
    choiceModalSub: "ਮੌਜੂਦਾ ਫ਼ਾਈਲ ਅੱਪਲੋਡ ਕਰਨੀ ਹੈ ਜਾਂ ਟੈਮਪਲੇਟ ਡਾਊਨਲੋਡ ਕਰਨਾ ਹੈ ਚੁਣੋ",
    choiceOpt1Title: "ਮੌਜੂਦਾ ਫ਼ਾਈਲ ਅੱਪਲੋਡ ਕਰੋ",
    choiceOpt1Desc: "ਆਪਣੇ ਡਿਵਾਈਸ ਤੋਂ Excel ਜਾਂ CSV ਫ਼ਾਈਲ ਚੁਣੋ",
    choiceOpt2Title: "ਟੈਮਪਲੇਟ ਡਾਊਨਲੋਡ ਕਰੋ, ਭਰੋ ਅਤੇ ਅੱਪਲੋਡ ਕਰੋ",
    choiceOpt2Desc: "ਖਾਲੀ ਟੈਮਪਲੇਟ ਡਾਊਨਲੋਡ ਕਰਕੇ ਵੇਰਵੇ ਭਰੋ",
    tplDoneTitle: "✅ ਟੈਮਪਲੇਟ ਡਾਊਨਲੋਡ ਹੋ ਗਿਆ (FD_Portfolio_Template.xlsx)",
    tplDoneDesc: "ਫ਼ਾਈਲ ਭਰ ਕੇ ਹੇਠਾਂ ਅੱਪਲੋਡ ਕਰੋ।",
    btnUploadFilled: "📂 ਭਰੀ ਐਕਸਲ ਅੱਪਲੋਡ ਕਰੋ",
    btnFillLater: "ਬਾਅਦ ਵਿੱਚ",
    pdfModalTitle: "📑 FD ਚੈੱਕਲਿਸਟ — PDF ਪ੍ਰੀਵਿਊ",
    readyBanner: "ਤਿਆਰ! ਚੈੱਕਲਿਸਟ ਬਣਾਉਣ ਲਈ ਹੇਠਾਂ ਕਲਿੱਕ ਕਰੋ।",
    completeBefore: "ਅੱਗੇ ਵਧਣ ਤੋਂ ਪਹਿਲਾਂ ਪੂਰਾ ਕਰੋ:",
    repTitle: "FD ਓਪਟੀਮਾਈਜ਼ੇਸ਼ਨ ਪ੍ਰੋਗਰਾਮ — {category} ਐਕਸ਼ਨ ਚੈੱਕਲਿਸਟ",
    repSubtitle: "ਕਿਹੜੀ FD ਕਿੱਥੇ ਬਦਲਣੀ ਹੈ (RBI ਬੈਂਕ ਅਤੇ DICGC ਸੁਰੱਖਿਆ)",
    repBannerSummary: "{date} ਤੱਕ | {sec1Count} ਪੂਰੀ FD ({sec1Amt}) + {sec2Count} ਬਦਲਣਯੋਗ FD ({sec2Amt}, +{gain} ਲਾਭ) + {sec3Count} ਜਾਂਚ",
    repSec1Title: "1. ਤੁਰੰਤ ਮੁੜ-ਨਿਵੇਸ਼ ਕਰੋ — {count} ਮਿਆਦ ਪੂਰੀ FD",
    repSec2PartTitle: "2. ਹੁਣੇ ਤੋੜ ਕੇ ਬਦਲੋ — {total} FD (ਭਾਗ {part})",
    repSec2ContTitle: "2. ਹੁਣੇ ਤੋੜ ਕੇ ਬਦਲੋ (ਭਾਗ {part}: ਬਾਕੀ {count})",
    repSec2SingleTitle: "2. ਹੁਣੇ ਤੋੜ ਕੇ ਬਦਲੋ — {total} FD",
    repSec3Title: "3. ਬਦਲਣ ਤੋਂ ਪਹਿਲਾਂ ਜਾਂਚ ਕਰੋ — {count} ਵਿਸ਼ੇਸ਼ ਜਮ੍ਹਾਂ (SCSS)",
    repTotalPrincipal: "ਕੁੱਲ ਮੂਲਧਨ: {amt}",
    repPrincipalEstGain: "ਮੂਲਧਨ: {amt} | ਅੰਦਾਜ਼ਨ ਲਾਭ: +{gain}",
    thRepFdNo: "FD ਨੰ.",
    thRepBank: "ਮੌਜੂਦਾ ਬੈਂਕ",
    thRepAmt: "FD ਰਕਮ",
    thRepStart: "ਸ਼ੁਰੂ ਮਿਤੀ",
    thRepMat: "ਪੂਰੀ ਮਿਤੀ",
    thRepActionMove: "ਨਵਾਂ ਬੈਂਕ (DICGC-ਸੁਰੱਖਿਅਤ)",
    thRepActionRec: "ਸੁਝਾਈ ਕਾਰਵਾਈ",
    thRepBenefit: "ਨਵੀਂ ਦਰ % ਅਤੇ ਲਾਭ",
    thRepRateBenefit: "ਦਰ ਅਤੇ ਲਾਭ",
    lblRow: "ਕਤਾਰ {row}",
    lblCurrent: "ਮੌਜੂਦਾ: {rate}%",
    lblPen: "ਜੁਰਮਾਨਾ: {pen}%",
    lblTenure: "ਮਿਆਦ: {tenure}",
    lblGain: "ਲਾਭ: {gain}",
    lblGross: "(+{gross} ਕੁੱਲ)",
    lblJustification: "ਕਾਰਨ:",
    lblSave45k: "₹45,000 ਬਚਾਓ",
    lblKeepIfScss: "(SCSS ਹੋਵੇ ਤਾਂ ਰੱਖੋ)",
    jointSuffix: " (ਜੁਆਇੰਟ)",
    repNotesTitle: "ਜ਼ਰੂਰੀ ਨੋਟਸ ਅਤੇ ਨਿਯਮ",
    note1Label: "1. ਲੜੀਵਾਰ FD ID:",
    note1Desc: "ਤੁਹਾਡੀ ਐਕਸਲ ਕਤਾਰ ਨੰਬਰ ਸਿੱਧੇ ਜੁੜੇ ਹੋਏ ਹਨ।",
    note2Label: "2. ਮਿਆਦ ਮਿਤੀਆਂ (*):",
    note2Desc: "* ਨਿਸ਼ਾਨ ਵਾਲੀਆਂ 1930/1931 ਗਲਤੀਆਂ 2030/2031 ਵਿੱਚ ਸੁਧਾਰੀਆਂ ਗਈਆਂ।",
    note3Label: "3. ਰੱਖੀਆਂ ਗਈਆਂ ({count}):",
    note3Desc: "ਘਾਟੇ ਜਾਂ ₹1,500 ਤੋਂ ਘੱਟ ਲਾਭ ਵਾਲੀਆਂ FD ਅਤੇ ਲਾਕਰ/ਬਾਂਡ ਸੁਰੱਖਿਅਤ ਹਨ।",
    note4Label: "4. DICGC ₹5 ਲੱਖ ਸੀਮਾ:",
    note4Desc: "44 RBI ਬੈਂਕਾਂ ਵਿੱਚ ਪ੍ਰਤੀ ਖਾਤਾ ₹5,00,000 ਸੀਮਾ ਲਾਗੂ ਹੈ।",
    repFooterSource: "FD ਓਪਟੀਮਾਈਜ਼ੇਸ਼ਨ ਪ੍ਰੋਗਰਾਮ — {category} ਚੈੱਕਲਿਸਟ | ਸਰੋਤ: RBI 44-ਬੈਂਕ ਸੂਚੀ",
    repPageOf: "ਪੰਨਾ {current} / {total}",
    justMatured: "{matDate} ਨੂੰ ਮਿਆਦ ਪੂਰੀ ({days} ਦਿਨ ਹੋਏ), 0% ਜੁਰਮਾਨਾ। {amt} ਲਗਾਉਣ ਨਾਲ +{gain} ਵਾਧੂ ਲਾਭ ਅਤੇ {safety}।",
    justSafetyFull: "₹5 ਲੱਖ ਸੀਮਾ ਅੰਦਰ 100% DICGC ਸੁਰੱਖਿਆ",
    justSafetySplit: "ਚੁਣੇ ਬੈਂਕ ਵੰਡ ਮੁਤਾਬਕ ਹਿੱਸਾ",
    justSwitch: "{elapsed} ਦਿਨ ਪੂਰੇ; {remDays} ਦਿਨ ({remYrs} ਸਾਲ) ਬਾਕੀ। {pen}% ਜੁਰਮਾਨਾ ({penCost}) ਕੱਟ ਕੇ ਵੀ +{spread}% ਵਾਧੇ ਨਾਲ +{gain} ਸ਼ੁੱਧ ਲਾਭ।{splitNote}",
    justSplitAddon: " {count} ਹਿੱਸਿਆਂ ਵਿੱਚ ਵੰਡ: {details}।",
    justScssAction: "ਬੰਦ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ SCSS ਦੀ ਜਾਂਚ ਕਰੋ (1.5% ਜੁਰਮਾਨਾ = ₹45,000 ਘਾਟਾ)।",
    justScssBody: "₹30,00,000 ਮੂਲਧਨ, 5 ਸਾਲ ਮਿਆਦ ਅਤੇ 8.20% ਦਰ SCSS ਨਾਲ ਮੇਲ ਖਾਂਦੇ ਹਨ।",
    emailAccountLine: "ਖਾਤਾ: {mode} | {split}",
    emailNetGain: "ਵਾਧੂ ਸ਼ੁੱਧ ਲਾਭ: +{gain}",
    emailTotalCap: "ਕੁੱਲ ਬਦਲੀ ਪੂੰਜੀ: {amt}",
    emailRetained: "ਰੱਖੀਆਂ FD: {count}",
    emailGeneratedBy: "BB Innovators — FD ਓਪਟੀਮਾਈਜ਼ੇਸ਼ਨ ਪ੍ਰੋਗਰਾਮ"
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
    legalEdu: "<strong>ଶିକ୍ଷାଗତ ମାର୍ଗଦର୍ଶନ:</strong> ଫଳାଫଳ କେବଳ ସୂଚନା ପାଇଁ।",
    legalPrivacy: "<strong>୧୦୦% ଗୋପନୀୟ:</strong> ପ୍ରକୃତ ବ୍ୟାଙ୍କ ଆକାଉଣ୍ଟ ନମ୍ବର ଦିଅନ୍ତୁ ନାହିଁ।",
    chkAcceptLabel: "ଏହା କେବଳ ମାର୍ଗଦର୍ଶନ ପାଇଁ ବୋଲି ମୁଁ ବୁଝୁଛି।",
    footerLocalNote: "🔒 ଆପଣଙ୍କ ବ୍ରାଉଜରରେ ୧୦୦% ସୁରକ୍ଷିତ",
    btnCheckToStart: "🔒 ଆରମ୍ଭ କରିବାକୁ ଉପରେ ଟିକ୍ କରନ୍ତୁ",
    btnStartOptimizing: "✓ ଆରମ୍ଭ କରନ୍ତୁ",
    sec1Title: "1. ନିବେଶକ ବିବରଣୀ ଓ ଆକାଉଣ୍ଟ ପ୍ରକାର",
    sec1Subtitle: "FD ବର୍ଗ, ସିଙ୍ଗଲ୍ କିମ୍ବା ଜଏଣ୍ଟ୍ ଆକାଉଣ୍ଟ ଓ ବ୍ୟାଙ୍କ ସଂଖ୍ୟା ବାଛନ୍ତୁ",
    lblCategory: "FD ବର୍ଗ",
    catSenior: "ବରିଷ୍ଠ ନାଗରିକ FD (୬୦+ ବର୍ଷ)",
    catResident: "ସାଧାରଣ FD (< ୬୦ ବର୍ଷ)",
    catNro: "NRO FD",
    catNri: "NRI FD (NRE କର-ମୁକ୍ତ)",
    lblDob: "ଜନ୍ମ ତାରିଖ",
    lblInvestorName: "ନିବେଶକଙ୍କ ନାମ",
    lblAccountMode: "ଆକାଉଣ୍ଟ ପ୍ରକାର",
    optSingleTitle: "👤 ସିଙ୍ଗଲ୍ ଆକାଉଣ୍ଟ",
    optSingleDesc: "ପ୍ରତି ବ୍ୟାଙ୍କରେ ₹୫ ଲକ୍ଷ DICGC ସୀମା",
    optJointTitle: "👥 ଜଏଣ୍ଟ୍ ଆକାଉଣ୍ଟ",
    optJointDesc: "ପ୍ରତି ବ୍ୟାଙ୍କରେ ₹୧୦ ଲକ୍ଷ ପର୍ଯ୍ୟନ୍ତ ସୁରକ୍ଷା",
    lblSplitOption: "ବ୍ୟାଙ୍କ ବିଭାଜନ ବିକଳ୍ପ",
    split1: "୧ଟି ବ୍ୟାଙ୍କରେ ବାଣ୍ଟନ୍ତୁ",
    split2: "୨ଟି ବ୍ୟାଙ୍କରେ ବାଣ୍ଟନ୍ତୁ",
    split3: "୩ଟି ବ୍ୟାଙ୍କରେ ବାଣ୍ଟନ୍ତୁ",
    split4: "୪ଟି ବ୍ୟାଙ୍କରେ ବାଣ୍ଟନ୍ତୁ",
    split5: "୫ଟି ବ୍ୟାଙ୍କରେ ବାଣ୍ଟନ୍ତୁ",
    splitAuto: "ଯେକୌଣସି ସଂଖ୍ୟକ ବ୍ୟାଙ୍କ ସହ ସର୍ବାଧିକ ଲାଭ (ପରାମର୍ଶିତ)",
    hintAutoJoint: "DICGC ସୀମା ମଧ୍ୟରେ ଶ୍ରେଷ୍ଠ RBI ବ୍ୟାଙ୍କ (₹୧୦L ପର୍ଯ୍ୟନ୍ତ) ବ୍ୟବହାର କରେ।",
    hintAutoSingle: "୧୦୦% DICGC ସୁରକ୍ଷା ପାଇଁ ଶ୍ରେଷ୍ଠ RBI ବ୍ୟାଙ୍କ (₹୫L ପର୍ଯ୍ୟନ୍ତ) ବ୍ୟବହାର କରେ।",
    hintFixedN: "ଶୀର୍ଷ {n} ବ୍ୟାଙ୍କରେ ବିଭାଜନ (DICGC ସୀମା: ₹{cap} ଲକ୍ଷ)।",
    ageEligible: "🎂 ବୟସ: {age} ବର୍ଷ | ବରିଷ୍ଠ ନାଗରିକ ଯୋଗ୍ୟ",
    ageResident: "🎂 ବୟସ: {age} ବର୍ଷ | ସାଧାରଣ (< ୬୦)",
    ageWarn: "⚠️ ବୟସ: {age} (< ୬୦)। ବରିଷ୍ଠ ହାର ପାଇଁ ≥ ୬୦ ଆବଶ୍ୟକ।",
    sec2Title: "2. ଆପଣଙ୍କ ଫିକ୍ସଡ୍ ଡିପୋଜିଟ୍",
    sec2Subtitle: "ଏକ୍ସେଲ୍ ଫାଇଲ୍ ଅପଲୋଡ୍ କରନ୍ତୁ କିମ୍ବା ସିଧାସଳଖ ଲେଖନ୍ତୁ",
    optUploadTitle: "📂 ଏକ୍ସେଲ୍ ଫାଇଲ୍ ଅପଲୋଡ୍ କରନ୍ତୁ",
    optUploadDesc: "ଫାଇଲ୍ ଅପଲୋଡ୍ କରନ୍ତୁ କିମ୍ବା ଟେମ୍ପଲେଟ୍ ଡାଉନଲୋଡ୍ କରନ୍ତୁ",
    optManualTitle: "✍️ ସିଧାସଳଖ ଆପ୍‌ରେ ଲେଖନ୍ତୁ",
    optManualDesc: "ସ୍କ୍ରିନରେ FD ବିବରଣୀ ଯୋଗ କରନ୍ତୁ",
    badgeReady: "✅ ପ୍ରସ୍ତୁତ",
    btnUploadFileShort: "📂 ଫାଇଲ୍ ଅପଲୋଡ୍",
    btnRemoveFile: "🗑️ ହଟାନ୍ତୁ",
    dropzoneHint: "<strong>\"ଏକ୍ସେଲ୍ ଫାଇଲ୍ ଅପଲୋଡ୍\" କ୍ଲିକ୍ କରନ୍ତୁ</strong> (.xlsx, .xls, .csv)",
    btnUploadExcel: "📂 ଏକ୍ସେଲ୍ ଫାଇଲ୍ ଅପଲୋଡ୍ କରନ୍ତୁ",
    privacyLine: "🔒 ୧୦୦% ଗୋପନୀୟ — ପ୍ରକୃତ ଆକାଉଣ୍ଟ ନମ୍ବର ଦିଅନ୍ତୁ ନାହିଁ।",
    manualPrivacyHint: "🔒 ବ୍ୟାଙ୍କ, ଟଙ୍କା, ସୁଧ ଓ ତାରିଖ ଲେଖନ୍ତୁ।",
    btnAddRow: "➕ ନୂଆ ଧାଡ଼ି",
    btnClearRows: "🗑️ ସବୁ ସଫା କରନ୍ତୁ",
    thBank: "ବ୍ୟାଙ୍କ ନାମ",
    thAmount: "ଟଙ୍କା (₹)",
    thInt: "ସୁଧ %",
    thStart: "ଆରମ୍ଭ ତାରିଖ",
    thMat: "ସମାପ୍ତି ତାରିଖ",
    thHolder: "ଆକାଉଣ୍ଟଧାରୀ",
    statFds: "ମୋଟ FD",
    statPrincipal: "ମୋଟ ମୂଳଧନ",
    statMatured: "ସମାପ୍ତ FD",
    btnRunOpt: "🚀 ଅପ୍ଟିମାଇଜ୍ କରନ୍ତୁ ଓ ଚେକଲିଷ୍ଟ ପାଆନ୍ତୁ",
    resReadyTitle: "✅ ଫଳାଫଳ ପ୍ରସ୍ତୁତ",
    btnDownloadPdf: "📥 PDF ଡାଉନଲୋଡ୍",
    btnViewPdf: "👁️ PDF ଦେଖନ୍ତୁ",
    btnPrint: "🖨️ ପ୍ରିଣ୍ଟ୍",
    kpiGainTitle: "ନିଟ୍ ଅତିରିକ୍ତ ଲାଭ",
    kpiGainDesc: "ଜରିମାନା ପରେ",
    kpiCapTitle: "ପୁନଃନିବେଶ ପୁଞ୍ଜି",
    kpiCapDesc: "ଶ୍ରେଷ୍ଠ RBI ବ୍ୟାଙ୍କକୁ",
    kpiActTitle: "କାର୍ଯ୍ୟଯୋଗ୍ୟ FD",
    kpiDicgcTitle: "DICGC ସୁରକ୍ଷା",
    kpiFdsSuffix: "{count}ଟି FD",
    kpiMaturedSwitches: "{matured} ସମାପ୍ତ • {switches} ପରିବର୍ତ୍ତନ",
    kpiDicgcSafe: "₹୫L ବ୍ୟାଙ୍କ ସୀମା ମଧ୍ୟରେ",
    kpiDicgcOver: "₹୫L ସୀମାରୁ {amt} ଅଧିକ",
    kpiAlert: "ସତର୍କତା",
    previewTitle: "📄 FD ଚେକଲିଷ୍ଟ ପ୍ରିଭ୍ୟୁ",
    previewSubtitle: "'FD checklist.pdf' ସେଭ୍, ଇମେଲ୍ କିମ୍ବା ପ୍ରିଣ୍ଟ୍ ପାଇଁ ପ୍ରସ୍ତୁତ",
    bottomActionsTitle: "ଏହି ରିପୋର୍ଟକୁ କଣ କରିବାକୁ ଚାହୁଁଛନ୍ତି?",
    bottomActionsSub: "PDF ସେଭ୍, ଇମେଲ୍ କିମ୍ବା ପ୍ରିଣ୍ଟ୍ କରନ୍ତୁ",
    btnSaveReport: "💾 ସେଭ୍ (Save)",
    btnEmailReport: "✉️ ଇମେଲ୍ (Email)",
    btnPrintReport: "🖨️ ପ୍ରିଣ୍ଟ୍ (Print)",
    btnRulesToggle: "⚙️ ହିସାବ ନିୟମ ଓ RBI ମାନଦଣ୍ଡ",
    btnCopyRules: "📋 କପି",
    btnDlRules: "💾 ଡାଉନଲୋଡ୍ (.md)",
    choiceModalTitle: "📂 ଏକ୍ସେଲ୍ ଫାଇଲ୍ ଅପଲୋଡ୍",
    choiceModalSub: "ଫାଇଲ୍ ଅପଲୋଡ୍ କରିବେ କି ଟେମ୍ପଲେଟ୍ ଡାଉନଲୋଡ୍ କରିବେ ବାଛନ୍ତୁ",
    choiceOpt1Title: "ଥିବା ଫାଇଲ୍ ଅପଲୋଡ୍ କରନ୍ତୁ",
    choiceOpt1Desc: "ଆପଣଙ୍କ ଡିଭାଇସରୁ Excel କିମ୍ବା CSV ବାଛନ୍ତୁ",
    choiceOpt2Title: "ଟେମ୍ପଲେଟ୍ ଡାଉନଲୋଡ୍ କରି ପୂରଣ କରି ଅପଲୋଡ୍ କରନ୍ତୁ",
    choiceOpt2Desc: "ଖାଲି ଟେମ୍ପଲେଟ୍ ଡାଉନଲୋଡ୍ କରି FD ଲେଖି ଅପଲୋଡ୍ କରନ୍ତୁ",
    tplDoneTitle: "✅ ଟେମ୍ପଲେଟ୍ ଡାଉନଲୋଡ୍ ହୋଇଛି (FD_Portfolio_Template.xlsx)",
    tplDoneDesc: "ଫାଇଲ୍ ପୂରଣ କରି ତଳେ ଅପଲୋଡ୍ କରନ୍ତୁ।",
    btnUploadFilled: "📂 ପୂରଣ ଏକ୍ସେଲ୍ ଅପଲୋଡ୍",
    btnFillLater: "ପରେ",
    pdfModalTitle: "📑 FD ଚେକଲିଷ୍ଟ — PDF ପ୍ରିଭ୍ୟୁ",
    readyBanner: "ପ୍ରସ୍ତୁତ! ଚେକଲିଷ୍ଟ ପାଇଁ ତଳେ କ୍ଲିକ୍ କରନ୍ତୁ।",
    completeBefore: "ଆଗକୁ ବଢ଼ିବା ପୂର୍ବରୁ ପୂରଣ କରନ୍ତୁ:",
    repTitle: "FD ଅପ୍ଟିମାଇଜେସନ୍ ପ୍ରୋଗ୍ରାମ୍ — {category} କାର୍ଯ୍ୟ ତାଲିକା",
    repSubtitle: "କେଉଁ FD କେଉଁଠିକୁ ବଦଳାଇବେ (RBI ବ୍ୟାଙ୍କ ଓ DICGC ସୁରକ୍ଷା)",
    repBannerSummary: "{date} ସୁଦ୍ଧା | {sec1Count} ସମାପ୍ତ FD ({sec1Amt}) + {sec2Count} ପରିବର୍ତ୍ତନ FD ({sec2Amt}, +{gain} ଲାଭ) + {sec3Count} ଯାଞ୍ଚ",
    repSec1Title: "1. ତୁରନ୍ତ ପୁନଃନିବେଶ କରନ୍ତୁ — {count} ସମାପ୍ତ FD",
    repSec2PartTitle: "2. ଏବେ ଭାଙ୍ଗି ବଦଳାନ୍ତୁ — {total}ଟି FD (ଭାଗ {part})",
    repSec2ContTitle: "2. ଏବେ ଭାଙ୍ଗି ବଦଳାନ୍ତୁ (ଭାଗ {part}: ବାକି {count})",
    repSec2SingleTitle: "2. ଏବେ ଭାଙ୍ଗି ବଦଳାନ୍ତୁ — {total}ଟି FD",
    repSec3Title: "3. ବଦଳାଇବା ପୂର୍ବରୁ ଯାଞ୍ଚ କରନ୍ତୁ — {count} ବିଶେଷ ଜମା (SCSS)",
    repTotalPrincipal: "ମୋଟ ମୂଳଧନ: {amt}",
    repPrincipalEstGain: "ମୂଳଧନ: {amt} | ଅନୁମାନିତ ଲାଭ: +{gain}",
    thRepFdNo: "FD ନଂ.",
    thRepBank: "ବର୍ତ୍ତମାନ ବ୍ୟାଙ୍କ",
    thRepAmt: "FD ଟଙ୍କା",
    thRepStart: "ଆରମ୍ଭ ତାରିଖ",
    thRepMat: "ସମାପ୍ତି ତାରିଖ",
    thRepActionMove: "ନୂଆ ବ୍ୟାଙ୍କ (DICGC-ସୁରକ୍ଷିତ)",
    thRepActionRec: "ପରାମର୍ଶିତ ପଦକ୍ଷେପ",
    thRepBenefit: "ନୂଆ ସୁଧ % ଓ ଲାଭ",
    thRepRateBenefit: "ହାର ଓ ଲାଭ",
    lblRow: "ଧାଡ଼ି {row}",
    lblCurrent: "ବର୍ତ୍ତମାନ: {rate}%",
    lblPen: "ଜରିମାନା: {pen}%",
    lblTenure: "ସମୟ: {tenure}",
    lblGain: "ଲାଭ: {gain}",
    lblGross: "(+{gross} ମୋଟ)",
    lblJustification: "କାରଣ:",
    lblSave45k: "₹45,000 ବଞ୍ଚାନ୍ତୁ",
    lblKeepIfScss: "(SCSS ହେଲେ ରଖନ୍ତୁ)",
    jointSuffix: " (ଜଏଣ୍ଟ୍)",
    repNotesTitle: "ଗୁରୁତ୍ୱପୂର୍ଣ୍ଣ ସୂଚନା ଓ ନିୟମ",
    note1Label: "1. କ୍ରମିକ FD ID:",
    note1Desc: "ଆପଣଙ୍କ ଏକ୍ସେଲ୍ ଧାଡ଼ି ସଂଖ୍ୟା ସିଧା ଯୋଡ଼ାଯାଇଛି।",
    note2Label: "2. ସମାପ୍ତି ତାରିଖ (*):",
    note2Desc: "* ଚିହ୍ନିତ 1930/1931 ଭୁଲ୍ 2030/2031କୁ ସଂଶୋଧିତ ହୋଇଛି।",
    note3Label: "3. ରଖାଯାଇଥିବା ({count}):",
    note3Desc: "କ୍ଷତି କିମ୍ବା ₹୧,୫୦୦ରୁ କମ୍ ଲାଭ FD ଓ ଲକର/ବଣ୍ଡ ରଖାଯାଇଛି।",
    note4Label: "4. DICGC ₹୫ ଲକ୍ଷ ସୀମା:",
    note4Desc: "୪୪ RBI ବ୍ୟାଙ୍କରେ ପ୍ରତି ଆକାଉଣ୍ଟ ₹୫,୦୦,୦୦୦ ସୀମା ରଖାଯାଇଛି।",
    repFooterSource: "FD ଅପ୍ଟିମାଇଜେସନ୍ ପ୍ରୋଗ୍ରାମ୍ — {category} ତାଲିକା | ଉତ୍ସ: RBI 44-ବ୍ୟାଙ୍କ ସୂଚୀ",
    repPageOf: "ପୃଷ୍ଠା {current} / {total}",
    justMatured: "{matDate}ରେ ସମାପ୍ତ ({days} ଦିନ ବିତିଲା), 0% ଜରିମାନା। {amt} ନିବେଶରେ +{gain} ଅତିରିକ୍ତ ଲାଭ ଓ {safety}।",
    justSafetyFull: "₹୫ ଲକ୍ଷ ସୀମାରେ ୧୦୦% DICGC ସୁରକ୍ଷା",
    justSafetySplit: "ବଛା ବ୍ୟାଙ୍କ ବିଭାଜନ ଅନୁସାରେ ବଣ୍ଟନ",
    justSwitch: "{elapsed} ଦିନ ବିତିଲା; {remDays} ଦିନ ({remYrs} ବର୍ଷ) ବାକି। {pen}% ଜରିମାନା ({penCost}) ପରେ ବି +{spread}% ବୃଦ୍ଧିରୁ +{gain} ନିଟ୍ ଲାଭ।{splitNote}",
    justSplitAddon: " {count} ଭାଗରେ ବିଭକ୍ତ: {details}।",
    justScssAction: "ଭାଙ୍ଗିବା ପୂର୍ବରୁ SCSS କି ନୁହେଁ ଯାଞ୍ଚ କରନ୍ତୁ (1.5% ଜରିମାନା = ₹45,000 କ୍ଷତି)।",
    justScssBody: "₹30,00,000 ମୂଳଧନ, 5 ବର୍ଷ ଅବଧି ଓ 8.20% ସୁଧ SCSS ସହ ମେଳ ଖାଉଛି।",
    emailAccountLine: "ଆକାଉଣ୍ଟ: {mode} | {split}",
    emailNetGain: "ନିଟ୍ ଅତିରିକ୍ତ ଲାଭ: +{gain}",
    emailTotalCap: "ମୋଟ ପରିବର୍ତ୍ତିତ ପୁଞ୍ଜି: {amt}",
    emailRetained: "ରଖାଯାଇଥିବା FD: {count}",
    emailGeneratedBy: "BB Innovators — FD ଅପ୍ଟିମାଇଜେସନ୍ ପ୍ରୋଗ୍ରାମ୍"
  }
};

function t(key) {
  const langDict = TRANSLATIONS[state.language] || TRANSLATIONS.en;
  if (langDict[key] !== undefined) return langDict[key];
  return TRANSLATIONS.en[key] !== undefined ? TRANSLATIONS.en[key] : key;
}

function fmt(key, vars = {}) {
  let str = t(key);
  Object.keys(vars).forEach(k => {
    str = str.replace(new RegExp(`\\{${k}\\}`, "g"), vars[k]);
  });
  return str;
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

  // Refresh dynamic checkbox-dependent button text & validation/strategy/age labels
  const chk = document.getElementById("chkAcknowledgeDisclaimer");
  const btnAccept = document.getElementById("btnAcceptDisclaimer");
  if (chk && btnAccept) {
    btnAccept.textContent = chk.checked ? t("btnStartOptimizing") : t("btnCheckToStart");
  }

  updateDobMetrics();
  validateAgeCategory();
  updateStrategyHints();
  validateAllRequired();

  // Re-render KPI cards & report preview live in the newly selected language
  if (state.analysisResults) {
    updateAnalysisSummaryCards();
    renderChecklistReport();
    const pdfModal = document.getElementById("pdfModal");
    if (pdfModal && pdfModal.style.display === "flex") {
      openPdfModal();
    }
  }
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

const BANK_NAME_ALIASES = {
  "sbi": "state bank of india",
  "bob": "bank of baroda",
  "boi": "bank of india",
  "pnb": "punjab national bank",
  "iob": "indian overseas bank",
  "psb": "punjab & sind bank",
  "kvb": "karur vysya bank",
  "tmb": "tamilnad mercantile bank",
  "csb": "csb bank",
  "cub": "city union bank",
  "sib": "south indian bank",
  "dcb": "dcb bank",
  "rbl": "rbl bank",
  "yes": "yes bank",
  "hdfc": "hdfc bank",
  "icici": "icici bank",
  "axis": "axis bank",
  "idbi": "idbi bank",
  "kotak": "kotak mahindra bank",
  "indusind": "indusind bank",
  "federal": "federal bank",
  "bandhan": "bandhan bank",
  "canara": "canara bank",
  "idfc": "idfc first bank",
  "ujjivan": "ujjivan small finance bank",
  "utkarsh": "utkarsh small finance bank",
  "unity": "unity small finance bank",
  "suryoday": "suryoday small finance bank",
  "equitas": "equitas small finance bank",
  "esaf": "esaf small finance bank",
  "jana": "jana small finance bank",
  "au": "au small finance bank"
};

function findRbiBankRecord(companyName) {
  if (typeof RBI_BANKS === "undefined" || !Array.isArray(RBI_BANKS) || !companyName) return null;
  const normalized = companyName.trim().toLowerCase().replace(/\s+/g, " ");
  const aliased = BANK_NAME_ALIASES[normalized] || normalized;

  const exact = RBI_BANKS.find(b => b.name && b.name.toLowerCase() === aliased);
  if (exact) return exact;

  return RBI_BANKS.find(b => {
    const bankLower = (b.name || "").toLowerCase();
    return bankLower.includes(aliased) || aliased.includes(bankLower.replace(/\s+(small finance )?bank$/i, ""));
  }) || null;
}

function getPrematurePenaltyRate(companyName, amount, elapsedDays, originalTenureDays, fdType) {
  const bankObj = findRbiBankRecord(companyName);
  const penaltyStr = (bankObj && bankObj.penalty ? bankObj.penalty : "").toLowerCase();
  const condStr = (bankObj && bankObj.conditions ? bankObj.conditions : "").toLowerCase();

  if (bankObj && penaltyStr) {
    // Held-duration tiered rules (e.g. Ujjivan: 0% held > 6m, 0.75% < 6m; Kotak: 0.50% <= 180d, 1.00% > 180d)
    if (penaltyStr.includes("held > 6m") || condStr.includes("held > 6 months")) {
      const shortMatch = condStr.match(/<\s*6\s*months?\s*->\s*(\d+(?:\.\d+)?)\s*%/);
      const shortRate = shortMatch ? parseFloat(shortMatch[1]) / 100 : 0.0075;
      return elapsedDays > 180 ? 0.0 : shortRate;
    }
    if (condStr.includes("held <= 180")) {
      const earlyMatch = condStr.match(/<=\s*180\s*days?\s*->\s*(\d+(?:\.\d+)?)\s*%/);
      const lateMatch = condStr.match(/>\s*180\s*days?\s*->\s*(\d+(?:\.\d+)?)\s*%/);
      return elapsedDays <= 180
        ? (earlyMatch ? parseFloat(earlyMatch[1]) / 100 : 0.005)
        : (lateMatch ? parseFloat(lateMatch[1]) / 100 : 0.01);
    }

    // Senior-citizen waiver rules (e.g. YES, RBL, IndusInd >= 12m)
    if (penaltyStr.includes("sr. citizen") || condStr.includes("senior citizen")) {
      if (fdType === "senior citizen FD") {
        if (condStr.includes(">= 12 months") || penaltyStr.includes(">=12m")) {
          return originalTenureDays >= 365 ? 0.0 : 0.01;
        }
        return 0.0;
      }
      if (condStr.includes("< 182d")) {
        return elapsedDays < 182 ? 0.005 : 0.01;
      }
      return 0.01;
    }

    // Amount-threshold rules (e.g. SBI <= ₹5,00,000 -> 0.50%, > ₹5,00,000 -> 1.00%)
    if (condStr.includes("5,00,000") || condStr.includes("5l")) {
      const lowMatch = condStr.match(/<=.*?->\s*(\d+(?:\.\d+)?)\s*%/);
      const highMatch = condStr.match(/>.*?->\s*(\d+(?:\.\d+)?)\s*%/);
      return amount <= 500000
        ? (lowMatch ? parseFloat(lowMatch[1]) / 100 : 0.005)
        : (highMatch ? parseFloat(highMatch[1]) / 100 : 0.01);
    }

    // Tenure-threshold rules (e.g. ICICI < 1 year -> 0.50%, >= 1 year -> 1.00%)
    if (condStr.includes("tenure < 1 year")) {
      const shortMatch = condStr.match(/<\s*1\s*year\s*->\s*(\d+(?:\.\d+)?)\s*%/);
      const longMatch = condStr.match(/>=\s*1\s*year\s*->\s*(\d+(?:\.\d+)?)\s*%/);
      return originalTenureDays < 365
        ? (shortMatch ? parseFloat(shortMatch[1]) / 100 : 0.005)
        : (longMatch ? parseFloat(longMatch[1]) / 100 : 0.01);
    }

    // Direct single-rate penalty synced in banks_data.js (e.g. "0.50%", "1.00%", "0%")
    const pctMatch = penaltyStr.match(/(\d+(?:\.\d+)?)\s*%/);
    if (pctMatch) {
      const parsed = parseFloat(pctMatch[1]) / 100;
      if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 0.05) return parsed;
    }
  }

  // Fallback heuristic when a custom bank is not in RBI_BANKS
  const compUpper = (companyName || "").toUpperCase();
  if (fdType === "senior citizen FD") {
    if (compUpper.includes("YES") || compUpper.includes("RBL") || compUpper.includes("INDUSIND")) return 0.0;
    if (compUpper.includes("UJJIVAN")) return elapsedDays > 180 ? 0.0 : 0.0075;
    if (compUpper.includes("DCB")) return 0.005;
    if (compUpper.includes("SBI") || compUpper.includes("STATE BANK OF INDIA")) return amount <= 500000 ? 0.005 : 0.01;
  } else {
    if (compUpper.includes("DCB")) return 0.005;
    if ((compUpper.includes("SBI") || compUpper.includes("STATE BANK OF INDIA")) && amount <= 500000) return 0.005;
  }
  return 0.01;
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
        depositFirstName: ""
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

  const btnCloseEmailModal = document.getElementById("btnCloseEmailModal");
  const btnCancelEmailModal = document.getElementById("btnCancelEmailModal");
  const emailReportModal = document.getElementById("emailReportModal");
  const emailReportForm = document.getElementById("emailReportForm");
  if (btnCloseEmailModal) btnCloseEmailModal.addEventListener("click", () => closeEmailModal());
  if (btnCancelEmailModal) btnCancelEmailModal.addEventListener("click", () => closeEmailModal());
  if (emailReportModal) {
    emailReportModal.addEventListener("click", (e) => {
      if (e.target === emailReportModal) closeEmailModal();
    });
  }
  if (emailReportForm) {
    emailReportForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = document.getElementById("emailRecipientInput");
      if (input && input.reportValidity()) {
        sendEmailWithPdf(input.value.trim());
      }
    });
  }
}

// ============================================================================
// HELPER UPDATES (STRATEGY HINTS, DOB, CATEGORY, PROMPT)
// ============================================================================

function getCategoryLabel(fdType = state.fdType) {
  if (fdType === "senior citizen FD") return t("catSenior");
  if (fdType === "local resident FD") return t("catResident");
  if (fdType === "NRO FD") return t("catNro");
  if (fdType === "NRI FD") return t("catNri");
  return fdType;
}

function getSplitLabel(splitVal) {
  if (splitVal === "auto") return t("splitAuto");
  const keyMap = { "1": "split1", "2": "split2", "3": "split3", "4": "split4", "5": "split5" };
  return keyMap[splitVal] ? t(keyMap[splitVal]) : `${splitVal} banks`;
}

function updateStrategyHints() {
  const hintEl = document.getElementById("splitStrategyHint");
  if (!hintEl) return;
  const isJoint = state.accountMode === "joint";

  if (state.bankSplitLimit === "auto") {
    hintEl.textContent = isJoint ? t("hintAutoJoint") : t("hintAutoSingle");
  } else {
    const n = parseInt(state.bankSplitLimit, 10);
    const capLakhs = isJoint ? n * 10 : n * 5;
    hintEl.textContent = fmt("hintFixedN", { n, cap: capLakhs });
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
    indicator.textContent = fmt("ageEligible", { age });
  } else {
    indicator.textContent = fmt("ageResident", { age });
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
    indicator.textContent = fmt("ageWarn", { age });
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

  if (!state.portfolio || state.portfolio.length === 0) {
    const emptyTr = document.createElement("tr");
    emptyTr.innerHTML = `<td colspan="8" style="text-align: center; padding: 22px 16px; color: #475569; font-weight: 600;">No FDs added yet. Click <strong>➕ Add New Row</strong> above to add your first FD.</td>`;
    tbody.appendChild(emptyTr);
    validateAllRequired();
    return;
  }

  const todayIso = getTodayLocalIso();
  state.portfolio.forEach((item, index) => {
    const tr = document.createElement("tr");
    const amtVal = (item.amount !== undefined && item.amount !== null && item.amount !== "") ? item.amount : "";
    const amtFormatted = amtVal !== "" ? formatIndianComma(amtVal) : "";
    const intVal = (item.interestRate !== undefined && item.interestRate !== null && item.interestRate !== "") ? item.interestRate : "";
    const hasFutureStartDate = Boolean(item.startDate && item.startDate > todayIso);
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
        <input type="date" class="data-table-input ${hasFutureStartDate ? "input-date-error" : ""}"
          max="${todayIso}"
          value="${item.startDate || ""}"
          onchange="updateRowField(${index}, 'startDate', this.value)">
        ${hasFutureStartDate ? `<div class="date-error-msg">⚠️ Must be &le; Today (${todayIso})</div>` : ""}
      </td>
      <td>
        <input type="date" class="data-table-input ${hasDateMismatch ? "input-date-error" : ""}" 
          value="${item.maturityDate || ""}" 
          onchange="updateRowField(${index}, 'maturityDate', this.value)">
        ${hasDateMismatch ? `<div class="date-error-msg">⚠️ Must be &gt; Start Date</div>` : ""}
      </td>
      <td>
        <input type="text" class="data-table-input" placeholder="" value="${escapeHtml(item.depositFirstName || "")}" 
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

  const todayIso = getTodayLocalIso();
  if (state.inputMode === "upload") {
    if (!state.portfolio || state.portfolio.length === 0) {
      errors.push("Upload your filled Excel file (.xlsx / .csv), or switch to Enter Directly In-App.");
    } else {
      state.portfolio.forEach((item, idx) => {
        const rowNum = idx + 1;
        if (item.startDate && item.startDate > todayIso) {
          errors.push(`Row #${rowNum}: Start Date must be equal to or less than today (${todayIso}).`);
        }
        if (item.startDate && item.maturityDate && new Date(item.maturityDate) <= new Date(item.startDate)) {
          errors.push(`Row #${rowNum}: Maturity Date must be after Start Date.`);
        }
      });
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

        if (item.startDate && item.startDate > todayIso) {
          errors.push(`Row #${rowNum}: Start Date must be equal to or less than today (${todayIso}).`);
        }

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
    .map(a => (a.tenure || "").trim())
    .filter((v, i, self) => v && self.indexOf(v) === i)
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
        isScss: true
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
        allocations: splitPlan.allocations,
        uninsuredAmount: splitPlan.uninsuredAmount,
        tenure: splitPlan.tenure,
        newRate: `${(targetRate * 100).toFixed(2)}%`,
        gain: idleGain,
        gainFormatted: `+${formatInr(idleGain)}`,
        totalEarn,
        subGain: `(+${formatInr(totalEarn)} gross)`,
        daysOverdue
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
    const originalTenureDays = Math.max(1, Math.round((matDate - startDate) / 86400000));

    if (remainingDays <= 15) {
      sec4Retain.push({ ...item, reason: `Matures naturally in ${remainingDays} days; hold to maturity with 0% penalty` });
      return;
    }

    const penaltyRate = getPrematurePenaltyRate(
      item.companyName,
      item.amount,
      elapsedDays,
      originalTenureDays,
      state.fdType
    );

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

      sec2BreakMove.push({
        fdNo: `FD-${String(index + 1).padStart(2, "0")}`,
        rowNumber: item.rowNumber || (index + 2),
        bank: item.companyName,
        amount: item.amount,
        startDate: item.startDate,
        maturityDate: item.maturityDate + (isTypoDate ? "*" : ""),
        currentRate: item.interestRate,
        penaltyRate: penaltyRate,
        penaltyCost,
        elapsedDays,
        remainingDays,
        rateSpread,
        moveToBank: splitPlan.bank,
        allocations: splitPlan.allocations,
        tenure: splitPlan.tenure,
        newRate: `${(targetRate * 100).toFixed(2)}%`,
        gain: netGain,
        gainFormatted: `+${formatInr(netGain)}`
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

  updateAnalysisSummaryCards();
  renderChecklistReport();

  const resSec = document.getElementById("resultsSection");
  if (resSec) resSec.style.display = "block";
}

function updateAnalysisSummaryCards() {
  const res = state.analysisResults;
  if (!res) return;

  const kpiGain = document.getElementById("kpiNetGain");
  const kpiCap = document.getElementById("kpiCapitalReallocated");
  const kpiAct = document.getElementById("kpiActionCount");
  const kpiActDesc = document.getElementById("kpiActionDesc");

  if (kpiGain) kpiGain.textContent = `+${formatInr(res.totalNetGain)}`;
  if (kpiCap) kpiCap.textContent = formatInr(res.totalReallocatedPrincipal);
  if (kpiAct) kpiAct.textContent = fmt("kpiFdsSuffix", { count: res.sec1Matured.length + res.sec2BreakMove.length });
  if (kpiActDesc) kpiActDesc.textContent = fmt("kpiMaturedSwitches", { matured: res.sec1Matured.length, switches: res.sec2BreakMove.length });

  const dicgcStat = document.getElementById("kpiDicgcStatus");
  const dicgcDesc = document.getElementById("kpiDicgcDesc");
  if (res.totalUninsured > 0) {
    if (dicgcStat) { dicgcStat.textContent = t("kpiAlert"); dicgcStat.style.color = "#DC2626"; }
    if (dicgcDesc) dicgcDesc.textContent = fmt("kpiDicgcOver", { amt: formatInr(res.totalUninsured) });
  } else {
    if (dicgcStat) { dicgcStat.textContent = "100%"; dicgcStat.style.color = "#16325C"; }
    if (dicgcDesc) dicgcDesc.textContent = t("kpiDicgcSafe");
  }

  const resSub = document.getElementById("resultsStrategySubtitle");
  if (resSub) {
    const modeLabel = state.accountMode === "joint" ? t("optJointTitle") : t("optSingleTitle");
    resSub.textContent = `${modeLabel} • ${getSplitLabel(state.bankSplitLimit)}`;
  }
}

// ============================================================================
// LOCALIZED, OVERFLOW-FREE MULTI-PAGE LANDSCAPE A4 REPORT RENDERER
// ============================================================================

function formatLocalizedAllocations(allocations, fallbackText) {
  if (!allocations || !allocations.length) return fallbackText || "";
  return allocations.map(a => {
    const bankDisplay = a.bank.replace(" (Joint)", t("jointSuffix"));
    return `${bankDisplay} (${formatInr(a.amount)})`;
  }).join(" + ");
}

function getLocalizedItemJustification(type, item) {
  if (type === "sec1") {
    const safety = item.uninsuredAmount === 0 ? t("justSafetyFull") : t("justSafetySplit");
    return fmt("justMatured", {
      matDate: item.maturityDate,
      days: item.daysOverdue,
      amt: formatInr(item.amount),
      gain: formatInr(item.gain),
      safety
    });
  }
  if (type === "sec2") {
    let splitNote = "";
    if (item.allocations && item.allocations.length > 1) {
      const details = formatLocalizedAllocations(item.allocations, item.moveToBank);
      splitNote = fmt("justSplitAddon", { count: item.allocations.length, details });
    }
    return fmt("justSwitch", {
      elapsed: item.elapsedDays,
      remDays: item.remainingDays,
      remYrs: (item.remainingDays / 365).toFixed(2),
      pen: (item.penaltyRate * 100).toFixed(1),
      penCost: formatInr(item.penaltyCost),
      spread: item.rateSpread.toFixed(2),
      gain: formatInr(item.gain),
      splitNote
    });
  }
  return t("justScssBody");
}

function renderChecklistReport() {
  const container = document.getElementById("reportContainer");
  const res = state.analysisResults;
  if (!res || !container) return;

  const localeMap = {
    en: "en-IN", hi: "hi-IN", ml: "ml-IN", ta: "ta-IN", te: "ta-IN",
    kn: "kn-IN", mr: "mr-IN", gu: "gu-IN", bn: "bn-IN", pa: "pa-IN", or: "or-IN"
  };
  const dateLocale = localeMap[state.language] || "en-GB";
  const formattedExecDate = new Date(state.executionDate).toLocaleDateString(dateLocale, {
    day: "2-digit", month: "short", year: "numeric"
  });
  const localizedCat = getCategoryLabel(state.fdType);

  const sec1Principal = res.sec1Matured.reduce((sum, s) => sum + s.amount, 0);
  const sec3Principal = res.sec3Verify.reduce((sum, s) => sum + s.amount, 0);

  const renderSec1Block = (items) => {
    if (!items.length) return "";
    return `
      <div class="rep-section-header">
        <div class="rep-section-title">${escapeHtml(fmt("repSec1Title", { count: items.length }))}</div>
        <div class="rep-section-meta">${escapeHtml(fmt("repTotalPrincipal", { amt: formatInr(sec1Principal) }))}</div>
      </div>
      <table class="rep-table">
        <thead>
          <tr>
            <th class="col-rep-fdno sec1">${escapeHtml(t("thRepFdNo"))}</th>
            <th class="col-rep-bank sec1">${escapeHtml(t("thRepBank"))}</th>
            <th class="col-rep-amt sec1">${escapeHtml(t("thRepAmt"))}</th>
            <th class="col-rep-start sec1">${escapeHtml(t("thRepStart"))}</th>
            <th class="col-rep-mat sec1">${escapeHtml(t("thRepMat"))}</th>
            <th class="col-rep-action sec1">${escapeHtml(t("thRepActionMove"))}</th>
            <th class="col-rep-benefit sec1">${escapeHtml(t("thRepBenefit"))}</th>
          </tr>
        </thead>
        ${items.map(item => `
          <tbody class="rep-row-group">
            <tr>
              <td class="col-rep-fdno"><div class="rep-cell-bold">${escapeHtml(item.fdNo)}</div><div class="rep-cell-muted">${escapeHtml(fmt("lblRow", { row: item.rowNumber }))}</div></td>
              <td class="col-rep-bank"><div class="rep-cell-bold">${escapeHtml(item.bank)}</div><div class="rep-cell-muted">${escapeHtml(fmt("lblCurrent", { rate: item.currentRate }))} | ${escapeHtml(fmt("lblPen", { pen: "0.0" }))}</div></td>
              <td class="col-rep-amt">${formatInr(item.amount)}</td>
              <td class="col-rep-start"><div class="rep-cell-text">${escapeHtml(item.startDate)}</div></td>
              <td class="col-rep-mat"><div class="rep-cell-text">${escapeHtml(item.maturityDate)}</div></td>
              <td class="col-rep-action"><div class="rep-cell-bold">${escapeHtml(formatLocalizedAllocations(item.allocations, item.moveToBank))}</div><div class="rep-cell-muted">${escapeHtml(fmt("lblTenure", { tenure: item.tenure }))}</div></td>
              <td class="col-rep-benefit"><div class="rep-cell-bold">${escapeHtml(item.newRate)}</div><div class="rep-cell-green">${escapeHtml(fmt("lblGain", { gain: item.gainFormatted }))}</div><div class="rep-cell-muted">${escapeHtml(fmt("lblGross", { gross: formatInr(item.totalEarn) }))}</div></td>
            </tr>
            <tr class="rep-just-row">
              <td colspan="7"><strong>${escapeHtml(t("lblJustification"))}</strong> ${escapeHtml(getLocalizedItemJustification("sec1", item))}</td>
            </tr>
          </tbody>
        `).join("")}
      </table>
    `;
  };

  const renderSec2Block = (items, titleText, topMargin = "6pt") => {
    if (!items.length) return "";
    const partPrincipal = items.reduce((sum, s) => sum + s.amount, 0);
    const partGain = items.reduce((sum, s) => sum + s.gain, 0);
    return `
      <div class="rep-section-header" style="margin-top: ${topMargin};">
        <div class="rep-section-title">${escapeHtml(titleText)}</div>
        <div class="rep-section-meta">${escapeHtml(fmt("repPrincipalEstGain", { amt: formatInr(partPrincipal), gain: formatInr(partGain) }))}</div>
      </div>
      <table class="rep-table">
        <thead>
          <tr>
            <th class="col-rep-fdno sec2">${escapeHtml(t("thRepFdNo"))}</th>
            <th class="col-rep-bank sec2">${escapeHtml(t("thRepBank"))}</th>
            <th class="col-rep-amt sec2">${escapeHtml(t("thRepAmt"))}</th>
            <th class="col-rep-start sec2">${escapeHtml(t("thRepStart"))}</th>
            <th class="col-rep-mat sec2">${escapeHtml(t("thRepMat"))}</th>
            <th class="col-rep-action sec2">${escapeHtml(t("thRepActionMove"))}</th>
            <th class="col-rep-benefit sec2">${escapeHtml(t("thRepBenefit"))}</th>
          </tr>
        </thead>
        ${items.map(item => `
          <tbody class="rep-row-group">
            <tr>
              <td class="col-rep-fdno"><div class="rep-cell-bold">${escapeHtml(item.fdNo)}</div><div class="rep-cell-muted">${escapeHtml(fmt("lblRow", { row: item.rowNumber }))}</div></td>
              <td class="col-rep-bank"><div class="rep-cell-bold">${escapeHtml(item.bank)}</div><div class="rep-cell-muted">${escapeHtml(fmt("lblCurrent", { rate: item.currentRate }))} | ${escapeHtml(fmt("lblPen", { pen: (item.penaltyRate * 100).toFixed(1) }))}</div></td>
              <td class="col-rep-amt">${formatInr(item.amount)}</td>
              <td class="col-rep-start"><div class="rep-cell-text">${escapeHtml(item.startDate)}</div></td>
              <td class="col-rep-mat"><div class="rep-cell-text">${escapeHtml(item.maturityDate)}</div></td>
              <td class="col-rep-action"><div class="rep-cell-bold">${escapeHtml(formatLocalizedAllocations(item.allocations, item.moveToBank))}</div><div class="rep-cell-muted">${escapeHtml(fmt("lblTenure", { tenure: item.tenure }))}</div></td>
              <td class="col-rep-benefit"><div class="rep-cell-bold">${escapeHtml(item.newRate)}</div><div class="rep-cell-green">${escapeHtml(fmt("lblGain", { gain: item.gainFormatted }))}</div></td>
            </tr>
            <tr class="rep-just-row">
              <td colspan="7"><strong>${escapeHtml(t("lblJustification"))}</strong> ${escapeHtml(getLocalizedItemJustification("sec2", item))}</td>
            </tr>
          </tbody>
        `).join("")}
      </table>
    `;
  };

  const renderSec3Block = (items) => {
    if (!items.length) return "";
    return `
      <div class="rep-section-header" style="margin-top: 6pt;">
        <div class="rep-section-title">${escapeHtml(fmt("repSec3Title", { count: items.length }))}</div>
        <div class="rep-section-meta">${escapeHtml(fmt("repTotalPrincipal", { amt: formatInr(sec3Principal) }))}</div>
      </div>
      <table class="rep-table">
        <thead>
          <tr>
            <th class="col-rep-fdno sec3">${escapeHtml(t("thRepFdNo"))}</th>
            <th class="col-rep-bank sec3">${escapeHtml(t("thRepBank"))}</th>
            <th class="col-rep-amt sec3">${escapeHtml(t("thRepAmt"))}</th>
            <th class="col-rep-start sec3">${escapeHtml(t("thRepStart"))}</th>
            <th class="col-rep-mat sec3">${escapeHtml(t("thRepMat"))}</th>
            <th class="col-rep-action sec3">${escapeHtml(t("thRepActionRec"))}</th>
            <th class="col-rep-benefit sec3">${escapeHtml(t("thRepRateBenefit"))}</th>
          </tr>
        </thead>
        ${items.map(item => `
          <tbody class="rep-row-group">
            <tr>
              <td class="col-rep-fdno"><div class="rep-cell-bold">${escapeHtml(item.fdNo)}</div><div class="rep-cell-muted">${escapeHtml(fmt("lblRow", { row: item.rowNumber }))}</div></td>
              <td class="col-rep-bank"><div class="rep-cell-bold">${escapeHtml(item.bank)}</div><div class="rep-cell-muted">${escapeHtml(fmt("lblCurrent", { rate: item.currentRate }))}</div></td>
              <td class="col-rep-amt">${formatInr(item.amount)}</td>
              <td class="col-rep-start"><div class="rep-cell-text">${escapeHtml(item.startDate)}</div></td>
              <td class="col-rep-mat"><div class="rep-cell-text">${escapeHtml(item.maturityDate)}</div></td>
              <td class="col-rep-action"><div class="rep-cell-bold" style="color: #1E293B;">${escapeHtml(t("justScssAction"))}</div></td>
              <td class="col-rep-benefit"><div class="rep-cell-bold">${item.currentRate.toFixed(2)}%</div><div class="rep-cell-navy-bold">${escapeHtml(t("lblSave45k"))}</div><div class="rep-cell-muted">${escapeHtml(t("lblKeepIfScss"))}</div></td>
            </tr>
            <tr class="rep-just-row">
              <td colspan="7"><strong>${escapeHtml(t("lblJustification"))}</strong> ${escapeHtml(getLocalizedItemJustification("sec3", item))}</td>
            </tr>
          </tbody>
        `).join("")}
      </table>
    `;
  };

  const notesHtml = `
    <div class="rep-notes-box">
      <div class="rep-notes-title">${escapeHtml(t("repNotesTitle"))}</div>
      <table class="rep-notes-table">
        <tr>
          <td class="note-label">${escapeHtml(t("note1Label"))}</td>
          <td class="note-desc">${escapeHtml(t("note1Desc"))}</td>
        </tr>
        <tr>
          <td class="note-label">${escapeHtml(t("note2Label"))}</td>
          <td class="note-desc">${escapeHtml(t("note2Desc"))}</td>
        </tr>
        <tr>
          <td class="note-label">${escapeHtml(fmt("note3Label", { count: res.sec4Retain.length }))}</td>
          <td class="note-desc">${escapeHtml(t("note3Desc"))}</td>
        </tr>
        <tr>
          <td class="note-label">${escapeHtml(t("note4Label"))}</td>
          <td class="note-desc">${escapeHtml(t("note4Desc"))}</td>
        </tr>
      </table>
    </div>
  `;

  // Continuous flow without forced page gaps: all sections render sequentially
  const sec2Title = fmt("repSec2SingleTitle", { total: res.sec2BreakMove.length });
  const bodyHtml = `
    <div class="rep-header-title">${escapeHtml(fmt("repTitle", { category: localizedCat }))}</div>
    <div class="rep-header-subtitle">${escapeHtml(t("repSubtitle"))}</div>
    <div class="rep-pill-banner">
      ${escapeHtml(fmt("repBannerSummary", {
        date: formattedExecDate,
        sec1Count: res.sec1Matured.length,
        sec1Amt: formatInr(sec1Principal),
        sec2Count: res.sec2BreakMove.length,
        sec2Amt: formatInr(res.totalReallocatedPrincipal),
        gain: formatInr(res.totalNetGain),
        sec3Count: res.sec3Verify.length
      }))}
    </div>
    ${renderSec1Block(res.sec1Matured)}
    ${renderSec2Block(res.sec2BreakMove, sec2Title, res.sec1Matured.length > 0 ? "6pt" : "2pt")}
    ${renderSec3Block(res.sec3Verify)}
    ${notesHtml}
  `;

  const footerLeft = fmt("repFooterSource", { category: localizedCat });

  const reportHtml = `
    <div class="report-paper" id="actionChecklistPaper">
      <div class="report-page">
        <div class="rep-page-body">
          ${bodyHtml}
        </div>
        <div class="rep-footer">
          <div>${escapeHtml(footerLeft)}</div>
          <div>${escapeHtml(formattedExecDate)}</div>
        </div>
      </div>
    </div>
  `;

  container.innerHTML = reportHtml;
}

// ============================================================================
// PDF EXPORT, MODAL PREVIEW & PRINT
// ============================================================================

function getChecklistPdfSourceAndOptions() {
  const reportElement = document.getElementById("reportContainer");
  if (!reportElement || !reportElement.innerHTML.trim()) return null;
  const pdfSource = document.getElementById("actionChecklistPaper") || reportElement;
  const opt = {
    margin: [6, 6, 6, 6],
    filename: "FD checklist.pdf",
    image: { type: "jpeg", quality: 0.98 },
    html2canvas: {
      scale: 2,
      useCORS: true,
      logging: false,
      scrollX: 0,
      scrollY: 0,
      windowWidth: pdfSource.scrollWidth || 1077
    },
    jsPDF: { unit: "mm", format: "a4", orientation: "landscape" },
    pagebreak: { mode: ["css", "legacy"], avoid: [".rep-row-group", ".rep-notes-box", ".rep-section-header"] }
  };
  return { reportElement, pdfSource, opt };
}

function downloadChecklistPdf() {
  const cfg = getChecklistPdfSourceAndOptions();
  if (!cfg) {
    alert("Please run the Optimization Engine first to generate your custom FD Checklist before downloading.");
    return;
  }

  runTaskWithProgress("Exporting Executive Action Checklist", [
    { percent: 25, detail: "Capturing current calculated figures and tables..." },
    { percent: 65, detail: "Rendering Landscape A4 PDF..." },
    { percent: 100, detail: "Download started!" }
  ], () => {
    if (typeof html2pdf !== "undefined") {
      html2pdf().set(cfg.opt).from(cfg.pdfSource).save().catch(err => {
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
    <div style="width: 100%; height: 100%; overflow: auto; background: #525659; padding: 24px; box-sizing: border-box; display: flex; flex-direction: column; align-items: center;">
      <div style="width: 285mm; background: #FFFFFF; box-shadow: 0 8px 30px rgba(0,0,0,0.35); border-radius: 6px; overflow: visible;">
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

const EMAIL_ENGINE_STORAGE_KEY = "fd_email_engine_config_v1";

function loadEmailEngineConfig() {
  try {
    const raw = localStorage.getItem(EMAIL_ENGINE_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (_) {
    return {};
  }
}

function saveEmailEngineConfigFromInputs() {
  const cfg = {
    backendUrl: (document.getElementById("emailBackendUrlInput")?.value || "").trim(),
    serviceId: (document.getElementById("emailjsServiceIdInput")?.value || "").trim(),
    templateId: (document.getElementById("emailjsTemplateIdInput")?.value || "").trim(),
    publicKey: (document.getElementById("emailjsPublicKeyInput")?.value || "").trim()
  };
  try {
    localStorage.setItem(EMAIL_ENGINE_STORAGE_KEY, JSON.stringify(cfg));
  } catch (_) {}
  return cfg;
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = String(reader.result || "");
      const idx = result.indexOf(",");
      resolve(idx >= 0 ? result.slice(idx + 1) : result);
    };
    reader.onerror = () => reject(new Error("Failed to read PDF blob"));
    reader.readAsDataURL(blob);
  });
}

function closeEmailModal() {
  const modal = document.getElementById("emailReportModal");
  if (modal) modal.style.display = "none";
}

function emailReport() {
  const res = state.analysisResults;
  if (!res) {
    alert("Please run the Optimization Engine first before emailing your report.");
    return;
  }

  const modal = document.getElementById("emailReportModal");
  const input = document.getElementById("emailRecipientInput");
  const statusEl = document.getElementById("emailModalStatus");
  if (!modal || !input) return;

  const saved = loadEmailEngineConfig();
  const backendEl = document.getElementById("emailBackendUrlInput");
  const srvEl = document.getElementById("emailjsServiceIdInput");
  const tplEl = document.getElementById("emailjsTemplateIdInput");
  const pubEl = document.getElementById("emailjsPublicKeyInput");
  if (backendEl) backendEl.value = saved.backendUrl || "";
  if (srvEl) srvEl.value = saved.serviceId || "";
  if (tplEl) tplEl.value = saved.templateId || "";
  if (pubEl) pubEl.value = saved.publicKey || "";

  if (statusEl) {
    statusEl.style.display = "none";
    statusEl.textContent = "";
  }
  modal.style.display = "flex";
  setTimeout(() => input.focus(), 50);
}

async function sendEmailWithPdf(recipientEmail) {
  const res = state.analysisResults;
  const cfg = getChecklistPdfSourceAndOptions();
  if (!res || !cfg) {
    alert("Please run the Optimization Engine first before emailing your report.");
    return;
  }

  const engineCfg = saveEmailEngineConfigFromInputs();
  const sendBtn = document.getElementById("btnSendEmailReport");
  const statusEl = document.getElementById("emailModalStatus");
  const setStatus = (msg, tone = "info") => {
    if (!statusEl) return;
    statusEl.style.display = "block";
    const styles = {
      info: { bg: "#EFF6FF", fg: "#1E3A8A", bd: "#BFDBFE" },
      success: { bg: "#ECFDF5", fg: "#065F46", bd: "#6EE7B7" },
      error: { bg: "#FEF2F2", fg: "#991B1B", bd: "#FECACA" }
    }[tone] || { bg: "#EFF6FF", fg: "#1E3A8A", bd: "#BFDBFE" };
    statusEl.style.background = styles.bg;
    statusEl.style.color = styles.fg;
    statusEl.style.borderColor = styles.bd;
    statusEl.textContent = msg;
  };

  if (sendBtn) {
    sendBtn.disabled = true;
    sendBtn.textContent = "Sending...";
  }
  setStatus("Generating FD checklist.pdf...", "info");

  try {
    const localizedCat = getCategoryLabel(state.fdType);
    const reportTitle = fmt("repTitle", { category: localizedCat });
    const modeLabel = state.accountMode === "joint" ? t("optJointTitle") : t("optSingleTitle");
    const summaryText = [
      reportTitle,
      fmt("emailAccountLine", { mode: modeLabel, split: getSplitLabel(state.bankSplitLimit) }),
      fmt("emailNetGain", { gain: formatInr(res.totalNetGain) }),
      fmt("emailTotalCap", { amt: formatInr(res.totalReallocatedPrincipal) }),
      "",
      "Please find attached your FD checklist.pdf report.",
      t("emailGeneratedBy")
    ].join("\n");

    let pdfBlob = null;
    let pdfBase64 = "";
    if (typeof html2pdf !== "undefined") {
      pdfBlob = await html2pdf().set(cfg.opt).from(cfg.pdfSource).outputPdf("blob");
      pdfBase64 = await blobToBase64(pdfBlob);
    }

    // 1. Try built-in Express /api/send-email (configured URL or same-origin non-GitHub-Pages server)
    const isStaticHost = location.protocol === "file:" || location.hostname.endsWith("github.io");
    const backendEndpoint = engineCfg.backendUrl || (!isStaticHost ? "/api/send-email" : "");
    if (backendEndpoint) {
      setStatus(`Sending FD checklist.pdf to ${recipientEmail}...`, "info");
      const apiRes = await fetch(backendEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: recipientEmail,
          subject: reportTitle,
          text: summaryText,
          pdfBase64,
          filename: "FD checklist.pdf"
        })
      });
      const apiData = await apiRes.json().catch(() => ({}));
      if (apiRes.ok && apiData.success) {
        setStatus(`Email with FD checklist.pdf attached has been sent to ${recipientEmail}.`, "success");
        return;
      }
      if (engineCfg.backendUrl) {
        throw new Error(apiData.error || `Backend returned HTTP ${apiRes.status}`);
      }
    }

    // 2. Try EmailJS API directly in-browser (no external mail app)
    if (engineCfg.serviceId && engineCfg.templateId && engineCfg.publicKey) {
      setStatus(`Sending report to ${recipientEmail} via EmailJS...`, "info");
      const ejsRes = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service_id: engineCfg.serviceId,
          template_id: engineCfg.templateId,
          user_id: engineCfg.publicKey,
          template_params: {
            to_email: recipientEmail,
            subject: reportTitle,
            message: summaryText,
            pdf_filename: "FD checklist.pdf",
            content: pdfBase64 ? `data:application/pdf;base64,${pdfBase64}` : ""
          }
        })
      });
      if (!ejsRes.ok) {
        const errText = await ejsRes.text().catch(() => "");
        throw new Error(errText || `EmailJS returned HTTP ${ejsRes.status}`);
      }
      setStatus(`Email sent directly to ${recipientEmail} via EmailJS.`, "success");
      return;
    }

    // 3. Not configured yet on static hosting: expand one-time Email Engine Settings & save PDF locally
    const cfgBox = document.getElementById("emailEngineConfigBox");
    if (cfgBox) cfgBox.open = true;

    if (pdfBlob) {
      const blobUrl = URL.createObjectURL(pdfBlob);
      const dl = document.createElement("a");
      dl.href = blobUrl;
      dl.download = "FD checklist.pdf";
      document.body.appendChild(dl);
      dl.click();
      document.body.removeChild(dl);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
    }

    setStatus("One-time setup needed to send directly without an external email app: enter your EmailJS credentials or Backend API URL in Email Engine Settings below and click Send again. (FD checklist.pdf was downloaded for you in the meantime.)", "info");
  } catch (err) {
    console.error("Email PDF error:", err);
    setStatus("Could not send email: " + (err && err.message ? err.message : "Unknown error"), "error");
  } finally {
    if (sendBtn) {
      sendBtn.disabled = false;
      sendBtn.textContent = "Send";
    }
  }
}
