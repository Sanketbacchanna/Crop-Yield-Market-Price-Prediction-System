import { KARNATAKA_WEATHER_LOCATIONS } from "./karnatakaWeatherLocations";

const phrases = {
  en: {},
  kn: {
    "AgriPredict | Smart Agriculture Platform":
      "AgriPredict | ಸ್ಮಾರ್ಟ್ ಕೃಷಿ ವೇದಿಕೆ",
    "SMART AGRICULTURE": "ಸ್ಮಾರ್ಟ್ ಕೃಷಿ",
    "SMART AGRICULTURE PORTAL": "ಸ್ಮಾರ್ಟ್ ಕೃಷಿ ಪೋರ್ಟಲ್",
    "Welcome to AgriPredict": "AgriPredict ಗೆ ಸ್ವಾಗತ",
    "Explore smart farming tools, crop insights, and market information.":
      "ಸ್ಮಾರ್ಟ್ ಕೃಷಿ ಸಾಧನಗಳು, ಬೆಳೆ ಮಾಹಿತಿ ಮತ್ತು ಮಾರುಕಟ್ಟೆ ವಿವರಗಳನ್ನು ಅನ್ವೇಷಿಸಿ.",
    "Grow smarter. Harvest better.": "ಬುದ್ಧಿವಂತಿಕೆಯಿಂದ ಬೆಳೆಸಿ. ಉತ್ತಮ ಫಸಲು ಪಡೆಯಿರಿ.",
    "Harvest better.": "ಉತ್ತಮ ಫಸಲು ಪಡೆಯಿರಿ.",
    "Farm overview": "ಕೃಷಿ ಅವಲೋಕನ",
    "Saved predictions": "ಉಳಿಸಿದ ಮುನ್ಸೂಚನೆಗಳು",
    "Explore smart farming": "ಸ್ಮಾರ್ಟ್ ಕೃಷಿಯನ್ನು ಅನ್ವೇಷಿಸಿ",
    "YOUR NEXT STEP": "ನಿಮ್ಮ ಮುಂದಿನ ಹೆಜ್ಜೆ",
    "Choose a tool to support your next farm decision.":
      "ನಿಮ್ಮ ಮುಂದಿನ ಕೃಷಿ ನಿರ್ಧಾರಕ್ಕೆ ಸಹಾಯ ಮಾಡುವ ಸಾಧನವನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
    "Explore crops suited to your district and growing season.":
      "ನಿಮ್ಮ ಜಿಲ್ಲೆ ಮತ್ತು ಬೆಳೆಯುವ ಋತುವಿಗೆ ಸೂಕ್ತವಾದ ಬೆಳೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.",
    "Estimate production using historical district records.":
      "ಜಿಲ್ಲೆಯ ಹಿಂದಿನ ದಾಖಲೆಗಳನ್ನು ಬಳಸಿ ಉತ್ಪಾದನೆಯನ್ನು ಅಂದಾಜಿಸಿ.",
    "Compare mandi prices and review market trends.":
      "ಮಂಡಿ ಬೆಲೆಗಳನ್ನು ಹೋಲಿಸಿ ಮಾರುಕಟ್ಟೆ ಪ್ರವೃತ್ತಿಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.",
    "Weather information is unavailable right now.":
      "ಈಗ ಹವಾಮಾನ ಮಾಹಿತಿ ಲಭ್ಯವಿಲ್ಲ.",
    "AgriPredict · Smart Agriculture Prediction Platform":
      "AgriPredict · ಸ್ಮಾರ್ಟ್ ಕೃಷಿ ಮುನ್ಸೂಚನೆ ವೇದಿಕೆ",
    "Switch to dark mode": "ಕತ್ತಲೆ ಮೋಡ್‌ಗೆ ಬದಲಾಯಿಸಿ",
    "Switch to light mode": "ಬೆಳಕು ಮೋಡ್‌ಗೆ ಬದಲಾಯಿಸಿ",
    Explore: "ಅನ್ವೇಷಿಸಿ",
    "Crop Yield & Market Price Prediction Portal":
      "ಬೆಳೆ ಇಳುವರಿ ಮತ್ತು ಮಾರುಕಟ್ಟೆ ಬೆಲೆ ಮುನ್ಸೂಚನೆ ಪೋರ್ಟಲ್",
    "← Back to dashboard": "← ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಹಿಂತಿರುಗಿ",
    "CREATE YOUR ACCOUNT": "ನಿಮ್ಮ ಖಾತೆಯನ್ನು ರಚಿಸಿ",
    "ACCOUNT RECOVERY": "ಖಾತೆ ಮರುಪಡೆಯುವಿಕೆ",
    "WELCOME TO AGRIPREDICT": "AGRIPREDICT ಗೆ ಸ್ವಾಗತ",
    "Start growing smarter": "ಬುದ್ಧಿವಂತಿಕೆಯಿಂದ ಕೃಷಿ ಆರಂಭಿಸಿ",
    "Forgot your password?": "ಪಾಸ್‌ವರ್ಡ್ ಮರೆತಿರಾ?",
    "Choose a new password": "ಹೊಸ ಪಾಸ್‌ವರ್ಡ್ ಆಯ್ಕೆಮಾಡಿ",
    "Welcome back": "ಮರಳಿ ಸ್ವಾಗತ",
    "Create your farmer account to save predictions and farm records.":
      "ಮುನ್ಸೂಚನೆಗಳು ಮತ್ತು ಕೃಷಿ ದಾಖಲೆಗಳನ್ನು ಉಳಿಸಲು ರೈತರ ಖಾತೆ ರಚಿಸಿ.",
    "Enter your account email and we’ll send a secure reset link.":
      "ನಿಮ್ಮ ಖಾತೆಯ ಇಮೇಲ್ ನಮೂದಿಸಿ; ಸುರಕ್ಷಿತ ಮರುಹೊಂದಿಕೆ ಲಿಂಕ್ ಕಳುಹಿಸುತ್ತೇವೆ.",
    "Your secure reset link is ready. Set a new password below.":
      "ನಿಮ್ಮ ಸುರಕ್ಷಿತ ಮರುಹೊಂದಿಕೆ ಲಿಂಕ್ ಸಿದ್ಧವಾಗಿದೆ. ಕೆಳಗೆ ಹೊಸ ಪಾಸ್‌ವರ್ಡ್ ಹೊಂದಿಸಿ.",
    "Sign in to pick up where you left off.":
      "ನೀವು ನಿಲ್ಲಿಸಿದ ಸ್ಥಳದಿಂದ ಮುಂದುವರಿಯಲು ಸೈನ್ ಇನ್ ಮಾಡಿ.",
    "Your full name": "ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರು",
    "Email address": "ಇಮೇಲ್ ವಿಳಾಸ",
    "New password": "ಹೊಸ ಪಾಸ್‌ವರ್ಡ್",
    Password: "ಪಾಸ್‌ವರ್ಡ್",
    "At least 6 characters": "ಕನಿಷ್ಠ 6 ಅಕ್ಷರಗಳು",
    "Enter your password": "ನಿಮ್ಮ ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ",
    "Hide password": "ಪಾಸ್‌ವರ್ಡ್ ಮರೆಮಾಡಿ",
    "Show password": "ಪಾಸ್‌ವರ್ಡ್ ತೋರಿಸಿ",
    Hide: "ಮರೆಮಾಡಿ",
    Show: "ತೋರಿಸಿ",
    "Your phone number": "ನಿಮ್ಮ ದೂರವಾಣಿ ಸಂಖ್ಯೆ",
    Region: "ಪ್ರದೇಶ",
    "District or region": "ಜಿಲ್ಲೆ ಅಥವಾ ಪ್ರದೇಶ",
    "Please wait...": "ದಯವಿಟ್ಟು ನಿರೀಕ್ಷಿಸಿ...",
    "Create farmer account": "ರೈತರ ಖಾತೆ ರಚಿಸಿ",
    "Send reset link": "ಮರುಹೊಂದಿಕೆ ಲಿಂಕ್ ಕಳುಹಿಸಿ",
    "Reset password": "ಪಾಸ್‌ವರ್ಡ್ ಮರುಹೊಂದಿಸಿ",
    "Better decisions": "ಉತ್ತಮ ನಿರ್ಧಾರಗಳು",
    "start at the farm.": "ಕೃಷಿಯಿಂದ ಆರಂಭವಾಗುತ್ತವೆ.",
    "Keep your farm records close and turn trusted agricultural insights into your next growing season.":
      "ಕೃಷಿ ದಾಖಲೆಗಳನ್ನು ಹತ್ತಿರದಲ್ಲಿಟ್ಟುಕೊಂಡು ವಿಶ್ವಾಸಾರ್ಹ ಮಾಹಿತಿಯಿಂದ ಮುಂದಿನ ಋತುವನ್ನು ಯೋಜಿಸಿ.",
    "Yield insights · Market forecasts · Your farm history":
      "ಇಳುವರಿ ಮಾಹಿತಿ · ಮಾರುಕಟ್ಟೆ ಮುನ್ಸೂಚನೆಗಳು · ನಿಮ್ಮ ಕೃಷಿ ಇತಿಹಾಸ",
    Dashboard: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
    Overview: "ಅವಲೋಕನ",
    "Smart Farming": "ಸ್ಮಾರ್ಟ್ ಕೃಷಿ",
    "Farmer Services": "ರೈತರ ಸೇವೆಗಳು",
    Management: "ನಿರ್ವಹಣೆ",
    "Crop Recommendation": "ಬೆಳೆ ಶಿಫಾರಸು",
    "Crop Yield Prediction": "ಬೆಳೆ ಇಳುವರಿ ಮುನ್ಸೂಚನೆ",
    "Weather Information": "ಹವಾಮಾನ ಮಾಹಿತಿ",
    "Nearby Mandis": "ಹತ್ತಿರದ ಕೃಷಿ ಮಾರುಕಟ್ಟೆಗಳು",
    "Farming Calendar": "ಕೃಷಿ ಕ್ಯಾಲೆಂಡರ್",
    "Government Schemes": "ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು",
    "Government schemes and farmer support": "ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು ಮತ್ತು ರೈತರಿಗೆ ಬೆಂಬಲ",
    "Explore verified government resources. Suggestions use saved farm details and do not confirm eligibility.":
      "ಪರಿಶೀಲಿಸಿದ ಸರ್ಕಾರಿ ಸಂಪನ್ಮೂಲಗಳನ್ನು ಅನ್ವೇಷಿಸಿ. ಸಲಹೆಗಳು ಉಳಿಸಿದ ಕೃಷಿ ವಿವರಗಳನ್ನು ಬಳಸುತ್ತವೆ; ಅರ್ಹತೆಯನ್ನು ಖಚಿತಪಡಿಸುವುದಿಲ್ಲ.",
    "Recommendations use saved farm profiles only. Taluk is not currently stored in farm profiles.":
      "ಶಿಫಾರಸುಗಳು ಉಳಿಸಿದ ಕೃಷಿ ಪ್ರೊಫೈಲ್‌ಗಳನ್ನು ಮಾತ್ರ ಬಳಸುತ್ತವೆ. ಪ್ರಸ್ತುತ ಕೃಷಿ ಪ್ರೊಫೈಲ್‌ಗಳಲ್ಲಿ ತಾಲೂಕು ಮಾಹಿತಿ ಇಲ್ಲ.",
    "Search schemes": "ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಿ",
    "Search scheme name, category, crop or service": "ಯೋಜನೆ ಹೆಸರು, ವರ್ಗ, ಬೆಳೆ ಅಥವಾ ಸೇವೆ ಹುಡುಕಿ",
    Government: "ಸರ್ಕಾರ",
    "All governments": "ಎಲ್ಲಾ ಸರ್ಕಾರಗಳು",
    "Central Government": "ಕೇಂದ್ರ ಸರ್ಕಾರ",
    "Karnataka Government": "ಕರ್ನಾಟಕ ಸರ್ಕಾರ",
    "Central and State": "ಕೇಂದ್ರ ಮತ್ತು ರಾಜ್ಯ",
    "Scheme category": "ಯೋಜನೆಯ ವರ್ಗ",
    "All categories": "ಎಲ್ಲಾ ವರ್ಗಗಳು",
    "Recommended for your farm": "ನಿಮ್ಮ ಕೃಷಿಗೆ ಶಿಫಾರಸುಗಳು",
    "Potential matches based on your saved farm details. Always check official guidelines.":
      "ಉಳಿಸಿದ ಕೃಷಿ ವಿವರಗಳ ಆಧಾರದ ಮೇಲೆ ಸಂಭಾವ್ಯ ಹೊಂದಾಣಿಕೆಗಳು. ಅಧಿಕೃತ ಮಾರ್ಗಸೂಚಿಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.",
    "Recommendations are informational only. They are not an eligibility check.":
      "ಶಿಫಾರಸುಗಳು ಮಾಹಿತಿಗಾಗಿ ಮಾತ್ರ. ಇವು ಅರ್ಹತಾ ಪರಿಶೀಲನೆಯಲ್ಲ.",
    "No recommendations yet. Add crop, district, area, soil, irrigation or season details in Farm Profiles to see potential matches.":
      "ಇನ್ನೂ ಶಿಫಾರಸುಗಳಿಲ್ಲ. ಸಂಭಾವ್ಯ ಹೊಂದಾಣಿಕೆಗಳನ್ನು ನೋಡಲು ಕೃಷಿ ಪ್ರೊಫೈಲ್‌ಗಳಲ್ಲಿ ಬೆಳೆ, ಜಿಲ್ಲೆ, ವಿಸ್ತೀರ್ಣ, ಮಣ್ಣು, ನೀರಾವರಿ ಅಥವಾ ಋತುವಿನ ವಿವರ ಸೇರಿಸಿ.",
    "All schemes and services": "ಎಲ್ಲಾ ಯೋಜನೆಗಳು ಮತ್ತು ಸೇವೆಗಳು",
    "No schemes match your filters.": "ನಿಮ್ಮ ಫಿಲ್ಟರ್‌ಗಳಿಗೆ ಹೊಂದುವ ಯೋಜನೆಗಳಿಲ್ಲ.",
    "Potentially relevant": "ಸಂಭಾವ್ಯವಾಗಿ ಸಂಬಂಧಿತ",
    "Eligibility verification required": "ಅರ್ಹತೆ ಪರಿಶೀಲನೆ ಅಗತ್ಯ",
    "View details": "ವಿವರಗಳನ್ನು ನೋಡಿ",
    "Open official website": "ಅಧಿಕೃತ ವೆಬ್‌ಸೈಟ್ ತೆರೆಯಿರಿ",
    "You are leaving AgriPredict to open an official government website in a new tab. Continue?":
      "ನೀವು AgriPredict‌ನಿಂದ ಅಧಿಕೃತ ಸರ್ಕಾರಿ ವೆಬ್‌ಸೈಟ್‌ಗೆ ಹೊಸ ಟ್ಯಾಬ್‌ನಲ್ಲಿ ತೆರಳುತ್ತಿದ್ದೀರಿ. ಮುಂದುವರಿಯಬೇಕೇ?",
    "Official source": "ಅಧಿಕೃತ ಮೂಲ",
    "Last verified": "ಕೊನೆಯದಾಗಿ ಪರಿಶೀಲಿಸಿದ ದಿನಾಂಕ",
    "About the scheme": "ಯೋಜನೆಯ ಬಗ್ಗೆ",
    Objectives: "ಉದ್ದೇಶಗಳು",
    "Financial benefits": "ಹಣಕಾಸಿನ ಪ್ರಯೋಜನಗಳು",
    "Eligibility criteria": "ಅರ್ಹತಾ ಮಾನದಂಡಗಳು",
    "Exclusion criteria": "ಹೊರತಾಗುವ ಮಾನದಂಡಗಳು",
    "Required documents": "ಅಗತ್ಯ ದಾಖಲೆಗಳು",
    "Application procedure": "ಅರ್ಜಿ ಪ್ರಕ್ರಿಯೆ",
    "Application deadline": "ಅರ್ಜಿ ಗಡುವು",
    "Official helpline": "ಅಧಿಕೃತ ಸಹಾಯವಾಣಿ",
    "Relevance to your saved farm": "ನಿಮ್ಮ ಉಳಿಸಿದ ಕೃಷಿಗೆ ಸಂಬಂಧಿತತೆ",
    "No rule-based match was found from the saved farm details. This does not mean you are ineligible.":
      "ಉಳಿಸಿದ ಕೃಷಿ ವಿವರಗಳಿಂದ ನಿಯಮ ಆಧಾರಿತ ಹೊಂದಾಣಿಕೆ ಕಂಡುಬಂದಿಲ್ಲ. ಇದರಿಂದ ನೀವು ಅನರ್ಹರೆಂದು ಅರ್ಥವಲ್ಲ.",
    "Close details": "ವಿವರಗಳನ್ನು ಮುಚ್ಚಿ",
    "Search results": "ಹುಡುಕಾಟ ಫಲಿತಾಂಶಗಳು",
    "Filter by government": "ಸರ್ಕಾರದ ಆಧಾರದ ಮೇಲೆ ವಿಂಗಡಿಸಿ",
    "Filter by category": "ವರ್ಗದ ಆಧಾರದ ಮೇಲೆ ವಿಂಗಡಿಸಿ",
    "Official website": "ಅಧಿಕೃತ ವೆಬ್‌ಸೈಟ್",
    "Verified source reference": "ಪರಿಶೀಲಿಸಿದ ಮೂಲ ಉಲ್ಲೇಖ",
    "Read official details before applying.": "ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ಮೊದಲು ಅಧಿಕೃತ ವಿವರಗಳನ್ನು ಓದಿ.",
    "A farm crop is saved; check whether PM-KISAN requirements may apply.":
      "ಕೃಷಿ ಬೆಳೆಯ ವಿವರ ಉಳಿಸಲಾಗಿದೆ; ಪಿಎಂ-ಕಿಸಾನ್ ನಿಯಮಗಳು ಅನ್ವಯಿಸಬಹುದೇ ಪರಿಶೀಲಿಸಿ.",
    "A saved crop may require seasonal working capital; check Kisan Credit Card conditions.":
      "ಉಳಿಸಿದ ಬೆಳೆಗೆ ಋತುಮಾನದ ಕಾರ್ಯನಿಧಿ ಸಾಲ ಬೇಕಾಗಿರಬಹುದು; ಕಿಸಾನ್ ಕ್ರೆಡಿಟ್ ಕಾರ್ಡ್ ಷರತ್ತು ಪರಿಶೀಲಿಸಿ.",
    "A crop and season are saved; check whether a participating e-NAM mandi handles this produce.":
      "ಬೆಳೆ ಮತ್ತು ಋತುವಿನ ವಿವರ ಉಳಿಸಲಾಗಿದೆ; ಭಾಗವಹಿಸುವ ಇ-ನಾಮ್ ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಈ ಉತ್ಪನ್ನದ ವ್ಯಾಪಾರವಿದೆಯೇ ಪರಿಶೀಲಿಸಿ.",
    "This saved crop may appear under a price-support component; check current PM-AASHA notifications.":
      "ಉಳಿಸಿದ ಬೆಳೆ ಬೆಂಬಲ ಬೆಲೆ ಘಟಕಕ್ಕೆ ಒಳಪಡಬಹುದೇ ಪರಿಶೀಲಿಸಿ; ಪ್ರಸ್ತುತ ಪಿಎಂ-ಆಶಾ ಅಧಿಸೂಚನೆಗಳನ್ನು ನೋಡಿ.",
    "Rain-fed irrigation is recorded; explore available irrigation assistance.":
      "ಮಳೆಯಾಶ್ರಿತ ನೀರಾವರಿ ಎಂದು ದಾಖಲಿಸಲಾಗಿದೆ; ಲಭ್ಯವಿರುವ ನೀರಾವರಿ ಸಹಾಯ ಪರಿಶೀಲಿಸಿ.",
    "Rain-fed crop details are recorded; check the current crop-insurance notification.":
      "ಮಳೆಯಾಶ್ರಿತ ಬೆಳೆಯ ವಿವರ ದಾಖಲಾಗಿದೆ; ಪ್ರಸ್ತುತ ಬೆಳೆ ವಿಮೆ ಅಧಿಸೂಚನೆ ಪರಿಶೀಲಿಸಿ.",
    "A crop and season are saved; check the official crop-insurance notification for your area.":
      "ಬೆಳೆ ಮತ್ತು ಋತುವಿನ ವಿವರ ಉಳಿಸಲಾಗಿದೆ; ನಿಮ್ಮ ಪ್ರದೇಶದ ಅಧಿಕೃತ ಬೆಳೆ ವಿಮೆ ಅಧಿಸೂಚನೆ ಪರಿಶೀಲಿಸಿ.",
    "A soil concern is noted; confirm it through official soil testing.":
      "ಮಣ್ಣಿನ ಸಮಸ್ಯೆ ದಾಖಲಿಸಲಾಗಿದೆ; ಅಧಿಕೃತ ಮಣ್ಣು ಪರೀಕ್ಷೆಯ ಮೂಲಕ ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.",
    "Soil type is saved; soil testing may help guide nutrient management.":
      "ಮಣ್ಣಿನ ಪ್ರಕಾರ ಉಳಿಸಲಾಗಿದೆ; ಪೋಷಕಾಂಶ ನಿರ್ವಹಣೆಗೆ ಮಣ್ಣು ಪರೀಕ್ಷೆ ನೆರವಾಗಬಹುದು.",
    "The saved area is within the scheme's stated land-size range; age and other conditions still need verification.":
      "ಉಳಿಸಿದ ವಿಸ್ತೀರ್ಣವು ಯೋಜನೆಯಲ್ಲಿ ಸೂಚಿಸಿದ ಭೂಮಿ ಮಿತಿ ವ್ಯಾಪ್ತಿಯಲ್ಲಿದೆ; ವಯಸ್ಸು ಮತ್ತು ಇತರ ಷರತ್ತುಗಳನ್ನು ಇನ್ನೂ ಪರಿಶೀಲಿಸಬೇಕು.",
    "Organic or natural farming interest is recorded; check current group and programme availability.":
      "ಸಾವಯವ ಅಥವಾ ನೈಸರ್ಗಿಕ ಕೃಷಿಯ ಆಸಕ್ತಿ ದಾಖಲಾಗಿದೆ; ಪ್ರಸ್ತುತ ಗುಂಪು ಮತ್ತು ಕಾರ್ಯಕ್ರಮ ಲಭ್ಯತೆ ಪರಿಶೀಲಿಸಿ.",
    "A Karnataka farm location is saved; this state service may provide relevant information.":
      "ಕರ್ನಾಟಕದ ಕೃಷಿ ಸ್ಥಳ ಉಳಿಸಲಾಗಿದೆ; ಈ ರಾಜ್ಯ ಸೇವೆಯಲ್ಲಿ ಸಂಬಂಧಿತ ಮಾಹಿತಿ ಇರಬಹುದು.",
    "Crop details are saved; check Karnataka's current crop-insurance season and notification.":
      "ಬೆಳೆಯ ವಿವರ ಉಳಿಸಲಾಗಿದೆ; ಕರ್ನಾಟಕದ ಪ್ರಸ್ತುತ ಬೆಳೆ ವಿಮೆ ಋತು ಮತ್ತು ಅಧಿಸೂಚನೆ ಪರಿಶೀಲಿಸಿ.",
    "Prediction History": "ಮುನ್ಸೂಚನೆ ಇತಿಹಾಸ",
    "Advanced Crop Recommendation": "ಸುಧಾರಿತ ಬೆಳೆ ಶಿಫಾರಸು",
    "INTELLIGENT AGRICULTURE": "ಬುದ್ಧಿವಂತ ಕೃಷಿ",
    "Historical Data Support": "ಐತಿಹಾಸಿಕ ದತ್ತಾಂಶದ ಬೆಂಬಲ",
    "Why this crop?": "ಈ ಬೆಳೆಯನ್ನು ಏಕೆ ಶಿಫಾರಸು ಮಾಡಲಾಗಿದೆ?",
    "Recommended Crop Count": "ಶಿಫಾರಸು ಮಾಡಿದ ಬೆಳೆಗಳ ಸಂಖ್ಯೆ",
    "Land Area": "ಜಮೀನಿನ ವಿಸ್ತೀರ್ಣ",
    "Prediction Basis": "ಮುನ್ಸೂಚನೆಯ ಆಧಾರ",
    "Recent Historical Median": "ಇತ್ತೀಚಿನ ಐತಿಹಾಸಿಕ ಮಧ್ಯಕ",
    "Limited Recent Historical Median": "ಸೀಮಿತ ಇತ್ತೀಚಿನ ಐತಿಹಾಸಿಕ ಮಧ್ಯಕ",
    "Recommendation Limitations": "ಶಿಫಾರಸಿನ ಮಿತಿಗಳು",
    "Prediction limitations": "ಮುನ್ಸೂಚನೆಗಳ ಮಿತಿಗಳು",
    "Rankings represent historical data support, not proven crop suitability.": "ಈ ದರ್ಜೆಗಳು ಬೆಳೆ ಸೂಕ್ತತೆಯನ್ನು ಖಚಿತಪಡಿಸುವುದಿಲ್ಲ; ಹಿಂದಿನ ದತ್ತಾಂಶದ ಲಭ್ಯತೆಯನ್ನು ಮಾತ್ರ ತೋರಿಸುತ್ತವೆ.",
    "Market prices require unit verification.": "ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳಿಗೆ ಘಟಕ ಪರಿಶೀಲನೆ ಅಗತ್ಯವಿದೆ.",
    "Explore crops supported by your district's agricultural history and selected season.":
      "ನಿಮ್ಮ ಜಿಲ್ಲೆಯ ಕೃಷಿ ಇತಿಹಾಸ ಮತ್ತು ಆಯ್ದ ಋತುವಿಗೆ ಸೂಕ್ತವಾದ ಬೆಳೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.",
    District: "ಜಿಲ್ಲೆ",
    "Select district": "ಜಿಲ್ಲೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ",
    "Agricultural Season": "ಕೃಷಿ ಋತು",
    "Crop Year": "ಬೆಳೆ ವರ್ಷ",
    "Generate Recommendations": "ಶಿಫಾರಸುಗಳನ್ನು ರಚಿಸಿ",
    "Loading options...": "ಆಯ್ಕೆಗಳು ಲೋಡ್ ಆಗುತ್ತಿವೆ...",
    "Analysing crops...": "ಬೆಳೆಗಳನ್ನು ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ...",
    "Select a district and season.": "ಜಿಲ್ಲೆ ಮತ್ತು ಋತುವನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
    "Enter a valid farm area.": "ಮಾನ್ಯವಾದ ಕೃಷಿ ಪ್ರದೇಶವನ್ನು ನಮೂದಿಸಿ.",
    "Enter a valid crop year.": "ಮಾನ್ಯವಾದ ಬೆಳೆ ವರ್ಷವನ್ನು ನಮೂದಿಸಿ.",
    "Recommendation Results": "ಶಿಫಾರಸು ಫಲಿತಾಂಶಗಳು",
    "No recommendations available.": "ಯಾವುದೇ ಶಿಫಾರಸುಗಳು ಲಭ್ಯವಿಲ್ಲ.",
    "Change language": "ಭಾಷೆ ಬದಲಾಯಿಸಿ",
    "Choose language": "ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ",
    "Primary navigation": "ಮುಖ್ಯ ನ್ಯಾವಿಗೇಶನ್",
    "Smart Agriculture Platform": "ಸ್ಮಾರ್ಟ್ ಕೃಷಿ ವೇದಿಕೆ",
    "Your profile": "ನಿಮ್ಮ ಪ್ರೊಫೈಲ್",
    "Offline mode": "ಆಫ್‌ಲೈನ್ ಮೋಡ್",
    Online: "ಆನ್‌ಲೈನ್",
    "Profile settings": "ಪ್ರೊಫೈಲ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳು",
    Logout: "ಲಾಗ್‌ಔಟ್",
    "Sign in": "ಸೈನ್ ಇನ್",
    "Create account": "ಖಾತೆ ರಚಿಸಿ",
    Light: "ಬೆಳಕು",
    Dark: "ಕತ್ತಲೆ",
    Profile: "ಪ್ರೊಫೈಲ್",
    "Account center": "ಖಾತೆ ಕೇಂದ್ರ",
    "Farm profiles": "ಕೃಷಿ ಪ್ರೊಫೈಲ್‌ಗಳು",
    "Crop records": "ಬೆಳೆ ದಾಖಲೆಗಳು",
    "Account status": "ಖಾತೆಯ ಸ್ಥಿತಿ",
    "Email verified": "ಇಮೇಲ್ ಪರಿಶೀಲಿಸಲಾಗಿದೆ",
    "Email pending": "ಇಮೇಲ್ ಪರಿಶೀಲನೆ ಬಾಕಿಯಿದೆ",
    "Filter yield history by district, crop, and season.":
      "ಜಿಲ್ಲೆ, ಬೆಳೆ ಮತ್ತು ಋತುವಿನ ಆಧಾರದ ಮೇಲೆ ಇಳುವರಿ ಇತಿಹಾಸವನ್ನು ವಿಂಗಡಿಸಿ.",
    "Historical mandi prices": "ಹಿಂದಿನ ಮಂಡಿ ಬೆಲೆಗಳು",
    "Latest market prices": "ಇತ್ತೀಚಿನ ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು",
    "Market Price": "ಮಾರುಕಟ್ಟೆ ಬೆಲೆ",
    "Crop Yield": "ಬೆಳೆ ಇಳುವರಿ",
    Acres: "ಎಕರೆ",
    "Current location": "ಪ್ರಸ್ತುತ ಸ್ಥಳ",
    "Loading profile...": "ಪ್ರೊಫೈಲ್ ಲೋಡ್ ಆಗುತ್ತಿದೆ...",
    "Loading dashboard...": "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ಲೋಡ್ ಆಗುತ್ತಿದೆ...",
    "No data available": "ಯಾವುದೇ ಮಾಹಿತಿ ಲಭ್ಯವಿಲ್ಲ",
    "No records found": "ಯಾವುದೇ ದಾಖಲೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ",
    "Save changes": "ಬದಲಾವಣೆಗಳನ್ನು ಉಳಿಸಿ",
    "Add farm": "ಕೃಷಿ ಸೇರಿಸಿ",
    "Add crop record": "ಬೆಳೆ ದಾಖಲೆ ಸೇರಿಸಿ",
    "Delete record": "ದಾಖಲೆ ಅಳಿಸಿ",
    "Search markets": "ಮಾರುಕಟ್ಟೆಗಳನ್ನು ಹುಡುಕಿ",
    "Your current location": "ನಿಮ್ಮ ಪ್ರಸ್ತುತ ಸ್ಥಳ",
    "Unable to load options.": "ಆಯ್ಕೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
    "Unable to generate recommendations.": "ಶಿಫಾರಸುಗಳನ್ನು ರಚಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
    "Failed to generate recommendations.": "ಶಿಫಾರಸುಗಳನ್ನು ರಚಿಸುವಲ್ಲಿ ವಿಫಲವಾಗಿದೆ.",
    "← Back to sign in": "← ಸೈನ್ ಇನ್‌ಗೆ ಹಿಂತಿರುಗಿ",
    "Account control": "ಖಾತೆ ನಿರ್ವಹಣೆ",
    "Account details": "ಖಾತೆ ವಿವರಗಳು",
    "Account summary": "ಖಾತೆಯ ಸಾರಾಂಶ",
    "Account access": "ಖಾತೆ ಪ್ರವೇಶ",
    "ACCOUNT CONTROL": "ಖಾತೆ ನಿರ್ವಹಣೆ",
    "ACCOUNT STATUS": "ಖಾತೆಯ ಸ್ಥಿತಿ",
    "Actions": "ಕ್ರಿಯೆಗಳು",
    "Activity": "ಚಟುವಟಿಕೆ",
    "Add your issued IMD API key as": "ನಿಮ್ಮ IMD API ಕೀಲಿಯನ್ನು ಇಲ್ಲಿ ಸೇರಿಸಿ:",
    "Actual historical price": "ನಿಜವಾದ ಹಿಂದಿನ ಬೆಲೆ",
    "Actual historical prices are displayed for evaluation purposes only.": "ಮಾದರಿಯ ಮೌಲ್ಯಮಾಪನಕ್ಕಾಗಿ ಮಾತ್ರ ಹಿಂದಿನ ನಿಜವಾದ ಬೆಲೆಗಳನ್ನು ತೋರಿಸಲಾಗಿದೆ.",
    "Additional model information": "ಮಾದರಿಯ ಹೆಚ್ಚುವರಿ ಮಾಹಿತಿ",
    "Advanced Crop Yield Prediction": "ಸುಧಾರಿತ ಬೆಳೆ ಇಳುವರಿ ಮುನ್ಸೂಚನೆ",
    "Advanced Yield Prediction History": "ಸುಧಾರಿತ ಇಳುವರಿ ಮುನ್ಸೂಚನೆ ಇತಿಹಾಸ",
    "AGRICULTURAL MARKET INTELLIGENCE": "ಕೃಷಿ ಮಾರುಕಟ್ಟೆ ಮಾಹಿತಿ",
    "Agricultural Year": "ಕೃಷಿ ವರ್ಷ",
    "All Commodities": "ಎಲ್ಲಾ ಕೃಷಿ ಉತ್ಪನ್ನಗಳು",
    "All Districts": "ಎಲ್ಲಾ ಜಿಲ್ಲೆಗಳು",
    "All Markets": "ಎಲ್ಲಾ ಮಾರುಕಟ್ಟೆಗಳು",
    "All seasons": "ಎಲ್ಲಾ ಋತುಗಳು",
    "All Varieties": "ಎಲ್ಲಾ ತಳಿಗಳು",
    "Allow location access to find the nearest markets.": "ಹತ್ತಿರದ ಮಾರುಕಟ್ಟೆಗಳನ್ನು ಹುಡುಕಲು ಸ್ಥಳದ ಅನುಮತಿ ನೀಡಿ.",
    "Analyse historical 7-day, 15-day and 30-day forecasts using automatically selected models.": "ಆಯ್ಕೆಯಾದ ಮಾದರಿಗಳಿಂದ ಹಿಂದಿನ 7, 15 ಮತ್ತು 30 ದಿನಗಳ ಮುನ್ಸೂಚನೆಗಳನ್ನು ವಿಶ್ಲೇಷಿಸಿ.",
    "Analyse historical market prices...": "ಹಿಂದಿನ ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳನ್ನು ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ...",
    "Analyse historical price movements for the selected market, commodity, variety and grade.": "ಆಯ್ದ ಮಾರುಕಟ್ಟೆ, ಉತ್ಪನ್ನ, ತಳಿ ಮತ್ತು ಗುಣಮಟ್ಟದ ಹಿಂದಿನ ಬೆಲೆ ಬದಲಾವಣೆಗಳನ್ನು ವಿಶ್ಲೇಷಿಸಿ.",
    "Analysing forecast reliability...": "ಮುನ್ಸೂಚನೆಯ ವಿಶ್ವಾಸಾರ್ಹತೆಯನ್ನು ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...",
    "Apply Filters": "ಫಿಲ್ಟರ್ ಅನ್ವಯಿಸಿ",
    "Area": "ವಿಸ್ತೀರ್ಣ",
    "Area (acres)": "ವಿಸ್ತೀರ್ಣ (ಎಕರೆ)",
    "Area in Hectares": "ವಿಸ್ತೀರ್ಣ (ಹೆಕ್ಟೇರ್)",
    "Area-weighted yield history from the available Karnataka crop records.": "ಲಭ್ಯವಿರುವ ಕರ್ನಾಟಕದ ಬೆಳೆ ದಾಖಲೆಗಳ ಆಧಾರದ ಮೇಲೆ ವಿಸ್ತೀರ್ಣ-ತೂಕದ ಇಳುವರಿ ಇತಿಹಾಸ.",
    "Arrival Date": "ಆಗಮನದ ದಿನಾಂಕ",
    "Assessment date:": "ಮೌಲ್ಯಮಾಪನದ ದಿನಾಂಕ:",
    "Assumed Selling Price (₹/Quintal)": "ಅಂದಾಜು ಮಾರಾಟ ಬೆಲೆ (₹/ಕ್ವಿಂಟಾಲ್)",
    "Available forecasts": "ಲಭ್ಯವಿರುವ ಮುನ್ಸೂಚನೆಗಳು",
    "Available Markets": "ಲಭ್ಯವಿರುವ ಮಾರುಕಟ್ಟೆಗಳು",
    "Available period:": "ಲಭ್ಯವಿರುವ ಅವಧಿ:",
    "Available series period:": "ಲಭ್ಯವಿರುವ ಸರಣಿಯ ಅವಧಿ:",
    "Average absolute percentage difference between predicted and actual prices. Lower values indicate lower historical prediction error.": "ಅಂದಾಜು ಮತ್ತು ನಿಜವಾದ ಬೆಲೆಗಳ ನಡುವಿನ ಸರಾಸರಿ ಶೇಕಡಾವಾರು ವ್ಯತ್ಯಾಸ. ಕಡಿಮೆ ಮೌಲ್ಯವು ಹಿಂದಿನ ಅಂದಾಜಿನಲ್ಲಿ ಕಡಿಮೆ ದೋಷವನ್ನು ಸೂಚಿಸುತ್ತದೆ.",
    "Average Max": "ಗರಿಷ್ಠ ಸರಾಸರಿ",
    "Average Min": "ಕನಿಷ್ಠ ಸರಾಸರಿ",
    "Average Modal": "ಮಾದರಿ ಬೆಲೆಯ ಸರಾಸರಿ",
    "Average Price": "ಸರಾಸರಿ ಬೆಲೆ",
    "Based on this prediction": "ಈ ಮುನ್ಸೂಚನೆಯ ಆಧಾರದ ಮೇಲೆ",
    "BEST NEARBY MARKET": "ಹತ್ತಿರದ ಉತ್ತಮ ಮಾರುಕಟ್ಟೆ",
    "Break-even Price / Quintal": "ಲಾಭ-ನಷ್ಟ ಸಮ ಬೆಲೆ / ಕ್ವಿಂಟಾಲ್",
    "Calendar year": "ಕ್ಯಾಲೆಂಡರ್ ವರ್ಷ",
    "Chart Interval": "ಚಾರ್ಟ್ ಅವಧಿ",
    "Checking model availability...": "ಮಾದರಿ ಲಭ್ಯವಿದೆಯೇ ಎಂದು ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...",
    "Choose a district, commodity, market, variety and grade to check forecast availability.": "ಮುನ್ಸೂಚನೆ ಲಭ್ಯವಿದೆಯೇ ಎಂದು ತಿಳಿಯಲು ಜಿಲ್ಲೆ, ಉತ್ಪನ್ನ, ಮಾರುಕಟ್ಟೆ, ತಳಿ ಮತ್ತು ಗುಣಮಟ್ಟ ಆಯ್ಕೆಮಾಡಿ.",
    "Choose a farm record and your yield prediction will appear here.": "ಕೃಷಿ ದಾಖಲೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ; ಇಳುವರಿ ಮುನ್ಸೂಚನೆ ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ.",
    "Choose your district, season, and area to compare model-predicted yields with local history. Profit estimates are shown only when crop yield and mandi-price units are compatible.": "ಮಾದರಿ ಅಂದಾಜಿಸಿದ ಇಳುವರಿಯನ್ನು ಸ್ಥಳೀಯ ಹಿಂದಿನ ದಾಖಲೆಗಳೊಂದಿಗೆ ಹೋಲಿಸಲು ಜಿಲ್ಲೆ, ಋತು ಮತ್ತು ವಿಸ್ತೀರ್ಣ ಆಯ್ಕೆಮಾಡಿ. ಇಳುವರಿ ಮತ್ತು ಮಂಡಿ ಬೆಲೆಗಳ ಅಳತೆ ಒಂದೇ ಆಗಿದ್ದಾಗ ಮಾತ್ರ ಲಾಭದ ಅಂದಾಜು ತೋರಿಸಲಾಗುತ್ತದೆ.",
    "Choose your farm location": "ನಿಮ್ಮ ಕೃಷಿ ಸ್ಥಳವನ್ನು ಆಯ್ಕೆಮಾಡಿ",
    "Close": "ಮುಚ್ಚಿ",
    "Commodity": "ಕೃಷಿ ಉತ್ಪನ್ನ",
    "Commodity Records": "ಕೃಷಿ ಉತ್ಪನ್ನದ ದಾಖಲೆಗಳು",
    "Common forecast origin": "ಸಾಮಾನ್ಯ ಮುನ್ಸೂಚನೆ ಆರಂಭದ ದಿನಾಂಕ",
    "Compare nearby APMC prices before deciding where to sell.": "ಎಲ್ಲಿ ಮಾರಾಟ ಮಾಡಬೇಕೆಂದು ನಿರ್ಧರಿಸುವ ಮೊದಲು ಹತ್ತಿರದ APMC ಬೆಲೆಗಳನ್ನು ಹೋಲಿಸಿ.",
    "Connect farm details, crop recommendations, production estimates and financial planning.": "ಕೃಷಿ ವಿವರಗಳು, ಬೆಳೆ ಶಿಫಾರಸುಗಳು, ಉತ್ಪಾದನೆಯ ಅಂದಾಜು ಮತ್ತು ಹಣಕಾಸು ಯೋಜನೆಯನ್ನು ಒಟ್ಟಿಗೆ ನೋಡಿ.",
    "Coverage unavailable:": "ದತ್ತಾಂಶ ಲಭ್ಯವಿಲ್ಲ:",
    "Crop calendar ·": "ಬೆಳೆ ಕ್ಯಾಲೆಂಡರ್ ·",
    "Crop history": "ಬೆಳೆ ಇತಿಹಾಸ",
    "Crop or commodity": "ಬೆಳೆ ಅಥವಾ ಕೃಷಿ ಉತ್ಪನ್ನ",
    "Crop price trend": "ಬೆಳೆ ಬೆಲೆಯ ಪ್ರವೃತ್ತಿ",
    "Crop recommendations": "ಬೆಳೆ ಶಿಫಾರಸುಗಳು",
    "Crop type": "ಬೆಳೆಯ ವಿಧ",
    "Current area:": "ಪ್ರಸ್ತುತ ವಿಸ್ತೀರ್ಣ:",
    "Current conditions for your detected farm area.": "ನಿಮ್ಮ ಪತ್ತೆಯಾದ ಕೃಷಿ ಪ್ರದೇಶದ ಪ್ರಸ್ತುತ ಹವಾಮಾನ.",
    "Current Mandi Price": "ಪ್ರಸ್ತುತ ಮಂಡಿ ಬೆಲೆ",
    "Current Page": "ಪ್ರಸ್ತುತ ಪುಟ",
    "Current/forecast source:": "ಪ್ರಸ್ತುತ ಹವಾಮಾನ / ಮುನ್ಸೂಚನೆಯ ಮೂಲ:",
    "Daily": "ದೈನಂದಿನ",
    "Data Age": "ದತ್ತಾಂಶದ ವಯಸ್ಸು",
    "Data Freshness": "ದತ್ತಾಂಶದ ಇತ್ತೀಚಿನ ಸ್ಥಿತಿ",
    "Data Quality": "ದತ್ತಾಂಶದ ಗುಣಮಟ್ಟ",
    "Data Source:": "ದತ್ತಾಂಶದ ಮೂಲ:",
    "Data Support": "ದತ್ತಾಂಶದ ಬೆಂಬಲ",
    "Data Verification & Readiness": "ದತ್ತಾಂಶ ಪರಿಶೀಲನೆ ಮತ್ತು ಸಿದ್ಧತೆ",
    "Data verification notice": "ದತ್ತಾಂಶ ಪರಿಶೀಲನೆ ಸೂಚನೆ",
    "Data Verification Notice": "ದತ್ತಾಂಶ ಪರಿಶೀಲನೆ ಸೂಚನೆ",
    "Dataset period:": "ದತ್ತಾಂಶದ ಅವಧಿ:",
    "Date": "ದಿನಾಂಕ",
    "Days": "ದಿನಗಳು",
    "Delete": "ಅಳಿಸಿ",
    "Demonstration error": "ಪ್ರದರ್ಶನದ ದೋಷ",
    "Direction Accuracy": "ಬೆಲೆ ದಿಕ್ಕಿನ ನಿಖರತೆ",
    "Direction accuracy": "ಬೆಲೆ ದಿಕ್ಕಿನ ನಿಖರತೆ",
    "Distance (km)": "ದೂರ (ಕಿ.ಮೀ.)",
    "Distance (straight-line)": "ನೇರ ದೂರ",
    "Distances are straight-line distances, not road travel distances. Your device location may differ from your farm. Crop availability at these markets has not been confirmed.": "ಇವು ನೇರ ದೂರಗಳು; ರಸ್ತೆ ಪ್ರಯಾಣದ ದೂರವಲ್ಲ. ನಿಮ್ಮ ಸಾಧನದ ಸ್ಥಳವು ಕೃಷಿ ಸ್ಥಳಕ್ಕಿಂತ ಭಿನ್ನವಾಗಿರಬಹುದು. ಈ ಮಾರುಕಟ್ಟೆಗಳಲ್ಲಿ ಬೆಳೆ ಲಭ್ಯವಿದೆಯೇ ಎಂದು ದೃಢಪಡಿಸಿಲ್ಲ.",
    "District nowcast is available from IMD.": "IMDಯಿಂದ ಜಿಲ್ಲೆಯ ತಕ್ಷಣದ ಹವಾಮಾನ ಮುನ್ಸೂಚನೆ ಲಭ್ಯವಿದೆ.",
    "District-level weather and IMD alerts for Karnataka": "ಕರ್ನಾಟಕದ ಜಿಲ್ಲಾವಾರು ಹವಾಮಾನ ಮತ್ತು IMD ಎಚ್ಚರಿಕೆಗಳು",
    "Districts on This Page": "ಈ ಪುಟದಲ್ಲಿನ ಜಿಲ್ಲೆಗಳು",
    "Do not use these forecasts for current selling or profitability decisions.": "ಇಂದಿನ ಮಾರಾಟ ಅಥವಾ ಲಾಭದ ನಿರ್ಧಾರಗಳಿಗೆ ಈ ಮುನ್ಸೂಚನೆಗಳನ್ನು ಬಳಸಬೇಡಿ.",
    "Download calendar for Excel": "ಕ್ಯಾಲೆಂಡರ್ ಅನ್ನು Excelಗೆ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ",
    "Download Excel-compatible CSV": "Excelನಲ್ಲಿ ತೆರೆಯಬಹುದಾದ CSV ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ",
    "Download Farming Plan": "ಕೃಷಿ ಯೋಜನೆಯನ್ನು ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ",
    "Download tasks for Excel": "ಕೆಲಸಗಳ ಪಟ್ಟಿಯನ್ನು Excelಗೆ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ",
    "Dry-spell / drought risk": "ಮಳೆ ಇಲ್ಲದ ಅವಧಿ / ಬರದ ಅಪಾಯ",
    "Due date": "ಕೊನೆಯ ದಿನಾಂಕ",
    "Edit": "ತಿದ್ದುಪಡಿ",
    "Eligible Crops": "ಬೆಳೆಯಲು ಸಾಧ್ಯವಿರುವ ಬೆಳೆಗಳು",
    "eligible crops found in": "ಬೆಳೆಯಲು ಸಾಧ್ಯವಿರುವ ಬೆಳೆಗಳು ಕಂಡುಬಂದ ಸ್ಥಳ:",
    "Email": "ಇಮೇಲ್",
    "Email password reset link": "ಪಾಸ್‌ವರ್ಡ್ ಬದಲಾಯಿಸುವ ಲಿಂಕ್ ಅನ್ನು ಇಮೇಲ್ ಮಾಡಿ",
    "Email status": "ಇಮೇಲ್ ಸ್ಥಿತಿ",
    "End Date": "ಅಂತಿಮ ದಿನಾಂಕ",
    "Enter a selling price and all expenses. Enter 0 for any expense that does not apply.": "ಮಾರಾಟದ ಬೆಲೆ ಮತ್ತು ಎಲ್ಲಾ ಖರ್ಚುಗಳನ್ನು ನಮೂದಿಸಿ. ಅನ್ವಯಿಸದ ಖರ್ಚಿಗೆ 0 ನಮೂದಿಸಿ.",
    "Enter amount or 0": "ಮೊತ್ತ ಅಥವಾ 0 ನಮೂದಿಸಿ",
    "Enter area": "ವಿಸ್ತೀರ್ಣ ನಮೂದಿಸಿ",
    "Enter expected selling price": "ಅಂದಾಜು ಮಾರಾಟ ಬೆಲೆ ನಮೂದಿಸಿ",
    "Enter farm details manually": "ಕೃಷಿ ವಿವರಗಳನ್ನು ಕೈಯಾರೆ ನಮೂದಿಸಿ",
    "Enter land area": "ಜಮೀನಿನ ವಿಸ್ತೀರ್ಣ ನಮೂದಿಸಿ",
    "Enter recent crop prices to estimate the future market price using the prediction model.": "ಮುನ್ಸೂಚನೆ ಮಾದರಿಯಿಂದ ಮುಂದಿನ ಮಾರುಕಟ್ಟೆ ಬೆಲೆಯನ್ನು ಅಂದಾಜಿಸಲು ಇತ್ತೀಚಿನ ಬೆಳೆ ಬೆಲೆಗಳನ್ನು ನಮೂದಿಸಿ.",
    "Enter the recent market prices and generate a forecast to see the predicted price here.": "ಇತ್ತೀಚಿನ ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳನ್ನು ನಮೂದಿಸಿ ಮತ್ತು ಮುನ್ಸೂಚನೆ ರಚಿಸಿ; ಅಂದಾಜು ಬೆಲೆ ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ.",
    "Estimate crop production using historical agricultural data across Karnataka.": "ಕರ್ನಾಟಕದ ಹಿಂದಿನ ಕೃಷಿ ದತ್ತಾಂಶ ಬಳಸಿ ಬೆಳೆ ಉತ್ಪಾದನೆಯನ್ನು ಅಂದಾಜಿಸಿ.",
    "Estimated Crop Production": "ಅಂದಾಜು ಬೆಳೆ ಉತ್ಪಾದನೆ",
    "Estimated expenses": "ಅಂದಾಜು ಖರ್ಚು",
    "Estimated Market Price": "ಅಂದಾಜು ಮಾರುಕಟ್ಟೆ ಬೆಲೆ",
    "Estimated Profit / Loss": "ಅಂದಾಜು ಲಾಭ / ನಷ್ಟ",
    "Estimated Revenue": "ಅಂದಾಜು ಆದಾಯ",
    "Estimated yield:": "ಅಂದಾಜು ಇಳುವರಿ:",
    "Expected Change": "ಅಂದಾಜು ಬದಲಾವಣೆ",
    "Expected Change %": "ಅಂದಾಜು ಬದಲಾವಣೆ %",
    "Expected profit: ₹": "ಅಂದಾಜು ಲಾಭ: ₹",
    "Expected revenue": "ಅಂದಾಜು ಆದಾಯ",
    "EXPLAINABLE RECOMMENDATION": "ಕಾರಣ ಸಹಿತ ಬೆಳೆ ಶಿಫಾರಸು",
    "Explore historical mandi prices across Karnataka districts, markets and commodities.": "ಕರ್ನಾಟಕದ ಜಿಲ್ಲೆಗಳು, ಮಾರುಕಟ್ಟೆಗಳು ಮತ್ತು ಕೃಷಿ ಉತ್ಪನ್ನಗಳ ಹಿಂದಿನ ಮಂಡಿ ಬೆಲೆಗಳನ್ನು ನೋಡಿ.",
    "Explore historical mandi prices using district, commodity, market and date filters.": "ಜಿಲ್ಲೆ, ಉತ್ಪನ್ನ, ಮಾರುಕಟ್ಟೆ ಮತ್ತು ದಿನಾಂಕ ಆಯ್ಕೆಮಾಡಿ ಹಿಂದಿನ ಮಂಡಿ ಬೆಲೆಗಳನ್ನು ನೋಡಿ.",
    "Explore Karnataka mandi observations, historical price trends and machine learning forecast demonstrations.": "ಕರ್ನಾಟಕದ ಮಂಡಿ ದಾಖಲೆಗಳು, ಹಿಂದಿನ ಬೆಲೆಗಳ ಪ್ರವೃತ್ತಿ ಮತ್ತು ಯಂತ್ರ ಕಲಿಕೆಯ ಮುನ್ಸೂಚನೆಗಳನ್ನು ನೋಡಿ.",
    "Export Current Page CSV": "ಪ್ರಸ್ತುತ ಪುಟವನ್ನು CSV ಆಗಿ ರಫ್ತು ಮಾಡಿ",
    "Extreme Price Flag": "ಅಸಾಮಾನ್ಯ ಬೆಲೆ ಗುರುತು",
    "Farm": "ಕೃಷಿ",
    "Farm Area": "ಕೃಷಿ ವಿಸ್ತೀರ್ಣ",
    "Farm area (acres)": "ಕೃಷಿ ವಿಸ್ತೀರ್ಣ (ಎಕರೆ)",
    "Farm business insights": "ಕೃಷಿ ವ್ಯವಹಾರದ ಮಾಹಿತಿ",
    "FARM CONDITIONS": "ಕೃಷಿ ಪರಿಸ್ಥಿತಿಗಳು",
    "Farm Details": "ಕೃಷಿ ವಿವರಗಳು",
    "Farm Information": "ಕೃಷಿ ಮಾಹಿತಿ",
    "Farm name": "ಕೃಷಿಯ ಹೆಸರು",
    "Farm profiles are private to your account. Location is currently supported for Karnataka.": "ಕೃಷಿ ಪ್ರೊಫೈಲ್‌ಗಳು ನಿಮ್ಮ ಖಾತೆಯಲ್ಲಿ ಮಾತ್ರ ಕಾಣಿಸುತ್ತವೆ. ಈಗ ಕರ್ನಾಟಕದ ಸ್ಥಳಗಳಿಗೆ ಮಾತ್ರ ಬೆಂಬಲವಿದೆ.",
    "Farm profiles & crop history": "ಕೃಷಿ ಪ್ರೊಫೈಲ್‌ಗಳು ಮತ್ತು ಬೆಳೆ ಇತಿಹಾಸ",
    "Farm Soil Data Included": "ಕೃಷಿಯ ಮಣ್ಣಿನ ಮಾಹಿತಿ ಸೇರಿಸಲಾಗಿದೆ",
    "Farmer": "ರೈತ",
    "FARMER RECORDS": "ರೈತರ ದಾಖಲೆಗಳು",
    "Farm-specific soil and weather suitability have not been evaluated.": "ನಿಮ್ಮ ಕೃಷಿಯ ಮಣ್ಣು ಮತ್ತು ಹವಾಮಾನಕ್ಕೆ ಬೆಳೆ ಸೂಕ್ತವೇ ಎಂಬುದನ್ನು ಪರಿಶೀಲಿಸಿಲ್ಲ.",
    "Feels like": "ಅನುಭವಕ್ಕೆ",
    "Filter yield history by district, crop, and season. Market-price history is statewide and can be filtered by crop.": "ಇಳುವರಿ ಇತಿಹಾಸವನ್ನು ಜಿಲ್ಲೆ, ಬೆಳೆ ಮತ್ತು ಋತುವಿನಂತೆ ವಿಂಗಡಿಸಿ. ರಾಜ್ಯದ ಮಾರುಕಟ್ಟೆ ಬೆಲೆ ಇತಿಹಾಸವನ್ನು ಬೆಳೆಯಂತೆ ವಿಂಗಡಿಸಬಹುದು.",
    "Financial estimates use farmer-entered prices and expenses.": "ಹಣಕಾಸಿನ ಅಂದಾಜುಗಳು ರೈತರು ನಮೂದಿಸಿದ ಬೆಲೆ ಮತ್ತು ಖರ್ಚುಗಳನ್ನು ಬಳಸುತ್ತವೆ.",
    "Find up to five nearby agricultural markets using your current device location.": "ನಿಮ್ಮ ಸಾಧನದ ಪ್ರಸ್ತುತ ಸ್ಥಳದಿಂದ ಹತ್ತಿರದ ಐದು ಕೃಷಿ ಮಾರುಕಟ್ಟೆಗಳವರೆಗೆ ಹುಡುಕಿ.",
    "Finding nearby markets…": "ಹತ್ತಿರದ ಮಾರುಕಟ್ಟೆಗಳನ್ನು ಹುಡುಕಲಾಗುತ್ತಿದೆ…",
    "First": "ಮೊದಲ ಪುಟ",
    "First Period Average": "ಮೊದಲ ಅವಧಿಯ ಸರಾಸರಿ",
    "Flagged extreme prices require additional review.": "ಅಸಾಮಾನ್ಯವೆಂದು ಗುರುತಿಸಿದ ಬೆಲೆಗಳನ್ನು ಮತ್ತೊಮ್ಮೆ ಪರಿಶೀಲಿಸಬೇಕು.",
    "Forecast Readiness Limitations": "ಮುನ್ಸೂಚನೆ ಸಿದ್ಧತೆಯ ಮಿತಿಗಳು",
    "Forecast Reliability & Data Freshness": "ಮುನ್ಸೂಚನೆಯ ವಿಶ್ವಾಸಾರ್ಹತೆ ಮತ್ತು ದತ್ತಾಂಶದ ಇತ್ತೀಚಿನ ಸ್ಥಿತಿ",
    "Forecast Verification Notice": "ಮುನ್ಸೂಚನೆ ಪರಿಶೀಲನೆ ಸೂಚನೆ",
    "Forecasts and rainfall signals for": "ಮುನ್ಸೂಚನೆ ಮತ್ತು ಮಳೆಯ ಸೂಚನೆಗಳು:",
    "Forecast status": "ಮುನ್ಸೂಚನೆಯ ಸ್ಥಿತಿ",
    "Forecast type": "ಮುನ್ಸೂಚನೆಯ ವಿಧ",
    "Forgot password?": "ಪಾಸ್‌ವರ್ಡ್ ಮರೆತಿರಾ?",
    "From Date": "ಆರಂಭದ ದಿನಾಂಕ",
    "Full name": "ಪೂರ್ಣ ಹೆಸರು",
    "Generate a crop yield prediction or change your filters.": "ಬೆಳೆ ಇಳುವರಿ ಮುನ್ಸೂಚನೆ ರಚಿಸಿ ಅಥವಾ ಫಿಲ್ಟರ್‌ಗಳನ್ನು ಬದಲಾಯಿಸಿ.",
    "Generate Complete Farming Plan": "ಪೂರ್ಣ ಕೃಷಿ ಯೋಜನೆ ರಚಿಸಿ",
    "Generating forecasts using the selected historical models...": "ಆಯ್ದ ಹಿಂದಿನ ದತ್ತಾಂಶದ ಮಾದರಿಗಳಿಂದ ಮುನ್ಸೂಚನೆ ರಚಿಸಲಾಗುತ್ತಿದೆ...",
    "Generating market insight...": "ಮಾರುಕಟ್ಟೆ ಮಾಹಿತಿ ಸಿದ್ಧಪಡಿಸಲಾಗುತ್ತಿದೆ...",
    "Get a clear planting recommendation": "ಯಾವ ಬೆಳೆ ಬೆಳೆಯಬೇಕೆಂಬ ಸ್ಪಷ್ಟ ಶಿಫಾರಸು ಪಡೆಯಿರಿ",
    "Grade": "ಗುಣಮಟ್ಟ",
    "Grade:": "ಗುಣಮಟ್ಟ:",
    "Grow smarter.": "ಬುದ್ಧಿವಂತಿಕೆಯಿಂದ ಬೆಳೆಸಿ.",
    "GROW WITH CONFIDENCE": "ಆತ್ಮವಿಶ್ವಾಸದಿಂದ ಕೃಷಿ ಮಾಡಿ",
    "Heavy-rain / flood signal": "ಭಾರಿ ಮಳೆ / ಪ್ರವಾಹದ ಸೂಚನೆ",
    "Highest available price within the nearby-market search.": "ಹತ್ತಿರದ ಮಾರುಕಟ್ಟೆ ಹುಡುಕಾಟದಲ್ಲಿ ಲಭ್ಯವಿರುವ ಅತ್ಯಧಿಕ ಬೆಲೆ.",
    "Historical Coverage": "ಹಿಂದಿನ ದತ್ತಾಂಶದ ವ್ಯಾಪ್ತಿ",
    "Historical Data": "ಹಿಂದಿನ ದತ್ತಾಂಶ",
    "Historical data verification": "ಹಿಂದಿನ ದತ್ತಾಂಶ ಪರಿಶೀಲನೆ",
    "Historical Demo": "ಹಿಂದಿನ ದತ್ತಾಂಶದ ಪ್ರದರ್ಶನ",
    "Historical district-level estimate": "ಜಿಲ್ಲೆಯ ಹಿಂದಿನ ದತ್ತಾಂಶ ಆಧಾರಿತ ಅಂದಾಜು",
    "Historical forecast date (optional)": "ಹಿಂದಿನ ಮುನ್ಸೂಚನೆಯ ದಿನಾಂಕ (ಐಚ್ಛಿಕ)",
    "Historical forecast support": "ಹಿಂದಿನ ಮುನ್ಸೂಚನೆಗೆ ದತ್ತಾಂಶದ ಬೆಂಬಲ",
    "Historical forecast support is not sufficient for this market combination.": "ಈ ಮಾರುಕಟ್ಟೆ ಆಯ್ಕೆಗೆ ಸಾಕಷ್ಟು ಹಿಂದಿನ ಮುನ್ಸೂಚನೆ ದತ್ತಾಂಶವಿಲ್ಲ.",
    "Historical Market Price Trends": "ಹಿಂದಿನ ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳ ಪ್ರವೃತ್ತಿ",
    "Historical Market Prices": "ಹಿಂದಿನ ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು",
    "Historical model availability": "ಹಿಂದಿನ ಮಾದರಿಯ ಲಭ್ಯತೆ",
    "Historical Model Reliability": "ಹಿಂದಿನ ಮಾದರಿಯ ವಿಶ್ವಾಸಾರ್ಹತೆ",
    "Historical Period": "ಹಿಂದಿನ ಅವಧಿ",
    "Historical Price Movement": "ಹಿಂದಿನ ಬೆಲೆ ಬದಲಾವಣೆ",
    "Historical records end at the latest date/year in the bundled datasets and may not represent current mandi prices or conditions on an individual farm.": "ಒಟ್ಟುಗೂಡಿಸಿದ ದತ್ತಾಂಶದಲ್ಲಿನ ಕೊನೆಯ ದಿನಾಂಕ ಅಥವಾ ವರ್ಷದವರೆಗೆ ಮಾತ್ರ ಹಿಂದಿನ ದಾಖಲೆಗಳಿವೆ. ಅವು ಇಂದಿನ ಮಂಡಿ ಬೆಲೆ ಅಥವಾ ನಿಮ್ಮ ಕೃಷಿಯ ಸ್ಥಿತಿಯನ್ನು ತೋರಿಸದೇ ಇರಬಹುದು.",
    "Historical records:": "ಹಿಂದಿನ ದಾಖಲೆಗಳು:",
    "Historical reference price": "ಹಿಂದಿನ ಆಧಾರ ಬೆಲೆ",
    "Historical Trend Summary": "ಹಿಂದಿನ ಬೆಲೆ ಪ್ರವೃತ್ತಿಯ ಸಾರಾಂಶ",
    "Historical yield by district": "ಜಿಲ್ಲಾವಾರು ಹಿಂದಿನ ಇಳುವರಿ",
    "Historical Years": "ಹಿಂದಿನ ವರ್ಷಗಳು",
    "Hourly": "ಪ್ರತಿ ಗಂಟೆಗೆ",
    "Hourly forecast is unavailable for this location.": "ಈ ಸ್ಥಳಕ್ಕೆ ಗಂಟೆವಾರು ಮುನ್ಸೂಚನೆ ಲಭ್ಯವಿಲ್ಲ.",
    "Hourly temperature forecast": "ಗಂಟೆವಾರು ತಾಪಮಾನ ಮುನ್ಸೂಚನೆ",
    "Hybrid Market Price Prediction": "ಸಂಯೋಜಿತ ಮಾರುಕಟ್ಟೆ ಬೆಲೆ ಮುನ್ಸೂಚನೆ",
    "IMD district warnings and nowcast": "IMDಯ ಜಿಲ್ಲಾವಾರು ಎಚ್ಚರಿಕೆಗಳು ಮತ್ತು ತಕ್ಷಣದ ಮುನ್ಸೂಚನೆ",
    "Important information": "ಮುಖ್ಯ ಮಾಹಿತಿ",
    "Important Limitations": "ಮುಖ್ಯ ಮಿತಿಗಳು",
    "Independently Validated": "ಸ್ವತಂತ್ರವಾಗಿ ಪರಿಶೀಲಿಸಲಾಗಿದೆ",
    "Install AgriPredict": "AgriPredict ಸ್ಥಾಪಿಸಿ",
    "Intelligent Farm Planner": "ಬುದ್ಧಿವಂತ ಕೃಷಿ ಯೋಜಕ",
    "INTELLIGENT MARKET FORECASTING": "ಬುದ್ಧಿವಂತ ಮಾರುಕಟ್ಟೆ ಮುನ್ಸೂಚನೆ",
    "Irrigation": "ನೀರಾವರಿ",
    "Irrigation (optional)": "ನೀರಾವರಿ (ಐಚ್ಛಿಕ)",
    "Irrigation Type": "ನೀರಾವರಿ ವಿಧ",
    "Karnataka": "ಕರ್ನಾಟಕ",
    "Karnataka Farmer Toolkit": "ಕರ್ನಾಟಕ ರೈತರ ಸಾಧನಗಳು",
    "KARNATAKA FARMER TOOLKIT": "ಕರ್ನಾಟಕ ರೈತರ ಸಾಧನಗಳು",
    "KARNATAKA MARKET HISTORY": "ಕರ್ನಾಟಕ ಮಾರುಕಟ್ಟೆ ಇತಿಹಾಸ",
    "Keep a private record of crops grown on your farms.": "ನಿಮ್ಮ ಕೃಷಿಯಲ್ಲಿ ಬೆಳೆದ ಬೆಳೆಗಳ ಖಾಸಗಿ ದಾಖಲೆಯನ್ನು ಇಡಿ.",
    "Latest Available Record": "ಇತ್ತೀಚಿನ ಲಭ್ಯ ದಾಖಲೆ",
    "Latest Commodity Date": "ಕೃಷಿ ಉತ್ಪನ್ನದ ಇತ್ತೀಚಿನ ದಿನಾಂಕ",
    "Latest feature date": "ಮಾದರಿಯ ಇತ್ತೀಚಿನ ದತ್ತಾಂಶದ ದಿನಾಂಕ",
    "Latest Historical Year": "ಇತ್ತೀಚಿನ ಹಿಂದಿನ ದಾಖಲೆಗಳ ವರ್ಷ",
    "Latest Market Prices": "ಇತ್ತೀಚಿನ ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು",
    "Latest Observation": "ಇತ್ತೀಚಿನ ದಾಖಲೆ",
    "Latest Period Average": "ಇತ್ತೀಚಿನ ಅವಧಿಯ ಸರಾಸರಿ",
    "Latest Reporting Date": "ಇತ್ತೀಚಿನ ವರದಿ ದಿನಾಂಕ",
    "Leave empty to keep current password": "ಪ್ರಸ್ತುತ ಪಾಸ್‌ವರ್ಡ್ ಉಳಿಸಲು ಖಾಲಿ ಬಿಡಿ",
    "Lines connect evaluated forecast horizons. They do not represent daily price predictions.": "ರೇಖೆಗಳು ಪರಿಶೀಲಿಸಿದ ಮುನ್ಸೂಚನೆ ಅವಧಿಗಳನ್ನು ಜೋಡಿಸುತ್ತವೆ. ಅವು ದಿನನಿತ್ಯದ ಬೆಲೆ ಮುನ್ಸೂಚನೆಗಳಲ್ಲ.",
    "Live Mandi Prices": "ಪ್ರಸ್ತುತ ಮಂಡಿ ಬೆಲೆಗಳು",
    "LIVE MARKET": "ಪ್ರಸ್ತುತ ಮಾರುಕಟ್ಟೆ",
    "Loading farm profiles...": "ಕೃಷಿ ಪ್ರೊಫೈಲ್‌ಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ...",
    "Loading historical market prices...": "ಹಿಂದಿನ ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ...",
    "Loading historical market records...": "ಹಿಂದಿನ ಮಾರುಕಟ್ಟೆ ದಾಖಲೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ...",
    "Loading latest market prices...": "ಇತ್ತೀಚಿನ ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ...",
    "Loading live market prices...": "ಪ್ರಸ್ತುತ ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ...",
    "Loading market prices...": "ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ...",
    "Loading page…": "ಪುಟ ಲೋಡ್ ಆಗುತ್ತಿದೆ…",
    "Loading prediction history...": "ಮುನ್ಸೂಚನೆ ಇತಿಹಾಸ ಲೋಡ್ ಆಗುತ್ತಿದೆ...",
    "Loading saved farms...": "ಉಳಿಸಿದ ಕೃಷಿ ವಿವರಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ...",
    "Local weather": "ಸ್ಥಳೀಯ ಹವಾಮಾನ",
    "Location search © OpenStreetMap contributors. Select your actual farm district if it differs from your current location.": "ಸ್ಥಳ ಹುಡುಕಾಟಕ್ಕೆ OpenStreetMap ಕೊಡುಗೆದಾರರ ಮಾಹಿತಿ ಬಳಸಲಾಗಿದೆ. ಪ್ರಸ್ತುತ ಸ್ಥಳಕ್ಕಿಂತ ನಿಮ್ಮ ಕೃಷಿಯ ಜಿಲ್ಲೆ ಬೇರೆ ಇದ್ದರೆ ಅದನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
    "Location:": "ಸ್ಥಳ:",
    "Main crop (optional)": "ಮುಖ್ಯ ಬೆಳೆ (ಐಚ್ಛಿಕ)",
    "Manage Saved Farms": "ಉಳಿಸಿದ ಕೃಷಿ ವಿವರಗಳನ್ನು ನಿರ್ವಹಿಸಿ",
    "Mandi Market": "ಮಂಡಿ ಮಾರುಕಟ್ಟೆ",
    "Market Commodity": "ಮಾರುಕಟ್ಟೆಯ ಕೃಷಿ ಉತ್ಪನ್ನ",
    "Market Name": "ಮಾರುಕಟ್ಟೆಯ ಹೆಸರು",
    "Market observations": "ಮಾರುಕಟ್ಟೆ ದಾಖಲೆಗಳು",
    "Market Price Analysis": "ಮಾರುಕಟ್ಟೆ ಬೆಲೆ ವಿಶ್ಲೇಷಣೆ",
    "Market Price Forecast": "ಮಾರುಕಟ್ಟೆ ಬೆಲೆ ಮುನ್ಸೂಚನೆ",
    "Market Selection": "ಮಾರುಕಟ್ಟೆ ಆಯ್ಕೆ",
    "Market trend": "ಮಾರುಕಟ್ಟೆ ಪ್ರವೃತ್ತಿ",
    "Market Trend Analytics": "ಮಾರುಕಟ್ಟೆ ಪ್ರವೃತ್ತಿ ವಿಶ್ಲೇಷಣೆ",
    "Matching Predictions": "ಹೊಂದಾಣಿಕೆಯ ಮುನ್ಸೂಚನೆಗಳು",
    "Max Price": "ಗರಿಷ್ಠ ಬೆಲೆ",
    "Maximum": "ಗರಿಷ್ಠ",
    "Median Modal": "ಮಧ್ಯದ ಮಾದರಿ ಬೆಲೆ",
    "Median percentage error": "ಮಧ್ಯದ ಶೇಕಡಾವಾರು ದೋಷ",
    "Method:": "ವಿಧಾನ:",
    "Min Price": "ಕನಿಷ್ಠ ಬೆಲೆ",
    "Minimum": "ಕನಿಷ್ಠ",
    "Model evaluation results for each forecast horizon.": "ಪ್ರತಿ ಮುನ್ಸೂಚನೆ ಅವಧಿಯ ಮಾದರಿ ಮೌಲ್ಯಮಾಪನ ಫಲಿತಾಂಶಗಳು.",
    "Model Limitations": "ಮಾದರಿಯ ಮಿತಿಗಳು",
    "Model Performance Evaluation": "ಮಾದರಿಯ ಕಾರ್ಯಕ್ಷಮತೆ ಮೌಲ್ಯಮಾಪನ",
    "Model profiles found": "ಕಂಡುಬಂದ ಮಾದರಿ ವಿವರಗಳು",
    "Model selection reason": "ಮಾದರಿ ಆಯ್ಕೆಯ ಕಾರಣ",
    "Model selection uses historical validation performance.": "ಹಿಂದಿನ ಪರಿಶೀಲನಾ ಫಲಿತಾಂಶಗಳ ಆಧಾರದ ಮೇಲೆ ಮಾದರಿಯನ್ನು ಆಯ್ಕೆಮಾಡಲಾಗಿದೆ.",
    "Model transparency": "ಮಾದರಿಯ ಪಾರದರ್ಶಕತೆ",
    "Model Version": "ಮಾದರಿಯ ಆವೃತ್ತಿ",
    "Models: Weighted Average · Random Forest · XGBoost": "ಮಾದರಿಗಳು: ತೂಕದ ಸರಾಸರಿ · Random Forest · XGBoost",
    "Monthly ensemble forecast compared with model normal": "ಮಾದರಿಯ ಸಾಮಾನ್ಯ ಮೌಲ್ಯದೊಂದಿಗೆ ಹೋಲಿಸಿದ ಮಾಸಿಕ ಸಂಯೋಜಿತ ಮುನ್ಸೂಚನೆ",
    "Monthly modal prices in the bundled historical dataset.": "ಸಂಗ್ರಹಿತ ಹಿಂದಿನ ದತ್ತಾಂಶದಲ್ಲಿನ ಮಾಸಿಕ ಮಾದರಿ ಬೆಲೆಗಳು.",
    "Monthly observations · ₹ per dataset unit · historical series ends": "ಮಾಸಿಕ ದಾಖಲೆಗಳು · ದತ್ತಾಂಶದ ಅಳತೆಯ ಪ್ರತಿ ಘಟಕಕ್ಕೆ ₹ · ಹಿಂದಿನ ಬೆಲೆ ಸರಣಿಯ ಕೊನೆ",
    "Most recent stored mandi observations for the selected location and commodity.": "ಆಯ್ದ ಸ್ಥಳ ಮತ್ತು ಕೃಷಿ ಉತ್ಪನ್ನಕ್ಕೆ ಸಂಗ್ರಹಿಸಿರುವ ಇತ್ತೀಚಿನ ಮಂಡಿ ದಾಖಲೆಗಳು.",
    "My field tasks": "ನನ್ನ ಹೊಲದ ಕೆಲಸಗಳು",
    "Nearby Mandi Markets": "ಹತ್ತಿರದ ಮಂಡಿ ಮಾರುಕಟ್ಟೆಗಳು",
    "Nearest mandi markets": "ಹತ್ತಿರದ ಮಂಡಿ ಮಾರುಕಟ್ಟೆಗಳು",
    "Nearby mandis": "ಹತ್ತಿರದ ಮಂಡಿಗಳು",
    "Nearby market prices and units require verification. Distances are geographic, not road travel distances. Do not use unverified prices as selling advice.": "ಹತ್ತಿರದ ಮಾರುಕಟ್ಟೆ ಬೆಲೆ ಮತ್ತು ಅಳತೆಗಳನ್ನು ಪರಿಶೀಲಿಸಬೇಕು. ದೂರವು ನೇರ ಭೌಗೋಳಿಕ ಅಂತರ; ರಸ್ತೆ ಪ್ರಯಾಣದ ದೂರವಲ್ಲ. ಪರಿಶೀಲಿಸದ ಬೆಲೆಯನ್ನು ಮಾರಾಟದ ಸಲಹೆಯಾಗಿ ಬಳಸಬೇಡಿ.",
    "New accounts are created as farmers. Administrators assign staff access.": "ಹೊಸ ಖಾತೆಗಳನ್ನು ರೈತರ ಖಾತೆಯಾಗಿ ರಚಿಸಲಾಗುತ್ತದೆ. ಸಿಬ್ಬಂದಿ ಪ್ರವೇಶವನ್ನು ನಿರ್ವಾಹಕರು ನೀಡುತ್ತಾರೆ.",
    "Next 7 days": "ಮುಂದಿನ 7 ದಿನಗಳು",
    "No active district warnings were reported by IMD.": "IMDಯಿಂದ ಜಿಲ್ಲೆಯ ಪ್ರಸ್ತುತ ಎಚ್ಚರಿಕೆಗಳ ವರದಿ ಬಂದಿಲ್ಲ.",
    "No crop history saved yet.": "ಇನ್ನೂ ಬೆಳೆ ಇತಿಹಾಸವನ್ನು ಉಳಿಸಿಲ್ಲ.",
    "No eligible historical predictions are available for the selected date and market combination.": "ಆಯ್ದ ದಿನಾಂಕ ಮತ್ತು ಮಾರುಕಟ್ಟೆಗೆ ಹಿಂದಿನ ಮುನ್ಸೂಚನೆಗಳು ಲಭ್ಯವಿಲ್ಲ.",
    "No farms saved yet. Add your first farm to get started.": "ಇನ್ನೂ ಕೃಷಿ ವಿವರಗಳನ್ನು ಉಳಿಸಿಲ್ಲ. ಪ್ರಾರಂಭಿಸಲು ನಿಮ್ಮ ಮೊದಲ ಕೃಷಿಯನ್ನು ಸೇರಿಸಿ.",
    "No forecast yet": "ಇನ್ನೂ ಮುನ್ಸೂಚನೆ ಇಲ್ಲ",
    "No historical market price data found for the selected filters.": "ಆಯ್ದ ಫಿಲ್ಟರ್‌ಗಳಿಗೆ ಹಿಂದಿನ ಮಾರುಕಟ್ಟೆ ಬೆಲೆ ದತ್ತಾಂಶ ಕಂಡುಬಂದಿಲ್ಲ.",
    "No historical model profiles are available for this market selection.": "ಈ ಮಾರುಕಟ್ಟೆ ಆಯ್ಕೆಗೆ ಹಿಂದಿನ ಮಾದರಿ ವಿವರಗಳು ಲಭ್ಯವಿಲ್ಲ.",
    "No historical records found": "ಹಿಂದಿನ ದಾಖಲೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ",
    "No history is available for this selection.": "ಈ ಆಯ್ಕೆಗೆ ದಾಖಲೆಗಳು ಲಭ್ಯವಿಲ್ಲ.",
    "No immediate farming weather alerts detected for this forecast.": "ಈ ಮುನ್ಸೂಚನೆಗೆ ತಕ್ಷಣದ ಕೃಷಿ ಹವಾಮಾನ ಎಚ್ಚರಿಕೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ.",
    "No linked farm": "ಯಾವುದೇ ಕೃಷಿಗೆ ಜೋಡಿಸಿಲ್ಲ",
    "No live market price data found.": "ಪ್ರಸ್ತುತ ಮಾರುಕಟ್ಟೆ ಬೆಲೆ ದತ್ತಾಂಶ ಕಂಡುಬಂದಿಲ್ಲ.",
    "No market commodities are available for this district.": "ಈ ಜಿಲ್ಲೆಗೆ ಮಾರುಕಟ್ಟೆ ಉತ್ಪನ್ನಗಳು ಲಭ್ಯವಿಲ್ಲ.",
    "No market observations available": "ಮಾರುಕಟ್ಟೆ ದಾಖಲೆಗಳು ಲಭ್ಯವಿಲ್ಲ",
    "No nearby markets were returned.": "ಹತ್ತಿರದ ಮಾರುಕಟ್ಟೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ.",
    "No personal tasks saved yet.": "ಇನ್ನೂ ವೈಯಕ್ತಿಕ ಕೆಲಸಗಳನ್ನು ಉಳಿಸಿಲ್ಲ.",
    "No predictions found": "ಮುನ್ಸೂಚನೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ",
    "No price trends available": "ಬೆಲೆ ಪ್ರವೃತ್ತಿಗಳು ಲಭ್ಯವಿಲ್ಲ",
    "No supported crops were found for this district and season.": "ಈ ಜಿಲ್ಲೆ ಮತ್ತು ಋತುವಿಗೆ ಬೆಂಬಲಿತ ಬೆಳೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ.",
    "No synchronized daily observations were found for this selection.": "ಈ ಆಯ್ಕೆಗೆ ಹೊಂದಾಣಿಕೆ ಮಾಡಿದ ದೈನಂದಿನ ದಾಖಲೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ.",
    "No users loaded yet.": "ಬಳಕೆದಾರರ ಮಾಹಿತಿ ಇನ್ನೂ ಲೋಡ್ ಆಗಿಲ್ಲ.",
    "Notes": "ಟಿಪ್ಪಣಿಗಳು",
    "Observations": "ದಾಖಲೆಗಳು",
    "OFFICIAL GOVERNMENT RESOURCES": "ಸರ್ಕಾರದ ಅಧಿಕೃತ ಸಂಪನ್ಮೂಲಗಳು",
    "Open profile menu": "ಪ್ರೊಫೈಲ್ ಮೆನು ತೆರೆಯಿರಿ",
    "Open tool": "ಸಾಧನ ತೆರೆಯಿರಿ",
    "Open-Meteo seasonal outlook": "Open-Meteo ಋತುಮಾನದ ಮುನ್ಸೂಚನೆ",
    "Optional": "ಐಚ್ಛಿಕ",
    "Other suitable options": "ಇತರೆ ಸೂಕ್ತ ಆಯ್ಕೆಗಳು",
    "Page": "ಪುಟ",
    "Percentage of test observations where the model correctly identified increasing, decreasing or unchanged prices.": "ಬೆಲೆ ಏರಿಕೆ, ಇಳಿಕೆ ಅಥವಾ ಬದಲಾವಣೆ ಇಲ್ಲದಿರುವುದನ್ನು ಮಾದರಿ ಸರಿಯಾಗಿ ಗುರುತಿಸಿದ ಪರೀಕ್ಷಾ ದಾಖಲೆಗಳ ಶೇಕಡಾವಾರು.",
    "Phone": "ದೂರವಾಣಿ",
    "Phone number": "ದೂರವಾಣಿ ಸಂಖ್ಯೆ",
    "Plan your next crop with farm insights, production estimates, and current market information.": "ಕೃಷಿ ಮಾಹಿತಿ, ಉತ್ಪಾದನೆಯ ಅಂದಾಜು ಮತ್ತು ಇತ್ತೀಚಿನ ಮಾರುಕಟ್ಟೆ ವಿವರಗಳಿಂದ ಮುಂದಿನ ಬೆಳೆಯನ್ನು ಯೋಜಿಸಿ.",
    "Planted on": "ನೆಟ್ಟ ದಿನಾಂಕ",
    "Predict the next market price": "ಮುಂದಿನ ಮಾರುಕಟ್ಟೆ ಬೆಲೆಯನ್ನು ಅಂದಾಜಿಸಿ",
    "Predicted Price": "ಅಂದಾಜು ಬೆಲೆ",
    "Predicted production": "ಅಂದಾಜು ಉತ್ಪಾದನೆ",
    "Predicted using the recent price history provided above.": "ಮೇಲೆ ನೀಡಿದ ಇತ್ತೀಚಿನ ಬೆಲೆ ಇತಿಹಾಸದ ಆಧಾರದ ಮೇಲೆ ಅಂದಾಜಿಸಲಾಗಿದೆ.",
    "Predicted vs Actual Historical Prices": "ಅಂದಾಜು ಬೆಲೆ ಮತ್ತು ಹಿಂದಿನ ನಿಜವಾದ ಬೆಲೆಗಳ ಹೋಲಿಕೆ",
    "Predicted yield:": "ಅಂದಾಜು ಇಳುವರಿ:",
    "Prediction Date": "ಮುನ್ಸೂಚನೆಯ ದಿನಾಂಕ",
    "Prediction Details": "ಮುನ್ಸೂಚನೆಯ ವಿವರಗಳು",
    "Prediction ID": "ಮುನ್ಸೂಚನೆ ಸಂಖ್ಯೆ",
    "Prediction Method": "ಮುನ್ಸೂಚನೆ ವಿಧಾನ",
    "Prediction Result": "ಮುನ್ಸೂಚನೆ ಫಲಿತಾಂಶ",
    "Predictions are historical demonstrations, not live future forecasts.": "ಇವು ಹಿಂದಿನ ದತ್ತಾಂಶದ ಪ್ರದರ್ಶನಗಳು; ಭವಿಷ್ಯದ ನೈಜ ಮುನ್ಸೂಚನೆಗಳಲ್ಲ.",
    "Price currency and measurement units remain unverified.": "ಬೆಲೆಯ ಕರೆನ್ಸಿ ಮತ್ತು ಅಳತೆಯ ಘಟಕಗಳನ್ನು ಇನ್ನೂ ಪರಿಶೀಲಿಸಿಲ್ಲ.",
    "Price unit": "ಬೆಲೆ ಅಳತೆಯ ಘಟಕ",
    "Price values use unverified measurement units. Only available reporting periods are plotted. Lines connect reported periods and do not represent observations on missing dates.": "ಬೆಲೆಗಳ ಅಳತೆಯ ಘಟಕಗಳನ್ನು ಪರಿಶೀಲಿಸಿಲ್ಲ. ಲಭ್ಯವಿರುವ ವರದಿ ಅವಧಿಗಳನ್ನು ಮಾತ್ರ ಚಾರ್ಟ್‌ನಲ್ಲಿ ತೋರಿಸಲಾಗಿದೆ. ರೇಖೆಗಳು ವರದಿಯಾದ ಅವಧಿಗಳನ್ನು ಜೋಡಿಸುತ್ತವೆ; ಇಲ್ಲದ ದಿನಗಳ ದಾಖಲೆಗಳನ್ನು ಸೂಚಿಸುವುದಿಲ್ಲ.",
    "Print / Save as PDF": "ಮುದ್ರಿಸಿ / PDF ಆಗಿ ಉಳಿಸಿ",
    "Print / Save calendar as PDF": "ಕ್ಯಾಲೆಂಡರ್ ಮುದ್ರಿಸಿ / PDF ಆಗಿ ಉಳಿಸಿ",
    "Production forecast": "ಉತ್ಪಾದನೆಯ ಮುನ್ಸೂಚನೆ",
    "Profile details": "ಪ್ರೊಫೈಲ್ ವಿವರಗಳು",
    "Profile details & security": "ಪ್ರೊಫೈಲ್ ವಿವರಗಳು ಮತ್ತು ಭದ್ರತೆ",
    "Profit estimate for": "ಲಾಭದ ಅಂದಾಜು:",
    "Profitability calculations": "ಲಾಭದ ಲೆಕ್ಕಾಚಾರ",
    "Programme rules, dates, and availability can change. Confirm the latest information with the linked government portal or your local agriculture office.": "ಯೋಜನೆಯ ನಿಯಮಗಳು, ದಿನಾಂಕಗಳು ಮತ್ತು ಲಭ್ಯತೆ ಬದಲಾಗಬಹುದು. ಸರ್ಕಾರದ ಜಾಲತಾಣ ಅಥವಾ ಸ್ಥಳೀಯ ಕೃಷಿ ಕಚೇರಿಯಲ್ಲಿ ಇತ್ತೀಚಿನ ಮಾಹಿತಿಯನ್ನು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.",
    "Rain chance": "ಮಳೆಯ ಸಾಧ್ಯತೆ",
    "Rainfall": "ಮಳೆ",
    "Rainfall amount unavailable": "ಮಳೆಯ ಪ್ರಮಾಣ ಲಭ್ಯವಿಲ್ಲ",
    "Rankings represent historical data coverage, not proven crop suitability.": "ಈ ದರ್ಜೆಗಳು ಬೆಳೆ ಸೂಕ್ತತೆಯನ್ನು ಖಚಿತಪಡಿಸುವುದಿಲ್ಲ; ಹಿಂದಿನ ದತ್ತಾಂಶದ ಲಭ್ಯತೆಯನ್ನು ಮಾತ್ರ ತೋರಿಸುತ್ತವೆ.",
    "Ready to estimate": "ಅಂದಾಜಿಸಲು ಸಿದ್ಧ",
    "Recent Historical Records": "ಇತ್ತೀಚಿನ ಹಿಂದಿನ ದಾಖಲೆಗಳು",
    "Recent Historical Years": "ಇತ್ತೀಚಿನ ಹಿಂದಿನ ವರ್ಷಗಳು",
    "Recommendation": "ಶಿಫಾರಸು",
    "Recommendation Basis": "ಶಿಫಾರಸಿನ ಆಧಾರ",
    "Recommendations use your district, season, soil record, and your own saved price forecasts when available. They are planning estimates, not guarantees.": "ಲಭ್ಯವಿದ್ದರೆ ನಿಮ್ಮ ಜಿಲ್ಲೆ, ಋತು, ಮಣ್ಣಿನ ದಾಖಲೆ ಮತ್ತು ಉಳಿಸಿದ ಬೆಲೆ ಮುನ್ಸೂಚನೆಗಳನ್ನು ಶಿಫಾರಸುಗಳು ಬಳಸುತ್ತವೆ. ಇವು ಯೋಜನೆಗೆ ಸಹಾಯ ಮಾಡುವ ಅಂದಾಜುಗಳು; ಖಚಿತ ಫಲಿತಾಂಶಗಳಲ್ಲ.",
    "Recommended Crop Options": "ಶಿಫಾರಸು ಮಾಡಿದ ಬೆಳೆಗಳ ಆಯ್ಕೆಗಳು",
    "Recommended Crops": "ಶಿಫಾರಸು ಮಾಡಿದ ಬೆಳೆಗಳು",
    "Records on Current Page": "ಪ್ರಸ್ತುತ ಪುಟದಲ್ಲಿನ ದಾಖಲೆಗಳು",
    "Records on This Page": "ಈ ಪುಟದಲ್ಲಿನ ದಾಖಲೆಗಳು",
    "Refresh": "ಮತ್ತೆ ಲೋಡ್ ಮಾಡಿ",
    "Regional admin": "ಪ್ರದೇಶ ನಿರ್ವಾಹಕ",
    "Regional rainfall signals": "ಪ್ರದೇಶದ ಮಳೆಯ ಸೂಚನೆಗಳು",
    "Registered farmland": "ನೋಂದಾಯಿತ ಕೃಷಿ ಭೂಮಿ",
    "Registered farms": "ನೋಂದಾಯಿತ ಕೃಷಿಗಳು",
    "Remove": "ತೆಗೆದುಹಾಕಿ",
    "Reported Rainfall": "ವರದಿಯಾದ ಮಳೆ",
    "Reports are stored locally for this signed-in account on this device.": "ಈ ಸಾಧನದಲ್ಲಿ, ಸೈನ್ ಇನ್ ಮಾಡಿದ ಖಾತೆಗಾಗಿ ವರದಿಗಳನ್ನು ಸ್ಥಳೀಯವಾಗಿ ಉಳಿಸಲಾಗಿದೆ.",
    "Return on Investment": "ಹೂಡಿಕೆಯ ಮೇಲಿನ ಆದಾಯ",
    "Return to First Page": "ಮೊದಲ ಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ",
    "Role": "ಪಾತ್ರ",
    "Role:": "ಪಾತ್ರ:",
    "Save a filtered report to keep it here.": "ಫಿಲ್ಟರ್ ಮಾಡಿದ ವರದಿಯನ್ನು ಇಲ್ಲಿ ಉಳಿಸಿ.",
    "Save access": "ಪ್ರವೇಶವನ್ನು ಉಳಿಸಿ",
    "Save report": "ವರದಿ ಉಳಿಸಿ",
    "Save task": "ಕೆಲಸ ಉಳಿಸಿ",
    "Save your farm details to make future advice more relevant.": "ಮುಂದಿನ ಸಲಹೆ ಹೆಚ್ಚು ಸೂಕ್ತವಾಗಲು ನಿಮ್ಮ ಕೃಷಿ ವಿವರಗಳನ್ನು ಉಳಿಸಿ.",
    "Saved on this device · waiting to sync": "ಈ ಸಾಧನದಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ · ಸಿಂಕ್ ಮಾಡಲು ಕಾಯುತ್ತಿದೆ",
    "Saved Predictions": "ಉಳಿಸಿದ ಮುನ್ಸೂಚನೆಗಳು",
    "Saved reports": "ಉಳಿಸಿದ ವರದಿಗಳು",
    "Search History": "ಇತಿಹಾಸ ಹುಡುಕಿ",
    "Search to view historical market prices.": "ಹಿಂದಿನ ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳನ್ನು ನೋಡಲು ಹುಡುಕಿ.",
    "Search to view live market prices.": "ಪ್ರಸ್ತುತ ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳನ್ನು ನೋಡಲು ಹುಡುಕಿ.",
    "Search to view market prices and trends.": "ಮಾರುಕಟ್ಟೆ ಬೆಲೆ ಮತ್ತು ಪ್ರವೃತ್ತಿಗಳನ್ನು ನೋಡಲು ಹುಡುಕಿ.",
    "Season": "ಋತು",
    "Season (optional)": "ಋತು (ಐಚ್ಛಿಕ)",
    "SEASONAL PLANNING GUIDE ·": "ಋತುಮಾನದ ಕೃಷಿ ಯೋಜನೆ ಮಾರ್ಗದರ್ಶಿ ·",
    "Seasonal rainfall outlook": "ಋತುಮಾನದ ಮಳೆ ಮುನ್ಸೂಚನೆ",
    "Security": "ಭದ್ರತೆ",
    "Select a complete market combination": "ಮಾರುಕಟ್ಟೆಯ ಎಲ್ಲಾ ಆಯ್ಕೆಗಳನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ",
    "Select a crop": "ಬೆಳೆ ಆಯ್ಕೆಮಾಡಿ",
    "Select a date range and chart interval, then click Analyse Trends.": "ದಿನಾಂಕದ ಅವಧಿ ಮತ್ತು ಚಾರ್ಟ್ ಅಂತರವನ್ನು ಆಯ್ಕೆಮಾಡಿ; ನಂತರ ಪ್ರವೃತ್ತಿ ವಿಶ್ಲೇಷಿಸಿ ಒತ್ತಿ.",
    "Select a district and commodity to explore historical market prices.": "ಹಿಂದಿನ ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳನ್ನು ನೋಡಲು ಜಿಲ್ಲೆ ಮತ್ತು ಕೃಷಿ ಉತ್ಪನ್ನ ಆಯ್ಕೆಮಾಡಿ.",
    "Select a district to explore the latest available mandi observations.": "ಇತ್ತೀಚಿನ ಮಂಡಿ ದಾಖಲೆಗಳನ್ನು ನೋಡಲು ಜಿಲ್ಲೆ ಆಯ್ಕೆಮಾಡಿ.",
    "Select a district, commodity, market, variety and grade to analyse price trends.": "ಬೆಲೆ ಪ್ರವೃತ್ತಿ ವಿಶ್ಲೇಷಿಸಲು ಜಿಲ್ಲೆ, ಉತ್ಪನ್ನ, ಮಾರುಕಟ್ಟೆ, ತಳಿ ಮತ್ತು ಗುಣಮಟ್ಟ ಆಯ್ಕೆಮಾಡಿ.",
    "Select a district, commodity, market, variety and grade to view forecast reliability.": "ಮುನ್ಸೂಚನೆಯ ವಿಶ್ವಾಸಾರ್ಹತೆ ನೋಡಲು ಜಿಲ್ಲೆ, ಉತ್ಪನ್ನ, ಮಾರುಕಟ್ಟೆ, ತಳಿ ಮತ್ತು ಗುಣಮಟ್ಟ ಆಯ್ಕೆಮಾಡಿ.",
    "Select a district, growing season, and farm area to see local recommendations and alternatives.": "ಸ್ಥಳೀಯ ಶಿಫಾರಸು ಮತ್ತು ಪರ್ಯಾಯಗಳನ್ನು ನೋಡಲು ಜಿಲ್ಲೆ, ಬೆಳೆಯುವ ಋತು ಮತ್ತು ಕೃಷಿ ವಿಸ್ತೀರ್ಣ ಆಯ್ಕೆಮಾಡಿ.",
    "Select at least one price line.": "ಕನಿಷ್ಠ ಒಂದು ಬೆಲೆ ರೇಖೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
    "Select Commodity": "ಕೃಷಿ ಉತ್ಪನ್ನ ಆಯ್ಕೆಮಾಡಿ",
    "Select crop": "ಬೆಳೆ ಆಯ್ಕೆಮಾಡಿ",
    "Select District": "ಜಿಲ್ಲೆ ಆಯ್ಕೆಮಾಡಿ",
    "Select Grade": "ಗುಣಮಟ್ಟ ಆಯ್ಕೆಮಾಡಿ",
    "Select irrigation": "ನೀರಾವರಿ ವಿಧ ಆಯ್ಕೆಮಾಡಿ",
    "Select Market": "ಮಾರುಕಟ್ಟೆ ಆಯ್ಕೆಮಾಡಿ",
    "Select Saved Farm": "ಉಳಿಸಿದ ಕೃಷಿಯನ್ನು ಆಯ್ಕೆಮಾಡಿ",
    "Select season": "ಋತು ಆಯ್ಕೆಮಾಡಿ",
    "Select State": "ರಾಜ್ಯ ಆಯ್ಕೆಮಾಡಿ",
    "Select the correct commodity carefully. Paddy and rice, for example, are different market commodities. Stored observations are not verified harvest-price forecasts.": "ಸರಿಯಾದ ಕೃಷಿ ಉತ್ಪನ್ನವನ್ನು ಜಾಗರೂಕತೆಯಿಂದ ಆಯ್ಕೆಮಾಡಿ. ಉದಾಹರಣೆಗೆ, ಭತ್ತ ಮತ್ತು ಅಕ್ಕಿ ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಬೇರೆ ಉತ್ಪನ್ನಗಳು. ಸಂಗ್ರಹಿಸಿದ ದಾಖಲೆಗಳು ಪರಿಶೀಲಿಸಿದ ಕೊಯ್ಲು ಬೆಲೆ ಮುನ್ಸೂಚನೆಗಳಲ್ಲ.",
    "Select the market commodity corresponding to your planned crop.": "ನೀವು ಯೋಜಿಸಿದ ಬೆಳೆಗೆ ಹೊಂದುವ ಮಾರುಕಟ್ಟೆ ಉತ್ಪನ್ನ ಆಯ್ಕೆಮಾಡಿ.",
    "Select Variety": "ತಳಿ ಆಯ್ಕೆಮಾಡಿ",
    "Select your farm details to estimate crop production using historical agricultural data.": "ಹಿಂದಿನ ಕೃಷಿ ದತ್ತಾಂಶದಿಂದ ಬೆಳೆ ಉತ್ಪಾದನೆ ಅಂದಾಜಿಸಲು ನಿಮ್ಮ ಕೃಷಿ ವಿವರಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
    "Selected Crop": "ಆಯ್ದ ಬೆಳೆ",
    "Selected Farm District": "ಆಯ್ದ ಕೃಷಿಯ ಜಿಲ್ಲೆ",
    "Selected Historical Series": "ಆಯ್ದ ಹಿಂದಿನ ಬೆಲೆ ಸರಣಿ",
    "Selected Market Information": "ಆಯ್ದ ಮಾರುಕಟ್ಟೆ ಮಾಹಿತಿ",
    "Selected market:": "ಆಯ್ದ ಮಾರುಕಟ್ಟೆ:",
    "Selected model": "ಆಯ್ದ ಮಾದರಿ",
    "Selected Model": "ಆಯ್ದ ಮಾದರಿ",
    "Share report": "ವರದಿಯನ್ನು ಹಂಚಿಕೊಳ್ಳಿ",
    "Short-range hourly data is unavailable for this farm point.": "ಈ ಕೃಷಿ ಸ್ಥಳಕ್ಕೆ ಅಲ್ಪಾವಧಿಯ ಗಂಟೆವಾರು ದತ್ತಾಂಶ ಲಭ್ಯವಿಲ್ಲ.",
    "SMART AGRICULTURAL PLANNING": "ಬುದ್ಧಿವಂತ ಕೃಷಿ ಯೋಜನೆ",
    "Smart Farm Tool": "ಸ್ಮಾರ್ಟ್ ಕೃಷಿ ಸಾಧನ",
    "Soil information is farmer-entered. Laboratory soil testing is recommended. Soil and irrigation do not currently affect the recommendation score.": "ಮಣ್ಣಿನ ಮಾಹಿತಿಯನ್ನು ರೈತರು ನಮೂದಿಸುತ್ತಾರೆ. ಪ್ರಯೋಗಾಲಯದಲ್ಲಿ ಮಣ್ಣು ಪರೀಕ್ಷಿಸಲು ಶಿಫಾರಸು ಮಾಡಲಾಗಿದೆ. ಮಣ್ಣು ಮತ್ತು ನೀರಾವರಿ ಈಗಿನ ಶಿಫಾರಸು ಅಂಕದ ಮೇಲೆ ಪರಿಣಾಮ ಬೀರುವುದಿಲ್ಲ.",
    "Soil Type": "ಮಣ್ಣಿನ ವಿಧ",
    "Soil type (optional)": "ಮಣ್ಣಿನ ವಿಧ (ಐಚ್ಛಿಕ)",
    "Source:": "ಮೂಲ:",
    "Staff regions are assigned by an administrator.": "ಸಿಬ್ಬಂದಿಯ ಪ್ರದೇಶಗಳನ್ನು ನಿರ್ವಾಹಕರು ನಿಗದಿಪಡಿಸುತ್ತಾರೆ.",
    "Start Date": "ಆರಂಭದ ದಿನಾಂಕ",
    "Start Farming Plan": "ಕೃಷಿ ಯೋಜನೆ ಆರಂಭಿಸಿ",
    "Starting points based on your farmer profile and region (": "ನಿಮ್ಮ ರೈತ ಪ್ರೊಫೈಲ್ ಮತ್ತು ಪ್ರದೇಶದ ಆಧಾರದ ಪ್ರಾರಂಭಿಕ ಮಾಹಿತಿ (",
    "State": "ರಾಜ್ಯ",
    "Stored market observations": "ಸಂಗ್ರಹಿಸಿದ ಮಾರುಕಟ್ಟೆ ದಾಖಲೆಗಳು",
    "Taluk": "ತಾಲೂಕು",
    "Tasks are stored on this device; no connection is needed to add or edit them.": "ಕೆಲಸಗಳನ್ನು ಈ ಸಾಧನದಲ್ಲೇ ಉಳಿಸಲಾಗುತ್ತದೆ; ಸೇರಿಸಲು ಅಥವಾ ತಿದ್ದಲು ಇಂಟರ್ನೆಟ್ ಅಗತ್ಯವಿಲ್ಲ.",
    "Temperature": "ತಾಪಮಾನ",
    "Test Samples": "ಪರೀಕ್ಷಾ ಮಾದರಿಗಳು",
    "Test observations": "ಪರೀಕ್ಷಾ ದಾಖಲೆಗಳು",
    "The current historical model does not adjust its estimate for the selected year.": "ಪ್ರಸ್ತುತ ಹಿಂದಿನ ದತ್ತಾಂಶದ ಮಾದರಿ ಆಯ್ದ ವರ್ಷಕ್ಕೆ ಅನುಗುಣವಾಗಿ ಅಂದಾಜನ್ನು ಬದಲಾಯಿಸುವುದಿಲ್ಲ.",
    "The following issues must be addressed before enabling production forecasts.": "ನೈಜ ಬಳಕೆಯ ಮುನ್ಸೂಚನೆಗಳನ್ನು ಸಕ್ರಿಯಗೊಳಿಸುವ ಮೊದಲು ಈ ಸಮಸ್ಯೆಗಳನ್ನು ಪರಿಹರಿಸಬೇಕು.",
    "The model did not correctly classify price direction in its historical test observations. Low price error does not guarantee reliable price movement predictions.": "ಹಿಂದಿನ ಪರೀಕ್ಷಾ ದಾಖಲೆಗಳಲ್ಲಿ ಬೆಲೆ ಏರಿಕೆ ಅಥವಾ ಇಳಿಕೆಯನ್ನು ಮಾದರಿ ಸರಿಯಾಗಿ ಗುರುತಿಸಲಿಲ್ಲ. ಬೆಲೆ ಅಂದಾಜಿನ ದೋಷ ಕಡಿಮೆ ಇದ್ದರೂ ಬೆಲೆ ಬದಲಾವಣೆಯ ಮುನ್ಸೂಚನೆ ಖಚಿತವಾಗುವುದಿಲ್ಲ.",
    "These calculations are based on your assumptions, not guaranteed market returns.": "ಈ ಲೆಕ್ಕಾಚಾರಗಳು ನಿಮ್ಮ ಅಂದಾಜುಗಳನ್ನು ಆಧರಿಸಿವೆ; ಮಾರುಕಟ್ಟೆಯ ಖಚಿತ ಆದಾಯವಲ್ಲ.",
    "These prices are not a live API feed.": "ಈ ಬೆಲೆಗಳು ನೇರ API ಮೂಲಕ ಬಂದಿಲ್ಲ.",
    "This is a general planning guide, not a crop-specific sowing prescription. Confirm dates with your local Krishi Vigyan Kendra (KVK) or agriculture office.": "ಇದು ಸಾಮಾನ್ಯ ಯೋಜನಾ ಮಾರ್ಗದರ್ಶಿ; ನಿರ್ದಿಷ್ಟ ಬೆಳೆಯ ಬಿತ್ತನೆ ಸಲಹೆಯಲ್ಲ. ದಿನಾಂಕಗಳನ್ನು ಸ್ಥಳೀಯ ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರ (KVK) ಅಥವಾ ಕೃಷಿ ಕಚೇರಿಯಲ್ಲಿ ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.",
    "This market combination does not currently have sufficient validated historical forecast support. Historical market prices may still be available.": "ಈ ಮಾರುಕಟ್ಟೆ ಆಯ್ಕೆಗೆ ಪರಿಶೀಲಿಸಿದ ಹಿಂದಿನ ಮುನ್ಸೂಚನೆ ದತ್ತಾಂಶ ಸಾಕಾಗಿಲ್ಲ. ಹಿಂದಿನ ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು ಲಭ್ಯವಿರಬಹುದು.",
    "To Date": "ಅಂತಿಮ ದಿನಾಂಕ",
    "Top yield-based option": "ಇಳುವರಿ ಆಧಾರಿತ ಉತ್ತಮ ಆಯ್ಕೆ",
    "Total absolute prediction error relative to the total actual price values.": "ನಿಜವಾದ ಒಟ್ಟು ಬೆಲೆಗಳಿಗೆ ಹೋಲಿಸಿದಾಗಿನ ಒಟ್ಟು ಮುನ್ಸೂಚನೆ ದೋಷ.",
    "Total Expenses": "ಒಟ್ಟು ಖರ್ಚು",
    "Total expenses for the entire farm": "ಇಡೀ ಕೃಷಿಯ ಒಟ್ಟು ಖರ್ಚು",
    "Total Matching Records": "ಹೊಂದಾಣಿಕೆಯ ಒಟ್ಟು ದಾಖಲೆಗಳು",
    "Total Observations": "ಒಟ್ಟು ದಾಖಲೆಗಳು",
    "Total Pages": "ಒಟ್ಟು ಪುಟಗಳು",
    "Total Quintals": "ಒಟ್ಟು ಕ್ವಿಂಟಾಲ್‌ಗಳು",
    "Total Tonnes": "ಒಟ್ಟು ಟನ್‌ಗಳು",
    "Training Samples": "ತರಬೇತಿ ಮಾದರಿಗಳು",
    "Try again": "ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ",
    "Try Again": "ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ",
    "Try another market or commodity. Historical records may still be available.": "ಬೇರೆ ಮಾರುಕಟ್ಟೆ ಅಥವಾ ಉತ್ಪನ್ನ ಆಯ್ಕೆಮಾಡಿ. ಹಿಂದಿನ ದಾಖಲೆಗಳು ಲಭ್ಯವಿರಬಹುದು.",
    "Try changing the date range or selecting another commodity or market.": "ದಿನಾಂಕದ ಅವಧಿ ಬದಲಾಯಿಸಿ ಅಥವಾ ಬೇರೆ ಉತ್ಪನ್ನ ಅಥವಾ ಮಾರುಕಟ್ಟೆ ಆಯ್ಕೆಮಾಡಿ.",
    "Unable to load historical prices": "ಹಿಂದಿನ ಬೆಲೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ",
    "Unable to load market prices": "ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ",
    "Understand historical model performance, data quality and forecast readiness before interpreting market price predictions.": "ಮಾರುಕಟ್ಟೆ ಬೆಲೆ ಮುನ್ಸೂಚನೆಗಳನ್ನು ಬಳಸುವ ಮೊದಲು ಮಾದರಿಯ ಹಿಂದಿನ ಕಾರ್ಯಕ್ಷಮತೆ, ದತ್ತಾಂಶದ ಗುಣಮಟ್ಟ ಮತ್ತು ಸಿದ್ಧತೆಯನ್ನು ತಿಳಿಯಿರಿ.",
    "Understanding Model Performance": "ಮಾದರಿಯ ಕಾರ್ಯಕ್ಷಮತೆಯನ್ನು ತಿಳಿಯಿರಿ",
    "Unit Status": "ಅಳತೆಯ ಘಟಕದ ಸ್ಥಿತಿ",
    "Unverified": "ಪರಿಶೀಲಿಸಿಲ್ಲ",
    "Updating outlook…": "ಮುನ್ಸೂಚನೆಯನ್ನು ನವೀಕರಿಸಲಾಗುತ್ತಿದೆ…",
    "User profile": "ಬಳಕೆದಾರರ ಪ್ರೊಫೈಲ್",
    "Validation Samples": "ಪರಿಶೀಲನಾ ಮಾದರಿಗಳು",
    "Variety": "ತಳಿ",
    "Variety:": "ತಳಿ:",
    "Verification token": "ಪರಿಶೀಲನಾ ಟೋಕನ್",
    "Verify email with token": "ಟೋಕನ್ ಬಳಸಿ ಇಮೇಲ್ ಪರಿಶೀಲಿಸಿ",
    "View and manage your saved crop yield estimates.": "ಉಳಿಸಿದ ಬೆಳೆ ಇಳುವರಿ ಅಂದಾಜುಗಳನ್ನು ನೋಡಿ ಮತ್ತು ನಿರ್ವಹಿಸಿ.",
    "View Forecast": "ಮುನ್ಸೂಚನೆ ವೀಕ್ಷಿಸಿ",
    "View forecast limitations (": "ಮುನ್ಸೂಚನೆಯ ಮಿತಿಗಳನ್ನು ನೋಡಿ (",
    "View live mandi prices, historical market prices and AI-powered market insights.": "ಪ್ರಸ್ತುತ ಮಂಡಿ ಬೆಲೆಗಳು, ಹಿಂದಿನ ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು ಮತ್ತು AI ಮಾರುಕಟ್ಟೆ ಮಾಹಿತಿಯನ್ನು ನೋಡಿ.",
    "View the latest available mandi prices from AGMARKNET.": "AGMARKNETನ ಇತ್ತೀಚಿನ ಲಭ್ಯ ಮಂಡಿ ಬೆಲೆಗಳನ್ನು ನೋಡಿ.",
    "Visit official resource": "ಅಧಿಕೃತ ಸಂಪನ್ಮೂಲಕ್ಕೆ ಭೇಟಿ ನೀಡಿ",
    "Weather forecast horizon": "ಹವಾಮಾನ ಮುನ್ಸೂಚನೆಯ ಅವಧಿ",
    "Weather is for your device location, which may differ from the selected farm. It is not used in the yield estimate.": "ಹವಾಮಾನವು ನಿಮ್ಮ ಸಾಧನದ ಸ್ಥಳಕ್ಕೆ ಸಂಬಂಧಿಸಿದ್ದು; ಅದು ಆಯ್ದ ಕೃಷಿಗಿಂತ ಭಿನ್ನವಾಗಿರಬಹುದು. ಇಳುವರಿ ಅಂದಾಜಿನಲ್ಲಿ ಇದನ್ನು ಬಳಸುವುದಿಲ್ಲ.",
    "Weather outlook": "ಹವಾಮಾನದ ಮುನ್ಸೂಚನೆ",
    "Weather Source": "ಹವಾಮಾನದ ಮೂಲ",
    "Weather translated into practical farm actions": "ಹವಾಮಾನ ಮಾಹಿತಿಯಿಂದ ಕೃಷಿಗೆ ಉಪಯುಕ್ತ ಸಲಹೆಗಳು",
    "Weighted score": "ತೂಕದ ಅಂಕ",
    "Weekly": "ವಾರಕ್ಕೊಮ್ಮೆ",
    "Whole Year": "ವರ್ಷಪೂರ್ತಿ",
    "Why recommended?": "ಏಕೆ ಶಿಫಾರಸು ಮಾಡಲಾಗಿದೆ?",
    "Why this crop ranks first": "ಈ ಬೆಳೆ ಮೊದಲ ಸ್ಥಾನದಲ್ಲಿರಲು ಕಾರಣ",
    "Wind": "ಗಾಳಿ",
    "Year": "ವರ್ಷ",
    "Yearly": "ವರ್ಷಕ್ಕೊಮ್ಮೆ",
    "Years Since Latest Record": "ಇತ್ತೀಚಿನ ದಾಖಲೆಯಿಂದ ಕಳೆದ ವರ್ಷಗಳು",
    "Yield": "ಇಳುವರಿ",
    "Yield / Acre": "ಪ್ರತಿ ಎಕರೆಗೆ ಇಳುವರಿ",
    "Yield per Acre": "ಪ್ರತಿ ಎಕರೆಗೆ ಇಳುವರಿ",
    "Yield per Hectare": "ಪ್ರತಿ ಹೆಕ್ಟೇರ್‌ಗೆ ಇಳುವರಿ",
    "Your best crop will appear here": "ನಿಮಗೆ ಸೂಕ್ತವಾದ ಬೆಳೆ ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ",
    "Your device location": "ನಿಮ್ಮ ಸಾಧನದ ಸ್ಥಳ",
    "Your saved farms": "ನೀವು ಉಳಿಸಿದ ಕೃಷಿಗಳು",
    "90th percentile error": "90ನೇ ಪರ್ಸೆಂಟೈಲ್ ದೋಷ",
    "Absolute Price Change": "ಬೆಲೆಯ ಸಂಪೂರ್ಣ ಬದಲಾವಣೆ",
    "Farm Area (Acres)": "ಕೃಷಿ ವಿಸ್ತೀರ್ಣ (ಎಕರೆ)",
    "Production in Quintals": "ಕ್ವಿಂಟಾಲ್‌ಗಳಲ್ಲಿ ಉತ್ಪಾದನೆ",
    "Total Production": "ಒಟ್ಟು ಉತ್ಪಾದನೆ",
    "acre": "ಎಕರೆ",
    "acres": "ಎಕರೆ",
    "acres |": "ಎಕರೆ |",
    "acres in": "ಎಕರೆಗಳಲ್ಲಿ",
    "from": "ಇಂದ",
    "kg": "ಕೆ.ಜಿ.",
    "km": "ಕಿ.ಮೀ.",
    "mm": "ಮಿಮೀ",
    "t/ha": "ಟನ್ / ಹೆಕ್ಟೇರ್",
    "tonnes": "ಟನ್‌ಗಳು",
    "years": "ವರ್ಷಗಳು",
    "you@example.com": "ನಿಮ್ಮ ಇಮೇಲ್ ವಿಳಾಸ",
    "e.g. Bidar": "ಉದಾ: ಬೀದರ್",
    "e.g. Black soil": "ಉದಾ: ಕಪ್ಪು ಮಣ್ಣು",
    "e.g. drip, canal, rain-fed": "ಉದಾ: ಹನಿ ನೀರಾವರಿ, ಕಾಲುವೆ, ಮಳೆ ಆಶ್ರಿತ",
    "e.g. Kharif": "ಉದಾ: ಖಾರಿಫ್",
    "e.g. North Field": "ಉದಾ: ಉತ್ತರದ ಜಮೀನು",
    "e.g. Ragi": "ಉದಾ: ರಾಗಿ",
    "e.g. red soil": "ಉದಾ: ಕೆಂಪು ಮಣ್ಣು",
    "e.g. paddy": "ಉದಾ: ಭತ್ತ",
    "e.g. Paddy": "ಉದಾ: ಭತ್ತ",
    "Enter your email address": "ನಿಮ್ಮ ಇಮೇಲ್ ವಿಳಾಸ ನಮೂದಿಸಿ",
    "No results found.": "ಯಾವುದೇ ಫಲಿತಾಂಶಗಳು ಕಂಡುಬಂದಿಲ್ಲ.",
    "Unable to load data.": "ದತ್ತಾಂಶವನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
    "Something went wrong. Please try again.": "ತೊಂದರೆ ಉಂಟಾಗಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
    "-Day Forecast": "ದಿನಗಳ ಮುನ್ಸೂಚನೆ",
    ", then restart FastAPI. Open-Meteo is providing fallback weather until IMD access is configured.": ", ನಂತರ FastAPI ಅನ್ನು ಮರುಪ್ರಾರಂಭಿಸಿ. IMD ಸಂಪರ್ಕ ಸಿದ್ಧವಾಗುವವರೆಗೆ Open-Meteo ಹವಾಮಾನ ಮಾಹಿತಿ ನೀಡುತ್ತದೆ.",
    "; Open-Meteo is the fallback. Seasonal outlook:": "; ಪರ್ಯಾಯವಾಗಿ Open-Meteo ಬಳಸಲಾಗಿದೆ. ಋತುಮಾನದ ಮುನ್ಸೂಚನೆ:",
    ". Latest historical year:": ". ಇತ್ತೀಚಿನ ಹಿಂದಿನ ದಾಖಲೆಗಳ ವರ್ಷ:",
    ". Seasonal predictions are broad and uncertain. Risk signals use rainfall only and are not official warnings or full drought/flood assessments.": ". ಋತುಮಾನದ ಮುನ್ಸೂಚನೆಗಳು ಸಾಮಾನ್ಯ ಅಂದಾಜುಗಳಾಗಿದ್ದು ಖಚಿತವಲ್ಲ. ಅಪಾಯದ ಸೂಚನೆಗಳು ಮಳೆಯನ್ನಷ್ಟೇ ಆಧರಿಸಿವೆ; ಅವು ಅಧಿಕೃತ ಎಚ್ಚರಿಕೆ ಅಥವಾ ಸಂಪೂರ್ಣ ಬರ / ಪ್ರವಾಹ ಮೌಲ್ಯಮಾಪನವಲ್ಲ.",
    ". These are recorded historical prices, not future price forecasts.": ". ಇವು ದಾಖಲಾದ ಹಿಂದಿನ ಬೆಲೆಗಳು; ಮುಂದಿನ ಬೆಲೆಗಳ ಮುನ್ಸೂಚನೆಗಳಲ್ಲ.",
    "· Profit": "· ಲಾಭ",
    "· Score": "· ಅಂಕ",
    "· years available:": "· ವರ್ಷಗಳ ದತ್ತಾಂಶ ಲಭ್ಯ:",
    "); this portal does not determine eligibility or submit applications.": "); ಈ ಪೋರ್ಟಲ್ ಅರ್ಹತೆಯನ್ನು ನಿರ್ಧರಿಸುವುದಿಲ್ಲ ಅಥವಾ ಅರ್ಜಿಯನ್ನು ಸಲ್ಲಿಸುವುದಿಲ್ಲ.",
    "/ unit": "/ ಘಟಕ",
    "/100 historical support": "/100 ಹಿಂದಿನ ದತ್ತಾಂಶದ ಬೆಂಬಲ",
    "/ha. Price basis:": "/ಹೆಕ್ಟೇರ್. ಬೆಲೆ ಆಧಾರ:",
    "% rain": "% ಮಳೆ",
    "% weight)": "% ತೂಕ)",
    "© OpenStreetMap contributors": "© OpenStreetMap ಕೊಡುಗೆದಾರರು",
    "🌦️ Farming alerts": "🌦️ ಕೃಷಿ ಹವಾಮಾನ ಎಚ್ಚರಿಕೆಗಳು",
    "1. Farm Details": "1. ಕೃಷಿ ವಿವರಗಳು",
    "2. Soil & Weather Information": "2. ಮಣ್ಣು ಮತ್ತು ಹವಾಮಾನ ಮಾಹಿತಿ",
    "3. Select a Crop": "3. ಬೆಳೆ ಆಯ್ಕೆಮಾಡಿ",
    "4. Crop Production Estimation": "4. ಬೆಳೆ ಉತ್ಪಾದನೆಯ ಅಂದಾಜು",
    "5. Market & Selling Assistance": "5. ಮಾರುಕಟ್ಟೆ ಮತ್ತು ಮಾರಾಟದ ನೆರವು",
    "6. Cultivation Expenses & Profit": "6. ಕೃಷಿ ಖರ್ಚು ಮತ್ತು ಲಾಭ",
    "7. Final Farming Plan": "7. ಅಂತಿಮ ಕೃಷಿ ಯೋಜನೆ",
    "A secure link will be sent to": "ಸುರಕ್ಷಿತ ಲಿಂಕ್ ಅನ್ನು ಈ ವಿಳಾಸಕ್ಕೆ ಕಳುಹಿಸಲಾಗುತ್ತದೆ:",
    Admin: "ನಿರ್ವಾಹಕರು",
    "AI MARKET INSIGHT": "AI ಮಾರುಕಟ್ಟೆ ಮಾಹಿತಿ",
    "All displayed forecasts use the same historical reference date.": "ತೋರಿಸಿರುವ ಎಲ್ಲಾ ಮುನ್ಸೂಚನೆಗಳಿಗೂ ಒಂದೇ ಹಿಂದಿನ ಆಧಾರ ದಿನಾಂಕ ಬಳಸಲಾಗಿದೆ.",
    "All years": "ಎಲ್ಲಾ ವರ್ಷಗಳು",
    "Analysing historical market prices...": "ಹಿಂದಿನ ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳನ್ನು ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ...",
    "Assigned region": "ನಿಗದಿಪಡಿಸಿದ ಪ್ರದೇಶ",
    "available crop categories": "ಲಭ್ಯವಿರುವ ಬೆಳೆ ವರ್ಗಗಳು",
    Cancel: "ರದ್ದುಮಾಡಿ",
    "Close navigation": "ನ್ಯಾವಿಗೇಶನ್ ಮುಚ್ಚಿ",
    Crop: "ಬೆಳೆ",
    "Crop:": "ಬೆಳೆ:",
    "Current weather and hourly forecast": "ಪ್ರಸ್ತುತ ಹವಾಮಾನ ಮತ್ತು ಗಂಟೆವಾರು ಮುನ್ಸೂಚನೆ",
    "Karnataka ›": "ಕರ್ನಾಟಕ ›",
    "DISTRICT PRODUCTION HISTORY": "ಜಿಲ್ಲಾವಾರು ಉತ್ಪಾದನಾ ಇತಿಹಾಸ",
    "District:": "ಜಿಲ್ಲೆ:",
    Download: "ಡೌನ್‌ಲೋಡ್",
    "Estimated total production of": "ಅಂದಾಜು ಒಟ್ಟು ಉತ್ಪಾದನೆ:",
    "FARM WORKSPACE": "ಕೃಷಿ ಕಾರ್ಯಕ್ಷೇತ್ರ",
    "Feature freshness": "ಮಾದರಿಯ ದತ್ತಾಂಶದ ಇತ್ತೀಚಿನ ಸ್ಥಿತಿ",
    "Feature records": "ಮಾದರಿ ದತ್ತಾಂಶದ ದಾಖಲೆಗಳು",
    "FORECAST RESULT": "ಮುನ್ಸೂಚನೆಯ ಫಲಿತಾಂಶ",
    "Freshness summary is based on the first available model profile in the deployment registry. Individual horizon dates are displayed below. Registry data may not reflect newly synchronized market observations.": "ದತ್ತಾಂಶದ ಇತ್ತೀಚಿನ ಸ್ಥಿತಿಯ ಸಾರಾಂಶವು ನಿಯೋಜನಾ ಪಟ್ಟಿಯಲ್ಲಿರುವ ಮೊದಲ ಲಭ್ಯ ಮಾದರಿಯನ್ನು ಆಧರಿಸಿದೆ. ಪ್ರತಿ ಮುನ್ಸೂಚನೆಯ ದಿನಾಂಕವನ್ನು ಕೆಳಗೆ ತೋರಿಸಲಾಗಿದೆ. ಹೊಸದಾಗಿ ಸಿಂಕ್ ಮಾಡಿದ ಮಾರುಕಟ್ಟೆ ದಾಖಲೆಗಳು ಈ ಪಟ್ಟಿಯಲ್ಲಿ ಇಲ್ಲದಿರಬಹುದು.",
    "General month-by-month prompts for Karnataka growing seasons.": "ಕರ್ನಾಟಕದ ಕೃಷಿ ಋತುಗಳಿಗೆ ತಿಂಗಳುವಾರು ಸಾಮಾನ್ಯ ಮಾರ್ಗದರ್ಶನ.",
    "Generate email verification token": "ಇಮೇಲ್ ಪರಿಶೀಲನಾ ಟೋಕನ್ ರಚಿಸಿ",
    ha: "ಹೆಕ್ಟೇರ್",
    Historical: "ಹಿಂದಿನ",
    "Historical Data Coverage": "ಹಿಂದಿನ ದತ್ತಾಂಶದ ವ್ಯಾಪ್ತಿ",
    "HISTORICAL MARKET": "ಹಿಂದಿನ ಮಾರುಕಟ್ಟೆ",
    "HISTORICAL MARKET INTELLIGENCE": "ಹಿಂದಿನ ಕೃಷಿ ಮಾರುಕಟ್ಟೆ ಮಾಹಿತಿ",
    "Historical test MAPE": "ಹಿಂದಿನ MAPE ಪರೀಕ್ಷೆ",
    "Historical test WAPE": "ಹಿಂದಿನ WAPE ಪರೀಕ್ಷೆ",
    Horizon: "ಮುನ್ಸೂಚನೆಯ ಅವಧಿ",
    Humidity: "ಆರ್ದ್ರತೆ",
    "Independent validation and production approval are pending.": "ಸ್ವತಂತ್ರ ಪರಿಶೀಲನೆ ಮತ್ತು ನೈಜ ಬಳಕೆಯ ಅನುಮೋದನೆ ಇನ್ನೂ ಬಾಕಿಯಿವೆ.",
    "India Meteorological Department": "ಭಾರತೀಯ ಹವಾಮಾನ ಇಲಾಖೆ",
    "Indicates how old the market observations and model input features are.": "ಮಾರುಕಟ್ಟೆ ದಾಖಲೆಗಳು ಮತ್ತು ಮಾದರಿಯ ಒಳಹರಿವಿನ ದತ್ತಾಂಶ ಎಷ್ಟು ಹಳೆಯದು ಎಂಬುದನ್ನು ಸೂಚಿಸುತ್ತದೆ.",
    "Latest Available Mandi Prices": "ಇತ್ತೀಚಿನ ಲಭ್ಯ ಮಂಡಿ ಬೆಲೆಗಳು",
    "Latest available:": "ಇತ್ತೀಚಿನ ಲಭ್ಯ ದಾಖಲೆ:",
    "Latest market observation": "ಇತ್ತೀಚಿನ ಮಾರುಕಟ್ಟೆ ದಾಖಲೆ",
    "Latest model feature date": "ಮಾದರಿಯ ಇತ್ತೀಚಿನ ದತ್ತಾಂಶದ ದಿನಾಂಕ",
    "Live Weather Included": "ಪ್ರಸ್ತುತ ಹವಾಮಾನವನ್ನು ಸೇರಿಸಲಾಗಿದೆ",
    Loading: "ಲೋಡ್ ಆಗುತ್ತಿದೆ",
    "Loading...": "ಲೋಡ್ ಆಗುತ್ತಿದೆ...",
    "Market & Production Data": "ಮಾರುಕಟ್ಟೆ ಮತ್ತು ಉತ್ಪಾದನಾ ದತ್ತಾಂಶ",
    "market analysis sections": "ಮಾರುಕಟ್ಟೆ ವಿಶ್ಲೇಷಣೆ ವಿಭಾಗಗಳು",
    "MARKET DATA": "ಮಾರುಕಟ್ಟೆ ದತ್ತಾಂಶ",
    "Market mappings are provisional. Price currency and measurement units remain unverified. Forecasts are historical demonstrations, not live selling advice.": "ಮಾರುಕಟ್ಟೆಯ ಹೊಂದಾಣಿಕೆಗಳು ತಾತ್ಕಾಲಿಕವಾಗಿವೆ. ಬೆಲೆಯ ಕರೆನ್ಸಿ ಮತ್ತು ಅಳತೆಯ ಘಟಕಗಳನ್ನು ಪರಿಶೀಲಿಸಿಲ್ಲ. ಮುನ್ಸೂಚನೆಗಳು ಹಿಂದಿನ ದತ್ತಾಂಶದ ಪ್ರದರ್ಶನಗಳು; ನೈಜ ಮಾರಾಟದ ಸಲಹೆಯಲ್ಲ.",
    "MARKET OBSERVATIONS": "ಮಾರುಕಟ್ಟೆ ದಾಖಲೆಗಳು",
    "MARKET PRICE": "ಮಾರುಕಟ್ಟೆ ಬೆಲೆ",
    "MARKET PRICE FORECAST": "ಮಾರುಕಟ್ಟೆ ಬೆಲೆ ಮುನ್ಸೂಚನೆ",
    "Market Price Prediction History": "ಮಾರುಕಟ್ಟೆ ಬೆಲೆ ಮುನ್ಸೂಚನೆ ಇತಿಹಾಸ",
    "Market price trend": "ಮಾರುಕಟ್ಟೆ ಬೆಲೆಯ ಪ್ರವೃತ್ತಿ",
    "market prices in": "ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು",
    "Market records": "ಮಾರುಕಟ್ಟೆ ದಾಖಲೆಗಳು",
    "MARKET TREND ANALYTICS": "ಮಾರುಕಟ್ಟೆ ಪ್ರವೃತ್ತಿ ವಿಶ್ಲೇಷಣೆ",
    Modal: "ಮಾದರಿ ಬೆಲೆ",
    "Modal price": "ಮಾದರಿ ಬೆಲೆ",
    "Modal Price": "ಮಾದರಿ ಬೆಲೆ",
    "Modal Price (₹/quintal)": "ಮಾದರಿ ಬೆಲೆ (₹/ಕ್ವಿಂಟಾಲ್)",
    Model: "ಮಾದರಿ",
    "Model outlook for the next four weeks": "ಮುಂದಿನ ನಾಲ್ಕು ವಾರಗಳ ಮಾದರಿ ಮುನ್ಸೂಚನೆ",
    "MODEL TRANSPARENCY": "ಮಾದರಿಯ ಪಾರದರ್ಶಕತೆ",
    Monthly: "ಮಾಸಿಕ",
    "monthly observations · ₹ per dataset unit · historical series ends": "ಮಾಸಿಕ ದಾಖಲೆಗಳು · ದತ್ತಾಂಶದ ಪ್ರತಿ ಘಟಕಕ್ಕೆ ₹ · ಹಿಂದಿನ ಬೆಲೆ ಸರಣಿಯ ಅಂತ್ಯ",
    Name: "ಹೆಸರು",
    "Nearby market results require location access. Distances are straight-line estimates; confirm travel and prices with the market before selling.": "ಹತ್ತಿರದ ಮಾರುಕಟ್ಟೆಗಳನ್ನು ನೋಡಲು ಸ್ಥಳದ ಅನುಮತಿ ಬೇಕು. ದೂರವು ನೇರ ಅಂದಾಜು; ಮಾರಾಟದ ಮೊದಲು ಪ್ರಯಾಣದ ದೂರ ಮತ್ತು ಬೆಲೆಯನ್ನು ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.",
    Next: "ಮುಂದೆ",
    "No matching historical market prices are available for this crop and district.": "ಈ ಬೆಳೆ ಮತ್ತು ಜಿಲ್ಲೆಗೆ ಹಿಂದಿನ ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು ಲಭ್ಯವಿಲ್ಲ.",
    "No matching market prices found.": "ಹೊಂದಾಣಿಕೆಯ ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ.",
    "No matching observations were found. Try another date range.": "ಹೊಂದಾಣಿಕೆಯ ದಾಖಲೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ. ಬೇರೆ ದಿನಾಂಕದ ಅವಧಿಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
    "No supported crops were found.": "ಬೆಂಬಲಿತ ಬೆಳೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ.",
    observations: "ದಾಖಲೆಗಳು",
    of: "ರಲ್ಲಿ",
    "Optional reminder": "ಐಚ್ಛಿಕ ಜ್ಞಾಪನೆ",
    Period: "ಅವಧಿ",
    "PERSONALIZED FOR YOUR FARM": "ನಿಮ್ಮ ಕೃಷಿಗೆ ತಕ್ಕಂತೆ",
    planted: "ನೆಡಲಾಗಿದೆ",
    Previous: "ಹಿಂದೆ",
    "Previous 2 Months Price": "ಹಿಂದಿನ 2 ತಿಂಗಳ ಬೆಲೆ",
    "Previous 3 Months Price": "ಹಿಂದಿನ 3 ತಿಂಗಳ ಬೆಲೆ",
    "Previous Crop Yield Predictions": "ಹಿಂದಿನ ಬೆಳೆ ಇಳುವರಿ ಮುನ್ಸೂಚನೆಗಳು",
    "Previous Month Price": "ಹಿಂದಿನ ತಿಂಗಳ ಬೆಲೆ",
    price: "ಬೆಲೆ",
    "Price Outlook": "ಬೆಲೆ ಮುನ್ಸೂಚನೆ",
    "PRICE SNAPSHOT": "ಬೆಲೆಯ ಸಂಕ್ಷಿಪ್ತ ಚಿತ್ರಣ",
    "prices for": "ಬೆಲೆಗಳು:",
    "Reporting days": "ವರದಿಯಾದ ದಿನಗಳು",
    Reset: "ಮರುಹೊಂದಿಸಿ",
    Search: "ಹುಡುಕಿ",
    "Scheme suggestions for Karnataka farmers": "ಕರ್ನಾಟಕದ ರೈತರಿಗೆ ಯೋಜನೆಗಳ ಸಲಹೆ",
    Showing: "ತೋರಿಸಲಾಗುತ್ತಿದೆ",
    "SMART FARM TOOL": "ಸ್ಮಾರ್ಟ್ ಕೃಷಿ ಸಾಧನ",
    Source: "ಮೂಲ",
    Target: "ಗುರಿ",
    "Test samples": "ಪರೀಕ್ಷಾ ಮಾದರಿಗಳು",
    "Training samples": "ತರಬೇತಿ ಮಾದರಿಗಳು",
    Unavailable: "ಲಭ್ಯವಿಲ್ಲ",
    "Validation samples": "ಪರಿಶೀಲನಾ ಮಾದರಿಗಳು",
    "Verified future harvest prices are currently unavailable. Enter an assumed selling price in the profitability calculator below.": "ಭವಿಷ್ಯದ ಕೊಯ್ಲು ಬೆಲೆಗಳನ್ನು ಈಗ ಪರಿಶೀಲಿಸಿ ನೀಡಲು ಸಾಧ್ಯವಿಲ್ಲ. ಕೆಳಗಿನ ಲಾಭದ ಲೆಕ್ಕಾಚಾರಕ್ಕೆ ಅಂದಾಜು ಮಾರಾಟ ಬೆಲೆ ನಮೂದಿಸಿ.",
    View: "ವೀಕ್ಷಿಸಿ",
    Village: "ಹಳ್ಳಿ",
    "vs. previous available day": "ಹಿಂದಿನ ಲಭ್ಯ ದಿನದೊಂದಿಗೆ ಹೋಲಿಕೆ",
    "YOUR DEVICE": "ನಿಮ್ಮ ಸಾಧನ",
    "YOUR FARM": "ನಿಮ್ಮ ಕೃಷಿ",
    "Crop Yield Prediction Portal": "ಬೆಳೆ ಇಳುವರಿ ಮುನ್ಸೂಚನೆ ಪೋರ್ಟಲ್",
    "crop years · area-weighted tonnes/hectare ·": "ಬೆಳೆ ವರ್ಷಗಳು · ವಿಸ್ತೀರ್ಣ-ತೂಕದ ಟನ್ / ಹೆಕ್ಟೇರ್ ·",
    "kg estimated production": "ಕೆ.ಜಿ. ಅಂದಾಜು ಉತ್ಪಾದನೆ",
    "Land Area (Acres)": "ಜಮೀನಿನ ವಿಸ್ತೀರ್ಣ (ಎಕರೆ)",
    Last: "ಕೊನೆಯ ಪುಟ",
    "Leave empty to use the latest eligible common historical date.": "ಇತ್ತೀಚಿನ ಹೊಂದುವ ಹಿಂದಿನ ದಿನಾಂಕ ಬಳಸಲು ಖಾಲಿ ಬಿಡಿ.",
    Market: "ಮಾರುಕಟ್ಟೆ",
    "Market analysis sections": "ಮಾರುಕಟ್ಟೆ ವಿಶ್ಲೇಷಣೆ ವಿಭಾಗಗಳು",
    "MARKET & PRODUCTION DATA": "ಮಾರುಕಟ್ಟೆ ಮತ್ತು ಉತ್ಪಾದನಾ ದತ್ತಾಂಶ",
    in: "ನಲ್ಲಿ",
    records: "ದಾಖಲೆಗಳು",
    "Target:": "ಗುರಿ:",
    "Test MAPE": "ಪರೀಕ್ಷಾ MAPE",
    "Test WAPE": "ಪರೀಕ್ಷಾ WAPE",
    "MAE": "ಸರಾಸರಿ ಸಂಪೂರ್ಣ ದೋಷ (MAE)",
    "MAPE": "ಸರಾಸರಿ ಶೇಕಡಾವಾರು ದೋಷ (MAPE)",
    "RMSE": "ಸರಾಸರಿ ವರ್ಗಮೂಲ ದೋಷ (RMSE)",
    "WAPE": "ತೂಕದ ಶೇಕಡಾವಾರು ದೋಷ (WAPE)",
    "MAPE and WAPE measure historical prediction errors. Lower values are better. These metrics are not guarantees of future accuracy.": "MAPE ಮತ್ತು WAPE ಹಿಂದಿನ ಮುನ್ಸೂಚನೆಗಳ ದೋಷವನ್ನು ಅಳೆಯುತ್ತವೆ. ಕಡಿಮೆ ಮೌಲ್ಯ ಉತ್ತಮ. ಈ ಅಳತೆಗಳು ಭವಿಷ್ಯದ ನಿಖರತೆಯ ಭರವಸೆಯಲ್ಲ.",
    "A crop year is required to predict yield for these crops.": "ಈ ಬೆಳೆಗಳ ಇಳುವರಿ ಅಂದಾಜಿಸಲು ಬೆಳೆ ವರ್ಷವನ್ನು ನಮೂದಿಸಿ.",
    "A region is required for regional administrators.": "ಪ್ರಾದೇಶಿಕ ನಿರ್ವಾಹಕರಿಗೆ ಒಂದು ಪ್ರದೇಶವನ್ನು ಆಯ್ಕೆಮಾಡಬೇಕು.",
    "Agricultural data not found": "ಕೃಷಿ ಮಾಹಿತಿ ಸಿಗಲಿಲ್ಲ.",
    "An account with this email already exists.": "ಈ ಇಮೇಲ್ ವಿಳಾಸಕ್ಕೆ ಈಗಾಗಲೇ ಖಾತೆ ಇದೆ.",
    "Area lookup request failed.": "ವಿಸ್ತೀರ್ಣ ಹುಡುಕುವ ವಿನಂತಿ ವಿಫಲವಾಗಿದೆ.",
    "Connect to the internet before deleting a synced crop record.": "ಸಿಂಕ್ ಮಾಡಿದ ಬೆಳೆ ದಾಖಲೆಯನ್ನು ಅಳಿಸುವ ಮೊದಲು ಇಂಟರ್ನೆಟ್‌ಗೆ ಸಂಪರ್ಕಿಸಿ.",
    "Crop ID is missing in agricultural data": "ಕೃಷಿ ಮಾಹಿತಿಯಲ್ಲಿ ಬೆಳೆ ID ಇಲ್ಲ.",
    "Crop history record not found.": "ಬೆಳೆ ಇತಿಹಾಸದ ದಾಖಲೆ ಸಿಗಲಿಲ್ಲ.",
    "Crop name cannot be empty": "ಬೆಳೆಯ ಹೆಸರನ್ನು ಖಾಲಿ ಬಿಡಬೇಡಿ.",
    "Crop name cannot be empty.": "ಬೆಳೆಯ ಹೆಸರನ್ನು ಖಾಲಿ ಬಿಡಬೇಡಿ.",
    "Crop name is missing": "ಬೆಳೆಯ ಹೆಸರು ಇಲ್ಲ.",
    "Crop name is missing for the selected crop.": "ಆಯ್ದ ಬೆಳೆಗೆ ಬೆಳೆ ಹೆಸರು ಲಭ್ಯವಿಲ್ಲ.",
    "Crop not found": "ಬೆಳೆ ಸಿಗಲಿಲ್ಲ.",
    "Crop year is missing": "ಬೆಳೆ ವರ್ಷ ಇಲ್ಲ.",
    "Crop year is missing in agricultural data": "ಕೃಷಿ ಮಾಹಿತಿಯಲ್ಲಿ ಬೆಳೆ ವರ್ಷ ಇಲ್ಲ.",
    "Cultivated area is missing": "ಕೃಷಿ ವಿಸ್ತೀರ್ಣದ ಮಾಹಿತಿ ಇಲ್ಲ.",
    "Cultivated area is missing in agricultural data": "ಕೃಷಿ ಮಾಹಿತಿಯಲ್ಲಿ ಕೃಷಿ ವಿಸ್ತೀರ್ಣ ಇಲ್ಲ.",
    "District and season are required.": "ಜಿಲ್ಲೆ ಮತ್ತು ಹಂಗಾಮನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
    "District cannot be empty": "ಜಿಲ್ಲೆಯ ಹೆಸರನ್ನು ಖಾಲಿ ಬಿಡಬೇಡಿ.",
    "District is missing": "ಜಿಲ್ಲೆಯ ಮಾಹಿತಿ ಇಲ್ಲ.",
    "District is missing in agricultural data": "ಕೃಷಿ ಮಾಹಿತಿಯಲ್ಲಿ ಜಿಲ್ಲೆ ಇಲ್ಲ.",
    "District not found.": "ಜಿಲ್ಲೆ ಸಿಗಲಿಲ್ಲ.",
    "Email is already in use by another account.": "ಈ ಇಮೇಲ್ ವಿಳಾಸವನ್ನು ಮತ್ತೊಂದು ಖಾತೆ ಬಳಸುತ್ತಿದೆ.",
    "Failed to fetch historical filters": "ಹಿಂದಿನ ಬೆಲೆಗಳ ಆಯ್ಕೆಗಳನ್ನು ಪಡೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
    "Failed to fetch historical market prices": "ಹಿಂದಿನ ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳನ್ನು ಪಡೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
    "Failed to fetch live market prices": "ಪ್ರಸ್ತುತ ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳನ್ನು ಪಡೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
    "Failed to fetch price summary": "ಬೆಲೆಗಳ ಸಾರಾಂಶವನ್ನು ಪಡೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
    "Failed to fetch states": "ರಾಜ್ಯಗಳ ಪಟ್ಟಿಯನ್ನು ಪಡೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
    "Farm name cannot be empty.": "ಕೃಷಿಯ ಹೆಸರನ್ನು ಖಾಲಿ ಬಿಡಬೇಡಿ.",
    "Farm profile not found.": "ಕೃಷಿ ವಿವರ ಸಿಗಲಿಲ್ಲ.",
    "Incorrect email or password.": "ಇಮೇಲ್ ವಿಳಾಸ ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್ ತಪ್ಪಾಗಿದೆ.",
    "Invalid or expired reset token.": "ಪಾಸ್‌ವರ್ಡ್ ಬದಲಿಸುವ ಲಿಂಕ್ ಅಮಾನ್ಯವಾಗಿದೆ ಅಥವಾ ಅವಧಿ ಮುಗಿದಿದೆ.",
    "Invalid verification token.": "ಪರಿಶೀಲನಾ ಟೋಕನ್ ಅಮಾನ್ಯವಾಗಿದೆ.",
    "Market dataset is currently unavailable.": "ಮಾರುಕಟ್ಟೆ ದತ್ತಾಂಶ ಈಗ ಲಭ್ಯವಿಲ್ಲ.",
    "Market prices are unavailable.": "ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು ಲಭ್ಯವಿಲ್ಲ.",
    "No coordinates were found for the selected taluk.": "ಆಯ್ದ ತಾಲ್ಲೂಕಿನ ಸ್ಥಳ ನಿರ್ದೇಶಾಂಕಗಳು ಸಿಗಲಿಲ್ಲ.",
    "No crops found in crop_table": "ಬೆಳೆಗಳ ಪಟ್ಟಿ ಸಿಗಲಿಲ್ಲ.",
    "Only administrators can change an assigned staff region.": "ನಿಗದಿಪಡಿಸಿದ ಸಿಬ್ಬಂದಿ ಪ್ರದೇಶವನ್ನು ನಿರ್ವಾಹಕರು ಮಾತ್ರ ಬದಲಾಯಿಸಬಹುದು.",
    "Password reset email is not configured correctly.": "ಪಾಸ್‌ವರ್ಡ್ ಮರುಹೊಂದಿಸುವ ಇಮೇಲ್ ವ್ಯವಸ್ಥೆ ಸರಿಯಾಗಿ ಸಿದ್ಧವಾಗಿಲ್ಲ.",
    "Password reset email is not configured. Contact the administrator.": "ಪಾಸ್‌ವರ್ಡ್ ಮರುಹೊಂದಿಸುವ ಇಮೇಲ್ ವ್ಯವಸ್ಥೆ ಸಿದ್ಧವಾಗಿಲ್ಲ. ನಿರ್ವಾಹಕರನ್ನು ಸಂಪರ್ಕಿಸಿ.",
    "Prediction record not found.": "ಮುನ್ಸೂಚನೆ ದಾಖಲೆ ಸಿಗಲಿಲ್ಲ.",
    "Provide at least one farm field to update.": "ನವೀಕರಿಸಲು ಕನಿಷ್ಠ ಒಂದು ಕೃಷಿ ವಿವರವನ್ನು ನೀಡಿ.",
    "Recommendation failed.": "ಶಿಫಾರಸು ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
    "Recommendation model is unavailable.": "ಶಿಫಾರಸು ಮಾದರಿ ಲಭ್ಯವಿಲ್ಲ.",
    "Role must be farmer, regional_admin, or admin.": "ಪಾತ್ರವು ರೈತ, ಪ್ರಾದೇಶಿಕ ನಿರ್ವಾಹಕ ಅಥವಾ ನಿರ್ವಾಹಕರಾಗಿರಬೇಕು.",
    "Saved calendar tasks are invalid.": "ಉಳಿಸಿದ ಕೃಷಿ ಕಾರ್ಯಗಳ ಮಾಹಿತಿ ಸರಿಯಾಗಿಲ್ಲ.",
    "Saved reports have an invalid format.": "ಉಳಿಸಿದ ವರದಿಯ ಸ್ವರೂಪ ಸರಿಯಾಗಿಲ್ಲ.",
    "Season is missing": "ಹಂಗಾಮಿನ ಮಾಹಿತಿ ಇಲ್ಲ.",
    "Season is missing in agricultural data": "ಕೃಷಿ ಮಾಹಿತಿಯಲ್ಲಿ ಹಂಗಾಮು ಇಲ್ಲ.",
    "Select a supported Karnataka district.": "ಬೆಂಬಲಿತ ಕರ್ನಾಟಕ ಜಿಲ್ಲೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
    "Sharing is not supported by this browser.": "ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಹಂಚಿಕೊಳ್ಳುವ ಸೌಲಭ್ಯ ಇಲ್ಲ.",
    "Sign in before saving an offline crop record.": "ಆಫ್‌ಲೈನ್ ಬೆಳೆ ದಾಖಲೆಯನ್ನು ಉಳಿಸಲು ಮೊದಲು ಖಾತೆಗೆ ಪ್ರವೇಶಿಸಿ.",
    "The last administrator cannot be demoted.": "ಕೊನೆಯ ನಿರ್ವಾಹಕರ ಅಧಿಕಾರವನ್ನು ತೆಗೆದುಹಾಕಲು ಸಾಧ್ಯವಿಲ್ಲ.",
    "The server returned an invalid response.": "ಸರ್ವರ್‌ನಿಂದ ಸರಿಯಾದ ಪ್ರತಿಕ್ರಿಯೆ ಬಂದಿಲ್ಲ.",
    "Unable to delete prediction record.": "ಮುನ್ಸೂಚನೆ ದಾಖಲೆಯನ್ನು ಅಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
    "Unable to determine the current location.": "ಪ್ರಸ್ತುತ ಸ್ಥಳವನ್ನು ಕಂಡುಹಿಡಿಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
    "Unable to generate market price insight.": "ಮಾರುಕಟ್ಟೆ ಬೆಲೆ ಮಾಹಿತಿ ಸಿದ್ಧಪಡಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
    "Unable to generate price forecast": "ಬೆಲೆ ಮುನ್ಸೂಚನೆ ಸಿದ್ಧಪಡಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
    "Unable to load districts from the Karnataka weather dataset": "ಕರ್ನಾಟಕ ಹವಾಮಾನ ದತ್ತಾಂಶದಿಂದ ಜಿಲ್ಲೆಗಳ ಪಟ್ಟಿಯನ್ನು ಪಡೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
    "Unable to load historical crop prices.": "ಹಿಂದಿನ ಬೆಳೆ ಬೆಲೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
    "Unable to load historical district yields.": "ಹಿಂದಿನ ಜಿಲ್ಲಾವಾರು ಇಳುವರಿಯನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
    "Unable to load prediction history.": "ಮುನ್ಸೂಚನೆ ಇತಿಹಾಸವನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
    "Unable to load short-range or seasonal weather outlooks.": "ಅಲ್ಪಾವಧಿಯ ಅಥವಾ ಋತುಮಾನದ ಹವಾಮಾನ ಮುನ್ಸೂಚನೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
    "Unable to load supported Karnataka districts.": "ಬೆಂಬಲಿತ ಕರ್ನಾಟಕ ಜಿಲ್ಲೆಗಳ ಪಟ್ಟಿಯನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
    "Unable to locate the selected taluk.": "ಆಯ್ದ ತಾಲ್ಲೂಕನ್ನು ಪತ್ತೆಹಚ್ಚಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
    "Unable to retrieve market information.": "ಮಾರುಕಟ್ಟೆ ಮಾಹಿತಿಯನ್ನು ಪಡೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
    "Unable to save prediction history.": "ಮುನ್ಸೂಚನೆ ಇತಿಹಾಸವನ್ನು ಉಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
    "Unable to send the password reset email. Please try again later.": "ಪಾಸ್‌ವರ್ಡ್ ಮರುಹೊಂದಿಸುವ ಇಮೇಲ್ ಕಳುಹಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಸ್ವಲ್ಪ ಸಮಯದ ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
    "User not found.": "ಬಳಕೆದಾರರ ಮಾಹಿತಿ ಸಿಗಲಿಲ್ಲ.",
    "Verification token has expired.": "ಪರಿಶೀಲನಾ ಟೋಕನ್‌ನ ಅವಧಿ ಮುಗಿದಿದೆ.",
    "You cannot remove your own administrator role.": "ನಿಮ್ಮ ನಿರ್ವಾಹಕ ಪಾತ್ರವನ್ನು ನೀವೇ ತೆಗೆದುಹಾಕಲು ಸಾಧ್ಯವಿಲ್ಲ.",
    "Your account does not have an assigned region.": "ನಿಮ್ಮ ಖಾತೆಗೆ ಯಾವುದೇ ಪ್ರದೇಶವನ್ನು ನಿಗದಿಪಡಿಸಿಲ್ಲ.",
    "For daily charts, select a maximum date range of 367 calendar days.": "ದೈನಂದಿನ ಚಾರ್ಟ್‌ಗಳಿಗೆ ಗರಿಷ್ಠ 367 ದಿನಗಳ ಅವಧಿಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
    "Geolocation is not supported by your browser.": "ನಿಮ್ಮ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಸ್ಥಳ ಪತ್ತೆ ಸೌಲಭ್ಯ ಇಲ್ಲ.",
    "Location detection is not supported by your browser.": "ನಿಮ್ಮ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಸ್ಥಳ ಪತ್ತೆ ಸೌಲಭ್ಯ ಇಲ್ಲ.",
    "Location is not supported by this browser.": "ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಸ್ಥಳ ಪತ್ತೆ ಸೌಲಭ್ಯ ಇಲ್ಲ.",
    "Location is not supported.": "ಸ್ಥಳ ಪತ್ತೆ ಸೌಲಭ್ಯ ಲಭ್ಯವಿಲ್ಲ.",
    "Please select both start and end dates.": "ಪ್ರಾರಂಭ ಮತ್ತು ಮುಕ್ತಾಯ ದಿನಾಂಕಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
    "Select a supported district and season.": "ಬೆಂಬಲಿತ ಜಿಲ್ಲೆ ಮತ್ತು ಹಂಗಾಮನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
    "Start date cannot be later than end date.": "ಪ್ರಾರಂಭ ದಿನಾಂಕವು ಮುಕ್ತಾಯ ದಿನಾಂಕದ ನಂತರ ಇರಬಾರದು.",
    "Start date must be earlier than or equal to end date.": "ಪ್ರಾರಂಭ ದಿನಾಂಕವು ಮುಕ್ತಾಯ ದಿನಾಂಕಕ್ಕಿಂತ ಹಿಂದಿನದು ಅಥವಾ ಅದೇ ಆಗಿರಬೇಕು.",
    "Unable to access your current location.": "ನಿಮ್ಮ ಪ್ರಸ್ತುತ ಸ್ಥಳವನ್ನು ಪಡೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
    "Unable to determine the nearby area. Select a district manually.": "ಹತ್ತಿರದ ಪ್ರದೇಶವನ್ನು ಪತ್ತೆಹಚ್ಚಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಜಿಲ್ಲೆಯನ್ನು ಕೈಯಾರೆ ಆಯ್ಕೆಮಾಡಿ.",
    "Unable to load historical market prices.": "ಹಿಂದಿನ ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
    "Unable to load live market prices.": "ಪ್ರಸ್ತುತ ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
    "Using this device's last signed-in profile while offline. Reconnect to verify your account.": "ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿ ಈ ಸಾಧನದ ಕೊನೆಯದಾಗಿ ಬಳಸಿದ ಖಾತೆಯನ್ನು ತೋರಿಸಲಾಗುತ್ತಿದೆ. ಖಾತೆ ಪರಿಶೀಲಿಸಲು ಮತ್ತೆ ಇಂಟರ್ನೆಟ್‌ಗೆ ಸಂಪರ್ಕಿಸಿ.",
  },
  hi: {
    "AgriPredict | Smart Agriculture Platform":
      "AgriPredict | स्मार्ट कृषि मंच",
    "SMART AGRICULTURE": "स्मार्ट कृषि",
    "SMART AGRICULTURE PORTAL": "स्मार्ट कृषि पोर्टल",
    "Welcome to AgriPredict": "AgriPredict में आपका स्वागत है",
    "Explore smart farming tools, crop insights, and market information.":
      "स्मार्ट खेती के टूल, फसल की जानकारी और बाज़ार की जानकारी देखें।",
    "Grow smarter. Harvest better.": "समझदारी से उगाएँ। बेहतर फसल पाएँ।",
    "Grow smarter.": "समझदारी से उगाएँ।",
    "Harvest better.": "बेहतर फसल पाएँ।",
    "Plan your next crop with farm insights, production estimates, and current market information.":
      "खेती की जानकारी, उत्पादन के अनुमान और बाज़ार की मौजूदा जानकारी से अगली फसल की योजना बनाएँ।",
    "Start Farming Plan": "खेती की योजना शुरू करें",
    "Farm overview": "खेत का विवरण",
    "Registered farms": "पंजीकृत खेत",
    "Registered farmland": "पंजीकृत कृषि भूमि",
    "Saved predictions": "सहेजे गए पूर्वानुमान",
    "Explore smart farming": "स्मार्ट खेती देखें",
    "YOUR NEXT STEP": "आपका अगला कदम",
    "Choose a tool to support your next farm decision.":
      "खेती के अगले निर्णय में मदद के लिए कोई टूल चुनें।",
    "Explore crops suited to your district and growing season.":
      "अपने ज़िले और फसल के मौसम के अनुकूल फसलें देखें।",
    "Estimate production using historical district records.":
      "ज़िले के पुराने रिकॉर्ड से उत्पादन का अनुमान लगाएँ।",
    "Compare mandi prices and review market trends.":
      "मंडी के भावों की तुलना करें और बाज़ार के रुझान देखें।",
    "Open tool": "टूल खोलें",
    "Local weather": "स्थानीय मौसम",
    "Weather information is unavailable right now.":
      "मौसम की जानकारी अभी उपलब्ध नहीं है।",
    "View Forecast": "पूर्वानुमान देखें",
    "AgriPredict · Smart Agriculture Prediction Platform":
      "AgriPredict · स्मार्ट कृषि पूर्वानुमान मंच",
    "Switch to dark mode": "डार्क मोड पर जाएँ",
    "Switch to light mode": "लाइट मोड पर जाएँ",
    "Crop Yield & Market Price Prediction Portal":
      "फसल उपज और बाज़ार मूल्य पूर्वानुमान पोर्टल",
    "← Back to dashboard": "← डैशबोर्ड पर वापस जाएँ",
    "CREATE YOUR ACCOUNT": "अपना खाता बनाएँ",
    "ACCOUNT RECOVERY": "खाता पुनर्प्राप्ति",
    "WELCOME TO AGRIPREDICT": "AGRIPREDICT में आपका स्वागत है",
    "Start growing smarter": "समझदारी से खेती शुरू करें",
    "Forgot your password?": "पासवर्ड भूल गए?",
    "Choose a new password": "नया पासवर्ड चुनें",
    "Welcome back": "वापस स्वागत है",
    "Create your farmer account to save predictions and farm records.":
      "पूर्वानुमान और खेत के रिकॉर्ड सहेजने के लिए किसान खाता बनाएँ।",
    "Enter your account email and we’ll send a secure reset link.":
      "अपने खाते का ईमेल दर्ज करें; हम सुरक्षित रीसेट लिंक भेजेंगे।",
    "Your secure reset link is ready. Set a new password below.":
      "आपका सुरक्षित रीसेट लिंक तैयार है। नीचे नया पासवर्ड बनाएँ।",
    "Sign in to pick up where you left off.":
      "जहाँ छोड़ा था वहाँ से जारी रखने के लिए साइन इन करें।",
    "Account access": "खाता एक्सेस",
    "Full name": "पूरा नाम",
    "Your full name": "आपका पूरा नाम",
    "Email address": "ईमेल पता",
    "New password": "नया पासवर्ड",
    Password: "पासवर्ड",
    "At least 6 characters": "कम से कम 6 अक्षर",
    "Enter your password": "अपना पासवर्ड दर्ज करें",
    "Hide password": "पासवर्ड छिपाएँ",
    "Show password": "पासवर्ड दिखाएँ",
    Hide: "छिपाएँ",
    Show: "दिखाएँ",
    "Phone number": "फ़ोन नंबर",
    Optional: "वैकल्पिक",
    "Your phone number": "आपका फ़ोन नंबर",
    Region: "क्षेत्र",
    "District or region": "ज़िला या क्षेत्र",
    "Forgot password?": "पासवर्ड भूल गए?",
    "Please wait...": "कृपया प्रतीक्षा करें...",
    "Create farmer account": "किसान खाता बनाएँ",
    "Send reset link": "रीसेट लिंक भेजें",
    "Reset password": "पासवर्ड रीसेट करें",
    "GROW WITH CONFIDENCE": "आत्मविश्वास से खेती करें",
    "Better decisions": "बेहतर निर्णय",
    "start at the farm.": "खेत से शुरू होते हैं।",
    "Keep your farm records close and turn trusted agricultural insights into your next growing season.":
      "अपने खेत के रिकॉर्ड सँभालें और भरोसेमंद कृषि जानकारी से अगले मौसम की योजना बनाएँ।",
    "Yield insights · Market forecasts · Your farm history":
      "उपज की जानकारी · बाज़ार पूर्वानुमान · आपके खेत का इतिहास",
    Dashboard: "डैशबोर्ड",
    Overview: "अवलोकन",
    "Smart Farming": "स्मार्ट खेती",
    "Farmer Services": "किसान सेवाएँ",
    Management: "प्रबंधन",
    "Intelligent Farm Planner": "स्मार्ट कृषि योजनाकार",
    "Crop Recommendation": "फसल की सिफ़ारिश",
    "Crop Yield Prediction": "फसल उपज का पूर्वानुमान",
    "Market Price Analysis": "बाज़ार मूल्य विश्लेषण",
    "Weather Information": "मौसम की जानकारी",
    "Nearby Mandis": "नज़दीकी मंडियाँ",
    "Farming Calendar": "खेती का कैलेंडर",
    "Government Schemes": "सरकारी योजनाएँ",
    "Prediction History": "पूर्वानुमान इतिहास",
    "Advanced Crop Recommendation": "उन्नत फसल सिफ़ारिश",
    "Explore crops supported by your district's agricultural history and selected season.":
      "अपने जिले के कृषि इतिहास और चुने हुए मौसम के अनुसार उपयुक्त फसलें देखें।",
    District: "ज़िला",
    "Select district": "ज़िला चुनें",
    "Agricultural Season": "कृषि मौसम",
    "Select season": "मौसम चुनें",
    "Farm Area (Acres)": "खेत का क्षेत्रफल (एकड़)",
    "Crop Year": "फसल वर्ष",
    "Generate Recommendations": "सिफ़ारिशें बनाएँ",
    "Loading options...": "विकल्प लोड हो रहे हैं...",
    "Analysing crops...": "फसलों का विश्लेषण हो रहा है...",
    "Select a district and season.": "ज़िला और मौसम चुनें।",
    "Enter a valid farm area.": "खेत का मान्य क्षेत्रफल दर्ज करें।",
    "Enter a valid crop year.": "फसल का मान्य वर्ष दर्ज करें।",
    "Recommendation Results": "सिफ़ारिश के परिणाम",
    "No recommendations available.": "कोई सिफ़ारिश उपलब्ध नहीं है।",
    "Change language": "भाषा बदलें",
    "Choose language": "भाषा चुनें",
    "Primary navigation": "मुख्य नेविगेशन",
    "Smart Agriculture Platform": "स्मार्ट कृषि मंच",
    "Your profile": "आपकी प्रोफ़ाइल",
    "Offline mode": "ऑफ़लाइन मोड",
    Online: "ऑनलाइन",
    "Profile settings": "प्रोफ़ाइल सेटिंग",
    "Install AgriPredict": "AgriPredict इंस्टॉल करें",
    Logout: "लॉग आउट",
    "Sign in": "साइन इन",
    "Create account": "खाता बनाएँ",
    Light: "लाइट",
    Dark: "डार्क",
    Profile: "प्रोफ़ाइल",
    "User profile": "उपयोगकर्ता प्रोफ़ाइल",
    "Account center": "खाता केंद्र",
    "Farm profiles": "खेत की प्रोफ़ाइल",
    "Crop records": "फसल के रिकॉर्ड",
    "Account status": "खाते की स्थिति",
    "Email verified": "ईमेल सत्यापित",
    "Email pending": "ईमेल सत्यापन बाकी",
    "Historical yield by district": "ज़िले के अनुसार पिछली उपज",
    "Filter yield history by district, crop, and season.":
      "उपज इतिहास को ज़िला, फसल और मौसम के अनुसार छाँटें।",
    "Historical mandi prices": "मंडी के पुराने भाव",
    "Latest market prices": "बाज़ार के नवीनतम भाव",
    "Market Price": "बाज़ार मूल्य",
    "Crop Yield": "फसल उपज",
    "Farm Area": "खेत का क्षेत्रफल",
    Acres: "एकड़",
    acre: "एकड़",
    "Current location": "वर्तमान स्थान",
    "Loading profile...": "प्रोफ़ाइल लोड हो रही है...",
    "Loading dashboard...": "डैशबोर्ड लोड हो रहा है...",
    "No data available": "कोई जानकारी उपलब्ध नहीं है",
    "No records found": "कोई रिकॉर्ड नहीं मिला",
    "Save changes": "बदलाव सहेजें",
    "Add farm": "खेत जोड़ें",
    "Add crop record": "फसल रिकॉर्ड जोड़ें",
    "Delete record": "रिकॉर्ड हटाएँ",
    "View details": "विवरण देखें",
    "Search markets": "बाज़ार खोजें",
    "Your current location": "आपका वर्तमान स्थान",
    "Unable to load options.": "विकल्प लोड नहीं हो सके।",
    "Unable to generate recommendations.": "सिफ़ारिशें नहीं बनाई जा सकीं।",
    "Failed to generate recommendations.": "सिफ़ारिशें बनाने में विफल।",
  },
};

