const RAIN_FED_PATTERN = /\brain[\s-]?fed\b|un[-\s]?irrigated|rain dependent|dryland|ಮಳೆಯಾಶ್ರಿತ|ಮಳೆ\s*ಆಧಾರಿತ/i;
const SOIL_CONCERN_PATTERN = /deficien|low nutrient|nutrient poor|poor fertility|ಪೋಷಕಾಂಶ ಕೊರತೆ|ಕಡಿಮೆ ಫಲವತ್ತತೆ/i;
const ORGANIC_PATTERN = /organic|ಸಾವಯವ|natural farming/i;
const PRICE_SUPPORT_CROP_PATTERN =
  /\b(?:pulses?|tur|arhar|pigeon pea|gram|chana|lentil|moong|urad|groundnuts?|peanuts?|soybeans?|soyabeans?|sunflowers?|safflowers?|sesame|niger|mustard|rapeseed|copra|coconut|oilseeds?)\b|ಎಳ್ಳು|ಕಡಲೆಕಾಯಿ|ತೊಗರಿ|ಸೋಯಾ|ಸೂರ್ಯಕಾಂತಿ/i;
const TWO_HECTARES_IN_ACRES = 2 * 2.471053814671653;

function isKarnatakaFarm(farm, currentUser) {
  return Boolean(
    farm?.district ||
      /karnataka/i.test(farm?.state || "") ||
      /karnataka/i.test(currentUser?.region || ""),
  );
}

function hasPriceSupportCrop(cropName) {
  return PRICE_SUPPORT_CROP_PATTERN.test(String(cropName || ""));
}

export function getSchemeRecommendations(farms = [], currentUser = null) {
  const matches = new Map();
  const add = (schemeId, reason) => {
    const reasons = matches.get(schemeId) || new Set();
    reasons.add(reason);
    matches.set(schemeId, reasons);
  };

  for (const farm of farms) {
    const crop = String(farm?.primary_crop || "").trim();
    const soil = String(farm?.soil_type || "").trim();
    const irrigation = String(farm?.irrigation_type || "").trim();
    const hasCrop = Boolean(crop);
    const hasSeason = Boolean(String(farm?.season || "").trim());
    const karnataka = isKarnatakaFarm(farm, currentUser);
    const rainFed = RAIN_FED_PATTERN.test(irrigation);
    const soilConcern = SOIL_CONCERN_PATTERN.test(soil);

    if (hasCrop) {
      add("pm-kisan", "farm-recorded");
      add("kcc", "crop-credit");
      if (hasSeason) {
        add("enam", "crop-market");
        add("pmfby", "crop-insurance");
      }
      if (hasPriceSupportCrop(crop)) add("pm-aasha", "price-support-crop");
    }

    if (rainFed) {
      add("pmksy", "rain-fed");
      add("pmfby", "rain-fed");
    }

    if (soil) add("soil-health-card", soilConcern ? "soil-concern" : "soil-recorded");

    if (
      Number.isFinite(Number(farm?.area_acres)) &&
      Number(farm.area_acres) > 0 &&
      Number(farm.area_acres) <= TWO_HECTARES_IN_ACRES
    ) {
      add("pm-kisan-maandhan", "small-landholding");
    }

    if (ORGANIC_PATTERN.test(`${crop} ${soil}`)) {
      add("pkvy", "organic-interest");
    }

    if (karnataka) {
      add("raitamitra", "karnataka-farmer");
      add("fruits", "karnataka-farmer");
      add("mechanization", "karnataka-farmer");
      if (hasCrop) add("samrakshane", hasSeason ? "crop-season" : "crop-recorded");
    }
  }

  return Array.from(matches, ([schemeId, reasons]) => ({
    schemeId,
    reasons: Array.from(reasons),
  }));
}
