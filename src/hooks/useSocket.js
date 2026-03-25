import { io } from "socket.io-client";
import * as Keychain from "react-native-keychain";


const SOCKET_URL = "http://10.128.37.66:3000";

let socket = null;

// ─── Connect ──────────────────────────────────────────────────────────────────
export const connectSocket = async (userid, onOnlineUsers) => {

  // ✅ If already connected, just update getonline listener and return
  // Without this, UserList never gets online status because socket
  // was already created in ChatWindow and early-returns before registering
  if (socket?.connected) {
    socket.off("getonline"); // remove old listener first to avoid duplicates
    if (onOnlineUsers) {
      socket.on("getonline", (ids) => {
        console.log("🟢 Online users:", ids);
        onOnlineUsers(ids);
      });
    }
    return socket;
  }

  const credentials = await Keychain.getGenericPassword();
  const token = credentials ? credentials.password : null;

  socket = io(SOCKET_URL, {
    auth:  { token },
    query: { userid },        // ✅ matches backend: socket.handshake.query.userid
    transports: ["websocket"],
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 2000,
  });

  socket.on("connect", () => {
    console.log("✅ Socket connected | socketId:", socket.id, "| userid:", userid);
  });

  // ✅ Register getonline — fires whenever any user connects or disconnects
  // onlineUserIds = ["1", "8", "12"] (string array of online user ids)
  socket.on("getonline", (ids) => {
    console.log("🟢 Online users:", ids);
    if (onOnlineUsers) onOnlineUsers(ids);
  });

  socket.on("disconnect", (reason) => {
    console.log("❌ Socket disconnected:", reason);
  });

  socket.on("connect_error", (err) => {
    console.log("⚠️ Socket error:", err.message);
  });

  return socket;
};

// ─── Disconnect (call only on logout) ────────────────────────────────────────
export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
    console.log("🔌 Socket disconnected");
  }
};

// ─── Get current socket instance ─────────────────────────────────────────────
export const getSocket = () => socket;