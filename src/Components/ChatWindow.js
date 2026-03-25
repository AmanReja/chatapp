import React, { useRef, useState, useCallback, useEffect } from "react";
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
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";
import ChatBubble from "../Components/ChatBubble";
import { getMessages, sendMessage, loggedinUser } from "../Redux/action";
import { connectSocket, getSocket } from "../hooks/useSocket";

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

// ─── Normalize API message → UI shape ────────────────────────────────────────
const normalizeMessage = (apiMsg, currentUserId) => ({
  id:         String(apiMsg.id ?? apiMsg._id ?? Math.random()),
  type:       "text",
  text:       apiMsg.message ?? apiMsg.text ?? "",
  time:       apiMsg.createdAt
                ? new Date(apiMsg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                : new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
  status:     apiMsg.status ?? "sent",
  isSent:     Number(apiMsg.sender_id) === Number(currentUserId), // ✅ exact backend field
  isFirst:    true,
  isLast:     true,
  imageUri:   null,
  reactions:  [],
  senderName: null,
});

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

  useEffect(() => {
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
  const scaleAnim  = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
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
          inputStyles.sendBtn,
          { transform: [{ scale: scaleAnim }, { rotate }] },
          { backgroundColor: hasText ? C.sendBtn : C.inputBg },
        ]}
      >
        <Text style={[inputStyles.sendIcon, { color: hasText ? "#000" : C.greenDim }]}>
          {hasText ? "➤" : "🎤"}
        </Text>
      </Animated.View>
    </TouchableOpacity>
  );
};

// ─── Chat Window ──────────────────────────────────────────────────────────────
const ChatWindow = ({ navigation, route }) => {
  const flatListRef = useRef(null);
  const dispatch    = useDispatch();

  // ── Route params ──────────────────────────────────────────────────────────
  const { user, receiverId } = route.params;

  // ── Redux state ───────────────────────────────────────────────────────────
  const rawMessages = useSelector((state) => state.users.messages);
  const loading     = useSelector((state) => state.users.loading);
  const currentUser = useSelector((state) => state.users.loggedUser);

  const [inputText, setInputText] = useState("");
  const [isTyping,  setIsTyping]  = useState(false);

  // ── 1. Get logged-in user ────────────────────────────────────────────────
  useEffect(() => {
    dispatch(loggedinUser());
  }, []);

  // ── 2. Fetch message history ─────────────────────────────────────────────
  useEffect(() => {
    if (receiverId) dispatch(getMessages(receiverId));
  }, [receiverId]);

  // ── 3. Socket listener — waits for currentUser.id to be ready ────────────
  useEffect(() => {
    if (!currentUser?.id) return; // ✅ don't connect until user is loaded

    let mounted = true;

    const setupSocket = async () => {
      const socket = await connectSocket(currentUser.id); // ✅ registers userId with backend
      if (!mounted) return;

      // Backend emits: io.to(receiverSocketId).emit("newMessage", newMessage)
      // newMessage shape: { id, conversation_id, sender_id, receiver_id, message }
      socket.on("newMessage", (msg) => {
        console.log("📨 newMessage:", msg);

        // ✅ Check using sender_id / receiver_id (exact backend fields)
        const belongsHere =
          (Number(msg.sender_id)   === Number(receiverId)    && Number(msg.receiver_id) === Number(currentUser.id)) ||
          (Number(msg.sender_id)   === Number(currentUser.id) && Number(msg.receiver_id) === Number(receiverId));
    
   

        if (belongsHere) {
          dispatch(getMessages(receiverId)); // re-fetch full updated list
          setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 200);
        }
      });
    };

    setupSocket();

    return () => {
      mounted = false;
      // ✅ Only remove the listener — do NOT disconnect the socket
      // Disconnecting here would break socket for the whole app
      const socket = getSocket();
      if (socket) socket.off("newMessage");
    };
  }, [currentUser?.id, receiverId, dispatch]);

  // ── Normalize messages ────────────────────────────────────────────────────
  const messages = Array.isArray(rawMessages)
    ? rawMessages.map((m) => normalizeMessage(m, currentUser?.id))
    : [];

  // ── Send message ──────────────────────────────────────────────────────────
  const handleSend = useCallback(() => {
    if (!inputText.trim()) return;
    dispatch(sendMessage(receiverId, inputText.trim()));
    setInputText("");
    setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    // In handleSend
console.log("sending to receiverId:", receiverId, "text:", inputText.trim());
  }, [inputText, receiverId, dispatch]);

  // ── Bubble callbacks ──────────────────────────────────────────────────────
  const handleReply  = useCallback((msg) => console.log("Reply to:", msg.id), []);
  const handleCopy   = useCallback((msg) => console.log("Copy:", msg.text), []);
  const handleDelete = useCallback((msg) => console.log("Delete:", msg.id), []);
  const handleReact  = useCallback((msg, emoji) => console.log("React:", msg.id, emoji), []);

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

  const ListHeader = () => <DateSeparator label="Today" />;
  const ListFooter = () => (
    <View style={{ paddingBottom: 8 }}>
      {isTyping && <TypingIndicator />}
    </View>
  );

  if (loading && messages.length === 0) {
    return (
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={C.green} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <StatusBar barStyle="light-content" backgroundColor={C.header} />

      {/* ── Header ── */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation?.goBack()}>
          <Text style={styles.backIcon}>‹</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.headerInfo} activeOpacity={0.7}>
          <View style={styles.headerAvatar}>
            {user?.avatar ? (
              <Image source={{ uri: user.avatar }} style={styles.headerAvatarImg} />
            ) : (
              <View style={styles.headerAvatarFallback}>
                <Text style={styles.headerAvatarInitial}>
                  {user?.name?.[0]?.toUpperCase() ?? "?"}
                </Text>
              </View>
            )}
            {user?.online && <View style={styles.onlineDot} />}
          </View>
          <View>
            <Text style={styles.headerName}>{user?.name ?? "Chat"}</Text>
            <Text style={styles.headerStatus}>
              {isTyping ? "typing..." : user?.online ? "online" : user?.time ?? ""}
            </Text>
          </View>
        </TouchableOpacity>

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
          ListEmptyComponent={
            !loading && (
              <View style={styles.center}>
                <Text style={{ color: C.textDim, fontSize: 14 }}>
                  No messages yet. Say hi! 👋
                </Text>
              </View>
            )
          }
        />

        {/* ── Input Bar ── */}
        <View style={inputStyles.bar}>
          <TouchableOpacity style={inputStyles.sideBtn}>
            <Text style={inputStyles.sideBtnIcon}>😊</Text>
          </TouchableOpacity>

          <View style={inputStyles.inputWrap}>
            <TextInput
              value={inputText}
              onChangeText={setInputText}
              placeholder="Message"
              placeholderTextColor={C.greenDim}
              style={inputStyles.textInput}
              multiline
              maxLength={2000}
              onSubmitEditing={handleSend}
              returnKeyType="send"
            />
            <TouchableOpacity style={inputStyles.attachBtn}>
              <Text style={inputStyles.attachIcon}>📎</Text>
            </TouchableOpacity>
          </View>

          <SendButton onPress={handleSend} hasText={inputText.trim().length > 0} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default ChatWindow;

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safe:        { flex: 1, backgroundColor: C.header },
  flex:        { flex: 1, backgroundColor: C.bg },
  center:      { flex: 1, alignItems: "center", justifyContent: "center", paddingTop: 60 },
  messageList: { paddingTop: 8, paddingBottom: 4 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.header,
    paddingHorizontal: 8,
    paddingVertical: 10,
    gap: 4,
  },
  backBtn:  { padding: 6, marginRight: 2 },
  backIcon: { fontSize: 32, color: C.text, lineHeight: 32, marginTop: -4 },
  headerInfo:           { flex: 1, flexDirection: "row", alignItems: "center", gap: 10 },
  headerAvatar:         { position: "relative" },
  headerAvatarImg:      { width: 40, height: 40, borderRadius: 20 },
  headerAvatarFallback: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: "#2A3942", alignItems: "center", justifyContent: "center",
  },
  headerAvatarInitial: { fontSize: 17, fontWeight: "700", color: C.green },
  onlineDot: {
    position: "absolute", bottom: 1, right: 1,
    width: 11, height: 11, borderRadius: 6,
    backgroundColor: C.online, borderWidth: 2, borderColor: C.header,
  },
  headerName:    { fontSize: 16, fontWeight: "700", color: C.text, letterSpacing: 0.1 },
  headerStatus:  { fontSize: 12, color: C.green, marginTop: 1 },
  headerActions: { flexDirection: "row", alignItems: "center", gap: 4 },
  iconBtn:       { padding: 8 },
  iconBtnText:   { fontSize: 18 },
});

