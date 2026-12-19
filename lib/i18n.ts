export type Lang = "en" | "te" | "hi";

export interface UiStrings {
  appName: string;
  tagline: string;
  subtitle: string;
  languageLabel: string;
  demoTab: string;
  uploadTab: string;
  runAuditBtn: string;
  auditingBtn: string;
  reAuditBtn: string;
  uploadBillLabel: string;
  uploadMeterLabel: string;
  uploadPriorLabel: string;
  cameraBtn: string;
  captureBtn: string;
  cancelBtn: string;
  utilityElectricity: string;
  utilityWater: string;
  districtLabel: string;
  pinCodeLabel: string;
  consumerNoLabel: string;
  billedUnitsLabel: string;
  billedAmountLabel: string;
  prevReadingLabel: string;
  currReadingBilledLabel: string;
  meterReadingActualLabel: string;
  billingMonthLabel: string;
  confirmHeading: string;
  confirmSub: string;
  confirmBtn: string;
  verdictTitle: string;
  billedVsExpected: string;
  billedLabel: string;
  expectedLabel: string;
  varianceLabel: string;
  checksTitle: string;
  evidenceTitle: string;
  breakdownTitle: string;
  applianceTitle: string;
  applianceSub: string;
  exportComplaintBtn: string;
  downloadPdfBtn: string;
  copyDraftBtn: string;
  copiedLabel: string;
  closeBtn: string;
  grievanceTab: string;
  rtiTab: string;
  escalationTitle: string;
  disclaimerLabel: string;
  statusPass: string;
  statusFlag: string;
  statusUnconfirmed: string;
  noFileSelected: string;
  selectPresetLabel: string;
  helpsHeadline: string;
  card1Title: string;
  card1Desc: string;
  card1Btn: string;
  card2Title: string;
  card2Desc: string;
  card3Title: string;
  card3Desc: string;
  card4Title: string;
  card4Desc: string;
  card4Btn: string;
}

const EN: UiStrings = {
  appName: "BillWise AI",
  tagline: "Smart Utility Bill Auditor",
  subtitle: "Understand your bill. Verify every charge. Know your next step.",
  languageLabel: "Language",
  demoTab: "1-Click Demo Scenarios",
  uploadTab: "Upload Bill & Meter Photo",
  runAuditBtn: "Run Bill Audit",
  auditingBtn: "Auditing Bill...",
  reAuditBtn: "Re-run Audit with Edits",
  uploadBillLabel: "Current Bill (Photo or PDF)",
  uploadMeterLabel: "Physical Meter Photo (Optional)",
  uploadPriorLabel: "Previous Bill (Optional)",
  cameraBtn: "Use Camera",
  captureBtn: "Capture Photo",
  cancelBtn: "Cancel",
  utilityElectricity: "Electricity",
  utilityWater: "Water",
  districtLabel: "District",
  pinCodeLabel: "PIN Code",
  consumerNoLabel: "Consumer No.",
  billedUnitsLabel: "Billed Units (kWh / KL)",
  billedAmountLabel: "Billed Amount (INR)",
  prevReadingLabel: "Previous Reading",
  currReadingBilledLabel: "Billed Current Reading",
  meterReadingActualLabel: "Actual Meter Reading",
  billingMonthLabel: "Billing Month (YYYY-MM)",
  confirmHeading: "Confirm Extracted Bill Values",
  confirmSub: "Review or correct any low-confidence fields before running the deterministic tariff audit.",
  confirmBtn: "Confirm & Run Audit",
  verdictTitle: "Audit Verdict",
  billedVsExpected: "Billed vs Expected",
  billedLabel: "Billed",
  expectedLabel: "Expected",
  varianceLabel: "Variance",
  checksTitle: "Verification Breakdown",
  evidenceTitle: "Evidence & Action Checklist",
  breakdownTitle: "Tariff Slab & Comparison Chart",
  applianceTitle: "Seasonal & Appliance Detective",
  applianceSub: "Estimate whether daily appliance usage explains the consumption jump before filing a complaint.",
  exportComplaintBtn: "Complaint & Evidence Pack",
  downloadPdfBtn: "Download PDF Report",
  copyDraftBtn: "Copy Draft",
  copiedLabel: "Copied!",
  closeBtn: "Close",
  grievanceTab: "Complaint Draft",
  rtiTab: "RTI / Escalation",
  escalationTitle: "Recommended Escalation Ladder",
  disclaimerLabel: "Preliminary Audit Notice",
  statusPass: "Matched",
  statusFlag: "Flagged",
  statusUnconfirmed: "Needs Verification",
  noFileSelected: "No file chosen",
  selectPresetLabel: "Choose a realistic Telangana scenario to audit instantly:",
  helpsHeadline:
    "Understand, verify and act on your bill with an assistant that explains it in your own language.",
  card1Title: "Scan",
  card1Desc:
    "Upload a photo or PDF of your electricity or water bill, plus a meter photo. Fix anything we misread before the audit.",
  card1Btn: "Scan bill",
  card2Title: "Check",
  card2Desc:
    "We recalculate your bill slab by slab and compare it with past bills, the season and the billing period.",
  card3Title: "Understand",
  card3Desc:
    "Get a short, plain explanation of why your bill rose, with the biggest reasons ranked in rupees.",
  card4Title: "Act",
  card4Desc:
    "Know exactly which documents to bring, or hear clearly that no complaint is needed.",
  card4Btn: "Complaint pack",
};

