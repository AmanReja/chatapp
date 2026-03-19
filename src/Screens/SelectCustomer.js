import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "react-native-vector-icons/Ionicons";

const SelectCustomer = ({ navigation }) => {
  const [search, setSearch] = useState("");

  const customers = [
    { id: "1", name: "Rahul Sharma", phone: "9876543210" },
    { id: "2", name: "Amit Gupta", phone: "9123456780" },
    { id: "3", name: "Priya Verma", phone: "9988776655" },
  ];

  const filteredCustomers = customers.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  const renderCustomer = ({ item }) => (
    <TouchableOpacity style={styles.customerCard}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{item.name[0]}</Text>
      </View>

      <View style={{ flex: 1 }}>
        <Text style={styles.customerName}>{item.name}</Text>
        <Text style={styles.customerPhone}>{item.phone}</Text>
      </View>

      <Ionicons name="chevron-forward" size={18} color="#999" />
    </TouchableOpacity>
  );

  return (
   <SafeAreaView style={styles.container} edges={["none"]}>

      {/* Search */}
    
      {/* Customer List */}
      <FlatList
        data={filteredCustomers}
        keyExtractor={(item) => item.id}
        renderItem={renderCustomer}
        showsVerticalScrollIndicator={false}
      />

      {/* Add Customer */}
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => navigation.navigate("AddCustomer")}
      >
        <Ionicons name="add" size={20} color="#fff" />
        <Text style={styles.addButtonText}>Add Customer</Text>
      </TouchableOpacity>

    </SafeAreaView>
  );
};

export default SelectCustomer;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F4F6",
    padding: 16,
  },


  customerCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 10,
    marginBottom: 10,
  },

  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#4F46E5",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },

  avatarText: {
    color: "#fff",
    fontWeight: "600",
  },

  customerName: {
    fontSize: 15,
    fontWeight: "600",
  },

  customerPhone: {
    fontSize: 13,
    color: "#777",
  },

  addButton: {
    flexDirection: "row",
    backgroundColor: "#4F46E5",
    padding: 16,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
  },

  addButtonText: {
    color: "#fff",
    marginLeft: 6,
    fontWeight: "600",
    fontSize: 15,
  },
});



