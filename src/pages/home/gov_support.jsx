import { useState, useEffect } from "react";
import axios from "axios";
import Header from "../../components/header.jsx";
import Footer from "../../components/footer.jsx";
import SearchBar from "../../components/Awareness/SearchBar.jsx";
import SectionHeading from "../../components/Awareness/SectionHeading.jsx";
import TopTabs from "../../components/Awareness/TopTabs.jsx";
import CategoryTabs from "../../components/Awareness/CategoryTabs.jsx";
import VideoSection from "../../components/Awareness/VideoSection.jsx";
import ArticleSection from "../../components/Awareness/ArticleSection.jsx";

export default function GovSupport() {
  const [searchTerm, setSearchTerm] = useState("");
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState("");
  const [videos, setVideos] = useState([]);
  const [articles, setArticles] = useState([]);
  const activeTab = "gov"; // for TopTabs

  // Fetch initial data
  useEffect(() => {
    const fetchInitData = async () => {
      try {
        const token = localStorage.getItem("token");

        // Fetch categories
        const catRes = await axios.get(
          "http://localhost:5000/api/videos/category",
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const catList = catRes.data.list || [];
        setCategories(catList);
        if (catList.length > 0) {
          setActiveCategory(catList[0]);
          fetchVideosByCategory(catList[0]);
        }

        // Fetch articles
        fetchAllArticles();
      } catch (err) {
        console.error("Error fetching GovSupport data", err);
      }
    };

    fetchInitData();
  }, []);

  const fetchVideosByCategory = async (category) => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(
        `http://localhost:5000/api/videos/category/${encodeURIComponent(category)}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setVideos(res.data.list || []);
    } catch (err) {
      console.error("Error fetching videos by category", err);
    }
  };

  const fetchAllArticles = async () => {
    try {
      const token = localStorage.getItem("token");
      const articleRes = await axios.get(
        "http://localhost:5000/api/articles",
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setArticles(articleRes.data.list || []);
    } catch (err) {
      console.error("Error fetching articles", err);
    }
  };

  const handleSearch = async (term) => {
    setSearchTerm(term);
    if (!term.trim()) {
      fetchVideosByCategory(activeCategory);
      fetchAllArticles();
      return;
    }
    try {
      const token = localStorage.getItem("token");
      const videoRes = await axios.get(
        `http://localhost:5000/api/videos/search/${encodeURIComponent(term)}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setVideos(videoRes.data.list || []);

      const articleRes = await axios.get(
        `http://localhost:5000/api/articles/search/${encodeURIComponent(term)}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setArticles(articleRes.data.list || []);
    } catch (err) {
      console.error("Error searching GovSupport data", err);
      // Reset to default state on search error
      fetchVideosByCategory(activeCategory);
      fetchAllArticles();
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-green-50 to-white">
      <Header />

      <main className="flex-1 py-8">
        <div className="container mx-auto px-4 max-w-7xl">
          
          {/* 🔹 Top-level Tabs */}
          <TopTabs activeTab={activeTab} />

          {/* 🔹 Search Bar */}
          <SearchBar onSearch={handleSearch} searchTerm={searchTerm} />

          {activeTab === "gov" && (
            <>
              {/* 🔹 Educational Tutorials Heading */}
              <SectionHeading title="Gov Educational Tutorials" />

              {/* 🔹 Category Tabs */}
              <CategoryTabs
                categories={categories}
                activeCategory={activeCategory}
                setActiveCategory={(cat) => {
                  setActiveCategory(cat);
                  fetchVideosByCategory(cat);
                }}
              />

              {/* 🔹 Videos Section */}
              <VideoSection category={activeCategory} videos={videos} />

              {/* 🔹 Government Support Articles Heading */}
              <SectionHeading title="Government Support Articles" />

              {/* 🔹 Articles Section */}
              <ArticleSection articles={articles} />
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