const TE: UiStrings = {
  appName: "BillWise AI",
  tagline: "స్మార్ట్ యుటిలిటీ బిల్ ఆడిటర్",
  subtitle: "మీ బిల్లును అర్థం చేసుకోండి. ప్రతి ఛార్జీని సరిచూసుకోండి. తదుపరి చర్య తెలుసుకోండి.",
  languageLabel: "భాష",
  demoTab: "1-క్లిక్ డెమో బిల్లులు",
  uploadTab: "బిల్లు & మీటర్ ఫోటో అప్‌లోడ్",
  runAuditBtn: "బిల్ ఆడిట్ ప్రారంభించండి",
  auditingBtn: "ఆడిట్ జరుగుతోంది...",
  reAuditBtn: "మార్పులతో మళ్లీ ఆడిట్ చేయండి",
  uploadBillLabel: "ప్రస్తుత బిల్లు (ఫోటో లేదా PDF)",
  uploadMeterLabel: "మీటర్ ఫోటో (ఐచ్ఛికం)",
  uploadPriorLabel: "మునుపటి బిల్లు (ఐచ్ఛికం)",
  cameraBtn: "కెమెరా వాడండి",
  captureBtn: "ఫోటో తీయండి",
  cancelBtn: "రద్దు",
  utilityElectricity: "విద్యుత్ (Electricity)",
  utilityWater: "నీటి బిల్లు (Water)",
  districtLabel: "జిల్లా",
  pinCodeLabel: "పిన్ కోడ్",
  consumerNoLabel: "వినియోగదారు సంఖ్య",
  billedUnitsLabel: "బిల్ చేసిన యూనిట్లు (kWh / KL)",
  billedAmountLabel: "బిల్ మొత్తం (INR)",
  prevReadingLabel: "మునుపటి రీడింగ్",
  currReadingBilledLabel: "బిల్‌లోని ప్రస్తుత రీడింగ్",
  meterReadingActualLabel: "మీటర్ అసలు రీడింగ్",
  billingMonthLabel: "బిల్లింగ్ నెల (YYYY-MM)",
  confirmHeading: "బిల్ వివరాలను నిర్ధారించండి",
  confirmSub: "టారిఫ్ ఆడిట్‌కు ముందు ఏవైనా సందేహాస్పద వివరాలను సరిచేయండి.",
  confirmBtn: "నిర్ధారించి ఆడిట్ చేయండి",
  verdictTitle: "ఆడిట్ ఫలితం",
  billedVsExpected: "బిల్ vs అంచనా మొత్తం",
  billedLabel: "బిల్ చేసినది",
  expectedLabel: "సరైన మొత్తం",
  varianceLabel: "తేడా",
  checksTitle: "తనిఖీ వివరాలు",
  evidenceTitle: "ఆధారాలు & తదుపరి చర్యలు",
  breakdownTitle: "టారిఫ్ స్లాబ్ & వినియోగ చార్ట్",
  applianceTitle: "గృహోపకరణాల వినియోగ అంచనా",
  applianceSub: "ఫిర్యాదు చేసే ముందు ఏసీ, గీజర్ వంటి ఉపకరణాల వల్ల వినియోగం పెరిగిందో చూడండి.",
  exportComplaintBtn: "ఫిర్యాదు & ఆధారాల ప్యాక్",
  downloadPdfBtn: "PDF రిపోర్ట్ డౌన్‌లోడ్",
  copyDraftBtn: "డ్రాఫ్ట్ కాపీ చేయండి",
  copiedLabel: "కాపీ అయింది!",
  closeBtn: "మూసివేయండి",
  grievanceTab: "ఫిర్యాదు డ్రాఫ్ట్",
  rtiTab: "RTI / తదుపరి స్థాయి",
  escalationTitle: "ఫిర్యాదు స్థాయిలు",
  disclaimerLabel: "ప్రాథమిక ఆడిట్ గమనిక",
  statusPass: "సరిపోయింది",
  statusFlag: "తేడా ఉంది",
  statusUnconfirmed: "ధృవీకరణ అవసరం",
  noFileSelected: "ఫైల్ ఎంచుకోలేదు",
  selectPresetLabel: "వెంటనే పరీక్షించడానికి ఒక తెలంగాణ బిల్ ఉదాహరణను ఎంచుకోండి:",
  helpsHeadline:
    "మీ బిల్లును మీ స్వంత భాషలో అర్థం చేసుకుని, సరిచూసుకుని, సరైన చర్య తీసుకోండి.",
  card1Title: "స్కాన్",
  card1Desc:
    "మీ కరెంట్ లేదా నీటి బిల్లు ఫోటో/PDF మరియు మీటర్ ఫోటో అప్‌లోడ్ చేయండి. ఆడిట్ ముందు వివరాలను సరిచేసుకోవచ్చు.",
  card1Btn: "బిల్ స్కాన్",
  card2Title: "తనిఖీ",
  card2Desc:
    "స్లాబ్ వారీగా బిల్లును మళ్లీ లెక్కించి, పాత బిల్లులు, సీజన్ మరియు బిల్లింగ్ రోజులతో పోల్చి చూస్తాము.",
  card3Title: "అర్థం",
  card3Desc:
    "బిల్లు ఎందుకు పెరిగిందో రూపాయల వారీగా ముఖ్య కారణాలతో సరళమైన భాషలో తెలుసుకోండి.",
  card4Title: "చర్య",
  card4Desc:
    "ఫిర్యాదుకు ఏ పత్రాలు కావాలో తెలుసుకోండి లేదా ఫిర్యాదు అవసరం లేదని స్పష్టంగా తెలుసుకోండి.",
  card4Btn: "ఫిర్యాదు ప్యాక్",
};

