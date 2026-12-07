import { useEffect, useMemo, useRef, useState } from "react";
import {
  Banknote,
  Droplets,
  FlaskConical,
  HandCoins,
  Leaf,
  Search,
  ShieldCheck,
  Store,
  Tractor,
  Warehouse,
} from "lucide-react";
import {
  GOVERNMENT_SCHEMES,
  SCHEME_CATEGORIES,
  SCHEME_GOVERNMENTS,
} from "../data/governmentSchemes";
import { translateText } from "../utils/localization";
import { getSchemeRecommendations } from "../utils/schemeRecommendations";
import "./GovernmentSchemesDashboard.css";

const CATEGORY_ICONS = {
  income: Banknote,
  insurance: ShieldCheck,
  soil: FlaskConical,
  credit: HandCoins,
  irrigation: Droplets,
  markets: Store,
  infrastructure: Warehouse,
  services: Leaf,
  mechanization: Tractor,
};

const RECOMMENDATION_REASONS = {
  "farm-recorded": "A farm crop is saved; check whether PM-KISAN requirements may apply.",
  "crop-credit": "A saved crop may require seasonal working capital; check Kisan Credit Card conditions.",
  "crop-market": "A crop and season are saved; check whether a participating e-NAM mandi handles this produce.",
  "price-support-crop": "This saved crop may appear under a price-support component; check current PM-AASHA notifications.",
  "rain-fed": "Rain-fed irrigation is recorded; explore available irrigation assistance.",
  "crop-insurance": "A crop and season are saved; check the official crop-insurance notification for your area.",
  "soil-concern": "A soil concern is noted; confirm it through official soil testing.",
  "soil-recorded": "Soil type is saved; soil testing may help guide nutrient management.",
  "small-landholding": "The saved area is within the scheme's stated land-size range; age and other conditions still need verification.",
  "organic-interest": "Organic or natural farming interest is recorded; check current group and programme availability.",
  "karnataka-farmer": "A Karnataka farm location is saved; this state service may provide relevant information.",
  "crop-season": "Crop details are saved; check Karnataka's current crop-insurance season and notification.",
  "crop-recorded": "Crop details are saved; check Karnataka's current crop-insurance season and notification.",
};

const getLocalized = (value, language) => {
  if (typeof value === "string") return value;
  return value?.[language === "kn" ? "kn" : "en"] || "";
};

function openOfficialLink(event, url, language) {
  const prompt = translateText(
    "You are leaving AgriPredict to open an official government website in a new tab. Continue?",
    language,
  );
  if (!window.confirm(`${prompt}\n${new URL(url).hostname}`)) {
    event.preventDefault();
  }
}

function SchemeCard({ scheme, language, recommendation, onViewDetails }) {
  const category = SCHEME_CATEGORIES.find((item) => item.id === scheme.category);
  const Icon = CATEGORY_ICONS[scheme.category] || Leaf;
  const governmentLabel = getLocalized(SCHEME_GOVERNMENTS[scheme.government], language);

  return (
    <article className="scheme-dashboard-card">
      <div className="scheme-card-topline">
        <span className="scheme-category-icon" aria-hidden="true">
          <Icon size={20} strokeWidth={2} />
        </span>
        <span className="scheme-category-label">{getLocalized(category?.label, language)}</span>
        <span className="scheme-government-label">{governmentLabel}</span>
      </div>
      <h3>{getLocalized(scheme.name, language)}</h3>
      {recommendation && (
        <div className="scheme-recommendation-note">
          <span>{translateText("Potentially relevant", language)}</span>
          <p>
            {recommendation.reasons
              .map((reason) => translateText(RECOMMENDATION_REASONS[reason], language))
              .join(" ")}
          </p>
          <small>{translateText("Eligibility verification required", language)}</small>
        </div>
      )}
      <p className="scheme-card-about">{getLocalized(scheme.about, language)}</p>
      <p className="scheme-card-deadline">
        <strong>{translateText("Application deadline", language)}:</strong>{" "}
        {getLocalized(scheme.deadline, language)}
      </p>
      <div className="scheme-card-actions">
        <button type="button" className="scheme-details-button" onClick={onViewDetails}>
          {translateText("View details", language)}
        </button>
        <a
          href={scheme.url}
          target="_blank"
          rel="noreferrer"
          onClick={(event) => openOfficialLink(event, scheme.url, language)}
        >
          {translateText("Open official website", language)}
          <span aria-hidden="true"> ↗</span>
        </a>
      </div>
    </article>
  );
}

