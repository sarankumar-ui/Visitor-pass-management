
import { useEffect, useState } from "react";
import Navbar from "../../components/layout/Navbar";
import api from "../../services/api";

export default function IssuePass() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [issuing, setIssuing] = useState(null);
  const [issued, setIssued] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    api.get("/appointments")
      .then((response) => {
        if (!cancelled) {
          const approved = (
            response.data.appointments || []
          ).filter(
            (appointment) =>
              appointment.status === "approved"
          );

          setAppointments(approved);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
            "Unable to load appointments"
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleIssue = async (id) => {
    try {
      setIssuing(id);
      setMessage("");
      setError("");

      await api.post(`/passes/issue/${id}`);

      setIssued((previous) => [...previous, id]);

      setMessage("Visitor pass issued successfully");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to issue visitor pass"
      );
    } finally {
      setIssuing(null);
    }
  };

  return (
    <>
      <Navbar />

      <main className="container mt-4 mb-5">
        <h2>Issue Visitor Pass</h2>

        {loading && <p>Loading appointments...</p>}

        {message && (
          <div className="alert alert-success">
            {message}
          </div>
        )}

        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        {!loading && appointments.length === 0 && (
          <p>No approved appointments available.</p>
        )}

        {appointments.map((appointment) => (
          <div
            className="card p-3 mb-3"
            key={appointment._id}
          >
            <h5>{appointment.visitor?.name}</h5>

            <p>
              Host: {appointment.host?.name}
            </p>

            <p>
              Purpose: {appointment.purpose}
            </p>

            <p>
              Visit Date:{" "}
              {new Date(
                appointment.visitDate
              ).toLocaleDateString()}
            </p>

            <p>
              Visit Time: {appointment.visitTime}
            </p>

            <p>
              <span className="badge bg-success">
                Approved
              </span>
            </p>

            <button
              className="btn btn-success"
              disabled={
                issuing !== null ||
                issued.includes(appointment._id)
              }
              onClick={() =>
                handleIssue(appointment._id)
              }
            >
              {issued.includes(appointment._id)
                ? "Pass Issued"
                : issuing === appointment._id
                ? "Issuing..."
                : "Issue Visitor Pass"}
            </button>
          </div>
        ))}
      </main>
    </>
  );
}