const HI: UiStrings = {
  appName: "BillWise AI",
  tagline: "स्मार्ट यूटिलिटी बिल ऑडिटर",
  subtitle: "अपने बिल को समझें। हर शुल्क की जांच करें। सही अगला कदम जानें।",
  languageLabel: "भाषा",
  demoTab: "1-क्लिक डेमो बिल",
  uploadTab: "बिल और मीटर फोटो अपलोड",
  runAuditBtn: "बिल ऑडिट शुरू करें",
  auditingBtn: "ऑडिट हो रहा है...",
  reAuditBtn: "बदलाव के साथ फिर से ऑडिट करें",
  uploadBillLabel: "वर्तमान बिल (फोटो या PDF)",
  uploadMeterLabel: "मीटर फोटो (वैकल्पिक)",
  uploadPriorLabel: "पिछला बिल (वैकल्पिक)",
  cameraBtn: "कैमरा खोलें",
  captureBtn: "फोटो खींचें",
  cancelBtn: "रद्द करें",
  utilityElectricity: "बिजली (Electricity)",
  utilityWater: "पानी (Water)",
  districtLabel: "ज़िला",
  pinCodeLabel: "पिन कोड",
  consumerNoLabel: "उपभोक्ता संख्या",
  billedUnitsLabel: "बिल की गई यूनिट्स (kWh / KL)",
  billedAmountLabel: "बिल राशि (INR)",
  prevReadingLabel: "पिछली रीडिंग",
  currReadingBilledLabel: "बिल में दर्ज वर्तमान रीडिंग",
  meterReadingActualLabel: "मीटर की वास्तविक रीडिंग",
  billingMonthLabel: "बिलिंग माह (YYYY-MM)",
  confirmHeading: "निकाले गए बिल विवरण की पुष्टि करें",
  confirmSub: "टैरिफ ऑडिट चलाने से पहले किसी भी संदिग्ध फ़ील्ड को जांचें या सुधारें।",
  confirmBtn: "पुष्टि करें और ऑडिट चलाएं",
  verdictTitle: "ऑडिट निष्कर्ष",
  billedVsExpected: "बिल बनाम अनुमानित राशि",
  billedLabel: "बिल राशि",
  expectedLabel: "अनुमानित",
  varianceLabel: "अंतर",
  checksTitle: "सत्यापन विवरण",
  evidenceTitle: "साक्ष्य और अगली कार्रवाई",
  breakdownTitle: "टैरिफ स्लैब और तुलना चार्ट",
  applianceTitle: "मौसम और उपकरण जांच",
  applianceSub: "शिकायत दर्ज करने से पहले जांचें कि क्या एसी/गीज़र के उपयोग से बिल बढ़ा है।",
  exportComplaintBtn: "शिकायत और साक्ष्य पैक",
  downloadPdfBtn: "PDF रिपोर्ट डाउनलोड करें",
  copyDraftBtn: "ड्राफ्ट कॉपी करें",
  copiedLabel: "कॉपी हो गया!",
  closeBtn: "बंद करें",
  grievanceTab: "शिकायत ड्राफ्ट",
  rtiTab: "RTI / उच्च स्तर",
  escalationTitle: "शिकायत निवारण चरण",
  disclaimerLabel: "प्रारंभिक ऑडिट सूचना",
  statusPass: "सही मिला",
  statusFlag: "गड़बड़ी चिन्हित",
  statusUnconfirmed: "सत्यापन आवश्यक",
  noFileSelected: "कोई फ़ाइल नहीं चुनी गई",
  selectPresetLabel: "तुरंत परीक्षण के लिए एक तेलंगाना बिल परिदृश्य चुनें:",
  helpsHeadline:
    "अपनी ही भाषा में समझाने वाले सहायक के साथ अपने बिल को समझें, जांचें और सही कदम उठाएं।",
  card1Title: "स्कैन",
  card1Desc:
    "बिजली या पानी के बिल की फोटो/PDF और मीटर फोटो अपलोड करें। ऑडिट से पहले किसी भी गलती को सुधारें।",
  card1Btn: "बिल स्कैन करें",
  card2Title: "जांच",
  card2Desc:
    "हम स्लैब-दर-स्लैब बिल की दोबारा गणना करते हैं और पिछले बिलों, मौसम व बिलिंग दिनों से तुलना करते हैं।",
  card3Title: "समझें",
  card3Desc:
    "रुपयों में रैंक किए गए कारणों के साथ सरल भाषा में जानें कि आपका बिल क्यों बढ़ा।",
  card4Title: "कार्रवाई",
  card4Desc:
    "जानें कि कौन से दस्तावेज़ साथ ले जाने हैं, या स्पष्ट रूप से जानें कि शिकायत की ज़रूरत नहीं है।",
  card4Btn: "शिकायत पैक",
};

const DICTIONARIES: Record<Lang, UiStrings> = { en: EN, te: TE, hi: HI };

export function getStrings(lang: Lang): UiStrings {
  return DICTIONARIES[lang] ?? EN;
}
