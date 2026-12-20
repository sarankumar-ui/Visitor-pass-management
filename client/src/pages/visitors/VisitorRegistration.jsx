
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import VisitorForm from "../../components/forms/VisitorForm";
import { registerVisitor } from "../../services/visitorService";

import Navbar from "../../components/layout/Navbar";
import "./VisitorRegistration.css";

export default function VisitorRegistration() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleRegistration = async (formData) => {
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const data = await registerVisitor(formData);

      setMessage(data.message);

      setTimeout(() => {
        navigate("/dashboard");
      }, 1500);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Visitor registration failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />

      <main className="visitor-container">

        <h1>Visitor Registration</h1>

        <p>
          Please enter your details to register for a visitor pass.
        </p>

        {message && (
          <div className="success-message" role="status">
            {message}
          </div>
        )}

        {error && (
          <div className="error-message" role="alert">
            {error}
          </div>
        )}

        <VisitorForm
          onSubmit={handleRegistration}
          loading={loading}
        />

      </main>
    </>
  );
}
