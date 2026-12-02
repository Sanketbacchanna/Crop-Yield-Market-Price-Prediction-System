import AdvancedCropRecommendation from
  "../components/AdvancedCropRecommendation";

function CropRecommendationPage({ initialSelection, onSelectionChange, language = "en" }) {
  return (
    <section
      className="dashboard-section page-section"
      id="crop-recommendation"
    >
      <AdvancedCropRecommendation
        initialSelection={initialSelection}
        onSelectionChange={onSelectionChange}
        language={language}
      />
    </section>
  );
}

export default CropRecommendationPage;