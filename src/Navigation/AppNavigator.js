import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import GetStartedScreen from "../Screens/Auth/GetStartedScreen";
import ChatBubble from "../Components/ChatBubble";
import ChatWindow from "../Components/ChatWindow";

// 👇 Add these later
// import MainTabs from "./MainTabs";
// import ChatScreen from "../Screens/Chat/ChatScreen";

const Stack = createNativeStackNavigator();

const AppNavigator = () => {
  return (
    <Stack.Navigator
      initialRouteName="GetStarted"
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
      }}
    >
      {/* Auth Flow */}
      <Stack.Screen name="GetStarted" component={GetStartedScreen} />
      <Stack.Screen name="ChatBubble" component={ChatBubble} />
      <Stack.Screen name="ChatWindow" component={ChatWindow} />
      {/* <Stack.Screen name="Signup" component={SignupScreen} /> */}

      {/* Main App (after login) */}
      {/* <Stack.Screen name="Main" component={MainTabs} /> */}

      {/* Chat Screen */}
      {/* <Stack.Screen
        name="Chat"
        component={ChatScreen}
        options={{ headerShown: true }}
      /> */}
    </Stack.Navigator>
  );
};

export default AppNavigator;