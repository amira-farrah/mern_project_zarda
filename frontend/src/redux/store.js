// store.js: the Redux store, the global state of the app (S6, S8)
// why: one place for the user and the token, every component and api.js can read it
import { configureStore } from '@reduxjs/toolkit'; // creates the store
import authReducer from './authSlice'; // the reducer of the login
export const store = configureStore({
  reducer: { auth: authReducer } // state.auth = { user, token }
});