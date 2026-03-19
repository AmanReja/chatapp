import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
  StatusBar,
  Pressable
} from "react-native";
import { useNavigation } from "@react-navigation/native";

import Svg, { Defs, LinearGradient, Stop, Rect } from "react-native-svg";

import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import tw from "twrnc";

import LoginSheet from "../Components/LoginSheet";
import OtpSheet from "../Components/OtpSheet";

const { width, height } = Dimensions.get("window");

const GetStartedScreen = ( {navigation}) => {

  // const navigation = useNavigation()
  const [isloginpopopen, setIsloginpopopen] = useState(false);
  const [isotppopopen, setIsotppopopen] = useState(false);
  const [mobnum, setMobnum] = useState("");

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
        <StatusBar barStyle="dark-content" backgroundColor="#d7dde9" />

        <View style={{ flex: 1 }}>

          {/* Background Gradient */}
          <Svg
            height="100%"
            width="100%"
            style={{ position: "absolute" }}
          >
            <Defs>
              <LinearGradient id="bgGradient" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0%" stopColor="#d7dde9" stopOpacity="1" />
                <Stop offset="100%" stopColor="#c0d1f3" stopOpacity="1" />
              </LinearGradient>
            </Defs>

            <Rect
              width="100%"
              height="100%"
              fill="url(#bgGradient)"
            />
          </Svg>

          <View style={styles.container}>
            <View style={styles.card}>
              
              <Text style={styles.logo}>Ledger Book</Text>

              <Text style={styles.title}>
                Seamlessly manage{"\n"}your Invoices
              </Text>

              <Text style={styles.subtitle}>
                Discover the revolutionary semi automated
                Invoice management experience.
              </Text>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => {navigation.replace("Main")
                }}
                style={{ width: "70%" }}
              >
                <Svg height="50" width="100%">
                  <Defs>
                    <LinearGradient id="btnGrad" x1="0" y1="0" x2="1" y2="0">
                      <Stop offset="0" stopColor="#5278C7" stopOpacity="1" />
                      <Stop offset="1" stopColor="#233F78" stopOpacity="1" />
                    </LinearGradient>
                  </Defs>

                  <Rect
                    x="0"
                    y="0"
                    width="100%"
                    height="50"
                    rx="10"
                    ry="10"
                    fill="url(#btnGrad)"
                  />
                </Svg>

                <Text
                  style={{
                    position: "absolute",
                    alignSelf: "center",
                    top: 13,
                    color: "#fff",
                    fontSize: 22,
                    fontWeight: "600",
                  }}
                >
                  Get Started →
                </Text>
              </TouchableOpacity>

              <Image
                source={require("../assets/images/startlogo.png")}
                style={styles.image}
                resizeMode="contain"
              />

              <View style={tw`w-full py-4 items-center`}>
                <View style={tw`flex-row items-center justify-center mb-3`}>
                  <Image
                    source={require("../assets/images/1.png")}
                    style={tw`w-[70px] h-[70px] rounded-full border-4 border-white`}
                  />
                  <Image
                    source={require("../assets/images/2.png")}
                    style={tw`w-[70px] h-[70px] rounded-full border-4 border-white -ml-4`}
                  />
                  <Image
                    source={require("../assets/images/3.png")}
                    style={tw`w-[70px] h-[70px] rounded-full border-4 border-white -ml-4`}
                  />
                  <Image
                    source={require("../assets/images/4.png")}
                    style={tw`w-[70px] h-[70px] rounded-full border-4 border-white -ml-4`}
                  />
                </View>

                <Text style={tw`text-[20px] font-semibold text-gray-700`}>
                  20 Lakh+ Businesses <Text style={tw`text-red-500`}>❤️</Text> us.
                </Text>
              </View>

            </View>

            <LoginSheet
              isloginpopopen={isloginpopopen}
              setIsloginpopopen={setIsloginpopopen}
              setIsotppopopen={setIsotppopopen}
              mobnum={mobnum}
              setMobnum={setMobnum}
              navigation={navigation}
            />

            <OtpSheet
              isotppopopen={isotppopopen}
              setIsotppopopen={setIsotppopopen}
              mobnum={mobnum}
              setMobnum={setMobnum}
              navigation={navigation}
            />
          </View>

        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

export default GetStartedScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  card: {
    width: width * 0.9,
    minHeight: height * 0.85,
    backgroundColor: "transparent",
    borderRadius: 30,
    paddingVertical: 30,
    paddingHorizontal: 25,
    alignItems: "center",
    justifyContent: "space-between",
  },

  logo: {
    color: "#233F78",
    fontSize: 26,
    fontFamily: "Poppins-SemiBold",
    fontWeight: "600",
  },

  title: {
    fontSize: 30,
    fontWeight: "bold",
    textAlign: "center",
    marginTop: 10,
    color: "#232323",
  },

  subtitle: {
    fontSize: 14,
    textAlign: "center",
    color: "#3f3d41",
    marginTop: 10,
    paddingHorizontal: 10,
  },

  button: {
    paddingVertical: 12,
    paddingHorizontal: 35,
    borderRadius: 10,
    marginTop: 15,
    overflow: "hidden",
    alignItems: "center",
  },

  buttonText: {
    color: "#fff",
    fontWeight: "400",
    fontSize: 25,
    textAlign: "center",
    lineHeight: 30,
  },

  image: {
    width: width * 0.9,
    height: height * 0.32,
  },
});