const cropTranslations = {
  kn: {
    "arcanut processed": "ಸಂಸ್ಕರಿಸಿದ ಅಡಿಕೆ",
    "atcanut raw": "ಹಸಿ ಅಡಿಕೆ",
    brinjal: "ಬದನೆಕಾಯಿ",
    cashewnut: "ಗೋಡಂಬಿ",
    "cashewnut processed": "ಸಂಸ್ಕರಿಸಿದ ಗೋಡಂಬಿ",
    "cashewnut raw": "ಹಸಿ ಗೋಡಂಬಿ",
    "citrus fruit": "ನಿಂಬೆ ಜಾತಿಯ ಹಣ್ಣುಗಳು",
    "dry ginger": "ಒಣ ಶುಂಠಿ",
    grapes: "ದ್ರಾಕ್ಷಿ",
    "other cereals": "ಇತರೆ ಧಾನ್ಯಗಳು",
    "other fresh fruits": "ಇತರೆ ತಾಜಾ ಹಣ್ಣುಗಳು",
    papaya: "ಪಪ್ಪಾಯಿ",
    "pome fruit": "ಸೇಬು ಮತ್ತು ಪೇರಳೆ ಜಾತಿಯ ಹಣ್ಣುಗಳು",
    rice: "ಅಕ್ಕಿ",
    paddy: "ಭತ್ತ",
    "arhar/tur": "ತೊಗರಿ",
    maize: "ಮೆಕ್ಕೆಜೋಳ",
    corn: "ಮೆಕ್ಕೆಜೋಳ",
    ragi: "ರಾಗಿ",
    "finger millet": "ರಾಗಿ",
    jowar: "ಜೋಳ",
    sorghum: "ಜೋಳ",
    bajra: "ಸಜ್ಜೆ",
    "pearl millet": "ಸಜ್ಜೆ",
    wheat: "ಗೋಧಿ",
    cardamom: "ಏಲಕ್ಕಿ",
    coriander: "ಕೊತ್ತಂಬರಿ",
    cotton: "ಹತ್ತಿ",
    sugarcane: "ಕಬ್ಬು",
    groundnut: "ಕಡಲೆಕಾಯಿ",
    "ground nut": "ಕಡಲೆಕಾಯಿ",
    arecanut: "ಅಡಿಕೆ",
    "black pepper": "ಕಾಳುಮೆಣಸು",
    sunflower: "ಸೂರ್ಯಕಾಂತಿ",
    "sunflower seed": "ಸೂರ್ಯಕಾಂತಿ ಬೀಜ",
    "dry chillies": "ಒಣ ಮೆಣಸಿನಕಾಯಿ",
    garlic: "ಬೆಳ್ಳುಳ್ಳಿ",
    ginger: "ಶುಂಠಿ",
    "cotton(lint)": "ಹತ್ತಿ",
    betelnut: "ಅಡಿಕೆ",
    supari: "ಅಡಿಕೆ",
    cumbu: "ಸಜ್ಜೆ",
    "horse-gram": "ಹುರುಳಿ",
    "moong(green gram)": "ಹೆಸರುಕಾಳು",
    "peas & beans (pulses)": "ಬಟಾಣಿ ಮತ್ತು ಬೀನ್ಸ್ (ದ್ವಿದಳ ಧಾನ್ಯಗಳು)",
    "rapeseed &mustard": "ಸಾಸಿವೆ",
    soyabean: "ಸೋಯಾಬೀನ್",
    turmeric: "ಅರಿಶಿನ",
    urad: "ಉದ್ದು",
    tur: "ತೊಗರಿ",
    "red gram": "ತೊಗರಿ",
    chickpea: "ಕಡಲೆ",
    gram: "ಕಡಲೆ",
    soybean: "ಸೋಯಾಬೀನ್",
    tomato: "ಟೊಮೇಟೊ",
    onion: "ಈರುಳ್ಳಿ",
    potato: "ಆಲೂಗಡ್ಡೆ",
    banana: "ಬಾಳೆಹಣ್ಣು",
    coconut: "ತೆಂಗಿನಕಾಯಿ",
    mango: "ಮಾವು",
    cowpea: "ಅಲಸಂದೆ",
    "moong green gram": "ಹೆಸರುಕಾಳು",
    "black gram": "ಉದ್ದಿನಕಾಳು",
    "bengal gram": "ಕಡಲೆ",
    "green gram": "ಹೆಸರುಕಾಳು",
    "peas and beans pulses": "ಬಟಾಣಿ ಮತ್ತು ಬೀನ್ಸ್",
    "other kharif pulses": "ಇತರೆ ಖಾರಿಫ್ ದ್ವಿದಳ ಧಾನ್ಯಗಳು",
    "other rabi pulses": "ಇತರೆ ರಬಿ ದ್ವಿದಳ ಧಾನ್ಯಗಳು",
    "rapeseed and mustard": "ಸಾಸಿವೆ",
    "niger seed": "ಗುರೆಳ್ಳು",
    mesta: "ಮೆಸ್ಟಾ",
    linseed: "ಅಗಸೆ",
    "castor seed": "ಹರಳು",
    "small millets": "ಸಣ್ಣ ಸಿರಿಧಾನ್ಯಗಳು",
    "sweet potato": "ಸಿಹಿ ಗೆಣಸು",
    tapioca: "ಮರಗೆಣಸು",
    tobacco: "ತಂಬಾಕು",
    sannhamp: "ಸಣಬು",
    sesamum: "ಎಳ್ಳು",
    safflower: "ಕುಸುಬೆ",
    "cotton lint": "ಹತ್ತಿ",
    "horse gram": "ಹುರುಳಿ",
    "ground nut seed": "ಕಡಲೆಕಾಯಿ",
  },
  hi: {
    rice: "चावल",
    paddy: "धान",
    "arhar/tur": "अरहर/तूर",
    maize: "मक्का",
    corn: "मक्का",
    ragi: "रागी",
    "finger millet": "रागी",
    jowar: "ज्वार",
    sorghum: "ज्वार",
    bajra: "बाजरा",
    "pearl millet": "बाजरा",
    wheat: "गेहूँ",
    cardamom: "इलायची",
    "castor seed": "अरंडी बीज",
    coriander: "धनिया",
    cotton: "कपास",
    sugarcane: "गन्ना",
    groundnut: "मूँगफली",
    "ground nut": "मूँगफली",
    arecanut: "सुपारी",
    "black pepper": "काली मिर्च",
    sunflower: "सूरजमुखी",
    "sunflower seed": "सूरजमुखी के बीज",
    "dry chillies": "सूखी मिर्च",
    garlic: "लहसुन",
    ginger: "अदरक",
    "cotton(lint)": "कपास",
    betelnut: "सुपारी",
    supari: "सुपारी",
    cumbu: "बाजरा",
    "horse-gram": "कुल्थी",
    linseed: "अलसी",
    mesta: "मेस्टा",
    "moong(green gram)": "मूँग (हरी दाल)",
    "niger seed": "रामतिल",
    "other kharif pulses": "अन्य खरीफ़ दलहन",
    "other rabi pulses": "अन्य रबी दलहन",
    "peas & beans (pulses)": "मटर और फलियाँ (दलहन)",
    "rapeseed &mustard": "सरसों",
    safflower: "कुसुम",
    sannhamp: "सनई",
    sesamum: "तिल",
    "small millets": "छोटे मिलेट",
    soyabean: "सोयाबीन",
    "sweet potato": "शकरकंद",
    tapioca: "टैपिओका",
    tobacco: "तंबाकू",
    turmeric: "हल्दी",
    urad: "उड़द",
    tur: "अरहर",
    "red gram": "अरहर",
    chickpea: "चना",
    gram: "चना",
    soybean: "सोयाबीन",
    tomato: "टमाटर",
    onion: "प्याज़",
    potato: "आलू",
    banana: "केला",
    coconut: "नारियल",
  },
};

