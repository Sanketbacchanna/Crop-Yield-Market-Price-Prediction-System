import { useEffect, useState } from "react";

import {
  getAdvancedMarketForecastSupport,
} from "../services/api";

import "./AdvancedMarketReliability.css";

const MODEL_NAMES = {
  WeightedAverage: "Weighted Average",
  RandomForest: "Random Forest",
  XGBoost: "XGBoost",
};

function formatNumber(value, decimals = 0) {
  if (
    value === null ||
    value === undefined ||
    !Number.isFinite(Number(value))
  ) {
    return "N/A";
  }

  return Number(value).toLocaleString("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function formatPercent(value) {
  const formatted = formatNumber(value, 2);

  return formatted === "N/A"
    ? formatted
    : `${formatted}%`;
}

function formatDate(value) {
  if (!value) return "Not available";

  const date = new Date(
    `${String(value).slice(0, 10)}T00:00:00Z`
  );

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function getFreshnessClass(status) {
  switch (String(status || "").toLowerCase()) {
    case "today":
    case "recent":
    case "fresh":
      return "amr-success";

    case "delayed":
      return "amr-warning";

    case "outdated":
      return "amr-danger";

    default:
      return "amr-neutral";
  }
}

function FreshnessCard({ title, date, freshness }) {
  return (
    <div className="amr-stat-card">
      <span className="amr-stat-label">{title}</span>

      <strong>{formatDate(date)}</strong>

      <span
        className={`amr-badge ${getFreshnessClass(
          freshness?.status
        )}`}
      >
        {freshness?.status || "Unknown"}
      </span>

      <small>
        {freshness?.age_days != null
          ? `${formatNumber(freshness.age_days)} days old`
          : "Data age unavailable"}
      </small>
    </div>
  );
}

function VerificationItem({ label, verified }) {
  return (
    <div className="amr-verification-item">
      <span>{label}</span>

      <span
        className={`amr-badge ${
          verified === true
            ? "amr-success"
            : "amr-warning"
        }`}
      >
        {verified === true
          ? "Verified"
          : verified === false
            ? "Pending"
            : "Unknown"}
      </span>
    </div>
  );
}

function HorizonCard({ profile }) {
  const data = profile.data_support || {};
  const performance = profile.performance || {};
  const freshness = profile.freshness || {};

  const available =
    profile.historical_demo_eligible === true;

  return (
    <article className="amr-horizon-card">
      <div className="amr-horizon-header">
        <h4>{profile.horizon_days}-Day Forecast</h4>

        <span
          className={`amr-badge ${
            available ? "amr-success" : "amr-neutral"
          }`}
        >
          {available ? "Demo supported" : "Unavailable"}
        </span>
      </div>

      <p className="amr-model-name">
        {MODEL_NAMES[profile.selected_model] ||
          profile.selected_model ||
          "No model available"}
      </p>

      <div className="amr-error-summary">
        <span>Historical test MAPE</span>

        <strong>
          {formatPercent(performance.mape_pct)}
        </strong>

        <small>
          {performance.error_category ||
            "Evaluation unavailable"}
        </small>
      </div>

      <div className="amr-metric-list">
        <div>
          <span>Training samples</span>
          <strong>
            {formatNumber(data.training_samples)}
          </strong>
        </div>

        <div>
          <span>Validation samples</span>
          <strong>
            {formatNumber(data.validation_samples)}
          </strong>
        </div>

        <div>
          <span>Test samples</span>
          <strong>
            {formatNumber(data.test_samples)}
          </strong>
        </div>

        <div>
          <span>Market records</span>
          <strong>
            {formatNumber(data.market_records)}
          </strong>
        </div>

        <div>
          <span>Feature records</span>
          <strong>
            {formatNumber(data.feature_records)}
          </strong>
        </div>

        <div>
          <span>Reporting days</span>
          <strong>
            {formatNumber(data.reporting_days)}
          </strong>
        </div>

        <div>
          <span>MAE</span>
          <strong>
            {formatNumber(performance.mae, 2)}
          </strong>
        </div>

        <div>
          <span>RMSE</span>
          <strong>
            {formatNumber(performance.rmse, 2)}
          </strong>
        </div>

        <div>
          <span>Test WAPE</span>
          <strong>
            {formatPercent(performance.wape_pct)}
          </strong>
        </div>

        <div>
          <span>Median percentage error</span>
          <strong>
            {formatPercent(performance.median_ape_pct)}
          </strong>
        </div>

        <div>
          <span>90th percentile error</span>
          <strong>
            {formatPercent(performance.p90_ape_pct)}
          </strong>
        </div>

        <div>
          <span>Direction accuracy</span>

          <strong
            className={
              performance.direction_accuracy_pct === 0
                ? "amr-danger-text"
                : ""
            }
          >
            {formatPercent(
              performance.direction_accuracy_pct
            )}
          </strong>
        </div>

        <div>
          <span>Latest market observation</span>
          <strong>
            {formatDate(
              freshness.latest_market_observation
            )}
          </strong>
        </div>

        <div>
          <span>Latest feature date</span>
          <strong>
            {formatDate(freshness.latest_feature_date)}
          </strong>
        </div>

        <div>
          <span>Feature freshness</span>

          <span
            className={`amr-badge ${getFreshnessClass(
              freshness.feature_freshness?.status
            )}`}
          >
            {freshness.feature_freshness?.status ||
              "Unknown"}
          </span>
        </div>
      </div>

      {performance.direction_accuracy_pct === 0 && (
        <div className="amr-inline-warning">
          The model did not correctly classify price
          direction in its historical test observations.
          Low price error does not guarantee reliable
          price movement predictions.
        </div>
      )}

      <div className="amr-profile-status">
        <strong>Model selection reason</strong>

        <p>
          {profile.selection_reason ||
            "Not available"}
        </p>

        <strong>Forecast status</strong>

        <p>
          {profile.status || "Not available"}
        </p>
      </div>

      {profile.blockers?.length > 0 && (
        <details className="amr-blocker-details">
          <summary>
            View forecast limitations (
            {profile.blockers.length})
          </summary>

          <ul>
            {profile.blockers.map((blocker, index) => (
              <li key={`${blocker}-${index}`}>
                {blocker}
              </li>
            ))}
          </ul>
        </details>
      )}
    </article>
  );
}

function ReliabilityContent({
  district,
  commodityId,
  marketId,
  variety,
  grade,
}) {
  const [support, setSupport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadReliability() {
      setLoading(true);
      setError("");
      setSupport(null);

      try {
        const response =
          await getAdvancedMarketForecastSupport(
            {
              district,
              commodity_id: commodityId,
              market_id: marketId,
              variety: variety ?? "",
              grade: grade ?? "",
            },
            controller.signal
          );

        if (controller.signal.aborted) return;

        if (!response?.success) {
          throw new Error(
            response?.message ||
              "Unable to retrieve forecast reliability."
          );
        }

        setSupport(response);
      } catch (err) {
        if (
          controller.signal.aborted ||
          err.name === "AbortError"
        ) {
          return;
        }

        setError(
          err.message ||
            "Unable to retrieve forecast reliability."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadReliability();

    return () => controller.abort();
  }, [
    district,
    commodityId,
    marketId,
    variety,
    grade,
    refreshKey,
  ]);

  if (loading) {
    return (
      <div className="amr-message" role="status">
        Analysing forecast reliability...
      </div>
    );
  }

  if (error) {
    return (
      <div className="amr-error" role="alert">
        <p>{error}</p>

        <button
          type="button"
          className="amr-refresh-button"
          onClick={() =>
            setRefreshKey((previous) => previous + 1)
          }
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!support) return null;

  const profiles = Array.isArray(support.horizons)
    ? [...support.horizons].sort(
        (a, b) => a.horizon_days - b.horizon_days
      )
    : [];

  const availableProfiles = profiles.filter(
    (profile) => profile.model_available === true
  );

  const supportedHorizons = Array.isArray(
    support.supported_demo_horizons
  )
    ? support.supported_demo_horizons
    : [];

  const freshness =
    availableProfiles[0]?.freshness || {};

  function verificationStatus(field) {
    if (!availableProfiles.length) return null;

    if (
      availableProfiles.every(
        (profile) => profile[field] === true
      )
    ) {
      return true;
    }

    if (
      availableProfiles.some(
        (profile) => profile[field] === false
      )
    ) {
      return false;
    }

    return null;
  }

  const blockers = [
    ...new Set(
      profiles.flatMap((profile) =>
        Array.isArray(profile.blockers)
          ? profile.blockers
          : []
      )
    ),
  ];

  return (
    <>
      <div className="amr-selection-bar">
        <span>
          District: <strong>{district}</strong>
        </span>

        <span>
          Variety: <strong>{variety || "N/A"}</strong>
        </span>

        <span>
          Grade: <strong>{grade || "N/A"}</strong>
        </span>
      </div>

      <div className="amr-toolbar">
        <span>
          Assessment date:{" "}
          <strong>
            {formatDate(support.assessment_date)}
          </strong>
        </span>

        <button
          type="button"
          className="amr-refresh-button"
          onClick={() =>
            setRefreshKey((previous) => previous + 1)
          }
        >
          Refresh
        </button>
      </div>

      <div className="amr-stat-grid">
        <div className="amr-stat-card">
          <span className="amr-stat-label">
            Historical forecast support
          </span>

          <strong>
            {supportedHorizons.length} / 3
          </strong>

          <small>
            {supportedHorizons.length
              ? supportedHorizons
                  .map((day) => `${day}-Day`)
                  .join(", ")
              : "No supported horizons"}
          </small>
        </div>

        <FreshnessCard
          title="Latest market observation"
          date={freshness.latest_market_observation}
          freshness={freshness.market_freshness}
        />

        <FreshnessCard
          title="Latest model feature date"
          date={freshness.latest_feature_date}
          freshness={freshness.feature_freshness}
        />

        <div className="amr-stat-card">
          <span className="amr-stat-label">
            Production forecast
          </span>

          <strong
            className={
              support.production_forecast_available
                ? ""
                : "amr-danger-text"
            }
          >
            {support.production_forecast_available
              ? "Available"
              : "Disabled"}
          </strong>

          <small>
            {support.historical_demo_available
              ? "Historical demonstration available"
              : "Historical demonstration unavailable"}
          </small>
        </div>
      </div>

      <p className="amr-freshness-note">
        Freshness summary is based on the first available
        model profile in the deployment registry.
        Individual horizon dates are displayed below.
        Registry data may not reflect newly synchronized
        market observations.
      </p>

      <div className="amr-verification-panel">
        <h3>Data Verification & Readiness</h3>

        <div className="amr-verification-grid">
          <VerificationItem
            label="Price unit verification"
            verified={verificationStatus("unit_verified")}
          />

          <VerificationItem
            label="Market identity verification"
            verified={verificationStatus(
              "mapping_verified"
            )}
          />

          <VerificationItem
            label="Independent model validation"
            verified={verificationStatus(
              "independently_validated"
            )}
          />

          <VerificationItem
            label="Production approval"
            verified={verificationStatus(
              "production_approved"
            )}
          />

          <div className="amr-verification-item">
            <span>Profitability calculations</span>

            <span
              className={`amr-badge ${
                support.profitability_eligible
                  ? "amr-success"
                  : "amr-danger"
              }`}
            >
              {support.profitability_eligible
                ? "Eligible"
                : "Disabled"}
            </span>
          </div>

          <div className="amr-verification-item">
            <span>Model profiles found</span>

            <strong>
              {formatNumber(
                support.model_profiles_found
              )}
            </strong>
          </div>
        </div>
      </div>

      <div className="amr-section-heading">
        <h3>Historical Model Reliability</h3>

        <p>
          Model evaluation results for each forecast
          horizon.
        </p>
      </div>

      {profiles.length ? (
        <div className="amr-horizon-grid">
          {profiles.map((profile) => (
            <HorizonCard
              key={profile.horizon_days}
              profile={profile}
            />
          ))}
        </div>
      ) : (
        <div className="amr-message">
          No historical model profiles are available
          for this market selection.
        </div>
      )}

      {blockers.length > 0 && (
        <div className="amr-limitations">
          <h3>Forecast Readiness Limitations</h3>

          <p>
            The following issues must be addressed before
            enabling production forecasts.
          </p>

          <ul>
            {blockers.map((blocker) => (
              <li key={blocker}>{blocker}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="amr-explanation">
        <h3>Understanding Model Performance</h3>

        <div className="amr-explanation-grid">
          <div>
            <strong>MAPE</strong>
            <p>
              Average absolute percentage difference
              between predicted and actual prices.
              Lower values indicate lower historical
              prediction error.
            </p>
          </div>

          <div>
            <strong>WAPE</strong>
            <p>
              Total absolute prediction error relative
              to the total actual price values.
            </p>
          </div>

          <div>
            <strong>Direction Accuracy</strong>
            <p>
              Percentage of test observations where the
              model correctly identified increasing,
              decreasing or unchanged prices.
            </p>
          </div>

          <div>
            <strong>Data Freshness</strong>
            <p>
              Indicates how old the market observations
              and model input features are.
            </p>
          </div>
        </div>
      </div>

      {support.warnings?.length > 0 && (
        <div className="amr-warnings">
          <strong>Important information</strong>

          <ul>
            {support.warnings.map((warning, index) => (
              <li key={`${warning}-${index}`}>
                {warning}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="amr-source">
        Source:{" "}
        {support.source ||
          "Market forecast deployment registry"}
      </div>
    </>
  );
}

export default function AdvancedMarketReliability({
  district,
  commodityId,
  marketId,
  variety,
  grade,
  selectedSeries,
}) {
  const selectionComplete = Boolean(
    district &&
      commodityId &&
      marketId &&
      selectedSeries
  );

  return (
    <section className="amr-container">
      <div className="amr-header">
        <span className="amr-eyebrow">
          MODEL TRANSPARENCY
        </span>

        <h2>Forecast Reliability & Data Freshness</h2>

        <p>
          Understand historical model performance,
          data quality and forecast readiness before
          interpreting market price predictions.
        </p>
      </div>

      {!selectionComplete ? (
        <div className="amr-message">
          Select a district, commodity, market,
          variety and grade to view forecast reliability.
        </div>
      ) : (
        <ReliabilityContent
          key={JSON.stringify([
            district,
            commodityId,
            marketId,
            variety,
            grade,
          ])}
          district={district}
          commodityId={commodityId}
          marketId={marketId}
          variety={variety}
          grade={grade}
        />
      )}
    </section>
  );
}