import { Link } from "react-router-dom";

export default function CropCard({ crop }) {
  return (
    <div className="border rounded-lg overflow-hidden shadow-md">
      <img src={crop.image} alt={crop.name} className="w-full h-48 object-cover" />
      <div className="p-4">
        <h3 className="text-lg font-semibold">{crop.name}</h3>
        <p className="text-gray-600">{crop.description}</p>
        <Link to={`/crop/${crop.id}`} className="text-green-600 hover:underline">
          View Details
        </Link>
      </div>
    </div>
  );
}