const marketCommodityTranslations = {
  kn: {
    "alasande gram": "ಅಲಸಂದೆ ಕಾಳು",
    alsandikai: "ಅಲಸಂದೆಕಾಯಿ",
    antawala: "ಅಂಟುವಾಳದ ಬೀಜ",
    apple: "ಸೇಬು",
    "arhar dal tur dal": "ತೊಗರಿ ಬೇಳೆ",
    ashgourd: "ಬೂದು ಕುಂಬಳಕಾಯಿ",
    astera: "ಆಸ್ಟರ್ ಹೂವು",
    "avare dal": "ಅವರೆ ಬೇಳೆ",
    "bajra pearl millet/cumbu": "ಸಜ್ಜೆ",
    bamboo: "ಬಿದಿರು",
    "banana - green": "ಹಸಿ ಬಾಳೆಹಣ್ಣು",
    "barley jau": "ಬಾರ್ಲಿ",
    beans: "ಬೀನ್ಸ್",
    "beaten rice": "ಅವಲಕ್ಕಿ",
    beetroot: "ಬೀಟ್ರೂಟ್",
    "bengal gram dal chana dal": "ಕಡಲೆ ಬೇಳೆ",
    "betal leaves": "ವೀಳ್ಯದೆಲೆ",
    "big gram": "ದೊಡ್ಡ ಕಡಲೆ",
    "bitter gourd": "ಹಾಗಲಕಾಯಿ",
    "black gram dal urd dal": "ಉದ್ದಿನ ಬೇಳೆ",
    borehannu: "ಬೋರೆಹಣ್ಣು",
    "bottle gourd": "ಸೊರೆಕಾಯಿ",
    brinjal: "ಬದನೆಕಾಯಿ",
    bull: "ಹೋರಿ",
    bullar: "ಎತ್ತು",
    "bunch beans": "ಗುಚ್ಛ ಬೀನ್ಸ್",
    butter: "ಬೆಣ್ಣೆ",
    cabbage: "ಎಲೆಕೋಸು",
    calf: "ಕರು",
    cane: "ಕಬ್ಬು",
    capsicum: "ದೊಣ್ಣೆ ಮೆಣಸಿನಕಾಯಿ",
    cardamoms: "ಏಲಕ್ಕಿ",
    carrot: "ಕ್ಯಾರೆಟ್",
    cashewnuts: "ಗೋಡಂಬಿ",
    cauliflower: "ಹೂಕೋಸು",
    chakotha: "ಚಕೋತ ಸೊಪ್ಪು",
    "chapparad avare": "ಚಪ್ಪರದ ಅವರೆ",
    "chennangi whole": "ಚೆನ್ನಂಗಿ ಕಾಳು",
    "chennangi dal": "ಚೆನ್ನಂಗಿ ಬೇಳೆ",
    "chikoos sapota": "ಸಪೋಟ",
    "chili red": "ಕೆಂಪು ಮೆಣಸಿನಕಾಯಿ",
    "chilly capsicum": "ಮೆಣಸಿನಕಾಯಿ",
    "chrysanthemum loose": "ಸೇವಂತಿಗೆ ಹೂವು",
    "cluster beans": "ಗೋರಿಕಾಯಿ",
    "coconut seed": "ತೆಂಗಿನ ಬೀಜ",
    copra: "ಒಣ ತೆಂಗಿನಕಾಯಿ",
    "coriander leaves": "ಕೊತ್ತಂಬರಿ ಸೊಪ್ಪು",
    "corriander seed": "ಕೊತ್ತಂಬರಿ ಬೀಜ",
    "cotton seed": "ಹತ್ತಿ ಬೀಜ",
    cow: "ಹಸು",
    "cowpea lobia/karamani": "ಅಲಸಂದೆ ಕಾಳು",
    "cowpea veg": "ಅಲಸಂದೆಕಾಯಿ",
    cucumber: "ಸೌತೆಕಾಯಿ",
    "cummin seed jeera": "ಜೀರಿಗೆ",
    "dal avare": "ಅವರೆ ಬೇಳೆ",
    drumstick: "ನುಗ್ಗೆಕಾಯಿ",
    "dry grapes": "ಒಣ ದ್ರಾಕ್ಷಿ",
    "duster beans": "ಗುಚ್ಛ ಬೀನ್ಸ್",
    "elephant yam suran": "ಸುವರ್ಣ ಗೆಡ್ಡೆ",
    "field pea": "ಹೊಲದ ಬಟಾಣಿ",
    firewood: "ಉರುವಲು",
    fish: "ಮೀನು",
    "foxtail millet navane": "ನವಣೆ",
    "gingelly oil": "ಎಳ್ಳೆಣ್ಣೆ",
    "ginger dry": "ಒಣ ಶುಂಠಿ",
    "ginger green": "ಹಸಿ ಶುಂಠಿ",
    goat: "ಮೇಕೆ",
    grapes: "ದ್ರಾಕ್ಷಿ",
    "green avare w": "ಹಸಿ ಅವರೆಕಾಳು",
    "green chilli": "ಹಸಿ ಮೆಣಸಿನಕಾಯಿ",
    "green gram dal moong dal": "ಹೆಸರು ಬೇಳೆ",
    "green peas": "ಹಸಿ ಬಟಾಣಿ",
    guar: "ಗ್ವಾರ್",
    guava: "ಪೇರಲಹಣ್ಣು",
    gurellu: "ಗುರೆಳ್ಳು",
    haralekai: "ಹರಳೇಕಾಯಿ",
    "he buffalo": "ಗಂಡು ಎಮ್ಮೆ",
    "hippe seed": "ಹಿಪ್ಪೆ ಬೀಜ",
    "honge seed": "ಹೊಂಗೆ ಬೀಜ",
    "hybrid cumbu": "ಸಂಕರ ಸಜ್ಜೆ",
    "isabgul psyllium": "ಇಸಬ್ಗೋಲ್",
    "jack fruit": "ಹಲಸಿನ ಹಣ್ಣು",
    jaggery: "ಬೆಲ್ಲ",
    jute: "ಸೆಣಬು",
    kakada: "ಕಾಕಡ ಹೂವು",
    kankambra: "ಕನಕಾಂಬರ ಹೂವು",
    "karbuja musk melon": "ಖರ್ಬೂಜ",
    kinnow: "ಕಿನ್ನೋ ಕಿತ್ತಳೆ",
    "knool khol": "ಗೆಡ್ಡೆ ಕೋಸು",
    "kulthi horse gram": "ಹುರಳಿ ಕಾಳು",
    "ladies finger": "ಬೆಂಡೆಕಾಯಿ",
    "lady's finger": "ಬೆಂಡೆಕಾಯಿ",
    "lak teora": "ಲಖ್ ಕಾಳು",
    "leafy vegetable": "ಸೊಪ್ಪು",
    lemon: "ನಿಂಬೆಹಣ್ಣು",
    "lentil masur whole": "ಮಸೂರ ಕಾಳು",
    lime: "ನಿಂಬೆ",
    lint: "ಹತ್ತಿ ನಾರು",
    "little gourd kundru": "ತೊಂಡೆಕಾಯಿ",
    "long melon kakri": "ಕಾಕಡಿ",
    mahua: "ಮಹುವಾ ಹೂವು",
    "mahua seed hippe seed": "ಮಹುವಾ ಬೀಜ",
    "maida atta": "ಮೈದಾ ಹಿಟ್ಟು",
    "mango raw-ripe": "ಹಸಿ ಅಥವಾ ಹಣ್ಣಾದ ಮಾವು",
    maragensu: "ಮರಗೆಣಸು",
    marasebu: "ಪೇರಳೆ",
    "marigold calcutta": "ಚೆಂಡುಹೂವು",
    "masur dal": "ಮಸೂರ ಬೇಳೆ",
    mataki: "ಮಟಕಿ ಕಾಳು",
    "methi leaves": "ಮೆಂತ್ಯ ಸೊಪ್ಪು",
    "methi seeds": "ಮೆಂತ್ಯ ಬೀಜ",
    millets: "ಸಿರಿಧಾನ್ಯಗಳು",
    "moath dal code 258": "ಮೋತ್ ಬೇಳೆ",
    "moath dal code 95": "ಮೋತ್ ಬೇಳೆ",
    "mousambi sweet lime": "ಮೂಸಂಬಿ",
    mustard: "ಸಾಸಿವೆ",
    "neem seed": "ಬೇವಿನ ಬೀಜ",
    "niger seed ramtil": "ಗುರೆಳ್ಳು ಬೀಜ",
    "onion green": "ಹಸಿ ಈರುಳ್ಳಿ",
    orange: "ಕಿತ್ತಳೆ",
    "other pulses": "ಇತರೆ ದ್ವಿದಳ ಧಾನ್ಯಗಳು",
    ox: "ಎತ್ತು",
    "paddy common": "ಸಾಮಾನ್ಯ ಭತ್ತ",
    papaya: "ಪಪ್ಪಾಯಿ",
    "papaya raw": "ಹಸಿ ಪಪ್ಪಾಯಿ",
    "pear marasebu": "ಪೇರಳೆ",
    "peas dry": "ಒಣ ಬಟಾಣಿ",
    "peas wet": "ಹಸಿ ಬಟಾಣಿ",
    "peas cod": "ಬಟಾಣಿ",
    pineapple: "ಅನಾನಸ್",
    pomegranate: "ದಾಳಿಂಬೆ",
    pumpkin: "ಕುಂಬಳಕಾಯಿ",
    radish: "ಮೂಲಂಗಿ",
    ram: "ಟಗರು",
    "ridge gourd": "ಹೀರೆಕಾಯಿ",
    "rose loose": "ಗುಲಾಬಿ ಹೂವು",
    "sabu dan": "ಸಬ್ಬಕ್ಕಿ",
    sajje: "ಸಜ್ಜೆ",
    "same/savi": "ಸಾಮೆ",
    "season leaves": "ಋತುಮಾನದ ಸೊಪ್ಪು",
    seemebadnekai: "ಸೀಮೆ ಬದನೆಕಾಯಿ",
    seetapal: "ಸೀತಾಫಲ",
    "sesamum sesame,gingelly,til": "ಎಳ್ಳು",
    "she buffalo": "ಹೆಣ್ಣು ಎಮ್ಮೆ",
    "she goat": "ಹೆಣ್ಣು ಮೇಕೆ",
    sheep: "ಕುರಿ",
    "skin and hide": "ಪ್ರಾಣಿಗಳ ಚರ್ಮ",
    snakeguard: "ಪಡುವಲಕಾಯಿ",
    soanf: "ಸೋಂಪು",
    "soapnut antawala/retha": "ಅಂಟುವಾಳದ ಕಾಯಿ",
    soji: "ರವೆ",
    spinach: "ಪಾಲಕ್ ಸೊಪ್ಪು",
    sugar: "ಸಕ್ಕರೆ",
    "suva dill seed": "ಸಬ್ಬಸಿಗೆ ಬೀಜ",
    "suvarna gadde": "ಸುವರ್ಣ ಗೆಡ್ಡೆ",
    "sweet pumpkin": "ಸಿಹಿ ಕುಂಬಳಕಾಯಿ",
    "t.v. cumbu": "ಸಜ್ಜೆ",
    "tamarind fruit": "ಹುಣಸೆಹಣ್ಣು",
    "tamarind seed": "ಹುಣಸೆ ಬೀಜ",
    "tender coconut": "ಎಳನೀರು",
    thogrikai: "ತೊಗರಿಕಾಯಿ",
    thondekai: "ತೊಂಡೆಕಾಯಿ",
    toria: "ಟೋರಿಯಾ ಸಾಸಿವೆ",
    "tube flower": "ನಳಿಕೆ ಹೂವು",
    "tur red gram": "ತೊಗರಿ",
    "water melon": "ಕಲ್ಲಂಗಡಿ",
    "wheat atta": "ಗೋಧಿ ಹಿಟ್ಟು",
    "white pumpkin": "ಬಿಳಿ ಕುಂಬಳಕಾಯಿ",
    wood: "ಮರ",
    "yam ratalu": "ಗೆಣಸು",
  },
  hi: {},
};

