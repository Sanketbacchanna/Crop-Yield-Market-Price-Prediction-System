import { createAdvancedYieldPrediction } from "./services/api";
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Eye, EyeOff } from "lucide-react";
import DashboardHeader from "./components/DashboardHeader";
import Sidebar from "./components/Sidebar";
import AgriAIAssistant from "./components/AgriAIAssistant";
import {
  clearAuthSession,
  API_BASE_URL,
  createFarmProfile,
  createCropHistory,
  deleteFarmProfile,
  deleteCropHistory,
  getCrops,
  getAdminUsers,
  getRegionUsers,
  getCurrentUser,
  getCropHistory,
  getFarmProfiles,
  getPriceHistory,
  getYieldDistricts,
  getYieldHistory,
  getLiveWeather,
  getLocationDetails,
  loginUser,
  logoutUser,
  registerUser,
  requestEmailVerification,
  requestPasswordReset,
  resetPassword,
  saveAuthSession,
  updateCurrentUser,
  updateAdminUserRole,
  updateFarmProfile,
  verifyEmail,
} from "./services/api";
import {
  getCachedCropHistory,
  getPendingCropHistory,
  queueOfflineCropHistory,
  removePendingCropHistory,
  saveCachedCropHistory,
} from "./utils/offlineStorage";
import { setDocumentLanguage } from "./utils/localization";
import "./App.css";
import "./design-system.css";

const pages = {
  dashboard: lazy(() => import("./pages/DashboardPage")),

  "farm-planner": lazy(() => import("./pages/FarmPlannerPage")),

  "market-price": lazy(() => import("./pages/MarketPricePage")),

  "yield-prediction": lazy(() => import("./pages/CropYieldPage")),

  "crop-recommendation": lazy(() => import("./pages/CropRecommendationPage")),

  "farmer-tools": lazy(() => import("./pages/FarmerToolsPage")),

  "nearby-mandis": lazy(() => import("./pages/NearbyMandisPage")),

  calendar: lazy(() => import("./pages/FarmerToolsPage")),

  "government-schemes": lazy(() => import("./pages/FarmerToolsPage")),

  weather: lazy(() => import("./pages/WeatherPage")),

  "prediction-history": lazy(() => import("./pages/PredictionHistoryPage")),

  settings: lazy(() => import("./pages/SettingsPage")),

  "user-profile": lazy(() => import("./pages/SettingsPage")),
};

const MARKET_COMMODITY_NAMES = {
  Bajra: "Bajra (Pearl Millet/Cumbu)",
  Arecanut: "Arecanut (Betelnut/Supari)",
  "Black pepper": "Black pepper",
  "Cotton(lint)": "Cotton",
  "Dry chillies": "Dry Chillies",
  Groundnut: "Ground Nut Seed",
  "Horse-gram": "Kulthi (Horse Gram)",
  Rice: "Rice",
  Sunflower: "Sunflower/Sunflower Seed",
};

const MARKET_DISTRICT_NAMES = {
  "Dakshina Kannada": "Mangalore (Dakshin Kannad)",
  "Bengaluru Urban": "Bangalore",
  Ballari: "Bellary",
  Belagavi: "Belgaum",
  Kalaburagi: "Kalburgi",
  Mysuru: "Mysore",
  Shivamogga: "Shimoga",
  Tumakuru: "Tumkur",
  Vijayapura: "Bijapur",
};

const EMPTY_SHARED_SELECTION = {
  farmId: "",
  district: "",
  crop: "",
  season: "",
  area: "",
  marketId: "",
  market: "",
};

function getStoredUser() {
  const storedUser = localStorage.getItem("crop_prediction_user");
  if (!storedUser) {
    return null;
  }

  try {
    return JSON.parse(storedUser);
  } catch {
    return null;
  }
}

function getErrorMessage(error, fallback) {
  return error instanceof Error ? error.message : fallback;
}

function getPageFromHash() {
  const pageId = window.location.hash.slice(1);
  return Object.hasOwn(pages, pageId) ? pageId : "dashboard";
}

