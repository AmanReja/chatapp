import React, { useRef, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Animated,
  Image,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import ChatBubble from "../Components/ChatBubble";

// ─── Palette ──────────────────────────────────────────────────────────────────
const C = {
  bg:           "#0B141A",
  surface:      "#111B21",
  header:       "#1F2C34",
  inputBg:      "#2A3942",
  inputText:    "#E9EDEF",
  green:        "#25D366",
  greenDim:     "#8696A0",
  border:       "#2A3942",
  text:         "#E9EDEF",
  textDim:      "#8696A0",
  iconBtn:      "#8696A0",
  sendBtn:      "#25D366",
  datePill:     "rgba(17,27,33,0.85)",
  datePillText: "#8696A0",
  online:       "#25D366",
};

// ─── Static Messages Data ─────────────────────────────────────────────────────
const STATIC_MESSAGES = [
  {
    id: "1",
    type: "text",
    text: "Hey! Are you free this evening? 👋",
    time: "9:30 AM",
    status: "seen",
    isSent: false,
    isFirst: true,
    isLast: true,
    senderName: "Alex",
  },
  {
    id: "2",
    type: "text",
    text: "Yeah, totally free after 6! What's up?",
    time: "9:31 AM",
    status: "seen",
    isSent: true,
    isFirst: true,
    isLast: true,
  },
  {
    id: "3",
    type: "text",
    text: "We're planning a small get-together at Priya's place. You should come! 🎉",
    time: "9:32 AM",
    status: "seen",
    isSent: false,
    isFirst: true,
    isLast: false,
    senderName: "Alex",
  },
  {
    id: "4",
    type: "text",
    text: "It'll be fun, she's got a rooftop 🔥",
    time: "9:32 AM",
    status: "seen",
    isSent: false,
    isFirst: false,
    isLast: true,
  },
  {
    id: "5",
    type: "text",
    text: "Sounds amazing! Count me in 🙌",
    time: "9:33 AM",
    status: "seen",
    isSent: true,
    isFirst: true,
    isLast: false,
    reactions: [{ emoji: "❤️", count: 1 }],
  },
  {
    id: "6",
    type: "text",
    text: "I'll bring some snacks",
    time: "9:33 AM",
    status: "seen",
    isSent: true,
    isFirst: false,
    isLast: true,
  },
  {
    id: "7",
    type: "image",
    imageUri: "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=400",
    text: "Check out the view from last time 😍",
    time: "9:35 AM",
    status: "seen",
    isSent: false,
    isFirst: true,
    isLast: true,
    senderName: "Alex",
  },
  {
    id: "8",
    type: "text",
    text: "Whoa that's stunning 😮",
    time: "9:36 AM",
    status: "seen",
    isSent: true,
    isFirst: true,
    isLast: true,
    quote: {
      senderName: "Alex",
      text: "Check out the view from last time 😍",
      type: "image",
    },
  },
  {
    id: "9",
    type: "audio",
    audioDuration: "0:12",
    time: "9:38 AM",
    status: "seen",
    isSent: false,
    isFirst: true,
    isLast: true,
    senderName: "Alex",
  },
  {
    id: "10",
    type: "text",
    text: "Haha yeah I'll listen later, what time does it start?",
    time: "9:39 AM",
    status: "seen",
    isSent: true,
    isFirst: true,
    isLast: true,
  },
  {
    id: "11",
    type: "file",
    file: { name: "Rooftop_Directions.pdf", size: "1.2 MB", ext: "PDF" },
    time: "9:40 AM",
    status: "seen",
    isSent: false,
    isFirst: true,
    isLast: true,
    senderName: "Alex",
  },
  {
    id: "12",
    type: "text",
    text: "Starts at 7:30 PM. See you there! 🌆",
    time: "9:41 AM",
    status: "delivered",
    isSent: false,
    isFirst: true,
    isLast: true,
    senderName: "Alex",
    reactions: [{ emoji: "👍", count: 1 }, { emoji: "🔥", count: 2 }],
  },
  {
    id: "13",
    type: "text",
    text: "On my way! 🚗",
    time: "9:42 AM",
    status: "sending",
    isSent: true,
    isFirst: true,
    isLast: true,
  },
];

// ─── Date Separator ───────────────────────────────────────────────────────────
const DateSeparator = ({ label }) => (
  <View style={sep.wrap}>
    <View style={sep.pill}>
      <Text style={sep.text}>{label}</Text>
    </View>
  </View>
);

// ─── Typing Indicator ─────────────────────────────────────────────────────────
const TypingIndicator = () => {
  const dot1 = useRef(new Animated.Value(0)).current;
  const dot2 = useRef(new Animated.Value(0)).current;
  const dot3 = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    const animate = (dot, delay) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(dot, { toValue: 1, duration: 300, useNativeDriver: true }),
          Animated.timing(dot, { toValue: 0, duration: 300, useNativeDriver: true }),
          Animated.delay(600),
        ])
      );
    animate(dot1, 0).start();
    animate(dot2, 200).start();
    animate(dot3, 400).start();
  }, []);

  const dotStyle = (anim) => ({
    opacity: anim,
    transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [0, -4] }) }],
  });

  return (
    <View style={typing.row}>
      <View style={typing.bubble}>
        <Animated.View style={[typing.dot, dotStyle(dot1)]} />
        <Animated.View style={[typing.dot, dotStyle(dot2)]} />
        <Animated.View style={[typing.dot, dotStyle(dot3)]} />
      </View>
    </View>
  );
};

