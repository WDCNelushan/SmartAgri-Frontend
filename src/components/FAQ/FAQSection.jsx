import React, { useEffect, useState, useCallback, useRef } from 'react';

export default function FAQSection() {
  const [openFAQ, setOpenFAQ] = useState(null);
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const searchTimeoutRef = useRef(null); // ✅ Use ref to avoid stale closures
  const [initialLoading, setInitialLoading] = useState(true);

  const toggleFAQ = (index) => {
    setOpenFAQ(openFAQ === index ? null : index);
  };

  // Fetch FAQs from backend
  const fetchFAQs = async (search = '') => {
    try {
      if (search) {
        setLoading(true);
      }
      // setLoading(true);
      const url = search 
        ? `http://localhost:5000/api/faqs?search=${encodeURIComponent(search)}`
        : 'http://localhost:5000/api/faqs';
      
      const response = await fetch(url);
      const data = await response.json();

      // setFaqs(data);
      // setLoading(false);
      
      if (search) {
        setSearchResults(data);
        setLoading(false)
      } else {
        setFaqs(data);
        setSearchResults(data);
        setInitialLoading(false);
      }
      setLoading(false);
    } catch (err) {
      console.error("Error fetching FAQs:", err);
      setLoading(false);
    }
  };

  // Debounced search — ✅ Fixed with useRef
  const debouncedSearch = useCallback((searchValue) => {
    // Clear any existing timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    // Set new timeout
    searchTimeoutRef.current = setTimeout(() => {
      if (searchValue.trim() === '') {
        setSearchResults(faqs); // Show all when search is cleared
      } else {
        fetchFAQs(searchValue); // Fetch filtered results from backend
      }
    }, 300);
  }, [faqs]); // ✅ Only depends on faqs — which is safe

  // Handle search input change
  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    debouncedSearch(value);
  };

  // Clear search
  const clearSearch = () => {
    setSearchTerm('');
    setSearchResults(faqs);
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
  };

  // Initial load
  useEffect(() => {
    fetchFAQs();
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  // Determine what to display
  const displayFAQs = searchTerm ? searchResults : faqs;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      {/* Search Section */}
      <div className="max-w-2xl mx-auto mb-12">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg className="h-5 w-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
            </svg>
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={handleSearchChange}
            placeholder="Search FAQs..."
            className="block w-full pl-10 pr-12 py-3 border border-gray-300 rounded-xl leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm"
          />
          {searchTerm && (
            <button
              onClick={clearSearch}
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
            >
              <svg className="h-5 w-5 text-gray-400 hover:text-gray-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          )}
        </div>
        
        {/* Search Results Info */}
        {searchTerm && (
          <div className="mt-4 text-center">
            <p className="text-sm text-gray-600">
              {loading ? 'Searching...' : `Found ${displayFAQs.length} result${displayFAQs.length !== 1 ? 's' : ''} for "${searchTerm}"`}
            </p>
          </div>
        )}
      </div>

      {/* FAQ Items */}
      <div className="max-w-4xl mx-auto">
        {loading ? (
          <div className="text-center">
            <p className="text-gray-500 text-lg">Loading FAQs...</p>
          </div>
        ) : displayFAQs.length > 0 ? (
          <div className="space-y-4">
            {displayFAQs.map((faq, index) => (
              <div
                key={faq._id || index}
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
        ) : (
          <div className="text-center">
            <p className="text-gray-500 text-lg">
              {searchTerm ? `No FAQs found matching "${searchTerm}"` : 'No FAQs available at the moment.'}
            </p>
            {searchTerm && (
              <button
                onClick={clearSearch}
                className="mt-4 px-6 py-2 bg-green-800 text-white rounded-lg hover:bg-green-700 transition-colors duration-200"
              >
                Show All FAQs
              </button>
            )}
          </div>
        )}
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
            <div className="text-3xl font-bold text-green-700 mb-2">2h</div>
            <div className="text-sm text-gray-600">Average Response Time</div>
          </div>
        </div>
      </div>
    </div>
  );
}