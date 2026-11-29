
import AdvancedMarketPrice from "../components/AdvancedMarketPrice";

function MarketPricePage({ initialFilters, liveLocation }) {
  return (
    <div className="market-price-page">
      <AdvancedMarketPrice
        initialFilters={initialFilters}
        liveLocation={liveLocation}
      />
    </div>
  );
}

export default MarketPricePage;
