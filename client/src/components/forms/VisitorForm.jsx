

import { useEffect, useState } from "react";

export default function VisitorForm({ onSubmit, loading }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    organization: "",
    hostName: "",
    purpose: "",
  });

  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState("");

  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  
  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
    ];

    if (!allowedTypes.includes(file.type)) {
      alert("Only JPG and PNG images are allowed.");
      event.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("Photo size must be less than 2 MB.");
      event.target.value = "";
      return;
    }

    setPhoto(file);

    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!photo) {
      alert("Please select a visitor photo.");
      return;
    }

    const formData = new FormData();

    Object.entries(form).forEach(([key, value]) => {
      formData.append(key, value);
    });

    formData.append("photo", photo);

    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="visitor-form">

      <h2>Visitor Details</h2>

      <label htmlFor="visitor-name">Full Name</label>
      <input
        id="visitor-name"
        name="name"
        value={form.name}
        onChange={handleChange}
        required
      />

      <label htmlFor="visitor-email">Email</label>
      <input
        id="visitor-email"
        type="email"
        name="email"
        value={form.email}
        onChange={handleChange}
        required
      />

      <label htmlFor="visitor-phone">Phone</label>
      <input
        id="visitor-phone"
        name="phone"
        value={form.phone}
        onChange={handleChange}
        required
      />

      <label htmlFor="visitor-organization">
        Organization
      </label>
      <input
        id="visitor-organization"
        name="organization"
        value={form.organization}
        onChange={handleChange}
        required
      />

      <label htmlFor="visitor-host">Person to Visit</label>
      <input
        id="visitor-host"
        name="hostName"
        value={form.hostName}
        onChange={handleChange}
        required
      />

      <label htmlFor="visitor-purpose">
        Purpose of Visit
      </label>
      <textarea
        id="visitor-purpose"
        name="purpose"
        value={form.purpose}
        onChange={handleChange}
        required
      />

      <label htmlFor="visitor-photo">
        Choose Visitor Photo
      </label>

      <input
        id="visitor-photo"
        type="file"
        name="photo"
        accept=".jpg,.jpeg,.png,image/jpeg,image/png"
        onChange={handlePhotoChange}
        required
      />

      {preview && (
        <div className="my-3">
          <p>Selected Photo Preview:</p>

          <img
            src={preview}
            alt="Selected visitor"
            width="140"
            height="140"
            style={{
              objectFit: "cover",
              borderRadius: "8px",
            }}
          />
        </div>
      )}

      <button type="submit" disabled={loading}>
        {loading ? "Registering..." : "Register Visitor"}
      </button>

    </form>
  );
}
