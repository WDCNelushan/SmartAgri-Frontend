import { Link } from "react-router-dom";
import CropImage, { CROP_IMAGE_SIZES } from './CropImage';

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
            <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 border border-gray-200 m-3 max-w-sm overflow-hidden">
                {/* Image */}
                <CropImage
                    src={props.crops.main_image}
                    alt={props.crops.name}
                    size={CROP_IMAGE_SIZES.CARD}
                    hoverable={true}
                />

                {/* Content */}
                <div className="p-3">
                    {/* Title */}
                    <h3 className="text-base font-semibold text-gray-900 mb-1 truncate">{props.crops.name}</h3>
                    
                    {/* Farmer */}
                    {(props.crops.farmerName || props.crops.farmer) && (
                        <p className="text-xs text-green-600 mb-2 truncate">
                            By: {props.crops.farmerName || props.crops.farmer}
                        </p>
                    )}
                    
                    {/* Details in one line */}
                    <div className="flex justify-between text-xs text-gray-600 mb-2">
                        <span>{props.crops.quantity} Kg</span>
                        {props.crops.expectedPeriod && (
                            <span>{props.crops.expectedPeriod} days</span>
                        )}
                    </div>
                    
                    {/* Price */}
                    {props.crops.price && (
                        <div className="border-t pt-2">
                            <p className="text-lg font-bold text-green-600">
                                LKR {props.crops.price.toLocaleString()}/kg
                            </p>
                            {props.crops.ControlPrice && (
                                <p className="text-xs text-red-500">
                                    Control: LKR {props.crops.ControlPrice.toLocaleString()}/kg
                                </p>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </Link>
    );
}