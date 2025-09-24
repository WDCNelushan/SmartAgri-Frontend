import { Link } from "react-router-dom";

export default function CropCard(props) {
    const getStateColor = (state) => {
        switch(state) {
            case 'Approv': return 'text-green-600 bg-green-100';
            case 'reject': return 'text-red-600 bg-red-100';
            default: return 'text-yellow-600 bg-yellow-100';
        }
    };

    const getStateIcon = (state) => {
        switch(state) {
            case 'Approv': return '✓';
            case 'reject': return '✗';
            default: return '⏳';
        }
    };

    return (
        <Link to={`/cropOverView/${props.crops.cropID}`} className="group"> 
            <div className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden transform group-hover:-translate-y-2 border border-gray-100 m-4 max-w-sm mx-auto">
                {/* Image Section */}
                <div className="relative overflow-hidden">
                    <img
                        src={props.crops.main_image || '/placeholder-crop.svg'}
                        alt={props.crops.name}
                        className="w-full h-40 object-cover transition-transform duration-300 group-hover:scale-110"
                        onError={(e) => {
                            e.target.src = '/placeholder-crop.svg';
                        }}
                    />
                    
                    <div className="absolute inset-0 bg-gradient-to-t from-green-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>

                {/* Content Section */}
                <div className="p-3">
                    <div className="mb-2">
                        <h3 className="text-lg font-bold text-gray-800 mb-2 line-clamp-1">{props.crops.name}</h3>
                        
                        {/* Farmer Name */}
                        {props.crops.farmerName && (
                            <div className="flex items-center mb-2">
                                <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full font-medium">
                                    Farmer name: {props.crops.farmerName}
                                </span>
                            </div>
                        )}
                        
                        {/* Alternative: Display farmer name without icon if you prefer */}
                        {props.crops.farmer && !props.crops.farmerName && (
                            <p className="text-sm text-gray-600 mb-2">
                                By: <span className="font-semibold text-green-600">{props.crops.farmer}</span>
                            </p>
                        )}
                        
                        {/* Quantity */}
                        <p className="text-sm text-gray-500 mb-1">Quantity: <span className="font-semibold text-gray-800">{props.crops.quantity} units</span></p>
                        
                        {/* Price and Expected Period - Horizontal Layout */}
                        <div className="flex justify-between items-center">
                            {/* Price */}
                            {props.crops.price && (
                                <div>
                                    <p className="text-sm text-gray-500">Price</p>
                                    <p className="font-semibold text-gray-800">LKR {props.crops.price.toLocaleString()}</p>
                                    {/* Control Price - smaller and secondary */}
                                    <p className="text-xs text-red-500">
                                        Control Price: {props.crops.ControlPrice ? `LKR ${props.crops.ControlPrice.toLocaleString()}` : 'N/A'}
                                    </p>
                                </div>
                            )}

                            {/* Expected Period */}
                            {props.crops.expectedPeriod && (
                                <div className="text-right">
                                    <p className="text-sm text-gray-500">Period</p>
                                    <p className="font-semibold text-gray-800">{props.crops.expectedPeriod} days</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </Link>
    );
}