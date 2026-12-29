// AdminRoute.jsx: a guard for the pages of the admins, like ProtectedRoute but it also checks the role
// why: a MEMBER can type /admin/members in the url, so the page itself must send him away (my api checks it again)
import React from 'react'; // React for JSX
import { Navigate } from 'react-router-dom'; // redirect component
import { useSelector } from 'react-redux'; // read the store
export default function AdminRoute({ children }) { // children = the admin page inside the guard
  const user = useSelector((state) => state.auth.user); // null if not logged in
  if (!user) {
    return <Navigate to="/login" replace />; // not logged in, go to the login
  }
  if (user.role === 'MEMBER') {
    return <Navigate to="/" replace />; // logged in but not admin, back home
  }
  return children; // ADMIN or SUPER_ADMIN, show the page
}