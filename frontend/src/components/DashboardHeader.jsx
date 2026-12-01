import { useState } from "react";
import {
  Download,
  LogOut,
  Menu,
  Moon,
  Sun,
  UserRound,
  X,
} from "lucide-react";

function DashboardHeader({
  isAuthenticated = true,
  onMenuClick,
  isMenuOpen,
  isOnline = true,
  pendingCropHistoryCount = 0,
  theme = "light",
  onThemeToggle,
  onProfileClick,
  onLogout,
  currentUser,
  onLogin,
  onRegister,
  canInstall = false,
  onInstall,
}) {
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <header className={`top-header${isAuthenticated ? "" : " is-guest"}`}>
      <div className="top-header-left">
        {isAuthenticated && (
          <button
            type="button"
            className="menu-button"
            onClick={onMenuClick}
            aria-label="Toggle navigation"
            aria-controls="primary-navigation"
            aria-expanded={isMenuOpen}
          >
            {isMenuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        )}

        <div className="top-header-brand">
          <img
            className="top-header-logo"
            src="/crop-yield-portal-logo.png"
            alt="Crop Yield & Market Price Prediction Portal"
          />
          <div className="top-header-brand-copy">
            <h1>AgriPredict</h1>
            <span>Smart Agriculture Platform</span>
          </div>
        </div>
      </div>

      <div className="top-header-actions">
        {isAuthenticated ? (
          <>
            <button
              type="button"
              className="profile-button"
              onClick={() => setProfileOpen((isOpen) => !isOpen)}
              aria-label="Open profile menu"
              aria-expanded={profileOpen}
              aria-controls="profile-menu"
              title="Profile"
            >
              <UserRound size={19} aria-hidden="true" />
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
                  Profile settings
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
                    <Download size={15} aria-hidden="true" />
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
                  <LogOut size={15} aria-hidden="true" />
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
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </span>
          <span>{theme === "dark" ? "Light" : "Dark"}</span>
        </button>
      </div>
    </header>
  );
}

export default DashboardHeader;
