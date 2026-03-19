import React, { createContext, useContext, useState, useEffect } from "react";
import * as Keychain from "react-native-keychain";

// ─── Context ──────────────────────────────────────────────────────────────────
const Settings = createContext();

// ─── Custom Hook ──────────────────────────────────────────────────────────────
export const useSettings = () => useContext(Settings);

// ─── Keychain Service Keys ────────────────────────────────────────────────────
const KEYS = {
  THEME: "app_theme",
  USER:  "app_user",
};

// ─── Keychain Helpers ─────────────────────────────────────────────────────────
const saveToKeychain = async (key, value) => {
  try {
    await Keychain.setGenericPassword(key, JSON.stringify(value), {
      service: key, // isolates each key into its own keychain slot
    });
  } catch (e) {
    console.error(`Keychain save failed [${key}]:`, e);
  }
};

const loadFromKeychain = async (key) => {
  try {
    const result = await Keychain.getGenericPassword({ service: key });
    if (result) return JSON.parse(result.password);
    return null;
  } catch (e) {
    console.error(`Keychain load failed [${key}]:`, e);
    return null;
  }
};

const deleteFromKeychain = async (key) => {
  try {
    await Keychain.resetGenericPassword({ service: key });
  } catch (e) {
    console.error(`Keychain delete failed [${key}]:`, e);
  }
};

// ─── Provider ─────────────────────────────────────────────────────────────────
export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState({
    isDarkMode: false,
    notificationsEnabled: true,
    user: null,
  });

  // loading = true until keychain values are restored
  // prevents wrong theme flashing on startup
  const [loading, setLoading] = useState(true);

  // ── Load theme + user from Keychain on app start ────────────────────────────
  useEffect(() => {
    const loadAll = async () => {
      const [theme, user] = await Promise.all([
        loadFromKeychain(KEYS.THEME),
        loadFromKeychain(KEYS.USER),
      ]);

      setSettings((prev) => ({
        ...prev,
        isDarkMode: theme?.isDarkMode ?? false,
        user: user ?? null,
      }));

      setLoading(false);
    };

    loadAll();
  }, []);

  // ── Toggle Dark Mode + persist to Keychain ──────────────────────────────────
  const toggleDarkMode = async () => {
    const newValue = !settings.isDarkMode;
    setSettings((prev) => ({ ...prev, isDarkMode: newValue }));
    await saveToKeychain(KEYS.THEME, { isDarkMode: newValue });
  };

  // ── Toggle Notifications (not sensitive, in-memory only) ────────────────────
  const toggleNotifications = () => {
    setSettings((prev) => ({
      ...prev,
      notificationsEnabled: !prev.notificationsEnabled,
    }));
  };

  // ── Login — save user to Keychain ───────────────────────────────────────────
  const login = async (userData) => {
    setSettings((prev) => ({ ...prev, user: userData }));
    await saveToKeychain(KEYS.USER, userData);
  };

  // ── Logout — remove user from Keychain ─────────────────────────────────────
  const logout = async () => {
    setSettings((prev) => ({ ...prev, user: null }));
    await deleteFromKeychain(KEYS.USER);
  };

  return (
    <Settings.Provider
      value={{
        settings,
        setSettings,
        loading,
        toggleDarkMode,
        toggleNotifications,
        login,
        logout,
      }}
    >
      {children}
    </Settings.Provider>
  );
};