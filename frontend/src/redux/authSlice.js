// authSlice.js: the part of the Redux store for the login (user and token)
// why: like cartSlice in S6, but for the session, and saved in localStorage so F5 does not log me out (S8)
import { createSlice } from '@reduxjs/toolkit'; // createSlice makes the state and the reducers together
const savedUser = localStorage.getItem('user'); // read at the start, so the session survives F5
const initialState = {
  user: savedUser ? JSON.parse(savedUser) : null, // the user is saved as text, JSON.parse gives the object back
  token: localStorage.getItem('token') || null // the token or nothing
};
export const authSlice = createSlice({
  name: 'auth', // the actions will be auth/loginSuccess and auth/logout in Redux DevTools
  initialState,
  reducers: {
    loginSuccess: (state, action) => { // called after a good login or register
      const { token, user } = action.payload; // what the api sent
      state.token = token;
      state.user = user;
      localStorage.setItem('token', token); // saved in the browser
      localStorage.setItem('user', JSON.stringify(user)); // an object must become text
    },
    logout: (state) => { // called by the Logout button or a 401
      state.token = null;
      state.user = null;
      localStorage.removeItem('token'); // nothing stays in the browser
      localStorage.removeItem('user');
    }
  }
});
export const { loginSuccess, logout } = authSlice.actions; // the 2 actions for dispatch
export default authSlice.reducer; // the reducer for the store