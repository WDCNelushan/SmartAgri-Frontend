import { Link } from "react-router-dom";
import { Calendar, Package, MapPin, CheckCircle, Clock, XCircle } from "lucide-react";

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
            case 'Approv': return <CheckCircle className="w-4 h-4" />;
            case 'reject': return <XCircle className="w-4 h-4" />;
            default: return <Clock className="w-4 h-4" />;
        }
    };

    return (
        <Link to={`/cropOverView/${props.crops.cropID}`} className="group"> 
            <div className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden transform group-hover:-translate-y-2 border border-gray-100 m-4 max-w-sm mx-auto">
                {/* Image Section */}
                <div className="relative overflow-hidden">
                    <img
                        src={props.crops.main_image && props.crops.main_image.length > 0 ? props.crops.main_image[0] : '/placeholder-crop.jpg'}
                        alt={props.crops.name}
                        className="w-full h-40 object-cover transition-transform duration-300 group-hover:scale-110"
                        onError={(e) => {
                            e.target.src = '/placeholder-crop.jpg';
                        }}
                    />
                    
                    <div className="absolute inset-0 bg-gradient-to-t from-green-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>

                {/* Content Section */}
                <div className="p-2">
                    <div className="mb-3">
                        <h3 className="text-lg font-bold text-gray-800 mb-1 line-clamp-1">{props.crops.name}</h3>
                    </div>

                    <div className="space-y-2">
                        {/* Quantity */}
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                                <Package className="w-4 h-4 text-green-400" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Quantity</p>
                                <p className="font-semibold text-gray-800">{props.crops.quantity} units</p>
                            </div>
                        </div>
                        {/* Expected Period */}
                        {props.crops.expectedPeriod && (
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                                    <Clock className="w-4 h-4 text-purple-600" />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Expected Period</p>
                                    <p className="font-semibold text-gray-800">{props.crops.expectedPeriod} days</p>
                                </div>
                            </div>
                        )}

                      
                    </div>
                </div>
            </div>
        </Link>
    );
}