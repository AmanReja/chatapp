import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
 
  Image
} from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import HomeBannerSwiper from "../Components/HomeBannerSwiper";
import Play from "../assets/icons/play.svg";
import Arrow from "../assets/icons/arrow-2.svg";
import tw from 'twrnc';
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";



const HomeScreen = ({navigation}) => {
  return (
    <SafeAreaView style={styles.safe} edges={["none"]}>
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 50 }}
      >
        <View style={styles.container}>

          {/* MULTIPLE BUSINESS BANNER */}
        <HomeBannerSwiper/>

        

          {/* SALES / PURCHASE CARD */}
          <View style={styles.summaryCard}>
            <View style={styles.summaryHeader}>
              <Text style={styles.yearText}>This Year</Text>
              <Text style={styles.viewBills}>View Bills</Text>
            </View>

            <View style={styles.summaryRow}>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Sales</Text>
                <Text style={styles.summaryAmount}>₹0.00</Text>
              </View>

              <View style={styles.divider} />

              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Purchases</Text>
                <Text style={styles.summaryAmount}>₹0.00</Text>
              </View>
            </View>
          </View>

          {/* CREATE SECTION */}
          <View style={tw`w-full  p-2 flex flex-row  items-center gap-[5px] text-center h-[60px]`}>
 <Text style={styles.sectionTitle}>Create</Text>
 <Play
              
               style={tw`w-[18px] h-[18px] mb-[12px]`}
               
             />
          </View>
         

          <View style={styles.gridCard}>
            <GridItem navigation={navigation} link="CreateInvoice" icon="document-text-outline" label="Invoice" />
            <GridItem navigation={navigation} link="CreateInvoice" icon="cart-outline" label="Purchase" />
            <GridItem navigation={navigation} link="CreateInvoice" icon="clipboard-outline" label="Quotation" />
            <GridItem navigation={navigation} link="CreateInvoice" icon="car-outline" label="Delivery\nChallan" />
            <GridItem navigation={navigation} link="CreateInvoice" icon="arrow-undo-outline" label="Credit Note" />
            <GridItem navigation={navigation} link="CreateInvoice" icon="cube-outline" label="Purchase Order" />
            <GridItem navigation={navigation} link="CreateInvoice"icon="wallet-outline" label="Expenses" />
            <GridItem navigation={navigation} link="CreateInvoice" icon="calculator-outline" label="Pro Forma\nInvoice" />
          </View>

          {/* QUICK ACCESS */}
                <View style={tw`w-full  p-2 flex flex-row  items-center gap-[5px] text-center h-[60px]`}>
 <Text style={styles.sectionTitle}>Quick Access</Text>
 <Play
              
               style={tw`w-[18px] h-[18px] mb-[12px]`}
            
             />
          </View>

          <View style={styles.gridCard}>
            <GridItem navigation={navigation} link="CreateInvoice"  icon="document-outline" label="E-way Bill" />
            <GridItem navigation={navigation}  link="CreateInvoice" icon="receipt-outline" label="E-Invoice" />
            <GridItem navigation={navigation} link="CreateInvoice" icon="time-outline" label="Payments\nTimeline" />
            <GridItem navigation={navigation} link="CreateInvoice"  icon="stats-chart-outline" label="Reports" />
            <GridItem navigation={navigation} link="CreateInvoice" icon="trending-up-outline" label="Insights" />
            <GridItem  navigation={navigation} link="CreateInvoice" icon="gift-outline" label="Refer & Get\n₹1000" />
            <GridItem  navigation={navigation} link="CreateInvoice" icon="heart-outline" label="Invoice\nTemplates" />
            <GridItem navigation={navigation}link="CreateInvoice"  icon="settings-outline" label="Document\nSettings" />
          </View>

        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const GridItem = ({ icon, label,link,navigation }) => {
  
  return(
 <TouchableOpacity onPress={()=>{
    navigation.navigate(link)
  }}  style={styles.gridItem}>
    <Icon name={icon} size={26} color="#2B5FC7" />
    <Text style={styles.gridText}>{label}</Text>
  </TouchableOpacity>
  )
 
};

export default HomeScreen;

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#F2F3F7",
  },

  container: {
    paddingHorizontal: 16,
    paddingTop: 10,
    height:"auto"
  },

 
  banner: {
    flexDirection: "row",
    backgroundColor: "#CFE5FF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    alignItems: "center",
  },

  bannerTitle: {
    fontWeight: "bold",
    fontSize: 18,
    marginBottom: 6,
  },

  bannerSub: {
    fontSize: 13,
    marginBottom: 10,
    color: "#333",
  },

  addBtn: {
    backgroundColor: "#fff",
    paddingHorizontal: 18,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: "flex-start",
  },

  addBtnText: {
    fontWeight: "600",
  },

  /* SUMMARY */
  summaryCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 25,
  },

  summaryHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 15,
  },

  yearText: {
    // fontWeight: "600",
    fontFamily:"Poppins-Bold"
  },

  viewBills: {
    color: "#1359e6",
   
    fontSize:15,
    fontFamily:"Poppins-Bold"
  },

  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  summaryItem: {
    flex: 1,
  },

  summaryLabel: {
    color: "#666",
  },

  summaryAmount: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 4,
  },

  divider: {
    width: 1,
    height: 40,
    backgroundColor: "#eee",
    marginHorizontal: 10,
  },

  /* SECTION */
  sectionTitle: {
    // fontWeight: "bold",
    fontSize: 18,
    marginBottom: 12,
    fontFamily:"Poppins-Bold"
  },

  /* GRID */
  gridCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 12,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 25,
  },

  gridItem: {
    width: "23%",
    alignItems: "center",
    marginBottom: 20,
  },

  gridText: {
    fontSize: 11,
    textAlign: "center",
    marginTop: 6,
  },
});