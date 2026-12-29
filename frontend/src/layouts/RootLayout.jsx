// RootLayout.jsx: the frame of every page (the Sidebar on the left, the page and the Footer on the right)
// why: written once here instead of copying the menu in every page (S7)
import React from 'react'; // React for JSX
import { Outlet } from 'react-router-dom'; // the place where the router puts the page
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
export default function RootLayout() {
  return (
    <div className="layout">
      <Sidebar />
      <main className="content">
        <Outlet />
        <Footer />
      </main>
    </div>
  );
}