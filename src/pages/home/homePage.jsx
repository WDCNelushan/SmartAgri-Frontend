import Footer from "../../components/footer";
import Header from "../../components/header";
import { Link, Routes, Route } from 'react-router-dom';
import { Leaf, ShoppingCart, Truck, Users } from 'lucide-react';
import Crop from "./crop";
import { CropOverView } from "./cropOverView";
import logoImg from '/Logo.png';

export default function HomePage() {
  return (
    <div className='min-h-screen w-full'>
      <Header/>

      <div className='w-full min-h-[calc(100vh-140px)] bg-gradient-to-b from-green-50 to-white'>

        <Routes>
          <Route path="/crop" element={<Crop />} />
          <Route path="/cropOverView/:cropId" element={<CropOverView />} />
          <Route path="/" element={
            <div>
              {/* Hero Section */}
              <section className="py-20 px-4">
                <div className="max-w-6xl mx-auto text-center">
                  <div className="flex justify-center mb-6">
                    <img 
                      src={logoImg} 
                      alt="SmartAgri Logo" 
                      className="w-60 h-60 object-contain"
                    />
                  </div>
                  <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
                    Your trusted partner in modern agricultural solutions. Quality products for sustainable farming.
                  </p>
                  <div className="space-x-4">
                    <button className="bg-green-800 hover:bg-green-700 text-white px-8 py-3 rounded-lg font-medium transition-colors duration-200">
                      Shop Now
                    </button>
                    <button className="border-2 border-green-800 text-green-800 hover:bg-green-800 hover:text-white px-8 py-3 rounded-lg font-medium transition-all duration-200">
                      Learn More
                    </button>
                  </div>
                </div>
              </section>

              {/* Features Section */}
              <section className="py-16 px-4 bg-white">
                <div className="max-w-6xl mx-auto">
                  <h2 className="text-3xl font-bold text-center text-green-800 mb-12">Why Choose SmartAgri?</h2>
                  <div className="grid md:grid-cols-3 gap-8">
                    
                    <div className="text-center p-6 rounded-lg border border-green-100 hover:shadow-lg transition-shadow duration-200">
                      <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <ShoppingCart className="w-6 h-6 text-green-800" />
                      </div>
                      <h3 className="text-xl font-semibold text-green-800 mb-3">Quality Products</h3>
                      <p className="text-gray-600">Premium agricultural products sourced from trusted suppliers worldwide.</p>
                    </div>

                    <div className="text-center p-6 rounded-lg border border-green-100 hover:shadow-lg transition-shadow duration-200">
                      <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Truck className="w-6 h-6 text-green-800" />
                      </div>
                      <h3 className="text-xl font-semibold text-green-800 mb-3">Fast Delivery</h3>
                      <p className="text-gray-600">Quick and reliable delivery to ensure your farming operations never stop.</p>
                    </div>

                    <div className="text-center p-6 rounded-lg border border-green-100 hover:shadow-lg transition-shadow duration-200">
                      <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Users className="w-6 h-6 text-green-800" />
                      </div>
                      <h3 className="text-xl font-semibold text-green-800 mb-3">Expert Support</h3>
                      <p className="text-gray-600">24/7 customer support from agricultural experts to guide your decisions.</p>
                    </div>
                  </div>
                </div>
              </section>

              {/* CTA Section */}
              <section className="py-16 px-4 bg-green-50">
                <div className="max-w-4xl mx-auto text-center">
                  <h2 className="text-3xl font-bold text-green-800 mb-4">Ready to Transform Your Farm?</h2>
                  <p className="text-lg text-gray-600 mb-8">
                    Join thousands of farmers who trust SmartAgri for their agricultural needs.
                  </p>
                  <button className="bg-green-800 hover:bg-green-700 text-white px-8 py-3 rounded-lg font-medium transition-colors duration-200">
                    Get Started Today
                  </button>
                </div>
              </section>
            </div>
          } />
        </Routes>

        

      </div>
      
      <Footer/>
    </div>
  );
}