const districtTranslations = {
  kn: {
    bagalkot: "ಬಾಗಲಕೋಟೆ",
    ballari: "ಬಳ್ಳಾರಿ",
    belagavi: "ಬೆಳಗಾವಿ",
    "bengaluru urban": "ಬೆಂಗಳೂರು ನಗರ",
    "bengaluru rural": "ಬೆಂಗಳೂರು ಗ್ರಾಮಾಂತರ",
    bangalore: "ಬೆಂಗಳೂರು",
    "bangalore rural": "ಬೆಂಗಳೂರು ಗ್ರಾಮಾಂತರ",
    "bengaluru south": "ಬೆಂಗಳೂರು ದಕ್ಷಿಣ",
    mangalore: "ಮಂಗಳೂರು",
    "mangalore dakshin kannad": "ಮಂಗಳೂರು (ದಕ್ಷಿಣ ಕನ್ನಡ)",
    "mangalore dakshin kannada": "ಮಂಗಳೂರು (ದಕ್ಷಿಣ ಕನ್ನಡ)",
    gulbarga: "ಕಲಬುರಗಿ",
    kalburgi: "ಕಲಬುರಗಿ",
    bijapur: "ವಿಜಯಪುರ",
    davangere: "ದಾವಣಗೆರೆ",
    chikmagalur: "ಚಿಕ್ಕಮಗಳೂರು",
    chamrajnagar: "ಚಾಮರಾಜನಗರ",
    "bagalakote": "ಬಾಗಲಕೋಟೆ",
    mysore: "ಮೈಸೂರು",
    bellary: "ಬಳ್ಳಾರಿ",
    belgaum: "ಬೆಳಗಾವಿ",
    bidar: "ಬೀದರ್",
    vijayapura: "ವಿಜಯಪುರ",
    chamarajanagar: "ಚಾಮರಾಜನಗರ",
    chikkaballapur: "ಚಿಕ್ಕಬಳ್ಳಾಪುರ",
    "chikkamagaluru": "ಚಿಕ್ಕಮಗಳೂರು",
    chitradurga: "ಚಿತ್ರದುರ್ಗ",
    dakshina: "ದಕ್ಷಿಣ ಕನ್ನಡ",
    "dakshina kannada": "ದಕ್ಷಿಣ ಕನ್ನಡ",
    davanagere: "ದಾವಣಗೆರೆ",
    dharwad: "ಧಾರವಾಡ",
    gadag: "ಗದಗ",
    hassan: "ಹಾಸನ",
    haveri: "ಹಾವೇರಿ",
    kalaburagi: "ಕಲಬುರಗಿ",
    kodagu: "ಕೊಡಗು",
    kolara: "ಕೋಲಾರ",
    kolar: "ಕೋಲಾರ",
    koppal: "ಕೊಪ್ಪಳ",
    mandya: "ಮಂಡ್ಯ",
    mysuru: "ಮೈಸೂರು",
    raichur: "ರಾಯಚೂರು",
    "ramanagara": "ರಾಮನಗರ",
    shimoga: "ಶಿವಮೊಗ್ಗ",
    shivamogga: "ಶಿವಮೊಗ್ಗ",
    tumakuru: "ತುಮಕೂರು",
    tumkur: "ತುಮಕೂರು",
    "udupi": "ಉಡುಪಿ",
    "uttara kannada": "ಉತ್ತರ ಕನ್ನಡ",
    vijayanagara: "ವಿಜಯನಗರ",
    yadgir: "ಯಾದಗಿರಿ",
  },
  hi: {
    bagalkot: "बागलकोट",
    ballari: "बल्लारी",
    belagavi: "बेलगावी",
    "bengaluru urban": "बेंगलुरु शहरी",
    "bengaluru rural": "बेंगलुरु ग्रामीण",
    bangalore: "बेंगलुरु",
    mangalore: "मंगलुरु",
    mysore: "मैसूर",
    bellary: "बल्लारी",
    belgaum: "बेलगावी",
    bidar: "बीदर",
    vijayapura: "विजयपुरा",
    chamarajanagar: "चामराजनगर",
    chikkaballapur: "चिक्कबल्लापुर",
    chikkamagaluru: "चिक्कमगलुरु",
    chitradurga: "चित्रदुर्ग",
    "dakshina kannada": "दक्षिण कन्नड़",
    davanagere: "दावणगेरे",
    dharwad: "धारवाड़",
    gadag: "गदग",
    hassan: "हासन",
    haveri: "हावेरी",
    kalaburagi: "कलाबुरगी",
    kodagu: "कोडगु",
    kolar: "कोलार",
    koppal: "कोप्पल",
    mandya: "मांड्या",
    mysuru: "मैसूरु",
    raichur: "रायचूर",
    ramanagara: "रामनगर",
    shimoga: "शिमोगा",
    shivamogga: "शिवमोग्गा",
    tumakuru: "तुमकुरु",
    tumkur: "तुमकुरु",
    udupi: "उडुपी",
    "uttara kannada": "उत्तर कन्नड़",
    vijayanagara: "विजयनगर",
    yadgir: "यादगीर",
  },
};

