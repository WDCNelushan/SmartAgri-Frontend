// pages/officer/OverView.jsx

import { useState, useEffect } from "react";
import axios from "axios";
import toast from 'react-hot-toast';
import VideoCard from '../../components/Awareness/VideoCard'; 
import ArticleCard from '../../components/Awareness/ArticleCard';

import {
  Users,
  CheckCircle,
  XCircle,
  Clock,
  Video,
  FileText,
  Lightbulb,
  BarChart3,
  Star,
  Calendar,
  Eye,
  TrendingUp
} from "lucide-react";

export default function OverView() {
  const [stats, setStats] = useState({
    district: '',
    pendingFarmers: 0,
    approvedFarmers: 0,
    rejectedFarmers: 0,
    totalTips: 0,
    totalVideos: 0,
    totalArticles: 0,
    latestTips: [],
    latestVideos: [],
    latestArticles: [],
    mostViewedVideo: null,
    mostViewedArticle: null
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/officers/agriofficerdashboard-stats`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (res.data.success) {
          setStats(res.data.stats);
        } else {
          toast.error(res.data.message || 'Failed to load dashboard data');
        }
      } catch (error) {
        console.error("Error fetching enhanced stats:", error);
        toast.error('Could not connect to server');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-teal-50 via-green-50 to-emerald-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-600 mb-4"></div>
          <p className="text-emerald-700 font-medium text-lg">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-green-50 to-emerald-50">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-md shadow-sm border-b border-emerald-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
            <div>
              <h1 className="text-2xl font-bold text-emerald-800 flex items-center gap-2">
                Agri Officer Dashboard
              </h1>
              <p className="text-gray-600 mt-1">Welcome back! Here's what's happening in <span className="font-semibold">{stats.district}</span></p>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Calendar size={16} />
              <span>{new Date().toLocaleDateString()}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content - Overview Only */}
      <main className="flex-1 p-6 max-w-7xl mx-auto">

        {/* Row 1: District Farmer Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Pending Farmers */}
          <div className="group bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-all duration-300 transform hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <Clock className="text-blue-600" size={32} />
              <div className="w-8 h-8 bg-blue-200 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Users size={16} className="text-blue-700" />
              </div>
            </div>
            <div className="text-4xl font-bold text-blue-700 mb-2">{stats.pendingFarmers}</div>
            <div className="font-semibold text-blue-800">Pending Verifications</div>
            <p className="text-blue-600 text-sm mt-1">Awaiting your review</p>
            <button 
              onClick={() => window.location.href = '/AgriOfficer/PendingFarmers'}
              className="mt-3 w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg text-sm font-medium transition-colors"
            >
              Review Now
            </button>
          </div>

          {/* Approved Farmers */}
          <div className="group bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-all duration-300 transform hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <CheckCircle className="text-green-600" size={32} />
              <div className="w-8 h-8 bg-green-200 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Users size={16} className="text-green-700" />
              </div>
            </div>
            <div className="text-4xl font-bold text-green-700 mb-2">{stats.approvedFarmers}</div>
            <div className="font-semibold text-green-800">Approved Farmers</div>
            <p className="text-green-600 text-sm mt-1">In {stats.district}</p>
          </div>

          {/* Rejected Farmers */}
          <div className="group bg-gradient-to-br from-red-50 to-red-100 border border-red-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-all duration-300 transform hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <XCircle className="text-red-600" size={32} />
              <div className="w-8 h-8 bg-red-200 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Users size={16} className="text-red-700" />
              </div>
            </div>
            <div className="text-4xl font-bold text-red-700 mb-2">{stats.rejectedFarmers}</div>
            <div className="font-semibold text-red-800">Rejected Applications</div>
            <p className="text-red-600 text-sm mt-1">In {stats.district}</p>
          </div>
        </div>

        {/* Row 2: Content Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Tips */}
          <div className="group bg-gradient-to-br from-yellow-50 to-yellow-100 border border-yellow-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-all duration-300 transform hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <Lightbulb className="text-yellow-600" size={32} />
              <div className="w-8 h-8 bg-yellow-200 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Star size={16} className="text-yellow-700" />
              </div>
            </div>
            <div className="text-4xl font-bold text-yellow-700 mb-2">{stats.totalTips}</div>
            <div className="font-semibold text-yellow-800">Tips Shared</div>
            <p className="text-yellow-600 text-sm mt-1">Knowledge for farmers</p>
            <button 
              onClick={() => window.location.href = '/AgriOfficer/AwarenessDashboard'}
              className="mt-3 w-full bg-yellow-600 hover:bg-yellow-700 text-white py-2 rounded-lg text-sm font-medium transition-colors"
            >
              Add More
            </button>
          </div>

          {/* Videos */}
          <div className="group bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-all duration-300 transform hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <Video className="text-purple-600" size={32} />
              <div className="w-8 h-8 bg-purple-200 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Eye size={16} className="text-purple-700" />
              </div>
            </div>
            <div className="text-4xl font-bold text-purple-700 mb-2">{stats.totalVideos}</div>
            <div className="font-semibold text-purple-800">Videos Uploaded</div>
            <p className="text-purple-600 text-sm mt-1">Educational content</p>
            <button 
              onClick={() => window.location.href = '/AgriOfficer/AwarenessDashboard'}
              className="mt-3 w-full bg-purple-600 hover:bg-purple-700 text-white py-2 rounded-lg text-sm font-medium transition-colors"
            >
              Manage
            </button>
          </div>

          {/* Articles */}
          <div className="group bg-gradient-to-br from-indigo-50 to-indigo-100 border border-indigo-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-all duration-300 transform hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <FileText className="text-indigo-600" size={32} />
              <div className="w-8 h-8 bg-indigo-200 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <TrendingUp size={16} className="text-indigo-700" />
              </div>
            </div>
            <div className="text-4xl font-bold text-indigo-700 mb-2">{stats.totalArticles}</div>
            <div className="font-semibold text-indigo-800">Articles Published</div>
            <p className="text-indigo-600 text-sm mt-1">In-depth guides</p>
            <button 
              onClick={() => window.location.href = '/AgriOfficer/AwarenessDashboard'}
              className="mt-3 w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg text-sm font-medium transition-colors"
            >
              Write
            </button>
          </div>
        </div>

        {/* Row 3: Latest Content Tables */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Latest Tips */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow duration-300">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2 border-b pb-2">
              <Lightbulb size={18} className="text-yellow-600" />
              Latest Tips
            </h3>
            <div className="space-y-3">
              {stats.latestTips.length > 0 ? (
                stats.latestTips.map((tip, i) => (
                  <div key={i} className="p-3 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="font-medium text-gray-800 text-sm truncate">{tip.title}</div>
                    <div className="text-xs text-gray-500 capitalize mt-1">{tip.category}</div>
                  </div>
                ))
              ) : (
                <div className="py-4 text-center text-gray-500 text-sm">No tips yet</div>
              )}
            </div>
          </div>

          {/* Latest Videos */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow duration-300">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2 border-b pb-2">
              <Video size={18} className="text-purple-600" />
              Latest Videos
            </h3>
            <div className="space-y-3">
              {stats.latestVideos.length > 0 ? (
                stats.latestVideos.map((vid, i) => (
                  <div key={i} className="p-3 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="font-medium text-gray-800 text-sm truncate">{vid.title}</div>
                    <div className="text-xs text-gray-500 mt-1">{vid.view_count} views</div>
                  </div>
                ))
              ) : (
                <div className="py-4 text-center text-gray-500 text-sm">No videos yet</div>
              )}
            </div>
          </div>

          {/* Latest Articles */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow duration-300">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2 border-b pb-2">
              <FileText size={18} className="text-indigo-600" />
              Latest Articles
            </h3>
            <div className="space-y-3">
              {stats.latestArticles.length > 0 ? (
                stats.latestArticles.map((art, i) => (
                  <div key={i} className="p-3 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="font-medium text-gray-800 text-sm truncate">{art.title}</div>
                    <div className="text-xs text-gray-500 mt-1">{art.view_count} views</div>
                  </div>
                ))
              ) : (
                <div className="py-4 text-center text-gray-500 text-sm">No articles yet</div>
              )}
            </div>
          </div>
        </div>

        {/* Row 4: Most Viewed */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Most Viewed Video Card */}
          {stats.mostViewedVideo && (
            <div className="bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-shadow duration-300">
              <div className="p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2 border-b pb-2">
                  <Eye size={18} className="text-purple-600" />
                  Most Viewed Video
                </h3>

                {/* Unified Card Content */}
                <div className="rounded-xl overflow-hidden shadow-md border border-gray-100">
                  <img 
                    src={stats.mostViewedVideo.thumbnail_image || '/images/default-video-thumbnail.png'} 
                    alt={stats.mostViewedVideo.title}
                    className="w-full h-40 object-cover"
                    onError={(e) => e.target.src = '/images/default-video-thumbnail.png'}
                  />
                  <div className="p-4">
                    <h4 className="text-base font-semibold text-primary mb-2">{stats.mostViewedVideo.title}</h4>
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">{stats.mostViewedVideo.description}</p>
                    <div className="flex justify-between text-xs text-secondary pt-2 border-t border-gray-100">
                      <span>{stats.mostViewedVideo.view_count} views</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Most Viewed Article Card */}
          {stats.mostViewedArticle && (
            <div className="bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-shadow duration-300">
              <div className="p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2 border-b pb-2">
                  <FileText size={18} className="text-indigo-600" />
                  Most Viewed Article
                </h3>

                {/* Unified Card Content */}
                <div className="rounded-xl overflow-hidden shadow-md border border-gray-100">
                  
                  <div className="p-4">
                    <h4 className="text-base font-semibold text-primary mb-2">{stats.mostViewedArticle.title}</h4>
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">{stats.mostViewedArticle.description}</p>
                    <div className="flex justify-between text-xs text-secondary pt-2 border-t border-gray-100">
                      <span>By: {stats.mostViewedArticle.author || "Government"}</span>
                      <div className="flex items-center gap-1">
                        <span>{stats.mostViewedArticle.view_count} views</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}