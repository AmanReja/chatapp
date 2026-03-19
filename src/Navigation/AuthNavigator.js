import { createNativeStackNavigator } from "@react-navigation/native-stack";
import GetStartedScreen from "../Screens/GetStartedScreen";
import { NavigationContainer } from '@react-navigation/native';

const Stack = createNativeStackNavigator();

export default function AuthNavigator() {
  return (
   
<Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="GetStarted" component={GetStartedScreen} />
    </Stack.Navigator>
   
    
  );
}