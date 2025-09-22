import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAlerts, deleteAlert } from "../../api/weatherAlerts.js";
import WeatherAlertCard from "../../components/Awareness/WeatherAlertCard.jsx";
import SearchWeatherAlert from "../../components/Awareness/SearchWeatherAlert.jsx";

export default function WeatherAlerts() {
  const [alerts, setAlerts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    loadAlerts();
  }, []);

  const loadAlerts = async () => {
    const res = await getAlerts();
    setAlerts(res.data);
  };

  const handleDelete = async (id) => {
    await deleteAlert(id);
    loadAlerts();
  };

  const filteredAlerts = alerts.filter((a) =>
    a.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-3xl mx-auto p-4">
      <h1 className="text-3xl font-bold mb-4">Weather Alerts</h1>

      <SearchWeatherAlert searchTerm={searchTerm} setSearchTerm={setSearchTerm} />

      <button onClick={() => navigate("/alerts/new")}>+ Create Alert</button>

      {filteredAlerts.map((alert) => (
        <WeatherAlertCard
          key={alert._id}
          alert={alert}
          onDelete={handleDelete}
          onEdit={(a) => navigate(`/alerts/edit/${a._id}`)}
        />
      ))}
    </div>
  );
}