const seasonTranslations = {
  en: {
    kharif: "Kharif (Monsoon crops / Rainy season crops)",
    rabi: "Rabi (Winter crops)",
    summer: "Zaid (Summer crops)",
    zaid: "Zaid (Summer crops)",
  },
  kn: {
    kharif: "ಖಾರಿಫ್ (ಮುಂಗಾರು ಬೆಳೆಗಳು / ಮಳೆಗಾಲದ ಬೆಳೆಗಳು)",
    rabi: "ರಬಿ (ಚಳಿಗಾಲದ ಬೆಳೆಗಳು)",
    summer: "ಜೈದ್ (ಬೇಸಿಗೆ ಬೆಳೆಗಳು)",
    monsoon: "ಮಳೆಗಾಲ",
    winter: "ಚಳಿಗಾಲ",
    zaid: "ಜೈದ್ (ಬೇಸಿಗೆ ಬೆಳೆಗಳು)",
    total: "ಒಟ್ಟು",
    "whole year": "ವರ್ಷಪೂರ್ತಿ",
  },
  hi: {
    kharif: "खरीफ़ (मानसून की फसलें / वर्षा ऋतु की फसलें)",
    rabi: "रबी (शीतकालीन फसलें)",
    summer: "ज़ायद (ग्रीष्मकालीन फसलें)",
    monsoon: "मानसून",
    winter: "शीतकाल",
    zaid: "ज़ायद (ग्रीष्मकालीन फसलें)",
  },
};

