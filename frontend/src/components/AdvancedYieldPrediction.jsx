import "./AdvancedYieldPrediction.css";
import { useEffect, useRef, useState } from "react";

import {
  getAdvancedYieldDistricts,
  getAdvancedYieldCrops,
  getAdvancedYieldSeasons,
  getLocationDetails,
} from "../services/api";

function AdvancedYieldPrediction({
  onSubmit,
  loading = false,
  error = "",
  result = null,
  marketPricePreview = [],
  marketPricePreviewLoading = false,
  marketPricePreviewError = "",
  initialSelection = {},
  onSelectionChange,
}) {
  const initialSelectionRef = useRef(initialSelection);
  // ========================================
  // FORM STATES
  // ========================================

  const [districts, setDistricts] = useState([]);
  const [crops, setCrops] = useState([]);
  const [seasons, setSeasons] = useState([]);

  const [district, setDistrict] = useState(initialSelection.district || "");
  const [crop, setCrop] = useState("");
  const [season, setSeason] = useState("");

  const [year, setYear] = useState(
    new Date().getFullYear()
  );

  const [area, setArea] = useState(
    initialSelection.area ? String(initialSelection.area) : ""
  );

  // ========================================
  // LOADING AND ERROR STATES
  // ========================================

  const [districtLoading, setDistrictLoading] =
    useState(true);

  const [cropLoading, setCropLoading] =
    useState(false);

  const [seasonLoading, setSeasonLoading] =
    useState(false);

  const [districtError, setDistrictError] = useState("");
  const [cropError, setCropError] = useState("");
  const [seasonError, setSeasonError] = useState("");

  const [locationLoading, setLocationLoading] =
    useState(false);

  const [locationError, setLocationError] =
    useState("");

  const [locationMessage, setLocationMessage] =
    useState("");

  // ========================================
  // LOAD ALL KARNATAKA DISTRICTS
  // ========================================

  useEffect(() => {
    const controller = new AbortController();

    async function loadDistricts() {
      setDistrictLoading(true);
      setDistrictError("");

      try {
        const data = await getAdvancedYieldDistricts(
          controller.signal
        );

        const options = data.districts || [];
        setDistricts(options);
        const initialDistrict = initialSelectionRef.current.district;
        if (initialDistrict && options.includes(initialDistrict)) {
          setDistrict(initialDistrict);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setDistrictError(
            error.message || "Unable to load districts."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setDistrictLoading(false);
        }
      }
    }

    loadDistricts();

    return () => controller.abort();
  }, []);

  // ========================================
  // LOAD CROPS BASED ON DISTRICT
  // ========================================

  useEffect(() => {
    setCrops([]);
    setCrop("");
    setSeasons([]);
    setSeason("");
    setCropError("");

    if (!district) {
      setCropLoading(false);
      return;
    }

    const controller = new AbortController();

    async function loadCrops() {
      setCropLoading(true);

      try {
        const data = await getAdvancedYieldCrops(
          district,
          controller.signal
        );

        const options = data.crops || [];
        setCrops(options);
        const requestedCrop = String(
          initialSelectionRef.current.crop || ""
        ).trim().toLowerCase();
        const matchingCrop = options.find(
          (item) => String(item).trim().toLowerCase() === requestedCrop
        );
        if (matchingCrop) setCrop(matchingCrop);
      } catch (error) {
        if (!controller.signal.aborted) {
          setCropError(
            error.message || "Unable to load crops."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setCropLoading(false);
        }
      }
    }

    loadCrops();

    return () => controller.abort();
  }, [district]);

  // ========================================
  // LOAD SEASONS BASED ON DISTRICT AND CROP
  // ========================================

  useEffect(() => {
    setSeasons([]);
    setSeason("");
    setSeasonError("");

    if (!district || !crop) {
      setSeasonLoading(false);
      return;
    }

    const controller = new AbortController();

    async function loadSeasons() {
      setSeasonLoading(true);

      try {
        const data = await getAdvancedYieldSeasons(
          district,
          crop,
          controller.signal
        );

        const options = data.seasons || [];
        setSeasons(options);
        const requestedSeason = String(
          initialSelectionRef.current.season || ""
        ).trim().toLowerCase();
        const matchingSeason = options.find(
          (item) => String(item).trim().toLowerCase() === requestedSeason
        );
        if (matchingSeason) setSeason(matchingSeason);
      } catch (error) {
        if (!controller.signal.aborted) {
          setSeasonError(
            error.message || "Unable to load seasons."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setSeasonLoading(false);
        }
      }
    }

    loadSeasons();

    return () => controller.abort();
  }, [district, crop]);

  // ========================================
  // DISTRICT NAME NORMALIZATION
  // ========================================

  function normalizeDistrict(value) {
    const name = String(value || "")
      .toLowerCase()
      .replace(/\b(district|division)\b/g, "")
      .replace(/\s+/g, " ")
      .trim();

    const aliases = {
      bagalkote: "bagalkot",
      bellary: "ballari",
      belgaum: "belagavi",
      bijapur: "vijayapura",
      gulbarga: "kalaburagi",
      mysore: "mysuru",
      shimoga: "shivamogga",
      tumkur: "tumakuru",
      chikmagalur: "chikkamagaluru",
      chikkaballapura: "chikkaballapur",
      "bangalore rural": "bengaluru rural",
      "bangalore urban": "bengaluru urban",
      "bengaluru south": "ramanagara",
      vijayanagar: "vijayanagara",
      "dakshin kannad": "dakshina kannada",
      "uttar kannad": "uttara kannada",
    };

    return aliases[name] || name;
  }

  // ========================================
  // AUTOMATIC LOCATION DETECTION
  // ========================================

  function detectLocation() {
    setLocationError("");
    setLocationMessage("");

    if (!navigator.geolocation) {
      setLocationError(
        "Location detection is not supported by your browser."
      );
      return;
    }

    setLocationLoading(true);

    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const location = await getLocationDetails(
            coords.latitude,
            coords.longitude
          );

          if (
            String(location.state || "")
              .trim()
              .toLowerCase() !== "karnataka"
          ) {
            throw new Error(
              "Please select your Karnataka farm district manually."
            );
          }

          const detectedDistrict = normalizeDistrict(
            location.district
          );

          const matchedDistrict = districts.find(
            (item) =>
              normalizeDistrict(item) === detectedDistrict
          );

          if (!matchedDistrict) {
            throw new Error(
              "Unable to identify your district. Please select it manually."
            );
          }

          changeDistrict(matchedDistrict);

          setLocationMessage(
            `Detected district: ${matchedDistrict}`
          );
        } catch (error) {
          setLocationError(error.message);
        } finally {
          setLocationLoading(false);
        }
      },

      (error) => {
        setLocationLoading(false);

        setLocationError(
          error.code === 1
            ? "Location permission denied. Select your district manually."
            : "Unable to detect location. Please try again."
        );
      },

      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  }

  // ========================================
  // INPUT CHANGE HANDLERS
  // ========================================

  function changeDistrict(value) {
    setDistrict(value);
    setCrop("");
    setSeason("");
    setCrops([]);
    setSeasons([]);
    setLocationMessage("");
    onSelectionChange?.({ district: value, crop: "", season: "" });
  }

  function changeCrop(value) {
    setCrop(value);
    setSeason("");
    setSeasons([]);
    onSelectionChange?.({ crop: value, season: "" });
  }

  // ========================================
  // FORM VALIDATION
  // ========================================

  const canSubmit =
    district &&
    crops.includes(crop) &&
    seasons.includes(season) &&
    Number.isInteger(Number(year)) &&
    Number(year) >= 2023 &&
    Number(year) <= 2100 &&
    Number.isFinite(Number(area)) &&
    Number(area) > 0 &&
    !districtLoading &&
    !cropLoading &&
    !seasonLoading &&
    !locationLoading &&
    !loading;

  function handleSubmit(event) {
    event.preventDefault();

    if (!canSubmit) return;

    onSubmit(event, {
      district,
      crop,
      season,
      year: Number(year),
      area_acres: Number(area),
    });
  }

  // ========================================
  // RESULT HELPERS
  // ========================================

  const prediction = result?.prediction;
  const reliability = result?.reliability;
  const model = result?.model;
  const input = result?.input;

  function formatNumber(value, digits = 2) {
    if (value === null || value === undefined) {
      return "—";
    }

    const number = Number(value);

    if (!Number.isFinite(number)) return "—";

    return number.toLocaleString("en-IN", {
      maximumFractionDigits: digits,
    });
  }

  const resultMatchesForm =
    input &&
    input.district === district &&
    input.crop === crop &&
    input.season === season &&
    Number(input.year) === Number(year) &&
    Number(input.area_acres) === Number(area);

  // ========================================
  // FRONTEND UI
  // ========================================

  return (
    <div className="advanced-yield-container">

      <div className="yield-prediction-card">

        {/* PREDICTION FORM */}

        <div className="yield-form-panel">

          <div className="yield-form-content">

            <h3>Farm Information</h3>

            <p>
              Select your farm details to estimate crop
              production using historical agricultural data.
            </p>

            <form
              className="yield-details-form"
              onSubmit={handleSubmit}
            >

              {/* STATE */}

              <label className="form-field yield-input-field">
                State

                <input
                  type="text"
                  value="Karnataka"
                  readOnly
                />
              </label>

              {/* DISTRICT */}

              <label className="form-field yield-input-field">
                District

                <select
                  value={district}
                  onChange={(event) =>
                    changeDistrict(event.target.value)
                  }
                  disabled={
                    districtLoading ||
                    loading ||
                    locationLoading
                  }
                  required
                >
                  <option value="">
                    {districtLoading
                      ? "Loading districts..."
                      : "Select district"}
                  </option>

                  {districts.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>

              {/* GPS LOCATION */}

              <button
                type="button"
                className="yield-location-retry"
                onClick={detectLocation}
                disabled={
                  locationLoading ||
                  districtLoading ||
                  loading ||
                  districts.length === 0
                }
              >
                {locationLoading
                  ? "Detecting location..."
                  : "📍 Use My Current Location"}
              </button>

              {locationMessage && (
                <p className="yield-location-note">
                  {locationMessage}
                </p>
              )}

              {locationError && (
                <p className="yield-location-error">
                  {locationError}
                </p>
              )}

              <small>
                Location search © OpenStreetMap contributors.
                Select your actual farm district if it differs
                from your current location.
              </small>

              {/* CROP */}

              <label className="form-field yield-input-field">
                Crop

                <select
                  value={crop}
                  onChange={(event) =>
                    changeCrop(event.target.value)
                  }
                  disabled={
                    !district ||
                    cropLoading ||
                    loading ||
                    locationLoading
                  }
                  required
                >
                  <option value="">
                    {!district
                      ? "Select district first"
                      : cropLoading
                        ? "Loading crops..."
                        : "Select crop"}
                  </option>

                  {crops.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>

                {district && !cropLoading && (
                  <small>
                    {crops.length} available crop categories
                  </small>
                )}
              </label>

              {/* SEASON */}

              <label className="form-field yield-input-field">
                Season

                <select
                  value={season}
                  onChange={(event) => {
                    setSeason(event.target.value);
                    onSelectionChange?.({ season: event.target.value });
                  }}
                  disabled={
                    !crop ||
                    seasonLoading ||
                    loading ||
                    locationLoading
                  }
                  required
                >
                  <option value="">
                    {!crop
                      ? "Select crop first"
                      : seasonLoading
                        ? "Loading seasons..."
                        : "Select season"}
                  </option>

                  {seasons.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>

              {/* AGRICULTURAL YEAR */}

              <label className="form-field yield-input-field">
                Agricultural Year

                <input
                  type="number"
                  min="2023"
                  max="2100"
                  step="1"
                  value={year}
                  onChange={(event) =>
                    setYear(event.target.value)
                  }
                  disabled={loading}
                  required
                />

                <small>
                  The current historical model does not
                  adjust its estimate for the selected year.
                </small>
              </label>

              {/* LAND AREA */}

              <label className="form-field yield-input-field">
                Land Area (Acres)

                <input
                  type="number"
                  min="0.01"
                  step="any"
                  value={area}
                  placeholder="Enter land area"
                  onChange={(event) => {
                    setArea(event.target.value);
                    onSelectionChange?.({ area: event.target.value });
                  }}
                  disabled={loading}
                  required
                />
              </label>

              {/* ERRORS */}

              {(districtError ||
                cropError ||
                seasonError ||
                error) && (
                <p className="form-error" role="alert">
                  {districtError ||
                    cropError ||
                    seasonError ||
                    error}
                </p>
              )}

              {/* SUBMIT BUTTON */}

              <button
                type="submit"
                className="yield-prediction-button"
                disabled={!canSubmit}
              >
                {loading
                  ? "Calculating Crop Yield..."
                  : "🌱 Predict Crop Yield"}
              </button>

            </form>

          </div>

        </div>

        {/* PREDICTION RESULT */}

        <div className="yield-result-card">

          <div className="yield-result-header">
            <span className="yield-result-plant">🌱</span>

            <div>
              <h3>Estimated Crop Production</h3>
              <p>Historical district-level estimate</p>
            </div>
          </div>

          {prediction && resultMatchesForm ? (
            <>

              <div className="yield-result-value">
                {formatNumber(
                  prediction.total_production_kg
                )}

                <span className="yield-unit"> kg</span>
              </div>

              <p className="yield-result-explanation">
                Estimated total production of {input.crop}
                {" "}from {input.area_acres} acres in
                {" "}{input.district}.
              </p>

              {/* PRODUCTION METRICS */}

              <div className="advanced-yield-metrics">

                <div className="advanced-yield-metric">
                  <span>Yield per Acre</span>

                  <strong>
                    {formatNumber(
                      prediction.yield_kg_per_acre
                    )} kg
                  </strong>
                </div>

                <div className="advanced-yield-metric">
                  <span>Yield per Hectare</span>

                  <strong>
                    {formatNumber(
                      prediction.yield_tonnes_per_hectare,
                      4
                    )} t/ha
                  </strong>
                </div>

                <div className="advanced-yield-metric">
                  <span>Total Production</span>

                  <strong>
                    {formatNumber(
                      prediction.total_production_tonnes,
                      4
                    )} tonnes
                  </strong>
                </div>

                <div className="advanced-yield-metric">
                  <span>Total Quintals</span>

                  <strong>
                    {formatNumber(
                      prediction.total_production_quintals
                    )} q
                  </strong>
                </div>

              </div>

              {/* PREDICTION DETAILS */}

              <div className="advanced-yield-details">

                <h4>Prediction Details</h4>

                <dl>
                  <dt>District</dt>
                  <dd>{input.district}</dd>

                  <dt>Crop</dt>
                  <dd>{input.crop}</dd>

                  <dt>Season</dt>
                  <dd>{input.season}</dd>

                  <dt>Agricultural Year</dt>
                  <dd>{input.year}</dd>

                  <dt>Land Area</dt>
                  <dd>{input.area_acres} acres</dd>

                  <dt>Area in Hectares</dt>
                  <dd>{input.area_hectares} ha</dd>

                  <dt>Prediction Method</dt>
                  <dd>{model?.method}</dd>
                </dl>

              </div>

              {/* HISTORICAL DATA COVERAGE */}

              <div className="advanced-yield-reliability">

                <h4>Historical Data Coverage</h4>

                <p className="advanced-yield-support">
                  {reliability?.data_support}
                </p>

                <dl>
                  <dt>Historical Years</dt>
                  <dd>{reliability?.historical_years}</dd>

                  <dt>Recent Historical Years</dt>
                  <dd>{reliability?.recent_years}</dd>

                  <dt>Historical Period</dt>
                  <dd>
                    {reliability?.first_historical_year}
                    {" – "}
                    {reliability?.latest_historical_year}
                  </dd>

                  <dt>Latest Available Record</dt>
                  <dd>
                    {reliability?.latest_historical_year}
                  </dd>

                  <dt>Years Since Latest Record</dt>
                  <dd>
                    {reliability?.years_since_latest_record}
                  </dd>

                  <dt>Live Weather Included</dt>
                  <dd>
                    {model?.uses_live_weather ? "Yes" : "No"}
                  </dd>

                  <dt>Farm Soil Data Included</dt>
                  <dd>
                    {model?.uses_farm_soil_data ? "Yes" : "No"}
                  </dd>

                  <dt>Independently Validated</dt>
                  <dd>
                    {model?.independently_validated
                      ? "Yes"
                      : "Not yet"}
                  </dd>
                </dl>

              </div>

              {/* MODEL WARNINGS */}

              {result.warnings?.length > 0 && (
                <div className="advanced-yield-warnings">

                  <h4>Important Information</h4>

                  <ul>
                    {result.warnings.map((warning, index) => (
                      <li key={index}>{warning}</li>
                    ))}
                  </ul>

                </div>
              )}

            </>
          ) : (
            <div className="yield-result-empty">

              <span>🌾</span>

              <h3>
                {loading
                  ? "Calculating your estimate..."
                  : "Your prediction will appear here"}
              </h3>

              <p>
                {result && !resultMatchesForm
                  ? "Farm details have changed. Submit again to calculate a new estimate."
                  : "Enter your farm information and click Predict Crop Yield."}
              </p>

            </div>
          )}

        </div>

      </div>

      {/* HISTORICAL MARKET PRICE PREVIEW */}

      {prediction && resultMatchesForm && (
        <section className="advanced-market-preview">

          <div className="advanced-market-heading">

            <h3>Historical Market Prices</h3>

            <p>
              {input.crop} market prices in {input.district}.
              These are recorded historical prices, not
              future price forecasts.
            </p>

          </div>

          {marketPricePreviewLoading ? (
            <p>Loading market prices...</p>
          ) : marketPricePreviewError ? (
            <p className="form-error">
              {marketPricePreviewError}
            </p>
          ) : marketPricePreview.length === 0 ? (
            <p>
              No matching historical market prices
              are available for this crop and district.
            </p>
          ) : (
            <div className="advanced-market-table-wrapper">

              <table className="advanced-market-table">

                <thead>
                  <tr>
                    <th>Market</th>
                    <th>Variety</th>
                    <th>Arrival Date</th>
                    <th>Modal Price (₹/quintal)</th>
                  </tr>
                </thead>

                <tbody>
                  {marketPricePreview.map((price, index) => (
                    <tr key={price.id ?? index}>

                      <td>{price.market || "—"}</td>

                      <td>{price.variety || "—"}</td>

                      <td>{price.arrival_date || "—"}</td>

                      <td>
                        ₹{formatNumber(price.modal_price)}
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>

            </div>
          )}

        </section>
      )}

    </div>
  );
}

export default AdvancedYieldPrediction;
