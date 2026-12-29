// App.jsx: the table of all the routes of the app
// why: every page is inside RootLayout, so the Navbar and the Footer are written only once (S7)
import React from 'react'; // React for JSX
import { Routes, Route } from 'react-router-dom'; // the router of S7
import RootLayout from './layouts/RootLayout';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import NotFound from './pages/NotFound';
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<RootLayout />}>
        <Route index element={<Home />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}