
import { useEffect, useState } from "react";
import AdvancedMarketReliability from "./AdvancedMarketReliability";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

import {
  getAdvancedMarketForecastSupport,
  getAdvancedMarketPrediction,
} from "../services/api";

import "./AdvancedMarketPrediction.css";

const HORIZONS = [7, 15, 30];

const MODEL_NAMES = {
  WeightedAverage: "Weighted Average",
  RandomForest: "Random Forest",
  XGBoost: "XGBoost",
};

function formatNumber(value, digits = 2) {
  if (value === null || value === undefined || value === "") {
    return "—";
  }

  const number = Number(value);

  if (!Number.isFinite(number)) return "—";

  return number.toLocaleString("en-IN", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatPercent(value) {
  if (value === null || value === undefined) return "—";

  const number = Number(value);

  if (!Number.isFinite(number)) return "—";

  return `${number > 0 ? "+" : ""}${number.toFixed(2)}%`;
}

function modelName(value) {
  return MODEL_NAMES[value] || value || "Unavailable";
}

function PredictionCard({ horizon, forecast }) {
  if (!forecast?.prediction_available) {
    return (
      <article className="amp-forecast-card amp-unavailable">
        <div className="amp-card-heading">
          <h4>{horizon}-Day Forecast</h4>
          <span className="amp-status">Unavailable</span>
        </div>

        <div className="amp-unavailable-value">—</div>

        <p>
          {forecast?.reason ||
            forecast?.message ||
            "Insufficient supported historical data for this horizon."}
        </p>
      </article>
    );
  }

  const performance = forecast.model_performance || {};
  const error = forecast.demonstration_error || {};
  const change = Number(forecast.predicted_price_change_pct);

  const directionClass =
    change > 0
      ? "amp-increasing"
      : change < 0
        ? "amp-decreasing"
        : "amp-stable";

  return (
    <article className="amp-forecast-card">
      <div className="amp-card-heading">
        <h4>{horizon}-Day Forecast</h4>
        <span className="amp-status amp-supported">
          Historical
        </span>
      </div>

      <div className="amp-predicted-price">
        {formatNumber(forecast.predicted_price)}
      </div>

      <div className={`amp-direction ${directionClass}`}>
        {change > 0 ? "↑" : change < 0 ? "↓" : "→"}{" "}
        {formatPercent(forecast.predicted_price_change_pct)}
        {" · "}
        {forecast.predicted_direction || "Unknown"}
      </div>

      <div className="amp-target-date">
        Target: {formatDate(forecast.forecast_target_date)}
      </div>

      <div className="amp-card-details">
        <div>
          <span>Selected model</span>
          <strong>{modelName(forecast.selected_model)}</strong>
        </div>

        <div>
          <span>Actual historical price</span>
          <strong>
            {formatNumber(forecast.actual_historical_price)}
          </strong>
        </div>

        <div>
          <span>Demonstration error</span>
          <strong>
            {formatNumber(error.absolute_percentage_error)}%
          </strong>
        </div>

        <div>
          <span>Historical test MAPE</span>
          <strong>
            {formatNumber(performance.test_mape_pct)}%
          </strong>
        </div>

        <div>
          <span>Historical test WAPE</span>
          <strong>
            {formatNumber(performance.test_wape_pct)}%
          </strong>
        </div>

        <div>
          <span>Test observations</span>
          <strong>
            {formatNumber(performance.test_samples, 0)}
          </strong>
        </div>
      </div>
    </article>
  );
}

function PredictionContent({
  district,
  commodityId,
  marketId,
  variety,
  grade,
  selectedSeries,
}) {
  const [asOfDate, setAsOfDate] = useState("");
  const [support, setSupport] = useState(null);
  const [supportLoading, setSupportLoading] = useState(true);
  const [supportError, setSupportError] = useState("");

  const [prediction, setPrediction] = useState(null);
  const [predictionLoading, setPredictionLoading] =
    useState(false);
  const [predictionError, setPredictionError] = useState("");
  const [request, setRequest] = useState(null);

  const selection = {
    district,
    commodity_id: commodityId,
    market_id: marketId,
    variety,
    grade,
  };

  // Check model availability whenever the selection changes.
  useEffect(() => {
    const controller = new AbortController();

    setSupportLoading(true);
    setSupportError("");
    setSupport(null);

    getAdvancedMarketForecastSupport(
      {
        district,
        commodity_id: commodityId,
        market_id: marketId,
        variety,
        grade,
      },
      controller.signal
    )
      .then((data) => {
        if (!controller.signal.aborted) {
          setSupport(data);
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setSupportError(
            error.message || "Unable to check forecast support."
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setSupportLoading(false);
        }
      });

    return () => controller.abort();
  }, [district, commodityId, marketId, variety, grade]);

  // Generate historical predictions.
  useEffect(() => {
    if (!request) return;

    const controller = new AbortController();

    setPredictionLoading(true);
    setPredictionError("");
    setPrediction(null);

    getAdvancedMarketPrediction(request, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          if (!data.success) {
            throw new Error(
              data.message || "Unable to generate predictions."
            );
          }

          setPrediction(data);
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setPredictionError(
            error.message || "Prediction request failed."
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setPredictionLoading(false);
        }
      });

    return () => controller.abort();
  }, [request]);

  function handlePredict(event) {
    event.preventDefault();

    setRequest({
      ...selection,
      as_of_date: asOfDate,
    });
  }

  function handleReset() {
    setAsOfDate("");
    setRequest(null);
    setPrediction(null);
    setPredictionError("");
    setPredictionLoading(false);
  }

  const supportedHorizons = Array.isArray(
    support?.supported_demo_horizons
  )
    ? support.supported_demo_horizons
    : [];

  const forecasts = Array.isArray(prediction?.forecasts)
    ? prediction.forecasts
    : [];

  const availableForecasts = forecasts.filter(
    (item) => item.prediction_available
  );

  const chartData =
    prediction?.common_forecast_origin_date &&
      availableForecasts.length > 0
      ? [
        {
          date: formatDate(
            prediction.common_forecast_origin_date
          ),
          predicted: prediction.common_reference_price,
          actual: prediction.common_reference_price,
        },
        ...[...availableForecasts]
          .sort((a, b) => a.horizon_days - b.horizon_days)
          .map((item) => ({
            date: formatDate(item.forecast_target_date),
            predicted: item.predicted_price,
            actual: item.actual_historical_price,
          })),
      ]
      : [];

  const canPredict =
    support?.historical_demo_available === true;

  return (
    <>
      <div className="amp-selection">
        <span>District: <strong>{district}</strong></span>
        <span>Variety: <strong>{variety || "—"}</strong></span>
        <span>Grade: <strong>{grade || "—"}</strong></span>
      </div>

      {supportLoading && (
        <div className="amp-notice">
          Checking model availability...
        </div>
      )}

      {supportError && (
        <div className="amp-error">{supportError}</div>
      )}

      {support && !supportLoading && (
        <div className="amp-support-panel">
          <div>
            <span className="amp-small-label">
              Historical model availability
            </span>

            <strong>
              {canPredict
                ? "Historical demonstration supported"
                : "Forecast unavailable"}
            </strong>
          </div>

          <div className="amp-horizon-badges">
            {HORIZONS.map((horizon) => (
              <span
                key={horizon}
                className={
                  supportedHorizons.includes(horizon)
                    ? "amp-horizon amp-horizon-active"
                    : "amp-horizon"
                }
              >
                {horizon} Days
              </span>
            ))}
          </div>

          {!canPredict && (
            <p className="amp-support-message">
              This market combination does not currently have
              sufficient validated historical forecast support.
              Historical market prices may still be available.
            </p>
          )}
        </div>
      )}

      <form className="amp-controls" onSubmit={handlePredict}>
        <label className="amp-date-field">
          Historical forecast date (optional)

          <input
            type="date"
            min="2025-01-01"
            max="2026-04-20"
            value={asOfDate}
            onChange={(event) =>
              setAsOfDate(event.target.value)
            }
          />

          <small>
            Leave empty to use the latest eligible common
            historical date.
          </small>
        </label>

        <button
          type="submit"
          className="amp-primary-button"
          disabled={
            !canPredict || supportLoading || predictionLoading
          }
        >
          {predictionLoading
            ? "Generating..."
            : "Generate Historical Forecast"}
        </button>

        <button
          type="button"
          className="amp-secondary-button"
          onClick={handleReset}
        >
          Reset
        </button>
      </form>

      {predictionLoading && (
        <div className="amp-notice">
          Generating forecasts using the selected historical
          models...
        </div>
      )}

      {predictionError && (
        <div className="amp-error">{predictionError}</div>
      )}

      {prediction && availableForecasts.length === 0 && (
        <div className="amp-notice">
          No eligible historical predictions are available
          for the selected date and market combination.
        </div>
      )}

      {prediction && availableForecasts.length > 0 && (
        <>
          <div className="amp-reference-panel">
            <div>
              <span>Historical reference price</span>
              <strong>
                {formatNumber(
                  prediction.common_reference_price
                )}
              </strong>
            </div>

            <div>
              <span>Common forecast origin</span>
              <strong>
                {formatDate(
                  prediction.common_forecast_origin_date
                )}
              </strong>
            </div>

            <div>
              <span>Available forecasts</span>
              <strong>
                {availableForecasts.length} / 3
              </strong>
            </div>

            <div>
              <span>Price unit</span>
              <strong>Unverified</strong>
            </div>
          </div>

          <div className="amp-forecast-grid">
            {HORIZONS.map((horizon) => (
              <PredictionCard
                key={horizon}
                horizon={horizon}
                forecast={forecasts.find(
                  (item) => item.horizon_days === horizon
                )}
              />
            ))}
          </div>

          {chartData.length > 1 && (
            <div className="amp-chart-panel">
              <h4>Predicted vs Actual Historical Prices</h4>

              <p>
                All displayed forecasts use the same
                historical reference date.
              </p>

              <div className="amp-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={chartData}
                    margin={{
                      top: 15,
                      right: 20,
                      bottom: 10,
                      left: 10,
                    }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#e5e7eb"
                    />

                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 19 }}
                    />

                    <YAxis
                      tick={{ fontSize: 19 }}
                      domain={[0, "auto"]}
                      tickFormatter={(value) =>
                        formatNumber(value, 0)
                      }
                    />

                    <Tooltip
                      formatter={(value) =>
                        formatNumber(value)
                      }
                    />

                    <Legend />

                    <Line
                      type="linear"
                      dataKey="predicted"
                      name="Predicted Price"
                      stroke="#15803d"
                      strokeWidth={3}
                      dot={{ r: 5 }}
                    />

                    <Line
                      type="linear"
                      dataKey="actual"
                      name="Actual Historical Price"
                      stroke="#2563eb"
                      strokeWidth={2}
                      strokeDasharray="6 4"
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <small>
                Lines connect evaluated forecast horizons.
                They do not represent daily price predictions.
              </small>
            </div>
          )}

        </>
      )}

      <details className="amp-technical-analysis">
        <summary>Technical Analysis</summary>
        {prediction && availableForecasts.length > 0 && (
          <div className="amp-evaluation-panel">
            <h4>Model Performance Evaluation</h4>

            <div className="amp-table-wrapper">
              <table className="amp-table">
                <thead>
                  <tr>
                    <th>Horizon</th>
                    <th>Selected Model</th>
                    <th>Training Samples</th>
                    <th>Validation Samples</th>
                    <th>Test Samples</th>
                    <th>Test MAPE</th>
                    <th>Test WAPE</th>
                    <th>Direction Accuracy</th>
                  </tr>
                </thead>

                <tbody>
                  {availableForecasts.map((item) => {
                    const performance =
                      item.model_performance || {};

                    return (
                      <tr key={item.horizon_days}>
                        <td>{item.horizon_days} Days</td>

                        <td>
                          {modelName(item.selected_model)}
                        </td>

                        <td>
                          {formatNumber(
                            performance.training_samples,
                            0
                          )}
                        </td>

                        <td>
                          {formatNumber(
                            performance.validation_samples,
                            0
                          )}
                        </td>

                        <td>
                          {formatNumber(
                            performance.test_samples,
                            0
                          )}
                        </td>

                        <td>
                          {formatNumber(
                            performance.test_mape_pct
                          )}%
                        </td>

                        <td>
                          {formatNumber(
                            performance.test_wape_pct
                          )}%
                        </td>

                        <td>
                          {formatNumber(
                            performance.direction_accuracy_pct
                          )}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <p className="amp-evaluation-note">
              MAPE and WAPE measure historical prediction
              errors. Lower values are better. These metrics
              are not guarantees of future accuracy.
            </p>
          </div>
        )}
        <AdvancedMarketReliability
          district={district}
          commodityId={commodityId}
          marketId={marketId}
          variety={variety}
          grade={grade}
          selectedSeries={selectedSeries}
        />
      </details>

      <div className="amp-warning-panel">
        <h4>Forecast Verification Notice</h4>

        <ul>
          <li>
            Predictions are historical demonstrations,
            not live future forecasts.
          </li>

          <li>
            Price currency and measurement units remain
            unverified.
          </li>

          <li>
            Actual historical prices are displayed for
            evaluation purposes only.
          </li>

          <li>
            Model selection uses historical validation
            performance.
          </li>

          <li>
            Independent validation and production approval
            are pending.
          </li>

          <li>
            Do not use these forecasts for current selling
            or profitability decisions.
          </li>
        </ul>

        {Array.isArray(prediction?.warnings) &&
          prediction.warnings.length > 0 && (
            <details>
              <summary>Additional model information</summary>

              <ul>
                {prediction.warnings.map((warning, index) => (
                  <li key={index}>{warning}</li>
                ))}
              </ul>
            </details>
          )}
      </div>

      <div className="amp-footer">
        Models: Weighted Average · Random Forest · XGBoost
      </div>
    </>
  );
}

export default function AdvancedMarketPrediction({
  district,
  commodityId,
  marketId,
  variety,
  grade,
  selectedSeries,
}) {
  const selectionComplete =
    Boolean(district) &&
    Boolean(commodityId) &&
    Boolean(marketId) &&
    Boolean(selectedSeries);

  const selectionKey = JSON.stringify([
    district,
    commodityId,
    marketId,
    variety,
    grade,
  ]);

  return (
    <section className="amp-section">
      <div className="amp-section-header">
        <div>
          <div className="amp-eyebrow">
            INTELLIGENT MARKET FORECASTING
          </div>

          <h3>Hybrid Market Price Prediction</h3>

          <p>
            Analyse historical 7-day, 15-day and 30-day
            forecasts using automatically selected models.
          </p>
        </div>

        <span className="amp-header-badge">
          Historical Forecasts
        </span>
      </div>

      {!selectionComplete ? (
        <div className="amp-empty">
          <strong>Select a complete market combination</strong>

          <p>
            Choose a district, commodity, market, variety
            and grade to check forecast availability.
          </p>
        </div>
      ) : (
        <PredictionContent
          key={selectionKey}
          district={district}
          commodityId={commodityId}
          marketId={marketId}
          variety={variety ?? ""}
          grade={grade ?? ""}
          selectedSeries={selectedSeries}
        />
      )}
    </section>
  );
}