function App() {
  const cropHistorySyncRef = useRef(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activePage, setActivePage] = useState(getPageFromHash);
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);
  const [pendingCropHistoryCount, setPendingCropHistoryCount] = useState(0);
  const [offlineSyncError, setOfflineSyncError] = useState("");
  const [cropHistoryLoaded, setCropHistoryLoaded] = useState(false);
  const [authToken, setAuthToken] = useState(
    () => localStorage.getItem("crop_prediction_token") || ""
  );
  const [currentUser, setCurrentUser] = useState(getStoredUser);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [showAuthPage, setShowAuthPage] = useState(() =>
    new URLSearchParams(window.location.search).has("reset_token")
  );
  const [theme, setTheme] = useState(() =>
    localStorage.getItem("agripredict_theme") === "dark" ? "dark" : "light"
  );
  const [language, setLanguage] = useState(() => {
    const savedLanguage = localStorage.getItem("agripredict_language");
    return ["en", "kn", "hi"].includes(savedLanguage) ? savedLanguage : "en";
  });
  const [passwordResetToken, setPasswordResetToken] = useState(
    () => new URLSearchParams(window.location.search).get("reset_token") || ""
  );
  const [authMode, setAuthMode] = useState(() =>
    new URLSearchParams(window.location.search).has("reset_token") ? "reset" : "login"
  );
  const [authForm, setAuthForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    region: "",
  });
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authNotice, setAuthNotice] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const isAuthenticated = Boolean(authToken && currentUser);

  useEffect(() => {
    const handleBeforeInstallPrompt = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    const handleAppInstalled = () => setInstallPrompt(null);

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const handleInstallApp = async () => {
    if (!installPrompt) {
      return;
    }
    await installPrompt.prompt();
    setInstallPrompt(null);
  };

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("agripredict_theme", theme);
  }, [theme]);

  useEffect(() => {
    setDocumentLanguage(language);
    localStorage.setItem("agripredict_language", language);
  }, [language]);

  const [cropOptions, setCropOptions] = useState([]);

  const [yieldDistricts, setYieldDistricts] = useState([]);
  const [yieldDistrictError, setYieldDistrictError] = useState("");
  const [farmProfileState, setFarmProfileState] = useState({
    userId: null,
    farms: [],
    loading: true,
    error: "",
  });

  const [marketPricePrefill, setMarketPricePrefill] = useState(null);
  const [yieldHistory, setYieldHistory] = useState([]);
  const [yieldHistoryLoading, setYieldHistoryLoading] = useState(true);
  const [yieldHistoryError, setYieldHistoryError] = useState("");
  const [cropHistory, setCropHistory] = useState([]);

  const [sharedSelectionState, setSharedSelectionState] = useState(() => ({
    userId: currentUser?.user_id ?? null,
    value: EMPTY_SHARED_SELECTION,
  }));
  const sharedSelection =
    sharedSelectionState.userId === (currentUser?.user_id ?? null)
      ? sharedSelectionState.value
      : EMPTY_SHARED_SELECTION;

  const [advancedYieldResult, setAdvancedYieldResult] = useState(null);
  const [advancedYieldLoading, setAdvancedYieldLoading] = useState(false);
  const [advancedYieldError, setAdvancedYieldError] = useState("");

  const [advancedMarketPreview, setAdvancedMarketPreview] = useState([]);
  const [advancedMarketLoading, setAdvancedMarketLoading] = useState(false);
  const [advancedMarketError, setAdvancedMarketError] = useState("");


  const [priceHistory, setPriceHistory] = useState([]);
  const [priceHistoryLoading, setPriceHistoryLoading] = useState(true);
  const [priceHistoryError, setPriceHistoryError] = useState("");

  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState("");
  const [liveLocation, setLiveLocation] = useState(null);
  const [liveWeather, setLiveWeather] = useState(null);
  const [liveLocationLoading, setLiveLocationLoading] = useState(true);
  const isCurrentUserFarmState =
    farmProfileState.userId === currentUser?.user_id;
  const farmProfiles = isCurrentUserFarmState ? farmProfileState.farms : [];
  const farmProfilesLoading =
    !isCurrentUserFarmState || farmProfileState.loading;
  const farmProfilesError = isCurrentUserFarmState
    ? farmProfileState.error
    : "";

  const logoutCurrentUser = useCallback(() => {
    clearAuthSession();
    logoutUser();
    setAuthToken("");
    setCurrentUser(null);
    setMenuOpen(false);
    setShowAuthPage(false);
    setCropHistory([]);
    setCropHistoryLoaded(false);
    setPendingCropHistoryCount(0);
    setPriceHistory([]);
    setYieldHistory([]);
    setSharedSelectionState({
      userId: null,
      value: EMPTY_SHARED_SELECTION,
    });
    setMarketPricePrefill(null);
  }, []);

  const handleLogout = () => {
    logoutCurrentUser();
    setAuthError("");
    setActivePage("dashboard");
    window.location.hash = "dashboard";
  };

  useEffect(() => {
    if (!authToken) {
      return;
    }

    let active = true;

    async function loadCurrentUser() {
      try {
        const user = await getCurrentUser();
        if (!active) {
          return;
        }

        setCurrentUser(user);
        saveAuthSession(authToken, user);
      } catch (error) {
        if (active && (!navigator.onLine || error instanceof TypeError)) {
          setOfflineSyncError(
            "Using this device's last signed-in profile while offline. Reconnect to verify your account."
          );
        } else if (active) {
          logoutCurrentUser();
        }
      }
    }

    loadCurrentUser();
    return () => {
      active = false;
    };
  }, [authToken, logoutCurrentUser, isOnline]);

  const handleAuthSubmit = async (event) => {
    event.preventDefault();
    setAuthLoading(true);
    setAuthError("");
    setAuthNotice("");

    try {
      if (authMode === "forgot") {
        const result = await requestPasswordReset(authForm.email);
        setAuthNotice(result.message);
        return;
      }

      if (authMode === "reset") {
        await resetPassword(passwordResetToken, authForm.password);
        setPasswordResetToken("");
        window.history.replaceState({}, "", window.location.pathname);
        setAuthMode("login");
        setAuthForm((current) => ({ ...current, password: "" }));
        setAuthNotice("Your password was reset. Sign in with your new password.");
        return;
      }

      const payload = {
        name: authForm.name,
        email: authForm.email,
        password: authForm.password,
        phone: authForm.phone,
        region: authForm.region,
      };

      const response =
        authMode === "login"
          ? await loginUser({
            email: payload.email,
            password: payload.password,
          })
          : await registerUser(payload);

      const { access_token, user } = response;
      saveAuthSession(access_token, user);
      setAuthToken(access_token);
      setCurrentUser(user);
      setCropHistory([]);
      setPriceHistory([]);
      setYieldHistory([]);
      setAuthForm({ name: "", email: "", password: "", phone: "", region: "" });
      setShowAuthPage(false);
    } catch (error) {
      setAuthError(getErrorMessage(error, "Unable to authenticate."));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleProfileUpdate = useCallback(
    async (payload) => {
      const updatedUser = await updateCurrentUser(payload);
      setCurrentUser(updatedUser);
      saveAuthSession(authToken, updatedUser);
      return updatedUser;
    },
    [authToken]
  );

  const handlePasswordResetRequest = useCallback(async (email) => {
    return requestPasswordReset(email);
  }, []);

  const handleEmailVerificationRequest = useCallback(async () => {
    return requestEmailVerification();
  }, []);

  const handleEmailVerification = useCallback(
    async (token) => {
      const result = await verifyEmail(token);
      const refreshedUser = await getCurrentUser();
      setCurrentUser(refreshedUser);
      saveAuthSession(authToken, refreshedUser);
      return result;
    },
    [authToken]
  );

  const loadPriceHistory = useCallback(async () => {
    setPriceHistoryLoading(true);
    setPriceHistoryError("");
    try {
      setPriceHistory(await getPriceHistory());
    } catch (error) {
      setPriceHistoryError(
        getErrorMessage(error, "Unable to load prediction history.")
      );
    } finally {
      setPriceHistoryLoading(false);
    }
  }, []);

  const loadYieldHistory = useCallback(async () => {
    setYieldHistoryLoading(true);
    setYieldHistoryError("");
    try {
      setYieldHistory(await getYieldHistory());
    } catch (error) {
      setYieldHistoryError(
        getErrorMessage(error, "Unable to load yield prediction history.")
      );
    } finally {
      setYieldHistoryLoading(false);
    }
  }, []);

  const handleFarmSave = useCallback(async (payload, farmId) => {
    const savedFarm = farmId
      ? await updateFarmProfile(farmId, payload)
      : await createFarmProfile(payload);

    const userId = currentUser?.user_id;
    setFarmProfileState((current) => {
      const farms = current.userId === userId ? current.farms : [];
      return {
        userId,
        farms: farmId
          ? farms.map((farm) =>
            farm.farm_id === farmId ? savedFarm : farm
          )
          : [...farms, savedFarm],
        loading: false,
        error: "",
      };
    });
    return savedFarm;
  }, [currentUser?.user_id]);

  const handleFarmDelete = useCallback(async (farmId) => {
    await deleteFarmProfile(farmId);
    setFarmProfileState((current) => ({
      ...current,
      farms: current.farms.filter((farm) => farm.farm_id !== farmId),
    }));
  }, []);

  const handleCropHistorySave = useCallback(async (payload) => {
    try {
      const savedHistory = await createCropHistory(payload);
      setCropHistory((current) => [savedHistory, ...current]);
      return savedHistory;
    } catch (error) {
      if (navigator.onLine) {
        throw error;
      }
      const userId = currentUser?.user_id;
      const savedOffline = queueOfflineCropHistory(userId, payload);
      setCropHistory((current) => [savedOffline, ...current]);
      setPendingCropHistoryCount(getPendingCropHistory(userId).length);
      setOfflineSyncError("");
      return savedOffline;
    }
  }, [currentUser?.user_id]);

  const handleCropHistoryDelete = useCallback(async (historyId) => {
    if (!navigator.onLine) {
      throw new Error("Connect to the internet before deleting a synced crop record.");
    }
    await deleteCropHistory(historyId);
    setCropHistory((current) =>
      current.filter((entry) => entry.history_id !== historyId)
    );
  }, []);

  const syncPendingCropHistory = useCallback(async () => {
    const userId = currentUser?.user_id;
    if (
      !isAuthenticated ||
      !userId ||
      !navigator.onLine ||
      cropHistorySyncRef.current
    ) {
      return;
    }
    cropHistorySyncRef.current = true;

    try {
      try {
        const pending = getPendingCropHistory(userId);
        for (const record of pending) {
          const {
            history_id: localHistoryId,
            ...payload
          } = record;
          const clientId = payload.client_id;
          delete payload.client_id;
          delete payload.is_offline_pending;
          try {
            const savedHistory = await createCropHistory(payload);
            removePendingCropHistory(userId, clientId);
            setCropHistory((current) => [
              savedHistory,
              ...current.filter(
                (item) =>
                  item.client_id !== clientId &&
                  item.history_id !== localHistoryId
              ),
            ]);
          } catch (error) {
            setOfflineSyncError(
              getErrorMessage(error, "Unable to sync offline crop records.")
            );
            break;
          }
        }
      } catch (error) {
        setOfflineSyncError(error.message || "Unable to read offline crop records.");
      }

      try {
        const remaining = getPendingCropHistory(userId).length;
        setPendingCropHistoryCount(remaining);
        if (remaining === 0) {
          setOfflineSyncError("");
        }
      } catch (error) {
        setOfflineSyncError(error.message || "Unable to update offline sync status.");
      }
    } finally {
      cropHistorySyncRef.current = false;
    }
  }, [currentUser?.user_id, isAuthenticated]);

  useEffect(() => {
    function handleHashChange() {
      setActivePage(getPageFromHash());
    }

    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  useEffect(() => {
    if (currentUser?.user_id && cropHistoryLoaded) {
      try {
        saveCachedCropHistory(currentUser.user_id, cropHistory);
      } catch (error) {
        console.error("Unable to cache crop history.", error);
      }
    }
  }, [cropHistory, cropHistoryLoaded, currentUser?.user_id]);

  useEffect(() => {
    if (isAuthenticated && isOnline && cropHistoryLoaded) {
      Promise.resolve().then(syncPendingCropHistory);
    }
  }, [isAuthenticated, isOnline, cropHistoryLoaded, syncPendingCropHistory]);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    let active = true;

    async function loadLiveFarmContext() {
      if (!navigator.geolocation) {
        setLiveLocationLoading(false);
        setWeatherError("Location is not supported by this browser.");
        return;
      }

      setLiveLocationLoading(true);
      setWeatherLoading(true);

      navigator.geolocation.getCurrentPosition(
        async ({ coords }) => {
          if (!active) {
            return;
          }

          const currentLocation = {
            latitude: coords.latitude,
            longitude: coords.longitude,
            name: "Current location",
          };
          setLiveLocation(currentLocation);

          const [locationResult, weatherResult] = await Promise.allSettled([
            getLocationDetails(coords.latitude, coords.longitude),
            getLiveWeather(coords.latitude, coords.longitude),
          ]);

          if (!active) return;

          if (locationResult.status === "fulfilled") {
            setLiveLocation({
              ...currentLocation,
              ...locationResult.value,
            });
          }
          if (weatherResult.status === "fulfilled") {
            const locationName =
              locationResult.status === "fulfilled"
                ? locationResult.value.name
                : "Current location";
            setLiveWeather({ ...weatherResult.value, location: locationName });
            setWeatherError("");
          } else {
            setLiveWeather(null);
            setWeatherError(getErrorMessage(weatherResult.reason, "Unable to load weather for your location."));
          }
          setLiveLocationLoading(false);
          setWeatherLoading(false);
        },
        (error) => {
          if (active) {
            setLiveLocation(null);
            setLiveWeather(null);
            setLiveLocationLoading(false);
            setWeatherLoading(false);
            setWeatherError(
              error.code === 1
                ? "Location permission was denied. Allow location access and reload the page."
                : "Unable to fetch your current location. Check your browser location settings and try again."
            );
          }
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
      );
    }

    loadLiveFarmContext();
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated || !currentUser?.user_id) {
      return;
    }

    let active = true;
    const userId = currentUser?.user_id;

    getFarmProfiles()
      .then((farms) => {
        if (active) {
          setFarmProfileState({ userId, farms, loading: false, error: "" });
        }
      })
      .catch((error) => {
        if (active) {
          setFarmProfileState({
            userId,
            farms: [],
            loading: false,
            error: getErrorMessage(error, "Unable to load farm profiles."),
          });
        }
      });

    return () => {
      active = false;
    };
  }, [isAuthenticated, currentUser?.user_id]);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    let active = true;

    async function loadCrops() {
      try {
        const crops = await getCrops();
        if (!active) {
          return;
        }

        const normalizedCrops = Array.isArray(crops) ? crops : [];
        setCropOptions(normalizedCrops);
      } catch {
        if (active) {
          setCropOptions([]);
        }
      }
    }

    loadCrops();
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    let active = true;

    async function loadInitialData() {
      setCropHistoryLoaded(false);
      const results = await Promise.allSettled([
        getPriceHistory(),
        getYieldHistory(),
        getYieldDistricts(),
        getCropHistory(),
      ]);

      if (!active) {
        return;
      }

      if (results[0].status === "fulfilled") {
        setPriceHistory(results[0].value);
      } else {
        setPriceHistoryError(
          getErrorMessage(
            results[0].reason,
            "Unable to load prediction history."
          )
        );
      }
      setPriceHistoryLoading(false);

      if (results[1].status === "fulfilled") {
        setYieldHistory(results[1].value);
      } else {
        setYieldHistoryError(
          getErrorMessage(
            results[1].reason,
            "Unable to load yield prediction history."
          )
        );
      }
      setYieldHistoryLoading(false);

      if (results[2].status === "fulfilled") {
        setYieldDistricts(results[2].value);
      } else {
        setYieldDistrictError(
          getErrorMessage(
            results[2].reason,
            "Unable to load Karnataka districts."
          )
        );
      }

      if (results[3].status === "fulfilled") {
        try {
          const userId = currentUser?.user_id;
          const pending = getPendingCropHistory(userId);
          const serverHistory = results[3].value;
          setCropHistory([...pending, ...serverHistory]);
          setPendingCropHistoryCount(pending.length);
          setOfflineSyncError("");
        } catch (error) {
          setOfflineSyncError(error.message || "Unable to load saved crop records.");
          setCropHistory(results[3].value);
        }
      } else {
        try {
          const userId = currentUser.user_id;
          const pending = getPendingCropHistory(userId);
          const cached = getCachedCropHistory(userId);
          const pendingIds = new Set(pending.map((record) => record.history_id));
          setCropHistory([
            ...pending,
            ...cached.filter((record) => !pendingIds.has(record.history_id)),
          ]);
          setPendingCropHistoryCount(pending.length);
          setOfflineSyncError(
            navigator.onLine
              ? "Showing the last saved crop history because it could not be refreshed."
              : "Showing saved crop history while offline."
          );
        } catch (error) {
          setOfflineSyncError(error.message || "Unable to load saved crop records.");
        }
      }
      setCropHistoryLoaded(true);
    }

    loadInitialData();
    return () => {
      active = false;
    };
  }, [isAuthenticated, currentUser?.user_id]);

  async function handleAdvancedYieldSubmit(event, payload) {
    event.preventDefault();

    setAdvancedYieldLoading(true);
    setAdvancedYieldError("");
    setAdvancedYieldResult(null);

    setAdvancedMarketPreview([]);
    setAdvancedMarketError("");
    setAdvancedMarketLoading(false);

    try {
      const prediction = await createAdvancedYieldPrediction({
        district: payload.district,
        crop: payload.crop,
        season: payload.season,
        year: Number(payload.year),
        area_acres: Number(payload.area_acres),
      });

      if (!prediction.success) {
        throw new Error(
          prediction.message || "Prediction failed."
        );
      }

      setAdvancedYieldResult(prediction);

      // Get selected district and crop
      const district = prediction.input.district;
      const crop = prediction.input.crop;

      // Convert names for market price API
      const marketDistrict =
        MARKET_DISTRICT_NAMES[district] || district;

      const marketCommodity =
        MARKET_COMMODITY_NAMES[crop] || crop;

      // Set market price page filters
      setMarketPricePrefill({
        state: "Karnataka",
        district: marketDistrict,
        commodity: marketCommodity,
      });

      // Fetch historical market prices
      const marketParams = new URLSearchParams({
        state: "Karnataka",
        district: marketDistrict,
        commodity: marketCommodity,
        page: "1",
        limit: "5",
      });

      setAdvancedMarketLoading(true);

      try {
        const marketResponse = await fetch(
          `${API_BASE_URL}/market-price/history?${marketParams}`
        );

        if (!marketResponse.ok) {
          throw new Error("Market prices are unavailable.");
        }

        const marketData = await marketResponse.json();

        setAdvancedMarketPreview(
          Array.isArray(marketData.data)
            ? marketData.data
            : []
        );
      } catch (marketError) {
        setAdvancedMarketError(
          marketError.message ||
          "Unable to load market prices."
        );
      } finally {
        setAdvancedMarketLoading(false);
      }
    } catch (error) {
      setAdvancedYieldError(
        getErrorMessage(
          error,
          "Unable to predict crop yield."
        )
      );
    } finally {
      setAdvancedYieldLoading(false);
    }
  }

  const openAuthPage = useCallback((mode) => {
    setAuthMode(mode);
    setAuthError("");
    setAuthNotice("");
    setShowAuthPage(true);
    setMenuOpen(false);
  }, []);

  const navigateToPage = useCallback((pageId) => {
    if (!isAuthenticated && pageId !== "dashboard") {
      openAuthPage("login");
      return;
    }

    window.location.hash = pageId;
    setActivePage(pageId);
    setMenuOpen(false);
  }, [isAuthenticated, openAuthPage]);

  const handleSharedSelectionChange = useCallback((nextSelection) => {
    const userId = currentUser?.user_id ?? null;
    setSharedSelectionState((current) => {
      const currentSelection =
        current.userId === userId ? current.value : EMPTY_SHARED_SELECTION;
      const next = {
        ...currentSelection,
        ...nextSelection,
      };
      return Object.keys(next).every(
        (key) => next[key] === currentSelection[key]
      )
        ? current
        : { userId, value: next };
    });
  }, [currentUser?.user_id]);

  const settingsPageProps = {
    currentUser,
    isOnline,
    pendingCropHistoryCount,
    offlineSyncError,
    farms: farmProfiles,
    farmDistricts: yieldDistricts,
    farmDistrictError: yieldDistrictError,
    farmsLoading: farmProfilesLoading,
    farmsError: farmProfilesError,
    cropHistory,
    onFarmSave: handleFarmSave,
    onFarmDelete: handleFarmDelete,
    onCropHistorySave: handleCropHistorySave,
    onCropHistoryDelete: handleCropHistoryDelete,
    onProfileUpdate: handleProfileUpdate,
    onPasswordResetRequest: handlePasswordResetRequest,
    onEmailVerificationRequest: handleEmailVerificationRequest,
    onEmailVerification: handleEmailVerification,
    onLogout: handleLogout,
    loadAdminUsers: getAdminUsers,
    loadRegionUsers: getRegionUsers,
    onAdminUserUpdate: updateAdminUserRole,
  };

  const pageProps = {
    dashboard: {
      currentUser,
      farms: farmProfiles,
      farmsLoading: isAuthenticated && farmProfilesLoading,
      farmsError: isAuthenticated ? farmProfilesError : "",
      yieldHistory,
      priceHistory,
      weatherLoading,
      weatherError,
      liveLocation,
      liveWeather,
      liveLocationLoading,
      onNavigate: navigateToPage,
    },
    "farm-planner": {
      farms: farmProfiles,
      farmsLoading: farmProfilesLoading,
      farmsError: farmProfilesError,
      sharedSelection,
      onSelectionChange: handleSharedSelectionChange,
      districts: yieldDistricts,
      crops: cropOptions,
      userId: currentUser?.user_id,
      onNavigate: navigateToPage,
    },
    "market-price": {
      initialFilters: {
        ...marketPricePrefill,
        district: sharedSelection.district || marketPricePrefill?.district,
        commodity: sharedSelection.crop || marketPricePrefill?.commodity,
        marketId: sharedSelection.marketId || marketPricePrefill?.marketId,
        market: sharedSelection.market || marketPricePrefill?.market,
      },
      onSelectionChange: handleSharedSelectionChange,
      liveLocation,
    },
    "yield-prediction": {
      onSubmit: handleAdvancedYieldSubmit,
      loading: advancedYieldLoading,
      error: advancedYieldError,
      result: advancedYieldResult,
      marketPricePreview: advancedMarketPreview,
      marketPricePreviewLoading: advancedMarketLoading,
      marketPricePreviewError: advancedMarketError,
      initialSelection: sharedSelection,
      onSelectionChange: handleSharedSelectionChange,
    },
    "crop-recommendation": {
      initialSelection: sharedSelection,
      onSelectionChange: handleSharedSelectionChange,
    },
    "farmer-tools": {
      currentUser,
      farms: farmProfiles,
      cropHistory,
      crops: cropOptions,
      onNavigate: navigateToPage,
      isOnline,
    },
    "nearby-mandis": {
      liveLocation,
      crops: cropOptions,
      initialCommodity: sharedSelection.crop,
    },
    calendar: {
      currentUser,
      farms: farmProfiles,
      cropHistory,
      crops: cropOptions,
      onNavigate: navigateToPage,
      isOnline,
      initialView: "calendar",
    },
    "government-schemes": {
      currentUser,
      farms: farmProfiles,
      cropHistory,
      crops: cropOptions,
      onNavigate: navigateToPage,
      isOnline,
      initialView: "schemes",
    },
    weather: {
      weatherLoading,
      weatherError,
      liveLocation,
      liveWeather,
      liveLocationLoading,
    },
    settings: settingsPageProps,
    "user-profile": { ...settingsPageProps, profileOnly: true },
    "prediction-history": {
      yieldHistory,
      yieldHistoryLoading,
      yieldHistoryError,
      loadYieldHistory,
      priceHistory,
      priceHistoryLoading,
      priceHistoryError,
      loadPriceHistory,
    },
  };
  const visiblePage = isAuthenticated ? activePage : "dashboard";
  const ActivePage = pages[visiblePage];

  if (!isAuthenticated && showAuthPage) {
    return (
      <div className="auth-shell">
        <div className="auth-corner-brand">
          <img src="/crop-yield-portal-logo.png" alt="Crop Yield Prediction Portal" />
        </div>
        <div className="auth-card">
          <aside className="auth-visual">
            <div>
              <p className="auth-visual-eyebrow">GROW WITH CONFIDENCE</p>
              <h1>Better decisions<br />start at the farm.</h1>
              <p>Keep your farm records close and turn trusted agricultural insights into your next growing season.</p>
            </div>
            <div className="auth-visual-note">
              <span aria-hidden="true">↗</span>
              <span>Yield insights · Market forecasts · Your farm history</span>
            </div>
          </aside>

          <section className="auth-content" aria-labelledby="auth-title">
            <button
              type="button"
              className="auth-text-button auth-back-dashboard"
              onClick={() => setShowAuthPage(false)}
            >
              ← Back to dashboard
            </button>
            <p className="auth-eyebrow">
              {authMode === "register" ? "CREATE YOUR ACCOUNT" : authMode === "reset" ? "ACCOUNT RECOVERY" : "WELCOME TO AGRIPREDICT"}
            </p>
            <h2 id="auth-title">
              {authMode === "register" ? "Start growing smarter" : authMode === "forgot" ? "Forgot your password?" : authMode === "reset" ? "Choose a new password" : "Welcome back"}
            </h2>
            <p className="auth-intro">
              {authMode === "register"
                ? "Create your farmer account to save predictions and farm records."
                : authMode === "forgot"
                  ? "Enter your account email and we’ll send a secure reset link."
                  : authMode === "reset"
                    ? "Your secure reset link is ready. Set a new password below."
                    : "Sign in to pick up where you left off."}
            </p>

            {(authMode === "login" || authMode === "register") && (
              <div className="auth-tabs" role="tablist" aria-label="Account access">
                <button
                  type="button"
                  role="tab"
                  aria-selected={authMode === "login"}
                  className={authMode === "login" ? "active" : ""}
                  onClick={() => { setAuthMode("login"); setAuthError(""); setAuthNotice(""); }}
                >
                  Sign in
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={authMode === "register"}
                  className={authMode === "register" ? "active" : ""}
                  onClick={() => { setAuthMode("register"); setAuthError(""); setAuthNotice(""); }}
                >
                  Create account
                </button>
              </div>
            )}

            <form className="auth-form" onSubmit={handleAuthSubmit}>
              {authMode === "register" && (
                <label className="auth-field">
                  Full name
                  <input
                    type="text"
                    autoComplete="name"
                    value={authForm.name}
                    onChange={(event) => setAuthForm((current) => ({ ...current, name: event.target.value }))}
                    required
                    placeholder="Your full name"
                  />
                </label>
              )}

              <label className="auth-field">
                Email address
                <input
                  type="email"
                  autoComplete="email"
                  value={authForm.email}
                  onChange={(event) => setAuthForm((current) => ({ ...current, email: event.target.value }))}
                  required
                  placeholder="you@example.com"
                />
              </label>

              {authMode !== "forgot" && (
                <label className="auth-field">
                  {authMode === "reset" ? "New password" : "Password"}
                  <div className="auth-password-field">
                    <input
                      type={showPassword ? "text" : "password"}
                      autoComplete={authMode === "reset" ? "new-password" : authMode === "register" ? "new-password" : "current-password"}
                      value={authForm.password}
                      onChange={(event) => setAuthForm((current) => ({ ...current, password: event.target.value }))}
                      required
                      minLength={6}
                      placeholder={authMode === "reset" ? "At least 6 characters" : "Enter your password"}
                    />
                    <button
                      type="button"
                      className="auth-password-toggle"
                      onClick={() => setShowPassword((visible) => !visible)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      aria-pressed={showPassword}
                    >
                      {showPassword
                        ? <EyeOff size={12} aria-hidden="true" />
                        : <Eye size={12} aria-hidden="true" />}
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </label>
              )}

              {authMode === "register" && (
                <>
                  <label className="auth-field">
                    Phone number <span className="auth-optional">Optional</span>
                    <input
                      type="tel"
                      autoComplete="tel"
                      inputMode="numeric"
                      maxLength={10}
                      pattern="[0-9]{1,10}"
                      value={authForm.phone}
                      onChange={(event) => {
                        const phone = event.target.value.replace(/\D/g, "").slice(0, 10);
                        setAuthForm((current) => ({ ...current, phone }));
                      }}
                      placeholder="Your phone number"
                    />
                  </label>
                  <label className="auth-field">
                    Region <span className="auth-optional">Optional</span>
                    <input
                      type="text"
                      value={authForm.region}
                      onChange={(event) => setAuthForm((current) => ({ ...current, region: event.target.value }))}
                      placeholder="District or region"
                    />
                  </label>
                </>
              )}

              {authMode === "login" && (
                <button
                  type="button"
                  className="auth-text-button auth-forgot"
                  onClick={() => { setAuthMode("forgot"); setAuthError(""); setAuthNotice(""); }}
                >
                  Forgot password?
                </button>
              )}

              {authError && <p className="auth-error" role="alert">{authError}</p>}
              {authNotice && <p className="auth-notice" role="status">{authNotice}</p>}

              <button className="auth-submit" type="submit" disabled={authLoading}>
                {authLoading
                  ? "Please wait..."
                  : authMode === "register"
                    ? "Create farmer account"
                    : authMode === "forgot"
                      ? "Send reset link"
                      : authMode === "reset"
                        ? "Reset password"
                        : "Sign in"}
                {!authLoading && <span aria-hidden="true">→</span>}
              </button>
            </form>

            {(authMode === "forgot" || authMode === "reset") && (
              <button
                type="button"
                className="auth-text-button auth-back"
                onClick={() => { setAuthMode("login"); setAuthError(""); setAuthNotice(""); }}
              >
                ← Back to sign in
              </button>
            )}
            {authMode === "register" && (
              <p className="auth-role-note">New accounts are created as farmers. Administrators assign staff access.</p>
            )}
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <DashboardHeader
        isAuthenticated={isAuthenticated}
        isMenuOpen={menuOpen}
        onMenuClick={() => setMenuOpen((isOpen) => !isOpen)}
        isOnline={isOnline}
        pendingCropHistoryCount={pendingCropHistoryCount}
        currentUser={currentUser}
        onLogout={handleLogout}
        onLogin={() => openAuthPage("login")}
        onRegister={() => openAuthPage("register")}
        canInstall={Boolean(installPrompt)}
        onInstall={handleInstallApp}
        theme={theme}
        language={language}
        onLanguageChange={setLanguage}
        onProfileClick={() => {
          navigateToPage("settings");
        }}
        onThemeToggle={() =>
          setTheme((current) => (current === "dark" ? "light" : "dark"))
        }
      />
      <div className={`app-layout ${menuOpen ? "menu-open" : "menu-closed"}`}>
        {isAuthenticated && (
          <Sidebar
            isOpen={menuOpen}
            activePage={activePage}
            language={language}
            onNavigate={navigateToPage}
            onClose={() => setMenuOpen(false)}
          />
        )}
        {isAuthenticated && menuOpen && (
          <button
            type="button"
            className="sidebar-overlay"
            onClick={() => setMenuOpen(false)}
            aria-label="Close navigation"
          />
        )}
        <div className="main-area">
          <main className="dashboard">
            {offlineSyncError && (
              <p className="offline-sync-error" role="status">
                {offlineSyncError}
              </p>
            )}
            <Suspense
              fallback={
                <div className="page-loading-skeleton" role="status" aria-busy="true">
                  <span className="page-loading-title" />
                  <span className="page-loading-subtitle" />
                  <div className="page-loading-cards">
                    <span />
                    <span />
                    <span />
                  </div>
                  <span className="sr-only">Loading page…</span>
                </div>
              }
            >
              <ActivePage language={language} {...pageProps[visiblePage]} />
            </Suspense>
          </main>
          <footer className="footer">
            AgriPredict · Smart Agriculture Prediction Platform
          </footer>
        </div>
      </div>
      {isAuthenticated && (
        <AgriAIAssistant
          language={language}
          location={liveLocation}
          activePage={activePage}
          selection={sharedSelection}
          onNavigate={navigateToPage}
        />
      )}
    </div>
  );
}

export default App;
