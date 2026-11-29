import NearestMandi from "./NearestMandi";
import AdvancedMarketLatest from "./AdvancedMarketLatest";
import AdvancedMarketHistory from "./AdvancedMarketHistory";
import AdvancedMarketTrends from "./AdvancedMarketTrends";
import { useEffect, useRef, useState } from "react";
import AdvancedMarketPrediction from "./AdvancedMarketPrediction";
import AdvancedMarketReliability from "./AdvancedMarketReliability";
import {
  getAdvancedMarketDistricts,
  getAdvancedMarketCommodities,
  getAdvancedMarketMarkets,
  getAdvancedMarketVarieties,
  getAdvancedMarketCoverage,
} from "../services/api";

import "./AdvancedMarketPrice.css";

const formatNumber = (value) =>
  value == null
    ? "—"
    : Number(value).toLocaleString("en-IN");

function AdvancedMarketPrice({
  initialFilters,
  liveLocation,
  onSelectionChange,
}) {
  const initialFiltersRef = useRef(initialFilters);
  const [activeTab, setActiveTab] = useState("latest");
  // Selection states
  const [district, setDistrict] = useState(initialFilters?.district || "");
  const [commodityId, setCommodityId] = useState(
    initialFilters?.commodityId ? String(initialFilters.commodityId) : ""
  );
  const [marketId, setMarketId] = useState(
    initialFilters?.marketId ? String(initialFilters.marketId) : ""
  );
  const [variety, setVariety] = useState("");
  const [grade, setGrade] = useState("");

  // Dropdown data
  const [districts, setDistricts] = useState([]);
  const [commodities, setCommodities] = useState([]);
  const [markets, setMarkets] = useState([]);
  const [varieties, setVarieties] = useState([]);

  // Dataset coverage
  const [coverage, setCoverage] = useState(null);

  // Request states
  const [loading, setLoading] = useState("");
  const [error, setError] = useState("");
  const [coverageError, setCoverageError] = useState("");

  // Load districts
  useEffect(() => {
    const controller = new AbortController();

    setLoading("districts");

    getAdvancedMarketDistricts(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          const options = data.districts || [];
          setDistricts(options);
          const initialDistrict = initialFiltersRef.current?.district;
          if (initialDistrict && options.includes(initialDistrict)) {
            setDistrict(initialDistrict);
          }
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(err.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading("");
        }
      });

    return () => controller.abort();
  }, []);

  // Load dataset coverage
  useEffect(() => {
    const controller = new AbortController();

    getAdvancedMarketCoverage(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setCoverage(data.summary);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setCoverageError(err.message);
        }
      });

    return () => controller.abort();
  }, []);

  // Load commodities for selected district
  useEffect(() => {
    if (!district) return;

    const controller = new AbortController();

    setLoading("commodities");
    setError("");

    getAdvancedMarketCommodities(
      district,
      controller.signal
    )
      .then((data) => {
        if (!controller.signal.aborted) {
          const options = data.commodities || [];
          setCommodities(options);
          const requestedCommodity = String(
            initialFiltersRef.current?.commodityId ||
              initialFiltersRef.current?.commodity ||
              ""
          ).trim().toLowerCase();
          const match = options.find(
            (item) =>
              String(item.commodity_id).toLowerCase() === requestedCommodity ||
              String(item.display_name || "").trim().toLowerCase() === requestedCommodity
          );
          if (match) setCommodityId(String(match.commodity_id));
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(err.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading("");
        }
      });

    return () => controller.abort();
  }, [district]);

  // Load markets for selected commodity
  useEffect(() => {
    if (!district || !commodityId) return;

    const controller = new AbortController();

    setLoading("markets");
    setError("");

    getAdvancedMarketMarkets(
      district,
      commodityId,
      controller.signal
    )
      .then((data) => {
        if (!controller.signal.aborted) {
          const options = data.markets || [];
          setMarkets(options);
          const requestedMarket = String(
            initialFiltersRef.current?.marketId ||
              initialFiltersRef.current?.market ||
              ""
          ).trim().toLowerCase();
          const match = options.find(
            (item) =>
              String(item.market_id).toLowerCase() === requestedMarket ||
              String(item.market_name || "").trim().toLowerCase() === requestedMarket
          );
          if (match) setMarketId(String(match.market_id));
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(err.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading("");
        }
      });

    return () => controller.abort();
  }, [district, commodityId]);

  // Load variety and grade combinations
  useEffect(() => {
    if (!district || !commodityId || !marketId) return;

    const controller = new AbortController();

    setLoading("varieties");
    setError("");

    getAdvancedMarketVarieties(
      district,
      commodityId,
      marketId,
      controller.signal
    )
      .then((data) => {
        if (!controller.signal.aborted) {
          setVarieties(data.varieties || []);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(err.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading("");
        }
      });

    return () => controller.abort();
  }, [district, commodityId, marketId]);

  // Unique variety names
  const varietyOptions = [
    ...new Set(
      varieties.map((item) => item.variety ?? "")
    ),
  ];

  // Grades for the selected variety
  const gradeOptions = [
    ...new Set(
      varieties
        .filter(
          (item) => (item.variety ?? "") === variety
        )
        .map((item) => item.grade ?? "")
    ),
  ];

  // Reset dependent selections
  const handleDistrictChange = (value) => {
    setDistrict(value);
    setCommodityId("");
    setMarketId("");
    setVariety("");
    setGrade("");

    setCommodities([]);
    setMarkets([]);
    setVarieties([]);
    setLoading("");
    setError("");
    onSelectionChange?.({ district: value, marketId: "", market: "" });
  };

  const handleCommodityChange = (value) => {
    setCommodityId(value);
    setMarketId("");
    setVariety("");
    setGrade("");

    setMarkets([]);
    setVarieties([]);
    setLoading("");
    setError("");
    const selected = commodities.find(
      (item) => String(item.commodity_id) === String(value)
    );
    onSelectionChange?.({
      crop: selected?.display_name || "",
      marketId: "",
      market: "",
    });
  };

  const handleMarketChange = (value) => {
    setMarketId(value);
    setVariety("");
    setGrade("");

    setVarieties([]);
    setLoading("");
    setError("");
    const selected = markets.find(
      (item) => String(item.market_id) === String(value)
    );
    onSelectionChange?.({
      marketId: value,
      market: selected?.market_name || "",
    });
  };

  const handleVarietyChange = (value) => {
    setVariety(value);
    setGrade("");
  };

  const selectedCommodity = commodities.find(
    (item) => String(item.commodity_id) === String(commodityId)
  );

  const selectedMarket = markets.find(
    (item) => String(item.market_id) === String(marketId)
  );

  const selectedSeries = varieties.find(
    (item) =>
      (item.variety ?? "") === variety &&
      (item.grade ?? "") === grade
  );

  return (
    <section className="amp-dashboard">

      {/* Page heading */}
      <header className="amp-header">
        <p className="amp-eyebrow">
          AGRICULTURAL MARKET INTELLIGENCE
        </p>

        <h2>Market Price Analysis</h2>

        <p>
          Explore Karnataka mandi observations,
          historical price trends and machine learning
          forecast demonstrations.
        </p>
      </header>

      {/* Coverage summary */}
      <div className="amp-coverage-grid">
        {[
          ["Market Records", coverage?.total_records],
          ["Districts", coverage?.total_districts],
          ["Market Identities", coverage?.total_markets],
          ["Commodity Identities", coverage?.total_commodities],
        ].map(([label, value]) => (
          <article className="amp-stat-card" key={label}>
            <span>{label}</span>
            <strong>{formatNumber(value)}</strong>
          </article>
        ))}
      </div>

      {coverage && (
        <p className="amp-data-period">
          Dataset period: {coverage.earliest_date}
          {" — "}
          {coverage.latest_date}
        </p>
      )}

      {coverageError && (
        <p className="amp-error" role="alert">
          Coverage unavailable: {coverageError}
        </p>
      )}

      {/* Data verification warning */}
      <div className="amp-warning">
        <strong>Data verification notice</strong>
        <p>
          Market mappings are provisional.
          Price currency and measurement units remain
          unverified. Forecasts are historical
          demonstrations, not live selling advice.
        </p>
      </div>

      {/* Dynamic filters */}
      <div className="amp-filter-panel">
        <h3>Market Selection</h3>

        <div className="amp-filter-grid">

          <div className="amp-field">
            <label htmlFor="amp-state">State</label>
            <input
              id="amp-state"
              value="Karnataka"
              readOnly
            />
          </div>

          <div className="amp-field">
            <label htmlFor="amp-district">District</label>
            <select
              id="amp-district"
              value={district}
              onChange={(e) =>
                handleDistrictChange(e.target.value)
              }
            >
              <option value="">Select District</option>

              {districts.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="amp-field">
            <label htmlFor="amp-commodity">Commodity</label>
            <select
              id="amp-commodity"
              value={commodityId}
              disabled={!district || loading === "commodities"}
              onChange={(e) =>
                handleCommodityChange(e.target.value)
              }
            >
              <option value="">Select Commodity</option>

              {commodities.map((item) => (
                <option
                  key={item.commodity_id}
                  value={item.commodity_id}
                >
                  {item.display_name}
                </option>
              ))}
            </select>
          </div>

          <div className="amp-field">
            <label htmlFor="amp-market">Mandi Market</label>
            <select
              id="amp-market"
              value={marketId}
              disabled={!commodityId || loading === "markets"}
              onChange={(e) =>
                handleMarketChange(e.target.value)
              }
            >
              <option value="">Select Market</option>

              {markets.map((item) => (
                <option
                  key={item.market_id}
                  value={item.market_id}
                >
                  {item.market_name}
                </option>
              ))}
            </select>
          </div>

          <div className="amp-field">
            <label htmlFor="amp-variety">Variety</label>
            <select
              id="amp-variety"
              value={variety}
              disabled={!marketId || loading === "varieties"}
              onChange={(e) =>
                handleVarietyChange(e.target.value)
              }
            >
              <option value="">Select Variety</option>

              {varietyOptions.filter(Boolean).map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="amp-field">
            <label htmlFor="amp-grade">Grade</label>
            <select
              id="amp-grade"
              value={grade}
              disabled={!variety}
              onChange={(e) => setGrade(e.target.value)}
            >
              <option value="">Select Grade</option>

              {gradeOptions.filter(Boolean).map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

        </div>

        {loading && (
          <p className="amp-status" role="status">
            Loading {loading}...
          </p>
        )}

        {error && (
          <p className="amp-error" role="alert">
            {error}
          </p>
        )}
      </div>

      {/* Selected market information */}
      {selectedCommodity && (
        <div className="amp-selection-panel">
          <h3>Selected Market Information</h3>

          <div className="amp-coverage-grid">
            <article className="amp-stat-card">
              <span>Commodity</span>
              <strong>{selectedCommodity.display_name}</strong>
            </article>

            <article className="amp-stat-card">
              <span>Commodity Records</span>
              <strong>
                {formatNumber(selectedCommodity.total_records)}
              </strong>
            </article>

            <article className="amp-stat-card">
              <span>Available Markets</span>
              <strong>
                {formatNumber(selectedCommodity.total_markets)}
              </strong>
            </article>

            <article className="amp-stat-card">
              <span>Latest Commodity Date</span>
              <strong>
                {selectedCommodity.latest_date || "—"}
              </strong>
            </article>
          </div>

          {selectedMarket && (
            <p>
              Selected market: {selectedMarket.market_name}
            </p>
          )}

          {variety && grade && selectedSeries && (
            <div className="amp-series-details">
              <h4>Selected Historical Series</h4>

              <p>Variety: {variety}</p>
              <p>Grade: {grade}</p>

              <p>
                Historical records:{" "}
                {formatNumber(selectedSeries.total_records)}
              </p>

              <p>
                Available period:{" "}
                {selectedSeries.earliest_date}
                {" — "}
                {selectedSeries.latest_date}
              </p>
            </div>
          )}
        </div>
      )}
      {/* Latest Market Prices */}
      
      {/* Market navigation */}
      <div
        className="amp-unified-tabs"
        role="group"
        aria-label="Market analysis sections"
      >
        {[
          { id: "latest", label: "Latest Prices" },
          { id: "history", label: "Historical Prices" },
          { id: "trends", label: "Market Trends" },
          { id: "forecast", label: "Price Forecast" },
          { id: "nearby", label: "Nearby Mandis" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`amp-tab-button ${
              activeTab === tab.id ? "active" : ""
            }`}
            aria-pressed={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Market tab content */}
      <div className="amp-tab-content">

        {activeTab === "latest" && (
          <AdvancedMarketLatest
            district={district}
            commodityId={commodityId}
            marketId={marketId}
          />
        )}

        {activeTab === "history" && (
          <AdvancedMarketHistory
            district={district}
            commodityId={commodityId}
            marketId={marketId}
          />
        )}

        {activeTab === "trends" && (
          <AdvancedMarketTrends
            district={district}
            commodityId={commodityId}
            marketId={marketId}
            variety={variety}
            grade={grade}
            selectedSeries={selectedSeries}
          />
        )}

        {activeTab === "forecast" && (
          <div className="amp-forecast-content">

            <AdvancedMarketPrediction
              district={district}
              commodityId={commodityId}
              marketId={marketId}
              variety={variety}
              grade={grade}
              selectedSeries={selectedSeries}
            />

            <AdvancedMarketReliability
              district={district}
              commodityId={commodityId}
              marketId={marketId}
              variety={variety}
              grade={grade}
              selectedSeries={selectedSeries}
            />

          </div>
        )}

        {activeTab === "nearby" && (
          <div className="amp-nearest-mandi">

            <div className="amp-warning">
              Nearby market prices and units require
              verification. Distances are geographic,
              not road travel distances. Do not use
              unverified prices as selling advice.
            </div>

            <NearestMandi
              liveLocation={liveLocation}
              commodity={
                selectedCommodity?.display_name || ""
              }
            />

          </div>
        )}

      </div>

    </section>
  );
}

export default AdvancedMarketPrice;
