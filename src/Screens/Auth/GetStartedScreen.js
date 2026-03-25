import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Dimensions,
  Animated,
  Image
} from "react-native";
import LoginSheet from "../../Components/LoginSheet";
import SignupSheet from "../../Components/SignupSheet";
import { SafeAreaView } from "react-native-safe-area-context";
import ChatHero from "../../assets/images/chat.svg"

const { width, height } = Dimensions.get("window");

// ─── Palette ──────────────────────────────────────────────────────────────────
const C = {
  bg: "#0B141A",
  surface: "#111B21",
  green: "#25D366",
  greenDim: "#1a9e4a",
  greenGlow: "rgba(37,211,102,0.15)",
  greenGlowStrong: "rgba(37,211,102,0.28)",
  bubble1: "#005C4B",   // dark teal sent bubble
  bubble2: "#1F2C34",   // dark received bubble
  bubble3: "#0D2B22",
  text: "#E9EDEF",
  textDim: "#8696A0",
  white: "#FFFFFF",
};

// ─── Floating Particle ────────────────────────────────────────────────────────
const Particle = ({ delay, x, size, duration }) => {
  const anim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(anim, { toValue: 1, duration, useNativeDriver: true }),
          Animated.sequence([
            Animated.timing(opacityAnim, { toValue: 0.6, duration: duration * 0.2, useNativeDriver: true }),
            Animated.timing(opacityAnim, { toValue: 0, duration: duration * 0.8, useNativeDriver: true }),
          ]),
        ]),
        Animated.timing(anim, { toValue: 0, duration: 0, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);

  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [0, -180] });

  return (
    <Animated.View
      style={{
        position: "absolute",
        left: x,
        bottom: 40,
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: C.green,
        opacity: opacityAnim,
        transform: [{ translateY }],
      }}
    />
  );
};

