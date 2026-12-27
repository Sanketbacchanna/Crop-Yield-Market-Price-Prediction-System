
import { useEffect, useState } from "react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Brush,
} from "recharts";

import { getAdvancedMarketTrends } from "../services/api";

import "./AdvancedMarketTrends.css";

const formatNumber = (value) =>
  value == null
    ? "-"
    : Number(value).toLocaleString("en-IN", {
        maximumFractionDigits: 2,
      });

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Kolkata",
      })
    : "-";

const formatPercent = (value) =>
  value == null
    ? "-"
    : `${Number(value) > 0 ? "+" : ""}${Number(value).toFixed(2)}%`;

function MarketTrendChart({
  district,
  commodityId,
  marketId,
  variety,
  grade,
  earliestDate,
  latestDate,
}) {
  const defaultEnd =
    latestDate || new Date().toISOString().slice(0, 10);

  const defaultStart =
    `${defaultEnd.slice(0, 4)}-01-01`;

  const initialStart =
    earliestDate && earliestDate > defaultStart
      ? earliestDate
      : defaultStart;

  // Date and interval filters
  const [startDate, setStartDate] = useState(initialStart);
  const [endDate, setEndDate] = useState(defaultEnd);
  const [interval, setInterval] = useState("monthly");

  // API response states
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [request, setRequest] = useState(null);

  // Chart visibility
  const [showMin, setShowMin] = useState(true);
  const [showMax, setShowMax] = useState(true);
  const [showModal, setShowModal] = useState(true);

  useEffect(() => {
    if (!request) return;

    const controller = new AbortController();

    const fetchTrends = async () => {
      setLoading(true);
      setError("");
      setData(null);

      try {
        const response = await getAdvancedMarketTrends(
          {
            district,
            commodity_id: commodityId,
            market_id: marketId,
            variety,
            grade,
            start_date: request.start_date,
            end_date: request.end_date,
            interval: request.interval,
          },
          controller.signal
        );

        if (!controller.signal.aborted) {
          if (response.success === false) {
            throw new Error(
              response.message || "Unable to load price trends."
            );
          }

          setData(response);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err.message || "Failed to load historical trends."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchTrends();

    return () => controller.abort();
  }, [
    district,
    commodityId,
    marketId,
    variety,
    grade,
    request,
  ]);

  const handleSearch = (event) => {
    event.preventDefault();
    setError("");

    if (!startDate || !endDate) {
      setError("Please select both start and end dates.");
      return;
    }

    if (startDate > endDate) {
      setError("Start date cannot be later than end date.");
      return;
    }

    const days =
      (new Date(endDate) - new Date(startDate)) /
      86400000;

    if (interval === "daily" && days > 366) {
      setError(
        "For daily charts, select a maximum date range of 367 calendar days."
      );
      return;
    }

    setData(null);
    setLoading(true);

    setRequest({
      start_date: startDate,
      end_date: endDate,
      interval,
    });
  };

  const handleReset = () => {
    setStartDate(initialStart);
    setEndDate(defaultEnd);
    setInterval("monthly");
    setRequest(null);
    setData(null);
    setLoading(false);
    setError("");
  };

  const trends = data?.trends || [];
  const summary = data?.summary;

  const directionClass =
    summary?.trend_direction === "Increasing"
      ? "increasing"
      : summary?.trend_direction === "Decreasing"
      ? "decreasing"
      : "stable";

  const chartData = trends.map((item) => ({
    ...item,
    average_min_price:
      item.average_min_price == null
        ? null
        : Number(item.average_min_price),

    average_max_price:
      item.average_max_price == null
        ? null
        : Number(item.average_max_price),

    average_modal_price:
      item.average_modal_price == null
        ? null
        : Number(item.average_modal_price),
  }));

  const summaryCards = [
    [
      "Average Modal Price",
      formatNumber(summary?.average_modal_price),
    ],
    [
      "Highest Modal Price",
      formatNumber(summary?.highest_modal_price),
    ],
    [
      "Lowest Modal Price",
      formatNumber(summary?.lowest_modal_price),
    ],
    [
      "Price Change",
      formatPercent(summary?.price_change_pct),
    ],
    [
      "Trend Direction",
      summary?.trend_direction || "-",
    ],
    [
      "Total Observations",
      formatNumber(summary?.total_observations),
    ],
    [
      "Reporting Days",
      formatNumber(summary?.reporting_days),
    ],
    [
      "Reporting Periods",
      formatNumber(data?.total_periods),
    ],
  ];

  return (
    <section className="amt-panel">
      {/* Header */}
      <div className="amt-header">
        <p className="amt-eyebrow">
          MARKET TREND ANALYTICS
        </p>

        <h3>Historical Market Price Trends</h3>

        <p>
          Analyse historical price movements for the
          selected market, commodity, variety and grade.
        </p>
      </div>

      {/* Selected series */}
      <div className="amt-selection">
        <span>District: <strong>{district}</strong></span>
        <span>Variety: <strong>{variety}</strong></span>
        <span>Grade: <strong>{grade}</strong></span>
      </div>

      {earliestDate && latestDate && (
        <p className="amt-period">
          Available series period:{" "}
          {formatDate(earliestDate)}
          {" - "}
          {formatDate(latestDate)}
        </p>
      )}

      {/* Chart filters */}
      <form
        className="amt-filter-form"
        onSubmit={handleSearch}
      >
        <div className="amt-field">
          <label htmlFor="amt-start">Start Date</label>

          <input
            id="amt-start"
            type="date"
            value={startDate}
            onChange={(e) =>
              setStartDate(e.target.value)
            }
            required
          />
        </div>

        <div className="amt-field">
          <label htmlFor="amt-end">End Date</label>

          <input
            id="amt-end"
            type="date"
            value={endDate}
            onChange={(e) =>
              setEndDate(e.target.value)
            }
            required
          />
        </div>

        <div className="amt-field">
          <label htmlFor="amt-interval">
            Chart Interval
          </label>

          <select
            id="amt-interval"
            value={interval}
            onChange={(e) =>
              setInterval(e.target.value)
            }
          >
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
          </select>
        </div>

        <div className="amt-actions">
          <button
            type="submit"
            className="amt-primary"
            disabled={loading}
          >
            {loading ? "Loading..." : "Analyse Trends"}
          </button>

          <button
            type="button"
            className="amt-secondary"
            onClick={handleReset}
          >
            Reset
          </button>
        </div>
      </form>

      {/* Error state */}
      {error && (
        <div className="amt-error" role="alert">
          {error}
        </div>
      )}

      {/* Initial state */}
      {!request && !loading && !error && (
        <div className="amt-empty">
          Select a date range and chart interval,
          then click Analyse Trends.
        </div>
      )}

      {/* Loading state */}
      {loading && (
        <div className="amt-loading" role="status">
          <span className="amt-spinner" />
          Analysing historical market prices...
        </div>
      )}

      {/* Empty result */}
      {!loading && !error && data && !trends.length && (
        <div className="amt-empty">
          <h4>No price trends available</h4>

          <p>
            No matching observations were found.
            Try another date range.
          </p>
        </div>
      )}

      {/* Trend results */}
      {!loading && !error && data && trends.length > 0 && (
        <>
          <div className="amt-summary-grid">
            {summaryCards.map(([label, value]) => (
              <article
                className="amt-stat-card"
                key={label}
              >
                <span>{label}</span>

                <strong
                  className={
                    label === "Trend Direction" ||
                    label === "Price Change"
                      ? directionClass
                      : ""
                  }
                >
                  {value}
                </strong>
              </article>
            ))}
          </div>

          <div className="amt-chart-panel">
            <div className="amt-chart-heading">
              <div>
                <h4>Historical Price Movement</h4>

                <p>
                  {formatDate(data.selection?.start_date)}
                  {" - "}
                  {formatDate(data.selection?.end_date)}
                  {" | "}
                  {data.selection?.interval}
                </p>
              </div>

              <div className="amt-chart-controls">
                <label>
                  <input
                    type="checkbox"
                    checked={showMin}
                    onChange={(e) =>
                      setShowMin(e.target.checked)
                    }
                  />
                  Minimum
                </label>

                <label>
                  <input
                    type="checkbox"
                    checked={showMax}
                    onChange={(e) =>
                      setShowMax(e.target.checked)
                    }
                  />
                  Maximum
                </label>

                <label>
                  <input
                    type="checkbox"
                    checked={showModal}
                    onChange={(e) =>
                      setShowModal(e.target.checked)
                    }
                  />
                  Modal
                </label>
              </div>
            </div>

            {!showMin && !showMax && !showModal ? (
              <div className="amt-empty">
                Select at least one price line.
              </div>
            ) : (
              <div className="amt-chart">
                <ResponsiveContainer
                  width="100%"
                  height="100%"
                >
                  <LineChart
                    data={chartData}
                    margin={{
                      top: 15,
                      right: 20,
                      left: 5,
                      bottom: 15,
                    }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#e2e8f0"
                    />

                    <XAxis
                      dataKey="period"
                      tickFormatter={formatDate}
                      tick={{ fontSize: 19 }}
                      minTickGap={30}
                    />

                    <YAxis
                      tickFormatter={formatNumber}
                      tick={{ fontSize: 19 }}
                      width={56.25}
                    />

                    <Tooltip
                      labelFormatter={formatDate}
                      formatter={(value, name) => [
                        formatNumber(value),
                        name,
                      ]}
                    />

                    <Legend />

                    {showMin && (
                      <Line
                        type="linear"
                        dataKey="average_min_price"
                        name="Average Minimum"
                        stroke="#2563eb"
                        strokeWidth={2}
                        dot={chartData.length <= 24}
                        connectNulls={false}
                        isAnimationActive={false}
                      />
                    )}

                    {showMax && (
                      <Line
                        type="linear"
                        dataKey="average_max_price"
                        name="Average Maximum"
                        stroke="#f59e0b"
                        strokeWidth={2}
                        dot={chartData.length <= 24}
                        connectNulls={false}
                        isAnimationActive={false}
                      />
                    )}

                    {showModal && (
                      <Line
                        type="linear"
                        dataKey="average_modal_price"
                        name="Average Modal"
                        stroke="#16a34a"
                        strokeWidth={3}
                        dot={chartData.length <= 24}
                        connectNulls={false}
                        isAnimationActive={false}
                      />
                    )}

                    {chartData.length > 12 && (
                      <Brush
                        dataKey="period"
                        height={21}
                        stroke="#166534"
                        tickFormatter={formatDate}
                      />
                    )}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}

            <p className="amt-chart-note">
              Price values use unverified measurement units.
              Only available reporting periods are plotted.
              Lines connect reported periods and do not
              represent observations on missing dates.
            </p>
          </div>

          {/* Historical trend summary */}
          <div className="amt-analysis">
            <h4>Historical Trend Summary</h4>

            <div className="amt-analysis-grid">
              <div>
                <span>First Period Average</span>
                <strong>
                  {formatNumber(
                    summary?.first_period_average_modal_price
                  )}
                </strong>
              </div>

              <div>
                <span>Latest Period Average</span>
                <strong>
                  {formatNumber(
                    summary?.latest_period_average_modal_price
                  )}
                </strong>
              </div>

              <div>
                <span>Absolute Price Change</span>
                <strong>
                  {formatNumber(summary?.price_change)}
                </strong>
              </div>

              <div>
                <span>Latest Observation</span>
                <strong>
                  {formatDate(summary?.latest_observation)}
                </strong>
              </div>
            </div>
          </div>

          {/* Period-wise data */}
          <div className="amt-table-wrapper">
            <table className="amt-table">
              <thead>
                <tr>
                  <th>Period</th>
                  <th>Observations</th>
                  <th>Average Min</th>
                  <th>Average Max</th>
                  <th>Average Modal</th>
                  <th>Median Modal</th>
                </tr>
              </thead>

              <tbody>
                {trends.map((item) => (
                  <tr key={item.period}>
                    <td>{formatDate(item.period)}</td>

                    <td>
                      {formatNumber(item.observations)}
                    </td>

                    <td>
                      {formatNumber(item.average_min_price)}
                    </td>

                    <td>
                      {formatNumber(item.average_max_price)}
                    </td>

                    <td className="amt-modal">
                      {formatNumber(item.average_modal_price)}
                    </td>

                    <td>
                      {formatNumber(item.median_modal_price)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Verification warnings */}
          <div className="amt-warning">
            <strong>Data Verification Notice</strong>

            <ul>
              {(data.warnings || []).map((warning, index) => (
                <li key={index}>{warning}</li>
              ))}
            </ul>
          </div>

          <div className="amt-source">
            <strong>Data Source:</strong>{" "}
            {data.source || "Unified historical Parquet"}
          </div>
        </>
      )}
    </section>
  );
}

function AdvancedMarketTrends({
  district,
  commodityId,
  marketId,
  variety,
  grade,
  selectedSeries,
}) {
  if (
    !district ||
    !commodityId ||
    !marketId ||
    !variety ||
    !grade ||
    !selectedSeries
  ) {
    return (
      <section className="amt-panel">
        <h3>Historical Market Price Trends</h3>

        <div className="amt-empty">
          Select a district, commodity, market,
          variety and grade to analyse price trends.
        </div>
      </section>
    );
  }

  return (
    <MarketTrendChart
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
      earliestDate={selectedSeries.earliest_date}
      latestDate={selectedSeries.latest_date}
    />
  );
}

export default AdvancedMarketTrends;
