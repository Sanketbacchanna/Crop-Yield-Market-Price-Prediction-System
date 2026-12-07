import "./AdvancedYieldHistory.css";
import { useEffect, useState } from "react";

import {
  getAdvancedYieldHistory,
  deleteAdvancedYieldPrediction,
} from "../services/api";
import {
  localizeAgriculturalCropName,
  localizeSeason,
  normalizeModelCropName,
} from "../utils/localization";

const PAGE_SIZE = 10;

const INITIAL_FILTERS = {
  district: "",
  crop: "",
  season: "",
  year: "",
};

function formatNumber(value) {
  return Number(value ?? 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  });
}

function formatDate(value) {
  return value
    ? new Date(value).toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
      })
    : "Not available";
}

export default function AdvancedYieldHistory() {
  const [records, setRecords] = useState([]);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [appliedFilters, setAppliedFilters] =
    useState(INITIAL_FILTERS);

  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const [selectedRecord, setSelectedRecord] =
    useState(null);

  const [deletingId, setDeletingId] = useState(null);

  // FETCH PREDICTION HISTORY

  useEffect(() => {
    const controller = new AbortController();

    async function loadHistory() {
      setLoading(true);
      setError("");
      setRecords([]);

      try {
        const response = await getAdvancedYieldHistory(
          {
            ...appliedFilters,
            page,
            limit: PAGE_SIZE,
          },
          controller.signal
        );

        if (controller.signal.aborted) return;

        if (!response.success) {
          throw new Error("Unable to load prediction history.");
        }

        setRecords(response.data || []);
        setTotal(response.total || 0);
        setTotalPages(response.total_pages || 0);

      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err.message || "Failed to load history.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadHistory();

    return () => controller.abort();

  }, [page, appliedFilters, refreshKey]);

  // FILTERS

  function handleFilterChange(event) {
    const { name, value } = event.target;

    setFilters((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function applyFilters(event) {
    event.preventDefault();

    setPage(1);
    setSelectedRecord(null);

    setAppliedFilters({
      district: filters.district.trim(),
      crop: normalizeModelCropName(filters.crop.trim()),
      season: filters.season,
      year: filters.year,
    });
  }

  function resetFilters() {
    setFilters(INITIAL_FILTERS);
    setAppliedFilters(INITIAL_FILTERS);
    setSelectedRecord(null);
    setPage(1);
    setRefreshKey((value) => value + 1);
  }

  // DELETE PREDICTION

  async function handleDelete(record) {
    const confirmed = window.confirm(
      `Delete the ${localizeAgriculturalCropName(record.crop_name)} prediction for ${record.district}?`
    );

    if (!confirmed) return;

    setDeletingId(record.prediction_id);
    setError("");
    setMessage("");

    try {
      await deleteAdvancedYieldPrediction(
        record.prediction_id
      );

      setMessage("Prediction deleted successfully.");

      if (
        selectedRecord?.prediction_id ===
        record.prediction_id
      ) {
        setSelectedRecord(null);
      }

      if (records.length === 1 && page > 1) {
        setPage((previous) => previous - 1);
      }

      setRefreshKey((value) => value + 1);

    } catch (err) {
      setError(err.message || "Unable to delete prediction.");
    } finally {
      setDeletingId(null);
    }
  }

  // EXPORT CURRENT PAGE AS CSV

  function exportCSV() {
    if (!records.length) return;

    const headers = [
      "Prediction ID",
      "District",
      "Crop",
      "Season",
      "Crop Year",
      "Area Acres",
      "Yield kg per Acre",
      "Total Production kg",
      "Total Production Tonnes",
      "Prediction Method",
      "Prediction Date",
    ];

    const rows = records.map((record) => [
      record.prediction_id,
      record.district,
      localizeAgriculturalCropName(record.crop_name),
      record.season,
      record.crop_year,
      record.area_acres,
      record.yield_kg_per_acre,
      record.total_production_kg,
      record.total_production_tonnes,
      record.prediction_method,
      record.prediction_date,
    ]);

    const escapeCSV = (value) => {
      let text = String(value ?? "");

      // Prevent spreadsheet formula injection.
      if (/^[=+\-@\t\r\n]/.test(text)) {
        text = "'" + text;
      }

      return `"${text.replace(/"/g, '""')}"`;
    };

    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCSV).join(","))
      .join("\n");

    const blob = new Blob(["\uFEFF", csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `yield-history-page-${page}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const districtsOnPage = new Set(
    records.map((record) => record.district)
  ).size;

  return (
    <section className="advanced-history">

      {/* HEADER */}

      <div className="advanced-history-header">
        <div>
          <h2>Advanced Yield Prediction History</h2>

          <p>
            View and manage your saved crop yield estimates.
          </p>
        </div>

        <button
          type="button"
          disabled={loading || deletingId !== null}
          onClick={() =>
            setRefreshKey((value) => value + 1)
          }
        >
          Refresh
        </button>
      </div>

      {/* SUMMARY */}

      <div className="advanced-history-summary">

        <div className="advanced-history-stat">
          <span>Matching Predictions</span>
          <h3>{loading ? "..." : total}</h3>
        </div>

        <div className="advanced-history-stat">
          <span>Districts on This Page</span>
          <h3>{districtsOnPage}</h3>
        </div>

        <div className="advanced-history-stat">
          <span>Records on This Page</span>
          <h3>{records.length}</h3>
        </div>

      </div>

      {/* FILTERS */}

      <form
        className="advanced-history-filters"
        onSubmit={applyFilters}
      >

        <label>
          District

          <input
            type="text"
            name="district"
            placeholder="e.g. Bidar"
            value={filters.district}
            onChange={handleFilterChange}
          />
        </label>

        <label>
          Crop

          <input
            type="text"
            name="crop"
            placeholder={`e.g. ${localizeAgriculturalCropName("Rice")}`}
            value={filters.crop}
            onChange={handleFilterChange}
          />
        </label>

        <label>
          Season

          <select
            name="season"
            value={filters.season}
            onChange={handleFilterChange}
          >
            <option value="">All seasons</option>
            <option value="Kharif">{localizeSeason("Kharif")}</option>
            <option value="Rabi">{localizeSeason("Rabi")}</option>
            <option value="Summer">{localizeSeason("Summer")}</option>
            <option value="Whole Year">Whole Year</option>
          </select>
        </label>

        <label>
          Crop Year

          <input
            type="number"
            name="year"
            min="2023"
            max="2100"
            placeholder="All years"
            value={filters.year}
            onChange={handleFilterChange}
          />
        </label>

        <div className="advanced-history-filter-actions">

          <button
            type="submit"
            disabled={loading || deletingId !== null}
          >
            Apply Filters
          </button>

          <button
            type="button"
            disabled={loading || deletingId !== null}
            onClick={resetFilters}
          >
            Reset
          </button>

        </div>

      </form>

      {/* MESSAGES */}

      {message && (
        <p className="advanced-history-success" role="status">
          {message}
        </p>
      )}

      {error && (
        <p className="advanced-history-error" role="alert">
          {error}
        </p>
      )}

      {loading && (
        <p className="advanced-history-loading">
          Loading prediction history...
        </p>
      )}

      {!loading && !error && records.length === 0 && (
        <div className="advanced-history-empty">
          <h3>No predictions found</h3>

          <p>
            Generate a crop yield prediction or change
            your filters.
          </p>
        </div>
      )}

      {/* HISTORY TABLE */}

      {!loading && records.length > 0 && (
        <>
          <div className="advanced-history-toolbar">
            <h3>Saved Predictions</h3>

            <button type="button" onClick={exportCSV}>
              Export Current Page CSV
            </button>
          </div>

          <div className="advanced-history-table-wrapper">

            <table className="advanced-history-table">

              <thead>
                <tr>
                  <th>Crop</th>
                  <th>District</th>
                  <th>Season</th>
                  <th>Year</th>
                  <th>Area</th>
                  <th>Yield / Acre</th>
                  <th>Total Production</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {records.map((record) => (
                  <tr key={record.prediction_id}>

                    <td>{localizeAgriculturalCropName(record.crop_name)}</td>

                    <td>{record.district}</td>

                    <td>{localizeSeason(record.season)}</td>

                    <td>{record.crop_year}</td>

                    <td>
                      {formatNumber(record.area_acres)} acres
                    </td>

                    <td>
                      {formatNumber(record.yield_kg_per_acre)} kg
                    </td>

                    <td>
                      <strong>
                        {formatNumber(record.total_production_kg)} kg
                      </strong>
                    </td>

                    <td>
                      {formatDate(record.prediction_date)}
                    </td>

                    <td>
                      <div className="advanced-history-actions">

                        <button
                          type="button"
                          onClick={() =>
                            setSelectedRecord(record)
                          }
                        >
                          View
                        </button>

                        <button
                          type="button"
                          disabled={deletingId !== null}
                          onClick={() => handleDelete(record)}
                        >
                          {deletingId === record.prediction_id
                            ? "Deleting..."
                            : "Delete"}
                        </button>

                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>

          </div>
        </>
      )}

      {/* PAGINATION */}

      {!loading && totalPages > 0 && (
        <div className="advanced-history-pagination">

          <span>
            Page {page} of {totalPages} — {total} records
          </span>

          <button
            type="button"
            disabled={page <= 1 || deletingId !== null}
            onClick={() => setPage((value) => value - 1)}
          >
            Previous
          </button>

          <button
            type="button"
            disabled={
              page >= totalPages || deletingId !== null
            }
            onClick={() => setPage((value) => value + 1)}
          >
            Next
          </button>

        </div>
      )}

      {/* COMPLETE PREDICTION DETAILS */}

      {selectedRecord && (
        <div className="advanced-history-details">

          <div className="advanced-history-header">

            <h3>Prediction Details</h3>

            <button
              type="button"
              onClick={() => setSelectedRecord(null)}
            >
              Close
            </button>

          </div>

          <dl>

            <dt>Prediction ID</dt>
            <dd>{selectedRecord.prediction_id}</dd>

            <dt>District</dt>
            <dd>{selectedRecord.district}</dd>

            <dt>Crop</dt>
            <dd>{localizeAgriculturalCropName(selectedRecord.crop_name)}</dd>

            <dt>Season</dt>
            <dd>{localizeSeason(selectedRecord.season)}</dd>

            <dt>Crop Year</dt>
            <dd>{selectedRecord.crop_year}</dd>

            <dt>Land Area</dt>
            <dd>{selectedRecord.area_acres} acres</dd>

            <dt>Yield per Hectare</dt>
            <dd>
              {selectedRecord.yield_tonnes_per_hectare} tonnes
            </dd>

            <dt>Yield per Acre</dt>
            <dd>
              {formatNumber(selectedRecord.yield_kg_per_acre)} kg
            </dd>

            <dt>Total Production</dt>
            <dd>
              {formatNumber(selectedRecord.total_production_kg)} kg
            </dd>

            <dt>Total Tonnes</dt>
            <dd>{selectedRecord.total_production_tonnes}</dd>

            <dt>Total Quintals</dt>
            <dd>{selectedRecord.total_production_quintals}</dd>

            <dt>Model</dt>
            <dd>{selectedRecord.model_name}</dd>

            <dt>Model Version</dt>
            <dd>{selectedRecord.model_version}</dd>

            <dt>Prediction Method</dt>
            <dd>{selectedRecord.prediction_method}</dd>

            <dt>Historical Coverage</dt>
            <dd>{selectedRecord.historical_years} years</dd>

            <dt>Recent Historical Records</dt>
            <dd>{selectedRecord.recent_years} years</dd>

            <dt>Latest Historical Year</dt>
            <dd>{selectedRecord.latest_historical_year}</dd>

            <dt>Data Support</dt>
            <dd>{selectedRecord.data_support}</dd>

            <dt>Prediction Date</dt>
            <dd>{formatDate(selectedRecord.prediction_date)}</dd>

          </dl>

          <div className="advanced-history-warnings">

            <h4>Model Limitations</h4>

            <ul>
              {(
                selectedRecord.result_snapshot?.warnings || []
              ).map((warning, index) => (
                <li key={index}>{warning}</li>
              ))}
            </ul>

          </div>

        </div>
      )}

    </section>
  );
}
