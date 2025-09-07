import { useParams } from 'react-router-dom';

export function CropOverView() {
    const { cropId } = useParams();
    
    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold text-green-800 mb-4">Crop Overview</h1>
            <p className="text-gray-600">Displaying details for Crop ID: {cropId}</p>
            {/* Add your crop details content here */}
        </div>
    )
}