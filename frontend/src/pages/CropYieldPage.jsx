
import AdvancedYieldPrediction from "../components/AdvancedYieldPrediction";

function CropYieldPage({
  onSubmit,
  loading,
  error,
  result,
  marketPricePreview,
  marketPricePreviewLoading,
  marketPricePreviewError,
  initialSelection,
  onSelectionChange,
}) {
  return (
    <section
      className="dashboard-section yield-dashboard-section page-section"
      id="yield-prediction"
    >
      <div className="section-heading yield-section-heading">
        <span aria-hidden="true">🌱</span>

        <div>
          <h2>Advanced Crop Yield Prediction</h2>

          <p>
            Estimate crop production using historical
            agricultural data across Karnataka.
          </p>
        </div>
      </div>

      <AdvancedYieldPrediction
        onSubmit={onSubmit}
        loading={loading}
        error={error}
        result={result}
        marketPricePreview={marketPricePreview}
        marketPricePreviewLoading={marketPricePreviewLoading}
        marketPricePreviewError={marketPricePreviewError}
        initialSelection={initialSelection}
        onSelectionChange={onSelectionChange}
      />
    </section>
  );
}

export default CropYieldPage;