// ─── 3D Chat Bubble Scene ─────────────────────────────────────────────────────
const ChatScene = () => {
  // Master float animation
  const floatAnim = useRef(new Animated.Value(0)).current;
  // Individual bubble animations
  const bubble1Anim = useRef(new Animated.Value(0)).current;
  const bubble2Anim = useRef(new Animated.Value(0)).current;
  const bubble3Anim = useRef(new Animated.Value(0)).current;
  const bubble4Anim = useRef(new Animated.Value(0)).current;
  // Glow pulse
  const glowAnim = useRef(new Animated.Value(0)).current;
  // Rotation for 3D tilt effect
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Gentle float
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, { toValue: 1, duration: 3000, useNativeDriver: true }),
        Animated.timing(floatAnim, { toValue: 0, duration: 3000, useNativeDriver: true }),
      ])
    ).start();

    // Subtle tilt
    Animated.loop(
      Animated.sequence([
        Animated.timing(rotateAnim, { toValue: 1, duration: 4000, useNativeDriver: true }),
        Animated.timing(rotateAnim, { toValue: 0, duration: 4000, useNativeDriver: true }),
      ])
    ).start();

    // Glow pulse
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 1, duration: 2000, useNativeDriver: true }),
        Animated.timing(glowAnim, { toValue: 0, duration: 2000, useNativeDriver: true }),
      ])
    ).start();

    // Staggered bubble pop-ins
    const stagger = (anim, delay) =>
      Animated.sequence([
        Animated.delay(delay),
        Animated.spring(anim, { toValue: 1, useNativeDriver: true, tension: 60, friction: 8 }),
      ]);

    Animated.parallel([
      stagger(bubble1Anim, 300),
      stagger(bubble2Anim, 600),
      stagger(bubble3Anim, 900),
      stagger(bubble4Anim, 1200),
    ]).start();
  }, []);

  const floatY = floatAnim.interpolate({ inputRange: [0, 1], outputRange: [0, -12] });
  const tiltX = rotateAnim.interpolate({ inputRange: [0, 1], outputRange: ["-3deg", "3deg"] });
  const glowOpacity = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.4, 0.9] });

  const bubbleScale1 = bubble1Anim.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });
  const bubbleScale2 = bubble2Anim.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });
  const bubbleScale3 = bubble3Anim.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });
  const bubbleScale4 = bubble4Anim.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });

  return (
    <View style={scene.container}>
      {/* Ambient glow circle behind scene */}
      <Animated.View style={[scene.glowRing, { opacity: glowOpacity }]} />
      <Animated.View style={[scene.glowRingInner, { opacity: glowOpacity }]} />

      {/* 3D floating group */}
      <Animated.View
        style={[
          scene.sceneGroup,
          { transform: [{ translateY: floatY }, { rotate: tiltX }] },
        ]}
      >
        {/* Central phone frame */}
        <View style={scene.phoneFrame}>
          {/* Phone screen */}
          <View style={scene.phoneScreen}>
            {/* Status bar sim */}
            <View style={scene.phoneStatusBar}>
              <View style={scene.phoneDot} />
              <Text style={scene.phoneTime}>9:41</Text>
              <View style={scene.phoneDot} />
            </View>

            {/* Chat header */}
            <View style={scene.chatHeader}>
              <View style={scene.avatarCircle}>
                <Text style={scene.avatarText}>A</Text>
              </View>
              <View>
                <Text style={scene.chatName}>Alex</Text>
                <Text style={scene.chatStatus}>online</Text>
              </View>
            </View>

            {/* Chat messages inside phone */}
            <View style={scene.messagesArea}>
              {/* Received */}
              <View style={scene.msgReceived}>
                <Text style={scene.msgText}>Hey! 👋</Text>
                <Text style={scene.msgTime}>9:30</Text>
              </View>
              {/* Sent */}
              <View style={scene.msgSent}>
                <Text style={scene.msgText}>What's up!</Text>
                <Text style={scene.msgTime}>9:31 ✓✓</Text>
              </View>
              {/* Received */}
              <View style={scene.msgReceived}>
                <Text style={scene.msgText}>Did you see it? 🔥</Text>
                <Text style={scene.msgTime}>9:32</Text>
              </View>
              {/* Typing indicator */}
              <View style={scene.typingBubble}>
                <View style={scene.typingDot} />
                <View style={[scene.typingDot, { opacity: 0.6 }]} />
                <View style={[scene.typingDot, { opacity: 0.3 }]} />
              </View>
            </View>
          </View>

          {/* Phone notch */}
          <View style={scene.phoneNotch} />

          {/* 3D depth sides */}
          <View style={scene.phoneSideRight} />
          <View style={scene.phoneSideBottom} />
        </View>

        {/* Floating chat bubbles around the phone */}

        {/* Top-left emoji bubble */}
        <Animated.View
          style={[
            scene.floatBubble,
            scene.floatBubbleTL,
            { transform: [{ scale: bubbleScale1 }] },
          ]}
        >
          <Text style={scene.floatEmoji}>💬</Text>
        </Animated.View>

        {/* Top-right notification */}
        <Animated.View
          style={[
            scene.floatBubble,
            scene.floatBubbleTR,
            { transform: [{ scale: bubbleScale2 }] },
          ]}
        >
          <Text style={scene.floatEmoji}>🔔</Text>
        </Animated.View>

        {/* Bottom-left lock */}
        <Animated.View
          style={[
            scene.floatBubble,
            scene.floatBubbleBL,
            { transform: [{ scale: bubbleScale3 }] },
          ]}
        >
          <Text style={scene.floatEmoji}>🔒</Text>
        </Animated.View>

        {/* Bottom-right media */}
        <Animated.View
          style={[
            scene.floatBubble,
            scene.floatBubbleBR,
            { transform: [{ scale: bubbleScale4 }] },
          ]}
        >
          <Text style={scene.floatEmoji}>⚡</Text>
        </Animated.View>
      </Animated.View>

      {/* Floating particles */}
      <Particle delay={0}    x={width * 0.2} size={5}  duration={3500} />
      <Particle delay={800}  x={width * 0.5} size={4}  duration={4200} />
      <Particle delay={1600} x={width * 0.75} size={6} duration={3800} />
      <Particle delay={400}  x={width * 0.35} size={3} duration={5000} />
    </View>
  );
};

