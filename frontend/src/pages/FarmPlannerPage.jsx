import IntelligentFarmPlanner from
  "../components/IntelligentFarmPlanner";

function FarmPlannerPage(props) {
  return (
    <section
      className="dashboard-section page-section"
      id="farm-planner"
    >
      <IntelligentFarmPlanner {...props} />
    </section>
  );
}

export default FarmPlannerPage;