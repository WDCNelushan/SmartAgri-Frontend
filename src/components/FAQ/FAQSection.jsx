import React, { useState } from 'react';

export default function FAQSection() {
  const [activeCategory, setActiveCategory] = useState('general');
  const [openFAQ, setOpenFAQ] = useState(null);

  const categories = [
    { id: 'general', name: 'General', icon: '🌱' },
    { id: 'farmers', name: 'For Farmers', icon: '👨‍🌾' },
    { id: 'buyers', name: 'For Buyers', icon: '🛒' },
    { id: 'drivers', name: 'For Drivers', icon: '🚛' },
    { id: 'technical', name: 'Technical', icon: '⚙️' },
    { id: 'billing', name: 'Billing', icon: '💳' }
  ];

  const faqs = {
    general: [
      {
        question: "What is SmartAgri?",
        answer: "SmartAgri is a comprehensive platform that connects farmers, buyers, and drivers in the agricultural supply chain. We facilitate direct trade between farmers and buyers while providing efficient logistics through our driver network."
      },
      {
        question: "How does SmartAgri work?",
        answer: "Farmers list their produce on our platform, buyers can browse and purchase directly from farmers, and our network of drivers handles the delivery. The platform handles payments, quality assurance, and logistics coordination."
      },
      {
        question: "Is SmartAgri available in my area?",
        answer: "SmartAgri is currently available in major agricultural regions. Check our coverage map or contact our support team to see if we serve your area. We're constantly expanding to new regions."
      },
      {
        question: "How do I get started with SmartAgri?",
        answer: "Simply sign up on our platform by choosing your role (farmer, buyer, or driver), complete your profile verification, and start using our services immediately. We provide onboarding support for all new users."
      }
    ],
    farmers: [
      {
        question: "How do I list my produce on SmartAgri?",
        answer: "After creating your farmer account, go to your dashboard and click 'Add Product'. Fill in details about your produce including type, quantity, quality grade, harvest date, and pricing. Add photos to attract more buyers."
      },
      {
        question: "What commission does SmartAgri charge farmers?",
        answer: "We charge a competitive 5% commission on successful sales. This includes payment processing, platform maintenance, quality assurance, and customer support. There are no upfront fees or listing charges."
      },
      {
        question: "How do I ensure fair pricing for my crops?",
        answer: "Our platform provides real-time market pricing data, price comparison tools, and direct negotiation features. You can set your own prices and negotiate directly with buyers for the best deals."
      },
      {
        question: "What if my produce doesn't sell?",
        answer: "We offer marketing support, price optimization suggestions, and can connect you with bulk buyers. Our team also provides tips on improving product presentation and timing your listings for maximum visibility."
      }
    ],
    buyers: [
      {
        question: "How can I ensure the quality of produce I purchase?",
        answer: "All farmers on our platform are verified and rated by previous buyers. We provide detailed product descriptions, photos, and quality certifications. You can also request additional information or samples before making large purchases."
      },
      {
        question: "What are the payment options available?",
        answer: "We accept credit cards, debit cards, bank transfers, and digital wallets. All payments are processed securely through our platform, and funds are released to farmers only after successful delivery confirmation."
      },
      {
        question: "Can I schedule regular deliveries?",
        answer: "Yes! You can set up recurring orders with your preferred farmers for regular supply needs. Our system will automatically process orders based on your schedule and notify you of any changes or availability issues."
      },
      {
        question: "What if I'm not satisfied with my order?",
        answer: "We have a comprehensive return and refund policy. If you're not satisfied with the quality or quantity received, contact our support team within 24 hours of delivery for resolution, including partial or full refunds."
      }
    ],
    drivers: [
      {
        question: "How do I become a SmartAgri driver?",
        answer: "Apply through our driver portal with your license, vehicle information, and insurance details. After background verification and vehicle inspection, you'll receive training and can start accepting delivery requests."
      },
      {
        question: "How much can I earn as a SmartAgri driver?",
        answer: "Earnings vary based on location, delivery distance, and frequency. On average, drivers earn $15-25 per hour. We offer bonuses for peak hours, long-distance deliveries, and maintaining high customer ratings."
      },
      {
        question: "Do I need special equipment for agricultural deliveries?",
        answer: "Basic requirements include a clean vehicle with adequate cargo space. For temperature-sensitive produce, we provide refrigerated containers or partner with drivers who have refrigerated vehicles. Training is provided for proper handling."
      },
      {
        question: "How are delivery routes optimized?",
        answer: "Our AI-powered system optimizes routes based on delivery locations, traffic conditions, and product requirements. The mobile app provides turn-by-turn navigation and real-time updates for efficient deliveries."
      }
    ],
    technical: [
      {
        question: "Is there a mobile app available?",
        answer: "Yes! SmartAgri offers mobile apps for iOS and Android for all user types. The apps include all web platform features plus mobile-specific tools like GPS tracking, push notifications, and offline capabilities."
      },
      {
        question: "How secure is my data on SmartAgri?",
        answer: "We use enterprise-grade security including SSL encryption, secure payment processing, and regular security audits. Your personal and financial information is protected according to industry standards and privacy regulations."
      },
      {
        question: "What if I experience technical issues?",
        answer: "Our technical support team is available 24/7 through chat, email, or phone. We also have a comprehensive help center with tutorials, troubleshooting guides, and video walkthroughs for common issues."
      },
      {
        question: "Can I integrate SmartAgri with my existing systems?",
        answer: "Yes, we offer API integrations for inventory management, accounting systems, and e-commerce platforms. Our technical team can help set up custom integrations based on your business needs."
      }
    ],
    billing: [
      {
        question: "When do I get paid for my sales?",
        answer: "Farmers receive payment within 24-48 hours after successful delivery confirmation. Payments are processed automatically to your registered bank account or preferred payment method."
      },
      {
        question: "Are there any hidden fees?",
        answer: "No hidden fees! Our pricing is transparent. Farmers pay 5% commission on sales, buyers pay no additional fees beyond product costs, and drivers keep 85% of delivery fees with clear fee structures."
      },
      {
        question: "How do I track my earnings and expenses?",
        answer: "Your dashboard includes comprehensive financial reporting with earnings summaries, transaction history, tax documents, and expense tracking. You can export reports for accounting purposes."
      },
      {
        question: "What payment methods do you accept?",
        answer: "We accept all major credit cards, debit cards, bank transfers, PayPal, and various digital wallets. International payments are supported with automatic currency conversion."
      }
    ]
  };

  const toggleFAQ = (index) => {
    setOpenFAQ(openFAQ === index ? null : index);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      {/* Category Tabs */}
      <div className="flex flex-wrap justify-center gap-4 mb-12">
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => setActiveCategory(category.id)}
            className={`px-6 py-3 rounded-full font-semibold transition-all duration-200 flex items-center space-x-2 ${
              activeCategory === category.id
                ? 'bg-gradient-to-r from-green-600 to-green-700 text-white shadow-lg transform scale-105'
                : 'bg-white text-gray-600 hover:bg-green-50 hover:text-green-600 shadow-md'
            }`}
          >
            <span className="text-lg">{category.icon}</span>
            <span>{category.name}</span>
          </button>
        ))}
      </div>

      {/* FAQ Items */}
      <div className="max-w-4xl mx-auto">
        <div className="space-y-4">
          {faqs[activeCategory]?.map((faq, index) => (
            <div
              key={index}
              className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden"
            >
              <button
                onClick={() => toggleFAQ(index)}
                className="w-full px-8 py-6 text-left flex items-center justify-between hover:bg-green-50 transition-colors duration-200"
              >
                <h3 className="text-lg font-semibold text-gray-800 pr-4">
                  {faq.question}
                </h3>
                <div className={`transform transition-transform duration-200 ${openFAQ === index ? 'rotate-180' : ''}`}>
                  <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </div>
              </button>
              
              {openFAQ === index && (
                <div className="px-8 pb-6">
                  <div className="border-t border-gray-100 pt-4">
                    <p className="text-gray-600 leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Stats Section */}
      <div className="mt-16 bg-gradient-to-r from-green-50 to-green-100 rounded-2xl p-8">
        <div className="text-center mb-8">
          <h3 className="text-2xl font-bold text-gray-800 mb-2">FAQ Statistics</h3>
          <p className="text-gray-600">How we're helping our community</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-center">
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <div className="text-3xl font-bold text-green-700 mb-2">500+</div>
            <div className="text-sm text-gray-600">Questions Answered</div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <div className="text-3xl font-bold text-green-700 mb-2">24/7</div>
            <div className="text-sm text-gray-600">Support Available</div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <div className="text-3xl font-bold text-green-700 mb-2">95%</div>
            <div className="text-sm text-gray-600">Issues Resolved</div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <div className="text-3xl font-bold text-green-700 mb-2">&lt;2h</div>
            <div className="text-sm text-gray-600">Average Response Time</div>
          </div>
        </div>
      </div>
    </div>
  );
}