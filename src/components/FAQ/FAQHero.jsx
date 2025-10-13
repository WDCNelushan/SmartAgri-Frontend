import React from "react";

export default function FAQHero() {
  return (
    <section className="py-20 px-4 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-10 left-10 w-20 h-20 bg-green-600 rounded-full"></div>
        <div className="absolute top-32 right-20 w-16 h-16 bg-green-400 rounded-full"></div>
        <div className="absolute bottom-20 left-1/4 w-12 h-12 bg-green-500 rounded-full"></div>
      </div>
      
      <div className="max-w-6xl mx-auto text-center relative z-10">
        {/* Icon */}
        <div className="flex justify-center mb-8">
          <div className="bg-gradient-to-r from-green-600 to-green-700 p-6 rounded-full shadow-lg">
            <svg className="w-16 h-16 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
            </svg>
          </div>
        </div>
        
        <h1 className="text-5xl  font-bold text-green-800  mb-6">
          Frequently Asked Questions
        </h1>
        
        <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
          Find answers to common questions about SmartAgri platform, features, and services
        </p>
        
        {/* Decorative Elements */}
      <div className="flex justify-center items-center space-x-4 mt-8">
        <div className="w-12 h-0.5 bg-gradient-to-r from-transparent to-green-800"></div>
        <div className="w-3 h-3 bg-green-800 rounded-full"></div>
        <div className="w-12 h-0.5 bg-gradient-to-l from-transparent to-green-800"></div>
      </div>
      </div>
    </section>
  );
}