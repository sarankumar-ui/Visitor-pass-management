
import { useEffect, useState } from "react";
import api from "../../services/api";
import Navbar from "../../components/layout/Navbar";
import "./AppointmentManagementDashboard.css";

export default function AppointmentManagementDashboard() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  
  const loadAppointments = async () => {
    try {
      const response = await api.get("/appointments");

      const data = response.data.appointments || [];

      setAppointments(data);
      setError("");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load appointments"
      );
    } finally {
      setLoading(false);
    }
  };

  
  useEffect(() => {
    const timer = setTimeout(() => {
        loadAppointments();
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  
  const fetchAppointments = () => {
    setLoading(true);
    setError("");
    loadAppointments();
  };

  
  const getCount = (status) =>
    appointments.filter(
      (appointment) =>
        appointment.status?.toLowerCase() === status
    ).length;

  return (
    <>
      <Navbar />

      <div className="appointment-dashboard">

        
        <div className="appointment-header">
          <div>
            <h1>Appointment Management</h1>
            <p>
              Manage visitor appointments and approval requests.
            </p>
          </div>

          <button
            className="refresh-btn"
            onClick={fetchAppointments}
            disabled={loading}
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        
        <div className="appointment-stats">

          <div className="stat-card blue">
            <h3>Total Appointments</h3>
            <h2>{appointments.length}</h2>
          </div>

          <div className="stat-card yellow">
            <h3>Pending</h3>
            <h2>{getCount("pending")}</h2>
          </div>

          <div className="stat-card green">
            <h3>Approved</h3>
            <h2>{getCount("approved")}</h2>
          </div>

          <div className="stat-card red">
            <h3>Rejected</h3>
            <h2>{getCount("rejected")}</h2>
          </div>

        </div>

        
        <div className="appointment-table-card">

          <h2>All Appointments</h2>

          {loading && (
            <p>Loading appointments...</p>
          )}

          {error && (
            <div className="alert alert-danger">
              {error}
            </div>
          )}

          {!loading && !error && appointments.length === 0 && (
            <p>No appointments available.</p>
          )}

          {!loading && appointments.length > 0 && (
            <div className="table-responsive">

              <table className="table table-hover">

                <thead>
                  <tr>
                    <th>Visitor</th>
                    <th>Host</th>
                    <th>Purpose</th>
                    <th>Date</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {appointments.map((appointment) => (

                    <tr key={appointment._id}>

                      <td>
                        {appointment.visitorName ||
                          appointment.name ||
                          "N/A"}
                      </td>

                      <td>
                        {appointment.hostName || "N/A"}
                      </td>

                      <td>
                        {appointment.purpose || "N/A"}
                      </td>

                      <td>
                        {appointment.appointmentDate
                          ? new Date(
                              appointment.appointmentDate
                            ).toLocaleDateString()
                          : "N/A"}
                      </td>

                      <td>
                        <span
                          className={`status-badge ${
                            appointment.status?.toLowerCase() || ""
                          }`}
                        >
                          {appointment.status || "Unknown"}
                        </span>
                      </td>

                    </tr>

                  ))}
                </tbody>

              </table>

            </div>
          )}

        </div>

      </div>
    </>
  );
}
