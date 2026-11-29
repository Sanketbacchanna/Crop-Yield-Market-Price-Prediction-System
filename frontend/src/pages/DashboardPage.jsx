
import { useEffect, useState } from "react";
import { getAdvancedYieldHistory } from "../services/api";
import "./DashboardPage.css";

const services = [
  {
    icon: "🌱",
    title: "Crop Recommendation",
    description: "Discover crop options for your district and season.",
    page: "crop-recommendation",
    theme: "green",
  },
  {
    icon: "🌾",
    title: "Crop Yield Prediction",
    description: "Estimate production before planning your harvest.",
    page: "yield-prediction",
    theme: "gold",
  },
  {
    icon: "📈",
    title: "Market Prices",
    description: "Explore mandi prices and historical market trends.",
    page: "market-price",
    theme: "blue",
  },
];

function DashboardPage({
  currentUser,
  farms = [],
  farmsLoading,
  farmsError,
  liveWeather,
  liveLocation,
  weatherLoading,
  weatherError,
  onNavigate,
}) {
  const [predictionCount, setPredictionCount] = useState(null);
  const [predictionLoading, setPredictionLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    setPredictionCount(null);
    setPredictionLoading(true);

    getAdvancedYieldHistory(
      { page: 1, limit: 1 },
      controller.signal
    )
      .then((response) => {
        if (controller.signal.aborted) return;

        setPredictionCount(
          response.total ??
          response.total_records ??
          response.total_predictions ??
          response.pagination?.total ??
          response.pagination?.total_records ??
          null
        );
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setPredictionCount(null);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setPredictionLoading(false);
        }
      });

    return () => controller.abort();
  }, [currentUser?.user_id]);

  const farmList = Array.isArray(farms) ? farms : [];

  const totalArea = farmList.reduce((sum, farm) => {
    const area = Number(farm.area_acres);
    return sum + (
      Number.isFinite(area) && area > 0 ? area : 0
    );
  }, 0);

  const name =
    currentUser?.full_name ||
    currentUser?.name ||
    currentUser?.username ||
    "Farmer";

  const date = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <main className="smart-dashboard">

      {/* WELCOME HEADER */}

      <header className="sd-welcome">
        <div>
          <span className="sd-kicker">
            YOUR FARMING WORKSPACE
          </span>

          <h1>Welcome back, {name}! 👋</h1>

          <p>
            Every great harvest begins with a smart decision.
          </p>
        </div>

        <span className="sd-date">📅 {date}</span>
      </header>

      {/* HERO BANNER */}

      <section className="sd-hero">
        <div className="sd-hero-content">

          <span className="sd-hero-tag">
            🌿 SMART AGRICULTURE
          </span>

          <h2>
            Grow smarter.
            <br />
            Harvest better.
          </h2>

          <p>
            Plan your next crop with agricultural insights,
            production estimates and market information.
          </p>

          <button
            className="sd-hero-button"
            onClick={() => onNavigate("farm-planner")}
          >
            Start Farming Plan <span>→</span>
          </button>

        </div>

        <div className="sd-landscape" aria-hidden="true">
          <svg
            viewBox="0 0 600 340"
            preserveAspectRatio="xMidYMid slice"
          >
            <circle cx="440" cy="85" r="48" fill="#f9d77c" />

            <path
              d="M0 200 Q150 40 300 185 T600 155 V340 H0Z"
              fill="#75a85e"
            />

            <path
              d="M0 235 Q170 100 330 220 T600 185 V340 H0Z"
              fill="#4b914e"
            />

            <path
              d="M0 260 Q220 170 600 240 V340 H0Z"
              fill="#2f713c"
            />

            <path
              d="M0 340 Q180 220 350 260"
              fill="none"
              stroke="#b2cf75"
              strokeWidth="14"
            />

            <path
              d="M170 340 Q290 245 430 270"
              fill="none"
              stroke="#a3c769"
              strokeWidth="12"
            />

            <path
              d="M350 340 Q420 280 560 280"
              fill="none"
              stroke="#91b85d"
              strokeWidth="10"
            />

            <g transform="translate(465 180)">
              <rect
                x="0" y="0" width="72" height="54"
                rx="2" fill="#f5e8c8"
              />
              <path
                d="M-10 0 L36 -32 L82 0Z"
                fill="#b56e40"
              />
              <rect
                x="27" y="24" width="20" height="30"
                fill="#785539"
              />
              <rect
                x="9" y="13" width="12" height="14"
                fill="#7ba4a2"
              />
            </g>
          </svg>
        </div>
      </section>

      {/* PERSONAL OVERVIEW */}

      <section className="sd-overview">

        <article className="sd-stat">
          <div className="sd-stat-icon">🚜</div>
          <div>
            <span>My Farms</span>
            <strong>
              {farmsLoading ? "..." :
                farmsError ? "—" : farmList.length}
            </strong>
          </div>
        </article>

        <article className="sd-stat">
          <div className="sd-stat-icon gold">🌿</div>
          <div>
            <span>Total Land</span>
            <strong>
              {farmsLoading ? "..." :
                farmsError ? "—" :
                `${totalArea.toLocaleString("en-IN", {
                  maximumFractionDigits: 2,
                })} acres`}
            </strong>
          </div>
        </article>

        <article className="sd-stat">
          <div className="sd-stat-icon blue">📋</div>
          <div>
            <span>Saved Predictions</span>
            <strong>
              {predictionLoading
                ? "..."
                : predictionCount ?? "—"}
            </strong>
          </div>
        </article>

      </section>

      {/* MAIN SERVICES */}

      <section className="sd-services">
        <div className="sd-section-heading">
          <h2>Explore smart farming</h2>
          <p>Everything you need for your next harvest.</p>
        </div>

        <div className="sd-service-grid">
          {services.map((service) => (
            <button
              key={service.page}
              className={`sd-service-card ${service.theme}`}
              onClick={() => onNavigate(service.page)}
            >
              <div className="sd-service-art">
                <span>{service.icon}</span>
                <div className="sd-art-circle" />
              </div>

              <div className="sd-service-content">
                <h3>{service.title}</h3>
                <p>{service.description}</p>

                <span className="sd-explore">
                  Explore now <span>↗</span>
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* COMPACT WEATHER */}

      <section className="sd-weather">

        <div className="sd-weather-main">
          <span className="sd-weather-icon">🌤️</span>

          <div>
            <h3>Today's Weather</h3>
            <p>
              {liveLocation?.name || "Device location"}
            </p>
          </div>

          <strong className="sd-temperature">
            {weatherLoading
              ? "..."
              : liveWeather?.temperature != null
                ? `${liveWeather.temperature}°C`
                : "—"}
          </strong>
        </div>

        <div className="sd-weather-details">
          <div>
            <span>Humidity</span>
            <strong>
              {liveWeather?.humidity != null
                ? `${liveWeather.humidity}%`
                : "—"}
            </strong>
          </div>

          <div>
            <span>Rainfall</span>
            <strong>
              {liveWeather?.rainfall != null
                ? `${liveWeather.rainfall} mm`
                : "—"}
            </strong>
          </div>
        </div>

        <button
          className="sd-weather-button"
          onClick={() => onNavigate("weather")}
        >
          View Forecast →
        </button>

        {!weatherLoading && !liveWeather && (
          <small className="sd-weather-error">
            {weatherError || "Weather information unavailable."}
          </small>
        )}

      </section>

      <footer className="sd-footer">
        🌱 AgriPredict — Empowering smarter farming decisions.
      </footer>

    </main>
  );
}

export default DashboardPage;
