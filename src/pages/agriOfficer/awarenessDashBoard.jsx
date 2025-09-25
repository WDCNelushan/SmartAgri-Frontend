import{ useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import toast from 'react-hot-toast';
import { Plus, Edit, Trash2, Video, FileText, Lightbulb, FileBarChart } from "lucide-react";

export default function AwarenessDashboard() {
  // state for each section
  const [videos, setVideos] = useState([]);
  const [articles, setArticles] = useState([]);
  const [tips, setTips] = useState([]);
  const [activeTab, setActiveTab] = useState('videos'); // New state for active tab
  const navigate = useNavigate();
  const location = useLocation();

  // Check if there's a state parameter to set the active tab
  useEffect(() => {
    if (location.state && location.state.activeTab) {
      setActiveTab(location.state.activeTab);
    }
  }, [location.state]);

  // fetch data when page loads
  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token"); // auth if needed

        const [videoRes, articleRes, tipRes] = await Promise.all([
          axios.get("http://localhost:5000/api/videos", {
            headers: { Authorization: `Bearer ${token}` }
          }),
          axios.get("http://localhost:5000/api/articles", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get("http://localhost:5000/api/tips", {
            headers: { Authorization: `Bearer ${token}` },
          })
        ]);

        setVideos(videoRes.data.list);          // [{_id, title}]
        setArticles(articleRes.data.list);      // [{_id, title, author}]
        setTips(tipRes.data.list);              // [{_id, title}]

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
        <main className="flex-1 p-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-green-800 mb-2">Awareness Content Management</h1>
            <p className="text-gray-600">Manage your videos, articles, and tips content</p>
          </div>

          {/* Top Tabs Navigation */}
          <div className="mb-8">
            <div className="border-b border-gray-200">
              <nav className="-mb-px flex space-x-8">
                {/* Videos Tab */}
                <button
                  onClick={() => setActiveTab('videos')}
                  className={`flex items-center gap-2 py-2 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                    activeTab === 'videos'
                      ? 'border-green-500 text-green-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Video size={16} />
                  Video Content
                </button>

                {/* Articles Tab */}
                <button
                  onClick={() => setActiveTab('articles')}
                  className={`flex items-center gap-2 py-2 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                    activeTab === 'articles'
                      ? 'border-green-500 text-green-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <FileText size={16} />
                  Articles
                </button>

                {/* Tips Tab */}
                <button
                  onClick={() => setActiveTab('tips')}
                  className={`flex items-center gap-2 py-2 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                    activeTab === 'tips'
                      ? 'border-green-500 text-green-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Lightbulb size={16} />
                  Tips
                </button>

                {/* Reports Tab */}
                <button
                  onClick={() => setActiveTab('reports')}
                  className={`flex items-center gap-2 py-2 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                    activeTab === 'reports'
                      ? 'border-green-500 text-green-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <FileBarChart size={16} />
                  Reports
                </button>
              </nav>
            </div>
          </div>

          {/* Tab Content */}
          <div className="space-y-6">
            {/* Video Section */}
            {activeTab === 'videos' && (
              <section className="bg-white rounded-xl shadow-lg p-6 border border-green-100">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-green-800 flex items-center gap-2">
                      <Video size={24} />
                      Video Content Management
                    </h2>
                    <p className="text-gray-600 mt-1">Manage educational videos and tutorials</p>
                  </div>
                  <Link to="/awareness/videoForm" className="bg-green-800 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors duration-200">
                    <Plus size={18} /> Create Video
                  </Link>
                </div>
                <ul className="space-y-3">
                  {videos.map((video) => (
                    <li key={video._id} className="flex justify-between items-center bg-green-50 border border-green-100 p-4 rounded-lg hover:bg-green-100 transition-colors duration-200">
                      <span className="text-green-800 font-medium">{video.title}</span>
                      <div className="flex gap-3">
                        <button 
                          onClick={() => handleUpdate("videos", video._id)}
                          className="text-blue-600 hover:text-blue-800 flex items-center gap-1 px-3 py-1 rounded-md hover:bg-blue-50 transition-colors duration-200"
                        >
                          <Edit size={16} /> Update
                        </button>
                        <button 
                          className="text-red-600 hover:text-red-800 flex items-center gap-1 px-3 py-1 rounded-md hover:bg-red-50 transition-colors duration-200"
                          onClick={() => handleDelete('videos', video._id)}
                        >
                          <Trash2 size={16} /> Delete
                        </button>
                      </div>
                    </li>
                  ))}
                  {videos.length === 0 && (
                    <li className="text-center py-8 text-gray-500">
                      No videos available. Create your first video!
                    </li>
                  )}
                </ul>
              </section>
            )}

            {/* Article Section */}
            {activeTab === 'articles' && (
              <section className="bg-white rounded-xl shadow-lg p-6 border border-green-100">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-green-800 flex items-center gap-2">
                      <FileText size={24} />
                      Article Management
                    </h2>
                    <p className="text-gray-600 mt-1">Manage informative articles and guides</p>
                  </div>
                  <Link to="/awareness/articleForm" className="bg-green-800 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors duration-200">
                    <Plus size={18} /> Create Article
                  </Link>
                </div>
                <ul className="space-y-3">
                  {articles.map((article) => (
                    <li key={article._id} className="flex justify-between items-center bg-green-50 border border-green-100 p-4 rounded-lg hover:bg-green-100 transition-colors duration-200">
                      <span className="text-green-800 font-medium">{article.title}</span>
                      <div className="flex gap-3">
                        <button 
                          onClick={() => handleUpdate('articles', article._id)}
                          className="text-blue-600 hover:text-blue-800 flex items-center gap-1 px-3 py-1 rounded-md hover:bg-blue-50 transition-colors duration-200">
                          <Edit size={16} /> Update
                        </button>
                        <button 
                          onClick={() => handleDelete('articles', article._id)}
                          className="text-red-600 hover:text-red-800 flex items-center gap-1 px-3 py-1 rounded-md hover:bg-red-50 transition-colors duration-200">
                          <Trash2 size={16} /> Delete
                        </button>
                      </div>
                    </li>
                  ))}
                  {articles.length === 0 && (
                    <li className="text-center py-8 text-gray-500">
                      No articles available. Create your first article!
                    </li>
                  )}
                </ul>
              </section>
            )}

            {/* Tips Section */}
            {activeTab === 'tips' && (
              <section className="bg-white rounded-xl shadow-lg p-6 border border-green-100">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-green-800 flex items-center gap-2">
                      <Lightbulb size={24} />
                      Tips Management
                    </h2>
                    <p className="text-gray-600 mt-1">Manage quick tips and advice</p>
                  </div>
                  <Link to="/awareness/tipsForm" className="bg-green-800 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors duration-200">
                    <Plus size={18} /> Create Tip
                  </Link>
                </div>
                <ul className="space-y-3">
                  {tips.map((tip) => (
                    <li key={tip._id} className="flex justify-between items-center bg-green-50 border border-green-100 p-4 rounded-lg hover:bg-green-100 transition-colors duration-200">
                      <span className="text-green-800 font-medium">{tip.title}</span>
                      <div className="flex gap-3">
                        <button 
                          onClick={() => handleUpdate('tips', tip._id)}
                          className="text-blue-600 hover:text-blue-800 flex items-center gap-1 px-3 py-1 rounded-md hover:bg-blue-50 transition-colors duration-200"
                        >
                          <Edit size={16} /> Update
                        </button>
                        <button 
                          onClick={() => handleDelete('tips', tip._id)}
                          className="text-red-600 hover:text-red-800 flex items-center gap-1 px-3 py-1 rounded-md hover:bg-blue-50 transition-colors duration-200"
                        >
                          <Trash2 size={16} /> Delete
                        </button>
                      </div>
                    </li>
                  ))}
                  {tips.length === 0 && (
                    <li className="text-center py-8 text-gray-500">
                      No tips available. Create your first tip!
                    </li>
                  )}
                </ul>
              </section>
            )}

            {/* Reports Section */}
            {activeTab === 'reports' && (
              <section className="bg-white rounded-xl shadow-lg p-6 border border-green-100">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-green-800 flex items-center gap-2">
                      <FileBarChart size={24} />
                      Report Generation
                    </h2>
                    <p className="text-gray-600 mt-1">Generate comprehensive reports for awareness content</p>
                  </div>
                </div>
                
                {/* Report Options Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {/* Video Reports */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 hover:bg-blue-100 transition-colors duration-200">
                    <div className="flex items-center gap-3 mb-4">
                      <Video className="text-blue-600" size={24} />
                      <h3 className="text-lg font-semibold text-blue-800">Video Reports</h3>
                    </div>
                    <p className="text-blue-600 mb-4 text-sm">Generate detailed reports on video content performance and engagement</p>
                    <button className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors duration-200">
                      <FileBarChart size={16} />
                      Generate Video Report
                    </button>
                  </div>

                  {/* Article Reports */}
                  <div className="bg-purple-50 border border-purple-200 rounded-lg p-6 hover:bg-purple-100 transition-colors duration-200">
                    <div className="flex items-center gap-3 mb-4">
                      <FileText className="text-purple-600" size={24} />
                      <h3 className="text-lg font-semibold text-purple-800">Article Reports</h3>
                    </div>
                    <p className="text-purple-600 mb-4 text-sm">Generate comprehensive reports on article readership and impact</p>
                    <button className="w-full bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors duration-200">
                      <FileBarChart size={16} />
                      Generate Article Report
                    </button>
                  </div>

                  {/* Tips Reports */}
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 hover:bg-yellow-100 transition-colors duration-200">
                    <div className="flex items-center gap-3 mb-4">
                      <Lightbulb className="text-yellow-600" size={24} />
                      <h3 className="text-lg font-semibold text-yellow-800">Tips Reports</h3>
                    </div>
                    <p className="text-yellow-600 mb-4 text-sm">Generate reports on tips usage and farmer feedback</p>
                    <button className="w-full bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors duration-200">
                      <FileBarChart size={16} />
                      Generate Tips Report
                    </button>
                  </div>

                  {/* Overall Summary Report */}
                  <div className="bg-green-50 border border-green-200 rounded-lg p-6 hover:bg-green-100 transition-colors duration-200">
                    <div className="flex items-center gap-3 mb-4">
                      <FileBarChart className="text-green-600" size={24} />
                      <h3 className="text-lg font-semibold text-green-800">Summary Report</h3>
                    </div>
                    <p className="text-green-600 mb-4 text-sm">Generate an overall summary report of all awareness content</p>
                    <button className="w-full bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors duration-200">
                      <FileBarChart size={16} />
                      Generate Summary Report
                    </button>
                  </div>

                  {/* Performance Analytics */}
                  <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-6 hover:bg-indigo-100 transition-colors duration-200">
                    <div className="flex items-center gap-3 mb-4">
                      <FileBarChart className="text-indigo-600" size={24} />
                      <h3 className="text-lg font-semibold text-indigo-800">Performance Analytics</h3>
                    </div>
                    <p className="text-indigo-600 mb-4 text-sm">Detailed analytics on content performance and user engagement</p>
                    <button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors duration-200">
                      <FileBarChart size={16} />
                      View Analytics
                    </button>
                  </div>

                  {/* Export Data */}
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 hover:bg-gray-100 transition-colors duration-200">
                    <div className="flex items-center gap-3 mb-4">
                      <FileBarChart className="text-gray-600" size={24} />
                      <h3 className="text-lg font-semibold text-gray-800">Export Data</h3>
                    </div>
                    <p className="text-gray-600 mb-4 text-sm">Export all awareness content data to CSV or PDF format</p>
                    <button className="w-full bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors duration-200">
                      <FileBarChart size={16} />
                      Export Data
                    </button>
                  </div>
                </div>

                {/* Quick Stats */}
                <div className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-blue-600">{videos.length}</div>
                    <div className="text-sm text-blue-600">Total Videos</div>
                  </div>
                  <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-purple-600">{articles.length}</div>
                    <div className="text-sm text-purple-600">Total Articles</div>
                  </div>
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-yellow-600">{tips.length}</div>
                    <div className="text-sm text-yellow-600">Total Tips</div>
                  </div>
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-green-600">{videos.length + articles.length + tips.length}</div>
                    <div className="text-sm text-green-600">Total Content</div>
                  </div>
                </div>
              </section>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}