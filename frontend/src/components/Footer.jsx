// Footer.jsx: the bottom of every page
// why: RootLayout of S7 has a Navbar and a Footer around the pages
import React from "react"; // React for JSX
export default function Footer() {
  return (
    <footer
      style={{
        backgroundColor: "#1f6fb2",
        color: "white",
        textAlign: "center",
        padding: "12px",
      }}
    >
      Zarda, our student club in Sousse, 2026
    </footer>
  );
}
