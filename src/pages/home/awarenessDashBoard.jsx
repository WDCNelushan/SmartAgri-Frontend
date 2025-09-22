import{ useEffect, useState } from "react";
import { Link,useNavigate } from "react-router-dom";
import axios from "axios";
import toast from 'react-hot-toast';
import Header from '../../components/header.jsx';
import Footer from '../../components/footer.jsx';
import { Plus, Edit, Trash2 } from "lucide-react";

export default function AwarenessDashboard() {
  // state for each section
  const [videos, setVideos] = useState([]);
  const [articles, setArticles] = useState([]);
  const [tips, setTips] = useState([]);
  const [weatherInfo, setWeatherInfo] = useState([]);
  const navigate = useNavigate();

  // fetch data when page loads
  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token"); // auth if needed

        const [videoRes, articleRes, tipRes, weatherRes] = await Promise.all([
          axios.get("http://localhost:5000/api/videos", {
            headers: { Authorization: `Bearer ${token}` }
          }),
          axios.get("http://localhost:5000/api/articles", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get("http://localhost:5000/api/tips", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          // axios.get("http://localhost:5000/api/weather", {
          //   headers: { Authorization: `Bearer ${token}` },
          // })
        ]);

        setVideos(videoRes.data.list);          // [{_id, title}]
        setArticles(articleRes.data.list);      // [{_id, title, author}]
        setTips(tipRes.data.list);              // [{_id, title}] 
        // setWeatherInfo(weatherRes.data.list);   // [{_id, title}]

      } catch (err) {
        console.error("Error fetching dashboard data", err);
      }
    };
    

    fetchData();
  }, []);


