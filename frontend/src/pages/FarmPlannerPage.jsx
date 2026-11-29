import { useState } from "react";
import { BarChart3, Sprout } from "lucide-react";
import IntelligentFarmPlanner from
  "../components/IntelligentFarmPlanner";
import BusinessInsightsPage from "./BusinessInsightsPage";
import Button from "../components/ui/Button";

function FarmPlannerPage(props) {
  const [activeView, setActiveView] = useState("planner");

  return (
    <section
      className="dashboard-section page-section"
      id="farm-planner"
    >
      <div className="farm-planner-view-switch" role="tablist" aria-label="Farm planning tools">
        <Button
          className={activeView === "planner" ? "is-selected" : ""}
          icon={Sprout}
          role="tab"
          aria-selected={activeView === "planner"}
          onClick={() => setActiveView("planner")}
        >
          Farm planner
        </Button>
        <Button
          variant="secondary"
          className={activeView === "insights" ? "is-selected" : ""}
          icon={BarChart3}
          role="tab"
          aria-selected={activeView === "insights"}
          onClick={() => setActiveView("insights")}
        >
          Market &amp; yield insights
        </Button>
      </div>
      {activeView === "planner" ? (
        <IntelligentFarmPlanner {...props} />
      ) : (
        <BusinessInsightsPage
          districts={props.districts || []}
          crops={props.crops || []}
          userId={props.userId}
        />
      )}
    </section>
  );
}

export default FarmPlannerPage;