const soilTranslations = {
  kn: {
    soil: "ಮಣ್ಣು",
    "alluvial soil": "ಮೆಕ್ಕಲು ಮಣ್ಣು",
    "black cotton soil": "ಕಪ್ಪು ಹತ್ತಿ ಮಣ್ಣು",
    "black soil": "ಕಪ್ಪು ಮಣ್ಣು",
    clay: "ಜೇಡಿ ಮಣ್ಣು",
    "clay soil": "ಜೇಡಿ ಮಣ್ಣು",
    "red and black soil": "ಕೆಂಪು ಮತ್ತು ಕಪ್ಪು ಮಣ್ಣು",
    "red loam": "ಕೆಂಪು ಗೋಡು ಮಣ್ಣು",
    "red loamy soil": "ಕೆಂಪು ಗೋಡು ಮಣ್ಣು",
    "red sandy soil": "ಕೆಂಪು ಮರಳು ಮಣ್ಣು",
    "red soil": "ಕೆಂಪು ಮಣ್ಣು",
    "sandy loam": "ಮರಳು ಮಿಶ್ರಿತ ಗೋಡು ಮಣ್ಣು",
    "sandy soil": "ಮರಳು ಮಣ್ಣು",
    "silt soil": "ಹೂಳು ಮಣ್ಣು",
    "laterite soil": "ಜಂಬಿಟ್ಟಿಗೆ ಮಣ್ಣು",
    loam: "ಗೋಡು ಮಣ್ಣು",
    loamy: "ಗೋಡು ಮಣ್ಣು",
    "loamy soil": "ಗೋಡು ಮಣ್ಣು",
    sand: "ಮರಳು",
    sandy: "ಮರಳು ಮಿಶ್ರಿತ",
    "clay loam": "ಜೇಡಿ ಮಿಶ್ರಿತ ಗೋಡು ಮಣ್ಣು",
    "not provided": "ನಮೂದಿಸಿಲ್ಲ",
    unknown: "ತಿಳಿದಿಲ್ಲ",
  },
  hi: {},
};

