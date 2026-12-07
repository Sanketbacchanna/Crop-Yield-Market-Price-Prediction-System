import FarmPlannerMarket from "./FarmPlannerMarket";
import { useEffect, useState } from "react";

import {
  getAdvancedRecommendationDistricts,
  getAdvancedCropRecommendations,
  getLiveWeather,
} from "../services/api";
import {
  localizeAgriculturalCropName,
  localizeSeason,
} from "../utils/localization";

import "./IntelligentFarmPlanner.css";

const SEASONS = [
  "Kharif",
  "Rabi",
  "Summer",
  "Whole Year",
];

const number = (value) =>
  Number(value).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  });

const money = (value) =>
  Number(value).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  });

function IntelligentFarmPlanner({
  farms = [],
  farmsLoading = false,
  farmsError = "",
  onNavigate,
  sharedSelection = {},
  onSelectionChange,
}) {
  const [districts, setDistricts] = useState([]);
  const [farmId, setFarmId] = useState(
    sharedSelection.farmId ? String(sharedSelection.farmId) : ""
  );
  const [district, setDistrict] = useState(sharedSelection.district || "");
  const [area, setArea] = useState(
    sharedSelection.area ? String(sharedSelection.area) : "1"
  );
  const [soil, setSoil] = useState("");
  const [irrigation, setIrrigation] = useState("");
  const [season, setSeason] = useState(sharedSelection.season || "");
  const [year, setYear] = useState(
    new Date().getFullYear()
  );

  const [result, setResult] = useState(null);
  const [selectedCrop, setSelectedCrop] = useState(null);

  const [sellingPrice, setSellingPrice] = useState("");
  const [expenses, setExpenses] = useState({
    seeds: "",
    fertilizer: "",
    labour: "",
    irrigation: "",
    transport: "",
    other: "",
  });

  const [weather, setWeather] = useState(null);
  const [weatherLoading, setWeatherLoading] =
    useState(false);
  const [weatherError, setWeatherError] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPlan, setShowPlan] = useState(false);

  const selectedFarm = farms.find(
    (item) => String(item.farm_id) === farmId
  );

  useEffect(() => {
    onSelectionChange?.({
      farmId,
      district,
      crop: selectedCrop?.crop_name || selectedFarm?.primary_crop || sharedSelection.crop || "",
      season,
      area,
    });
  }, [
    farmId,
    district,
    selectedCrop,
    selectedFarm,
    sharedSelection.crop,
    season,
    area,
    onSelectionChange,
  ]);

  useEffect(() => {
    const controller = new AbortController();

    getAdvancedRecommendationDistricts(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setDistricts(data.districts || []);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(err.message);
        }
      });

    return () => controller.abort();
  }, []);

  function clearResults() {
    setResult(null);
    setSelectedCrop(null);
    setShowPlan(false);
    setSellingPrice("");
    setError("");
  }

  function selectFarm(id) {
    setFarmId(id);
    clearResults();

    const farm = farms.find(
      (item) => String(item.farm_id) === id
    );

    if (!farm) {
      setDistrict("");
      setArea("1");
      setSoil("");
      setIrrigation("");
      setSeason("");
      return;
    }

    setDistrict(farm.district);
    setArea(String(farm.area_acres));
    setSoil(farm.soil_type || "");
    setIrrigation(farm.irrigation_type || "");

    setSeason(
      SEASONS.find(
        (item) =>
          item.toLowerCase() ===
          String(farm.season || "").toLowerCase()
      ) || ""
    );
  }

  async function generateRecommendations(event) {
    event.preventDefault();
    clearResults();

    const farmArea = Number(area);
    const cropYear = Number(year);

    if (!districts.includes(district) || !season) {
      setError("Select a supported district and season.");
      return;
    }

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

      const data = await getAdvancedCropRecommendations({
        district,
        season,
        area_acres: farmArea,
        year: cropYear,
        limit: 50,
      });

      if (!data.success) {
        throw new Error("Recommendation failed.");
      }

      setResult(data);
    } catch (err) {
      setError(err.message || "Unable to analyse farm.");
    } finally {
      setLoading(false);
    }
  }

  function loadWeather() {
    setWeather(null);
    setWeatherError("");

    if (!navigator.geolocation) {
      setWeatherError("Location is not supported.");
      return;
    }

    setWeatherLoading(true);

    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const data = await getLiveWeather(
            coords.latitude,
            coords.longitude
          );

          setWeather(data);
        } catch (err) {
          setWeatherError(err.message);
        } finally {
          setWeatherLoading(false);
        }
      },
      () => {
        setWeatherError(
          "Unable to access your current location."
        );
        setWeatherLoading(false);
      },
      {
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  }

  const productionQuintals = selectedCrop
    ? Number(selectedCrop.total_production_kg) / 100
    : 0;

  const totalExpenses = Object.values(expenses).reduce(
    (sum, value) => sum + (Number(value) || 0),
    0
  );

  const validExpenses = Object.values(expenses).every(
    (value) =>
      value !== "" &&
      Number.isFinite(Number(value)) &&
      Number(value) >= 0
  );

  const validPrice =
    sellingPrice !== "" &&
    Number.isFinite(Number(sellingPrice)) &&
    Number(sellingPrice) > 0;

  const financialReady =
    Boolean(selectedCrop) && validPrice && validExpenses;

  const revenue =
    productionQuintals * Number(sellingPrice || 0);

  const profit = revenue - totalExpenses;

  const roi =
    totalExpenses > 0
      ? (profit / totalExpenses) * 100
      : null;

  const breakEven =
    productionQuintals > 0
      ? totalExpenses / productionQuintals
      : null;

  function downloadPlan() {
    if (!financialReady) return;

    const report = [
      "AGRIPREDICT - INTELLIGENT FARMING PLAN",
      "====================================",
      "",
      `District: ${district}`,
      `Season: ${season}`,
      `Year: ${year}`,
      `Farm area: ${area} acres`,
      `Soil type: ${soil || "Not provided"}`,
      `Irrigation: ${irrigation || "Not provided"}`,
      "",
      `Selected crop: ${localizeAgriculturalCropName(selectedCrop.crop_name)}`,
      `Historical data support: ${selectedCrop.recommendation_score}/100`,
      `Estimated yield: ${selectedCrop.yield_kg_per_acre} kg/acre`,
      `Estimated production: ${number(selectedCrop.total_production_kg)} kg`,
      `Production in quintals: ${number(productionQuintals)}`,
      "",
      "CULTIVATION EXPENSES",
      ...Object.entries(expenses).map(
        ([key, value]) => `${key}: ${money(value)}`
      ),
      "",
      `Assumed selling price: ${money(sellingPrice)}/quintal`,
      `Estimated revenue: ${money(revenue)}`,
      `Total expenses: ${money(totalExpenses)}`,
      `Estimated profit/loss: ${money(profit)}`,
      `ROI: ${roi === null ? "Not applicable" : number(roi) + "%"}`,
      `Break-even price: ${breakEven === null ? "Not applicable" : money(breakEven) + "/quintal"}`,
      "",
      "IMPORTANT LIMITATIONS",
      "Yield is estimated from historical district records.",
      "Soil and weather suitability are not validated.",
      "Selling price and expenses are user assumptions.",
      "This is not a verified harvest-price forecast.",
      "Actual production and profit may differ.",
      "",
      ...(selectedCrop.warnings || []),
    ].join("\n");

    const blob = new Blob([report], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "intelligent-farming-plan.txt";
    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="ifp-container">
      <header className="ifp-header">
        <small>SMART AGRICULTURAL PLANNING</small>
        <h2>Intelligent Farm Planner</h2>
        <p>
          Connect farm details, crop recommendations,
          production estimates and financial planning.
        </p>
      </header>

      <section className="ifp-panel">
        <h3>1. Farm Details</h3>

        {farmsLoading && <p>Loading saved farms...</p>}
        {farmsError && <p role="alert">{farmsError}</p>}

        <form onSubmit={generateRecommendations}>
          <label>
            Select Saved Farm
            <select
              value={farmId}
              disabled={loading}
              onChange={(e) => selectFarm(e.target.value)}
            >
              <option value="">
                Enter farm details manually
              </option>

              {farms.map((farm) => (
                <option
                  key={farm.farm_id}
                  value={String(farm.farm_id)}
                >
                  {farm.farm_name} - {farm.district}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            className="ifp-secondary"
            onClick={() => onNavigate("settings")}
          >
            Manage Saved Farms
          </button>

          <fieldset disabled={loading}>
            <div className="ifp-grid">
              <label>
                District
                <select
                  value={district}
                  onChange={(e) => {
                    setDistrict(e.target.value);
                    clearResults();
                  }}
                  required
                >
                  <option value="">Select district</option>
                  {districts.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Farm Area (Acres)
                <input
                  type="number"
                  min="0.01"
                  max="100000"
                  step="0.01"
                  value={area}
                  onChange={(e) => {
                    setArea(e.target.value);
                    clearResults();
                  }}
                  required
                />
              </label>

              <label>
                Soil Type
                <input
                  value={soil}
                  placeholder="e.g. Black soil"
                  onChange={(e) => {
                    setSoil(e.target.value);
                    setShowPlan(false);
                  }}
                />
              </label>

              <label>
                Irrigation Type
                <select
                  value={irrigation}
                  onChange={(e) => {
                    setIrrigation(e.target.value);
                    setShowPlan(false);
                  }}
                >
                  <option value="">Select irrigation</option>
                  {Array.from(
                    new Set([
                      "Rain-fed",
                      "Drip",
                      "Canal",
                      "Borewell",
                      "Sprinkler",
                      irrigation,
                    ].filter(Boolean))
                  ).map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Agricultural Season
                <select
                  value={season}
                  onChange={(e) => {
                    setSeason(e.target.value);
                    clearResults();
                  }}
                  required
                >
                  <option value="">Select season</option>
                  {SEASONS.map((item) => (
                    <option key={item} value={item}>
                      {localizeSeason(item)}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Crop Year
                <input
                  type="number"
                  min="2023"
                  max="2100"
                  value={year}
                  onChange={(e) => {
                    setYear(e.target.value);
                    clearResults();
                  }}
                  required
                />
              </label>
            </div>
          </fieldset>

          <button type="submit" disabled={loading}>
            {loading
              ? "Analysing farm..."
              : "Analyse Farm & Recommend Crops"}
          </button>
        </form>

        {error && (
          <div className="ifp-error" role="alert">
            {error}
          </div>
        )}
      </section>

      <section className="ifp-panel">
        <h3>2. Soil & Weather Information</h3>

        <div className="ifp-grid">
          <div className="ifp-metric">
            <span>Soil Type</span>
            <strong>{soil || "Not provided"}</strong>
          </div>

          <div className="ifp-metric">
            <span>Irrigation</span>
            <strong>{irrigation || "Not provided"}</strong>
          </div>
        </div>

        <p className="ifp-note">
          Soil information is farmer-entered.
          Laboratory soil testing is recommended.
          Soil and irrigation do not currently affect
          the recommendation score.
        </p>

        <button
          type="button"
          onClick={loadWeather}
          disabled={weatherLoading}
        >
          {weatherLoading
            ? "Fetching weather..."
            : "Get Current Location Weather"}
        </button>

        {weatherError && (
          <p className="ifp-error">{weatherError}</p>
        )}

        {weather && (
          <>
            <div className="ifp-grid">
              <div className="ifp-metric">
                <span>Temperature</span>
                <strong>
                  {weather.temperature ?? "N/A"} °C
                </strong>
              </div>

              <div className="ifp-metric">
                <span>Humidity</span>
                <strong>
                  {weather.humidity ?? "N/A"} %
                </strong>
              </div>

              <div className="ifp-metric">
                <span>Reported Rainfall</span>
                <strong>
                  {weather.rainfall ?? "N/A"} mm
                </strong>
              </div>

              <div className="ifp-metric">
                <span>Weather Source</span>
                <strong>
                  {weather.source || "Weather provider"}
                </strong>
              </div>
            </div>

            <p className="ifp-note">
              Weather is for your device location,
              which may differ from the selected farm.
              It is not used in the yield estimate.
            </p>
          </>
        )}
      </section>

      {result && (
        <section className="ifp-panel">
          <h3>3. Select a Crop</h3>

          <p>
            {result.total_eligible_crops} eligible crops
            found in {result.district}.
          </p>

          <div className="ifp-crops">
            {(result.recommendations || []).map((crop) => (
              <button
                type="button"
                key={crop.crop_name}
                className={`ifp-crop ${selectedCrop?.crop_name === crop.crop_name
                    ? "selected"
                    : ""
                  }`}
                onClick={() => {
                  setSelectedCrop(crop);
                  setSellingPrice("");
                  setShowPlan(false);
                }}
              >
                <strong>{localizeAgriculturalCropName(crop.crop_name)}</strong>

                <span>
                  {crop.recommendation_score}/100
                  historical support
                </span>

                <span>
                  {number(crop.total_production_kg)}
                  {" "}kg estimated production
                </span>
              </button>
            ))}
          </div>

          {!result.recommendations?.length && (
            <p>No supported crops were found.</p>
          )}

          <p className="ifp-note">
            Rankings represent historical data coverage,
            not proven crop suitability.
          </p>
        </section>
      )}

      {selectedCrop && (
        <>
          <section className="ifp-panel">
            <h3>4. Crop Production Estimation</h3>

            <div className="ifp-grid">
              {[
                ["Selected Crop", localizeAgriculturalCropName(selectedCrop.crop_name)],
                ["Farm Area", `${area} acres`],
                [
                  "Yield per Acre",
                  `${number(selectedCrop.yield_kg_per_acre)} kg`,
                ],
                [
                  "Total Production",
                  `${number(selectedCrop.total_production_kg)} kg`,
                ],
                [
                  "Production in Quintals",
                  number(productionQuintals),
                ],
                [
                  "Production in Tonnes",
                  number(selectedCrop.total_production_tonnes),
                ],
              ].map(([label, value]) => (
                <div className="ifp-metric" key={label}>
                  <span>{label}</span>
                  <strong>{value}</strong>
                </div>
              ))}
            </div>

            <p className="ifp-note">
              Method: {selectedCrop.prediction_method}.
              Latest historical year:
              {" "}{selectedCrop.latest_historical_year}.
            </p>
          </section>

          <section className="ifp-panel">
            <h3>5. Market & Selling Assistance</h3>

            <FarmPlannerMarket
              key={`${district}-${selectedCrop.crop_name}`}
              district={district}
              cropName={selectedCrop.crop_name}
            />

            <p className="ifp-note">
              Verified future harvest prices are currently
              unavailable. Enter an assumed selling price
              in the profitability calculator below.
            </p>
          </section>

          <section className="ifp-panel">
            <h3>6. Cultivation Expenses & Profit</h3>

            <label>
              Assumed Selling Price (₹/Quintal)
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={sellingPrice}
                placeholder="Enter expected selling price"
                onChange={(e) => {
                  setSellingPrice(e.target.value);
                  setShowPlan(false);
                }}
              />
            </label>

            <h4>Total expenses for the entire farm</h4>

            <div className="ifp-grid">
              {[
                ["seeds", "Seeds"],
                ["fertilizer", "Fertilizer & Pesticides"],
                ["labour", "Labour"],
                ["irrigation", "Irrigation"],
                ["transport", "Transportation"],
                ["other", "Other Expenses"],
              ].map(([key, label]) => (
                <label key={key}>
                  {label} (₹)
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={expenses[key]}
                    placeholder="Enter amount or 0"
                    onChange={(e) => {
                      setExpenses((current) => ({
                        ...current,
                        [key]: e.target.value,
                      }));
                      setShowPlan(false);
                    }}
                  />
                </label>
              ))}
            </div>

            {financialReady ? (
              <div className="ifp-grid">
                <div className="ifp-metric">
                  <span>Total Expenses</span>
                  <strong>{money(totalExpenses)}</strong>
                </div>

                <div className="ifp-metric">
                  <span>Estimated Revenue</span>
                  <strong>{money(revenue)}</strong>
                </div>

                <div className="ifp-metric">
                  <span>Estimated Profit / Loss</span>
                  <strong
                    className={
                      profit >= 0
                        ? "ifp-positive"
                        : "ifp-negative"
                    }
                  >
                    {money(profit)}
                  </strong>
                </div>

                <div className="ifp-metric">
                  <span>Return on Investment</span>
                  <strong>
                    {roi === null
                      ? "N/A"
                      : `${number(roi)}%`}
                  </strong>
                </div>

                <div className="ifp-metric">
                  <span>Break-even Price / Quintal</span>
                  <strong>
                    {breakEven === null
                      ? "N/A"
                      : money(breakEven)}
                  </strong>
                </div>
              </div>
            ) : (
              <p className="ifp-note">
                Enter a selling price and all expenses.
                Enter 0 for any expense that does not apply.
              </p>
            )}

            <p className="ifp-note">
              These calculations are based on your
              assumptions, not guaranteed market returns.
            </p>

            <button
              type="button"
              disabled={!financialReady}
              onClick={() => setShowPlan(true)}
            >
              Generate Complete Farming Plan
            </button>
          </section>
        </>
      )}

      {showPlan && selectedCrop && financialReady && (
        <section className="ifp-panel ifp-report">
          <h3>7. Final Farming Plan</h3>

          <div className="ifp-grid">
            {[
              ["District", district],
              ["Season", localizeSeason(season)],
              ["Year", year],
              ["Selected Crop", localizeAgriculturalCropName(selectedCrop.crop_name)],
              ["Farm Area", `${area} acres`],
              ["Soil", soil || "Not provided"],
              ["Irrigation", irrigation || "Not provided"],
              [
                "Estimated Production",
                `${number(productionQuintals)} quintals`,
              ],
              ["Assumed Selling Price", money(sellingPrice)],
              ["Total Expenses", money(totalExpenses)],
              ["Estimated Revenue", money(revenue)],
              ["Estimated Profit / Loss", money(profit)],
            ].map(([label, value]) => (
              <div className="ifp-metric" key={label}>
                <span>{label}</span>
                <strong>{value}</strong>
              </div>
            ))}
          </div>

          <h4>Important Limitations</h4>

          <ul>
            {(selectedCrop.warnings || []).map(
              (warning, index) => (
                <li key={index}>{warning}</li>
              )
            )}
            <li>
              Financial estimates use farmer-entered
              prices and expenses.
            </li>
          </ul>

          <button type="button" onClick={downloadPlan}>
            Download Farming Plan
          </button>
        </section>
      )}
    </div>
  );
}

export default IntelligentFarmPlanner;