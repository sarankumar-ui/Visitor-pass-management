import { useEffect, useState } from "react";
import Navbar from "../../components/layout/Navbar";
import api from "../../services/api";

export default function VisitorList() {
  const [visitors, setVisitors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchVisitors = async () => {
      try {
        const response = await api.get("/visitors");
        setVisitors(response.data.visitors || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load visitor records"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchVisitors();
  }, []);

  const filteredVisitors = visitors.filter((visitor) =>
    [
      visitor.name,
      visitor.email,
      visitor.phone,
      visitor.organization,
    ]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <>
      <Navbar />

      <main className="container mt-4">
        <h2>Visitor Records</h2>

        <input
          className="form-control my-3"
          placeholder="Search visitors..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {loading && <p>Loading visitors...</p>}

        {error && (
          <div className="alert alert-danger">{error}</div>
        )}

        {!loading && !error && (
          <div className="table-responsive">
            <table className="table table-bordered table-striped">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Organization</th>
                  <th>Host</th>
                  <th>Purpose</th>
                </tr>
              </thead>

              <tbody>
                {filteredVisitors.map((visitor) => (
                  <tr key={visitor._id}>
                    <td>{visitor.name}</td>
                    <td>{visitor.email}</td>
                    <td>{visitor.phone}</td>
                    <td>{visitor.organization}</td>
                    <td>{visitor.hostName}</td>
                    <td>{visitor.purpose}</td>
                  </tr>
                ))}

                {filteredVisitors.length === 0 && (
                  <tr>
                    <td colSpan="6" className="text-center">
                      No visitors found.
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