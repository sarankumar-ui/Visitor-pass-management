
import { useEffect, useState } from "react";
import Navbar from "../../components/layout/Navbar";
import api from "../../services/api";

export default function RequestAppointment() {
  const [visitor, setVisitor] = useState(null);
  const [hosts, setHosts] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    host: "",
    visitDate: "",
    visitTime: "",
    purpose: "",
  });

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      api.get("/visitors/me"),
      api.get("/users/hosts"),
    ])
      .then(([visitorRes, hostRes]) => {
        if (!cancelled) {
          setVisitor(visitorRes.data.visitor);
          setHosts(hostRes.data.hosts || []);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
            "Unable to load appointment form"
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleChange = (e) => {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!visitor) {
      setError("Complete visitor registration first");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setMessage("");

      await api.post("/appointments", {
        ...form,
        visitor: visitor._id,
      });

      setMessage(
        "Appointment requested successfully. Waiting for host approval."
      );

      setForm({
        host: "",
        visitDate: "",
        visitTime: "",
        purpose: "",
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Appointment request failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />

      <main className="container mt-4 mb-5">
        <h2>Request Appointment</h2>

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

        <form
          className="card p-4"
          onSubmit={handleSubmit}
        >
          <label className="form-label">
            Visitor Name
          </label>

          <input
            className="form-control mb-3"
            value={visitor?.name || ""}
            readOnly
          />

          <label className="form-label">
            Select Host
          </label>

          <select
            name="host"
            className="form-select mb-3"
            value={form.host}
            onChange={handleChange}
            required
          >
            <option value="">Select Host</option>

            {hosts.map((host) => (
              <option
                key={host._id}
                value={host._id}
              >
                {host.name}
              </option>
            ))}
          </select>

          <label className="form-label">
            Visit Date
          </label>

          <input
            type="date"
            name="visitDate"
            className="form-control mb-3"
            value={form.visitDate}
            onChange={handleChange}
            required
          />

          <label className="form-label">
            Visit Time
          </label>

          <input
            type="time"
            name="visitTime"
            className="form-control mb-3"
            value={form.visitTime}
            onChange={handleChange}
            required
          />

          <label className="form-label">
            Purpose
          </label>

          <textarea
            name="purpose"
            className="form-control mb-3"
            value={form.purpose}
            onChange={handleChange}
            required
          />

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading || !visitor}
          >
            {loading
              ? "Submitting..."
              : "Request Appointment"}
          </button>
        </form>
      </main>
    </>
  );
}
