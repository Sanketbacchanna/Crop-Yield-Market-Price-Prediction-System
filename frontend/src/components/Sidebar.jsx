
const navigationGroups = [
  {
    title: "Overview",
    items: [
      {
        id: "dashboard",
        label: "Dashboard",
        icon: "▦",
      },
    ],
  },
  {
    title: "Smart Farming",
    items: [
      {
        id: "farm-planner",
        label: "Intelligent Farm Planner",
        icon: "📋",
      },
      {
        id: "crop-recommendation",
        label: "Crop Recommendation",
        icon: "🌱",
      },
      {
        id: "yield-prediction",
        label: "Crop Yield Prediction",
        icon: "🌾",
      },
      {
        id: "market-price",
        label: "Market Price Analysis",
        icon: "📈",
      },
    ],
  },
  {
    title: "Farmer Services",
    items: [
      {
        id: "weather",
        label: "Weather Information",
        icon: "🌤️",
      },
      {
        id: "farmer-tools",
        label: "Calendar & Schemes",
        icon: "📅",
      },
      {
        id: "business-insights",
        label: "Business Insights",
        icon: "📊",
      },
    ],
  },
  {
    title: "Management",
    items: [
      {
        id: "prediction-history",
        label: "Prediction History",
        icon: "🕒",
      },
    ],
  },
];

function Sidebar({
  isOpen,
  activePage,
  onNavigate,
  onClose,
}) {
  function navigateTo(event, pageId) {
    event.preventDefault();
    onNavigate(pageId);
    onClose?.();
  }

  function renderNavItem(item) {
    const isActive = activePage === item.id;

    return (
      <a
        key={item.id}
        className={`nav-item${isActive ? " active" : ""}`}
        href={`#${item.id}`}
        aria-current={isActive ? "page" : undefined}
        onClick={(event) =>
          navigateTo(event, item.id)
        }
      >
        <span aria-hidden="true">
          {item.icon}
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
          <div
            className="sidebar-nav-group"
            key={group.title}
          >
            <p className="nav-label">
              {group.title}
            </p>

            {group.items.map(renderNavItem)}
          </div>
        ))}
      </nav>

      <div className="sidebar-bottom">
        {renderNavItem({
          id: "settings",
          label: "Settings & My Farms",
          icon: "⚙️",
        })}
      </div>
    </aside>
  );
}

export default Sidebar;
