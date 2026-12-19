import type { Lang } from "./i18n";

export interface LandingStrings {
  // 01 Announcement & Nav
  announcementText: string;
  announcementCta: string;
  navAudit: string;
  navHow: string;
  navVerdicts: string;
  navTips: string;
  navFaq: string;
  navRunAudit: string;
  // 02 Hero
  heroPillBadge: string;
  heroPillText: string;
  heroTitleLine1: string;
  heroTitleLine2: string;
  heroSubtitle: string;
  heroPrimaryBtn: string;
  heroSecondaryBtn: string;
  heroTrustTitle: string;
  // 03 How BillWise checks your bill
  s3Title: string;
  s3Step1Title: string;
  s3Step1Desc: string;
  s3Step2Title: string;
  s3Step2Desc: string;
  s3Step3Title: string;
  s3Step3Desc: string;
  // 04 What you get
  s4Title: string;
  s4Items: { stat: string; label: string; desc: string }[];
  // 05 Four honest verdicts
  s5Title: string;
  s5Note: string;
  s5Verdicts: { id: string; title: string; meaning: string; next: string; tone: "green" | "amber" | "red" | "grey" }[];
  // 06 Toolkit
  s6Title: string;
  s6Cards: { title: string; desc: string }[];
  // 07 Utilities & Languages + FAQ
  s7Title: string;
  s7Text: string;
  s7Chips: { label: string; status: string }[];
  faqTitle: string;
  faqs: { q: string; a: string }[];
  // 08 Situations we handle
  s8Title: string;
  s8Label: string;
  s8Cases: { quote: string; verdict: string }[];
  // 09 Helpful tips
  s9Title: string;
  s9Tips: { title: string; summary: string; body: string[] }[];
  // 10 Footer
  footerText: string;
  footerDisclaimer: string;
  footerPrivacy: string;
}

