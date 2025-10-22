import{ useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import toast from 'react-hot-toast';
import { Plus, Edit, Trash2, Video, FileText, Lightbulb, FileBarChart, Download } from "lucide-react";
import jsPDF from 'jspdf';
import { getVideoById, getVideoCategoryLabel } from '../../utils/azureBackendForVideosApi';
import { getArticleById } from '../../utils/azureBackendForArticlesApi';
import { getTipById, getCategoryLabel as getTipCategoryLabel } from '../../utils/azureBackendForTipsApi';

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

  // Helper function to clean text for PDF (remove emojis and special characters)
  const cleanTextForPDF = (text) => {
    if (!text) return '';
    return text
      .replace(/[\u{1F600}-\u{1F64F}]/gu, '') // Emoticons
      .replace(/[\u{1F300}-\u{1F5FF}]/gu, '') // Misc symbols
      .replace(/[\u{1F680}-\u{1F6FF}]/gu, '') // Transport symbols
      .replace(/[\u{1F1E0}-\u{1F1FF}]/gu, '') // Flags
      .replace(/[\u{2600}-\u{26FF}]/gu, '')   // Misc symbols
      .replace(/[\u{2700}-\u{27BF}]/gu, '')   // Dingbats
      .replace(/[^\x00-\x7F]/g, '')           // Remove non-ASCII characters
      .trim();
  };

  // Enhanced report generation function with detailed API data
  const generateReport = async () => {
    try {
      toast.loading('Generating comprehensive report with detailed information...');
      
      console.log('Starting detailed report generation...');
      console.log('Available data - Videos:', videos.length, 'Articles:', articles.length, 'Tips:', tips.length);
      
      // Create PDF with detailed information fetched by ID
      const pdf = new jsPDF();
      let currentY = 30;
      
      // Title
      pdf.setFontSize(18);
      pdf.setFont('helvetica', 'bold');
      pdf.text('SmartAgri Detailed Content Report', 105, 20, { align: 'center' });
      
      // Date
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Generated: ${new Date().toLocaleDateString()}`, 105, currentY, { align: 'center' });
      currentY += 20;
      
      // Videos Section with detailed API data
      if (videos.length > 0) {
        console.log('Processing videos section with API calls...');
        
        // Section Header
        pdf.setFontSize(14);
        pdf.setFont('helvetica', 'bold');
        pdf.setFillColor(10, 64, 12);
        pdf.rect(20, currentY - 5, 170, 12, 'F');
        pdf.setTextColor(255, 255, 255);
        pdf.text(`Videos (${videos.length})`, 25, currentY + 3);
        pdf.setTextColor(0, 0, 0);
        currentY += 15;
        
        // Table Headers
        pdf.setFontSize(8);
        pdf.setFont('helvetica', 'bold');
        pdf.text('Title', 22, currentY);
        pdf.text('Category', 80, currentY);
        pdf.text('Published Date', 120, currentY);
        pdf.text('Views', 155, currentY);
        currentY += 6;
        pdf.line(20, currentY, 190, currentY);
        currentY += 4;
        
        // Fetch detailed video data (limit to first 15 for performance)
        const videoLimit = Math.min(videos.length, 15);
        for (let i = 0; i < videoLimit; i++) {
          const video = videos[i];
          
          if (currentY > 265) {
            pdf.addPage();
            currentY = 30;
            // Re-add headers
            pdf.setFontSize(8);
            pdf.setFont('helvetica', 'bold');
            pdf.text('Title', 22, currentY);
            pdf.text('Category', 80, currentY);
            pdf.text('Published Date', 120, currentY);
            pdf.text('Views', 155, currentY);
            currentY += 6;
            pdf.line(20, currentY, 190, currentY);
            currentY += 4;
          }
          
          try {
            // Fetch detailed video data by ID
            console.log(`Fetching video ${i+1} with ID:`, video._id || video.id);
            const videoResponse = await getVideoById(video._id || video.id);
            let videoData = video; // Fallback to list data
            
            if (videoResponse.success && videoResponse.data) {
              videoData = videoResponse.data;
              console.log(`Video ${i+1} detailed data:`, videoData);
            }
            
            // Extract information with proper field mapping
            const title = cleanTextForPDF(videoData.title || 'Untitled').substring(0, 25);
            const rawCategory = videoData.category || 'crop cultivation';
            const category = cleanTextForPDF(getVideoCategoryLabel(rawCategory)).substring(0, 12);
            
            // Enhanced date handling
            const dateField = videoData.publish_date || videoData.createdAt || videoData.created_at || 
                             videoData.dateCreated || videoData.uploadDate;
            const formattedDate = dateField ? new Date(dateField).toLocaleDateString() : new Date().toLocaleDateString();
            
            const viewCount = videoData.view_count || videoData.views || videoData.viewCount || 0;
            
            // Add to PDF
            pdf.setFontSize(7);
            pdf.setFont('helvetica', 'normal');
            pdf.text(title, 22, currentY);
            pdf.text(category, 80, currentY);
            pdf.text(formattedDate, 120, currentY);
            pdf.text(viewCount.toString(), 155, currentY);
            currentY += 6;
            
          } catch (error) {
            console.error(`Error fetching video ${i+1}:`, error);
            // Use fallback data from the list
            const title = cleanTextForPDF(video.title || 'Untitled').substring(0, 25);
            const category = cleanTextForPDF(getVideoCategoryLabel(video.category || 'crop cultivation')).substring(0, 12);
            const formattedDate = video.createdAt ? new Date(video.createdAt).toLocaleDateString() : 'N/A';
            
            pdf.setFontSize(7);
            pdf.setFont('helvetica', 'normal');
            pdf.text(title, 22, currentY);
            pdf.text(category, 80, currentY);
            pdf.text(formattedDate, 120, currentY);
            pdf.text('N/A', 155, currentY);
            currentY += 6;
          }
        }
        
        if (videos.length > videoLimit) {
          pdf.setFontSize(7);
          pdf.setFont('helvetica', 'italic');
          pdf.text(`... and ${videos.length - videoLimit} more videos`, 22, currentY);
          currentY += 6;
        }
        currentY += 10;
      }
      
      // Articles Section with detailed API data
      if (articles.length > 0) {
        console.log('Processing articles section with API calls...');
        
        if (currentY > 200) {
          pdf.addPage();
          currentY = 30;
        }
        
        // Section Header
        pdf.setFontSize(14);
        pdf.setFont('helvetica', 'bold');
        pdf.setFillColor(10, 64, 12);
        pdf.rect(20, currentY - 5, 170, 12, 'F');
        pdf.setTextColor(255, 255, 255);
        pdf.text(`Articles (${articles.length})`, 25, currentY + 3);
        pdf.setTextColor(0, 0, 0);
        currentY += 15;
        
        // Table Headers
        pdf.setFontSize(8);
        pdf.setFont('helvetica', 'bold');
        pdf.text('Title', 22, currentY);
        pdf.text('Author', 75, currentY);
        pdf.text('Publish Date', 110, currentY);
        pdf.text('Views', 145, currentY);
        pdf.text('Status', 165, currentY);
        currentY += 6;
        pdf.line(20, currentY, 190, currentY);
        currentY += 4;
        
        // Fetch detailed article data (limit to first 15 for performance)
        const articleLimit = Math.min(articles.length, 15);
        for (let i = 0; i < articleLimit; i++) {
          const article = articles[i];
          
          if (currentY > 265) {
            pdf.addPage();
            currentY = 30;
            // Re-add headers
            pdf.setFontSize(8);
            pdf.setFont('helvetica', 'bold');
            pdf.text('Title', 22, currentY);
            pdf.text('Author', 75, currentY);
            pdf.text('Publish Date', 110, currentY);
            pdf.text('Views', 145, currentY);
            pdf.text('Status', 165, currentY);
            currentY += 6;
            pdf.line(20, currentY, 190, currentY);
            currentY += 4;
          }
          
          try {
            // Fetch detailed article data by ID
            console.log(`Fetching article ${i+1} with ID:`, article._id || article.id);
            const articleResponse = await getArticleById(article._id || article.id);
            let articleData = article; // Fallback to list data
            
            if (articleResponse.success && articleResponse.data) {
              articleData = articleResponse.data;
              console.log(`Article ${i+1} detailed data:`, articleData);
            }
            
            // Extract information with proper field mapping
            const title = cleanTextForPDF(articleData.title || 'Untitled').substring(0, 25);
            const author = cleanTextForPDF(articleData.author || articleData.authorName || 'Unknown Author').substring(0, 12);
            
            // Enhanced date handling
            const dateField = articleData.publish_date || articleData.createdAt || articleData.created_at ||
                             articleData.dateCreated || articleData.publishDate;
            const formattedDate = dateField ? new Date(dateField).toLocaleDateString() : new Date().toLocaleDateString();
            
            const viewCount = articleData.view_count || articleData.views || articleData.viewCount || 0;
            const status = articleData.status === 'inactive' || articleData.isActive === false ? 'Inactive' : 'Active';
            
            // Add to PDF
            pdf.setFontSize(7);
            pdf.setFont('helvetica', 'normal');
            pdf.text(title, 22, currentY);
            pdf.text(author, 75, currentY);
            pdf.text(formattedDate, 110, currentY);
            pdf.text(viewCount.toString(), 145, currentY);
            pdf.text(status, 165, currentY);
            currentY += 6;
            
          } catch (error) {
            console.error(`Error fetching article ${i+1}:`, error);
            // Use fallback data from the list
            const title = cleanTextForPDF(article.title || 'Untitled').substring(0, 20);
            const author = cleanTextForPDF(article.author || article.authorName || 'Unknown').substring(0, 12);
            const formattedDate = article.createdAt ? new Date(article.createdAt).toLocaleDateString() : 'N/A';
            
            pdf.setFontSize(7);
            pdf.setFont('helvetica', 'normal');
            pdf.text(title, 22, currentY);
            pdf.text(author, 75, currentY);
            pdf.text(formattedDate, 110, currentY);
            pdf.text('N/A', 145, currentY);
            pdf.text('Active', 165, currentY);
            currentY += 6;
          }
        }
        
        if (articles.length > articleLimit) {
          pdf.setFontSize(7);
          pdf.setFont('helvetica', 'italic');
          pdf.text(`... and ${articles.length - articleLimit} more articles`, 22, currentY);
          currentY += 6;
        }
        currentY += 10;
      }
      
      // Tips Section with detailed API data
      if (tips.length > 0) {
        console.log('Processing tips section with API calls...');
        
        if (currentY > 200) {
          pdf.addPage();
          currentY = 30;
        }
        
        // Section Header
        pdf.setFontSize(14);
        pdf.setFont('helvetica', 'bold');
        pdf.setFillColor(10, 64, 12);
        pdf.rect(20, currentY - 5, 170, 12, 'F');
        pdf.setTextColor(255, 255, 255);
        pdf.text(`Tips (${tips.length})`, 25, currentY + 3);
        pdf.setTextColor(0, 0, 0);
        currentY += 15;
        
        // Table Headers
        pdf.setFontSize(8);
        pdf.setFont('helvetica', 'bold');
        pdf.text('Title', 22, currentY);
        pdf.text('Category', 75, currentY);
        pdf.text('Status', 120, currentY);
        pdf.text('Like Count', 150, currentY);
        currentY += 6;
        pdf.line(20, currentY, 190, currentY);
        currentY += 4;
        
        // Fetch detailed tip data (limit to first 15 for performance)
        const tipLimit = Math.min(tips.length, 15);
        for (let i = 0; i < tipLimit; i++) {
          const tip = tips[i];
          
          if (currentY > 265) {
            pdf.addPage();
            currentY = 30;
            // Re-add headers
            pdf.setFontSize(8);
            pdf.setFont('helvetica', 'bold');
            pdf.text('Title', 22, currentY);
            pdf.text('Category', 75, currentY);
            pdf.text('Status', 120, currentY);
            pdf.text('Like Count', 150, currentY);
            currentY += 6;
            pdf.line(20, currentY, 190, currentY);
            currentY += 4;
          }
          
          try {
            // Fetch detailed tip data by ID
            console.log(`Fetching tip ${i+1} with ID:`, tip._id || tip.id);
            const tipResponse = await getTipById(tip._id || tip.id);
            let tipData = tip; // Fallback to list data
            
            if (tipResponse.success && tipResponse.data) {
              tipData = tipResponse.data;
              console.log(`Tip ${i+1} detailed data:`, tipData);
            }
            
            // Extract information
            const title = cleanTextForPDF(tipData.title || 'Untitled').substring(0, 20);
            const rawCategory = tipData.category || 'other';
            const category = cleanTextForPDF(getTipCategoryLabel(rawCategory)).substring(0, 12);
            const status = tipData.status === 'inactive' || tipData.isActive === false ? 'Inactive' : 'Active';
            const likeCount = tipData.likes_count || tipData.likesCount || tipData.likes || tipData.likeCount || 0;
            
            // Add to PDF
            pdf.setFontSize(7);
            pdf.setFont('helvetica', 'normal');
            pdf.text(title, 22, currentY);
            pdf.text(category, 75, currentY);
            pdf.text(status, 120, currentY);
            pdf.text(likeCount.toString(), 150, currentY);
            currentY += 6;
            
          } catch (error) {
            console.error(`Error fetching tip ${i+1}:`, error);
            // Use fallback data from the list
            const title = cleanTextForPDF(tip.title || 'Untitled').substring(0, 20);
            const category = cleanTextForPDF(getTipCategoryLabel(tip.category || 'other')).substring(0, 12);
            const status = 'Active';
            const likeCount = 0;
            
            pdf.setFontSize(7);
            pdf.setFont('helvetica', 'normal');
            pdf.text(title, 22, currentY);
            pdf.text(category, 75, currentY);
            pdf.text(status, 120, currentY);
            pdf.text(likeCount.toString(), 150, currentY);
            currentY += 6;
          }
        }
        
        if (tips.length > tipLimit) {
          pdf.setFontSize(7);
          pdf.setFont('helvetica', 'italic');
          pdf.text(`... and ${tips.length - tipLimit} more tips`, 22, currentY);
          currentY += 6;
        }
      }
      
      // Save PDF
      const fileName = `smartagri_detailed_report_${new Date().toISOString().split('T')[0]}.pdf`;
      pdf.save(fileName);
      
      console.log('Detailed report generated successfully!');
      toast.dismiss();
      toast.success('Detailed report with complete information downloaded successfully!');
    } catch (err) {
      console.error('Error generating report:', err);
      toast.dismiss();
      toast.error('Failed to generate report');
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
                
                {/* Simple Report Section */}
                <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
                  <div className="flex items-center justify-center gap-3 mb-4">
                    <FileBarChart className="text-green-600" size={32} />
                    <h3 className="text-xl font-semibold text-green-800">Generate Report</h3>
                  </div>
                  <p className="text-green-600 mb-6">Download a comprehensive PDF report with all content data</p>
                  <button 
                    onClick={generateReport}
                    className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg flex items-center justify-center gap-2 mx-auto transition-colors duration-200"
                  >
                    <Download size={20} />
                    Download PDF Report
                  </button>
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