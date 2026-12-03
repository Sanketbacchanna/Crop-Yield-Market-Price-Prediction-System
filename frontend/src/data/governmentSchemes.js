const text = (en, kn) => ({ en, kn });

const currentDetails = text(
  "Check the official website for current details.",
  "ಪ್ರಸ್ತುತ ವಿವರಗಳಿಗಾಗಿ ಅಧಿಕೃತ ವೆಬ್‌ಸೈಟ್ ಪರಿಶೀಲಿಸಿ.",
);
const eligibilityCheck = text(
  "Potential relevance is not an eligibility decision. The administering authority must verify eligibility under current guidelines.",
  "ಸಂಭಾವ್ಯ ಪ್ರಸ್ತುತತೆ ಅರ್ಹತೆಯ ನಿರ್ಧಾರವಲ್ಲ. ಪ್ರಸ್ತುತ ಮಾರ್ಗಸೂಚಿಗಳ ಪ್ರಕಾರ ಅನುಷ್ಠಾನ ಪ್ರಾಧಿಕಾರವೇ ಅರ್ಹತೆಯನ್ನು ಪರಿಶೀಲಿಸಬೇಕು.",
);
const exclusionsCheck = text(
  "Check the current official guidelines for exclusions and disqualifying conditions.",
  "ಹೊರತಾಗುವ ವರ್ಗಗಳು ಮತ್ತು ಅನರ್ಹತಾ ಷರತ್ತುಗಳಿಗಾಗಿ ಪ್ರಸ್ತುತ ಅಧಿಕೃತ ಮಾರ್ಗಸೂಚಿಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.",
);
const documentsCheck = text(
  "The official portal or local authority will list any required documents. Submit sensitive identity or bank details only on that official service; AgriPredict does not collect them.",
  "ಅಗತ್ಯ ದಾಖಲೆಗಳನ್ನು ಅಧಿಕೃತ ಪೋರ್ಟಲ್ ಅಥವಾ ಸ್ಥಳೀಯ ಪ್ರಾಧಿಕಾರ ತಿಳಿಸುತ್ತದೆ. ಸೂಕ್ಷ್ಮ ಗುರುತು ಅಥವಾ ಬ್ಯಾಂಕ್ ವಿವರಗಳನ್ನು ಅಧಿಕೃತ ಸೇವೆಯಲ್ಲೇ ಸಲ್ಲಿಸಿ; AgriPredict ಅವುಗಳನ್ನು ಸಂಗ್ರಹಿಸುವುದಿಲ್ಲ.",
);
const stepsCheck = [
  text(
    "Open the official website linked below and read the current scheme guidelines.",
    "ಕೆಳಗಿನ ಅಧಿಕೃತ ವೆಬ್‌ಸೈಟ್ ತೆರೆಯಿರಿ ಮತ್ತು ಪ್ರಸ್ತುತ ಯೋಜನಾ ಮಾರ್ಗಸೂಚಿಗಳನ್ನು ಓದಿ.",
  ),
  text(
    "Confirm that the scheme, crop, location, and application window apply to you.",
    "ಯೋಜನೆ, ಬೆಳೆ, ಸ್ಥಳ ಮತ್ತು ಅರ್ಜಿ ಅವಧಿ ನಿಮಗೆ ಅನ್ವಯಿಸುತ್ತದೆಯೇ ಎಂದು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.",
  ),
  text(
    "Apply or ask for help only through the official portal or the designated local office.",
    "ಅಧಿಕೃತ ಪೋರ್ಟಲ್ ಅಥವಾ ನಿಗದಿತ ಸ್ಥಳೀಯ ಕಚೇರಿಯ ಮೂಲಕವೇ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ ಅಥವಾ ಸಹಾಯ ಪಡೆಯಿರಿ.",
  ),
];
const noDeadline = text(
  "No current deadline was verified. Check the official website for current details.",
  "ಪ್ರಸ್ತುತ ಗಡುವನ್ನು ಪರಿಶೀಲಿಸಲಾಗಿಲ್ಲ. ಇತ್ತೀಚಿನ ವಿವರಗಳಿಗಾಗಿ ಅಧಿಕೃತ ವೆಬ್‌ಸೈಟ್ ಪರಿಶೀಲಿಸಿ.",
);
const noHelpline = text(
  "No scheme-specific helpline was verified. Check the official website for current contact details.",
  "ಯೋಜನೆಗೆ ಸಂಬಂಧಿಸಿದ ಸಹಾಯವಾಣಿ ಪರಿಶೀಲಿಸಲಾಗಿಲ್ಲ. ಪ್ರಸ್ತುತ ಸಂಪರ್ಕ ವಿವರಗಳಿಗಾಗಿ ಅಧಿಕೃತ ವೆಬ್‌ಸೈಟ್ ಪರಿಶೀಲಿಸಿ.",
);

function createScheme({
  id,
  name,
  category,
  government,
  about,
  objectives,
  benefits = currentDetails,
  eligibility = eligibilityCheck,
  exclusions = exclusionsCheck,
  documents = documentsCheck,
  applicationSteps = stepsCheck,
  deadline = noDeadline,
  helpline = noHelpline,
  url,
  sourceName,
  sourceUrl,
  sourceNote,
  verifiedOn = "2026-12-03",
}) {
  return {
    id,
    name,
    category,
    government,
    about,
    objectives,
    benefits,
    eligibility,
    exclusions,
    documents,
    applicationSteps,
    deadline,
    helpline,
    url,
    source: { name: sourceName, url: sourceUrl, note: sourceNote },
    verifiedOn,
  };
}

export const SCHEME_CATEGORIES = [
  { id: "income", label: text("Income and pension", "ಆದಾಯ ಮತ್ತು ಪಿಂಚಣಿ") },
  { id: "insurance", label: text("Crop insurance", "ಬೆಳೆ ವಿಮೆ") },
  { id: "soil", label: text("Soil and farming practices", "ಮಣ್ಣು ಮತ್ತು ಕೃಷಿ ಪದ್ಧತಿಗಳು") },
  { id: "credit", label: text("Credit and finance", "ಸಾಲ ಮತ್ತು ಹಣಕಾಸು") },
  { id: "irrigation", label: text("Irrigation and water", "ನೀರಾವರಿ ಮತ್ತು ನೀರು") },
  { id: "markets", label: text("Markets and price support", "ಮಾರುಕಟ್ಟೆ ಮತ್ತು ಬೆಂಬಲ ಬೆಲೆ") },
  { id: "infrastructure", label: text("Infrastructure", "ಮೂಲಸೌಕರ್ಯ") },
  { id: "services", label: text("Farmer services", "ರೈತರ ಸೇವೆಗಳು") },
  { id: "mechanization", label: text("Farm mechanization", "ಕೃಷಿ ಯಾಂತ್ರೀಕರಣ") },
];

