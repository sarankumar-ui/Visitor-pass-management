
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
  getAppointmentDetails,
} from "../../services/appointmentService";

import StatusBadge from "../../components/common/StatusBadge";

export default function AppointmentDetails() {
  const { id } = useParams();

  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const data = await getAppointmentDetails(id);
        setAppointment(data.appointment);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load appointment details"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [id]);

  
  if (loading) {
    return (
      <div className="container mt-4">
        Loading appointment details...
      </div>
    );
  }

  
  if (error) {
    return (
      <div className="container mt-4">
        <div className="alert alert-danger">
          {error}
        </div>

        <Link
          to="/appointments/pending"
          className="btn btn-secondary"
        >
          Back to Pending Approvals
        </Link>
      </div>
    );
  }

  if (!appointment) {
    return null;
  }

  return (
    <div className="container mt-4">
      <div className="card shadow p-4">

        
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2>Appointment Details</h2>

          <StatusBadge status={appointment.status} />
        </div>

        
        <h5 className="mb-3">
          Visitor Information
        </h5>

        <p>
          <strong>Name:</strong>{" "}
          {appointment.visitor?.name || "N/A"}
        </p>

        <p>
          <strong>Email:</strong>{" "}
          {appointment.visitor?.email || "N/A"}
        </p>

        <p>
          <strong>Phone:</strong>{" "}
          {appointment.visitor?.phone || "N/A"}
        </p>

        <p>
          <strong>Organization:</strong>{" "}
          {appointment.visitor?.organization || "N/A"}
        </p>

        
        {appointment.visitor?.photo && (
          <div className="mb-3">
            <strong>Visitor Photo:</strong>

            <br />

            <img
              src={`http://localhost:4000${appointment.visitor.photo}`}
              alt="Visitor"
              width="150"
              className="rounded mt-2"
            />
          </div>
        )}

        <hr />

        
        <h5 className="mb-3">
          Appointment Information
        </h5>

        <p>
          <strong>Host:</strong>{" "}
          {appointment.host?.name || "N/A"}
        </p>

        <p>
          <strong>Visit Date:</strong>{" "}
          {new Date(
            appointment.visitDate
          ).toLocaleDateString()}
        </p>

        <p>
          <strong>Visit Time:</strong>{" "}
          {appointment.visitTime}
        </p>

        <p>
          <strong>Purpose:</strong>{" "}
          {appointment.purpose}
        </p>

        <p>
          <strong>Status:</strong>{" "}
          <StatusBadge status={appointment.status} />
        </p>

        
        {appointment.status === "approved" && (
          <div className="alert alert-success mt-3">
            Appointment approved.
            Security can now issue the visitor pass.
          </div>
        )}

        
        {appointment.status === "rejected" && (
          <div className="alert alert-danger">
            <strong>Rejection Reason:</strong>

            <p className="mb-0">
              {appointment.rejectionReason || "No reason provided"}
            </p>
          </div>
        )}

        <hr />

        
        <h5 className="mb-3">
          Status Change History
        </h5>

        {appointment.statusHistory?.length > 0 ? (
          <div className="table-responsive">
            <table className="table table-bordered">

              <thead className="table-light">
                <tr>
                  <th>Previous Status</th>
                  <th>New Status</th>
                  <th>Changed By</th>
                  <th>Date</th>
                  <th>Reason</th>
                </tr>
              </thead>

              <tbody>
                {appointment.statusHistory.map(
                  (history, index) => (
                    <tr key={index}>

                      <td>
                        <StatusBadge
                          status={history.previousStatus}
                        />
                      </td>

                      <td>
                        <StatusBadge
                          status={history.newStatus}
                        />
                      </td>

                      <td>
                        {history.changedBy?.name || "N/A"}

                        <br />

                        <small className="text-muted">
                          {history.changedBy?.role || ""}
                        </small>
                      </td>

                      <td>
                        {history.changedAt
                          ? new Date(
                              history.changedAt
                            ).toLocaleString()
                          : "N/A"}
                      </td>

                      <td>
                        {history.reason || "-"}
                      </td>

                    </tr>
                  )
                )}
              </tbody>

            </table>
          </div>
        ) : (
          <div className="alert alert-info">
            No status changes recorded yet.
          </div>
        )}

        
        <Link
          to="/appointments/pending"
          className="btn btn-secondary mt-3"
        >
          Back to Pending Approvals
        </Link>

      </div>
    </div>
  );
}

