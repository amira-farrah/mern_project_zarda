// NotFound.jsx: the page for a url that does not exist
// why: path="*" in App.jsx sends every unknown url here (S7)
import React from 'react'; // React for JSX
import { Link } from 'react-router-dom'; // link without reload
export default function NotFound() {
  return (
    <div className="card">
      <h2>404, page not found</h2>
      <p style={{ margin: '10px 0' }}>This page does not exist in Zarda.</p>
      <Link to="/">Back to home</Link>
    </div>
  );
}