const EN: LandingStrings = {
  announcementText: "Hackathon project: Problem 4.6, The Bill That Doubled. Try the free demo scenarios.",
  announcementCta: "Try a demo",
  navAudit: "Audit",
  navHow: "How it works",
  navVerdicts: "Verdicts",
  navTips: "Tips",
  navFaq: "FAQ",
  navRunAudit: "Run Bill Audit",

  heroPillBadge: "PS 4.6",
  heroPillText: "The Bill That Doubled — Honest Utility Auditor",
  heroTitleLine1: "Your bill doubled?",
  heroTitleLine2: "Find out why.",
  heroSubtitle:
    "Upload your electricity or water bill. We check it against the tariff, your past bills and the season, then tell you honestly whether it is wrong or correct.",
  heroPrimaryBtn: "Upload your bill",
  heroSecondaryBtn: "Try a demo",
  heroTrustTitle: "Built for households.\nAuditable tariff math.\nZero false accusations.",

  s3Title: "How BillWise checks your bill",
  s3Step1Title: "1. Upload",
  s3Step1Desc: "Photo or PDF of your electricity or water bill, plus a current meter photo.",
  s3Step2Title: "2. Check",
  s3Step2Desc: "Slab-by-slab recalculation, past 3–6 bills, season, and billing period days.",
  s3Step3Title: "3. Decide",
  s3Step3Desc: "An honest 4-state verdict and the exact documents or next steps you need.",

  s4Title: "What you get",
  s4Items: [
    { stat: "₹ Ranked", label: "Know why it rose", desc: "See unit jump, slab jump, and subsidy loss ranked in rupees." },
    { stat: "4 Verdicts", label: "Know if it's wrong", desc: "Honest separation between billing errors and valid high bills." },
    { stat: "Checklist", label: "Know what proof to bring", desc: "Exact documents marked Provided, Missing, or Optional." },
    { stat: "3 Languages", label: "No false complaints", desc: "Clear explanation in English, Telugu, or Hindi when the bill is right." },
  ],

  s5Title: "Four honest verdicts",
  s5Note: "Free to use for this hackathon demo.",
  s5Verdicts: [
    {
      id: "BILL_CORRECT",
      title: "Bill is correct",
      meaning: "Recalculated total matches your bill within tolerance, with no meter anomalies.",
      next: "No complaint needed — view why it rose and appliance tips.",
      tone: "green",
    },
    {
      id: "EXPLAINED_BUT_HIGH",
      title: "Explained but high",
      meaning: "Tariff math is correct, but higher usage, slab jump, subsidy loss, or more days raised the bill.",
      next: "See ranked rupee drivers and ways to reduce next month's bill.",
      tone: "amber",
    },
    {
      id: "LIKELY_ERROR",
      title: "Likely error",
      meaning: "Recalculation differs beyond tolerance or hard meter/category mismatch is found.",
      next: "Download the Complaint & Evidence Pack PDF with pre-filled letter.",
      tone: "red",
    },
    {
      id: "CANNOT_VERIFY",
      title: "Cannot verify yet",
      meaning: "Required inputs (tariff for your board, clear bill, or readings) are missing.",
      next: "Upload the missing items listed — we never accuse without proof.",
      tone: "grey",
    },
  ],

  s6Title: "Everything needed to understand a bill",
  s6Cards: [
    { title: "Photo reading", desc: "Scan bill PDFs/photos and physical meter photos, with an editable review step." },
    { title: "Tariff recalculation", desc: "Pure deterministic slab, fixed charge, duty, cess, and subsidy math." },
    { title: "Meter check", desc: "Compares meter vs bill with date-gap adjustment and serial verification." },
    { title: "Season & appliance check", desc: "Estimates summer AC, geyser, or water leak impact before blaming the meter." },
    { title: "Complaint & Evidence Pack", desc: "Generates a pre-filled complaint letter and checklist only when an error is likely." },
    { title: "Escalation ladder", desc: "Utility-specific steps: 1912 → CGRF → Ombudsman for electricity; 155313 → Office for water." },
  ],

  s7Title: "Built for your utility, explained in your language",
  s7Text:
    "Electricity (TGSPDCL) and water (HMWSSB) supported today. More utilities can be added through a simple tariff file. Explanations in English, Telugu and Hindi.",
  s7Chips: [
    { label: "Electricity (TGSPDCL / TGNPDCL)", status: "Supported" },
    { label: "Water (HMWSSB)", status: "Supported" },
    { label: "English", status: "Supported" },
    { label: "తెలుగు (Telugu)", status: "Supported" },
    { label: "हिन्दी (Hindi)", status: "Supported" },
    { label: "Other State DISCOMs", status: "Coming soon" },
  ],
  faqTitle: "Frequently asked questions",
  faqs: [
    { q: "Is this an official decision?", a: "No. It is a preliminary audit to help you verify charges and gather evidence." },
    { q: "Will you tell me to complain even if my bill is right?", a: "No. A correct bill gets a clear explanation and 'No complaint needed.'" },
    { q: "Do you store my bill?", a: "Not by default. Files are processed only for the current audit and personal details are masked in exports." },
    { q: "Where do tariff numbers come from?", a: "From official TGERC and HMWSSB tariff orders, displayed with source and last-verified date." },
  ],

  s8Title: "Situations we handle",
  s8Label: "Sample scenarios, not real customers.",
  s8Cases: [
    { quote: "Summer AC usage doubled my bill.", verdict: "Verdict: Bill is correct." },
    { quote: "I crossed 200 units and lost my free-units benefit.", verdict: "Verdict: Explained but high." },
    { quote: "My bill shows more units than my meter.", verdict: "Verdict: Likely error." },
  ],

  s9Title: "Helpful tips",
  s9Tips: [
    {
      title: "Why your bill rises in summer",
      summary: "Air conditioners and coolers run longer in warm months, pushing total kWh into higher tariff brackets.",
      body: [
        "In hot weather, compressors run more hours per day to keep rooms cool, which steadily increases daily electricity units.",
        "Once monthly consumption crosses a tariff threshold, the extra units are billed at a higher per-unit rate, making the bill rise faster than the units.",
      ],
    },
    {
      title: "How to read your electricity meter",
      summary: "Check the kWh digits and the meter serial number on the front face before comparing with your bill.",
      body: [
        "Look for the main kWh counter on your digital display and note the date you took the photo.",
        "If you take the photo a few days after the bill's reading date, the meter should be slightly higher — never lower than what was billed.",
      ],
    },
    {
      title: "What is a slab, and why crossing one costs more",
      summary: "Tariff slabs charge higher rates at higher consumption tiers, and subsidy ceilings can reset at 200 units.",
      body: [
        "Domestic electricity tariffs use consumption brackets. Crossing from 195 units to 210 units can re-rate units and end zero-bill subsidy eligibility.",
        "That is why a small jump in units near a boundary can cause a much larger jump in rupees.",
      ],
    },
    {
      title: "How to spot a water leak at home",
      summary: "An overnight meter check with all taps closed quickly reveals hidden pipe or flush leaks.",
      body: [
        "Turn off all taps and water-using appliances at night, write down the meter reading, and check it again in the morning.",
        "If the reading moved while no water was used, inspect toilet flush valves and underground/overhead tank float valves.",
      ],
    },
  ],

  footerText: "Hackathon project, Problem Statement 4.6: The Bill That Doubled.",
  footerDisclaimer: "A preliminary audit, not an official determination.",
  footerPrivacy: "Files are processed only for this audit and not stored by default.",
};

