import React, { useState } from 'react';
import { Shield, Leaf, Truck, Settings, FileText } from 'lucide-react';
import Footer from "../../components/footer";
import Header from "../../components/header";
import { mockReviewsData } from "../../components/AboutUs/ReviewsData";
import FarmersReviews from "../../components/AboutUs/FarmersReviews";
import DriversReviews from "../../components/AboutUs/DriversReviews";
import SystemReviews from "../../components/AboutUs/SystemReviews";
// import ReportGenerator from "../../components/AboutUs/ReportGenerator";
import DeleteConfirmModal from "../../components/AboutUs/DeleteConfirmModal";
import NotificationToast from "../../components/AboutUs/NotificationToast";

const AboutUsDashboard = () => {
  const [activeTab, setActiveTab] = useState('farmers');
  const [reviewsData, setReviewsData] = useState(mockReviewsData);
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, review: null, type: null });
  const [notification, setNotification] = useState({ isVisible: false, message: '' });

  const tabs = [
    { id: 'farmers', label: 'Farmers Reviews', icon: Leaf, count: reviewsData.farmers.length },
    { id: 'drivers', label: 'Drivers Reviews', icon: Truck, count: reviewsData.drivers.length },
    { id: 'system', label: 'System Reviews', icon: Settings, count: reviewsData.system.length },
    { id: 'reports', label: 'Reports', icon: FileText, count: null }
  ];

  const handleDeleteClick = (review, type) => {
    setDeleteModal({ isOpen: true, review, type });
  };

  const handleDeleteConfirm = () => {
    const { review, type } = deleteModal;
    
    setReviewsData(prev => ({
      ...prev,
      [type]: prev[type].filter(r => r.id !== review.id)
    }));

    setDeleteModal({ isOpen: false, review: null, type: null });
    setNotification({
      isVisible: true,
      message: `Review by ${review.userName} has been deleted. User will be notified via email.`
    });
  };

  const handleDeleteCancel = () => {
    setDeleteModal({ isOpen: false, review: null, type: null });
  };

  const handleNotificationClose = () => {
    setNotification({ isVisible: false, message: '' });
  };

  const getTotalReviews = () => {
    return reviewsData.farmers.length + reviewsData.drivers.length + reviewsData.system.length;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white">
      {/* Header */}
      <Header />
      <div className="bg-white border-b border-green-100 px-6 py-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center space-x-4 mb-4">
            <div className="w-12 h-12 bg-green-800 rounded-full flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-green-800">Admin Reviews Dashboard</h1>
              <p className="text-gray-600">Manage and moderate user reviews across all platforms</p>
            </div>
          </div>
          
          <div className="bg-green-50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <span className="text-green-800 font-medium">Total Reviews: {getTotalReviews()}</span>
              <div className="flex space-x-4 text-sm text-green-700">
                <span>Farmers: {reviewsData.farmers.length}</span>
                <span>Drivers: {reviewsData.drivers.length}</span>
                <span>System: {reviewsData.system.length}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-green-100 px-6">
        <div className="max-w-7xl mx-auto">
          <nav className="flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 py-4 px-2 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'border-green-800 text-green-800'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                  {tab.count !== null && (
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      activeTab === tab.id
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-600'
                    }`}>
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
          
        </div>
       
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {activeTab === 'farmers' && (
          <FarmersReviews
            reviews={reviewsData.farmers}
            onDeleteReview={(review) => handleDeleteClick(review, 'farmers')}
          />
        )}
        {activeTab === 'drivers' && (
          <DriversReviews
            reviews={reviewsData.drivers}
            onDeleteReview={(review) => handleDeleteClick(review, 'drivers')}
          />
        )}
        {activeTab === 'system' && (
          <SystemReviews
            reviews={reviewsData.system}
            onDeleteReview={(review) => handleDeleteClick(review, 'system')}
          />
        )}
        {activeTab === 'reports' && (
          <div className="space-y-6">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-8 h-8 bg-green-800 rounded-full flex items-center justify-center">
                <FileText className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-green-800">Reports & Analytics</h2>
                <p className="text-gray-600">Generate and download comprehensive review reports</p>
              </div>
            </div>
            <ReportGenerator reviewsData={reviewsData} />
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        reviewData={deleteModal.review}
      />

      {/* Notification Toast */}
      <NotificationToast
        message={notification.message}
        isVisible={notification.isVisible}
        onClose={handleNotificationClose}
      />
       <Footer />
    </div>
  );
};

export default AboutUsDashboard;