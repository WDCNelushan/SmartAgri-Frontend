import { useState, useEffect } from "react";
import axios from "axios";
import Header from "../../components/header.jsx";
import Footer from "../../components/footer.jsx";
import SectionHeading from "../../components/Awareness/SectionHeading.jsx";
import TipCard from "../../components/Awareness/TipCard.jsx";
import TopTabs from "../../components/Awareness/TopTabs.jsx";

export default function Tips() {
  const [categories] = useState(["store", "soil", "crop care", "fertilizer", "Machinery", "other"]);
  const [activeCategory, setActiveCategory] = useState("store");
  const [tips, setTips] = useState([]);
  const activeTab = "tips"; // for TopTabs

  // Fetch tips by category
  const fetchTipsByCategory = async (category) => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`http://localhost:5000/api/tips/category/${category}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTips(res.data.list || []);
    } catch (err) {
      console.error("Error fetching tips by category", err);
      setTips([]);
    }
  };

  useEffect(() => {
    fetchTipsByCategory(activeCategory);
  }, [activeCategory]);

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-green-50 to-white">
      <Header />

      <main className="flex-1 py-8">
        <div className="container mx-auto px-4 max-w-7xl">
          
          {/* 🔹 Top-level Tabs */}
          <TopTabs activeTab={activeTab} />

          {/* 🔹 Section Heading */}
          <SectionHeading title="Tips & Techniques" />

          {/* 🔹 Category Tabs */}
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

          {/* 🔹 Tips Cards */}
          <div>
            {tips.length === 0 ? (
              <p className="text-gray-500">No tips found in this category.</p>
            ) : (
              tips.map((tip) => <TipCard key={tip._id} tip={tip} />)
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
