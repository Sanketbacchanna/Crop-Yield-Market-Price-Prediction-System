
import { useEffect, useState } from "react";
import { getAdvancedMarketLatest } from "../services/api";

import "./AdvancedMarketLatest.css";

const PAGE_SIZE = 10;

const formatPrice = (value) => {
  if (value === null || value === undefined) {
    return "—";
  }

  return Number(value).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const formatDate = (value) => {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
};

function LatestMarketTable({
  district,
  commodityId,
  marketId,
}) {
  const [data, setData] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const fetchLatestPrices = async () => {
      setLoading(true);
      setError("");
      setData(null);

      try {
        const response = await getAdvancedMarketLatest(
          {
            district,
            commodity_id: commodityId,
            market_id: marketId,
            page,
            limit: PAGE_SIZE,
          },
          controller.signal
        );

        if (!controller.signal.aborted) {
          if (response.success === false) {
            throw new Error(
              response.message || "Unable to load market prices."
            );
          }

          setData(response);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err.message || "Failed to load latest market prices."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchLatestPrices();

    return () => controller.abort();
  }, [
    district,
    commodityId,
    marketId,
    page,
    refreshKey,
  ]);

  const records = data?.records || [];
  const totalPages = data?.total_pages || 0;
  const freshness = data?.freshness;

  const freshnessClass = {
    Today: "today",
    Recent: "recent",
    Delayed: "delayed",
    Outdated: "outdated",
  }[freshness?.status] || "unknown";

  return (
    <section className="aml-panel">

      {/* Section heading */}
      <div className="aml-header">
        <div>
          <p className="aml-eyebrow">
            MARKET OBSERVATIONS
          </p>

          <h3>Latest Recorded Prices</h3>

          <p className="aml-description">
            Most recent stored mandi observations
            for the selected location and commodity.
          </p>
        </div>

        <button
          type="button"
          className="aml-refresh"
          disabled={loading}
          onClick={() =>
            setRefreshKey((previous) => previous + 1)
          }
        >
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <div className="aml-loading" role="status">
          <span className="aml-spinner" />
          Loading latest market prices...
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="aml-error" role="alert">
          <strong>Unable to load market prices</strong>
          <p>{error}</p>

          <button
            type="button"
            onClick={() =>
              setRefreshKey((previous) => previous + 1)
            }
          >
            Try Again
          </button>
        </div>
      )}

      {/* Data summary */}
      {!loading && !error && data && (
        <>
          <div className="aml-summary-grid">

            <article className="aml-summary-card">
              <span>Latest Reporting Date</span>
              <strong>
                {formatDate(data.latest_date)}
              </strong>
            </article>

            <article className="aml-summary-card">
              <span>Data Freshness</span>

              <strong
                className={`aml-badge ${freshnessClass}`}
              >
                {freshness?.status || "Unavailable"}
              </strong>
            </article>

            <article className="aml-summary-card">
              <span>Data Age</span>

              <strong>
                {freshness?.age_days == null
                  ? "—"
                  : `${freshness.age_days} ${
                      freshness.age_days === 1
                        ? "day"
                        : "days"
                    }`}
              </strong>
            </article>

            <article className="aml-summary-card">
              <span>Total Observations</span>

              <strong>
                {Number(
                  data.total_records || 0
                ).toLocaleString("en-IN")}
              </strong>
            </article>

          </div>

          {/* Data availability warning */}
          <div className="aml-notice">
            <strong>Stored market observations</strong>

            <p>
              {data.warning ||
                "Price currency and measurement units remain unverified."}
              {" "}These prices are not a live API feed.
            </p>
          </div>

          {/* Empty state */}
          {records.length === 0 ? (
            <div className="aml-empty">
              <h4>No market observations available</h4>

              <p>
                No synchronized daily observations were
                found for this selection.
              </p>

              <p>
                Try another market or commodity.
                Historical records may still be available.
              </p>
            </div>
          ) : (
            <>
              {/* Market price table */}
              <div className="aml-table-wrapper">
                <table className="aml-table">
                  <thead>
                    <tr>
                      <th>Market</th>
                      <th>Commodity</th>
                      <th>Variety</th>
                      <th>Grade</th>
                      <th>Arrival Date</th>
                      <th>Min Price</th>
                      <th>Max Price</th>
                      <th>Modal Price</th>
                      <th>Unit Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {records.map((record, index) => (
                      <tr
                        key={
                          record.id ??
                          `${record.market_id}-${index}`
                        }
                      >
                        <td>
                          <strong>
                            {record.market_name}
                          </strong>

                          <small>
                            {record.district_name}
                          </small>
                        </td>

                        <td>
                          {record.commodity_name || "—"}
                        </td>

                        <td>{record.variety || "—"}</td>

                        <td>{record.grade || "—"}</td>

                        <td>
                          {formatDate(record.arrival_date)}
                        </td>

                        <td className="aml-number">
                          {formatPrice(record.min_price)}
                        </td>

                        <td className="aml-number">
                          {formatPrice(record.max_price)}
                        </td>

                        <td className="aml-modal-price">
                          {formatPrice(record.modal_price)}
                        </td>

                        <td>
                          <span
                            className={`aml-unit ${
                              record.unit_verified
                                ? "verified"
                                : "unverified"
                            }`}
                          >
                            {record.unit_verified
                              ? "Verified"
                              : "Unverified"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="aml-pagination">
                <span>
                  Showing{" "}
                  {(page - 1) * PAGE_SIZE + 1}
                  {"–"}
                  {Math.min(
                    page * PAGE_SIZE,
                    data.total_records
                  )}
                  {" of "}
                  {data.total_records} observations
                </span>

                <div className="aml-page-controls">
                  <button
                    type="button"
                    disabled={page <= 1 || loading}
                    onClick={() =>
                      setPage((previous) => previous - 1)
                    }
                  >
                    Previous
                  </button>

                  <span>
                    Page {page} of {totalPages}
                  </span>

                  <button
                    type="button"
                    disabled={
                      page >= totalPages || loading
                    }
                    onClick={() =>
                      setPage((previous) => previous + 1)
                    }
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}

          {/* Source */}
          <div className="aml-source">
            <strong>Data Source:</strong>{" "}
            {data.source || "Synchronized market observations"}
          </div>
        </>
      )}
    </section>
  );
}

function AdvancedMarketLatest({
  district,
  commodityId = "",
  marketId = "",
}) {
  if (!district) {
    return (
      <section className="aml-panel">
        <h3>Latest Recorded Prices</h3>

        <div className="aml-empty">
          Select a district to explore the latest
          available mandi observations.
        </div>
      </section>
    );
  }

  return (
    <LatestMarketTable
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

export default AdvancedMarketLatest;
