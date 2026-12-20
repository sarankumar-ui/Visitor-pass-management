
import { useEffect, useState } from "react";
import api from "../../services/api";
import Navbar from "../../components/layout/Navbar";

export default function VisitorList() {
  const [visitors, setVisitors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchVisitors = async () => {
      try {
        const response = await api.get("/visitors");
        setVisitors(response.data.visitors || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load visitors"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchVisitors();
  }, []);

  return (
    <>
      <Navbar />

      <main className="container mt-4">
        <div className="d-flex justify-content-between mb-4">
          <h2>Visitor Records</h2>

          <span className="badge bg-primary fs-6">
            Total: {visitors.length}
          </span>
        </div>

        {loading && <p>Loading visitors...</p>}

        {error && (
          <div className="alert alert-danger">{error}</div>
        )}

        {!loading && !error && visitors.length === 0 && (
          <div className="alert alert-info">
            No visitors registered yet.
          </div>
        )}

        {!loading && visitors.length > 0 && (
          <div className="table-responsive">
            <table className="table table-bordered table-hover">
              <thead className="table-dark">
                <tr>
                  <th>Photo</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Organization</th>
                  <th>Person to Visit</th>
                  <th>Purpose</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {visitors.map((visitor) => (
                  <tr key={visitor._id}>
                    <td>
                      <img
                        src={`http://localhost:4000${visitor.photo}`}
                        alt={visitor.name}
                        width="50"
                        height="50"
                        style={{
                          objectFit: "cover",
                          borderRadius: "50%",
                        }}
                      />
                    </td>

                    <td>{visitor.name}</td>
                    <td>{visitor.email}</td>
                    <td>{visitor.phone}</td>
                    <td>{visitor.organization}</td>
                    <td>{visitor.hostName}</td>
                    <td>{visitor.purpose}</td>

                    <td>
                      {new Date(
                        visitor.createdAt
                      ).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </>
  );
}
