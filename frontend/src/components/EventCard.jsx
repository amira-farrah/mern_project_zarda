// EventCard.jsx: one small card for one event, used in the list of the events
// why: the same card is reused for every event with props, so its design is written only once (S5)
import React from 'react'; // React for JSX
import { Link } from 'react-router-dom'; // link to the page of the event
export default function EventCard({ event }) { // the event comes from the parent with props
  const full = event.participants.length >= event.capacity; // true when there is no place left
  return (
    <div className="card">
      <h3>{event.title}</h3>
      <p>
        {new Date(event.date).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}
        {event.location && ', ' + event.location}
      </p>
      <p>
        {event.participants.length}/{event.capacity} places
        {full && <strong style={{ color: '#e70013' }}>, full</strong>}
      </p>
      <Link to={`/events/${event._id}`}>See the event</Link>
    </div>
  );
}