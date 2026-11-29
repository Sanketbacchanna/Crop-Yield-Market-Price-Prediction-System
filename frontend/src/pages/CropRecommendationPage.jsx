import AdvancedCropRecommendation from
  "../components/AdvancedCropRecommendation";

function CropRecommendationPage({ initialSelection, onSelectionChange }) {
  return (
    <section
      className="dashboard-section page-section"
      id="crop-recommendation"
    >
      <AdvancedCropRecommendation
        initialSelection={initialSelection}
        onSelectionChange={onSelectionChange}
      />
    </section>
  );
}

export default CropRecommendationPage;