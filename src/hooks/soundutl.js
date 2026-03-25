// import Sound from "react-native-sound";

// // 🔥 Enable playback even in silent mode (iOS)
// Sound.setCategory("Playback");

// let notificationSound = null;

// // ─── Load sound (call once in App start) ─────────────────────────────────────
// export const loadNotificationSound = () => {
//   if (notificationSound) return; // prevent reloading

//   notificationSound = new Sound(
//     require("../assets/sound/noti.mp3"), // ✅ local file
//     (error) => {
//       if (error) {
//         console.log("❌ Failed to load sound:", error);
//         return;
//       }

//       // Optional configs
//       notificationSound.setVolume(1.0); // max volume
//       notificationSound.setNumberOfLoops(0); // play once

//       console.log("✅ Notification sound loaded");
//     }
//   );
// };

// // ─── Play sound ──────────────────────────────────────────────────────────────
// export const playNotificationSound = () => {
//   if (!notificationSound) {
//     console.log("⚠️ Sound not loaded yet");
//     return;
//   }

//   // Reset & play
//   notificationSound.stop(() => {
//     notificationSound.play((success) => {
//       if (!success) {
//         console.log("❌ Playback failed");
//       }
//     });
//   });
// };

// // ─── Stop sound (optional) ───────────────────────────────────────────────────
// export const stopNotificationSound = () => {
//   if (notificationSound) {
//     notificationSound.stop();
//   }
// };

// // ─── Release sound (important for cleanup) ───────────────────────────────────
// export const releaseNotificationSound = () => {
//   if (notificationSound) {
//     notificationSound.release();
//     notificationSound = null;
//   }
// };