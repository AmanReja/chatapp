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
  LOGGED_IN_USER,
} from "./type";

// ─── Auth Reducer ─────────────────────────────────────────────────────────────
const initialAuthState = {
  user:    null,
  loading: false,
  error:   null,
};

export const authReducer = (state = initialAuthState, action) => {
  switch (action.type) {
    case LOGIN_REQUEST:
    case SIGNUP_REQUEST:
      return { ...state, loading: true, error: null };

    case LOGIN_SUCCESS:
    case SIGNUP_SUCCESS:
      return { ...state, loading: false, user: action.payload.user };

    case LOGIN_FAIL:
    case SIGNUP_FAIL:
      return { ...state, loading: false, error: action.payload };

    default:
      return state;
  }
};

// ─── User Reducer ─────────────────────────────────────────────────────────────
const initialUserState = {
  users:        [],
  selectedUser: null,
  messages:     [],
  loading:      false,
  error:        null,
  loggedUser:   null,
};

export const userReducer = (state = initialUserState, action) => {
  switch (action.type) {

    // ── Loading / Error ───────────────────────────────────────────────────
    case LOADING:
      return { ...state, loading: true, error: null };

    case ERROR:
      return { ...state, loading: false, error: action.payload };

    // ── Users ─────────────────────────────────────────────────────────────
    case GET_USERS:
      return { ...state, loading: false, users: action.payload };

    case GET_ONE_USER:
      return { ...state, loading: false, selectedUser: action.payload };

    // ── Messages ──────────────────────────────────────────────────────────
    case GET_MESSAGES:
      // Full replace — initial load or socket-triggered re-fetch
      return { ...state, loading: false, messages: action.payload };

    case SEND_MESSAGE:
      // ✅ Append only — instant bubble without re-fetch
      return { ...state, messages: [...state.messages, action.payload] };

    case DELETE_MESSAGES:
      return { ...state, messages: [] };

    // ── Logged-in user ────────────────────────────────────────────────────
    case LOGGED_IN_USER:
      return { ...state, loggedUser: action.payload };

    default:
      return state;
  }
};