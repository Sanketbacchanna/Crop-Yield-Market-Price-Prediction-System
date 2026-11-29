
import AdvancedMarketPrice from "../components/AdvancedMarketPrice";

function MarketPricePage({ initialFilters, liveLocation, onSelectionChange }) {
  return (
    <div className="market-price-page">
      <AdvancedMarketPrice
        initialFilters={initialFilters}
        liveLocation={liveLocation}
        onSelectionChange={onSelectionChange}
      />
    </div>
  );
}

export default MarketPricePage;