// ─── Main Screen ──────────────────────────────────────────────────────────────
const GetStartedScreen = ({ navigation }) => {
  const [isloginpopopen, setIsloginpopopen] = useState(false);
  const [issignuppopopen, setIssignuppopopen] = useState(false);

  // Entrance animations
  const titleAnim = useRef(new Animated.Value(0)).current;
  const subtitleAnim = useRef(new Animated.Value(0)).current;
  const buttonAnim = useRef(new Animated.Value(0)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.stagger(180, [
      Animated.spring(titleAnim, { toValue: 1, useNativeDriver: true, tension: 50, friction: 9 }),
      Animated.spring(subtitleAnim, { toValue: 1, useNativeDriver: true, tension: 50, friction: 9 }),
      Animated.spring(buttonAnim, { toValue: 1, useNativeDriver: true, tension: 50, friction: 9 }),
    ]).start();
  }, []);

  const titleY = titleAnim.interpolate({ inputRange: [0, 1], outputRange: [30, 0] });
  const subtitleY = subtitleAnim.interpolate({ inputRange: [0, 1], outputRange: [30, 0] });
  const buttonY = buttonAnim.interpolate({ inputRange: [0, 1], outputRange: [30, 0] });

  const handlePressIn = () =>
    Animated.spring(buttonScale, { toValue: 0.96, useNativeDriver: true, speed: 30 }).start();
  const handlePressOut = () =>
    Animated.spring(buttonScale, { toValue: 1, useNativeDriver: true, speed: 30 }).start();

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />

      {/* 3D Scene */}
<View style={styles.topContainer}>
  <ChatHero width={width * 0.85} height={height * 0.35} />
</View>

      {/* Bottom Card */}
      <View style={styles.bottomContainer}>
        {/* Decorative top accent */}
        <View style={styles.accentLine} />

        <Animated.Text
          style={[styles.title, { opacity: titleAnim, transform: [{ translateY: titleY }] }]}
        >
          Chat Without{"\n"}
          <Text style={styles.titleAccent}>Limits</Text>
        </Animated.Text>

        <Animated.Text
          style={[styles.subtitle, { opacity: subtitleAnim, transform: [{ translateY: subtitleY }] }]}
        >
          End-to-end encrypted messaging.{"\n"}
          Instant, private, and always free.
        </Animated.Text>

        <Animated.View
          style={[
            styles.buttonWrap,
            { opacity: buttonAnim, transform: [{ translateY: buttonY }, { scale: buttonScale }] },
          ]}
        >
          <TouchableOpacity
            activeOpacity={1}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            onPress={() => setIsloginpopopen(true)}
            style={styles.button}
          >
            <View style={styles.buttonInner}>
              <Text style={styles.buttonText}>Start Messaging</Text>
              <Text style={styles.buttonArrow}>→</Text>
            </View>
          </TouchableOpacity>
        </Animated.View>

        <Animated.View style={{ opacity: buttonAnim }}>
          <TouchableOpacity onPress={() => setIssignuppopopen(true)}>
            <Text style={styles.secondaryBtn}>
              New here? <Text style={styles.secondaryBtnAccent}>Create account</Text>
            </Text>
          </TouchableOpacity>

          <Text style={styles.terms}>
            By continuing you agree to our{" "}
            <Text style={styles.link}>Privacy Policy</Text>
          </Text>
        </Animated.View>
      </View>

      <LoginSheet
        isloginpopopen={isloginpopopen}
        setIsloginpopopen={setIsloginpopopen}
        issignuppopopen={issignuppopopen}
        setIssignuppopopen={setIssignuppopopen}
        navigation={navigation}
      />
      <SignupSheet
        issignuppopopen={issignuppopopen}
        setIssignuppopopen={setIssignuppopopen}
        isloginpopopen={isloginpopopen}
        setIsloginpopopen={setIsloginpopopen}
        navigation={navigation}
      />
    </SafeAreaView>
  );
};

export default GetStartedScreen;

