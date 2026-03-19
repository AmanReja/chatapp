// import React from 'react';
// import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
// import Ionicons from 'react-native-vector-icons/Ionicons';

// import HomeScreen from "../Screens/HomeScreen";

// import BillsScreen from "../Screens/BillsScreen";
// import ProductsScreen from "../Screens/ProductsScreen";
// import PartiesScreen from "../Screens/PartiesScreen";
// import MoreScreen from "../Screens/MoreScreen";
// import {Text,View,StyleSheet} from "react-native"
// import tw from "twrnc";
// import Logo from "../assets/icons/logo.svg";
// import Track from "../assets/icons/track.svg"

// const Tab = createBottomTabNavigator();

// const MainTabs = () => {
//   return (
//     <Tab.Navigator
//       screenOptions={({ route }) => ({
//         tabBarIcon: ({ focused, color }) => {
//           let iconName;

//           if (route.name === "Home") {
//             iconName = focused ? "home" : "home-outline";
//           } else if (route.name === "Bills") {
//             iconName = focused ? "receipt" : "receipt-outline";
//           } else if (route.name === "Products") {
//             iconName = focused ? "cube" : "cube-outline";
//           } else if (route.name === "Parties") {
//             iconName = focused ? "people" : "people-outline";
//           } else if (route.name === "More") {
//             iconName = focused ? "grid" : "grid-outline";
//           }

//           return <Ionicons name={iconName} size={22} color={color} />;
//         },
//         tabBarActiveTintColor: "black",
//         tabBarInactiveTintColor: "gray",
//       })}
//     >

//   <Tab.Screen
//   name="Home"
//   component={HomeScreen}
//   options={{
//     headerStyle: { backgroundColor: "#fff"},
//     barStyle:"light-content",

//     headerTitle: () => (
//       <View style={tw`flex  flex-row w-[100%] h-[48px] items-center bg-trnasparent  justify-between p-2`}>
//         {/* <View style={tw`bg-violet-400 h-6 rounded-full p-4  `}>

       
//         </View> */}
//         <Track style={tw`mb-[10px]`} width={40}
//         height={40}
        
//         />

       
//         <View style={{ flexDirection: "row", alignItems: "center" }}>
       
//          <Text style={styles.logo}>
//           Ledger Book
//         </Text>
//       </View>
//       </View>
//     ),
//   }}
// />


//       <Tab.Screen
//         name="Bills"
//         component={BillsScreen}
//         options={{
//           title: "All Bills",
//           headerStyle: { backgroundColor: "#fff" },
//           headerTintColor: "#060505",
//         }}
//       />

//       <Tab.Screen
//         name="Products"
//         component={ProductsScreen}
//         options={{
//           title: "My Products",
//           headerStyle: { backgroundColor: "#fff" },
//           headerTintColor: "#050505",
//         }}
//       />

//       <Tab.Screen
//         name="Parties"
//         component={PartiesScreen}
//         options={{
//           title: "All Parties",
//            headerStyle: { backgroundColor: "#fff" },
//           headerTintColor: "#050505",
//         }}
//       />

//       <Tab.Screen
//         name="More"
//         component={MoreScreen}
//         options={{
//           headerStyle: { backgroundColor: "#fff" },
//           headerTintColor: "#050505",
//         }}
//       />

//     </Tab.Navigator>
//   );
// };

// export default MainTabs;

// const styles = StyleSheet.create({
//   logo:{
//      color: "#0c0808",
//     // fontWeight: "600",
//     fontSize: 26,
//     fontFamily:"Roboto-MediumItalic"
//   }

// })