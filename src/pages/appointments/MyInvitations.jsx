
import { useEffect, useState } from "react";

import {
  getMyInvitations,
} from "../../services/appointmentService";

const MyInvitations = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const data = await getMyInvitations();

        setAppointments(data.appointments || []);

      } catch (err) {
        console.error("Invitation loading error:", err);

        setError(
          err.response?.data?.message ||
          "Unable to load invitations"
        );

      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, []);

  const getStatusClass = (status) => {
    switch (status) {
      case "approved":
        return "bg-success";

      case "rejected":
        return "bg-danger";

      case "completed":
        return "bg-primary";

      default:
        return "bg-warning text-dark";
    }
  };

  if (loading) {
    return (
      <div className="container mt-4">
        Loading invitations...
      </div>
    );
  }

  return (
    <div className="container mt-4">

      <h2 className="mb-4">
        My Invitations
      </h2>

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {!error && appointments.length === 0 && (
        <div className="alert alert-info">
          No invitations found.
        </div>
      )}

      {appointments.length > 0 && (

        <div className="table-responsive">

          <table className="table table-bordered table-striped">

            <thead className="table-dark">

              <tr>
                <th>Visitor</th>
                <th>Host</th>
                <th>Visit Date</th>
                <th>Visit Time</th>
                <th>Purpose</th>
                <th>Status</th>
              </tr>

            </thead>

            <tbody>

              {appointments.map((appointment) => (

                <tr key={appointment._id}>

                  <td>
                    {appointment.visitor?.name || "N/A"}
                  </td>

                  <td>
                    {appointment.host?.name || "N/A"}
                  </td>

                  <td>
                    {new Date(
                      appointment.visitDate
                    ).toLocaleDateString()}
                  </td>

                  <td>
                    {appointment.visitTime}
                  </td>

                  <td>
                    {appointment.purpose}
                  </td>

                  <td>

                    <span
                      className={`badge ${getStatusClass(
                        appointment.status
                      )}`}
                    >
                      {appointment.status}
                    </span>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>
      )}

    </div>
  );
};

export default MyInvitations;


