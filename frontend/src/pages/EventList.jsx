// EventList.jsx: the public page with all the approved events of the club
// why: like ArticleList in S7, the list is loaded with api.get in useEffect, and each event is shown with EventCard
import React, { useState, useEffect } from "react"; // state and effect hooks
import api from "../services/api"; // my axios with the api url
import EventCard from "../components/EventCard"; // the reusable card
export default function EventList() {
  const [events, setEvents] = useState([]); // the events from my api
  const [loading, setLoading] = useState(true); // true until the api answers
  const [erreur, setErreur] = useState(""); // message if the api does not answer
  const [search, setSearch] = useState(""); // what I type to find an event by its title
  useEffect(() => {
    async function fetchEvents() {
      try {
        const res = await api.get("/events"); // public route, only the approved events
        setEvents(res.data);
      } catch {
        setErreur("Cannot load the events");
      } finally {
        setLoading(false); // stop the loading in both cases
      }
    }
    fetchEvents();
  }, []); // [] = only once, when the page opens
  const shown = events.filter((e) =>
    e.title.toLowerCase().includes(search.toLowerCase()),
  ); // no new request, I filter what I already have
  if (loading) {
    return <p>Loading the events...</p>;
  }
  return (
    <div>
      <h2>Events of the club</h2>
      {erreur && <div className="error">{erreur}</div>}
      <input
        type="text"
        placeholder="Search an event..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      {shown.length === 0 && !erreur && <p>No event for now.</p>}
      <div className="grid">
        {shown.map((event) => (
          <EventCard key={event._id} event={event} />
        ))}
      </div>
    </div>
  );
}
