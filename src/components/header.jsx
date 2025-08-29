import { Link, Routes, Route } from 'react-router-dom';
export default function Header() {
  return (
    <>
      <header className="bg-white w-full h-[70px] relative flex justify-center items-center shadow-sm">
        <div className='h-full items-center justify-evenly w-[600px] hidden lg:flex'>
          <Link 
            to="/" 
            className='text-green-800 hover:text-green-600 font-medium transition-colors duration-200'
          >
            Home
          </Link>
          <Link 
            to="/products" 
            className='text-green-800 hover:text-green-600 font-medium transition-colors duration-200'
          >
            Products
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
          <Link 
            to="/login" 
            className='text-green-800 hover:text-green-600 font-medium transition-colors duration-200'
          >
            Login
          </Link>
        </div>
      </header>   
    </>
  );
}
