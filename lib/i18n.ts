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
};

const DICTIONARIES: Record<Lang, UiStrings> = { en: EN, te: TE, hi: HI };

export function getStrings(lang: Lang): UiStrings {
  return DICTIONARIES[lang] ?? EN;
}
