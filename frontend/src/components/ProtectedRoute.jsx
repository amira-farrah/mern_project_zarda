// ProtectedRoute.jsx: a guard for the pages that need a login
// why: hiding a link is not enough, someone can type the url, so the page itself checks the user (S8)
import React from 'react'; // React for JSX
import { Navigate } from 'react-router-dom'; // redirect component
import { useSelector } from 'react-redux'; // read the store
export default function ProtectedRoute({ children }) { // children = the page inside the guard
  const user = useSelector((state) => state.auth.user); // null if not logged in
  if (!user) {
    return <Navigate to="/login" replace />; // replace: the back button does not come back here
  }
  return children; // logged in, show the page
}