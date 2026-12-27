import { useState } from "react";
import {
  Check,
  Download,
  Languages,
  LogOut,
  Menu,
  Moon,
  Sun,
  UserRound,
  X,
} from "lucide-react";
import { translateText } from "../utils/localization";

function DashboardHeader({
  isAuthenticated = true,
  onMenuClick,
  isMenuOpen,
  isOnline = true,
  pendingCropHistoryCount = 0,
  theme = "light",
  onThemeToggle,
  onProfileClick,
  onFarmProfilesClick,
  onLogout,
  currentUser,
  onLogin,
  onRegister,
  canInstall = false,
  onInstall,
  language = "en",
  onLanguageChange,
}) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);
  const languages = [
    { code: "en", label: "English" },
    { code: "kn", label: "ಕನ್ನಡ" },
    { code: "hi", label: "हिन्दी" },
  ];

  return (
    <header className={`top-header${isAuthenticated ? "" : " is-guest"}`}>
      <div className="top-header-left">
        {isAuthenticated && (
          <button
            type="button"
            className="menu-button"
            onClick={onMenuClick}
            aria-label={translateText("Toggle navigation", language)}
            aria-controls="primary-navigation"
            aria-expanded={isMenuOpen}
          >
            {isMenuOpen ? <X size={14.25} /> : <Menu size={14.25} />}
          </button>
        )}

        <div className="top-header-brand">
          <img
            className="top-header-logo"
            src="/crop-yield-portal-logo.png"
            alt={translateText("Crop Yield & Market Price Prediction Portal", language)}
          />
          <div className="top-header-brand-copy">
            <h1>AgriPredict</h1>
            <span>{translateText("Smart Agriculture Platform", language)}</span>
          </div>
        </div>
      </div>

      <div className="top-header-actions">
        <div className="language-control">
          <button
            type="button"
            className="language-button"
            onClick={() => {
              setProfileOpen(false);
              setLanguageOpen((isOpen) => !isOpen);
            }}
            aria-label={translateText("Change language", language)}
            aria-expanded={languageOpen}
            aria-controls="language-menu"
            title={translateText("Change language", language)}
          >
            <Languages size={13.5} aria-hidden="true" />
            <span>{language.toUpperCase()}</span>
          </button>
          {languageOpen && (
            <div className="language-menu" id="language-menu" role="group" aria-label="Choose language">
              {languages.map((option) => (
                <button
                  type="button"
                  className="language-menu-option"
                  key={option.code}
                  aria-pressed={language === option.code}
                  onClick={() => {
                    onLanguageChange?.(option.code);
                    setLanguageOpen(false);
                  }}
                >
                  <span>{option.label}</span>
                  {language === option.code && <Check size={12} aria-hidden="true" />}
                </button>
              ))}
            </div>
          )}
        </div>
        {isAuthenticated ? (
          <>
            <button
              type="button"
              className="profile-button"
              onClick={() => {
                setLanguageOpen(false);
                setProfileOpen((isOpen) => !isOpen);
              }}
              aria-label="Open profile menu"
              aria-expanded={profileOpen}
              aria-controls="profile-menu"
              title="Profile"
            >
              <UserRound size={14.25} aria-hidden="true" />
            </button>
            {profileOpen && (
              <div className="profile-menu" id="profile-menu">
                <div className="profile-menu-heading">
                  <strong>{currentUser?.name || "Your profile"}</strong>
                  <span>{currentUser?.email || "Signed-in account"}</span>
                </div>
                <div
                  className={`profile-menu-status${isOnline ? "" : " is-offline"}${pendingCropHistoryCount ? " has-pending" : ""}`}
                  role="status"
                  aria-live="polite"
                >
                  <span className="status-dot" />
                  <span>
                    {!isOnline
                      ? "Offline mode"
                      : pendingCropHistoryCount
                        ? `${pendingCropHistoryCount} crop record${pendingCropHistoryCount === 1 ? "" : "s"} to sync`
                        : "Online"}
                  </span>
                </div>
                <button
                  type="button"
                  className="profile-menu-link"
                  onClick={() => {
                    setProfileOpen(false);
                    onProfileClick?.();
                  }}
                >
                  {translateText("Profile settings", language)}
                </button>
                <button
                  type="button"
                  className="profile-menu-link"
                  onClick={() => {
                    setProfileOpen(false);
                    onFarmProfilesClick?.();
                  }}
                >
                  {translateText("Farm profiles", language)}
                </button>
                {canInstall && (
                  <button
                    type="button"
                    className="profile-menu-install"
                    onClick={() => {
                      setProfileOpen(false);
                      onInstall?.();
                    }}
                  >
                    <Download size={11.25} aria-hidden="true" />
                    Install AgriPredict
                  </button>
                )}
                <button
                  type="button"
                  className="profile-menu-logout"
                  onClick={() => {
                    setProfileOpen(false);
                    onLogout?.();
                  }}
                >
                  <LogOut size={11.25} aria-hidden="true" />
                  Logout
                </button>
              </div>
            )}
          </>
        ) : (
          <>
            <button
              type="button"
              className="header-auth-button header-auth-button-secondary"
              onClick={onLogin}
            >
              Sign in
            </button>
            <button
              type="button"
              className="header-auth-button header-auth-button-primary"
              onClick={onRegister}
            >
              Create account
            </button>
          </>
        )}
        <button
          type="button"
          className="theme-toggle"
          onClick={onThemeToggle}
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          aria-pressed={theme === "dark"}
        >
          <span aria-hidden="true">
            {theme === "dark" ? <Sun size={12} /> : <Moon size={12} />}
          </span>
          <span>{theme === "dark" ? "Light" : "Dark"}</span>
        </button>
      </div>
    </header>
  );
}

export default DashboardHeader;
