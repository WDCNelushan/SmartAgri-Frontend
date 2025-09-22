import{ useEffect, useState } from "react";
import { Link,useNavigate } from "react-router-dom";
import axios from "axios";
import toast from 'react-hot-toast';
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
      navigate(`/awareness/videoForm/${id}`);
      break;
    case "articles":
      navigate(`/awareness/articleForm/${id}`);
      break;
    case "tips":
      navigate(`/awareness/tipsForm/${id}`);
      break;
    default:
      console.warn("Unknown type:", type);
  }
};


  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white">
      {/* Main */}
      <div className="flex flex-col">
    

        <main className="flex-1 p-8 space-y-10">

          {/* Video Section */}
          <section className="bg-white rounded-xl shadow-lg p-6 border border-green-100">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-green-800">🎬 Video Content Management</h2>

              <Link to="/awareness/videoForm" className="bg-green-800 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors duration-200">
                <Plus size={18} /> Create Video
              </Link>

            </div>
            <ul className="space-y-3">
              {videos.map((video) => (
                <li key={video._id} className="flex justify-between items-center bg-green-50 border border-green-100 p-3 rounded-lg">
                  <span className="text-green-800 font-medium">{video.title}</span>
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
          <section className="bg-white rounded-xl shadow-lg p-6 border border-green-100">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-green-800">📖 Article Management</h2>

              <Link to="/awareness/articleForm" className="bg-green-800 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors duration-200">
                <Plus size={18} /> Create Article
              </Link>
              
            </div>
            <ul className="space-y-3">
              {articles.map((article) => (
                <li key={article._id} className="flex justify-between items-center bg-green-50 border border-green-100 p-3 rounded-lg">
                  <span className="text-green-800 font-medium">{article.title}</span>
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
          <section className="bg-white rounded-xl shadow-lg p-6 border border-green-100">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-green-800">💡 Tips Management</h2>

              <Link to="/awareness/tipsForm" className="bg-green-800 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors duration-200">
                <Plus size={18} /> Create Tip
              </Link>

            </div>
            <ul className="space-y-3">
              {tips.map((tip) => (
                <li key={tip._id} className="flex justify-between items-center bg-green-50 border border-green-100 p-3 rounded-lg">
                  <span className="text-green-800 font-medium">{tip.title}</span>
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
          <section className="bg-white rounded-xl shadow-lg p-6 border border-green-100">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-green-800">🌦️ Weather Info Management</h2>
              <button className="bg-green-800 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors duration-200">
              
              <Link to="/alerts/new " className="bg-green-800 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors duration-200">
                <Plus size={18} /> Create Weather Info
              </Link>
                
              </button>
            </div>
            <ul className="space-y-3">
              {weatherInfo.map((weather) => (
                <li key={weather._id} className="flex justify-between items-center bg-green-50 border border-green-100 p-3 rounded-lg">
                  <span className="text-green-800 font-medium">{weather.title}</span>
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
      
      </div>
    </div>
  );
}