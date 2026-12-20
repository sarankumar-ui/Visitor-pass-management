
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../../context/useAuth";
import api from "../../services/api";
import { createAppointment } from "../../services/appointmentService";
import Navbar from "../../components/layout/Navbar";

export default function InviteVisitor() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [visitors, setVisitors] = useState([]);
  const [hosts, setHosts] = useState([]);

  const [formData, setFormData] = useState({
    visitor: "",
    host: "",
    visitDate: "",
    visitTime: "",
    purpose: "",
  });

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const isHost = user?.role === "host";

  useEffect(() => {
    const loadData = async () => {
      try {
        const [visitorResponse, hostResponse] =
          await Promise.all([
            api.get("/visitors"),
            api.get("/user/hosts"),
          ]);

        setVisitors(
          visitorResponse.data.visitors || []
        );

        const availableHosts =
          hostResponse.data.hosts || [];

        setHosts(availableHosts);

        if (isHost) {
          setFormData((previous) => ({
            ...previous,
            host: user.id,
          }));
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load visitors and hosts"
        );
      } finally {
        setFetching(false);
      }
    };

    loadData();
  }, [isHost, user?.id]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setMessage("");

    try {
      setLoading(true);

      const payload = {
        ...formData,
        host: isHost ? user.id : formData.host,
      };

      const response = await createAppointment(payload);

      setMessage(
        response.message ||
        "Invitation created successfully"
      );

      setFormData({
        visitor: "",
        host: isHost ? user.id : "",
        visitDate: "",
        visitTime: "",
        purpose: "",
      });

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to create invitation"
      );
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <>
        <Navbar />
        <div className="container mt-4">
          Loading visitors and hosts...
        </div>
      </>
    );
  }

  const today = new Date();
  const minDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  return (
    <>
      <Navbar />

      <main className="container mt-4 mb-5">
        <div className="card shadow p-4">

          <h2 className="mb-2">
            Invite a Visitor
          </h2>

          <p className="text-muted">
            Create a visitor appointment for your organization.
          </p>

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

          {visitors.length === 0 && (
            <div className="alert alert-warning">
              No registered visitors found.
              Register a visitor before creating an invitation.
            </div>
          )}

          <form onSubmit={handleSubmit}>

            <div className="mb-3">
              <label className="form-label">
                Select Visitor
              </label>

              <select
                className="form-select"
                name="visitor"
                value={formData.visitor}
                onChange={handleChange}
                required
              >
                <option value="">
                  Choose a visitor
                </option>

                {visitors.map((visitor) => (
                  <option
                    key={visitor._id}
                    value={visitor._id}
                  >
                    {visitor.name} - {visitor.email}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-3">
              <label className="form-label">
                Select Host / Employee
              </label>

              {isHost ? (
                <input
                  className="form-control"
                  value={user.name}
                  disabled
                />
              ) : (
                <select
                  className="form-select"
                  name="host"
                  value={formData.host}
                  onChange={handleChange}
                  required
                >
                  <option value="">
                    Choose a host
                  </option>

                  {hosts.map((host) => (
                    <option
                      key={host._id}
                      value={host._id}
                    >
                      {host.name} ({host.email})
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="mb-3">
              <label className="form-label">
                Visit Date
              </label>

              <input
                type="date"
                className="form-control"
                name="visitDate"
                min={minDate}
                value={formData.visitDate}
                onChange={handleChange}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">
                Visit Time
              </label>

              <input
                type="time"
                className="form-control"
                name="visitTime"
                value={formData.visitTime}
                onChange={handleChange}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">
                Purpose of Visit
              </label>

              <textarea
                className="form-control"
                name="purpose"
                rows="4"
                maxLength={500}
                placeholder="Enter the purpose of visit"
                value={formData.purpose}
                onChange={handleChange}
                required
              />

              <small className="text-muted">
                {formData.purpose.length}/500 characters
              </small>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={
                loading ||
                visitors.length === 0 ||
                (!isHost && hosts.length === 0)
              }
            >
              {loading
                ? "Sending Invitation..."
                : "Send Invitation"}
            </button>

            <button
              type="button"
              className="btn btn-outline-secondary ms-2"
              onClick={() => navigate("/dashboard")}
            >
              Cancel
            </button>

          </form>
        </div>
      </main>
    </>
  );
}
