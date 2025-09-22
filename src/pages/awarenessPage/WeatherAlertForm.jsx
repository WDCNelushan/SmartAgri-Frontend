import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { createAlert, updateAlert, getAlertById } from "../../api/weatherAlerts.js";

export default function WeatherAlertForm() {
  const [form, setForm] = useState({ title: "", description: "", type: "daily" });
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    if (id) {
      getAlertById(id).then((res) => setForm(res.data));
    }
  }, [id]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (id) await updateAlert(id, form);
    else await createAlert(form);
    navigate("/alerts");
  };

  return (
    <div className="max-w-2xl mx-auto p-4">
      <h1>{id ? "Edit Alert" : "Create Alert"}</h1>
      <form onSubmit={handleSubmit}>
        <input name="title" value={form.title} onChange={handleChange} placeholder="Title" required />
        <textarea name="description" value={form.description} onChange={handleChange} placeholder="Description" />
        <select name="type" value={form.type} onChange={handleChange}>
          <option value="daily">Daily</option>
          <option value="seasonal">Seasonal</option>
        </select>
        <button type="submit">{id ? "Update" : "Create"}</button>
      </form>
    </div>
  );
}
