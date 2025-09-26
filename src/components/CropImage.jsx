import React from 'react';
import { Leaf } from 'lucide-react';

/**
 * A reusable component for displaying crop images with consistent styling
 * @param {Object} props - Component props
 * @param {string} props.src - Image source URL
 * @param {string} props.alt - Image alt text
 * @param {string} props.className - Additional CSS classes
 * @param {string} props.containerClassName - Container CSS classes
 * @param {string} props.size - Predefined size (card, detail, thumbnail, cart)
 * @param {boolean} props.hoverable - Whether to show hover effects
 * @param {function} props.onClick - Click handler
 * @param {boolean} props.selected - Whether the image is selected (for thumbnails)
 */
export default function CropImage({ 
    src, 
    alt = 'Crop image', 
    className = '', 
    containerClassName = '',
    size = 'card',
    hoverable = false,
    onClick,
    selected = false 
}) {
    const getSizeClasses = () => {
        switch (size) {
            case 'card':
                return {
                    container: 'h-48',
                    image: 'w-full h-full object-contain'
                };
            case 'detail':
                return {
                    container: 'h-96',
                    image: 'w-full h-full object-contain'
                };
            case 'thumbnail':
                return {
                    container: 'aspect-square',
                    image: 'w-full h-full object-contain p-1'
                };
            case 'cart':
                return {
                    container: 'w-24 h-24',
                    image: 'w-full h-full object-contain'
                };
            case 'controller':
                return {
                    container: 'h-40',
                    image: 'w-full h-full object-contain'
                };
            default:
                return {
                    container: 'h-48',
                    image: 'w-full h-full object-contain'
                };
        }
    };

    const sizeClasses = getSizeClasses();
    
    const containerClasses = [
        'relative bg-gray-50 overflow-hidden',
        sizeClasses.container,
        hoverable && 'cursor-pointer hover:opacity-75 transition-opacity duration-200',
        size === 'thumbnail' && 'rounded border',
        size === 'thumbnail' && selected && 'border-green-500 border-2',
        size === 'thumbnail' && !selected && 'border-green-100',
        size === 'card' && 'rounded-lg',
        size === 'detail' && 'rounded-lg border border-green-100',
        size === 'cart' && 'rounded-md',
        size === 'controller' && 'rounded-t-2xl',
        containerClassName
    ].filter(Boolean).join(' ');

    const imageClasses = [
        sizeClasses.image,
        hoverable && size === 'card' && 'group-hover:scale-105 transition-transform duration-200',
        hoverable && size === 'controller' && 'group-hover:scale-110 transition-transform duration-300',
        className
    ].filter(Boolean).join(' ');

    const handleError = (e) => {
        e.target.src = '/placeholder-crop.svg';
    };

    return (
        <div 
            className={containerClasses}
            onClick={onClick}
        >
            {src ? (
                <>
                    <img
                        src={src}
                        alt={alt}
                        className={imageClasses}
                        onError={handleError}
                    />
                    {/* Hover overlay for card images */}
                    {hoverable && size === 'card' && (
                        <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
                    )}
                </>
            ) : (
                <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                    <Leaf className="w-12 h-12 text-gray-400" />
                </div>
            )}
        </div>
    );
}

// Export size constants for consistency
export const CROP_IMAGE_SIZES = {
    CARD: 'card',
    DETAIL: 'detail', 
    THUMBNAIL: 'thumbnail',
    CART: 'cart',
    CONTROLLER: 'controller'
};