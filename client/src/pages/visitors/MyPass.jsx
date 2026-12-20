
import { useEffect, useState } from "react";

import Navbar from "../../components/layout/Navbar";
import api from "../../services/api";

export default function MyPass() {
  const [passes, setPasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadPasses = async () => {
      try {
        const response = await api.get("/passes/my");

        setPasses(response.data.passes || []);

      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load digital pass"
        );

      } finally {
        setLoading(false);
      }
    };

    loadPasses();
  }, []);

  
  const downloadPDF = async (id) => {
    try {
      const response = await api.get(
        `/passes/download/${id}`,
        {
          responseType: "blob",
        }
      );

      const url = window.URL.createObjectURL(
        new Blob([response.data], {
          type: "application/pdf",
        })
      );

      const link = document.createElement("a");

      link.href = url;
      link.download = `visitor-pass-${id}.pdf`;

      document.body.appendChild(link);

      link.click();

      link.remove();

      window.URL.revokeObjectURL(url);

    } catch {
      setError("Unable to download visitor pass");
    }
  };

  return (
    <>
      <Navbar />

      <main className="container mt-4 mb-5">

        <h2 className="mb-4">
          My Digital Pass
        </h2>

        {loading && (
          <p>Loading digital passes...</p>
        )}

        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        {!loading && !error && passes.length === 0 && (
          <div className="alert alert-info">
            No approved visitor passes available yet.
          </div>
        )}

        <div className="row g-4">

          {passes.map((pass) => (

            <div
              className="col-md-6 col-lg-4"
              key={pass.id}
            >

              <div className="card shadow p-4 text-center">

                <h4>VISITFLOW</h4>

                <h5>Visitor Digital Pass</h5>

                
                {pass.qrCode ? (
                  <img
                    src={pass.qrCode}
                    alt="Visitor QR Code"
                    width="180"
                    height="180"
                    className="mx-auto my-3"
                  />
                ) : (
                  <p className="text-danger">
                    QR code is not available.
                  </p>
                )}

                <p>
                  <strong>Host:</strong>{" "}
                  {pass.appointment?.host?.name}
                </p>

                <p>
                  <strong>Date:</strong>{" "}
                  {pass.appointment?.visitDate
                    ? new Date(
                        pass.appointment.visitDate
                      ).toLocaleDateString()
                    : "N/A"}
                </p>

                <p>
                  <strong>Time:</strong>{" "}
                  {pass.appointment?.visitTime}
                </p>

                <p>
                  <strong>Status:</strong>{" "}
                  {pass.status}
                </p>

                <button
                  className="btn btn-primary"
                  onClick={() => downloadPDF(pass.id)}
                >
                  Download PDF Pass
                </button>

              </div>

            </div>

          ))}

        </div>

      </main>
    </>
  );
}
