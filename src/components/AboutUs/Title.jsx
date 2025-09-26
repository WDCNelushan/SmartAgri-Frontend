import React from "react";

export default function Title() {
  return (
    <section className="py-20 px-4 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-10 left-10 w-20 h-20 bg-green-600 rounded-full"></div>
        <div className="absolute top-32 right-20 w-16 h-16 bg-green-400 rounded-full"></div>
        <div className="absolute bottom-20 left-1/4 w-12 h-12 bg-green-500 rounded-full"></div>
      </div>

      <div className="max-w-6xl mx-auto text-center relative z-10">
        <div className="flex justify-center mb-6"></div>
        <h1 className="text-5xl font-bold text-green-800 mb-4">
          About SmartAgri
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
          Connecting Farmers, Buyers, and Drivers for a Smarter Agricultural
          Ecosystem
        </p>
      </div>

      {/* Decorative Elements */}
      <div className="flex justify-center items-center space-x-4 mt-8">
        <div className="w-12 h-0.5 bg-gradient-to-r from-transparent to-green-800"></div>
        <div className="w-3 h-3 bg-green-800 rounded-full"></div>
        <div className="w-12 h-0.5 bg-gradient-to-l from-transparent to-green-800"></div>
      </div>
    </section>
  );
}
