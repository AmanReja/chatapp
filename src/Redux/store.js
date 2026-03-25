import { configureStore } from "@reduxjs/toolkit";
import { authReducer, userReducer } from "./reducer";

const store = configureStore({
  reducer: {
    // ✅ correct
    auth: authReducer,
    users: userReducer,
  },
});

export default store;