// Handle delete function
  const handleDelete = async (type, id) => {
    try {
      const token = localStorage.getItem("token");
      //if (!window.confirm(`Are you sure you want to delete this ${type}?`)) return;
      
      await axios.delete(`http://localhost:5000/api/${type}/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Update state to remove the deleted item
      switch(type) {
        case 'videos':
          setVideos(videos.filter(video => video._id !== id));
          break;
        case 'articles':
          setArticles(articles.filter(article => article._id !== id));
          break;
        case 'tips':
          setTips(tips.filter(tip => tip._id !== id));
          break;
        // case 'weather':
        //   setWeatherInfo(weatherInfo.filter(weather => weather._id !== id));
        //   break;
        default:
          break;
      }
      
      toast.success(`${type.slice(0, -1)} deleted successfully`);
    } catch (err) {
      console.error(`Error deleting ${type}`, err);
      toast.error(`Failed to delete ${type.slice(0, -1)}`);
    }
  };

  // Handle update function - navigate to form with item ID
  const handleUpdate = (type, id) => {
  switch (type) {
    case "videos":
      navigate(`/videoForm/${id}`);
      break;
    case "articles":
      navigate(`/articleForm/${id}`);
      break;
    case "tips":
      navigate(`/tipsForm/${id}`);
      break;
    default:
      console.warn("Unknown type:", type);
  }
};


  return (
    <div className="flex min-h-screen bg-[#FEFAE0]">
      {/* Sidebar */}
      <aside className="w-64 bg-[#0A400C] text-[#FEFAE0] p-6">
        <h2 className="text-xl font-bold mb-6">Agri Officer</h2>
        <ul className="space-y-4">
          <li className="hover:text-[#B1AB86] cursor-pointer">Dashboard</li>
          <li className="hover:text-[#B1AB86] cursor-pointer">Reports</li>
          <li className="hover:text-[#B1AB86] cursor-pointer">Settings</li>
        </ul>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col">
        <Header/>

        <main className="flex-1 p-8 space-y-10">

          {/* Video Section */}
          <section className="bg-white rounded-xl shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-[#0A400C]">🎬 Video Content Management</h2>

              <Link to="/videoForm" className="bg-[#0A400C] text-[#FEFAE0] px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-[#819067]">
                <Plus size={18} /> Create Video
              </Link>

            </div>
            <ul className="space-y-3">
              {videos.map((video) => (
                <li key={video._id} className="flex justify-between items-center bg-[#FEFAE0] border border-[#B1AB86] p-3 rounded-lg">
                  <span className="text-[#0A400C] font-medium">{video.title}</span>
                  <div className="flex gap-3">
                    <button 
                      onClick={() => handleUpdate("videos", video._id)}
                      className="text-blue-600 hover:text-blue-800 flex items-center gap-1"
                    >
                      <Edit size={16} /> Update
                    </button>
                    <button 
                      className="text-red-600 hover:text-red-800 flex items-center gap-1"
                      onClick={() => handleDelete('videos', video._id)}
                    >
                      <Trash2 size={16} /> Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* Article Section */}
          <section className="bg-white rounded-xl shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-[#0A400C]">📖 Article Management</h2>

              <Link to="/articleForm" className="bg-[#0A400C] text-[#FEFAE0] px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-[#819067]">
                <Plus size={18} /> Create Article
              </Link>
              
            </div>
            <ul className="space-y-3">
              {articles.map((article) => (
                <li key={article._id} className="flex justify-between items-center bg-[#FEFAE0] border border-[#B1AB86] p-3 rounded-lg">
                  <span className="text-[#0A400C] font-medium">{article.title}</span>
                  <div className="flex gap-3">

                    <button 
                      onClick={() => handleUpdate('articles', article._id)}
                      className="text-blue-600 hover:text-blue-800 flex items-center gap-1">
                      <Edit size={16} /> Update
                    </button>
                    <button 
                      onClick={() => handleDelete('articles', article._id)}
                      className="text-red-600 hover:text-red-800 flex items-center gap-1">
                      <Trash2 size={16} /> Delete
                    </button>

                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* Tips Section */}
          <section className="bg-white rounded-xl shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-[#0A400C]">💡 Tips Management</h2>

              <Link to="/tipsForm" className="bg-[#0A400C] text-[#FEFAE0] px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-[#819067]">
                <Plus size={18} /> Create Tip
              </Link>

            </div>
            <ul className="space-y-3">
              {tips.map((tip) => (
                <li key={tip._id} className="flex justify-between items-center bg-[#FEFAE0] border border-[#B1AB86] p-3 rounded-lg">
                  <span className="text-[#0A400C] font-medium">{tip.title}</span>
                  <div className="flex gap-3">
                    <button 
                      onClick={() => handleUpdate('tips', tip._id)}
                      className="text-blue-600 hover:text-blue-800 flex items-center gap-1"
                    >
                      <Edit size={16} /> Update
                    </button>
                    <button 
                      onClick={() => handleDelete('tips', tip._id)}
                      className="text-red-600 hover:text-red-800 flex items-center gap-1"
                    >
                      <Trash2 size={16} /> Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* Weather Section */}
          <section className="bg-white rounded-xl shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-[#0A400C]">🌦️ Weather Info Management</h2>
              <button className="bg-[#0A400C] text-[#FEFAE0] px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-[#819067]">
              
              <Link to="/alerts/new " className="bg-[#0A400C] text-[#FEFAE0] px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-[#819067]">
                <Plus size={18} /> Create Weather Info
              </Link>
                
              </button>
            </div>
            <ul className="space-y-3">
              {weatherInfo.map((weather) => (
                <li key={weather._id} className="flex justify-between items-center bg-[#FEFAE0] border border-[#B1AB86] p-3 rounded-lg">
                  <span className="text-[#0A400C] font-medium">{weather.title}</span>
                  <div className="flex gap-3">
                    <button className="text-blue-600 hover:text-blue-800 flex items-center gap-1">
                      <Edit size={16} /> Update
                    </button>
                    <button className="text-red-600 hover:text-red-800 flex items-center gap-1">
                      <Trash2 size={16} /> Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
              
        </main>
        <Footer/>
      </div>
    </div>
  );
}