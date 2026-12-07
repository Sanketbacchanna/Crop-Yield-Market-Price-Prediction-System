import { useEffect, useState } from "react";

import {
  getAdvancedMarketCommodities,
  getNearestMandiMarkets,
} from "../services/api";
import { localizeAgriculturalCropName } from "../utils/localization";

import AdvancedMarketLatest from "./AdvancedMarketLatest";

import "./FarmPlannerMarket.css";

function FarmPlannerMarket({ district, cropName }) {
  const [commodities, setCommodities] = useState([]);
  const [commodityId, setCommodityId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [markets, setMarkets] = useState(null);
  const [nearbyLoading, setNearbyLoading] = useState(false);
  const [nearbyError, setNearbyError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadCommodities() {
      setLoading(true);
      setError("");
      setCommodityId("");
      setCommodities([]);

      try {
        const data = await getAdvancedMarketCommodities(
          district,
          controller.signal
        );

        if (controller.signal.aborted) return;

        if (data.success === false) {
          throw new Error(
            data.message || "Unable to load commodities."
          );
        }

        setCommodities(data.commodities || []);
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    if (district) {
      loadCommodities();
    }

    return () => controller.abort();
  }, [district]);

  function findNearbyMarkets() {
    setNearbyError("");
    setMarkets(null);

    if (!navigator.geolocation) {
      setNearbyError(
        "Geolocation is not supported by your browser."
      );
      return;
    }

    setNearbyLoading(true);

    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const data = await getNearestMandiMarkets(
            coords.latitude,
            coords.longitude,
            undefined,
            5
          );

          if (data.success === false) {
            throw new Error(
              data.message || "Unable to find markets."
            );
          }

          setMarkets(data.data || []);
        } catch (err) {
          setNearbyError(
            err.message || "Unable to find nearby markets."
          );
        } finally {
          setNearbyLoading(false);
        }
      },

      () => {
        setNearbyError(
          "Unable to access your current location."
        );
        setNearbyLoading(false);
      },

      {
        timeout: 15000,
        maximumAge: 60000,
      }
    );
  }

  return (
    <div className="fpm-container">
      <div className="fpm-summary">
        <div>
          <span>Selected Farm District</span>
          <strong>{district}</strong>
        </div>

        <div>
          <span>Selected Crop</span>
          <strong>{localizeAgriculturalCropName(cropName)}</strong>
        </div>
      </div>

      <div className="fpm-panel">
        <h4>Latest Available Mandi Prices</h4>

        <p>
          Select the market commodity corresponding
          to your planned crop.
        </p>

        <label>
          Market Commodity

          <select
            value={commodityId}
            disabled={loading}
            onChange={(event) =>
              setCommodityId(event.target.value)
            }
          >
            <option value="">
              {loading
                ? "Loading commodities..."
                : "Select market commodity"}
            </option>

            {commodities.map((item) => (
              <option
                key={item.commodity_id}
                value={item.commodity_id}
              >
                {item.display_name ||
                  item.standard_commodity ||
                  item.commodity_name ||
                  item.commodity_id}
              </option>
            ))}
          </select>
        </label>

        {error && (
          <p className="fpm-error" role="alert">
            {error}
          </p>
        )}

        {!loading && !error && commodities.length === 0 && (
          <p className="fpm-note">
            No market commodities are available
            for this district.
          </p>
        )}

        {commodityId && (
          <AdvancedMarketLatest
            district={district}
            commodityId={commodityId}
            marketId=""
          />
        )}

        <p className="fpm-note">
          Select the correct commodity carefully.
          Paddy and rice, for example, are different
          market commodities. Stored observations
          are not verified harvest-price forecasts.
        </p>
      </div>

      <div className="fpm-panel">
        <h4>Nearby Mandi Markets</h4>

        <p>
          Find up to five nearby agricultural markets
          using your current device location.
        </p>

        <button
          type="button"
          disabled={nearbyLoading}
          onClick={findNearbyMarkets}
        >
          {nearbyLoading
            ? "Finding nearby markets..."
            : "Find Nearby Mandis"}
        </button>

        {nearbyError && (
          <p className="fpm-error" role="alert">
            {nearbyError}
          </p>
        )}

        {markets && markets.length === 0 && (
          <p className="fpm-note">
            No nearby markets were returned.
          </p>
        )}

        {markets && markets.length > 0 && (
          <div className="fpm-table-wrapper">
            <table className="fpm-table">
              <thead>
                <tr>
                  <th>Market Name</th>
                  <th>District</th>
                  <th>Distance (km)</th>
                </tr>
              </thead>

              <tbody>
                {markets.map((market, index) => (
                  <tr key={`${market.market}-${index}`}>
                    <td>{market.market}</td>
                    <td>{market.district}</td>
                    <td>
                      {market.distance_km ?? "Unavailable"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <p className="fpm-note">
          Distances are straight-line distances,
          not road travel distances. Your device
          location may differ from your farm.
          Crop availability at these markets
          has not been confirmed.
        </p>
      </div>
    </div>
  );
}

export default FarmPlannerMarket;