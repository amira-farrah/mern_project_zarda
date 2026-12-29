// Avatar.jsx: the round picture of a member, or his initials in a color when he has no photo
// why: the same small circle is used in the sidebar, the home and the members page, so it is a component with props (S5)
import React from 'react'; // React for JSX
const colors = ['#e70013', '#1f6fb2', '#1e7b34', '#c77700', '#6b3fa0']; // red, blue, green, orange, purple
export default function Avatar({ name, photo, size = 44 }) { // size in pixels, 44 if I do not give it
  const initials = name ? name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase() : '?'; // Yasmine Ben Salah gives YB
  const color = colors[(name || '').length % colors.length]; // the same name always gets the same color
  const circle = { width: size, height: size, borderRadius: '50%', flexShrink: 0 }; // a round box of the size I want
  if (photo) {
    return <img src={photo} alt={name} style={{ ...circle, objectFit: 'cover' }} />; // the photo cut in a circle
  }
  return (
    <div style={{ ...circle, background: color, color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: size / 2.6 }}>
      {initials}
    </div>
  );
}