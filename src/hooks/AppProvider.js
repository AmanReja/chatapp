import React from "react";
import { Provider } from "react-redux";

import store from "../Redux/store";
import { SettingsProvider } from "../Contexts/Settings";

const AppProvider = ({ children }) => {
    return (
        <Provider store={store}>
            <SettingsProvider>
            
                    {children}
                

            </SettingsProvider>
        </Provider>
    );
};

export default AppProvider;