// ─── Scene Styles ─────────────────────────────────────────────────────────────
const scene = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  glowRing: {
    position: "absolute",
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: C.greenGlow,
  },
  glowRingInner: {
    position: "absolute",
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: C.greenGlowStrong,
  },
  sceneGroup: {
    alignItems: "center",
    justifyContent: "center",
    width: 200,
    height: 280,
  },

  // Phone frame
  phoneFrame: {
    width: 160,
    height: 260,
    borderRadius: 24,
    backgroundColor: "#1A2530",
    borderWidth: 2,
    borderColor: "#2A3942",
    overflow: "visible",
    shadowColor: "#000",
    shadowOffset: { width: 8, height: 12 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 20,
  },
  phoneScreen: {
    flex: 1,
    borderRadius: 22,
    backgroundColor: C.surface,
    overflow: "hidden",
  },
  phoneNotch: {
    position: "absolute",
    top: 8,
    alignSelf: "center",
    width: 50,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#0B141A",
  },
  phoneSideRight: {
    position: "absolute",
    right: -6,
    top: 10,
    bottom: 10,
    width: 6,
    borderTopRightRadius: 6,
    borderBottomRightRadius: 6,
    backgroundColor: "#0F1C24",
  },heroImage: {
  width: width * 0.85,
  height: height * 0.35,
},
  phoneSideBottom: {
    position: "absolute",
    bottom: -5,
    left: 10,
    right: 10,
    height: 5,
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
    backgroundColor: "#0D1A20",
  },

  // Phone UI
  phoneStatusBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingTop: 16,
    paddingBottom: 4,
  },
  phoneDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: C.textDim,
    opacity: 0.4,
  },
  phoneTime: {
    fontSize: 9,
    color: C.textDim,
    fontWeight: "600",
  },
  chatHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: "#1F2C34",
    gap: 8,
  },
  avatarCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: C.green,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 10, color: "#000", fontWeight: "700" },
  chatName: { fontSize: 9, color: C.text, fontWeight: "700" },
  chatStatus: { fontSize: 7, color: C.green },
  messagesArea: {
    flex: 1,
    padding: 8,
    gap: 5,
    justifyContent: "flex-end",
  },
  msgReceived: {
    alignSelf: "flex-start",
    backgroundColor: C.bubble2,
    borderRadius: 10,
    borderBottomLeftRadius: 2,
    paddingHorizontal: 8,
    paddingVertical: 4,
    maxWidth: "75%",
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 4,
  },
  msgSent: {
    alignSelf: "flex-end",
    backgroundColor: C.bubble1,
    borderRadius: 10,
    borderBottomRightRadius: 2,
    paddingHorizontal: 8,
    paddingVertical: 4,
    maxWidth: "75%",
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 4,
  },
  msgText: { fontSize: 9, color: C.text },
  msgTime: { fontSize: 7, color: C.textDim, marginTop: 1 },
  typingBubble: {
    alignSelf: "flex-start",
    backgroundColor: C.bubble2,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
    flexDirection: "row",
    gap: 3,
    alignItems: "center",
  },
  typingDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: C.textDim,
  },

  // Floating icon bubbles
  floatBubble: {
    position: "absolute",
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#1F2C34",
    borderWidth: 1,
    borderColor: "#2A3942",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  floatEmoji: { fontSize: 20 },
  floatBubbleTL: { top: -10, left: -30 },
  floatBubbleTR: { top: 10, right: -35 },
  floatBubbleBL: { bottom: 30, left: -35 },
  floatBubbleBR: { bottom: 10, right: -30 },
});

// ─── Screen Styles ────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.bg,
  },
  topContainer: {
    flex: 1.3,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  bottomContainer: {
    flex: 1,
    backgroundColor: C.surface,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 28,
    paddingTop: 28,
    paddingBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 20,
  },
  accentLine: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: C.green,
    marginBottom: 20,
  },
  title: {
    fontSize: 34,
    fontWeight: "800",
    color: C.text,
    lineHeight: 40,
    letterSpacing: -0.8,
    marginBottom: 12,
  },
  titleAccent: {
    color: C.green,
  },
  subtitle: {
    fontSize: 14.5,
    color: C.textDim,
    lineHeight: 22,
    marginBottom: 28,
  },
  buttonWrap: {
    marginBottom: 16,
  },
  button: {
    backgroundColor: C.green,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 24,
    shadowColor: C.green,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 14,
    elevation: 10,
  },
  buttonInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  buttonText: {
    color: "#000",
    fontSize: 17,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  buttonArrow: {
    color: "#000",
    fontSize: 18,
    fontWeight: "700",
  },
  secondaryBtn: {
    textAlign: "center",
    fontSize: 14,
    color: C.textDim,
    marginBottom: 14,
  },
  secondaryBtnAccent: {
    color: C.green,
    fontWeight: "700",
  },
  terms: {
    fontSize: 11.5,
    color: C.textDim,
    textAlign: "center",
    opacity: 0.7,
  },
  link: {
    color: C.green,
  },
});