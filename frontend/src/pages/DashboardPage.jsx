
import { useEffect, useState } from "react";

import {
  getAdvancedMarketCoverage,
  getAdvancedYieldHistory,
} from "../services/api";

import "./DashboardPage.css";

const formatNumber = (value) => {
  if (value == null || value === "") return "—";

  const number = Number(value);

  return Number.isFinite(number)
    ? number.toLocaleString("en-IN", {
        maximumFractionDigits: 2,
      })
    : "—";
};

function StatCard({ icon, label, value, description }) {
  return (
    <article className="ad-stat-card">
      <span className="ad-stat-icon">{icon}</span>
      <span className="ad-stat-label">{label}</span>
      <strong>{value}</strong>
      <small>{description}</small>
    </article>
  );
}

const quickActions = [
  {
    icon: "🌱",
    title: "Crop Recommendation",
    description: "Explore crops using historical district data.",
    page: "crop-recommendation",
  },
  {
    icon: "🌾",
    title: "Crop Yield Prediction",
    description: "Estimate your total crop production.",
    page: "yield-prediction",
  },
  {
    icon: "📈",
    title: "Market Price Analysis",
    description: "Explore mandi prices and historical forecasts.",
    page: "market-price",
  },
  {
    icon: "🌦️",
    title: "Weather Information",
    description: "View current weather and forecasts.",
    page: "weather",
  },
  {
    icon: "🚜",
    title: "Farmer Tools",
    description: "Explore nearby mandis and farming services.",
    page: "farmer-tools",
  },
  {
    icon: "📋",
    title: "Prediction History",
    description: "View your saved crop predictions.",
    page: "prediction-history",
  },
];

