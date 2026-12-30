
import { useEffect, useState } from "react";
import { api } from "../services/api";

const initialForm = {
  owner_name: "",
  business_name: "",
  business_category: "",
  business_location: "",
  business_description: "",
  business_start_date: "",
};

function BusinessProfile() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        const data = await api.getBusinessProfile();

        if (active && data) {
          setForm({
            owner_name: data.owner_name || "",
            business_name: data.business_name || "",
            business_category: data.business_category || "",
            business_location: data.business_location || "",
            business_description: data.business_description || "",
            business_start_date: data.business_start_date || "",
          });
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load business profile.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const payload = {
        ...form,
        owner_name: form.owner_name.trim(),
        business_name: form.business_name.trim(),
        business_category: form.business_category.trim(),
        business_location: form.business_location.trim() || null,
        business_description: form.business_description.trim() || null,
        business_start_date: form.business_start_date || null,
      };

      const saved = await api.saveBusinessProfile(payload);

      setForm({
        owner_name: saved.owner_name || "",
        business_name: saved.business_name || "",
        business_category: saved.business_category || "",
        business_location: saved.business_location || "",
        business_description: saved.business_description || "",
        business_start_date: saved.business_start_date || "",
      });

      setMessage("Your business profile has been saved successfully.");
    } catch (err) {
      setError(err.message || "Unable to save your profile.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="page-container">Loading business profile...</div>;
  }

  return (
    <div className="page-container profile-page">
      <header className="page-header">
        <p className="page-eyebrow">YOUR BUSINESS</p>
        <h1>Business Profile</h1>
        <p>
          Tell SakhiBiz a little about your business so it can
          provide more relevant insights and suggestions.
        </p>
      </header>

      {error && <div className="page-alert page-alert-error">{error}</div>}
      {message && <div className="page-alert page-alert-success">{message}</div>}

      <form className="profile-form" onSubmit={handleSubmit}>
        <div className="profile-form-heading">
          <div>
            <h2>Business Information</h2>
            <p>Fields marked with * are required.</p>
          </div>
          <span className="profile-form-icon">✦</span>
        </div>

        <div className="profile-form-grid">
          <label className="profile-field">
            Owner's Name *
            <input
              name="owner_name"
              value={form.owner_name}
              onChange={handleChange}
              placeholder="Enter your name"
              maxLength={100}
              required
            />
          </label>

          <label className="profile-field">
            Business Name *
            <input
              name="business_name"
              value={form.business_name}
              onChange={handleChange}
              placeholder="e.g. Maya's Boutique"
              maxLength={150}
              required
            />
          </label>

          <label className="profile-field">
            Business Category *
            <select
              name="business_category"
              value={form.business_category}
              onChange={handleChange}
              required
            >
              <option value="">Select a category</option>
              <option value="Clothing and Fashion">Clothing and Fashion</option>
              <option value="Food and Beverages">Food and Beverages</option>
              <option value="Beauty and Personal Care">Beauty and Personal Care</option>
              <option value="Handicrafts">Handicrafts</option>
              <option value="Retail and Trading">Retail and Trading</option>
              <option value="Agriculture">Agriculture</option>
              <option value="Services">Services</option>
              <option value="Other">Other</option>
            </select>
          </label>

          <label className="profile-field">
            Business Location
            <input
              name="business_location"
              value={form.business_location}
              onChange={handleChange}
              placeholder="City, district or village"
              maxLength={200}
            />
          </label>

          <label className="profile-field">
            Business Starting Date
            <input
              type="date"
              name="business_start_date"
              value={form.business_start_date}
              onChange={handleChange}
            />
          </label>

          <label className="profile-field profile-field-full">
            About Your Business
            <textarea
              name="business_description"
              value={form.business_description}
              onChange={handleChange}
              placeholder="Briefly describe what you sell or what service you provide..."
              rows={5}
              maxLength={1000}
            />
          </label>
        </div>

        <div className="profile-form-footer">
          <p>Your information is stored in your local SakhiBiz database.</p>
          <button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save Business Profile"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default BusinessProfile;