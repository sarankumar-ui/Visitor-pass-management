
import { useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";

import api from "../../services/api";
import Navbar from "../../components/layout/Navbar";
import { useAuth } from "../../context/useAuth";

export default function CheckLogs() {
  const { user, loading: authLoading } = useAuth();

  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  
  const [actionFilter, setActionFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");

  const role = user?.role?.toLowerCase();

  const canViewLogs =
    role === "admin" || role === "security";

  
  useEffect(() => {
    if (authLoading || !user || !canViewLogs) {
      return;
    }

    let cancelled = false;

    const fetchLogs = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/check/logs");

        if (!cancelled) {
          setLogs(response.data.logs || []);
        }

      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
            "Unable to retrieve check logs"
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchLogs();

    return () => {
      cancelled = true;
    };
  }, [authLoading, user, canViewLogs]);

  
  const filteredLogs = useMemo(() => {
    const term = search.trim().toLowerCase();

    return logs.filter((log) => {
      const matchesSearch =
        !term ||
        [
          log.visitor?.name,
          log.visitor?.email,
          log.action,
          log.action === "check_in"
            ? "Check-In"
            : "Check-Out",
          log.performedBy?.name,
        ]
          .filter(Boolean)
          .some((value) =>
            String(value).toLowerCase().includes(term)
          );

      const matchesAction =
        !actionFilter ||
        log.action === actionFilter;

      const date = log.timestamp
        ? new Date(log.timestamp)
        : null;

      const localDate =
        !date || Number.isNaN(date.getTime())
          ? ""
          : [
              date.getFullYear(),
              String(date.getMonth() + 1).padStart(2, "0"),
              String(date.getDate()).padStart(2, "0"),
            ].join("-");

      const matchesDate =
        !dateFilter || localDate === dateFilter;

      return (
        matchesSearch &&
        matchesAction &&
        matchesDate
      );
    });
  }, [logs, search, actionFilter, dateFilter]);

  
  const exportCSV = () => {
    const headers = [
      "Visitor Name",
      "Email",
      "Action",
      "Performed By",
      "Date and Time",
    ];

    const rows = filteredLogs.map((log) => [
      log.visitor?.name || "",
      log.visitor?.email || "",
      log.action === "check_in"
        ? "Check-In"
        : log.action === "check_out"
          ? "Check-Out"
          : log.action || "",
      log.performedBy?.name || "",
      log.timestamp
        ? new Date(log.timestamp).toLocaleString()
        : "",
    ]);

    
    const escapeCSV = (value) => {
      let text = String(value ?? "");

      if (/^\s*[=+\-@]/.test(text)) {
        text = "'" + text;
      }

      return `"${text.replace(/"/g, '""')}"`;
    };

    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCSV).join(","))
      .join("\r\n");

    const blob = new Blob(["\uFEFF", csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "visitor-check-logs.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  
  if (authLoading) {
    return <p>Checking account...</p>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!canViewLogs) {
    return <Navigate to="/unauthorized" replace />;
  }

  return (
    <>
      <Navbar />

      <main className="container mt-4 mb-5">
        <h2 className="mb-4">
          Visitor Check-In / Check-Out Logs
        </h2>

        
        <input
          type="text"
          className="form-control mb-3"
          placeholder="Search by visitor name, email, action or staff"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        
        <div className="row mb-3">

          
          <div className="col-md-4 mb-2">
            <label className="form-label">
              Filter by Action
            </label>

            <select
              className="form-select"
              value={actionFilter}
              onChange={(e) =>
                setActionFilter(e.target.value)
              }
            >
              <option value="">All Actions</option>
              <option value="check_in">Check-In</option>
              <option value="check_out">Check-Out</option>
            </select>
          </div>

          
          <div className="col-md-4 mb-2">
            <label className="form-label">
              Filter by Date
            </label>

            <input
              type="date"
              className="form-control"
              value={dateFilter}
              onChange={(e) =>
                setDateFilter(e.target.value)
              }
            />
          </div>

          
          <div className="col-md-4 mb-2 d-flex align-items-end">
            <button
              className="btn btn-success w-100"
              onClick={exportCSV}
              disabled={
                loading ||
                Boolean(error) ||
                filteredLogs.length === 0
              }
            >
              Export CSV
            </button>
          </div>

        </div>

        
        <button
          className="btn btn-outline-secondary mb-3"
          onClick={() => {
            setSearch("");
            setActionFilter("");
            setDateFilter("");
          }}
        >
          Clear Filters
        </button>

        
        {!loading && !error && (
          <p className="text-muted">
            Showing {filteredLogs.length} of {logs.length} records
          </p>
        )}

        
        {loading && <p>Loading logs...</p>}

        
        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        
        {!loading && !error && (
          <div className="table-responsive">
            <table className="table table-bordered table-hover">

              <thead className="table-light">
                <tr>
                  <th>Visitor Name</th>
                  <th>Email</th>
                  <th>Action</th>
                  <th>Performed By</th>
                  <th>Date & Time</th>
                </tr>
              </thead>

              <tbody>
                {filteredLogs.map((log) => (
                  <tr key={log._id}>

                    <td>
                      {log.visitor?.name || "N/A"}
                    </td>

                    <td>
                      {log.visitor?.email || "N/A"}
                    </td>

                    <td>
                      <span
                        className={`badge ${
                          log.action === "check_in"
                            ? "bg-success"
                            : log.action === "check_out"
                              ? "bg-danger"
                              : "bg-secondary"
                        }`}
                      >
                        {log.action === "check_in"
                          ? "Check-In"
                          : log.action === "check_out"
                            ? "Check-Out"
                            : log.action || "N/A"}
                      </span>
                    </td>

                    <td>
                      {log.performedBy?.name || "N/A"}
                    </td>

                    <td>
                      {log.timestamp
                        ? new Date(
                            log.timestamp
                          ).toLocaleString()
                        : "N/A"}
                    </td>

                  </tr>
                ))}

                {filteredLogs.length === 0 && (
                  <tr>
                    <td colSpan="5" className="text-center">
                      No records found.
                    </td>
                  </tr>
                )}

              </tbody>
            </table>
          </div>
        )}

      </main>
    </>
  );
}
