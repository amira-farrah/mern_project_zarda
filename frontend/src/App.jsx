// App.jsx: the table of all the routes of the app
// why: every page is inside RootLayout, so the Navbar and the Footer are written only once (S7)
import React from 'react'; // React for JSX
import { Routes, Route } from 'react-router-dom'; // the router of S7
import RootLayout from './layouts/RootLayout';
import ProtectedRoute from './components/ProtectedRoute'; // the guard of S8
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import EventList from './pages/EventList';
import EventDetail from './pages/EventDetail';
import EventCreate from './pages/EventCreate';
import MyEvents from './pages/MyEvents';
import MyCard from './pages/MyCard';
import NotFound from './pages/NotFound';
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<RootLayout />}>
        <Route index element={<Home />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="events" element={<EventList />} />
        <Route path="events/:id" element={<EventDetail />} />
        <Route path="new-event" element={<ProtectedRoute><EventCreate /></ProtectedRoute>} />
        <Route path="my-events" element={<ProtectedRoute><MyEvents /></ProtectedRoute>} />
        <Route path="my-card" element={<ProtectedRoute><MyCard /></ProtectedRoute>} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}