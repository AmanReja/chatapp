import axios from "axios";
import {
  LOGIN_REQUEST,
  LOGIN_SUCCESS,
  LOGIN_FAIL,
  SIGNUP_REQUEST,
  SIGNUP_SUCCESS,
  SIGNUP_FAIL,
  GET_USERS,
  GET_ONE_USER,
  SEND_MESSAGE,
  GET_MESSAGES,
  DELETE_MESSAGES,
  ERROR,
  LOADING,
  LOGGED_IN_USER
} from "./type";
import { io } from "socket.io-client";

import * as Keychain from "react-native-keychain";
import { get } from "react-native/Libraries/NativeComponent/NativeComponentRegistry";

const baseurl = "http://10.128.37.66:3000";

// ─── AUTH CONFIG HELPER ───────────────────────────────────────────────────────
const getAuthConfig = async () => {
  const credentials = await Keychain.getGenericPassword();
  const token = credentials ? credentials.password : null;
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

// ─── LOGIN ────────────────────────────────────────────────────────────────────

export const login = (form, navigation, setLoad, setIsloginpopopen) => async (dispatch) => {
  console.log(form);

  const controller = new AbortController();

  const timeoutId = setTimeout(() => {
    controller.abort();
  }, 5000);

  try {
    setLoad(true);

    const res = await axios.post(
      `${baseurl}/auth/login`,
      form,
      {
        signal: controller.signal,
      }
    );

    clearTimeout(timeoutId);
    setLoad(false);

    console.log(res.data);

    if (res.status === 200) {
      await Keychain.setGenericPassword("userToken", res.data.token);

      setIsloginpopopen(false);

      alert("Success", "Login successful!");

      navigation.navigate("UserList");
      dispatch(getUsers())
    }
  } catch (error) {
    clearTimeout(timeoutId);
    setLoad(false);

    if (error.name === "CanceledError" || error.code === "ERR_CANCELED") {
      console.log("Request canceled due to timeout");
      alert("Timeout", "Request took too long. Try again.");
    } else {
      console.log(error);
      alert("Error", "Login failed");
    }
  }
};

// ─── SIGNUP ───────────────────────────────────────────────────────────────────

export const signup = (form, navigation, setLoad, setIssignuppopopen) => async (dispatch) => {
  console.log(form);

  const controller = new AbortController();

  const timeoutId = setTimeout(() => {
    controller.abort();
  }, 5000);

  try {
    setLoad(true);

    const res = await axios.post(
      `${baseurl}/auth/signup`,
      form,
      {
        signal: controller.signal,
      }
    );

    clearTimeout(timeoutId);
    setLoad(false);

    if (res.status === 201) {
      console.log(res.data);
      setIssignuppopopen(false);

      await Keychain.setGenericPassword("userToken", res.data.token);

      alert("Signup successful!");

      navigation.navigate("UserList");
      dispatch(getUsers())
    }
  } catch (error) {
    clearTimeout(timeoutId);
    setLoad(false);

    if (error.name === "CanceledError" || error.code === "ERR_CANCELED") {
      console.log("Request canceled due to timeout");
      alert("Request timeout. Try again.");
    } else {
      console.log(error);
      alert("Signup failed");
    }
  }
};

// ─── GET ALL USERS ────────────────────────────────────────────────────────────

export const getUsers = () => async (dispatch) => {
  try {
    // dispatch({ type: LOADING });

    const config = await getAuthConfig();

    const res = await axios.get(
      `${baseurl}/user/getuserprofile`,
      config
    );

    dispatch({
      type: GET_USERS,
      payload: res.data,
    });
  } catch (error) {
    console.log(error);
    dispatch({
      type: ERROR,
      payload: error.response?.data?.message || "Error fetching users",
    });
  }
};

// ─── GET ONE USER ─────────────────────────────────────────────────────────────

export const getOneUser = (id) => async (dispatch) => {
  try {
    dispatch({ type: LOADING });

    const config = await getAuthConfig();

    const res = await axios.get(
      `${baseurl}/user/getoneuser/${id}`,
      config
    );

    dispatch({
      type: GET_ONE_USER,
      payload: res.data,
    });
  } catch (error) {
    console.log(error);
    dispatch({
      type: ERROR,
      payload: error.response?.data?.message || "Error fetching user",
    });
  }
};



export const loggedinUser = () => async (dispatch) => {
  try {
    // dispatch({ type: LOADING });
   

    const config = await getAuthConfig();

    const res = await axios.get(
      `${baseurl}/user/me`,
      config
    );

    console.log(89,res.data);
    
    dispatch({
      type: LOGGED_IN_USER,
      payload: res.data,
    });
  } catch (error) {
    console.log(error);
   
  }
};

// ─── SEND MESSAGE ─────────────────────────────────────────────────────────────
export const sendMessage = (receiverId, message) => async (dispatch) => {
  try {
    const config = await getAuthConfig();

    const res = await axios.post(
      `${baseurl}/message/send/${receiverId}`,
      { message },
      config
    );

    if (res.status === 201) {
      // ✅ Append new message directly — no re-fetch needed
      // res.data shape: { id, conversation_id, sender_id, receiver_id, message }
      dispatch({
        type: SEND_MESSAGE,
        payload: res.data,
      });
    }
  } catch (error) {
    console.log(error);
    dispatch({
      type: ERROR,
      payload: error.response?.data?.message || "Error sending message",
    });
  }
};
// ─── GET MESSAGES ─────────────────────────────────────────────────────────────

export const getMessages = (receiverId) => async (dispatch) => {
  console.log(receiverId);
  
  try {
   

    const config = await getAuthConfig();

    const res = await axios.get(
      `${baseurl}/message/get/${receiverId}`,
      config
    );


    console.log("M",res.data);
    
    dispatch({
      type: GET_MESSAGES,
      payload: res.data.messages,
    });
  } catch (error) {
    console.log(error);
    dispatch({
      type: ERROR,
      payload: error.response?.data?.message || "Error fetching messages",
    });
  }
};

// ─── DELETE ALL MESSAGES ──────────────────────────────────────────────────────

export const deleteMessages = (conversationId) => async (dispatch) => {
  try {
    const config = await getAuthConfig();

    await axios.delete(
      `${baseurl}/message/delete/${conversationId}`,
      config
    );

    dispatch({
      type: DELETE_MESSAGES,
      payload: conversationId,
    });
  } catch (error) {
    console.log(error);
    dispatch({
      type: ERROR,
      payload: error.response?.data?.message || "Error deleting messages",
    });
  }
};