import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getAlertById } from "../../api/weatherAlerts.js";

export default function WeatherAlertDetails() {
  const { id } = useParams();
  const [alert, setAlert] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    getAlertById(id).then((res) => setAlert(res.data));
  }, [id]);

  if (!alert) return <p>Loading...</p>;

  return (
    <div className="max-w-2xl mx-auto p-4">
      <h1>{alert.title}</h1>
      <p>{alert.description}</p>
      <p>Type: {alert.type}</p>
      <p>Date: {new Date(alert.date).toLocaleDateString()}</p>
      <button onClick={() => navigate("/alerts")}>Back</button>
    </div>
  );
}
