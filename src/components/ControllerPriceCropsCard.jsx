import { Link } from "react-router-dom";

export default function CropCard(props) {
    const { controlPrice } = props;
    
    if (!controlPrice) {
        return null;
    }

    const formatPrice = (price) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'LKR',
            minimumFractionDigits: 2
        }).format(price);
    };

    return (
        <Link to={`/farmer/addCropForm/${controlPrice.ControlPriceID}`} state={{ controlPrice }} className="group"> 
            <div className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden transform group-hover:-translate-y-2 border border-gray-100 m-4 max-w-sm mx-auto">
                {/* Image Section */}
                <div className="relative overflow-hidden">
                    <img
                        src={controlPrice.ControlPriceCropImage || '/placeholder-crop.svg'}
                        alt={controlPrice.ControlPriceCropName}
                        className="w-full h-40 object-cover transition-transform duration-300 group-hover:scale-110"
                        onError={(e) => {
                            e.target.src = '/placeholder-crop.svg';
                        }}
                    />   
                </div>

                {/* Content Section */}
                <div className="p-4">
                    <div className="mb-3">
                        <h3 className="text-lg font-bold text-gray-800 mb-1 line-clamp-1">{controlPrice.ControlPriceCropName}</h3>
                        <p className="text-sm text-gray-500">ID: {controlPrice.ControlPriceID}</p>
                    </div>

                    <div className="space-y-3">
                        {/* Control Price */}
                        <div className="flex items-center gap-3">
                            
                            <div>
                                <p className="text-sm text-gray-500">Control Price</p>
                                <p className="font-semibold text-gray-800 text-lg">
                                    LKR. {controlPrice.ControlPrice.toLocaleString()}
                                    <span className="text-sm font-normal text-gray-600 ml-1">per kg</span>
                                </p>
                            </div>
                        </div>

                        
                    </div>

                    {/* Action Button */}
                    <div className="mt-4 pt-4 border-t border-gray-100">
                        <button className="w-full bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg font-medium transition-colors duration-200 flex items-center justify-center gap-2">
                            Sell Crop
                        </button>
                    </div>
                </div>
            </div>
        </Link>
    );
}