// EventCard.jsx: one card for one event, with its picture, its date and the places left
// why: the same card is reused in the home and in the list of the events with props (S5)
import React from "react"; // React for JSX
import { Link } from "react-router-dom"; // the whole card is a link to the page of the event
export default function EventCard({ event }) {
  // the event comes from the parent with props
  const taken = event.participants.length; // how many members joined
  const percent = Math.round((taken / event.capacity) * 100); // for the bar of the places
  const picture = event.image ? { backgroundImage: `url(${event.image})` } : {}; // the picture if there is one, if not the blue and red of the css
  return (
    <Link to={`/events/${event._id}`} className="event-card">
      <div className="event-banner" style={picture}>
        <span className="pill">
          {new Date(event.date).toLocaleDateString("en-GB", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </span>
      </div>
      <div className="event-body">
        <h3>{event.title}</h3>
        <p className="muted">{event.location || "Place to be announced"}</p>
        <div className="progress">
          <div style={{ width: percent + "%" }}></div>
        </div>
        <p className="muted">
          {taken}/{event.capacity} places{taken >= event.capacity && ", full"}
        </p>
      </div>
    </Link>
  );
}