const irrigationTranslations = {
  kn: {
    irrigation: "ನೀರಾವರಿ",
    borewell: "ಬೋರ್‌ವೆಲ್",
    "bore well": "ಬೋರ್‌ವೆಲ್",
    canal: "ಕಾಲುವೆ ನೀರಾವರಿ",
    drip: "ಹನಿ ನೀರಾವರಿ",
    "drip irrigation": "ಹನಿ ನೀರಾವರಿ",
    "flood irrigation": "ಹೊಳೆ ನೀರಾವರಿ",
    "micro irrigation": "ಸೂಕ್ಷ್ಮ ನೀರಾವರಿ",
    "not provided": "ನಮೂದಿಸಿಲ್ಲ",
    rainfed: "ಮಳೆ ಆಶ್ರಿತ",
    "rain fed": "ಮಳೆ ಆಶ್ರಿತ",
    "rain-fed": "ಮಳೆ ಆಶ್ರಿತ",
    sprinkler: "ತುಂತುರು ನೀರಾವರಿ",
    "sprinkler irrigation": "ತುಂತುರು ನೀರಾವರಿ",
    tank: "ಕೆರೆ ನೀರಾವರಿ",
    "well irrigation": "ಬಾವಿ ನೀರಾವರಿ",
    "open well": "ತೆರೆದ ಬಾವಿ",
    unknown: "ತಿಳಿದಿಲ್ಲ",
  },
  hi: {},
};