function SchemeDetailsDialog({ scheme, recommendation, language, dialogRef, onClose }) {
  if (!scheme) return null;

  const value = (field) => getLocalized(scheme[field], language);
  const date = new Intl.DateTimeFormat(language === "kn" ? "kn-IN" : "en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${scheme.verifiedOn}T00:00:00Z`));

  return (
    <dialog
      className="scheme-details-dialog"
      ref={dialogRef}
      aria-labelledby="scheme-details-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) dialogRef.current.close();
      }}
    >
      <div className="scheme-dialog-header">
        <div>
          <p className="scheme-dialog-kicker">
            {getLocalized(SCHEME_CATEGORIES.find((item) => item.id === scheme.category)?.label, language)}
          </p>
          <h2 id="scheme-details-title">{getLocalized(scheme.name, language)}</h2>
          <span>{getLocalized(SCHEME_GOVERNMENTS[scheme.government], language)}</span>
        </div>
        <button
          type="button"
          className="scheme-dialog-close"
          onClick={() => dialogRef.current?.close()}
          aria-label={translateText("Close details", language)}
        >
          ×
        </button>
      </div>

      <div className="scheme-dialog-content">
        {recommendation ? (
          <section className="scheme-detail-relevance" aria-labelledby="scheme-relevance-title">
            <h3 id="scheme-relevance-title">{translateText("Relevance to your saved farm", language)}</h3>
            <span className="scheme-status-chip">{translateText("Potentially relevant", language)}</span>
            <p>
              {recommendation.reasons
                .map((reason) => translateText(RECOMMENDATION_REASONS[reason], language))
                .join(" ")}
            </p>
            <strong>{translateText("Eligibility verification required", language)}</strong>
          </section>
        ) : (
          <section className="scheme-detail-relevance">
            <h3>{translateText("Relevance to your saved farm", language)}</h3>
            <p>{translateText("No rule-based match was found from the saved farm details. This does not mean you are ineligible.", language)}</p>
          </section>
        )}

        <section className="scheme-detail-section">
          <h3>{translateText("About the scheme", language)}</h3>
          <p>{value("about")}</p>
        </section>
        <section className="scheme-detail-section">
          <h3>{translateText("Objectives", language)}</h3>
          <p>{value("objectives")}</p>
        </section>
        <section className="scheme-detail-section">
          <h3>{translateText("Financial benefits", language)}</h3>
          <p>{value("benefits")}</p>
        </section>

        <details className="scheme-detail-disclosure">
          <summary>{translateText("Eligibility criteria", language)}</summary>
          <p>{value("eligibility")}</p>
        </details>
        <details className="scheme-detail-disclosure">
          <summary>{translateText("Exclusion criteria", language)}</summary>
          <p>{value("exclusions")}</p>
        </details>
        <details className="scheme-detail-disclosure">
          <summary>{translateText("Required documents", language)}</summary>
          <p>{value("documents")}</p>
        </details>

        <section className="scheme-detail-section">
          <h3>{translateText("Application procedure", language)}</h3>
          <ol>
            {scheme.applicationSteps.map((step, index) => (
              <li key={`${scheme.id}-step-${index}`}>{getLocalized(step, language)}</li>
            ))}
          </ol>
        </section>
        <section className="scheme-detail-meta">
          <div>
            <h3>{translateText("Application deadline", language)}</h3>
            <p>{value("deadline")}</p>
          </div>
          <div>
            <h3>{translateText("Official helpline", language)}</h3>
            <p>{value("helpline")}</p>
          </div>
          <div>
            <h3>{translateText("Last verified", language)}</h3>
            <p>{date}</p>
          </div>
        </section>
        <section className="scheme-detail-source">
          <h3>{translateText("Official source", language)}</h3>
          <p>{getLocalized(scheme.source.name, language)} · {getLocalized(scheme.source.note, language)}</p>
          <a
            href={scheme.source.url}
            target="_blank"
            rel="noreferrer"
            onClick={(event) => openOfficialLink(event, scheme.source.url, language)}
          >
            {translateText("Verified source reference", language)}
            <span aria-hidden="true"> ↗</span>
          </a>
        </section>
      </div>

      <div className="scheme-dialog-footer">
        <a
          className="scheme-official-button"
          href={scheme.url}
          target="_blank"
          rel="noreferrer"
          onClick={(event) => openOfficialLink(event, scheme.url, language)}
        >
          {translateText("Open official website", language)}
          <span aria-hidden="true"> ↗</span>
        </a>
        <span>{translateText("Read official details before applying.", language)}</span>
      </div>
    </dialog>
  );
}

