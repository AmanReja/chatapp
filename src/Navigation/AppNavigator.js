import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import CreateInvoice from "../Screens/CreateInvoice";
import { View, Text, TouchableOpacity, StyleSheet ,TextInput} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";



import GetStartedScreen from "../Screens/GetStartedScreen";
import MainTabs from "./MainTabs";
import AddCustomer from "../Screens/AddCustomer";
import SelectCustomer from "../Screens/SelectCustomer";
import tw from "twrnc"

const Stack = createNativeStackNavigator();

const AppNavigator = () => {
  return (
  
     
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="GetStarted" component={GetStartedScreen} />
          <Stack.Screen name="Main" component={MainTabs} />
          <Stack.Screen name="AddCustomer" component={AddCustomer} 
            options={{
    headerShown: true,
    header: ({ navigation }) => (
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color="#000" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Create Customer</Text>

        <TouchableOpacity>
          <Text style={styles.saveBtn}>Save</Text>
        </TouchableOpacity>
      </View>
    ),
  }} />
          <Stack.Screen name="SelectCustomer" component={SelectCustomer} 
 options={{
  headerShown: true,
  header: ({ navigation }) => (
    <View style={styles.header}>
      
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back" size={22} color="#000" />
      </TouchableOpacity>

      <View style={styles.searchBox}>
        <Ionicons name="search" size={18} color="#888" />
        <TextInput
          placeholder="Search customer"
          style={styles.searchInput}
          placeholderTextColor="#888"
        />
      </View>

      <TouchableOpacity>
        <Text style={styles.saveBtn}>Save</Text>
      </TouchableOpacity>

    </View>
  ),
}}

          />
<Stack.Screen
  name="CreateInvoice"
  component={CreateInvoice}
  options={{
    headerShown: true,
    header: ({ navigation }) => (
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color="#000" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Create Invoice</Text>

        <TouchableOpacity>
          <Text style={styles.saveBtn}>Save</Text>
        </TouchableOpacity>
      </View>
    ),
  }}
/>
        </Stack.Navigator>
     

  );
};

export default AppNavigator;


const styles = StyleSheet.create({
  header: {
    height: 90,
    backgroundColor: "#fff",
    paddingTop: 40,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    elevation: 4,
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#000",
  },

  saveBtn: {
    color: "#2B5FC7",
    fontWeight: "600",
    fontSize: 16,
  }, 
    searchBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    borderRadius: 10,
    marginHorizontal: 10,
    paddingHorizontal: 10,
    height: 38,
  },

  searchInput: {
    flex: 1,
    marginLeft: 6,
    fontSize: 14,
    paddingVertical: 0,
  },

  

});