const TE: LandingStrings = {
  ...EN,
  announcementText: "హ్యాకథాన్ ప్రాజెక్ట్: సమస్య 4.6, రెట్టింపైన బిల్లు. ఉచిత డెమోలను ప్రయత్నించండి.",
  announcementCta: "డెమో చూడండి",
  navAudit: "ఆడిట్",
  navHow: "ఎలా పనిచేస్తుంది",
  navVerdicts: "ఫలితాలు",
  navTips: "చిట్కాలు",
  navFaq: "ప్రశ్నలు",
  navRunAudit: "బిల్ ఆడిట్ చేయండి",
  heroPillText: "రెట్టింపైన బిల్లు — నిజాయితీ బిల్ ఆడిటర్",
  heroTitleLine1: "మీ బిల్లు రెట్టింపైందా?",
  heroTitleLine2: "కారణం తెలుసుకోండి.",
  heroSubtitle:
    "మీ కరెంట్ లేదా నీటి బిల్లును అప్‌లోడ్ చేయండి. టారిఫ్, పాత బిల్లులు మరియు సీజన్‌తో సరిపోల్చి బిల్లు సరైనదో కాదో నిజాయితీగా చెబుతాము.",
  heroPrimaryBtn: "బిల్లు అప్‌లోడ్ చేయండి",
  heroSecondaryBtn: "డెమో చూడండి",
  s3Title: "BillWise మీ బిల్లును ఎలా తనిఖీ చేస్తుంది",
  s4Title: "మీకు ఏమి లభిస్తుంది",
  s5Title: "నాలుగు నిజాయితీ ఫలితాలు",
  s6Title: "బిల్లును అర్థం చేసుకోవడానికి కావలసినవన్నీ",
  s7Title: "మీ యుటిలిటీ కోసం, మీ భాషలో",
  s8Title: "మేము నిర్వహించే పరిస్థితులు",
  s8Label: "నమూనా ఉదాహరణలు మాత్రమే, నిజమైన వినియోగదారులు కాదు.",
  s9Title: "ఉపయోగకరమైన చిట్కాలు",
  footerDisclaimer: "ఇది ప్రాథమిక ఆడిట్ మాత్రమే, అధికారిక నిర్ణయం కాదు.",
};

const HI: LandingStrings = {
  ...EN,
  announcementText: "हैकाथॉन प्रोजेक्ट: समस्या 4.6, दोगुना हुआ बिल। मुफ़्त डेमो आज़माएँ।",
  announcementCta: "डेमो देखें",
  navAudit: "ऑडिट",
  navHow: "कैसे काम करता है",
  navVerdicts: "निष्कर्ष",
  navTips: "सुझाव",
  navFaq: "सवाल-जवाब",
  navRunAudit: "बिल ऑडिट करें",
  heroPillText: "दोगुना हुआ बिल — ईमानदार बिल ऑडिटर",
  heroTitleLine1: "आपका बिल दोगुना हो गया?",
  heroTitleLine2: "जानिए क्यों।",
  heroSubtitle:
    "अपना बिजली या पानी का बिल अपलोड करें। हम इसे टैरिफ, पिछले बिलों और मौसम से जांचकर ईमानदारी से बताते हैं कि बिल सही है या गलत।",
  heroPrimaryBtn: "बिल अपलोड करें",
  heroSecondaryBtn: "डेमो देखें",
  s3Title: "BillWise आपके बिल की जांच कैसे करता है",
  s4Title: "आपको क्या मिलता है",
  s5Title: "चार ईमानदार निष्कर्ष",
  s6Title: "बिल समझने के लिए ज़रूरी हर चीज़",
  s7Title: "आपकी यूटिलिटी के लिए, आपकी भाषा में",
  s8Title: "हम किन स्थितियों की जांच करते हैं",
  s8Label: "नमूना परिदृश्य, वास्तविक ग्राहक नहीं।",
  s9Title: "उपयोगी सुझाव",
  footerDisclaimer: "यह एक प्रारंभिक ऑडिट है, आधिकारिक निर्णय नहीं।",
};

export function getLandingStrings(lang: Lang): LandingStrings {
  if (lang === "te") return TE;
  if (lang === "hi") return HI;
  return EN;
}