export const GOVERNMENT_SCHEMES = [
  createScheme({
    id: "pm-kisan",
    name: text("PM-KISAN Samman Nidhi", "ಪಿಎಂ-ಕಿಸಾನ್ ಸಮ್ಮಾನ್ ನಿಧಿ"),
    category: "income",
    government: "central",
    about: text(
      "A central-sector income-support scheme for eligible landholding farmer families.",
      "ಅರ್ಹ ಭೂಮಿಯುಳ್ಳ ರೈತ ಕುಟುಂಬಗಳಿಗೆ ಕೇಂದ್ರ ವಲಯದ ಆದಾಯ ಬೆಂಬಲ ಯೋಜನೆ.",
    ),
    objectives: text(
      "Help eligible farmer families meet agricultural and household needs through direct benefit transfers.",
      "ನೇರ ಹಣ ವರ್ಗಾವಣೆಯ ಮೂಲಕ ಅರ್ಹ ರೈತ ಕುಟುಂಬಗಳ ಕೃಷಿ ಮತ್ತು ಮನೆಯ ಅಗತ್ಯಗಳಿಗೆ ನೆರವಾಗುವುದು.",
    ),
    benefits: text(
      "The official scheme page states ₹6,000 per year in three equal instalments, subject to eligibility and current rules.",
      "ಅರ್ಹತೆ ಮತ್ತು ಪ್ರಸ್ತುತ ನಿಯಮಗಳಿಗೆ ಒಳಪಟ್ಟು ವರ್ಷಕ್ಕೆ ₹6,000 ಅನ್ನು ಮೂರು ಸಮಾನ ಕಂತುಗಳಲ್ಲಿ ನೀಡಲಾಗುತ್ತದೆ ಎಂದು ಅಧಿಕೃತ ಯೋಜನಾ ಪುಟ ತಿಳಿಸುತ್ತದೆ.",
    ),
    eligibility: text(
      "Farmer families with cultivable land recorded in their names, subject to official verification, mandatory e-KYC, and current scheme rules.",
      "ಅಧಿಕೃತ ಪರಿಶೀಲನೆ, ಕಡ್ಡಾಯ ಇ-ಕೆವೈಸಿ ಮತ್ತು ಪ್ರಸ್ತುತ ನಿಯಮಗಳಿಗೆ ಒಳಪಟ್ಟು ತಮ್ಮ ಹೆಸರಿನಲ್ಲಿ ಕೃಷಿಯೋಗ್ಯ ಭೂಮಿ ದಾಖಲಾಗಿರುವ ರೈತ ಕುಟುಂಬಗಳು.",
    ),
    exclusions: text(
      "Institutional landholders and other notified categories are excluded. The current official guidelines list specified public office holders, income-tax payers, some pensioners, and registered professionals.",
      "ಸಾಂಸ್ಥಿಕ ಭೂಮಿಯುಳ್ಳವರು ಮತ್ತು ಅಧಿಸೂಚಿತ ಇತರ ವರ್ಗಗಳು ಹೊರತಾಗಿವೆ. ಸಾರ್ವಜನಿಕ ಹುದ್ದೆದಾರರು, ಆದಾಯ ತೆರಿಗೆ ಪಾವತಿದಾರರು, ಕೆಲವು ಪಿಂಚಣಿದಾರರು ಮತ್ತು ನೋಂದಾಯಿತ ವೃತ್ತಿಪರರು ಸೇರಿದಂತೆ ವರ್ಗಗಳನ್ನು ಪ್ರಸ್ತುತ ಅಧಿಕೃತ ಮಾರ್ಗಸೂಚಿಗಳು ಪಟ್ಟಿ ಮಾಡುತ್ತವೆ.",
    ),
    documents: text(
      "The portal/state authority may require land-record and e-KYC details. Provide any identity or bank details only on the official PM-KISAN service, never in AgriPredict.",
      "ಪೋರ್ಟಲ್ ಅಥವಾ ರಾಜ್ಯ ಪ್ರಾಧಿಕಾರವು ಭೂ ದಾಖಲೆ ಮತ್ತು ಇ-ಕೆವೈಸಿ ವಿವರಗಳನ್ನು ಕೇಳಬಹುದು. ಗುರುತು ಅಥವಾ ಬ್ಯಾಂಕ್ ವಿವರಗಳನ್ನು ಅಧಿಕೃತ ಪಿಎಂ-ಕಿಸಾನ್ ಸೇವೆಯಲ್ಲೇ ನೀಡಿ; AgriPredict‌ನಲ್ಲಿ ಎಂದಿಗೂ ನೀಡಬೇಡಿ.",
    ),
    applicationSteps: [
      text("Open PM-KISAN and use New Farmer Registration or the status service.", "ಪಿಎಂ-ಕಿಸಾನ್ ತೆರೆಯಿರಿ ಮತ್ತು ಹೊಸ ರೈತ ನೋಂದಣಿ ಅಥವಾ ಸ್ಥಿತಿ ಸೇವೆ ಬಳಸಿ."),
      text("Follow the portal or local revenue/CSC process and complete the required e-KYC.", "ಪೋರ್ಟಲ್ ಅಥವಾ ಸ್ಥಳೀಯ ಕಂದಾಯ/ಸಿಎಸ್‌ಸಿ ಪ್ರಕ್ರಿಯೆ ಅನುಸರಿಸಿ ಅಗತ್ಯ ಇ-ಕೆವೈಸಿ ಪೂರ್ಣಗೊಳಿಸಿ."),
      text("Check application and payment status on the official portal.", "ಅಧಿಕೃತ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಅರ್ಜಿ ಮತ್ತು ಪಾವತಿ ಸ್ಥಿತಿ ಪರಿಶೀಲಿಸಿ."),
    ],
    deadline: text(
      "No single annual application deadline was listed on the verified official page. Check the portal for current registration or verification notices.",
      "ಪರಿಶೀಲಿಸಿದ ಅಧಿಕೃತ ಪುಟದಲ್ಲಿ ಒಂದೇ ವಾರ್ಷಿಕ ಅರ್ಜಿ ಗಡುವು ಪಟ್ಟಿ ಇರಲಿಲ್ಲ. ನೋಂದಣಿ ಅಥವಾ ಪರಿಶೀಲನೆ ಸೂಚನೆಗಳಿಗಾಗಿ ಪೋರ್ಟಲ್ ಪರಿಶೀಲಿಸಿ.",
    ),
    helpline: text(
      "Use the official PM-KISAN Help-Desk or State Nodal Officer directory on the Contact Us page.",
      "ಸಂಪರ್ಕ ಪುಟದಲ್ಲಿರುವ ಅಧಿಕೃತ ಪಿಎಂ-ಕಿಸಾನ್ ಸಹಾಯವಾಣಿ ಅಥವಾ ರಾಜ್ಯ ನೋಡಲ್ ಅಧಿಕಾರಿ ಪಟ್ಟಿಯನ್ನು ಬಳಸಿ.",
    ),
    url: "https://pmkisan.gov.in/",
    sourceName: text("Department of Agriculture & Farmers Welfare, Government of India", "ಕೃಷಿ ಮತ್ತು ರೈತರ ಕಲ್ಯಾಣ ಇಲಾಖೆ, ಭಾರತ ಸರ್ಕಾರ"),
    sourceUrl: "https://agriwelfare.gov.in/offerings/schemes-services/pm-kisan",
    sourceNote: text("Scheme details and contact directory", "ಯೋಜನಾ ವಿವರಗಳು ಮತ್ತು ಸಂಪರ್ಕ ಪಟ್ಟಿ"),
  }),
  createScheme({
    id: "pmfby",
    name: text("Pradhan Mantri Fasal Bima Yojana", "ಪ್ರಧಾನಮಂತ್ರಿ ಫಸಲ್ ಬಿಮಾ ಯೋಜನೆ"),
    category: "insurance",
    government: "central",
    about: text(
      "A government crop-insurance programme for notified crops and areas, with enrollment and services available through the official portal.",
      "ಅಧಿಸೂಚಿತ ಬೆಳೆಗಳು ಮತ್ತು ಪ್ರದೇಶಗಳಿಗೆ ಸರ್ಕಾರಿ ಬೆಳೆ ವಿಮೆ ಕಾರ್ಯಕ್ರಮ; ಅಧಿಕೃತ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ನೋಂದಣಿ ಮತ್ತು ಸೇವೆಗಳು ಲಭ್ಯ.",
    ),
    objectives: text(
      "Provide insurance protection against notified crop losses and make policy, enrollment, and claim services accessible.",
      "ಅಧಿಸೂಚಿತ ಬೆಳೆ ನಷ್ಟಗಳಿಗೆ ವಿಮಾ ರಕ್ಷಣೆ ಒದಗಿಸಿ, ಪಾಲಿಸಿ, ನೋಂದಣಿ ಮತ್ತು ಪರಿಹಾರ ಸೇವೆಗಳನ್ನು ಸುಲಭಗೊಳಿಸುವುದು.",
    ),
    benefits: text(
      "Insurance cover and farmer premium depend on the notified crop, season, area, and current guidelines. Use the official premium calculator and notification; claims are not guaranteed.",
      "ವಿಮಾ ರಕ್ಷಣೆ ಮತ್ತು ರೈತರ ಪ್ರೀಮಿಯಂ ಅಧಿಸೂಚಿತ ಬೆಳೆ, ಋತು, ಪ್ರದೇಶ ಮತ್ತು ಪ್ರಸ್ತುತ ಮಾರ್ಗಸೂಚಿಗಳ ಮೇಲೆ ಅವಲಂಬಿತ. ಅಧಿಕೃತ ಪ್ರೀಮಿಯಂ ಲೆಕ್ಕಾಚಾರ ಮತ್ತು ಅಧಿಸೂಚನೆ ಪರಿಶೀಲಿಸಿ; ಪರಿಹಾರ ಖಚಿತವಲ್ಲ.",
    ),
    eligibility: text(
      "Farmers growing crops notified for the selected area and season may apply under the applicable guidelines. Confirm the current state notification and applicant category.",
      "ಆಯ್ದ ಪ್ರದೇಶ ಮತ್ತು ಋತುವಿಗೆ ಅಧಿಸೂಚಿತ ಬೆಳೆ ಬೆಳೆಸುವ ರೈತರು ಅನ್ವಯಿಸುವ ಮಾರ್ಗಸೂಚಿಗಳಡಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಬಹುದು. ಪ್ರಸ್ತುತ ರಾಜ್ಯ ಅಧಿಸೂಚನೆ ಮತ್ತು ಅರ್ಜಿದಾರರ ವರ್ಗ ಪರಿಶೀಲಿಸಿ.",
    ),
    exclusions: text(
      "Coverage exclusions and insured risks depend on the current policy terms and notification. Read the policy before enrolling.",
      "ವಿಮಾ ಹೊರತಾಗುವಿಕೆಗಳು ಮತ್ತು ಒಳಗೊಂಡ ಅಪಾಯಗಳು ಪ್ರಸ್ತುತ ಪಾಲಿಸಿ ಷರತ್ತು ಮತ್ತು ಅಧಿಸೂಚನೆಗೆ ಅವಲಂಬಿತ. ನೋಂದಣಿಗೆ ಮೊದಲು ಪಾಲಿಸಿ ಓದಿ.",
    ),
    applicationSteps: [
      text("Select the insurance season and year on the official PMFBY portal.", "ಅಧಿಕೃತ ಪಿಎಂಎಫ್‌ಬಿವೈ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ವಿಮಾ ಋತು ಮತ್ತು ವರ್ಷ ಆಯ್ಕೆಮಾಡಿ."),
      text("Check that your crop and area are notified and review the policy and premium.", "ನಿಮ್ಮ ಬೆಳೆ ಮತ್ತು ಪ್ರದೇಶ ಅಧಿಸೂಚಿತವಾಗಿದೆಯೇ ಪರಿಶೀಲಿಸಿ; ಪಾಲಿಸಿ ಮತ್ತು ಪ್ರೀಮಿಯಂ ಓದಿ."),
      text("Use the farmer application or the designated bank/authorized channel, then keep the application number for status checks.", "ರೈತ ಅರ್ಜಿ ಅಥವಾ ನಿಗದಿತ ಬ್ಯಾಂಕ್/ಅಧಿಕೃತ ಮಾರ್ಗ ಬಳಸಿ; ಸ್ಥಿತಿ ಪರಿಶೀಲನೆಗೆ ಅರ್ಜಿ ಸಂಖ್ಯೆಯನ್ನು ಉಳಿಸಿಕೊಳ್ಳಿ."),
    ],
    deadline: text(
      "Enrollment deadlines vary by crop, state, and season. Check the active notification on the official portal.",
      "ನೋಂದಣಿ ಗಡುವು ಬೆಳೆ, ರಾಜ್ಯ ಮತ್ತು ಋತುವಿನಂತೆ ಬದಲಾಗುತ್ತದೆ. ಅಧಿಕೃತ ಪೋರ್ಟಲ್‌ನ ಸಕ್ರಿಯ ಅಧಿಸೂಚನೆ ಪರಿಶೀಲಿಸಿ.",
    ),
    helpline: text(
      "Use the Krishi Rakshak Portal & Helpline contact shown on the official PMFBY portal.",
      "ಅಧಿಕೃತ ಪಿಎಂಎಫ್‌ಬಿವೈ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ತೋರಿಸಿರುವ ಕೃಷಿ ರಕ್ಷಕ ಪೋರ್ಟಲ್ ಮತ್ತು ಸಹಾಯವಾಣಿ ಸಂಪರ್ಕ ಬಳಸಿ.",
    ),
    url: "https://pmfby.gov.in/",
    sourceName: text("Pradhan Mantri Fasal Bima Yojana official portal", "ಪ್ರಧಾನಮಂತ್ರಿ ಫಸಲ್ ಬಿಮಾ ಯೋಜನೆಯ ಅಧಿಕೃತ ಪೋರ್ಟಲ್"),
    sourceUrl: "https://pmfby.gov.in/",
    sourceNote: text("Farmer application, policy, and claim services", "ರೈತ ಅರ್ಜಿ, ಪಾಲಿಸಿ ಮತ್ತು ಪರಿಹಾರ ಸೇವೆಗಳು"),
  }),
  createScheme({
    id: "soil-health-card",
    name: text("Soil Health Card", "ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಕಾರ್ಡ್"),
    category: "soil",
    government: "central",
    about: text(
      "A soil-testing and advisory service that provides information to help farmers understand soil health and nutrient management.",
      "ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಮತ್ತು ಪೋಷಕಾಂಶ ನಿರ್ವಹಣೆ ತಿಳಿಯಲು ರೈತರಿಗೆ ಮಾಹಿತಿ ನೀಡುವ ಮಣ್ಣು ಪರೀಕ್ಷೆ ಮತ್ತು ಸಲಹಾ ಸೇವೆ.",
    ),
    objectives: text(
      "Support informed, crop-appropriate soil and nutrient management based on soil-test results.",
      "ಮಣ್ಣು ಪರೀಕ್ಷಾ ಫಲಿತಾಂಶಗಳ ಆಧಾರದ ಮೇಲೆ ಬೆಳೆಸೂಕ್ತ ಮಣ್ಣು ಮತ್ತು ಪೋಷಕಾಂಶ ನಿರ್ವಹಣೆಗೆ ನೆರವಾಗುವುದು.",
    ),
    benefits: text(
      "Soil test results and crop-wise nutrient recommendations are available through services offered by the official portal and local authorities; current service availability may vary.",
      "ಅಧಿಕೃತ ಪೋರ್ಟಲ್ ಮತ್ತು ಸ್ಥಳೀಯ ಪ್ರಾಧಿಕಾರಗಳ ಸೇವೆಗಳ ಮೂಲಕ ಮಣ್ಣು ಪರೀಕ್ಷಾ ಫಲಿತಾಂಶ ಮತ್ತು ಬೆಳೆವಾರು ಪೋಷಕಾಂಶ ಸಲಹೆಗಳು ಲಭ್ಯ; ಪ್ರಸ್ತುತ ಸೇವೆ ಲಭ್ಯತೆ ಬದಲಾಗಬಹುದು.",
    ),
    eligibility: text(
      "Farmers can check the portal or local agriculture office for soil sampling and card services in their area.",
      "ತಮ್ಮ ಪ್ರದೇಶದ ಮಣ್ಣು ಮಾದರಿ ಸಂಗ್ರಹ ಮತ್ತು ಕಾರ್ಡ್ ಸೇವೆಗಳಿಗಾಗಿ ರೈತರು ಪೋರ್ಟಲ್ ಅಥವಾ ಸ್ಥಳೀಯ ಕೃಷಿ ಕಚೇರಿಯನ್ನು ಪರಿಶೀಲಿಸಬಹುದು.",
    ),
    documents: text(
      "Sampling or card retrieval requirements depend on the local service. Check the official portal; AgriPredict does not collect identity or bank information.",
      "ಮಾದರಿ ಸಂಗ್ರಹ ಅಥವಾ ಕಾರ್ಡ್ ಪಡೆಯುವ ಅಗತ್ಯಗಳು ಸ್ಥಳೀಯ ಸೇವೆಯ ಮೇಲೆ ಅವಲಂಬಿತ. ಅಧಿಕೃತ ಪೋರ್ಟಲ್ ಪರಿಶೀಲಿಸಿ; AgriPredict ಗುರುತು ಅಥವಾ ಬ್ಯಾಂಕ್ ಮಾಹಿತಿ ಸಂಗ್ರಹಿಸುವುದಿಲ್ಲ.",
    ),
    applicationSteps: [
      text("Open the Soil Health Card portal and choose the farmer or soil-test service.", "ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಕಾರ್ಡ್ ಪೋರ್ಟಲ್ ತೆರೆಯಿರಿ ಮತ್ತು ರೈತ ಅಥವಾ ಮಣ್ಣು ಪರೀಕ್ಷೆ ಸೇವೆ ಆಯ್ಕೆಮಾಡಿ."),
      text("Follow the instructions for sampling, tracking, or retrieving a card in your area.", "ನಿಮ್ಮ ಪ್ರದೇಶದಲ್ಲಿ ಮಾದರಿ, ಸ್ಥಿತಿ ಪರಿಶೀಲನೆ ಅಥವಾ ಕಾರ್ಡ್ ಪಡೆಯುವ ಸೂಚನೆಗಳನ್ನು ಅನುಸರಿಸಿ."),
      text("Discuss results and crop-specific recommendations with the local agriculture office if needed.", "ಅಗತ್ಯವಿದ್ದರೆ ಫಲಿತಾಂಶ ಮತ್ತು ಬೆಳೆಸೂಕ್ತ ಸಲಹೆಗಳಿಗಾಗಿ ಸ್ಥಳೀಯ ಕೃಷಿ ಕಚೇರಿಯನ್ನು ಸಂಪರ್ಕಿಸಿ."),
    ],
    url: "https://soilhealth.dac.gov.in/",
    sourceName: text("Soil Health Card official portal, Government of India", "ಭಾರತ ಸರ್ಕಾರದ ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಕಾರ್ಡ್ ಅಧಿಕೃತ ಪೋರ್ಟಲ್"),
    sourceUrl: "https://soilhealth.dac.gov.in/",
    sourceNote: text("Soil-test and farmer services portal", "ಮಣ್ಣು ಪರೀಕ್ಷೆ ಮತ್ತು ರೈತ ಸೇವೆಗಳ ಪೋರ್ಟಲ್"),
  }),
  createScheme({
    id: "raitamitra",
    name: text("Karnataka Raita Mitra", "ಕರ್ನಾಟಕ ರೈತ ಮಿತ್ರ"),
    category: "services",
    government: "state",
    about: text(
      "The Karnataka Department of Agriculture portal publishes state agriculture services, schemes, notices, and farmer resources.",
      "ಕರ್ನಾಟಕ ಕೃಷಿ ಇಲಾಖೆಯ ಪೋರ್ಟಲ್ ರಾಜ್ಯದ ಕೃಷಿ ಸೇವೆಗಳು, ಯೋಜನೆಗಳು, ಸೂಚನೆಗಳು ಮತ್ತು ರೈತ ಸಂಪನ್ಮೂಲಗಳನ್ನು ಪ್ರಕಟಿಸುತ್ತದೆ.",
    ),
    objectives: text(
      "Connect farmers with current Karnataka agriculture department information and services.",
      "ಪ್ರಸ್ತುತ ಕರ್ನಾಟಕ ಕೃಷಿ ಇಲಾಖೆ ಮಾಹಿತಿ ಮತ್ತು ಸೇವೆಗಳನ್ನು ರೈತರಿಗೆ ತಲುಪಿಸುವುದು.",
    ),
    benefits: text(
      "Access to department scheme information and service links; benefits depend on each programme's current rules.",
      "ಇಲಾಖೆಯ ಯೋಜನಾ ಮಾಹಿತಿ ಮತ್ತು ಸೇವಾ ಕೊಂಡಿಗಳಿಗೆ ಪ್ರವೇಶ; ಪ್ರಯೋಜನಗಳು ಪ್ರತಿ ಕಾರ್ಯಕ್ರಮದ ಪ್ರಸ್ತುತ ನಿಯಮಗಳ ಮೇಲೆ ಅವಲಂಬಿತ.",
    ),
    eligibility: text(
      "Services and scheme eligibility are set by the relevant Karnataka department programme. Check the specific official service page.",
      "ಸೇವೆಗಳು ಮತ್ತು ಯೋಜನಾ ಅರ್ಹತೆಯನ್ನು ಸಂಬಂಧಿತ ಕರ್ನಾಟಕ ಇಲಾಖೆ ಕಾರ್ಯಕ್ರಮ ನಿರ್ಧರಿಸುತ್ತದೆ. ನಿರ್ದಿಷ್ಟ ಅಧಿಕೃತ ಸೇವಾ ಪುಟ ಪರಿಶೀಲಿಸಿ.",
    ),
    helpline: text(
      "Raitha Call Center: 1800 425 3553 or 8277003553 (as listed on the Karnataka Department of Agriculture website).",
      "ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರ: 1800 425 3553 ಅಥವಾ 8277003553 (ಕರ್ನಾಟಕ ಕೃಷಿ ಇಲಾಖೆಯ ವೆಬ್‌ಸೈಟ್‌ನಲ್ಲಿ ಪಟ್ಟಿ ಮಾಡಿದಂತೆ).",
    ),
    url: "https://raitamitra.karnataka.gov.in/en",
    sourceName: text("Department of Agriculture, Government of Karnataka", "ಕೃಷಿ ಇಲಾಖೆ, ಕರ್ನಾಟಕ ಸರ್ಕಾರ"),
    sourceUrl: "https://raitamitra.karnataka.gov.in/en",
    sourceNote: text("Official services, schemes, and Raitha Call Center listing", "ಅಧಿಕೃತ ಸೇವೆಗಳು, ಯೋಜನೆಗಳು ಮತ್ತು ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರದ ಪಟ್ಟಿ"),
  }),
  createScheme({
    id: "myscheme",
    name: text("myScheme", "myScheme"),
    category: "services",
    government: "central-and-state",
    about: text(
      "A national platform for discovering Central and State/UT government schemes and reading their eligibility, benefits, and application information.",
      "ಕೇಂದ್ರ ಮತ್ತು ರಾಜ್ಯ/ಕೇಂದ್ರಾಡಳಿತ ಪ್ರದೇಶಗಳ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಿ, ಅರ್ಹತೆ, ಪ್ರಯೋಜನ ಮತ್ತು ಅರ್ಜಿ ಮಾಹಿತಿಯನ್ನು ತಿಳಿಯುವ ರಾಷ್ಟ್ರೀಯ ವೇದಿಕೆ.",
    ),
    objectives: text(
      "Help citizens discover potentially relevant government schemes in one place and navigate to the responsible department.",
      "ಸಂಭಾವ್ಯ ಸಂಬಂಧಿತ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳನ್ನು ಒಂದೇ ಸ್ಥಳದಲ್ಲಿ ಹುಡುಕಿ ಸಂಬಂಧಿತ ಇಲಾಖೆಗೆ ಹೋಗಲು ನಾಗರಿಕರಿಗೆ ನೆರವಾಗುವುದು.",
    ),
    benefits: text(
      "Scheme discovery and information only; myScheme does not itself guarantee eligibility or scheme benefits.",
      "ಯೋಜನೆ ಹುಡುಕಾಟ ಮತ್ತು ಮಾಹಿತಿ ಮಾತ್ರ; myScheme ಅರ್ಹತೆ ಅಥವಾ ಯೋಜನಾ ಪ್ರಯೋಜನವನ್ನು ಖಚಿತಪಡಿಸುವುದಿಲ್ಲ.",
    ),
    eligibility: text(
      "Use the platform's scheme finder and confirm eligibility with the scheme-owning department.",
      "ವೇದಿಕೆಯ ಯೋಜನೆ ಹುಡುಕಾಟ ಬಳಸಿ ಮತ್ತು ಯೋಜನೆ ನಿರ್ವಹಿಸುವ ಇಲಾಖೆಯೊಂದಿಗೆ ಅರ್ಹತೆ ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.",
    ),
    url: "https://www.myscheme.gov.in/",
    sourceName: text("myScheme National Platform, Government of India", "ಭಾರತ ಸರ್ಕಾರದ myScheme ರಾಷ್ಟ್ರೀಯ ವೇದಿಕೆ"),
    sourceUrl: "https://www.myscheme.gov.in/",
    sourceNote: text("About and FAQ pages", "ಪರಿಚಯ ಮತ್ತು ಸಾಮಾನ್ಯ ಪ್ರಶ್ನೆಗಳ ಪುಟಗಳು"),
  }),
  createScheme({
    id: "kcc",
    name: text("Kisan Credit Card", "ಕಿಸಾನ್ ಕ್ರೆಡಿಟ್ ಕಾರ್ಡ್"),
    category: "credit",
    government: "central",
    about: text(
      "A bank-credit facility intended to provide timely, flexible credit for eligible farmers' crop production and specified allied activities.",
      "ಅರ್ಹ ರೈತರ ಬೆಳೆ ಉತ್ಪಾದನೆ ಮತ್ತು ನಿರ್ದಿಷ್ಟ ಪೂರಕ ಚಟುವಟಿಕೆಗಳಿಗೆ ಸಮಯೋಚಿತ, ಹೊಂದಿಕೊಳ್ಳುವ ಸಾಲ ಒದಗಿಸುವ ಬ್ಯಾಂಕ್ ಸಾಲ ಸೌಲಭ್ಯ.",
    ),
    objectives: text(
      "Make institutional short-term production credit accessible for eligible agricultural needs.",
      "ಅರ್ಹ ಕೃಷಿ ಅಗತ್ಯಗಳಿಗೆ ಸಂಸ್ಥಾತ್ಮಕ ಅಲ್ಪಾವಧಿ ಉತ್ಪಾದನಾ ಸಾಲ ಲಭ್ಯವಾಗುವಂತೆ ಮಾಡುವುದು.",
    ),
    benefits: text(
      "Credit limit, interest, collateral, and any interest support depend on current government directions and the lending bank's assessment. A loan is not a grant.",
      "ಸಾಲ ಮಿತಿ, ಬಡ್ಡಿ, ಭದ್ರತೆ ಮತ್ತು ಬಡ್ಡಿ ನೆರವು ಪ್ರಸ್ತುತ ಸರ್ಕಾರಿ ನಿರ್ದೇಶನಗಳು ಹಾಗೂ ಸಾಲ ನೀಡುವ ಬ್ಯಾಂಕಿನ ಪರಿಶೀಲನೆಗೆ ಅವಲಂಬಿತ. ಇದು ಅನುದಾನವಲ್ಲ.",
    ),
    eligibility: text(
      "Farmers and other eligible agricultural borrowers may apply through a participating bank under current KCC guidelines. The bank determines the limit and approval.",
      "ಪ್ರಸ್ತುತ ಕೆಸಿಸಿ ಮಾರ್ಗಸೂಚಿಗಳಡಿ ರೈತರು ಮತ್ತು ಇತರ ಅರ್ಹ ಕೃಷಿ ಸಾಲಗಾರರು ಭಾಗವಹಿಸುವ ಬ್ಯಾಂಕ್ ಮೂಲಕ ಅರ್ಜಿ ಸಲ್ಲಿಸಬಹುದು. ಮಿತಿ ಮತ್ತು ಅನುಮೋದನೆಯನ್ನು ಬ್ಯಾಂಕ್ ನಿರ್ಧರಿಸುತ್ತದೆ.",
    ),
    documents: text(
      "The bank will provide its current application and document checklist. Submit any required financial or identity details only to the bank or official portal.",
      "ಪ್ರಸ್ತುತ ಅರ್ಜಿ ಮತ್ತು ದಾಖಲೆಗಳ ಪಟ್ಟಿಯನ್ನು ಬ್ಯಾಂಕ್ ನೀಡುತ್ತದೆ. ಅಗತ್ಯ ಹಣಕಾಸು ಅಥವಾ ಗುರುತು ವಿವರಗಳನ್ನು ಬ್ಯಾಂಕ್ ಅಥವಾ ಅಧಿಕೃತ ಪೋರ್ಟಲ್‌ಗೆ ಮಾತ್ರ ಸಲ್ಲಿಸಿ.",
    ),
    applicationSteps: [
      text("Contact a participating bank or use the official Kisan Rin/KCC service.", "ಭಾಗವಹಿಸುವ ಬ್ಯಾಂಕ್ ಸಂಪರ್ಕಿಸಿ ಅಥವಾ ಅಧಿಕೃತ ಕಿಸಾನ್ ರಿನ್/ಕೆಸಿಸಿ ಸೇವೆ ಬಳಸಿ."),
      text("Ask the bank for the current eligibility, loan-limit, interest, and document requirements.", "ಪ್ರಸ್ತುತ ಅರ್ಹತೆ, ಸಾಲ ಮಿತಿ, ಬಡ್ಡಿ ಮತ್ತು ದಾಖಲೆ ಅಗತ್ಯಗಳನ್ನು ಬ್ಯಾಂಕಿನಿಂದ ತಿಳಿದುಕೊಳ್ಳಿ."),
      text("Submit the application directly to the bank and follow its status process.", "ಅರ್ಜಿಯನ್ನು ನೇರವಾಗಿ ಬ್ಯಾಂಕ್‌ಗೆ ಸಲ್ಲಿಸಿ ಮತ್ತು ಅದರ ಸ್ಥಿತಿ ಪರಿಶೀಲನಾ ಕ್ರಮ ಅನುಸರಿಸಿ."),
    ],
    url: "https://www.myscheme.gov.in/schemes/kcc",
    sourceName: text("NABARD and Department of Agriculture & Farmers Welfare", "ನಬಾರ್ಡ್ ಮತ್ತು ಕೃಷಿ ಹಾಗೂ ರೈತರ ಕಲ್ಯಾಣ ಇಲಾಖೆ"),
    sourceUrl: "https://www.nabard.org/contentsearch.aspx?AID=192&Key=kcc",
    sourceNote: text("KCC and Modified Interest Subvention Scheme overview", "ಕೆಸಿಸಿ ಮತ್ತು ಪರಿಷ್ಕೃತ ಬಡ್ಡಿ ರಿಯಾಯಿತಿ ಯೋಜನೆಯ ಅವಲೋಕನ"),
  }),
  createScheme({
    id: "pmksy",
    name: text("PM Krishi Sinchayee Yojana", "ಪಿಎಂ ಕೃಷಿ ಸಿಂಚಾಯಿ ಯೋಜನೆ"),
    category: "irrigation",
    government: "central-and-state",
    about: text(
      "A national irrigation and water-management programme. Its Per Drop More Crop component promotes efficient on-farm water use, including micro-irrigation.",
      "ರಾಷ್ಟ್ರೀಯ ನೀರಾವರಿ ಮತ್ತು ಜಲ ನಿರ್ವಹಣಾ ಕಾರ್ಯಕ್ರಮ. ಇದರ ಪ್ರತಿ ಹನಿ ಹೆಚ್ಚು ಬೆಳೆ ಘಟಕವು ಸೂಕ್ಷ್ಮ ನೀರಾವರಿ ಸೇರಿದಂತೆ ಕೃಷಿಯಲ್ಲಿ ಸಮರ್ಥ ನೀರಿನ ಬಳಕೆಗೆ ಉತ್ತೇಜನ ನೀಡುತ್ತದೆ.",
    ),
    objectives: text(
      "Expand irrigation access and improve water-use efficiency through locally implemented components.",
      "ಸ್ಥಳೀಯವಾಗಿ ಜಾರಿಗೊಳಿಸುವ ಘಟಕಗಳ ಮೂಲಕ ನೀರಾವರಿ ವ್ಯಾಪ್ತಿ ಮತ್ತು ನೀರಿನ ಬಳಕೆ ದಕ್ಷತೆ ಹೆಚ್ಚಿಸುವುದು.",
    ),
    benefits: text(
      "Assistance, eligible equipment, subsidy, and application windows vary by component and state. No fixed amount is promised here.",
      "ಸಹಾಯ, ಅರ್ಹ ಉಪಕರಣ, ಸಬ್ಸಿಡಿ ಮತ್ತು ಅರ್ಜಿ ಅವಧಿ ಘಟಕ ಹಾಗೂ ರಾಜ್ಯದಂತೆ ಬದಲಾಗುತ್ತದೆ. ಇಲ್ಲಿ ನಿಗದಿತ ಮೊತ್ತದ ಭರವಸೆ ನೀಡುವುದಿಲ್ಲ.",
    ),
    eligibility: text(
      "Eligibility is determined by the active component, state implementation, land and irrigation conditions, and current guidelines.",
      "ಸಕ್ರಿಯ ಘಟಕ, ರಾಜ್ಯದ ಅನುಷ್ಠಾನ, ಭೂಮಿ ಮತ್ತು ನೀರಾವರಿ ಪರಿಸ್ಥಿತಿ ಹಾಗೂ ಪ್ರಸ್ತುತ ಮಾರ್ಗಸೂಚಿಗಳು ಅರ್ಹತೆಯನ್ನು ನಿರ್ಧರಿಸುತ್ತವೆ.",
    ),
    applicationSteps: [
      text("Check the PMKSY portal for the active component and Karnataka implementation notice.", "ಸಕ್ರಿಯ ಘಟಕ ಮತ್ತು ಕರ್ನಾಟಕದ ಅನುಷ್ಠಾನ ಅಧಿಸೂಚನೆಗಾಗಿ ಪಿಎಂಕ್ಸೈ ಪೋರ್ಟಲ್ ಪರಿಶೀಲಿಸಿ."),
      text("Confirm local eligibility and available assistance with the district agriculture or horticulture office.", "ಜಿಲ್ಲಾ ಕೃಷಿ ಅಥವಾ ತೋಟಗಾರಿಕೆ ಕಚೇರಿಯಲ್ಲಿ ಸ್ಥಳೀಯ ಅರ್ಹತೆ ಮತ್ತು ಲಭ್ಯ ಸಹಾಯ ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ."),
      text("Apply only through the application channel named in the current state notice.", "ಪ್ರಸ್ತುತ ರಾಜ್ಯ ಅಧಿಸೂಚನೆಯಲ್ಲಿ ತಿಳಿಸಿದ ಅರ್ಜಿ ಮಾರ್ಗದ ಮೂಲಕವೇ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ."),
    ],
    url: "https://pmksy.gov.in/",
    sourceName: text("Pradhan Mantri Krishi Sinchayee Yojana official portal", "ಪ್ರಧಾನಮಂತ್ರಿ ಕೃಷಿ ಸಿಂಚಾಯಿ ಯೋಜನೆಯ ಅಧಿಕೃತ ಪೋರ್ಟಲ್"),
    sourceUrl: "https://pmksy.gov.in/",
    sourceNote: text("Programme objectives and Per Drop More Crop information", "ಕಾರ್ಯಕ್ರಮದ ಉದ್ದೇಶಗಳು ಮತ್ತು ಪ್ರತಿ ಹನಿ ಹೆಚ್ಚು ಬೆಳೆ ಮಾಹಿತಿ"),
  }),
  createScheme({
    id: "pm-kisan-maandhan",
    name: text("PM Kisan Maandhan Yojana", "ಪಿಎಂ ಕಿಸಾನ್ ಮಾನ್-ಧನ್ ಯೋಜನೆ"),
    category: "income",
    government: "central",
    about: text(
      "A voluntary, contributory pension scheme for eligible small and marginal landholding farmers.",
      "ಅರ್ಹ ಸಣ್ಣ ಮತ್ತು ಅತಿಸಣ್ಣ ಭೂಮಿಯುಳ್ಳ ರೈತರಿಗಾಗಿ ಸ್ವಯಂಪ್ರೇರಿತ ಕೊಡುಗೆ ಪಿಂಚಣಿ ಯೋಜನೆ.",
    ),
    objectives: text(
      "Provide a minimum assured pension after age 60 to subscribers who meet the scheme conditions and make the required contributions.",
      "ಯೋಜನಾ ಷರತ್ತುಗಳನ್ನು ಪೂರೈಸಿ ಅಗತ್ಯ ಕೊಡುಗೆ ನೀಡುವ ಚಂದಾದಾರರಿಗೆ 60 ವರ್ಷದ ನಂತರ ಕನಿಷ್ಠ ಖಚಿತ ಪಿಂಚಣಿ ಒದಗಿಸುವುದು.",
    ),
    benefits: text(
      "The official scheme information describes a ₹3,000 monthly pension after age 60, subject to contributions and scheme conditions. Entry-age-based contributions apply.",
      "ಕೊಡುಗೆ ಮತ್ತು ಯೋಜನಾ ಷರತ್ತುಗಳಿಗೆ ಒಳಪಟ್ಟು 60 ವರ್ಷದ ನಂತರ ತಿಂಗಳಿಗೆ ₹3,000 ಪಿಂಚಣಿ ಎಂದು ಅಧಿಕೃತ ಯೋಜನಾ ಮಾಹಿತಿ ತಿಳಿಸುತ್ತದೆ. ಪ್ರವೇಶ ವಯಸ್ಸಿನ ಆಧಾರದ ಮೇಲೆ ಕೊಡುಗೆ ಅನ್ವಯಿಸುತ್ತದೆ.",
    ),
    eligibility: text(
      "The official scheme page describes small and marginal farmers aged 18–40 with cultivable landholding up to 2 hectares recorded in State/UT land records as of 1 August 2019, subject to exclusions and verification.",
      "ಹೊರತಾಗುವಿಕೆ ಮತ್ತು ಪರಿಶೀಲನೆಗೆ ಒಳಪಟ್ಟು, 1 ಆಗಸ್ಟ್ 2019ರಂತೆ ರಾಜ್ಯ/ಕೇಂದ್ರಾಡಳಿತ ಪ್ರದೇಶದ ಭೂ ದಾಖಲೆಗಳಲ್ಲಿ 2 ಹೆಕ್ಟೇರ್‌ವರೆಗೆ ಕೃಷಿಯೋಗ್ಯ ಭೂಮಿ ದಾಖಲಾಗಿರುವ 18–40 ವಯಸ್ಸಿನ ಸಣ್ಣ ಮತ್ತು ಅತಿಸಣ್ಣ ರೈತರು ಎಂದು ಅಧಿಕೃತ ಯೋಜನಾ ಪುಟ ವಿವರಿಸುತ್ತದೆ.",
    ),
    exclusions: text(
      "Several institutional, public-office, income-tax, and government-service categories are excluded. Consult the current official exclusion list before enrolling.",
      "ಸಾಂಸ್ಥಿಕ, ಸಾರ್ವಜನಿಕ ಹುದ್ದೆ, ಆದಾಯ ತೆರಿಗೆ ಮತ್ತು ಸರ್ಕಾರಿ ಸೇವೆಯ ಹಲವು ವರ್ಗಗಳು ಹೊರತಾಗಿವೆ. ನೋಂದಣಿಗೆ ಮೊದಲು ಪ್ರಸ್ತುತ ಅಧಿಕೃತ ಹೊರತಾಗುವಿಕೆಗಳ ಪಟ್ಟಿಯನ್ನು ಪರಿಶೀಲಿಸಿ.",
    ),
    applicationSteps: [
      text("Check the official eligibility and contribution schedule before enrolling.", "ನೋಂದಣಿಗೆ ಮೊದಲು ಅಧಿಕೃತ ಅರ್ಹತೆ ಮತ್ತು ಕೊಡುಗೆ ವೇಳಾಪಟ್ಟಿ ಪರಿಶೀಲಿಸಿ."),
      text("Enroll through the official PM-KMY service or an authorized enrollment channel.", "ಅಧಿಕೃತ ಪಿಎಂ-ಕೆಎಂವೈ ಸೇವೆ ಅಥವಾ ಅಧಿಕೃತ ನೋಂದಣಿ ಮಾರ್ಗದ ಮೂಲಕ ನೋಂದಾಯಿಸಿ."),
      text("Keep the enrollment acknowledgement and follow the official contribution and pension instructions.", "ನೋಂದಣಿ ಸ್ವೀಕೃತಿ ಉಳಿಸಿ; ಅಧಿಕೃತ ಕೊಡುಗೆ ಮತ್ತು ಪಿಂಚಣಿ ಸೂಚನೆಗಳನ್ನು ಅನುಸರಿಸಿ."),
    ],
    url: "https://pmkmy.gov.in/scheme/pmkmy",
    sourceName: text("PM-Kisan Maandhan Yojana official portal", "ಪಿಎಂ ಕಿಸಾನ್ ಮಾನ್-ಧನ್ ಯೋಜನೆಯ ಅಧಿಕೃತ ಪೋರ್ಟಲ್"),
    sourceUrl: "https://pmkmy.gov.in/scheme/pmkmy",
    sourceNote: text("Scheme overview and eligibility", "ಯೋಜನೆಯ ಅವಲೋಕನ ಮತ್ತು ಅರ್ಹತೆ"),
  }),
  createScheme({
    id: "pm-aasha",
    name: text("PM-AASHA", "ಪಿಎಂ-ಆಶಾ"),
    category: "markets",
    government: "central-and-state",
    about: text(
      "A price-support framework with different components for notified crops and procurement/market interventions, implemented under current guidelines and State requests.",
      "ಪ್ರಸ್ತುತ ಮಾರ್ಗಸೂಚಿ ಮತ್ತು ರಾಜ್ಯದ ಬೇಡಿಕೆಯಡಿ ಅಧಿಸೂಚಿತ ಬೆಳೆಗಳಿಗೆ ಬೆಂಬಲ ಬೆಲೆ, ಖರೀದಿ ಅಥವಾ ಮಾರುಕಟ್ಟೆ ಮಧ್ಯಸ್ಥಿಕೆ ಘಟಕಗಳನ್ನು ಹೊಂದಿರುವ ಚೌಕಟ್ಟು.",
    ),
    objectives: text(
      "Support farmers when notified agricultural commodity prices and procurement conditions meet the applicable programme rules.",
      "ಅಧಿಸೂಚಿತ ಕೃಷಿ ಉತ್ಪನ್ನಗಳ ಬೆಲೆ ಮತ್ತು ಖರೀದಿ ಪರಿಸ್ಥಿತಿಗಳು ಅನ್ವಯಿಸುವ ಕಾರ್ಯಕ್ರಮ ನಿಯಮಗಳನ್ನು ಪೂರೈಸಿದಾಗ ರೈತರಿಗೆ ಬೆಂಬಲ ನೀಡುವುದು.",
    ),
    benefits: text(
      "Support is commodity-, component-, State-, and season-specific. The Department describes price support for notified pulses, oilseeds, and copra under PSS, with other components governed by their guidelines.",
      "ಬೆಂಬಲವು ಉತ್ಪನ್ನ, ಘಟಕ, ರಾಜ್ಯ ಮತ್ತು ಋತುವಿನ ಮೇಲೆ ಅವಲಂಬಿತ. ಪಿಎಸ್‌ಎಸ್ ಅಡಿಯಲ್ಲಿ ಅಧಿಸೂಚಿತ ಬೇಳೆಕಾಳು, ಎಣ್ಣೆಬೀಜ ಮತ್ತು ಕೊಬ್ಬರಿಗೆ ಬೆಂಬಲ ಬೆಲೆ ಇದೆ ಎಂದು ಇಲಾಖೆ ತಿಳಿಸುತ್ತದೆ; ಇತರೆ ಘಟಕಗಳು ತಮ್ಮ ಮಾರ್ಗಸೂಚಿಗೆ ಒಳಪಟ್ಟಿವೆ.",
    ),
    eligibility: text(
      "Only farmers, crops, locations, and procurement periods covered by the active component and State notification may qualify. Confirm all details with the official procurement notice.",
      "ಸಕ್ರಿಯ ಘಟಕ ಮತ್ತು ರಾಜ್ಯ ಅಧಿಸೂಚನೆಯಲ್ಲಿ ಒಳಗೊಂಡ ರೈತರು, ಬೆಳೆಗಳು, ಸ್ಥಳಗಳು ಮತ್ತು ಖರೀದಿ ಅವಧಿಗಳು ಮಾತ್ರ ಅರ್ಹವಾಗಬಹುದು. ಅಧಿಕೃತ ಖರೀದಿ ಅಧಿಸೂಚನೆಯಲ್ಲಿ ಎಲ್ಲಾ ವಿವರ ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.",
    ),
    deadline: text(
      "Procurement windows are announced by crop, season, and State. Check the current notification; no general deadline applies.",
      "ಖರೀದಿ ಅವಧಿಯನ್ನು ಬೆಳೆ, ಋತು ಮತ್ತು ರಾಜ್ಯದಂತೆ ಪ್ರಕಟಿಸಲಾಗುತ್ತದೆ. ಪ್ರಸ್ತುತ ಅಧಿಸೂಚನೆ ಪರಿಶೀಲಿಸಿ; ಸಾಮಾನ್ಯ ಗಡುವು ಅನ್ವಯಿಸುವುದಿಲ್ಲ.",
    ),
    url: "https://esamridhi.da.gov.in/",
    sourceName: text("Department of Agriculture & Farmers Welfare, Government of India", "ಕೃಷಿ ಮತ್ತು ರೈತರ ಕಲ್ಯಾಣ ಇಲಾಖೆ, ಭಾರತ ಸರ್ಕಾರ"),
    sourceUrl: "https://agriwelfare.gov.in/offerings/schemes-services/pm-aasha",
    sourceNote: text("PM-AASHA programme information", "ಪಿಎಂ-ಆಶಾ ಕಾರ್ಯಕ್ರಮದ ಮಾಹಿತಿ"),
  }),
  createScheme({
    id: "enam",
    name: text("e-NAM", "ಇ-ನಾಮ್"),
    category: "markets",
    government: "central",
    about: text(
      "A pan-India electronic trading portal that connects participating APMC mandis for agricultural commodity trading.",
      "ಭಾಗವಹಿಸುವ ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆಗಳನ್ನು ಕೃಷಿ ಉತ್ಪನ್ನಗಳ ವ್ಯಾಪಾರಕ್ಕಾಗಿ ಸಂಪರ್ಕಿಸುವ ಅಖಿಲ ಭಾರತ ಎಲೆಕ್ಟ್ರಾನಿಕ್ ವ್ಯಾಪಾರ ಪೋರ್ಟಲ್.",
    ),
    objectives: text(
      "Enable transparent online market access and trading through participating mandis.",
      "ಭಾಗವಹಿಸುವ ಮಾರುಕಟ್ಟೆಗಳ ಮೂಲಕ ಪಾರದರ್ಶಕ ಆನ್‌ಲೈನ್ ಮಾರುಕಟ್ಟೆ ಪ್ರವೇಶ ಮತ್ತು ವ್ಯಾಪಾರಕ್ಕೆ ಅವಕಾಶ ನೀಡುವುದು.",
    ),
    benefits: text(
      "Market access and trading services depend on the participating mandi, commodity, registration approval, and platform rules; prices or sales are not guaranteed.",
      "ಮಾರುಕಟ್ಟೆ ಪ್ರವೇಶ ಮತ್ತು ವ್ಯಾಪಾರ ಸೇವೆಗಳು ಭಾಗವಹಿಸುವ ಮಾರುಕಟ್ಟೆ, ಉತ್ಪನ್ನ, ನೋಂದಣಿ ಅನುಮೋದನೆ ಮತ್ತು ವೇದಿಕೆಯ ನಿಯಮಗಳ ಮೇಲೆ ಅವಲಂಬಿತ; ಬೆಲೆ ಅಥವಾ ಮಾರಾಟ ಖಚಿತವಲ್ಲ.",
    ),
    eligibility: text(
      "Farmers can register for a participating APMC through the official process. The selected mandi must participate and approve registration.",
      "ಅಧಿಕೃತ ಪ್ರಕ್ರಿಯೆಯ ಮೂಲಕ ಭಾಗವಹಿಸುವ ಎಪಿಎಂಸಿಗೆ ರೈತರು ನೋಂದಾಯಿಸಬಹುದು. ಆಯ್ದ ಮಾರುಕಟ್ಟೆ ಭಾಗವಹಿಸಬೇಕು ಮತ್ತು ನೋಂದಣಿಗೆ ಅನುಮೋದನೆ ನೀಡಬೇಕು.",
    ),
    applicationSteps: [
      text("Open the official e-NAM farmer registration service and choose Farmer registration.", "ಅಧಿಕೃತ ಇ-ನಾಮ್ ರೈತ ನೋಂದಣಿ ಸೇವೆ ತೆರೆಯಿರಿ ಮತ್ತು ರೈತ ನೋಂದಣಿ ಆಯ್ಕೆಮಾಡಿ."),
      text("Select a participating APMC and provide the information requested on the official portal.", "ಭಾಗವಹಿಸುವ ಎಪಿಎಂಸಿ ಆಯ್ಕೆಮಾಡಿ ಮತ್ತು ಅಧಿಕೃತ ಪೋರ್ಟಲ್ ಕೇಳುವ ಮಾಹಿತಿಯನ್ನು ನೀಡಿ."),
      text("Complete any APMC approval or verification steps and check your registration status.", "ಎಪಿಎಂಸಿ ಅನುಮೋದನೆ ಅಥವಾ ಪರಿಶೀಲನಾ ಹಂತಗಳನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ ನೋಂದಣಿ ಸ್ಥಿತಿ ಪರಿಶೀಲಿಸಿ."),
    ],
    deadline: text(
      "No general enrollment deadline was found. Registration and trading depend on participating APMC operations.",
      "ಸಾಮಾನ್ಯ ನೋಂದಣಿ ಗಡುವು ಕಂಡುಬಂದಿಲ್ಲ. ನೋಂದಣಿ ಮತ್ತು ವ್ಯಾಪಾರ ಭಾಗವಹಿಸುವ ಎಪಿಎಂಸಿ ಕಾರ್ಯಾಚರಣೆಗೆ ಅವಲಂಬಿತ.",
    ),
    helpline: text(
      "e-NAM toll-free number: 1800 270 0224 (listed on the official portal).",
      "ಇ-ನಾಮ್ ಟೋಲ್-ಫ್ರೀ ಸಂಖ್ಯೆ: 1800 270 0224 (ಅಧಿಕೃತ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಪಟ್ಟಿ ಮಾಡಲಾಗಿದೆ).",
    ),
    url: "https://enam.gov.in/",
    sourceName: text("National Agriculture Market (e-NAM), Government of India", "ಭಾರತ ಸರ್ಕಾರದ ರಾಷ್ಟ್ರೀಯ ಕೃಷಿ ಮಾರುಕಟ್ಟೆ (ಇ-ನಾಮ್)"),
    sourceUrl: "https://enam.gov.in/resources/registration-guideline",
    sourceNote: text("Official farmer registration guidelines and help contact", "ಅಧಿಕೃತ ರೈತ ನೋಂದಣಿ ಮಾರ್ಗಸೂಚಿ ಮತ್ತು ಸಹಾಯ ಸಂಪರ್ಕ"),
  }),
  createScheme({
    id: "pkvy",
    name: text("Paramparagat Krishi Vikas Yojana", "ಪರಂಪರಾಗತ ಕೃಷಿ ವಿಕಾಸ ಯೋಜನೆ"),
    category: "soil",
    government: "central",
    about: text(
      "A programme promoting organic and sustainable farming through group-based approaches and the official PGS-India system.",
      "ಗುಂಪು ಆಧಾರಿತ ವಿಧಾನ ಮತ್ತು ಅಧಿಕೃತ ಪಿಜಿಎಸ್-ಇಂಡಿಯಾ ವ್ಯವಸ್ಥೆಯ ಮೂಲಕ ಸಾವಯವ ಮತ್ತು ಸುಸ್ಥಿರ ಕೃಷಿಯನ್ನು ಉತ್ತೇಜಿಸುವ ಕಾರ್ಯಕ್ರಮ.",
    ),
    objectives: text(
      "Promote sustainable farming, soil fertility, natural-resource conservation, and reduced dependence on external inputs.",
      "ಸುಸ್ಥಿರ ಕೃಷಿ, ಮಣ್ಣಿನ ಫಲವತ್ತತೆ, ನೈಸರ್ಗಿಕ ಸಂಪನ್ಮೂಲ ಸಂರಕ್ಷಣೆ ಮತ್ತು ಹೊರಗಿನ ಒಳಾಂಶಗಳ ಮೇಲಿನ ಅವಲಂಬನೆ ಕಡಿಮೆ ಮಾಡುವುದನ್ನು ಉತ್ತೇಜಿಸುವುದು.",
    ),
    benefits: text(
      "Support, certification route, group requirements, and current assistance are governed by the active programme guidelines. Verify current details on the official portal.",
      "ಸಹಾಯ, ಪ್ರಮಾಣೀಕರಣ ಮಾರ್ಗ, ಗುಂಪಿನ ಅಗತ್ಯ ಮತ್ತು ಪ್ರಸ್ತುತ ನೆರವು ಸಕ್ರಿಯ ಕಾರ್ಯಕ್ರಮ ಮಾರ್ಗಸೂಚಿಗೆ ಒಳಪಟ್ಟಿವೆ. ಪ್ರಸ್ತುತ ವಿವರಗಳನ್ನು ಅಧಿಕೃತ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಪರಿಶೀಲಿಸಿ.",
    ),
    eligibility: text(
      "Participation and eligibility depend on current programme rules, local group/cluster arrangements, and certification requirements.",
      "ಭಾಗವಹಿಸುವಿಕೆ ಮತ್ತು ಅರ್ಹತೆ ಪ್ರಸ್ತುತ ಕಾರ್ಯಕ್ರಮ ನಿಯಮ, ಸ್ಥಳೀಯ ಗುಂಪು/ಕ್ಲಸ್ಟರ್ ವ್ಯವಸ್ಥೆ ಮತ್ತು ಪ್ರಮಾಣೀಕರಣ ಅಗತ್ಯಗಳ ಮೇಲೆ ಅವಲಂಬಿತ.",
    ),
    applicationSteps: [
      text("Check the official PKVY/PGS-India portal for the current Karnataka programme and open groups.", "ಪ್ರಸ್ತುತ ಕರ್ನಾಟಕ ಕಾರ್ಯಕ್ರಮ ಮತ್ತು ಸಕ್ರಿಯ ಗುಂಪುಗಳಿಗಾಗಿ ಅಧಿಕೃತ ಪಿಕೆವಿವೈ/ಪಿಜಿಎಸ್-ಇಂಡಿಯಾ ಪೋರ್ಟಲ್ ಪರಿಶೀಲಿಸಿ."),
      text("Ask the listed local group or agriculture department about participation and certification requirements.", "ಭಾಗವಹಿಸುವಿಕೆ ಮತ್ತು ಪ್ರಮಾಣೀಕರಣ ಅಗತ್ಯಗಳಿಗಾಗಿ ಪಟ್ಟಿ ಮಾಡಿದ ಸ್ಥಳೀಯ ಗುಂಪು ಅಥವಾ ಕೃಷಿ ಇಲಾಖೆಯನ್ನು ಕೇಳಿ."),
      text("Follow the current official group-registration and certification process.", "ಪ್ರಸ್ತುತ ಅಧಿಕೃತ ಗುಂಪು ನೋಂದಣಿ ಮತ್ತು ಪ್ರಮಾಣೀಕರಣ ಪ್ರಕ್ರಿಯೆ ಅನುಸರಿಸಿ."),
    ],
    url: "https://pgsindia-ncof.gov.in/",
    sourceName: text("NITI Aayog Development Monitoring and Evaluation Office", "ನೀತಿ ಆಯೋಗದ ಅಭಿವೃದ್ಧಿ ಮೇಲ್ವಿಚಾರಣೆ ಮತ್ತು ಮೌಲ್ಯಮಾಪನ ಕಚೇರಿ"),
    sourceUrl: "https://dmeo.gov.in/en/node/418",
    sourceNote: text(
      "Official scheme reference. The PGS-India PKVY page currently reports that it is under construction.",
      "ಅಧಿಕೃತ ಯೋಜನಾ ಉಲ್ಲೇಖ. ಪಿಜಿಎಸ್-ಇಂಡಿಯಾದ ಪಿಕೆವಿವೈ ಪುಟವು ಪ್ರಸ್ತುತ ನಿರ್ಮಾಣ ಹಂತದಲ್ಲಿದೆ ಎಂದು ಸೂಚಿಸುತ್ತದೆ.",
    ),
  }),
  createScheme({
    id: "aif",
    name: text("Agriculture Infrastructure Fund", "ಕೃಷಿ ಮೂಲಸೌಕರ್ಯ ನಿಧಿ"),
    category: "infrastructure",
    government: "central",
    about: text(
      "A financing facility for eligible post-harvest management infrastructure and community farming assets.",
      "ಅರ್ಹ ಕೊಯ್ಲಿನ ನಂತರದ ನಿರ್ವಹಣಾ ಮೂಲಸೌಕರ್ಯ ಮತ್ತು ಸಮುದಾಯ ಕೃಷಿ ಆಸ್ತಿಗಳಿಗೆ ಹಣಕಾಸು ಸೌಲಭ್ಯ.",
    ),
    objectives: text(
      "Improve agricultural post-harvest infrastructure and support investment through participating lenders.",
      "ಕೃಷಿಯ ಕೊಯ್ಲಿನ ನಂತರದ ಮೂಲಸೌಕರ್ಯ ಸುಧಾರಿಸಿ ಭಾಗವಹಿಸುವ ಸಾಲದಾತರ ಮೂಲಕ ಹೂಡಿಕೆಗೆ ಬೆಂಬಲ ನೀಡುವುದು.",
    ),
    benefits: text(
      "The official portal lists 3% annual interest subvention on eligible loans up to ₹2 crore per project/location, subject to scheme guidelines, lender approval, and current terms. This is financing, not a grant.",
      "ಯೋಜನಾ ಮಾರ್ಗಸೂಚಿ, ಸಾಲದಾತರ ಅನುಮೋದನೆ ಮತ್ತು ಪ್ರಸ್ತುತ ಷರತ್ತುಗಳಿಗೆ ಒಳಪಟ್ಟು ಪ್ರತಿ ಯೋಜನೆ/ಸ್ಥಳಕ್ಕೆ ₹2 ಕೋಟಿವರೆಗಿನ ಅರ್ಹ ಸಾಲದ ಮೇಲೆ ವಾರ್ಷಿಕ 3% ಬಡ್ಡಿ ರಿಯಾಯಿತಿಯನ್ನು ಅಧಿಕೃತ ಪೋರ್ಟಲ್ ಪಟ್ಟಿ ಮಾಡುತ್ತದೆ. ಇದು ಸಾಲ ಸೌಲಭ್ಯ, ಅನುದಾನವಲ್ಲ.",
    ),
    eligibility: text(
      "Farmers, agri-entrepreneurs, FPOs, cooperatives, and other listed entities may apply for eligible projects. Confirm the current beneficiary and project rules in the official guidelines.",
      "ರೈತರು, ಕೃಷಿ ಉದ್ಯಮಿಗಳು, ಎಫ್‌ಪಿಒಗಳು, ಸಹಕಾರ ಸಂಘಗಳು ಮತ್ತು ಪಟ್ಟಿ ಮಾಡಿದ ಇತರ ಸಂಸ್ಥೆಗಳು ಅರ್ಹ ಯೋಜನೆಗಳಿಗೆ ಅರ್ಜಿ ಸಲ್ಲಿಸಬಹುದು. ಪ್ರಸ್ತುತ ಫಲಾನುಭವಿ ಮತ್ತು ಯೋಜನಾ ನಿಯಮಗಳನ್ನು ಅಧಿಕೃತ ಮಾರ್ಗಸೂಚಿಯಲ್ಲಿ ಪರಿಶೀಲಿಸಿ.",
    ),
    exclusions: text(
      "Not every project, asset, or applicant qualifies. The official guidelines define eligible infrastructure and excluded cases; lender approval is also required.",
      "ಪ್ರತಿ ಯೋಜನೆ, ಆಸ್ತಿ ಅಥವಾ ಅರ್ಜಿದಾರ ಅರ್ಹರಾಗುವುದಿಲ್ಲ. ಅರ್ಹ ಮೂಲಸೌಕರ್ಯ ಮತ್ತು ಹೊರತಾದ ಪ್ರಕರಣಗಳನ್ನು ಅಧಿಕೃತ ಮಾರ್ಗಸೂಚಿಗಳು ವಿವರಿಸುತ್ತವೆ; ಸಾಲದಾತರ ಅನುಮೋದನೆಯೂ ಅಗತ್ಯ.",
    ),
    applicationSteps: [
      text("Check the official AIF guidelines and confirm that the proposed project is eligible.", "ಅಧಿಕೃತ ಎಐಎಫ್ ಮಾರ್ಗಸೂಚಿ ಪರಿಶೀಲಿಸಿ; ಪ್ರಸ್ತಾಪಿತ ಯೋಜನೆ ಅರ್ಹವೇ ಎಂದು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ."),
      text("Prepare the project proposal using the official portal's current checklist and templates.", "ಅಧಿಕೃತ ಪೋರ್ಟಲ್‌ನ ಪ್ರಸ್ತುತ ಪರಿಶೀಲನಾ ಪಟ್ಟಿ ಮತ್ತು ಮಾದರಿಗಳಂತೆ ಯೋಜನಾ ಪ್ರಸ್ತಾವನೆ ಸಿದ್ಧಪಡಿಸಿ."),
      text("Submit through the official portal and participating lending institution; track both scheme and loan approval.", "ಅಧಿಕೃತ ಪೋರ್ಟಲ್ ಮತ್ತು ಭಾಗವಹಿಸುವ ಸಾಲದಾತರ ಮೂಲಕ ಸಲ್ಲಿಸಿ; ಯೋಜನೆ ಮತ್ತು ಸಾಲ ಅನುಮೋದನೆ ಎರಡನ್ನೂ ಪರಿಶೀಲಿಸಿ."),
    ],
    url: "https://agriinfra.dac.gov.in/",
    sourceName: text("Agriculture Infrastructure Fund official portal", "ಕೃಷಿ ಮೂಲಸೌಕರ್ಯ ನಿಧಿಯ ಅಧಿಕೃತ ಪೋರ್ಟಲ್"),
    sourceUrl: "https://agriinfra.dac.gov.in/",
    sourceNote: text("Scheme features, beneficiary registration, and guidelines", "ಯೋಜನಾ ವೈಶಿಷ್ಟ್ಯಗಳು, ಫಲಾನುಭವಿ ನೋಂದಣಿ ಮತ್ತು ಮಾರ್ಗಸೂಚಿಗಳು"),
  }),
  createScheme({
    id: "fruits",
    name: text("FRUITS Karnataka", "ಕರ್ನಾಟಕ FRUITS"),
    category: "services",
    government: "state",
    about: text(
      "Karnataka's Farmer Registration and Unified Beneficiary Information System, developed to maintain farmer and beneficiary information across departments.",
      "ಇಲಾಖೆಗಳ ನಡುವೆ ರೈತ ಮತ್ತು ಫಲಾನುಭವಿ ಮಾಹಿತಿಯನ್ನು ನಿರ್ವಹಿಸಲು ಅಭಿವೃದ್ಧಿಪಡಿಸಿದ ಕರ್ನಾಟಕದ ರೈತ ನೋಂದಣಿ ಮತ್ತು ಏಕೀಕೃತ ಫಲಾನುಭವಿ ಮಾಹಿತಿ ವ್ಯವಸ್ಥೆ.",
    ),
    objectives: text(
      "Provide a shared farmer-registration information system that can support delivery of eligible departmental services and schemes.",
      "ಅರ್ಹ ಇಲಾಖಾ ಸೇವೆಗಳು ಮತ್ತು ಯೋಜನೆಗಳ ವಿತರಣೆಗೆ ನೆರವಾಗುವ ಹಂಚಿಕೆಯ ರೈತ ನೋಂದಣಿ ಮಾಹಿತಿ ವ್ಯವಸ್ಥೆ ಒದಗಿಸುವುದು.",
    ),
    benefits: text(
      "Registration supports access to linked state services; it is not itself a cash benefit or an eligibility approval.",
      "ನೋಂದಣಿ ಸಂಪರ್ಕಿತ ರಾಜ್ಯ ಸೇವೆಗಳ ಪ್ರವೇಶಕ್ಕೆ ನೆರವಾಗುತ್ತದೆ; ಇದು ಸ್ವತಃ ನಗದು ಪ್ರಯೋಜನ ಅಥವಾ ಅರ್ಹತಾ ಅನುಮೋದನೆಯಲ್ಲ.",
    ),
    eligibility: text(
      "The portal's registration and service rules apply. Check with the official Karnataka portal or the relevant department for your case.",
      "ಪೋರ್ಟಲ್‌ನ ನೋಂದಣಿ ಮತ್ತು ಸೇವಾ ನಿಯಮಗಳು ಅನ್ವಯಿಸುತ್ತವೆ. ನಿಮ್ಮ ಪ್ರಕರಣಕ್ಕೆ ಅಧಿಕೃತ ಕರ್ನಾಟಕ ಪೋರ್ಟಲ್ ಅಥವಾ ಸಂಬಂಧಿತ ಇಲಾಖೆಯನ್ನು ಸಂಪರ್ಕಿಸಿ.",
    ),
    documents: documentsCheck,
    url: "https://fruits.karnataka.gov.in/",
    sourceName: text("FRUITS, Government of Karnataka", "ಕರ್ನಾಟಕ ಸರ್ಕಾರದ FRUITS"),
    sourceUrl: "https://fruits.karnataka.gov.in/",
    sourceNote: text("About FRUITS and farmer-registration system", "FRUITS ಪರಿಚಯ ಮತ್ತು ರೈತ ನೋಂದಣಿ ವ್ಯವಸ್ಥೆ"),
  }),
  createScheme({
    id: "samrakshane",
    name: text("Samrakshane Karnataka", "ಸಂರಕ್ಷಣೆ (Samrakshane) ಕರ್ನಾಟಕ"),
    category: "insurance",
    government: "state",
    about: text(
      "Karnataka's crop-insurance application portal for selecting an insurance season and year and accessing current enrollment services.",
      "ವಿಮಾ ಋತು ಮತ್ತು ವರ್ಷ ಆಯ್ಕೆಮಾಡಿ ಪ್ರಸ್ತುತ ನೋಂದಣಿ ಸೇವೆಗಳನ್ನು ಬಳಸಲು ಕರ್ನಾಟಕದ ಬೆಳೆ ವಿಮೆ ಅರ್ಜಿ ಪೋರ್ಟಲ್.",
    ),
    objectives: text(
      "Provide a state portal for crop-insurance enrollment and related services under applicable notified schemes.",
      "ಅನ್ವಯಿಸುವ ಅಧಿಸೂಚಿತ ಯೋಜನೆಗಳಡಿ ಬೆಳೆ ವಿಮೆ ನೋಂದಣಿ ಮತ್ತು ಸಂಬಂಧಿತ ಸೇವೆಗಳಿಗೆ ರಾಜ್ಯ ಪೋರ್ಟಲ್ ಒದಗಿಸುವುದು.",
    ),
    benefits: text(
      "Coverage and claim benefits depend on the selected insurance scheme, notified crop/area, season, and policy terms.",
      "ರಕ್ಷಣೆ ಮತ್ತು ಪರಿಹಾರ ಪ್ರಯೋಜನಗಳು ಆಯ್ದ ವಿಮಾ ಯೋಜನೆ, ಅಧಿಸೂಚಿತ ಬೆಳೆ/ಪ್ರದೇಶ, ಋತು ಮತ್ತು ಪಾಲಿಸಿ ಷರತ್ತುಗಳ ಮೇಲೆ ಅವಲಂಬಿತ.",
    ),
    eligibility: text(
      "Check the active season and year, notified crops and area, and the applicable insurance rules on the portal.",
      "ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಸಕ್ರಿಯ ಋತು ಮತ್ತು ವರ್ಷ, ಅಧಿಸೂಚಿತ ಬೆಳೆಗಳು ಮತ್ತು ಪ್ರದೇಶ ಹಾಗೂ ಅನ್ವಯಿಸುವ ವಿಮಾ ನಿಯಮಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.",
    ),
    deadline: text(
      "The official portal showed Rabi 2026 enrollment as open when verified on 3 December 2026; no closing date was displayed. Recheck the portal before relying on this status.",
      "3 ಡಿಸೆಂಬರ್ 2026ರಂದು ಪರಿಶೀಲಿಸಿದಾಗ ಅಧಿಕೃತ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ರಬಿ 2026 ನೋಂದಣಿ ತೆರೆದಿತ್ತು; ಮುಕ್ತಾಯ ದಿನಾಂಕ ತೋರಿಸಲಿಲ್ಲ. ಈ ಸ್ಥಿತಿಯನ್ನು ಅವಲಂಬಿಸುವ ಮೊದಲು ಪೋರ್ಟಲ್ ಮತ್ತೆ ಪರಿಶೀಲಿಸಿ.",
    ),
    url: "https://samrakshane.karnataka.gov.in/",
    sourceName: text("Samrakshane, Government of Karnataka / NIC Bengaluru", "ಕರ್ನಾಟಕ ಸರ್ಕಾರ / ಎನ್‌ಐಸಿ ಬೆಂಗಳೂರಿನ ಸಮೃದ್ಧಿ"),
    sourceUrl: "https://samrakshane.karnataka.gov.in/",
    sourceNote: text("Season selector and live enrollment notice", "ಋತು ಆಯ್ಕೆ ಮತ್ತು ಪ್ರಸ್ತುತ ನೋಂದಣಿ ಸೂಚನೆ"),
  }),
  createScheme({
    id: "mechanization",
    name: text("Agricultural Mechanization Schemes", "ಕೃಷಿ ಯಾಂತ್ರೀಕರಣ ಯೋಜನೆಗಳು"),
    category: "mechanization",
    government: "central-and-state",
    about: text(
      "The Government of India's farm-mechanization portal provides information and access to machinery-related services and subsidy application systems.",
      "ಭಾರತ ಸರ್ಕಾರದ ಕೃಷಿ ಯಾಂತ್ರೀಕರಣ ಪೋರ್ಟಲ್ ಯಂತ್ರೋಪಕರಣ ಸಂಬಂಧಿತ ಸೇವೆಗಳು ಮತ್ತು ಸಬ್ಸಿಡಿ ಅರ್ಜಿ ವ್ಯವಸ್ಥೆಗಳ ಮಾಹಿತಿ ಹಾಗೂ ಪ್ರವೇಶ ಒದಗಿಸುತ್ತದೆ.",
    ),
    objectives: text(
      "Support access to appropriate farm machinery and improve farm input and power availability through applicable programmes.",
      "ಅನ್ವಯಿಸುವ ಕಾರ್ಯಕ್ರಮಗಳ ಮೂಲಕ ಸೂಕ್ತ ಕೃಷಿ ಯಂತ್ರೋಪಕರಣಗಳ ಪ್ರವೇಶ ಮತ್ತು ಕೃಷಿ ಒಳಾಂಶ ಹಾಗೂ ಶಕ್ತಿಯ ಲಭ್ಯತೆ ಹೆಚ್ಚಿಸುವುದು.",
    ),
    benefits: text(
      "Subsidy availability, amount, eligible machinery, and application period vary by active scheme and State. Verify the current notice; approval is not guaranteed.",
      "ಸಬ್ಸಿಡಿ ಲಭ್ಯತೆ, ಮೊತ್ತ, ಅರ್ಹ ಯಂತ್ರೋಪಕರಣ ಮತ್ತು ಅರ್ಜಿ ಅವಧಿ ಸಕ್ರಿಯ ಯೋಜನೆ ಹಾಗೂ ರಾಜ್ಯದಂತೆ ಬದಲಾಗುತ್ತದೆ. ಪ್ರಸ್ತುತ ಸೂಚನೆ ಪರಿಶೀಲಿಸಿ; ಅನುಮೋದನೆ ಖಚಿತವಲ್ಲ.",
    ),
    eligibility: text(
      "The current scheme, State rules, applicant type, and selected machinery determine eligibility. Check with the State agriculture department before purchase.",
      "ಪ್ರಸ್ತುತ ಯೋಜನೆ, ರಾಜ್ಯ ನಿಯಮಗಳು, ಅರ್ಜಿದಾರರ ವರ್ಗ ಮತ್ತು ಆಯ್ದ ಯಂತ್ರೋಪಕರಣ ಅರ್ಹತೆಯನ್ನು ನಿರ್ಧರಿಸುತ್ತವೆ. ಖರೀದಿಗೂ ಮೊದಲು ರಾಜ್ಯ ಕೃಷಿ ಇಲಾಖೆಯಲ್ಲಿ ಪರಿಶೀಲಿಸಿ.",
    ),
    applicationSteps: [
      text("Open the official mechanization portal and select the active farmer/subsidy service.", "ಅಧಿಕೃತ ಯಾಂತ್ರೀಕರಣ ಪೋರ್ಟಲ್ ತೆರೆಯಿರಿ ಮತ್ತು ಸಕ್ರಿಯ ರೈತ/ಸಬ್ಸಿಡಿ ಸೇವೆ ಆಯ್ಕೆಮಾಡಿ."),
      text("Check eligible machinery, State availability, application dates, and purchase conditions.", "ಅರ್ಹ ಯಂತ್ರೋಪಕರಣ, ರಾಜ್ಯ ಲಭ್ಯತೆ, ಅರ್ಜಿ ದಿನಾಂಕ ಮತ್ತು ಖರೀದಿ ಷರತ್ತುಗಳನ್ನು ಪರಿಶೀಲಿಸಿ."),
      text("Apply through the official system and wait for approval before making any purchase that depends on subsidy.", "ಅಧಿಕೃತ ವ್ಯವಸ್ಥೆಯಲ್ಲಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ; ಸಬ್ಸಿಡಿಗೆ ಅವಲಂಬಿತ ಖರೀದಿಗೆ ಮೊದಲು ಅನುಮೋದನೆಗಾಗಿ ಕಾಯಿರಿ."),
    ],
    url: "https://agrimachinery.nic.in/",
    sourceName: text("Mechanization & Training Division, Department of Agriculture & Farmers Welfare", "ಕೃಷಿ ಮತ್ತು ರೈತರ ಕಲ್ಯಾಣ ಇಲಾಖೆಯ ಯಾಂತ್ರೀಕರಣ ಮತ್ತು ತರಬೇತಿ ವಿಭಾಗ"),
    sourceUrl: "https://agrimachinery.nic.in/",
    sourceNote: text("DBT agriculture mechanization portal and FAQ", "ಕೃಷಿ ಯಾಂತ್ರೀಕರಣ ಡಿಬಿಟಿ ಪೋರ್ಟಲ್ ಮತ್ತು ಸಾಮಾನ್ಯ ಪ್ರಶ್ನೆಗಳು"),
  }),
];

export const SCHEME_GOVERNMENTS = {
  central: text("Central Government", "ಕೇಂದ್ರ ಸರ್ಕಾರ"),
  state: text("Karnataka Government", "ಕರ್ನಾಟಕ ಸರ್ಕಾರ"),
  "central-and-state": text("Central and State", "ಕೇಂದ್ರ ಮತ್ತು ರಾಜ್ಯ"),
};