function GovernmentSchemesDashboard({ farms = [], currentUser, language = "en" }) {
  const [query, setQuery] = useState("");
  const [governmentFilter, setGovernmentFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [selectedSchemeId, setSelectedSchemeId] = useState("");
  const dialogRef = useRef(null);
  const recommendations = useMemo(
    () => getSchemeRecommendations(farms, currentUser),
    [farms, currentUser],
  );
  const recommendationsById = useMemo(
    () => new Map(recommendations.map((item) => [item.schemeId, item])),
    [recommendations],
  );
  const selectedScheme = GOVERNMENT_SCHEMES.find((scheme) => scheme.id === selectedSchemeId);
  const selectedRecommendation = recommendationsById.get(selectedSchemeId);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (selectedScheme && dialog && !dialog.open) dialog.showModal();
    return () => {
      if (dialog?.open) dialog.close();
    };
  }, [selectedScheme]);

  const filteredSchemes = useMemo(() => {
    const search = query.trim().toLocaleLowerCase();
    return GOVERNMENT_SCHEMES.filter((scheme) => {
      const governmentMatches =
        governmentFilter === "all" ||
        scheme.government === governmentFilter ||
        scheme.government === "central-and-state";
      const categoryMatches = categoryFilter === "all" || scheme.category === categoryFilter;
      const category = SCHEME_CATEGORIES.find((item) => item.id === scheme.category);
      const searchableText = [
        getLocalized(scheme.name, language),
        getLocalized(category?.label, language),
        getLocalized(scheme.about, language),
        getLocalized(SCHEME_GOVERNMENTS[scheme.government], language),
      ].join(" ").toLocaleLowerCase();
      return governmentMatches && categoryMatches && (!search || searchableText.includes(search));
    });
  }, [query, governmentFilter, categoryFilter, language]);

  const openDetails = (schemeId) => setSelectedSchemeId(schemeId);
  const closeDetails = () => setSelectedSchemeId("");

  const renderCard = (scheme, recommendation) => (
    <SchemeCard
      key={scheme.id}
      scheme={scheme}
      language={language}
      recommendation={recommendation}
      onViewDetails={() => openDetails(scheme.id)}
    />
  );

  return (
    <section className="government-schemes-dashboard" aria-labelledby="government-schemes-title">
      <header className="scheme-dashboard-heading">
        <div>
          <p className="section-eyebrow">{translateText("Government Schemes", language)}</p>
          <h2 id="government-schemes-title">{translateText("Government schemes and farmer support", language)}</h2>
          <p>{translateText("Explore verified government resources. Suggestions use saved farm details and do not confirm eligibility.", language)}</p>
        </div>
        <p className="scheme-profile-note">
          {translateText("Recommendations use saved farm profiles only. Taluk is not currently stored in farm profiles.", language)}
        </p>
      </header>

      <section className="scheme-recommendations" aria-labelledby="scheme-recommendations-title">
        <div className="scheme-section-heading">
          <div>
            <h2 id="scheme-recommendations-title">{translateText("Recommended for your farm", language)}</h2>
            <p>{translateText("Potential matches based on your saved farm details. Always check official guidelines.", language)}</p>
          </div>
          <span>{translateText("Eligibility verification required", language)}</span>
        </div>
        {recommendations.length ? (
          <div className="scheme-card-grid">
            {recommendations.map(({ schemeId, reasons }) => {
              const scheme = GOVERNMENT_SCHEMES.find((item) => item.id === schemeId);
              return scheme ? renderCard(scheme, { schemeId, reasons }) : null;
            })}
          </div>
        ) : (
          <p className="scheme-empty-recommendations">
            {translateText("No recommendations yet. Add crop, district, area, soil, irrigation or season details in Farm Profiles to see potential matches.", language)}
          </p>
        )}
        <p className="scheme-disclaimer">
          {translateText("Recommendations are informational only. They are not an eligibility check.", language)}
        </p>
      </section>

      <section className="scheme-directory" aria-labelledby="scheme-directory-title">
        <div className="scheme-section-heading">
          <div>
            <h2 id="scheme-directory-title">{translateText("All schemes and services", language)}</h2>
            <p>{translateText("Read official details before applying.", language)}</p>
          </div>
        </div>
        <div className="scheme-filters">
          <label className="scheme-search">
            <Search size={19} aria-hidden="true" />
            <span className="sr-only">{translateText("Search schemes", language)}</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={translateText("Search scheme name, category, crop or service", language)}
            />
          </label>
          <label className="scheme-filter-select">
            <span>{translateText("Filter by government", language)}</span>
            <select
              aria-label={translateText("Filter by government", language)}
              value={governmentFilter}
              onChange={(event) => setGovernmentFilter(event.target.value)}
            >
              <option value="all">{translateText("All governments", language)}</option>
              <option value="central">{getLocalized(SCHEME_GOVERNMENTS.central, language)}</option>
              <option value="state">{getLocalized(SCHEME_GOVERNMENTS.state, language)}</option>
            </select>
          </label>
          <label className="scheme-filter-select">
            <span>{translateText("Filter by category", language)}</span>
            <select
              aria-label={translateText("Filter by category", language)}
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
            >
              <option value="all">{translateText("All categories", language)}</option>
              {SCHEME_CATEGORIES.map((category) => (
                <option key={category.id} value={category.id}>
                  {getLocalized(category.label, language)}
                </option>
              ))}
            </select>
          </label>
        </div>
        {filteredSchemes.length ? (
          <div className="scheme-card-grid">
            {filteredSchemes.map((scheme) =>
              renderCard(scheme, recommendationsById.get(scheme.id)),
            )}
          </div>
        ) : (
          <p className="scheme-empty-recommendations">{translateText("No schemes match your filters.", language)}</p>
        )}
      </section>
      <SchemeDetailsDialog
        scheme={selectedScheme}
        recommendation={selectedRecommendation}
        language={language}
        dialogRef={dialogRef}
        onClose={closeDetails}
      />
    </section>
  );
}

export default GovernmentSchemesDashboard;
