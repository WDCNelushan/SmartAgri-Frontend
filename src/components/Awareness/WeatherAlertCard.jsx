export default function WeatherAlertCard({ alert, onDelete }) {
  return (
    <div className="bg-[#FEFAE0] border p-4 rounded-lg shadow mb-4">
      <h2 className="text-xl font-bold text-green-800">{alert.title}</h2>
      <p className="text-sm text-gray-600">Type: {alert.type}</p>
      <p className="mt-2">{alert.description}</p>
      <p className="text-xs text-gray-500 mt-2">
        Date: {new Date(alert.date).toLocaleDateString()}
      </p>
      <div className="flex gap-3 mt-3">
        <a href={`/alerts/${alert._id}`} className="text-blue-600 hover:underline">
          View
        </a>
        <a href={`/alerts/edit/${alert._id}`} className="text-yellow-600 hover:underline">
          Edit
        </a>
        <button
          onClick={() => onDelete(alert._id)}
          className="text-red-600 hover:underline"
        >
          Delete
        </button>
      </div>
    </div>
  );
}