const talukTranslations = {
  kn: {
    anekal: "ಆನೇಕಲ್",
    athani: "ಅಥಣಿ",
    badami: "ಬಾದಾಮಿ",
    bengaluru: "ಬೆಂಗಳೂರು",
    bidar: "ಬೀದರ್",
    ballari: "ಬಳ್ಳಾರಿ",
    bangarapet: "ಬಂಗಾರಪೇಟೆ",
    belagavi: "ಬೆಳಗಾವಿ",
    belthangady: "ಬೆಳ್ತಂಗಡಿ",
    bhadravati: "ಭದ್ರಾವತಿ",
    byndoor: "ಬೈಂದೂರು",
    channagiri: "ಚನ್ನಗಿರಿ",
    channapatna: "ಚನ್ನಪಟ್ಟಣ",
    chikkanayakanahalli: "ಚಿಕ್ಕನಾಯಕನಹಳ್ಳಿ",
    chikkaballapur: "ಚಿಕ್ಕಬಳ್ಳಾಪುರ",
    chikkamagaluru: "ಚಿಕ್ಕಮಗಳೂರು",
    chikkodi: "ಚಿಕ್ಕೋಡಿ",
    chintamani: "ಚಿಂತಾಮಣಿ",
    chitradurga: "ಚಿತ್ರದುರ್ಗ",
    davanagere: "ದಾವಣಗೆರೆ",
    dharwad: "ಧಾರವಾಡ",
    gadag: "ಗದಗ",
    gangavathi: "ಗಂಗಾವತಿ",
    gokak: "ಗೋಕಾಕ",
    hassan: "ಹಾಸನ",
    haveri: "ಹಾವೇರಿ",
    hebri: "ಹೆಬ್ರಿ",
    honnavar: "ಹೊನ್ನಾವರ",
    hubballi: "ಹುಬ್ಬಳ್ಳಿ",
    hunasur: "ಹುಣಸೂರು",
    ilkal: "ಇಳಕಲ್",
    jamkhandi: "ಜಮಖಂಡಿ",
    kadaba: "ಕಡಬ",
    kaduru: "ಕಡೂರು",
    kalaburagi: "ಕಲಬುರಗಿ",
    kanakapura: "ಕನಕಪುರ",
    karwar: "ಕಾರವಾರ",
    kolar: "ಕೋಲಾರ",
    koppal: "ಕೊಪ್ಪಳ",
    kunigal: "ಕುಣಿಗಲ್",
    madikeri: "ಮಡಿಕೇರಿ",
    malavalli: "ಮಳವಳ್ಳಿ",
    mandya: "ಮಂಡ್ಯ",
    mangaluru: "ಮಂಗಳೂರು",
    mudigere: "ಮೂಡಿಗೆರೆ",
    mysuru: "ಮೈಸೂರು",
    nippani: "ನಿಪ್ಪಾಣಿ",
    puttur: "ಪುತ್ತೂರು",
    raichur: "ರಾಯಚೂರು",
    ranibennur: "ರಾಣೆಬೆನ್ನೂರು",
    sagara: "ಸಾಗರ",
    shivamogga: "ಶಿವಮೊಗ್ಗ",
    sindhanur: "ಸಿಂಧನೂರು",
    sirsi: "ಸಿರಸಿ",
    somwarpet: "ಸೋಮವಾರಪೇಟೆ",
    sringeri: "ಶೃಂಗೇರಿ",
    sullia: "ಸುಳ್ಯ",
    tumakuru: "ತುಮಕೂರು",
    udupi: "ಉಡುಪಿ",
    vijayapura: "ವಿಜಯಪುರ",
    yadgir: "ಯಾದಗಿರಿ",
  },
  hi: {},
};

const knownTaluks = new Set();
const normalizedTranslationCache = new WeakMap();
for (const district of KARNATAKA_WEATHER_LOCATIONS) {
  for (const taluk of district.taluks) {
    knownTaluks.add(normalizeLocalizedValue(taluk.name));
  }
}

const kannadaConsonants = [
  ["ksh", "ಕ್ಷ"],
  ["chh", "ಛ"],
  ["kh", "ಖ"],
  ["gh", "ಘ"],
  ["ch", "ಚ"],
  ["jh", "ಝ"],
  ["th", "ಥ"],
  ["dh", "ಧ"],
  ["ph", "ಫ"],
  ["bh", "ಭ"],
  ["sh", "ಶ"],
  ["ng", "ಙ"],
  ["ny", "ಞ"],
  ["k", "ಕ"],
  ["g", "ಗ"],
  ["c", "ಚ"],
  ["j", "ಜ"],
  ["t", "ತ"],
  ["d", "ದ"],
  ["n", "ನ"],
  ["p", "ಪ"],
  ["b", "ಬ"],
  ["m", "ಮ"],
  ["y", "ಯ"],
  ["r", "ರ"],
  ["l", "ಲ"],
  ["v", "ವ"],
  ["w", "ವ"],
  ["s", "ಸ"],
  ["h", "ಹ"],
  ["f", "ಫ"],
  ["z", "ಜ"],
  ["q", "ಕ"],
  ["x", "ಕ್ಸ"],
];

const kannadaVowels = [
  ["aa", "ಆ", "ಾ"],
  ["ee", "ಈ", "ೀ"],
  ["ii", "ಈ", "ೀ"],
  ["oo", "ಊ", "ೂ"],
  ["uu", "ಊ", "ೂ"],
  ["ai", "ಐ", "ೈ"],
  ["au", "ಔ", "ೌ"],
  ["a", "ಅ", ""],
  ["i", "ಇ", "ಿ"],
  ["u", "ಉ", "ು"],
  ["e", "ಎ", "ೆ"],
  ["o", "ಒ", "ೊ"],
];

function transliterateKannadaName(value) {
  const words = value.match(/[A-Za-z]+|[^A-Za-z]+/g) || [];
  return words
    .map((word) => {
      if (!/^[A-Za-z]+$/.test(word)) return word;
      const input = word.toLowerCase();
      let output = "";
      let index = 0;
      while (index < input.length) {
        const vowel = kannadaVowels.find(([latin]) =>
          input.startsWith(latin, index)
        );
        if (vowel) {
          output += vowel[1];
          index += vowel[0].length;
          continue;
        }

        const consonant = kannadaConsonants.find(([latin]) =>
          input.startsWith(latin, index)
        );
        if (!consonant) {
          output += input[index];
          index += 1;
          continue;
        }

        index += consonant[0].length;
        const followingVowel = kannadaVowels.find(([latin]) =>
          input.startsWith(latin, index)
        );
        if (followingVowel) {
          output += consonant[1] + followingVowel[2];
          index += followingVowel[0].length;
        } else {
          output += consonant[1] + "್";
        }
      }
      return output;
    })
    .join("");
}

function lookupTranslation(dictionary, value, language) {
  const translations = dictionary[language];
  if (!translations || typeof value !== "string") return null;

  let languageMaps = normalizedTranslationCache.get(dictionary);
  if (!languageMaps) {
    languageMaps = new Map();
    normalizedTranslationCache.set(dictionary, languageMaps);
  }

  let normalizedMap = languageMaps.get(language);
  if (!normalizedMap) {
    normalizedMap = new Map(
      Object.entries(translations).map(([source, translated]) => [
        normalizeLocalizedValue(source),
        translated,
      ])
    );
    languageMaps.set(language, normalizedMap);
  }

  return normalizedMap.get(normalizeLocalizedValue(value)) || null;
}

const textStates = new WeakMap();
const attributeStates = new WeakMap();
let activeLanguage = "en";
let observer;
let originalDocumentTitle;

function translateDate(source, language) {
  if (!/^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday), \d{1,2} [A-Za-z]+ \d{4}$/.test(source)) {
    return null;
  }

  const date = new Date(source);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  const locale = language === "kn" ? "kn-IN" : "hi-IN";
  return new Intl.DateTimeFormat(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function localizeName(source, language) {
  const taluk = localizeTaluk(source, language);
  return (
    lookupTranslation(cropTranslations, source, language) ||
    lookupTranslation(marketCommodityTranslations, source, language) ||
    lookupTranslation(districtTranslations, source, language) ||
    lookupTranslation(seasonTranslations, source, language) ||
    lookupTranslation(soilTranslations, source, language) ||
    lookupTranslation(irrigationTranslations, source, language) ||
    (taluk !== source ? taluk : null) ||
    phrases[language]?.[source.trim()] ||
    null
  );
}

export function translateText(source, language) {
  if (language === "en" || typeof source !== "string" || !source.trim()) {
    return source;
  }
  const trimmed = source.trim();
  const exactTranslation = localizeName(trimmed, language);
  const localizedDate = translateDate(trimmed, language);
  return exactTranslation || localizedDate || translateDynamicText(trimmed, language) || source;
}

export function normalizeLocalizedValue(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[()_]/g, " ")
    .replace(/\s*&\s*/g, " and ")
    .replace(/\s+/g, " ")
    .trim();
}

export function localizeCrop(value, language) {
  if (language === "en") return value;
  return (
    lookupTranslation(cropTranslations, value, language) ||
    lookupTranslation(marketCommodityTranslations, value, language) ||
    value
  );
}

export function localizeAgriculturalCropName(value, language = activeLanguage) {
  if (typeof value !== "string") return value;

  const normalized = normalizeLocalizedValue(value);
  if (["rice", "paddy", "ಭತ್ತ", "ಅಕ್ಕಿ"].includes(normalized)) {
    if (language === "en") return "Paddy";
    if (language === "kn") return "ಭತ್ತ";
  }

  return localizeCrop(value, language);
}

export function normalizeModelCropName(value) {
  if (typeof value !== "string") return value;
  return ["paddy", "ಭತ್ತ", "ಅಕ್ಕಿ"].includes(normalizeLocalizedValue(value))
    ? "Rice"
    : value;
}

export function localizeDistrict(value, language) {
  if (language === "en") return value;
  return lookupTranslation(districtTranslations, value, language) || value;
}

export function localizeSeason(value, language = activeLanguage) {
  return lookupTranslation(seasonTranslations, value, language) || value;
}

export function localizeTaluk(value, language) {
  if (language !== "kn" || typeof value !== "string") return value;
  const key = normalizeLocalizedValue(value);
  if (!knownTaluks.has(key)) return value;
  return lookupTranslation(talukTranslations, value, language) || transliterateKannadaName(value);
}

export function localizeSoilType(value, language) {
  if (language === "en" || typeof value !== "string") return value;
  return lookupTranslation(soilTranslations, value, language) || value;
}

export function localizeIrrigationType(value, language) {
  if (language === "en" || typeof value !== "string") return value;
  return lookupTranslation(irrigationTranslations, value, language) || value;
}

export function formatLocalizedNumber(value, language, options = {}) {
  const locale = language === "kn" ? "kn-IN" : language === "hi" ? "hi-IN" : "en-IN";
  const number = Number(value);
  if (!Number.isFinite(number)) return value;
  return new Intl.NumberFormat(locale, options).format(number);
}

export function formatLocalizedDate(value, language, options = {}) {
  const locale = language === "kn" ? "kn-IN" : language === "hi" ? "hi-IN" : "en-IN";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(locale, options).format(date);
}

function translateDynamicText(trimmed, language) {
  if (language === "kn") {
    let match = trimmed.match(/^Historically cultivated in (.+)\.$/);
    if (match) return `${localizeDistrict(match[1], language)}ನಲ್ಲಿ ಐತಿಹಾಸಿಕವಾಗಿ ಬೆಳೆದಿದೆ.`;
    match = trimmed.match(/^Historical records available for (.+)\.$/);
    if (match) return `${localizeSeason(match[1], language)} ಋತುವಿಗೆ ಐತಿಹಾಸಿಕ ದಾಖಲೆಗಳು ಲಭ್ಯವಿದೆ.`;
    match = trimmed.match(/^(\d+) historical years available\.$/);
    if (match) return `${match[1]} ಐತಿಹಾಸಿಕ ವರ್ಷಗಳ ದತ್ತಾಂಶ ಲಭ್ಯವಿದೆ.`;
    match = trimmed.match(/^(\d+) records by year in the recent training window\.$/);
    if (match) return `ಇತ್ತೀಚಿನ ತರಬೇತಿ ಅವಧಿಯಲ್ಲಿ ವರ್ಷಕ್ಕೆ ${match[1]} ದಾಖಲೆಗಳಿವೆ.`;
    match = trimmed.match(/^No historical price observations found for (.+)\.$/);
    if (match) return `${localizeCrop(match[1], language)}ಗೆ ಹಿಂದಿನ ಬೆಲೆ ದಾಖಲೆಗಳು ಸಿಗಲಿಲ್ಲ.`;
    match = trimmed.match(/^No weather data found for district: (.+)$/);
    if (match) return `${localizeDistrict(match[1], language)} ಜಿಲ್ಲೆಗೆ ಹವಾಮಾನ ಮಾಹಿತಿ ಸಿಗಲಿಲ್ಲ.`;
    match = trimmed.match(/^Invalid prediction value: (.+)$/);
    if (match) {
      const fields = {
        crop_year: "ಬೆಳೆ ವರ್ಷಕ್ಕೆ",
        cultivated_area: "ಕೃಷಿ ವಿಸ್ತೀರ್ಣಕ್ಕೆ",
        district: "ಜಿಲ್ಲೆಗೆ",
        season: "ಹಂಗಾಮಿಗೆ",
      };
      return fields[match[1]]
        ? `${fields[match[1]]} ನೀಡಿದ ಮೌಲ್ಯ ಸರಿಯಾಗಿಲ್ಲ.`
        : "ಮುನ್ಸೂಚನೆಯಲ್ಲಿ ಅಮಾನ್ಯ ಮೌಲ್ಯ ಕಂಡುಬಂದಿದೆ.";
    }
    match = trimmed.match(/^The yield model returned an invalid prediction for (.+)\.$/);
    if (match) {
      return `${localizeAgriculturalCropName(match[1], language)}ಗೆ ಇಳುವರಿ ಮುನ್ಸೂಚನೆ ಸರಿಯಾಗಿಲ್ಲ.`;
    }
  }
  return null;
}

export function translateApiText(source, language) {
  if (language === "en" || typeof source !== "string") return source;
  const trimmed = source.trim();
  const dynamicTranslation = translateDynamicText(trimmed, language);
  if (dynamicTranslation) return dynamicTranslation;
  return translateText(trimmed, language);
}

function translateTextNode(node) {
  const previous = textStates.get(node);
  const source =
    previous && node.data === previous.output ? previous.source : node.data;
  const output = translateText(source, activeLanguage);
  textStates.set(node, { source, output });
  if (node.data !== output) {
    node.data = output;
  }
}

const localizedAttributes = ["aria-label", "placeholder", "title", "alt"];

function translateAttributes(element) {
  let states = attributeStates.get(element);
  if (!states) {
    states = new Map();
    attributeStates.set(element, states);
  }

  for (const name of localizedAttributes) {
    if (!element.hasAttribute(name)) {
      states.delete(name);
      continue;
    }

    const current = element.getAttribute(name);
    const previous = states.get(name);
    const source = previous && current === previous.output ? previous.source : current;
    const output = translateText(source, activeLanguage);
    states.set(name, { source, output });
    if (current !== output) {
      element.setAttribute(name, output);
    }
  }
}

function translateSubtree(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    const parent = node.parentElement;
    if (parent && !parent.closest("script, style, noscript")) {
      translateTextNode(node);
    }
  }

  if (root instanceof Element) {
    translateAttributes(root);
    root.querySelectorAll("*").forEach(translateAttributes);
  }
}

export function setDocumentLanguage(language) {
  activeLanguage = ["en", "kn", "hi"].includes(language) ? language : "en";
  document.documentElement.lang = activeLanguage;
  originalDocumentTitle ??= document.title;
  document.title = translateText(originalDocumentTitle, activeLanguage);
  if (document.body) {
    translateSubtree(document.body);
  }

  if (!observer && document.body) {
    observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === "characterData") {
          const parent = mutation.target.parentElement;
          if (parent && !parent.closest("script, style, noscript")) {
            translateTextNode(mutation.target);
          }
          continue;
        }

        if (mutation.type === "attributes") {
          translateAttributes(mutation.target);
          continue;
        }

        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === Node.TEXT_NODE) {
            const parent = node.parentElement;
            if (parent && !parent.closest("script, style, noscript")) {
              translateTextNode(node);
            }
          } else if (node instanceof Element) {
            translateSubtree(node);
          }
        });
      }
    });

    observer.observe(document.body, {
      attributes: true,
      attributeFilter: localizedAttributes,
      childList: true,
      characterData: true,
      subtree: true,
    });
  }
}
