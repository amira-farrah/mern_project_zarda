// api.js: one axios for all the pages, with the address of my api
// why: like S7, no page writes the url itself, and the token is added here for every request (S8)
import axios from 'axios'; // to call my express api
import { store } from '../redux/store'; // to read the token outside a component
import { logout } from '../redux/authSlice'; // to log out when the token is not good anymore
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' // the render url online (S9), my laptop if it is empty
});
api.interceptors.request.use((config) => { // runs before every request
  const token = store.getState().auth.token || localStorage.getItem('token'); // the token of the logged member
  if (token) {
    config.headers.Authorization = `Bearer ${token}`; // the header that protect reads in the backend
  }
  return config; // must give the config back to axios
});
api.interceptors.response.use( // runs after every answer (S8 challenge 2)
  (response) => response, // a good answer goes on normally
  (error) => {
    const wrongOldPassword = error.config?.url === '/auth/update-password'; // here 401 means a wrong old password, not an expired session
    if (error.response?.status === 401 && store.getState().auth.token && !wrongOldPassword) { // I was logged in but the token is expired or wrong
      store.dispatch(logout()); // clear the session
      window.location.href = '/login'; // back to the login page
    }
    return Promise.reject(error); // the page still gets the error to show it
  }
);
export default api; // every page imports this api