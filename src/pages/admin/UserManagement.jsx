
import { useEffect, useState } from "react";

import api from "../../services/api";
import Navbar from "../../components/layout/Navbar";

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "host",
  });

  
  useEffect(() => {
    let isMounted = true;

    const fetchUsers = async () => {
      try {
        const response = await api.get("/user/");

        if (isMounted) {
          setUsers(response.data.users || []);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
            "Unable to load users"
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchUsers();

    return () => {
      isMounted = false;
    };
  }, []);

  
  const loadUsers = async () => {
    try {
      const response = await api.get("/user/");
      setUsers(response.data.users || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load users"
      );
    }
  };

  
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    try {
      const response = await api.post(
        "/user/staff",
        form
      );

      setMessage(response.data.message);

      setForm({
        name: "",
        email: "",
        password: "",
        role: "host",
      });

      await loadUsers();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to create staff account"
      );
    }
  };

  return (
    <>
      <Navbar />

      <main className="container mt-4 mb-5">

        <h2 className="mb-4">User Management</h2>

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

        <div className="card shadow p-4 mb-4">

          <h4>Create Staff Account</h4>

          <form onSubmit={handleSubmit}>

            <div className="mb-3">
              <label className="form-label">
                Full Name
              </label>

              <input
                className="form-control"
                name="name"
                value={form.name}
                onChange={handleChange}
                maxLength={100}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">
                Email
              </label>

              <input
                type="email"
                className="form-control"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">
                Password
              </label>

              <input
                type="password"
                className="form-control"
                name="password"
                value={form.password}
                onChange={handleChange}
                minLength={8}
                maxLength={72}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">
                Role
              </label>

              <select
                className="form-select"
                name="role"
                value={form.role}
                onChange={handleChange}
              >
                <option value="host">Host</option>
                <option value="security">Security</option>
              </select>
            </div>

            <button className="btn btn-primary">
              Create Staff
            </button>

          </form>
        </div>

        <div className="card shadow p-4">

          <h4>Organization Users</h4>

          {loading ? (
            <p>Loading users...</p>
          ) : (
            <div className="table-responsive">

              <table className="table table-bordered">

                <thead className="table-dark">
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {users.length > 0 ? (
                    users.map((user) => (
                      <tr key={user._id}>
                        <td>{user.name}</td>
                        <td>{user.email}</td>
                        <td>{user.role}</td>
                        <td>
                          {user.active ? "Active" : "Inactive"}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="text-center">
                        No users found
                      </td>
                    </tr>
                  )}
                </tbody>

              </table>

            </div>
          )}

        </div>
      </main>
    </>
  );
}
