
import { useEffect, useState } from "react";
import { getAdvancedMarketHistory } from "../services/api";

import "./AdvancedMarketHistory.css";

const PAGE_SIZE = 20;

const formatPrice = (value) =>
  value == null
    ? "—"
    : Number(value).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });

const formatNumber = (value) =>
  Number(value || 0).toLocaleString("en-IN");

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Kolkata",
      })
    : "—";

// Protect exported CSV cells from spreadsheet formulas
const escapeCSV = (value) => {
  let text = String(value ?? "");

  if (/^[\s]*[=+\-@]/.test(text)) {
    text = "'" + text;
  }

  return `"${text.replace(/"/g, '""')}"`;
};

function HistoricalMarketTable({
  district,
  commodityId,
  marketId,
}) {
  const [data, setData] = useState(null);
  const [page, setPage] = useState(1);

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [appliedDates, setAppliedDates] = useState({
    start_date: "",
    end_date: "",
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [dateError, setDateError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  // Fetch historical market prices
  useEffect(() => {
    const controller = new AbortController();

    const fetchHistory = async () => {
      setLoading(true);
      setError("");
      setData(null);

      try {
        const response = await getAdvancedMarketHistory(
          {
            district,
            commodity_id: commodityId,
            market_id: marketId,
            start_date: appliedDates.start_date,
            end_date: appliedDates.end_date,
            page,
            limit: PAGE_SIZE,
          },
          controller.signal
        );

        if (!controller.signal.aborted) {
          if (response.success === false) {
            throw new Error(
              response.message ||
                "Unable to load historical prices."
            );
          }

          setData(response);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err.message ||
              "Failed to load historical market prices."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchHistory();

    return () => controller.abort();
  }, [
    district,
    commodityId,
    marketId,
    appliedDates,
    page,
    refreshKey,
  ]);

  const records = data?.records || [];
  const totalRecords = data?.total_records || 0;
  const totalPages = data?.total_pages || 0;

  // Apply date filters
  const handleSearch = (event) => {
    event.preventDefault();
    setDateError("");

    if (startDate && endDate && startDate > endDate) {
      setDateError(
        "Start date must be earlier than or equal to end date."
      );
      return;
    }

    setPage(1);

    setAppliedDates({
      start_date: startDate,
      end_date: endDate,
    });
  };

  // Reset date filters
  const handleReset = () => {
    setStartDate("");
    setEndDate("");
    setDateError("");
    setPage(1);

    setAppliedDates({
      start_date: "",
      end_date: "",
    });
  };

  // Export only currently displayed records
  const handleExport = () => {
    if (!records.length) return;

    const columns = [
      ["District", "district_name"],
      ["Market", "market_name"],
      ["Commodity", "display_name"],
      ["Variety", "variety"],
      ["Grade", "grade"],
      ["Arrival Date", "arrival_date"],
      ["Minimum Price", "min_price"],
      ["Maximum Price", "max_price"],
      ["Modal Price", "modal_price"],
      ["Currency", "price_currency"],
      ["Price Unit", "price_unit"],
      ["Unit Verified", "unit_verified"],
      ["Extreme Price Candidate", "extreme_price_candidate"],
      ["Quality Status", "quality_status"],
      ["Source", "source_type"],
    ];

    const header = columns
      .map(([label]) => escapeCSV(label))
      .join(",");

    const rows = records.map((record) =>
      columns
        .map(([, key]) => escapeCSV(record[key]))
        .join(",")
    );

    const csv = "\uFEFF" + [header, ...rows].join("\r\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;

    link.download =
      `market_history_${district}_page_${page}.csv`
        .replace(/[^a-zA-Z0-9_.-]/g, "_");

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <section className="amh-panel">
      {/* Header */}
      <div className="amh-header">
        <div>
          <p className="amh-eyebrow">
            HISTORICAL MARKET INTELLIGENCE
          </p>

          <h3>Historical Market Prices</h3>

          <p className="amh-description">
            Explore historical mandi prices using
            district, commodity, market and date filters.
          </p>
        </div>

        <button
          type="button"
          className="amh-export"
          disabled={loading || !records.length}
          onClick={handleExport}
        >
          Export Current Page CSV
        </button>
      </div>

      {/* Date filters */}
      <form
        className="amh-filter-form"
        onSubmit={handleSearch}
      >
        <div className="amh-field">
          <label htmlFor="amh-start-date">
            Start Date
          </label>

          <input
            id="amh-start-date"
            type="date"
            value={startDate}
            onChange={(e) =>
              setStartDate(e.target.value)
            }
          />
        </div>

        <div className="amh-field">
          <label htmlFor="amh-end-date">
            End Date
          </label>

          <input
            id="amh-end-date"
            type="date"
            value={endDate}
            onChange={(e) =>
              setEndDate(e.target.value)
            }
          />
        </div>

        <div className="amh-filter-actions">
          <button
            type="submit"
            className="amh-primary-button"
          >
            Search History
          </button>

          <button
            type="button"
            className="amh-secondary-button"
            onClick={handleReset}
          >
            Reset
          </button>
        </div>
      </form>

      {dateError && (
        <p className="amh-error" role="alert">
          {dateError}
        </p>
      )}

      {/* Loading state */}
      {loading && (
        <div className="amh-loading" role="status">
          <span className="amh-spinner" />
          Loading historical market records...
        </div>
      )}

      {/* Error state */}
      {!loading && error && (
        <div className="amh-error" role="alert">
          <strong>Unable to load historical prices</strong>

          <p>{error}</p>

          <button
            type="button"
            className="amh-secondary-button"
            onClick={() =>
              setRefreshKey((previous) => previous + 1)
            }
          >
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && data && (
        <>
          {/* Summary cards */}
          <div className="amh-summary-grid">
            <article className="amh-summary-card">
              <span>Total Matching Records</span>
              <strong>{formatNumber(totalRecords)}</strong>
            </article>

            <article className="amh-summary-card">
              <span>Records on Current Page</span>
              <strong>{records.length}</strong>
            </article>

            <article className="amh-summary-card">
              <span>Current Page</span>
              <strong>
                {totalPages ? page : 0}
              </strong>
            </article>

            <article className="amh-summary-card">
              <span>Total Pages</span>
              <strong>{formatNumber(totalPages)}</strong>
            </article>
          </div>

          <div className="amh-notice">
            <strong>Historical data verification</strong>

            <p>
              {data.warning ||
                "Price currency and measurement units remain unverified."}
              {" "}Flagged extreme prices require additional review.
            </p>
          </div>

          {/* Empty state */}
          {records.length === 0 ? (
            <div className="amh-empty">
              <h4>No historical records found</h4>

              <p>
                Try changing the date range or
                selecting another commodity or market.
              </p>

              {page > 1 && (
                <button
                  type="button"
                  className="amh-secondary-button"
                  onClick={() => setPage(1)}
                >
                  Return to First Page
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Historical market table */}
              <div className="amh-table-wrapper">
                <table className="amh-table">
                  <thead>
                    <tr>
                      <th>Arrival Date</th>
                      <th>Market</th>
                      <th>Commodity</th>
                      <th>Variety</th>
                      <th>Grade</th>
                      <th>Min Price</th>
                      <th>Max Price</th>
                      <th>Modal Price</th>
                      <th>Data Quality</th>
                    </tr>
                  </thead>

                  <tbody>
                    {records.map((record, index) => (
                      <tr
                        key={`${record.market_id}-${record.arrival_date}-${index}`}
                      >
                        <td>
                          {formatDate(record.arrival_date)}
                        </td>

                        <td>
                          <strong>
                            {record.market_name}
                          </strong>

                          <small>
                            {record.district_name}
                          </small>
                        </td>

                        <td>
                          {record.display_name || "—"}
                        </td>

                        <td>{record.variety || "—"}</td>

                        <td>{record.grade || "—"}</td>

                        <td className="amh-number">
                          {formatPrice(record.min_price)}
                        </td>

                        <td className="amh-number">
                          {formatPrice(record.max_price)}
                        </td>

                        <td className="amh-modal">
                          {formatPrice(record.modal_price)}
                        </td>

                        <td>
                          <div className="amh-quality">
                            <span
                              className={`amh-badge ${
                                record.unit_verified
                                  ? "verified"
                                  : "unverified"
                              }`}
                            >
                              {record.unit_verified
                                ? "Unit Verified"
                                : "Unit Unverified"}
                            </span>

                            {record.extreme_price_candidate && (
                              <span className="amh-badge extreme">
                                Extreme Price Flag
                              </span>
                            )}

                            <small>
                              {record.quality_status || ""}
                            </small>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Server-side pagination */}
              <div className="amh-pagination">
                <span>
                  Showing{" "}
                  {formatNumber(
                    (page - 1) * PAGE_SIZE + 1
                  )}
                  {"–"}
                  {formatNumber(
                    Math.min(
                      page * PAGE_SIZE,
                      totalRecords
                    )
                  )}
                  {" of "}
                  {formatNumber(totalRecords)}
                  {" records"}
                </span>

                <div className="amh-page-controls">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage(1)}
                  >
                    First
                  </button>

                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() =>
                      setPage((previous) => previous - 1)
                    }
                  >
                    Previous
                  </button>

                  <span>
                    {formatNumber(page)}
                    {" / "}
                    {formatNumber(totalPages)}
                  </span>

                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() =>
                      setPage((previous) => previous + 1)
                    }
                  >
                    Next
                  </button>

                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage(totalPages)}
                  >
                    Last
                  </button>
                </div>
              </div>
            </>
          )}

          <div className="amh-source">
            <strong>Data Source:</strong>{" "}
            {data.source || "Unified historical Parquet"}
          </div>
        </>
      )}
    </section>
  );
}

function AdvancedMarketHistory({
  district,
  commodityId,
  marketId = "",
}) {
  if (!district || !commodityId) {
    return (
      <section className="amh-panel">
        <h3>Historical Market Prices</h3>

        <div className="amh-empty">
          Select a district and commodity to explore
          historical market prices.
        </div>
      </section>
    );
  }

  return (
    <HistoricalMarketTable
      key={JSON.stringify([
        district,
        commodityId,
        marketId,
      ])}
      district={district}
      commodityId={commodityId}
      marketId={marketId}
    />
  );
}

export default AdvancedMarketHistory;
