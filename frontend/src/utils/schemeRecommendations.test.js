import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { getSchemeRecommendations } from "./schemeRecommendations.js";

function recommendedIds(farms, currentUser) {
  return new Set(
    getSchemeRecommendations(farms, currentUser).map((recommendation) => recommendation.schemeId),
  );
}

describe("getSchemeRecommendations", () => {
  it("recommends irrigation and insurance options for rain-fed farms", () => {
    const ids = recommendedIds([{ irrigation_type: "rain-fed" }]);

    assert(ids.has("pmksy"));
    assert(ids.has("pmfby"));
  });

  it("uses crop, season, soil, and Karnataka location details", () => {
    const ids = recommendedIds([
      {
        district: "Mysuru",
        primary_crop: "Tur",
        season: "Kharif",
        soil_type: "low nutrient red soil",
        irrigation_type: "canal",
      },
    ]);

    for (const id of ["soil-health-card", "kcc", "enam", "pm-aasha", "fruits", "samrakshane"]) {
      assert(ids.has(id), `Expected ${id} to be recommended`);
    }
  });

  it("uses the two-hectare limit only as a potential match", () => {
    const twoHectaresInAcres = 2 * 2.471053814671653;

    assert(recommendedIds([{ area_acres: twoHectaresInAcres }]).has("pm-kisan-maandhan"));
    assert(!recommendedIds([{ area_acres: twoHectaresInAcres + 0.001 }]).has("pm-kisan-maandhan"));
  });

  it("does not mistake similarly named crops for price-support crops", () => {
    assert(!recommendedIds([{ primary_crop: "turmeric" }]).has("pm-aasha"));
    assert(recommendedIds([{ primary_crop: "tur" }]).has("pm-aasha"));
  });

  it("returns no recommendations without profile inputs", () => {
    assert.deepEqual(getSchemeRecommendations([]), []);
  });
});
