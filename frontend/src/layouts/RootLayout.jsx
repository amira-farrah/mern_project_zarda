// RootLayout.jsx: the frame of every page (Navbar on top, Footer at the bottom)
// why: written once here instead of copying the Navbar in every page (S7)
import React from 'react'; // React for JSX
import { Outlet } from 'react-router-dom'; // the place where the router puts the page
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
export default function RootLayout() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <div className="tile-line"></div>
      <main className="container" style={{ flex: 1, padding: '28px 16px', width: '100%' }}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}