const inputStyles = StyleSheet.create({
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
  sideBtn:     { width: 40, height: 40, alignItems: "center", justifyContent: "center", marginBottom: 2 },
  sideBtnIcon: { fontSize: 22 },
  inputWrap: {
    flex: 1, flexDirection: "row", alignItems: "flex-end",
    backgroundColor: C.inputBg, borderRadius: 24,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === "ios" ? 10 : 4,
    minHeight: 44, maxHeight: 120,
  },
  textInput:  { flex: 1, fontSize: 15, color: C.inputText, maxHeight: 100, paddingTop: 0, paddingBottom: 0 },
  attachBtn:  { padding: 4, marginBottom: 2 },
  attachIcon: { fontSize: 18 },
  sendBtn:    { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", marginBottom: 2 },
  sendIcon:   { fontSize: 18, fontWeight: "700" },
});

const sep = StyleSheet.create({
  wrap: { alignItems: "center", marginVertical: 12 },
  pill: {
    backgroundColor: C.datePill, borderRadius: 8,
    paddingHorizontal: 12, paddingVertical: 5,
    borderWidth: 1, borderColor: "rgba(42,57,66,0.6)",
  },
  text: { fontSize: 12, color: C.datePillText, fontWeight: "500" },
});

const typing = StyleSheet.create({
  row:    { flexDirection: "row", paddingHorizontal: 10, paddingVertical: 4, alignItems: "flex-end" },
  bubble: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: "#1F2C34", borderRadius: 18, borderBottomLeftRadius: 4,
    paddingHorizontal: 14, paddingVertical: 12, gap: 5,
  },
  dot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: "#8696A0" },
});