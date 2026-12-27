import { useEffect, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CloudSun,
  Droplets,
  Sprout,
  Tractor,
  Wheat,
} from "lucide-react";
import { getAdvancedYieldHistory } from "../services/api";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import PageHeader from "../components/ui/PageHeader";
import "./DashboardPage.css";

const services = [
  {
    icon: Sprout,
    title: "Crop Recommendation",
    description: "Explore crops suited to your district and growing season.",
    page: "crop-recommendation",
  },
  {
    icon: Wheat,
    title: "Crop Yield Prediction",
    description: "Estimate production using historical district records.",
    page: "yield-prediction",
  },
  {
    icon: ArrowUpRight,
    title: "Market Price Analysis",
    description: "Compare mandi prices and review market trends.",
    page: "market-price",
  },
];

function DashboardPage({
  currentUser,
  farms = [],
  farmsLoading,
  farmsError,
  yieldHistory = [],
  priceHistory = [],
  liveWeather,
  liveLocation,
  weatherLoading,
  weatherError,
  onNavigate,
}) {
  const [predictionData, setPredictionData] = useState(null);
  const currentUserId = currentUser?.user_id;

  useEffect(() => {
    if (currentUserId == null) {
      return undefined;
    }

    const controller = new AbortController();

    getAdvancedYieldHistory({ page: 1, limit: 1 }, controller.signal)
      .then((response) => {
        if (controller.signal.aborted) return;
        setPredictionData({
          userId: currentUserId,
          count:
            response.total ??
            response.total_records ??
            response.total_predictions ??
            response.pagination?.total ??
            response.pagination?.total_records ??
            null,
          error: "",
        });
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setPredictionData({
            userId: currentUserId,
            count: null,
            error: error.message || "Saved prediction count is unavailable.",
          });
        }
      });

    return () => controller.abort();
  }, [currentUserId]);

  const farmList = Array.isArray(farms) ? farms : [];
  const totalArea = farmList.reduce((sum, farm) => {
    const area = Number(farm.area_acres);
    return sum + (Number.isFinite(area) && area > 0 ? area : 0);
  }, 0);
  const legacyPredictionCount =
    (Array.isArray(yieldHistory) ? yieldHistory.length : 0) +
    (Array.isArray(priceHistory) ? priceHistory.length : 0);
  const currentPredictionData =
    predictionData?.userId === currentUserId ? predictionData : null;
  const predictionLoading = currentUserId != null && currentPredictionData == null;
  const predictionError = currentPredictionData?.error || "";
  const predictionCount =
    currentPredictionData?.count == null
      ? null
      : currentPredictionData.count + legacyPredictionCount;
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
    <section className="smart-dashboard">
      <PageHeader
        eyebrow={currentUser ? "YOUR FARMING WORKSPACE" : "SMART AGRICULTURE PORTAL"}
        title={currentUser ? `Welcome back, ${name}` : "Welcome to AgriPredict"}
        description={
          currentUser
            ? "A clear view of your farm, with practical tools for your next decision."
            : "Explore smart farming tools, crop insights, and market information."
        }
        action={
          <span className="sd-date">
            <CalendarDays size={12} aria-hidden="true" />
            {date}
          </span>
        }
      />

      <section className="sd-hero" aria-labelledby="dashboard-hero-title">
        <div className="sd-hero-content">
          <p className="sd-hero-tag">
            <Sprout size={11.25} aria-hidden="true" />
            SMART AGRICULTURE
          </p>
          <h2 id="dashboard-hero-title">
            Grow smarter.
            <br />
            Harvest better.
          </h2>
          <p>
            Plan your next crop with farm insights, production estimates, and
            current market information.
          </p>
          <Button
            className="sd-hero-button"
            icon={ArrowRight}
            onClick={() => onNavigate("farm-planner")}
          >
            Start Farming Plan
          </Button>
        </div>
        <div className="sd-hero-image" aria-hidden="true" />
      </section>

      <section className="sd-overview" aria-label="Farm overview">
        <Card className="sd-stat">
          <span className="sd-stat-icon">
            <Tractor size={14.25} aria-hidden="true" />
          </span>
          <div>
            <span>Registered farms</span>
            <strong>
              {!currentUser
                ? "—"
                : farmsLoading
                  ? "…"
                  : farmsError
                    ? "—"
                    : farmList.length}
            </strong>
            {farmsError && <small className="sd-metric-error">{farmsError}</small>}
          </div>
        </Card>
        <Card className="sd-stat">
          <span className="sd-stat-icon">
            <Wheat size={14.25} aria-hidden="true" />
          </span>
          <div>
            <span>Registered farmland</span>
            <strong>
              {!currentUser
                ? "—"
                : farmsLoading
                  ? "…"
                  : farmsError
                    ? "—"
                    : `${totalArea.toLocaleString("en-IN", {
                        maximumFractionDigits: 2,
                      })} acres`}
            </strong>
            {farmsError && <small className="sd-metric-error">{farmsError}</small>}
          </div>
        </Card>
        <Card className="sd-stat">
          <span className="sd-stat-icon">
            <ArrowUpRight size={14.25} aria-hidden="true" />
          </span>
          <div>
            <span>Saved predictions</span>
            <strong>
              {predictionLoading ? "…" : predictionCount ?? "—"}
            </strong>
            {currentUserId != null && predictionError && (
              <small className="sd-metric-error">{predictionError}</small>
            )}
          </div>
        </Card>
      </section>

      <section className="sd-services" aria-labelledby="dashboard-services-title">
        <div className="sd-section-heading">
          <div>
            <p className="page-eyebrow">YOUR NEXT STEP</p>
            <h2 id="dashboard-services-title">Explore smart farming</h2>
            <p>Choose a tool to support your next farm decision.</p>
          </div>
        </div>
        <div className="sd-service-grid">
          {services.map((service) => {
            const Icon = service.icon;
            return (
              <button
                key={service.page}
                className="sd-service-card"
                type="button"
                onClick={() => onNavigate(service.page)}
              >
                <span className="sd-service-icon">
                  <Icon size={15.75} strokeWidth={1.8} aria-hidden="true" />
                </span>
                <span className="sd-service-content">
                  <strong>{service.title}</strong>
                  <span>{service.description}</span>
                  <span className="sd-explore">
                    Open tool <ArrowUpRight size={11.25} aria-hidden="true" />
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <Card className="sd-weather" as="section" aria-labelledby="weather-card-title">
        <div className="sd-weather-main">
          <span className="sd-weather-icon">
            <CloudSun size={18.75} aria-hidden="true" />
          </span>
          <div>
            <h2 id="weather-card-title">Local weather</h2>
            <p>{liveLocation?.name || "Your current location"}</p>
          </div>
          <strong className="sd-temperature">
            {weatherLoading
              ? "…"
              : liveWeather?.temperature != null
                ? `${liveWeather.temperature}°C`
                : "—"}
          </strong>
        </div>
        <div className="sd-weather-details">
          <div>
            <Droplets size={12} aria-hidden="true" />
            <span>Humidity</span>
            <strong>
              {liveWeather?.humidity != null
                ? `${liveWeather.humidity}%`
                : "—"}
            </strong>
          </div>
          <div>
            <Droplets size={12} aria-hidden="true" />
            <span>Rainfall</span>
            <strong>
              {liveWeather?.rainfall != null
                ? `${liveWeather.rainfall} mm`
                : "—"}
            </strong>
          </div>
        </div>
        <div className="sd-weather-action">
          {!weatherLoading && !liveWeather && (
            <p className="sd-weather-error" role="status">
              {weatherError || "Weather information is unavailable right now."}
            </p>
          )}
          <Button
            variant="secondary"
            icon={ArrowRight}
            onClick={() => onNavigate("weather")}
          >
            View Forecast
          </Button>
        </div>
      </Card>
    </section>
  );
}

export default DashboardPage;
