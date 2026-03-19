import React, { createContext, useContext, useState } from "react";

// Create Context
const Settings = createContext();

// Custom Hook
export const useSettings = () => useContext(Settings);

// Provider
export const SettingsProvider = ({ children }) => {
 const [settings, setSettings] = useState({
    isDarkMode: false,
    notificationsEnabled: true,
    user: null,
  });



  // Toggle Dark Mode
  const toggleDarkMode = () => {
    setSettings((prev) => ({ ...prev, isDarkMode: !prev.isDarkMode }));
  };

  // Toggle Notifications
  const toggleNotifications = () => {
    setSettings((prev) => ({ ...prev, notificationsEnabled: !prev.notificationsEnabled }));
  };

  // Login user
  const login = (userData) => {
    setSettings((prev) => ({ ...prev, user: userData }));
  };

  // Logout
  const logout = () => {
    setSettings((prev) => ({ ...prev, user: null }));
  };

  return (
    <Settings.Provider
      value={{
        ...settings,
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