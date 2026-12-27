import {
  BarChart3,
  CalendarDays,
  CloudSun,
  History,
  House,
  MapPinned,
  Sprout,
  Wheat,
} from "lucide-react";
import { translateText } from "../utils/localization";

const navigationGroups = [
  {
    title: "Overview",
    items: [{ id: "dashboard", label: "Dashboard", icon: House }],
  },
  {
    title: "Smart Farming",
    items: [
      { id: "farm-planner", label: "Intelligent Farm Planner", icon: Sprout },
      { id: "crop-recommendation", label: "Crop Recommendation", icon: Wheat },
      { id: "yield-prediction", label: "Crop Yield Prediction", icon: BarChart3 },
      { id: "market-price", label: "Market Price Analysis", icon: BarChart3 },
    ],
  },
  {
    title: "Farmer Services",
    items: [
      { id: "weather", label: "Weather Information", icon: CloudSun },
      { id: "nearby-mandis", label: "Nearby Mandis", icon: MapPinned },
      { id: "calendar", label: "Farming Calendar", icon: CalendarDays },
      { id: "government-schemes", label: "Government Schemes", icon: Sprout },
    ],
  },
  {
    title: "Management",
    items: [{ id: "prediction-history", label: "Prediction History", icon: History }],
  },
];

function Sidebar({ isOpen, activePage, onNavigate, onClose, language = "en" }) {
  function navigateTo(event, pageId) {
    event.preventDefault();
    onNavigate(pageId);
    onClose?.();
  }

  function renderNavItem(item) {
    const Icon = item.icon;
    const isActive = activePage === item.id;

    return (
      <a
        key={item.id}
        className={`nav-item${isActive ? " active" : ""}`}
        href={`#${item.id}`}
        aria-current={isActive ? "page" : undefined}
        onClick={(event) => navigateTo(event, item.id)}
      >
        <span aria-hidden="true">
          <Icon size={13.5} strokeWidth={1.8} />
        </span>
        {translateText(item.label, language)}
      </a>
    );
  }

  return (
    <aside
      id="primary-navigation"
      className={`sidebar${isOpen ? " sidebar-open" : ""}`}
      aria-label={translateText("Primary navigation", language)}
    >
      <nav className="sidebar-nav">
        {navigationGroups.map((group) => (
          <div className="sidebar-nav-group" key={group.title}>
            <p className="nav-label">{translateText(group.title, language)}</p>
            {group.items.map(renderNavItem)}
          </div>
        ))}
      </nav>
    </aside>
  );
}

export default Sidebar;
