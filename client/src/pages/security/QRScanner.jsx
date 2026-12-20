
import { useState, useEffect, useCallback } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";

import Navbar from "../../components/layout/Navbar";
import api from "../../services/api";

export default function QRScanner() {
  const [action, setAction] = useState("check_in");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  
  const [scanKey, setScanKey] = useState(0);

  
  const processQR = useCallback(async (qrToken) => {
    try {
      setLoading(true);
      setError("");
      setMessage("");
      setResult(null);

      const response = await api.post("/check/process", {
        qrToken,
        action,
      });

      setMessage(response.data.message);
      setResult(response.data);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to verify visitor pass"
      );
    } finally {
      setLoading(false);
    }
  }, [action]);

  
  useEffect(() => {
    let scanner;
    let isMounted = true;

    
    let processing = false;

    const startScanner = () => {
      const reader = document.getElementById("qr-reader");

      if (!reader || !isMounted) return;

      scanner = new Html5QrcodeScanner(
        "qr-reader",
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        false
      );

      scanner.render(
        async (decodedText) => {

          
          if (!isMounted || processing) return;

          processing = true;

          try {
            await scanner.clear();
          } catch (err) {
            console.error("Scanner cleanup error:", err);
          }

          if (isMounted) {
            await processQR(decodedText);
          }
        },
        () => {}
      );
    };

    startScanner();

    return () => {
      isMounted = false;

      if (scanner) {
        scanner.clear().catch(() => {});
      }
    };

  }, [action, processQR, scanKey]);

  return (
    <>
      <Navbar />

      <main className="container mt-4 mb-5">
        <div className="card shadow p-4">

          <h2>Visitor QR Scanner</h2>

          <p className="text-muted">
            Scan the visitor's digital pass to record entry or exit.
          </p>

          
          <div className="mb-3">
            <label className="form-label">
              Select Action
            </label>

            <select
              className="form-select"
              value={action}
              onChange={(e) => {
                setAction(e.target.value);
                setMessage("");
                setError("");
                setResult(null);
              }}
              disabled={loading}
            >
              <option value="check_in">Check-In</option>
              <option value="check_out">Check-Out</option>
            </select>
          </div>

          
          <div className="border rounded p-3 mb-3">
            <div id="qr-reader"></div>
          </div>

          
          {loading && (
            <div className="alert alert-info">
              Processing visitor pass...
            </div>
          )}

          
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

          
          {result && (
            <div className="card bg-light p-3">
              <h5>Visitor Information</h5>

              <p>
                <strong>Name:</strong>{" "}
                {result.visitor?.name}
              </p>

              <p>
                <strong>Email:</strong>{" "}
                {result.visitor?.email}
              </p>

              <p>
                <strong>Phone:</strong>{" "}
                {result.visitor?.phone}
              </p>

              <p>
                <strong>Pass Status:</strong>{" "}
                {result.passStatus}
              </p>
            </div>
          )}

          
          <button
            className="btn btn-primary mt-3"
            disabled={loading}
            onClick={() => {
              setMessage("");
              setError("");
              setResult(null);
              setScanKey((previous) => previous + 1);
            }}
          >
            Scan Next Visitor
          </button>

        </div>
      </main>
    </>
  );
}