function DashboardPage({
  currentUser,
  farms = [],
  farmsLoading,
  farmsError,
  weatherLoading,
  weatherError,
  liveLocation,
  liveWeather,
  liveLocationLoading,
  onNavigate,
}) {
  const [coverage, setCoverage] = useState(null);
  const [history, setHistory] = useState(null);

  const [coverageLoading, setCoverageLoading] =
    useState(true);

  const [historyLoading, setHistoryLoading] =
    useState(true);

  const [coverageError, setCoverageError] =
    useState("");

  const [historyError, setHistoryError] =
    useState("");

  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    setCoverageLoading(true);
    setHistoryLoading(true);
    setCoverageError("");
    setHistoryError("");
    setCoverage(null);
    setHistory(null);

    getAdvancedMarketCoverage(controller.signal)
      .then((response) => {
        if (!controller.signal.aborted) {
          setCoverage(response.summary);
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setCoverageError(
            error.message || "Market statistics unavailable."
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setCoverageLoading(false);
        }
      });

    getAdvancedYieldHistory(
      { page: 1, limit: 5 },
      controller.signal
    )
      .then((response) => {
        if (!controller.signal.aborted) {
          setHistory(response);
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setHistoryError(
            error.message || "Prediction history unavailable."
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setHistoryLoading(false);
        }
      });

    return () => controller.abort();
  }, [refreshKey, currentUser?.user_id]);

  const farmList = Array.isArray(farms) ? farms : [];

  const totalArea = farmList.reduce((total, farm) => {
    const area = Number(farm.area_acres);

    return total + (
      Number.isFinite(area) && area > 0 ? area : 0
    );
  }, 0);

  const historyRows =
    history?.data ??
    history?.predictions ??
    history?.records ??
    history?.items ??
    [];

  const recentPredictions = Array.isArray(historyRows)
    ? historyRows.slice(0, 5)
    : [];

  const totalPredictions =
    history?.total ??
    history?.total_records ??
    history?.total_predictions ??
    history?.pagination?.total ??
    history?.pagination?.total_records;

  const coverageValue = (value) =>
    coverageLoading ? "Loading..." : formatNumber(value);

  const farmValue = (value) =>
    farmsLoading
      ? "Loading..."
      : farmsError
        ? "—"
        : formatNumber(value);

  return (
    <div className="ad-dashboard" id="dashboard">

      <header className="ad-header">
        <div>
          <span className="ad-eyebrow">
            AGRIPREDICT · KARNATAKA
          </span>

          <h1>Smart Agriculture Dashboard</h1>

          <p>
            Welcome, {currentUser?.name || "Farmer"}.
            Manage your farms and explore agricultural insights.
          </p>
        </div>

        <button
          type="button"
          className="ad-secondary-button"
          onClick={() => setRefreshKey((value) => value + 1)}
        >
          ↻ Refresh statistics
        </button>
      </header>

      {/* DATASET COVERAGE */}

      <section>
        <div className="ad-section-heading">
          <h2>Karnataka Market Data Coverage</h2>
          <p>
            Historical and stored mandi observations.
          </p>
        </div>

        {coverageError && (
          <p className="ad-error">{coverageError}</p>
        )}

        <div className="ad-stats-grid">

          <StatCard
            icon="📍"
            label="Districts Covered"
            value={coverageValue(coverage?.total_districts)}
            description="Districts in the market dataset"
          />

          <StatCard
            icon="🏪"
            label="Market Identities"
            value={coverageValue(coverage?.total_markets)}
            description="Mapped mandi markets"
          />

          <StatCard
            icon="🌾"
            label="Commodity Identities"
            value={coverageValue(coverage?.total_commodities)}
            description="Recorded agricultural commodities"
          />

          <StatCard
            icon="📊"
            label="Market Records"
            value={coverageValue(coverage?.total_records)}
            description="Stored market observations"
          />

        </div>

        {coverage && (
          <p className="ad-data-note">
            Dataset period: {coverage.earliest_date || "—"}
            {" to "}
            {coverage.latest_date || "—"}.
            Market coverage does not imply live price availability
            or verified forecast support.
          </p>
        )}
      </section>

      {/* PERSONAL FARM STATISTICS */}

      <section>
        <div className="ad-section-heading">
          <h2>My Farm Overview</h2>
          <p>Your registered farms and prediction activity.</p>
        </div>

        {farmsError && (
          <p className="ad-error">{farmsError}</p>
        )}

        <div className="ad-stats-grid">

          <StatCard
            icon="🚜"
            label="Registered Farms"
            value={farmValue(farmList.length)}
            description="Your saved farm profiles"
          />

          <StatCard
            icon="🌿"
            label="Total Farm Area"
            value={
              farmsLoading
                ? "Loading..."
                : farmsError
                  ? "—"
                  : `${formatNumber(totalArea)} acres`
            }
            description="Combined registered land area"
          />

          <StatCard
            icon="📋"
            label="Saved Yield Predictions"
            value={
              historyLoading
                ? "Loading..."
                : formatNumber(totalPredictions)
            }
            description="Advanced prediction history"
          />

          <StatCard
            icon="🌤️"
            label="Current Temperature"
            value={
              weatherLoading
                ? "Loading..."
                : liveWeather?.temperature != null
                  ? `${liveWeather.temperature} °C`
                  : "—"
            }
            description={
              liveLocationLoading
                ? "Finding device location..."
                : liveWeather
                  ? liveLocation?.name || "Device location"
                  : weatherError || "Weather unavailable"
            }
          />

        </div>
      </section>

      {/* INTELLIGENT FARM PLANNER */}

      <section className="ad-planner-banner">

        <div className="ad-planner-content">
          <span className="ad-planner-tag">
            SMART FARMING WORKFLOW
          </span>

          <h2>🌱 Intelligent Farm Planner</h2>

          <p>
            Create a complete farming plan using crop
            recommendations, estimated production, market
            information and your expected farming expenses.
          </p>

          <div className="ad-planner-steps">
            <span>Select Farm</span>
            <span>→</span>
            <span>Choose Crop</span>
            <span>→</span>
            <span>Estimate Yield</span>
            <span>→</span>
            <span>Plan Profit</span>
          </div>

          <button
            type="button"
            className="ad-primary-button"
            onClick={() => onNavigate("farm-planner")}
          >
            Start Farming Plan →
          </button>
        </div>

        <div className="ad-planner-art" aria-hidden="true">
          🌾
        </div>

      </section>

      {/* QUICK ACTIONS */}

      <section>
        <div className="ad-section-heading">
          <h2>Quick Actions</h2>
          <p>Access your smart agriculture services.</p>
        </div>

        <div className="ad-actions-grid">
          {quickActions.map((action) => (
            <button
              type="button"
              key={action.page}
              className="ad-action-card"
              onClick={() => onNavigate(action.page)}
            >
              <span className="ad-action-icon">
                {action.icon}
              </span>

              <div>
                <h3>{action.title}</h3>
                <p>{action.description}</p>
              </div>

              <span className="ad-action-arrow">→</span>
            </button>
          ))}
        </div>
      </section>

      {/* RECENT PREDICTIONS */}

      <section className="ad-history-panel">
        <div className="ad-history-header">
          <div>
            <h2>Recent Yield Predictions</h2>
            <p>Your latest saved advanced estimates.</p>
          </div>

          <button
            type="button"
            className="ad-secondary-button"
            onClick={() => onNavigate("prediction-history")}
          >
            View History →
          </button>
        </div>

        {historyLoading ? (
          <p className="ad-empty">Loading predictions...</p>
        ) : historyError ? (
          <p className="ad-error">{historyError}</p>
        ) : recentPredictions.length === 0 ? (
          <div className="ad-empty">
            <span>🌱</span>
            <h3>No prediction records displayed</h3>
            <p>Generate a crop yield estimate to get started.</p>

            <button
              type="button"
              className="ad-primary-button"
              onClick={() => onNavigate("yield-prediction")}
            >
              Predict Crop Yield
            </button>
          </div>
        ) : (
          <div className="ad-table-wrapper">
            <table className="ad-table">
              <thead>
                <tr>
                  <th>Crop</th>
                  <th>District</th>
                  <th>Season</th>
                  <th>Year</th>
                  <th>Area (acres)</th>
                </tr>
              </thead>

              <tbody>
                {recentPredictions.map((item, index) => (
                  <tr
                    key={
                      item.prediction_id ??
                      item.id ??
                      index
                    }
                  >
                    <td>
                      <strong>
                        {item.crop_name ??
                          item.crop ??
                          item.input?.crop ??
                          "—"}
                      </strong>
                    </td>

                    <td>
                      {item.district ??
                        item.district_name ??
                        item.input?.district ??
                        "—"}
                    </td>

                    <td>
                      {item.season ??
                        item.input?.season ??
                        "—"}
                    </td>

                    <td>
                      {item.year ??
                        item.crop_year ??
                        item.input?.year ??
                        "—"}
                    </td>

                    <td>
                      {formatNumber(
                        item.area_acres ??
                        item.input?.area_acres
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <footer className="ad-footer">
        AgriPredict provides historical estimates and decision
        support. Actual agricultural outcomes may vary.
      </footer>

    </div>
  );
}

export default DashboardPage;
