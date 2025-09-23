import { Link } from "react-router-dom";
import React, { useState, useEffect } from "react";

export default function Features() {
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (user) {
      setCurrentUser(user);
    }
  }, []);

  const features = [
    {
      icon: (
        <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
            clipRule="evenodd"
          />
        </svg>
      ),
      title: "For Farmers",
      subtitle: "Grow Your Business",
      description:
        "Reach more buyers, get fair prices for your produce, and manage your orders efficiently through our intuitive platform.",
      benefits: [
        "Direct access to buyers",
        "Fair pricing guarantee",
        "Order management tools",
        "Payment security",
      ],
      bgColor: "from-green-500 to-green-600",
      image: "/images/06.jpg",
    },
    {
      icon: (
        <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 20 20">
          <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z" />
        </svg>
      ),
      title: "For Buyers",
      subtitle: "Fresh & Local",
      description:
        "Access fresh produce directly from local farmers with transparent pricing, quality assurance, and reliable delivery.",
      benefits: [
        "Fresh local produce",
        "Transparent pricing",
        "Quality assurance",
        "Reliable delivery",
      ],
      bgColor: "from-green-500 to-green-600",
      image: "/images/05.jpg",
    },
    {
      icon: (
        <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
            clipRule="evenodd"
          />
        </svg>
      ),
      title: "For Drivers",
      subtitle: "Earn More",
      description:
        "Get consistent delivery opportunities with fair compensation, optimized routes, and flexible scheduling.",
      benefits: [
        "Consistent opportunities",
        "Fair compensation",
        "Route optimization",
        "Flexible scheduling",
      ],
      bgColor: "from-green-500 to-green-600",
      image: "/images/07.jpg",
    },
  ];

  return (
    <div className="bg-gradient-to-b from-gray-50 to-white py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="flex justify-center mb-6"></div>
          <h2 className="text-3xl font-bold text-green-800 mb-6">
            How SmartAgri Works
          </h2>
          <p className="text-xl text-gray-600 mb-4 leading-relaxed">
            Our platform serves three key stakeholders in the agricultural
            supply chain, creating value for everyone involved.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div key={index} className="group">
              <div className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden h-full">
                {/* Image Header */}
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={feature.image}
                    alt={feature.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div
                    className={`absolute inset-0 bg-gradient-to-t ${feature.bgColor} opacity-80`}
                  ></div>
                  <div className="absolute top-6 left-6 text-white">
                    {feature.icon}
                  </div>
                  <div className="absolute bottom-6 left-6 text-white">
                    <h3 className="text-2xl font-bold mb-1">{feature.title}</h3>
                    <p className="text-sm opacity-90">{feature.subtitle}</p>
                  </div>
                </div>

                {/* Content */}
                <div className="p-8">
                  <p className="text-gray-600 mb-6 leading-relaxed">
                    {feature.description}
                  </p>

                  {/* Benefits List */}
                  <div className="space-y-3">
                    {feature.benefits.map((benefit, benefitIndex) => (
                      <div
                        key={benefitIndex}
                        className="flex items-center space-x-3"
                      >
                        <div className="bg-green-100 p-1 rounded-full flex-shrink-0">
                          <svg
                            className="w-4 h-4 text-green-600"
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
                        <span className="text-gray-700 text-sm font-medium">
                          {benefit}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        {/* Bottom CTA Section */}
        {!currentUser && (
          <div className="mt-16 text-center">
            <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-2xl p-8 text-white">
              <h3 className="text-2xl font-bold mb-4 text-green-800">
                Ready to Join SmartAgri?
              </h3>
              <p className="text-lg mb-6 opacity-90 text-gray-600">
                Start your journey towards smarter agriculture today
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/register">
                  <button className="bg-green-800 text-white px-8 py-3 rounded-lg font-semibold hover:bg-green-900 transition-colors duration-200">
                    Sign Up Now
                  </button>
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
