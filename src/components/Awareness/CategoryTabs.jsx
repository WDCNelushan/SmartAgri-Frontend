export default function CategoryTabs({ categories, activeCategory, setActiveCategory }) {
  if (!categories || categories.length === 0) return null;

  return (
    <div className="flex gap-4 mb-6 overflow-x-auto">
      {categories.map((cat) => (
        <button
          key={cat}
          onClick={() => setActiveCategory(cat)}
          className={`px-4 py-1 rounded-full text-sm font-medium transition ${
            activeCategory === cat
              ? "bg-[#0A400C] text-white shadow-md"
              : "bg-green-50 text-[#0A400C] border border-[#0A400C] hover:bg-green-100 hover:text-black"
          }`}
        >
          {cat}
        </button>
      ))}
    </div>
  );
}
