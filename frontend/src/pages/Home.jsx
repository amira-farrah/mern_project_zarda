// Home.jsx: the first page, like the home of polysys: a big card of the next event, the events to come and the members
// why: everything is loaded with api.get in useEffect (S7), and the parts for members are shown only if I am logged (S8)
import React, { useState, useEffect } from "react"; // state and effect hooks
import { Link } from "react-router-dom"; // links without reload
import { useSelector } from "react-redux"; // to say hello to the logged member
import api from "../services/api"; // my axios
import EventCard from "../components/EventCard"; // the card of one event
import Avatar from "../components/Avatar"; // the round picture of a member
export default function Home() {
  const user = useSelector((state) => state.auth.user); // null for a visitor
  const [events, setEvents] = useState([]); // the events to come
  const [members, setMembers] = useState([]); // the members of the club
  const [status, setStatus] = useState(""); // the answer of /api/health
  useEffect(() => {
    async function fetchHome() {
      try {
        const res = await api.get("/events"); // approved events, the closest date first (sort in my api)
        setEvents(res.data.filter((e) => new Date(e.date) > new Date())); // only the events that did not happen yet
        const health = await api.get("/health"); // the probe of S9
        setStatus("API online, database " + health.data.database);
      } catch {
        setStatus("Cannot reach the Zarda API");
      }
    }
    fetchHome();
  }, []);
  useEffect(() => {
    async function fetchMembers() {
      if (!user) {
        setMembers([]); // a visitor does not see the members
        return;
      }
      try {
        const res = await api.get("/members/club"); // the cards with populate, the interceptor adds my token
        setMembers(res.data);
      } catch {
        setMembers([]);
      }
    }
    fetchMembers();
  }, [user]); // again when I log in or out
  const next = events[0]; // the closest event
  const heroPicture =
    next && next.image
      ? {
          backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.1), rgba(0, 0, 0, 0.55)), url(${next.image})`,
        }
      : {}; // dark at the bottom so the white text is easy to read
  return (
    <div>
      <h2 className="welcome">
        Ahla w sahla {user ? user.name.split(" ")[0] : "in Zarda"}
      </h2>
      {next && (
        <Link to={`/events/${next._id}`} className="hero" style={heroPicture}>
          <span className="hero-tag">NEXT EVENT</span>
          <h1>{next.title}</h1>
          <span className="pill">
            {new Date(next.date).toLocaleString("en-GB", {
              dateStyle: "long",
              timeStyle: "short",
            })}
          </span>
        </Link>
      )}
      <p>
        In Tunisia a zarda is the big day when the whole village comes together.
        Our club is the same: we meet in events and workshops, we give our
        opinion in the reviews, and every member has a card.
      </p>
      <h3 className="section-title">Events to come</h3>
      {events.length <= 1 && <p className="muted">No other event for now.</p>}
      <div className="grid">
        {events.slice(1, 4).map((event) => (
          <EventCard key={event._id} event={event} />
        ))}
      </div>
      {user && (
        <>
          {/* only for a logged member */}
          <h3 className="section-title">Our members ({members.length})</h3>
          <div className="avatars">
            {members.slice(0, 12).map((m) => (
              <Avatar
                key={m._id}
                name={m.member.name}
                photo={m.photo}
                size={48}
              />
            ))}
          </div>
          <Link to="/members">See all the members</Link>
        </>
      )}
      {!user && (
        <p style={{ marginTop: "20px" }}>
          <Link to="/register">Join the club</Link> to take part in the events.
        </p>
      )}
      <p className="status">{status}</p>
    </div>
  );
}
