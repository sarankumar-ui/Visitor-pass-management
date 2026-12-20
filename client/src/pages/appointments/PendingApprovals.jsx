
import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";

import Navbar from "../../components/layout/Navbar";
import StatusBadge from "../../components/common/StatusBadge";

import {
  getPendingAppointments,
  updateAppointmentStatus,
} from "../../services/appointmentService";

export default function PendingApprovals() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [selectedAppointment, setSelectedAppointment] =
    useState(null);

  const [rejectionReason, setRejectionReason] = useState("");

  
  const fetchAppointments = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) {
        setLoading(true);
      }
      setError("");

      const response = await getPendingAppointments();

      setAppointments(response.appointments || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load pending appointments"
      );
    } finally {

      if (showLoader) {
        setLoading(false);
      }
    }
  }, []);

  
  useEffect(() => {
    let active = true;

    const loadAppointments = async () => {
      try {
        const response = await getPendingAppointments();

        if (active) {
          setAppointments(response.appointments || []);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
            "Unable to load pending appointments"
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadAppointments();

    return () => {
      active = false;
    };
  }, []);
  


  
  const handleApprove = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to accept this visitor invitation?"
    );

    if (!confirmed) return;

    try {
      setProcessing(true);
      setError("");
      setMessage("");

      const response = await updateAppointmentStatus(
        id,
        "approved"
      );

      setMessage(
        response.message ||
        "Visitor invitation accepted successfully!"
      );

      setAppointments((previous) =>
        previous.filter((item) => item._id !== id)
      );

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to accept visitor invitation"
      );

    } finally {
      setProcessing(false);
    }
  };

  
  const openRejectForm = (appointment) => {
    setSelectedAppointment(appointment);
    setRejectionReason("");
    setError("");
    setMessage("");
  };

  
  const handleReject = async (event) => {
    event.preventDefault();

    if (!rejectionReason.trim()) {
      setError("Please enter a rejection reason.");
      return;
    }

    if (!selectedAppointment) return;

    try {
      setProcessing(true);
      setError("");
      setMessage("");

      const response = await updateAppointmentStatus(
        selectedAppointment._id,
        "rejected",
        rejectionReason.trim()
      );

      setMessage(
        response.message ||
        "Visitor invitation rejected successfully!"
      );

      setAppointments((previous) =>
        previous.filter(
          (item) => item._id !== selectedAppointment._id
        )
      );

      setSelectedAppointment(null);
      setRejectionReason("");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to reject visitor invitation"
      );

    } finally {
      setProcessing(false);
    }
  };

  
  const cancelReject = () => {
    setSelectedAppointment(null);
    setRejectionReason("");
    setError("");
  };

  
  if (loading) {
    return (
      <>
        <Navbar />

        <div className="container mt-5 text-center">
          <div
            className="spinner-border text-primary"
            role="status"
          />

          <p className="mt-3">
            Loading pending appointments...
          </p>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="container mt-4 mb-5">

        
        <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">

          <div>
            <h2 className="fw-bold">
              Pending Approvals
            </h2>

            <p className="text-muted mb-0">
              Review visitor invitations and accept or reject requests.
            </p>
          </div>

          <button
            className="btn btn-outline-primary"
            onClick={fetchAppointments}
            disabled={processing}
          >
            <i className="bi bi-arrow-clockwise me-2"></i>
            Refresh
          </button>

        </div>

        
        {message && (
          <div className="alert alert-success alert-dismissible">
            {message}

            <button
              type="button"
              className="btn-close"
              onClick={() => setMessage("")}
            />
          </div>
        )}

       
        {error && (
          <div className="alert alert-danger alert-dismissible">
            {error}

            <button
              type="button"
              className="btn-close"
              onClick={() => setError("")}
            />
          </div>
        )}

        
        <div className="card shadow-sm border-0">

          <div className="card-header bg-white py-3">
            <h5 className="mb-0 fw-bold">
              Appointment Requests
              <span className="badge bg-primary ms-2">
                {appointments.length}
              </span>
            </h5>
          </div>

          <div className="card-body">

            {appointments.length === 0 ? (

              <div className="alert alert-info mb-0">
                <i className="bi bi-info-circle me-2"></i>
                No pending appointments found.
              </div>

            ) : (

              <div className="table-responsive">

                <table className="table table-bordered table-hover align-middle">

                  <thead className="table-light">
                    <tr>
                      <th>Visitor</th>
                      <th>Host</th>
                      <th>Visit Date</th>
                      <th>Time</th>
                      <th>Purpose</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>

                    {appointments.map((appointment) => (

                      <tr key={appointment._id}>

                        
                        <td>
                          <strong>
                            {appointment.visitor?.name || "N/A"}
                          </strong>

                          <br />

                          <small className="text-muted">
                            {appointment.visitor?.email || ""}
                          </small>
                        </td>

                        
                        <td>
                          {appointment.host?.name || "N/A"}
                        </td>

                        
                        <td>
                          {appointment.visitDate
                            ? new Date(
                                appointment.visitDate
                              ).toLocaleDateString()
                            : "N/A"}
                        </td>

                        
                        <td>
                          {appointment.visitTime || "N/A"}
                        </td>

                        
                        <td>
                          {appointment.purpose || "N/A"}
                        </td>

                        
                        <td>
                          <StatusBadge
                            status={appointment.status}
                          />
                        </td>

                        
                        <td>

                          <div className="d-flex gap-2 flex-wrap">

                            <Link
                              to={`/appointments/${appointment._id}`}
                              className="btn btn-sm btn-info"
                            >
                              View
                            </Link>

                            {appointment.status === "pending" && (
                              <>
                                <button
                                  type="button"
                                  className="btn btn-success btn-sm"
                                  disabled={processing}
                                  onClick={() =>
                                    handleApprove(appointment._id)
                                  }
                                >
                                  Accept
                                </button>

                                <button
                                  type="button"
                                  className="btn btn-danger btn-sm"
                                  disabled={processing}
                                  onClick={() =>
                                    openRejectForm(appointment)
                                  }
                                >
                                  Reject
                                </button>
                              </>
                            )}

                          </div>

                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            )}

          </div>
        </div>

        
        {selectedAppointment && (

          <div
            className="card shadow border-0 p-4 mt-4"
            role="dialog"
            aria-modal="true"
          >

            <h4 className="fw-bold text-danger">
              Reject Invitation
            </h4>

            <p className="text-muted">
              Visitor:{" "}
              <strong>
                {selectedAppointment.visitor?.name || "N/A"}
              </strong>
            </p>

            <form onSubmit={handleReject}>

              <div className="mb-3">

                <label className="form-label fw-semibold">
                  Rejection Reason
                </label>

                <textarea
                  className="form-control"
                  rows="4"
                  value={rejectionReason}
                  onChange={(event) =>
                    setRejectionReason(event.target.value)
                  }
                  placeholder="Enter the reason for rejecting this invitation..."
                  maxLength={500}
                  required
                  disabled={processing}
                />

                <small className="text-muted">
                  {rejectionReason.length}/500 characters
                </small>

              </div>

              <button
                type="submit"
                className="btn btn-danger me-2"
                disabled={
                  processing || !rejectionReason.trim()
                }
              >
                {processing
                  ? "Processing..."
                  : "Confirm Rejection"}
              </button>

              <button
                type="button"
                className="btn btn-secondary"
                onClick={cancelReject}
                disabled={processing}
              >
                Cancel
              </button>

            </form>

          </div>

        )}

      </main>
    </>
  );
}
