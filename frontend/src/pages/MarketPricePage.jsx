
import { useState } from "react";

import AdvancedMarketPrice from "../components/AdvancedMarketPrice";
import NearestMandi from "../components/NearestMandi";
import LegacyMarketPricePage from "./LegacyMarketPricePage";

function MarketPricePage({ initialFilters, liveLocation }) {
  const [showLegacy, setShowLegacy] = useState(false);

  return (
    <div className="market-price-page">
      <div className="amp-view-switch">
        <button
          type="button"
          className={!showLegacy ? "active" : ""}
          onClick={() => setShowLegacy(false)}
        >
          Advanced Market Price
        </button>

        <button
          type="button"
          className={showLegacy ? "active" : ""}
          onClick={() => setShowLegacy(true)}
        >
          Classic Market Price
        </button>
      </div>

      {showLegacy ? (
        <LegacyMarketPricePage
          initialFilters={initialFilters}
          liveLocation={liveLocation}
        />
      ) : (
        <>
          <AdvancedMarketPrice
            initialFilters={initialFilters}
          />

          <div className="amp-nearest-mandi">
            <NearestMandi
              liveLocation={liveLocation}
              commodity={initialFilters?.commodity || ""}
            />
          </div>
        </>
      )}
    </div>
  );
}

export default MarketPricePage;