// ─── Send Button ──────────────────────────────────────────────────────────────
const SendButton = ({ onPress, hasText }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: hasText ? 1 : 0.85,
        useNativeDriver: true,
        tension: 80,
        friction: 8,
      }),
      Animated.timing(rotateAnim, {
        toValue: hasText ? 1 : 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
  }, [hasText]);

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "45deg"],
  });

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
      <Animated.View
        style={[
          input.sendBtn,
          { transform: [{ scale: scaleAnim }, { rotate }] },
          { backgroundColor: hasText ? C.sendBtn : C.inputBg },
        ]}
      >
        <Text style={[input.sendIcon, { color: hasText ? "#000" : C.greenDim }]}>
          {hasText ? "➤" : "🎤"}
        </Text>
      </Animated.View>
    </TouchableOpacity>
  );
};

// ─── Chat Window ──────────────────────────────────────────────────────────────
const ChatWindow = ({ navigation, route }) => {
  const flatListRef = useRef(null);
  const [messages, setMessages] = useState(STATIC_MESSAGES);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(true); // show typing indicator

  // Contact info (would come from route.params in real app)
  const contact = {
    name: "Alex",
    avatar: null,
    status: "online",
    lastSeen: "today at 9:41 AM",
  };

  // ── Send message ────────────────────────────────────────────────────────────
  const handleSend = useCallback(() => {
    if (!inputText.trim()) return;
    const newMsg = {
      id: Date.now().toString(),
      type: "text",
      text: inputText.trim(),
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      status: "sending",
      isSent: true,
      isFirst: true,
      isLast: true,
    };
    setMessages((prev) => [...prev, newMsg]);
    setInputText("");
    setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
  }, [inputText]);

  // ── Bubble callbacks ────────────────────────────────────────────────────────
  const handleReply = useCallback((msg) => {
    console.log("Reply to:", msg.id);
  }, []);

  const handleReact = useCallback((msg, emoji) => {
    setMessages((prev) =>
      prev.map((m) => {
        if (m.id !== msg.id) return m;
        const existing = m.reactions || [];
        const idx = existing.findIndex((r) => r.emoji === emoji);
        if (idx > -1) {
          const updated = [...existing];
          updated[idx] = { ...updated[idx], count: updated[idx].count + 1 };
          return { ...m, reactions: updated };
        }
        return { ...m, reactions: [...existing, { emoji, count: 1 }] };
      })
    );
  }, []);

  const handleCopy = useCallback((msg) => {
    console.log("Copy:", msg.text);
  }, []);

  const handleDelete = useCallback((msg) => {
    setMessages((prev) => prev.filter((m) => m.id !== msg.id));
  }, []);

  // ── Render ──────────────────────────────────────────────────────────────────
  const renderItem = useCallback(
    ({ item }) => (
      <ChatBubble
        message={item}
        onReply={handleReply}
        onReact={handleReact}
        onCopy={handleCopy}
        onDelete={handleDelete}
      />
    ),
    [handleReply, handleReact, handleCopy, handleDelete]
  );

  const ListHeader = () => (
    <>
      <DateSeparator label="Today" />
    </>
  );

  const ListFooter = () => (
    <View style={{ paddingBottom: 8 }}>
      {isTyping && <TypingIndicator />}
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <StatusBar barStyle="light-content" backgroundColor={C.header} />

      {/* ── Header ── */}
      <View style={styles.header}>
        {/* Back */}
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation?.goBack()}
        >
          <Text style={styles.backIcon}>‹</Text>
        </TouchableOpacity>

        {/* Avatar + info */}
        <TouchableOpacity style={styles.headerInfo} activeOpacity={0.7}>
          <View style={styles.headerAvatar}>
            {contact.avatar ? (
              <Image source={{ uri: contact.avatar }} style={styles.headerAvatarImg} />
            ) : (
              <View style={styles.headerAvatarFallback}>
                <Text style={styles.headerAvatarInitial}>
                  {contact.name[0].toUpperCase()}
                </Text>
              </View>
            )}
            <View style={styles.onlineDot} />
          </View>
          <View>
            <Text style={styles.headerName}>{contact.name}</Text>
            <Text style={styles.headerStatus}>
              {isTyping ? "typing..." : contact.status}
            </Text>
          </View>
        </TouchableOpacity>

        {/* Actions */}
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.iconBtn}>
            <Text style={styles.iconBtnText}>📹</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn}>
            <Text style={styles.iconBtnText}>📞</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn}>
            <Text style={styles.iconBtnText}>⋮</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ── Messages ── */}
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={0}
      >
        {/* Wallpaper texture overlay */}
        <View style={styles.wallpaper} pointerEvents="none">
          {Array.from({ length: 8 }).map((_, i) => (
            <View key={i} style={[styles.wallpaperDot, { top: `${i * 13}%`, opacity: 0.03 }]} />
          ))}
        </View>

        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={ListHeader}
          ListFooterComponent={ListFooter}
          contentContainerStyle={styles.messageList}
          onContentSizeChange={() =>
            flatListRef.current?.scrollToEnd({ animated: false })
          }
          showsVerticalScrollIndicator={false}
        />

        {/* ── Input Bar ── */}
        <View style={input.bar}>
          {/* Emoji */}
          <TouchableOpacity style={input.sideBtn}>
            <Text style={input.sideBtnIcon}>😊</Text>
          </TouchableOpacity>

          {/* Text input */}
          <View style={input.inputWrap}>
            <TextInput
              value={inputText}
              onChangeText={setInputText}
              placeholder="Message"
              placeholderTextColor={C.greenDim}
              style={input.textInput}
              multiline
              maxLength={2000}
              onSubmitEditing={handleSend}
              returnKeyType="send"
            />
            {/* Attach */}
            <TouchableOpacity style={input.attachBtn}>
              <Text style={input.attachIcon}>📎</Text>
            </TouchableOpacity>
          </View>

          {/* Send / mic */}
          <SendButton onPress={handleSend} hasText={inputText.trim().length > 0} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default ChatWindow;

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: C.header,
  },
  flex: { flex: 1, backgroundColor: C.bg },

  // Wallpaper
  wallpaper: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
  },
  wallpaperDot: {
    position: "absolute",
    width: "100%",
    height: 1,
    backgroundColor: C.green,
  },

  // Messages
  messageList: {
    paddingTop: 8,
    paddingBottom: 4,
  },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.header,
    paddingHorizontal: 8,
    paddingVertical: 10,
    borderBottomWidth: 0,
    gap: 4,
  },
  backBtn: {
    padding: 6,
    marginRight: 2,
  },
  backIcon: {
    fontSize: 32,
    color: C.text,
    lineHeight: 32,
    marginTop: -4,
  },
  headerInfo: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  headerAvatar: {
    position: "relative",
  },
  headerAvatarImg: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  headerAvatarFallback: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#2A3942",
    alignItems: "center",
    justifyContent: "center",
  },
  headerAvatarInitial: {
    fontSize: 17,
    fontWeight: "700",
    color: C.green,
  },
  onlineDot: {
    position: "absolute",
    bottom: 1,
    right: 1,
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: C.online,
    borderWidth: 2,
    borderColor: C.header,
  },
  headerName: {
    fontSize: 16,
    fontWeight: "700",
    color: C.text,
    letterSpacing: 0.1,
  },
  headerStatus: {
    fontSize: 12,
    color: C.green,
    marginTop: 1,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  iconBtn: {
    padding: 8,
  },
  iconBtnText: {
    fontSize: 18,
  },
});

