import { Link, Routes, Route } from 'react-router-dom';
import logoImg from '/Logo.png';

export default function Header() {
  return (
    <>
      <header className="bg-white w-full h-[70px] relative flex items-center shadow-sm px-4 lg:px-8">
        {/* Logo Section */}
        <div className="flex items-center">
          <Link to="/" className="flex items-center">
            <img 
              src={logoImg} 
              alt="SmartAgri Logo" 
              className="h-16 w-auto object-contain ml-50"
              onError={(e) => {
                console.log('Logo failed to load:', e.target.src);
                e.target.style.display = 'none';
              }}
              onLoad={() => console.log('Logo loaded successfully')}
            />
          </Link>
        </div>

        {/* Navigation Links  */}
        <div className='flex-1 flex justify-center'>
          <div className='h-full items-center justify-evenly w-[600px] hidden lg:flex'>
          <Link 
            to="/" 
            className='text-green-800 hover:text-green-600 font-medium transition-colors duration-200'
          >
            Home
          </Link>
          <Link 
            to="/crop" 
            className='text-green-800 hover:text-green-600 font-medium transition-colors duration-200'
          >
            Products
          </Link>
          <Link 
            to="/Awareness" 
            className='text-green-800 hover:text-green-600 font-medium transition-colors duration-200'
          >
            Awareness
          </Link>
          <Link 
            to="/about" 
            className='text-green-800 hover:text-green-600 font-medium transition-colors duration-200'
          >
            About Us
          </Link>
          <Link 
            to="/contact" 
            className='text-green-800 hover:text-green-600 font-medium transition-colors duration-200'
          >
            Contact Us
          </Link>
          <Link 
            to="/cart" 
            className='text-green-800 hover:text-green-600 font-medium transition-colors duration-200'
          >
            Cart
          </Link>
        </div>
        </div>

        {/* Login and Signup Buttons */}
        <div className="flex items-center space-x-4">
          <Link 
            to="/login" 
            className='text-green-800 hover:text-green-600 font-medium transition-colors duration-200 px-4 py-2 border border-green-800 rounded-md hover:bg-green-50'
          >
            Login
          </Link>
          <Link 
            to="/register" 
            className='bg-green-800 text-white hover:bg-green-700 font-medium transition-colors duration-200 px-4 py-2 rounded-md'
          >
            Sign Up
          </Link>
        </div>
      </header>   
    </>
  );
}
