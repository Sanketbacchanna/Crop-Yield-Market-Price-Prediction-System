import {
  BarChart3,
  CalendarDays,
  CloudSun,
  History,
  House,
  MapPinned,
  Settings2,
  Sprout,
  UserRound,
  Wheat,
  LogOut,
} from "lucide-react";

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
    items: [
      { id: "prediction-history", label: "Prediction History", icon: History },
      { id: "settings", label: "Settings & My Farms", icon: Settings2 },
    ],
  },
  {
    title: "Account",
    items: [{ id: "user-profile", label: "User Profile", icon: UserRound }],
  },
];

function Sidebar({ isOpen, activePage, onNavigate, onClose, onLogout }) {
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
          <Icon size={18} strokeWidth={1.8} />
        </span>
        {item.label}
      </a>
    );
  }

  return (
    <aside
      id="primary-navigation"
      className={`sidebar${isOpen ? " sidebar-open" : ""}`}
      aria-label="Primary navigation"
    >
      <nav className="sidebar-nav">
        {navigationGroups.map((group) => (
          <div className="sidebar-nav-group" key={group.title}>
            <p className="nav-label">{group.title}</p>
            {group.items.map(renderNavItem)}
          </div>
        ))}
      </nav>

      <div className="sidebar-account">
        <button type="button" className="sidebar-logout" onClick={onLogout}>
          <LogOut size={18} aria-hidden="true" />
          Logout
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
