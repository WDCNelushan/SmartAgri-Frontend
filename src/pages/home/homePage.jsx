import Footer from "../../components/footer";
import Header from "../../components/header";
import { Link, Routes, Route } from 'react-router-dom';
import { 
  Leaf, 
  ShoppingCart, 
  Truck, 
  Users, 
  TrendingUp, 
  Shield, 
  Clock, 
  Star,
  ArrowRight,
  CheckCircle,
  Mail
} from 'lucide-react';
import Crop from "./crop";
import CropOverView from "./cropOverView";
import logoImg from '/Logo.png';
import './homePage.css';

export default function HomePage() {
  return (
    <div className='min-h-screen w-full'>
      <Header/>

      <div className='w-full min-h-[calc(100vh-70px)] pt-[70px]'>

        <Routes>
          <Route path="/crop" element={<Crop />} />
          <Route path="/cropOverView/:cropId" element={<CropOverView />} />
          <Route path="/" element={
            <div>
              {/* Hero Section */}
              <section className="relative min-h-[80vh] flex items-center">
                <div 
                  className="absolute inset-0 bg-cover bg-center bg-no-repeat hero-background"
                  style={{
                    backgroundImage: "url('/images/homeImage/001.jpg')",
                    backgroundSize: 'cover',
                    backgroundPosition: 'center'
                  }}
                >
                  <div className="absolute inset-0 gradient-overlay"></div>
                </div>
                
                <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="max-w-3xl">
                    <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight heading-primary">
                      <span className="text-green-400 font-extrabold">SmartAgri</span> - Premium Agricultural Solutions for 
                      <span className="text-green-400"> Sri Lanka</span>
                    </h1>
                    <p className="text-xl text-gray-200 mb-8 max-w-2xl">
                      <span className="font-semibold text-green-300">SmartAgri</span> empowers farmers with cutting-edge agricultural products, scientific expertise, 
                      and sustainable farming solutions. From seeds to harvest, we're your trusted partner.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4">
                      <Link 
                        to="/crop" 
                        className="inline-flex items-center justify-center btn-primary text-white px-8 py-4 rounded-lg font-semibold text-lg focus-professional"
                      >
                        Explore Products
                        <ArrowRight className="ml-2 w-5 h-5" />
                      </Link>
                      <Link 
                        to="/about" 
                        className="inline-flex items-center justify-center border-2 border-white text-white hover:bg-white hover:text-gray-900 px-8 py-4 rounded-lg font-semibold text-lg transition-all duration-200"
                      >
                        Learn More
                      </Link>
                    </div>
                  </div>
                </div>
              </section>

              {/* Statistics Section */}
              <section className="py-16 px-4 bg-gray-50">
                <div className="max-w-7xl mx-auto">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                    <div className="text-center">
                      <div className="text-4xl font-bold stat-number mb-2">5,000+</div>
                      <div className="text-gray-600 font-medium">Products Available</div>
                    </div>
                    <div className="text-center">
                      <div className="text-4xl font-bold stat-number mb-2">50,000+</div>
                      <div className="text-gray-600 font-medium">Farmers Served</div>
                    </div>
                    <div className="text-center">
                      <div className="text-4xl font-bold stat-number mb-2">25</div>
                      <div className="text-gray-600 font-medium">Districts Covered</div>
                    </div>
                    <div className="text-center">
                      <div className="text-4xl font-bold stat-number mb-2">15+</div>
                      <div className="text-gray-600 font-medium">Years Experience</div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Features Section */}
              <section className="py-20 px-4 bg-white">
                <div className="max-w-7xl mx-auto">
                  <div className="text-center mb-16">
                    <h2 className="text-4xl font-bold text-gray-900 mb-4">
                      Why Leading Farmers Choose <span className="bg-gradient-to-r from-green-600 to-green-700 bg-clip-text text-transparent font-extrabold">SmartAgri</span>
                    </h2>
                    <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                      Backed by scientific research and proven results, <span className="font-semibold text-green-700">SmartAgri</span> delivers the highest quality 
                      agricultural solutions to maximize your farm's potential.
                    </p>
                  </div>
                  
                  <div className="grid lg:grid-cols-3 gap-12">
                    <div className="group">
                      <div className="bg-green-50 rounded-2xl p-8 h-full border border-green-100 feature-card">
                        <div className="w-16 h-16 bg-green-100 rounded-xl flex items-center justify-center mb-6 group-hover:bg-green-200 transition-colors">
                          <Shield className="w-8 h-8 text-green-600" />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900 mb-4">Certified Quality</h3>
                        <p className="text-gray-600 mb-6 leading-relaxed">
                          All products undergo rigorous quality testing and certification. 
                          ISO certified processes ensure premium standards for every agricultural solution.
                        </p>
                        <ul className="space-y-2">
                          <li className="flex items-center text-gray-600">
                            <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
                            ISO 9001:2015 Certified
                          </li>
                          <li className="flex items-center text-gray-600">
                            <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
                            Laboratory Tested
                          </li>
                          <li className="flex items-center text-gray-600">
                            <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
                            Organic Certified Options
                          </li>
                        </ul>
                      </div>
                    </div>

                    <div className="group">
                      <div className="bg-blue-50 rounded-2xl p-8 h-full border border-blue-100 feature-card">
                        <div className="w-16 h-16 bg-blue-100 rounded-xl flex items-center justify-center mb-6 group-hover:bg-blue-200 transition-colors">
                          <TrendingUp className="w-8 h-8 text-blue-600" />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900 mb-4">Scientific Innovation</h3>
                        <p className="text-gray-600 mb-6 leading-relaxed">
                          Partnered with leading agricultural research institutes to bring you 
                          the latest innovations in crop science and sustainable farming practices.
                        </p>
                        <ul className="space-y-2">
                          <li className="flex items-center text-gray-600">
                            <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
                            Research-Backed Solutions
                          </li>
                          <li className="flex items-center text-gray-600">
                            <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
                            Climate-Adapted Varieties
                          </li>
                          <li className="flex items-center text-gray-600">
                            <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
                            Yield Enhancement Technology
                          </li>
                        </ul>
                      </div>
                    </div>

                    <div className="group">
                      <div className="bg-orange-50 rounded-2xl p-8 h-full border border-orange-100 feature-card">
                        <div className="w-16 h-16 bg-orange-100 rounded-xl flex items-center justify-center mb-6 group-hover:bg-orange-200 transition-colors">
                          <Clock className="w-8 h-8 text-orange-600" />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900 mb-4">24/7 Expert Support</h3>
                        <p className="text-gray-600 mb-6 leading-relaxed">
                          Our team of agricultural scientists and field experts provide round-the-clock 
                          support to ensure your farming success every step of the way.
                        </p>
                        <ul className="space-y-2">
                          <li className="flex items-center text-gray-600">
                            <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
                            Agricultural Consultations
                          </li>
                          <li className="flex items-center text-gray-600">
                            <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
                            Field Visit Support
                          </li>
                          <li className="flex items-center text-gray-600">
                            <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
                            Emergency Response Team
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Product Categories */}
              <section className="py-20 px-4 bg-gray-50">
                <div className="max-w-7xl mx-auto">
                  <div className="text-center mb-16">
                    <h2 className="text-4xl font-bold text-gray-900 mb-4">
                      Complete Agricultural Solutions
                    </h2>
                    <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                      From premium seeds to advanced farming equipment, discover our comprehensive 
                      range of products designed for Sri Lankan agriculture.
                    </p>
                  </div>
                  
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                    <div className="group cursor-pointer">
                      <div className="relative overflow-hidden rounded-2xl bg-white shadow-lg product-card">
                        <div className="aspect-w-16 aspect-h-12">
                          <img 
                            src="/images/homeImage/002.jpg" 
                            alt="Seeds & Planting Materials" 
                            className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                        <div className="p-6">
                          <h3 className="text-xl font-bold text-gray-900 mb-3">Seeds & Planting Materials</h3>
                          <p className="text-gray-600 mb-4">Premium hybrid and heirloom varieties optimized for Sri Lankan climate conditions.</p>
                          <Link to="/crop" className="inline-flex items-center text-green-600 font-semibold hover:text-green-700">
                            Explore Seeds
                            <ArrowRight className="ml-2 w-4 h-4" />
                          </Link>
                        </div>
                      </div>
                    </div>

                    <div className="group cursor-pointer">
                      <div className="relative overflow-hidden rounded-2xl bg-white shadow-lg product-card">
                        <div className="aspect-w-16 aspect-h-12">
                          <img 
                            src="/images/homeImage/003.jpg" 
                            alt="Fertilizers & Nutrients" 
                            className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                        <div className="p-6">
                          <h3 className="text-xl font-bold text-gray-900 mb-3">Fertilizers & Nutrients</h3>
                          <p className="text-gray-600 mb-4">Scientifically formulated fertilizers and soil amendments for optimal crop nutrition.</p>
                          <Link to="/crop" className="inline-flex items-center text-green-600 font-semibold hover:text-green-700">
                            View Fertilizers
                            <ArrowRight className="ml-2 w-4 h-4" />
                          </Link>
                        </div>
                      </div>
                    </div>

                    <div className="group cursor-pointer">
                      <div className="relative overflow-hidden rounded-2xl bg-white shadow-lg product-card">
                        <div className="aspect-w-16 aspect-h-12">
                          <img 
                            src="/images/homeImage/004.jpg" 
                            alt="Crop Protection" 
                            className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                        <div className="p-6">
                          <h3 className="text-xl font-bold text-gray-900 mb-3">Crop Protection</h3>
                          <p className="text-gray-600 mb-4">Advanced pest control and disease management solutions for healthy crops.</p>
                          <Link to="/crop" className="inline-flex items-center text-green-600 font-semibold hover:text-green-700">
                            Shop Protection
                            <ArrowRight className="ml-2 w-4 h-4" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>


              {/* CTA Section */}
              <section className="py-20 px-4 bg-gradient-to-r from-green-600 to-green-700">
                <div className="max-w-4xl mx-auto text-center">
                  <h2 className="text-4xl font-bold text-white mb-6">
                    Ready to Transform Your Farm with <span className="text-green-200 font-extrabold">SmartAgri</span>?
                  </h2>
                  <p className="text-xl text-green-100 mb-8 max-w-2xl mx-auto">
                    Join thousands of successful farmers across Sri Lanka who trust <span className="font-semibold text-white">SmartAgri</span>. Get started with premium 
                    agricultural solutions backed by science and proven results.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Link 
                      to="/crop"
                      className="inline-flex items-center justify-center bg-white text-green-700 hover:bg-gray-100 px-8 py-4 rounded-lg font-semibold text-lg transition-all duration-200 shadow-lg"
                    >
                      Start Shopping
                      <ArrowRight className="ml-2 w-5 h-5" />
                    </Link>
                    <Link 
                      to="/contact"
                      className="inline-flex items-center justify-center border-2 border-white text-white hover:bg-white hover:text-green-700 px-8 py-4 rounded-lg font-semibold text-lg transition-all duration-200"
                    >
                      Contact Expert
                    </Link>
                  </div>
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