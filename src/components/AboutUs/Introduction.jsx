import React from "react";

export default function Introduction() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
      <div className="flex flex-col lg:flex-row items-center gap-16">
        {/* Left Side - Mission Text */}
        <div className="lg:w-1/2 space-y-6">
          <div className="flex items-center mb-6">
            <h2 className="text-3xl font-bold text-green-800 mb-6">
              Our Mission
            </h2>
          </div>

          <p className="text-xl text-gray-600 mb-4 leading-relaxed">
            SmartAgri is dedicated to revolutionizing the agricultural supply
            chain through innovative technology solutions.
          </p>

          <p className="text-gray-600 mb-8 leading-relaxed ">
            We provide a comprehensive platform that connects farmers directly
            with buyers and ensures efficient transportation through our trusted
            driver network. Our goal is to empower local agriculture, reduce
            waste, and create sustainable economic opportunities for all
            stakeholders in the agricultural ecosystem.
          </p>

          {/* Key Benefits */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
            <div className="flex items-center space-x-3">
              <div className="bg-green-100 p-2 rounded-full">
                <svg
                  className="w-5 h-5 text-green-600"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <span className="text-gray-700">
                Direct Farmers-to-Buyers Connection
              </span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="bg-green-100 p-2 rounded-full">
                <svg
                  className="w-5 h-5 text-green-600"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <span className="text-gray-700">Fair Pricing for Farmers</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="bg-green-100 p-2 rounded-full">
                <svg
                  className="w-5 h-5 text-green-600"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <span className="text-gray-700">Reduced Food Waste</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="bg-green-100 p-2 rounded-full">
                <svg
                  className="w-5 h-5 text-green-600"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <span className="text-gray-700">Sustainable Agriculture</span>
            </div>
          </div>

          {/* Stats Section */}
          <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-2xl p-8 mt-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
              <div className="group">
                <div className="bg-white p-4 rounded-xl shadow-sm group-hover:shadow-md transition-shadow duration-300">
                  <h3 className="text-3xl font-bold text-green-700 mb-2">
                    500+
                  </h3>
                  <p className="text-gray-600 font-medium">Farmers Connected</p>
                  <div className="w-12 h-1 bg-green-500 mx-auto mt-2 rounded-full"></div>
                </div>
              </div>
              <div className="group">
                <div className="bg-white p-4 rounded-xl shadow-sm group-hover:shadow-md transition-shadow duration-300">
                  <h3 className="text-3xl font-bold text-green-700 mb-2">
                    1,200+
                  </h3>
                  <p className="text-gray-600 font-medium">
                    Successful Deliveries
                  </p>
                  <div className="w-12 h-1 bg-green-500 mx-auto mt-2 rounded-full"></div>
                </div>
              </div>
              <div className="group">
                <div className="bg-white p-4 rounded-xl shadow-sm group-hover:shadow-md transition-shadow duration-300">
                  <h3 className="text-3xl font-bold text-green-700 mb-2">
                    98%
                  </h3>
                  <p className="text-gray-600 font-medium">Satisfaction Rate</p>
                  <div className="w-12 h-1 bg-green-500 mx-auto mt-2 rounded-full"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Image */}
        <div className="lg:w-1/2 relative">
          <div className="relative">
            <div className="flex flex-wrap ">
              <div className="w-1/2 p-1 relative">
                <img
                  src="/images/01.jpg"
                  alt="pic1"
                  className="rounded-2xl shadow-2xl w-full transform hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="w-1/2 p-1 relative">
                <img
                  src="/images/02.jpg"
                  alt="pic2"
                  className="rounded-2xl shadow-2xl w-full transform hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="w-1/2 p-1">
                <img
                  src="/images/03.jpg"
                  alt="pic3"
                  className="rounded-2xl shadow-2xl w-full transform hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="w-1/2 p-1">
                <img
                  src="/images/04.jpg"
                  alt="pic4"
                  className="rounded-2xl shadow-2xl w-full transform hover:scale-105 transition-transform duration-300"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
