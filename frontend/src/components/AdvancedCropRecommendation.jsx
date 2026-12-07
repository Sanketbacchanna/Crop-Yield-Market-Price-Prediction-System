import { useEffect, useState } from "react";

import {
  getAdvancedRecommendationDistricts,
  getAdvancedRecommendationSeasons,
  getAdvancedCropRecommendations,
} from "../services/api";

import "./AdvancedCropRecommendation.css";
import {
  formatLocalizedNumber,
  localizeAgriculturalCropName,
  localizeDistrict,
  localizeSeason,
  translateText,
  translateApiText,
} from "../utils/localization";

const formatNumber = (value, language) =>
  formatLocalizedNumber(value, language, { maximumFractionDigits: 2 });

function AdvancedCropRecommendation({
  initialSelection = {},
  onSelectionChange,
  language = "en",
}) {
  const [districts, setDistricts] = useState([]);
  const [seasons, setSeasons] = useState([]);

  const [district, setDistrict] = useState(initialSelection.district || "");
  const [season, setSeason] = useState(initialSelection.season || "");
  const [area, setArea] = useState(
    initialSelection.area ? String(initialSelection.area) : "1"
  );
  const [year, setYear] = useState(
    new Date().getFullYear()
  );

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadOptions() {
      try {
        setInitialLoading(true);

        const [districtData, seasonData] =
          await Promise.all([
            getAdvancedRecommendationDistricts(
              controller.signal
            ),
            getAdvancedRecommendationSeasons(
              controller.signal
            ),
          ]);

        if (!controller.signal.aborted) {
          setDistricts(districtData.districts || []);
          setSeasons(seasonData.seasons || []);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err.message || "Unable to load options."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setInitialLoading(false);
        }
      }
    }

    loadOptions();

    return () => controller.abort();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setResult(null);

    if (!district || !season) {
      setError("Select a district and season.");
      return;
    }

    const farmArea = Number(area);
    const cropYear = Number(year);

    if (
      !Number.isFinite(farmArea) ||
      farmArea <= 0 ||
      farmArea > 100000
    ) {
      setError("Enter a valid farm area.");
      return;
    }

    if (
      !Number.isInteger(cropYear) ||
      cropYear < 2023 ||
      cropYear > 2100
    ) {
      setError("Enter a valid crop year.");
      return;
    }

    try {
      setLoading(true);

      const response =
        await getAdvancedCropRecommendations({
          district,
          season,
          area_acres: farmArea,
          year: cropYear,
          limit: 5,
        });

      if (!response.success) {
        throw new Error(
          response.message ||
            "Unable to generate recommendations."
        );
      }

      setResult(response);
    } catch (err) {
      setError(
        err.message ||
          "Failed to generate recommendations."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setDistrict("");
    setSeason("");
    setArea("1");
    setYear(new Date().getFullYear());
    setResult(null);
    setError("");
    onSelectionChange?.({ district: "", season: "", area: "1" });
  }

  return (
    <div className="acr-container">
      <div className="acr-header">
        <span>{translateText("INTELLIGENT AGRICULTURE", language)}</span>

        <h2>{translateText("Advanced Crop Recommendation", language)}</h2>

        <p>
          {translateText("Explore crops supported by your district's agricultural history and selected season.", language)}
        </p>
      </div>

      <form
        className="acr-form"
        onSubmit={handleSubmit}
      >
        <div className="acr-form-grid">
          <label>
            {translateText("District", language)}
            <select
              value={district}
              disabled={loading || initialLoading}
              onChange={(event) => {
                setDistrict(event.target.value);
                setResult(null);
                onSelectionChange?.({ district: event.target.value });
              }}
              required
            >
              <option value="">
                {translateText("Select district", language)}
              </option>

              {districts.map((item) => (
                <option key={item} value={item}>
                  {localizeDistrict(item, language)}
                </option>
              ))}
            </select>
          </label>

          <label>
            {translateText("Agricultural Season", language)}
            <select
              value={season}
              disabled={loading || initialLoading}
              onChange={(event) => {
                setSeason(event.target.value);
                setResult(null);
                onSelectionChange?.({ season: event.target.value });
              }}
              required
            >
              <option value="">
                {translateText("Select season", language)}
              </option>

              {seasons.map((item) => (
                <option key={item} value={item}>
                  {localizeSeason(item, language)}
                </option>
              ))}
            </select>
          </label>

          <label>
            {translateText("Farm Area (Acres)", language)}
            <input
              type="number"
              min="0.01"
              max="100000"
              step="0.01"
              value={area}
              disabled={loading}
              onChange={(event) => {
                setArea(event.target.value);
                setResult(null);
                onSelectionChange?.({ area: event.target.value });
              }}
              required
            />
          </label>

          <label>
            {translateText("Crop Year", language)}
            <input
              type="number"
              min="2023"
              max="2100"
              step="1"
              value={year}
              disabled={loading}
              onChange={(event) => {
                setYear(event.target.value);
                setResult(null);
              }}
              required
            />
          </label>
        </div>

        <div className="acr-actions">
          <button
            type="submit"
            className="acr-primary-button"
            disabled={loading || initialLoading}
          >
            {initialLoading
              ? translateText("Loading options...", language)
              : loading
                ? translateText("Analysing crops...", language)
                : translateText("Generate Recommendations", language)}
          </button>

          <button
            type="button"
            className="acr-reset-button"
            onClick={handleReset}
            disabled={loading}
          >
            Reset
          </button>
        </div>
      </form>

      {error && (
        <div className="acr-error" role="alert">
          {error}
        </div>
      )}

      {result && (
        <div className="acr-results">
          <div className="acr-result-heading">
            <h3>Recommended Crop Options</h3>

            <p>
              {result.district} | {localizeSeason(result.season, language)} |
              {" "}{result.area_acres} acres |
              {" "}{result.year}
            </p>
          </div>

          <div className="acr-summary-grid">
            <div className="acr-summary-card">
              <span>Eligible Crops</span>
              <strong>
                {result.total_eligible_crops}
              </strong>
            </div>

            <div className="acr-summary-card">
              <span>Recommended Crops</span>
              <strong>
                {result.total_recommendations}
              </strong>
            </div>

            <div className="acr-summary-card">
              <span>Farm Area</span>
              <strong>
                {result.area_acres} acres
              </strong>
            </div>

            <div className="acr-summary-card">
              <span>Recommendation Basis</span>
              <strong>Historical Data</strong>
            </div>
          </div>

          {result.recommendations.length === 0 && (
            <div className="acr-notice">
              No supported crops were found for
              this district and season.
            </div>
          )}

          <div className="acr-crop-grid">
            {result.recommendations.map((crop) => (
              <article
                className="acr-crop-card"
                key={crop.crop_name}
              >
                <div className="acr-crop-heading">
                  <span className="acr-rank">
                    #{crop.recommendation_rank}
                  </span>

                  <h3>{localizeAgriculturalCropName(crop.crop_name, language)}</h3>
                </div>

                <div className="acr-score">
                  <span>{translateText("Historical Data Support", language)}</span>

                  <strong>
                    {crop.recommendation_score}/100
                  </strong>
                </div>

                <div className="acr-progress">
                  <div
                    style={{
                      width: `${Math.min(
                        100,
                        Math.max(
                          0,
                          crop.recommendation_score
                        )
                      )}%`,
                    }}
                  />
                </div>

                <div className="acr-metrics">
                  <div>
                    <span>{translateText("Yield per Acre", language)}</span>
                    <strong>
                      {formatNumber(
                        crop.yield_kg_per_acre,
                        language
                      )} {translateText("kg", language)}
                    </strong>
                  </div>

                  <div>
                    <span>{translateText("Total Production", language)}</span>
                    <strong>
                      {formatNumber(
                        crop.total_production_kg,
                        language
                      )} kg
                    </strong>
                  </div>

                  <div>
                    <span>{translateText("Production in Quintals", language)}</span>
                    <strong>
                      {formatNumber(
                        crop.total_production_quintals,
                        language
                      )}
                    </strong>
                  </div>

                  <div>
                    <span>{translateText("Historical Coverage", language)}</span>
                    <strong>
                      {crop.historical_years} years
                    </strong>
                  </div>

                  <div>
                    <span>{translateText("Latest Historical Year", language)}</span>
                    <strong>
                      {crop.latest_historical_year}
                    </strong>
                  </div>

                  <div>
                    <span>{translateText("Recent Historical Years", language)}</span>
                    <strong>
                      {crop.recent_years}
                    </strong>
                  </div>
                </div>

                <div className="acr-reasons">
                  <h4>{translateText("Why this crop?", language)}</h4>

                  <ul>
                    {crop.recommendation_reasons.map(
                      (reason, index) => (
                        <li key={index}>{translateApiText(reason, language)}</li>
                      )
                    )}
                  </ul>
                </div>

                <div className="acr-method">
                  {translateText("Method:", language)} {translateApiText(crop.prediction_method, language)}
                </div>

                <details className="acr-details">
                  <summary>
                    {translateText("Prediction limitations", language)}
                  </summary>

                  <ul>
                    {crop.warnings.map(
                      (warning, index) => (
                        <li key={index}>{translateApiText(warning, language)}</li>
                      )
                    )}
                  </ul>
                </details>
              </article>
            ))}
          </div>

        </div>
      )}
    </div>
  );
}

export default AdvancedCropRecommendation;