// ─── Input Bar Styles ─────────────────────────────────────────────────────────
const input = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 8,
    paddingVertical: 8,
    backgroundColor: C.surface,
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: "rgba(42,57,66,0.5)",
  },
  sideBtn: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  sideBtnIcon: { fontSize: 22 },
  inputWrap: {
    flex: 1,
    flexDirection: "row",
    alignItems: "flex-end",
    backgroundColor: C.inputBg,
    borderRadius: 24,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === "ios" ? 10 : 4,
    minHeight: 44,
    maxHeight: 120,
  },
  textInput: {
    flex: 1,
    fontSize: 15,
    color: C.inputText,
    maxHeight: 100,
    paddingTop: 0,
    paddingBottom: 0,
  },
  attachBtn: {
    padding: 4,
    marginBottom: 2,
  },
  attachIcon: { fontSize: 18 },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  sendIcon: {
    fontSize: 18,
    fontWeight: "700",
  },
});

// ─── Date Separator Styles ────────────────────────────────────────────────────
const sep = StyleSheet.create({
  wrap: {
    alignItems: "center",
    marginVertical: 12,
  },
  pill: {
    backgroundColor: C.datePill,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: "rgba(42,57,66,0.6)",
  },
  text: {
    fontSize: 12,
    color: C.datePillText,
    fontWeight: "500",
  },
});

// ─── Typing Indicator Styles ──────────────────────────────────────────────────
const typing = StyleSheet.create({
  row: {
    flexDirection: "row",
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignItems: "flex-end",
  },
  bubble: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1F2C34",
    borderRadius: 18,
    borderBottomLeftRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 5,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: "#8696A0",
  },
});