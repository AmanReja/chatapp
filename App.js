import React from "react";
import { Provider } from "react-redux";
import store from "./src/Redux/store";
import Toast, { BaseToast, ErrorToast } from "react-native-toast-message";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { CompanyProvider } from "./src/Contexts/Company";
import { NavigationContainer } from "@react-navigation/native";
import AppNavigator from "./src/Navigation/AppNavigator";
import AppProvider from "./src/hooks/AppProvider"

const toastConfig = {
  success: (props) => (
    <BaseToast
      {...props}
      style={{
        borderStyle: "none",
        backgroundColor: "#0c0b0b",
        borderRadius: 14,
        marginHorizontal: 15,
        elevation: 8,
      }}
      contentContainerStyle={{ paddingHorizontal: 15 }}
      text1Style={{
        fontSize: 15,
        fontWeight: "600",
        color: "#faf6f6",
      }}
      text2Style={{
        fontSize: 13,
        color: "#f5eeee",
      }}
    />
  ),

  error: (props) => (
    <ErrorToast
      {...props}
      style={{
        borderLeftColor: "#EA4335",
        borderRadius: 14,
        marginHorizontal: 15,
      }}
      text1Style={{
        fontSize: 15,
        fontWeight: "600",
      }}
      text2Style={{
        fontSize: 13,
      }}
    />
  ),
};

const App = () => {
  return (
    <AppProvider>
     
        <GestureHandlerRootView style={{ flex: 1 }}>
          <BottomSheetModalProvider>
            <NavigationContainer>
              <AppNavigator />
            </NavigationContainer>
            <Toast config={toastConfig} />
          </BottomSheetModalProvider>
        </GestureHandlerRootView>
     
    </AppProvider>
  );
};

export default App;





