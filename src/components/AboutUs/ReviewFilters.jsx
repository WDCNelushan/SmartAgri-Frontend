export default function ReviewFilters({
  searchTerm,
  onSearchChange,
  selectedRating,
  onRatingChange,
  selectedFarmType,
  onFarmTypeChange,
  totalReviews
}) {
  const farmTypes = [
    'All Types',
    'Organic Vegetables',
    'Dairy Farm',
    'Fruit Orchard',
    'Grain Farm',
    'Citrus Farm'
  ];

  return (
    <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
      <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
        <span>🔍 Filters</span>
        <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs">
          {totalReviews} reviews
        </span>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Search Farmer
          </label>
          <input
            type="text"
            placeholder="Search farmer name..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Rating Filter
          </label>
          <select
            value={selectedRating}
            onChange={(e) => onRatingChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Ratings</option>
            <option value="5">5 Stars</option>
            <option value="4">4+ Stars</option>
            <option value="3">3+ Stars</option>
            <option value="2">2+ Stars</option>
            <option value="1">1+ Stars</option>
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Farm Type
          </label>
          <select
            value={selectedFarmType}
            onChange={(e) => onFarmTypeChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {farmTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}