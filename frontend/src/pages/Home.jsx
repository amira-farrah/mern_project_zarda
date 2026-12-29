// Home.jsx: the first page of the app
// why: it presents the club and checks that the api answers (useState + useEffect + axios like S7)
import React, { useState, useEffect } from "react"; // the 2 hooks of S5
import { useSelector } from "react-redux"; // to say hello to the logged member
import api from "../services/api"; // my axios
export default function Home() {
  const user = useSelector((state) => state.auth.user); // null for a visitor
  const [status, setStatus] = useState(""); // the answer of /api/health
  const [loading, setLoading] = useState(true); // true while waiting
  const [error, setError] = useState(null); // a message if the api does not answer
  useEffect(() => {
    // runs once when the page opens ([] at the end)
    api
      .get("/health")
      .then((res) => setStatus(res.data.database)) // connected or not connected
      .catch(() => setError("Cannot reach the Zarda API")) // server off or network problem
      .finally(() => setLoading(false)); // stop the loading in both cases
  }, []);
  return (
    <div>
      <h2>Ahla w sahla {user ? user.name : "in Zarda"}</h2>
      <p style={{ margin: "12px 0" }}>
        In Tunisia a zarda is the big day when the whole village comes together.
        Our club is the same: we meet in events and workshops, we give our
        opinion in the reviews, and every member has a card.
      </p>
      <div className="card">
        {loading && <p>Checking the API...</p>}
        {error && <p className="error">{error}</p>}
        {!loading && !error && <p>API online, database {status}</p>}
      </div>
    </div>
  );
}
