import { useState } from 'react';
import Header from '../../components/header.jsx';
import Footer from '../../components/footer.jsx';
import SearchBar from '../../components/SearchBar.jsx';
import CategorySection from '../../components/CategorySection.jsx';
import ArticleCard from '../../components/ArticleCard.jsx';
//import useVideos from '../../hooks/useVideos.js';
//import useArticles from '../../hooks/useArticles.js';

export default function GovSupport(){
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('gov-support');
  
  // Sample data - replace with API calls
  const videoCategories = [
    {
      name: 'Crop Cultivation',
      videos: [
        {
          id: 1,
          title: 'Rice Cultivation Techniques',
          description: 'Learn modern rice farming methods that increase yield and reduce water consumption.',
          thumbnail: 'https://images.unsplash.com/photo-1590620240073-9d2bef0c4501',
          duration: '15:30',
          views: '2.5K'
        },
        {
          id: 1,
          title: 'Rice Cultivation Techniques',
          description: 'Learn modern rice farming methods that increase yield and reduce water consumption.',
          thumbnail: 'https://images.unsplash.com/photo-1590620240073-9d2bef0c4501',
          duration: '15:30',
          views: '2.5K'
        },
        {
          id: 1,
          title: 'Rice Cultivation Techniques',
          description: 'Learn modern rice farming methods that increase yield and reduce water consumption.',
          thumbnail: 'https://images.unsplash.com/photo-1590620240073-9d2bef0c4501',
          duration: '15:30',
          views: '2.5K'
        },
        {
          id: 1,
          title: 'Rice Cultivation Techniques',
          description: 'Learn modern rice farming methods that increase yield and reduce water consumption.',
          thumbnail: 'https://images.unsplash.com/photo-1590620240073-9d2bef0c4501',
          duration: '15:30',
          views: '2.5K'
        },
        {
          id: 1,
          title: 'Rice Cultivation Techniques',
          description: 'Learn modern rice farming methods that increase yield and reduce water consumption.',
          thumbnail: 'https://images.unsplash.com/photo-1590620240073-9d2bef0c4501',
          duration: '15:30',
          views: '2.5K'
        },
        {
          id: 1,
          title: 'Rice Cultivation Techniques',
          description: 'Learn modern rice farming methods that increase yield and reduce water consumption.',
          thumbnail: 'https://images.unsplash.com/photo-1590620240073-9d2bef0c4501',
          duration: '15:30',
          views: '2.5K'
        }

        // More videos...
      ]
    },
    {
      name: 'Crop Cultivation',
      videos: [
        {
          id: 1,
          title: 'Rice Cultivation Techniques',
          description: 'Learn modern rice farming methods that increase yield and reduce water consumption.',
          thumbnail: 'https://images.unsplash.com/photo-1590620240073-9d2bef0c4501',
          duration: '15:30',
          views: '2.5K'
        },
        {
          id: 1,
          title: 'Rice Cultivation Techniques',
          description: 'Learn modern rice farming methods that increase yield and reduce water consumption.',
          thumbnail: 'https://images.unsplash.com/photo-1590620240073-9d2bef0c4501',
          duration: '15:30',
          views: '2.5K'
        },
        {
          id: 1,
          title: 'Rice Cultivation Techniques',
          description: 'Learn modern rice farming methods that increase yield and reduce water consumption.',
          thumbnail: 'https://images.unsplash.com/photo-1590620240073-9d2bef0c4501',
          duration: '15:30',
          views: '2.5K'
        },
        {
          id: 1,
          title: 'Rice Cultivation Techniques',
          description: 'Learn modern rice farming methods that increase yield and reduce water consumption.',
          thumbnail: 'https://images.unsplash.com/photo-1590620240073-9d2bef0c4501',
          duration: '15:30',
          views: '2.5K'
        },
        {
          id: 1,
          title: 'Rice Cultivation Techniques',
          description: 'Learn modern rice farming methods that increase yield and reduce water consumption.',
          thumbnail: 'https://images.unsplash.com/photo-1590620240073-9d2bef0c4501',
          duration: '15:30',
          views: '2.5K'
        },
        {
          id: 1,
          title: 'Rice Cultivation Techniques',
          description: 'Learn modern rice farming methods that increase yield and reduce water consumption.',
          thumbnail: 'https://images.unsplash.com/photo-1590620240073-9d2bef0c4501',
          duration: '15:30',
          views: '2.5K'
        }

        // More videos...
      ]
    },
    {
      name: 'Crop Cultivation',
      videos: [
        {
          id: 1,
          title: 'Rice Cultivation Techniques',
          description: 'Learn modern rice farming methods that increase yield and reduce water consumption.',
          thumbnail: 'https://images.unsplash.com/photo-1590620240073-9d2bef0c4501',
          duration: '15:30',
          views: '2.5K'
        },
        {
          id: 1,
          title: 'Rice Cultivation Techniques',
          description: 'Learn modern rice farming methods that increase yield and reduce water consumption.',
          thumbnail: 'https://images.unsplash.com/photo-1590620240073-9d2bef0c4501',
          duration: '15:30',
          views: '2.5K'
        },
        {
          id: 1,
          title: 'Rice Cultivation Techniques',
          description: 'Learn modern rice farming methods that increase yield and reduce water consumption.',
          thumbnail: 'https://images.unsplash.com/photo-1590620240073-9d2bef0c4501',
          duration: '15:30',
          views: '2.5K'
        },
        {
          id: 1,
          title: 'Rice Cultivation Techniques',
          description: 'Learn modern rice farming methods that increase yield and reduce water consumption.',
          thumbnail: 'https://images.unsplash.com/photo-1590620240073-9d2bef0c4501',
          duration: '15:30',
          views: '2.5K'
        },
        {
          id: 1,
          title: 'Rice Cultivation Techniques',
          description: 'Learn modern rice farming methods that increase yield and reduce water consumption.',
          thumbnail: 'https://images.unsplash.com/photo-1590620240073-9d2bef0c4501',
          duration: '15:30',
          views: '2.5K'
        },
        {
          id: 1,
          title: 'Rice Cultivation Techniques',
          description: 'Learn modern rice farming methods that increase yield and reduce water consumption.',
          thumbnail: 'https://images.unsplash.com/photo-1590620240073-9d2bef0c4501',
          duration: '15:30',
          views: '2.5K'
        }

        // More videos...
      ]
    },
    // More categories...
  ];
  
  const articles = [
    {
      id: 1,
      title: 'PM-KISAN Scheme: Complete Guide for Farmers',
      description: 'Learn how to enroll in the Pradhan Mantri Kisan Samman Nidhi scheme...',
      author: 'Ministry of Agriculture',
      date: 'Aug 15, 2023'
    },
    {
      id: 1,
      title: 'PM-KISAN Scheme: Complete Guide for Farmers',
      description: 'Learn how to enroll in the Pradhan Mantri Kisan Samman Nidhi scheme...',
      author: 'Ministry of Agriculture',
      date: 'Aug 15, 2023'
    },
    {
      id: 1,
      title: 'PM-KISAN Scheme: Complete Guide for Farmers',
      description: 'Learn how to enroll in the Pradhan Mantri Kisan Samman Nidhi scheme...',
      author: 'Ministry of Agriculture',
      date: 'Aug 15, 2023'
    },
    {
      id: 1,
      title: 'PM-KISAN Scheme: Complete Guide for Farmers',
      description: 'Learn how to enroll in the Pradhan Mantri Kisan Samman Nidhi scheme...',
      author: 'Ministry of Agriculture',
      date: 'Aug 15, 2023'
    },
    // More articles...
  ];
  
  const handleSearch = (term) => {
    setSearchTerm(term);
    // Implement search functionality
  };
  
  return (
    <div className="min-h-screen flex flex-col">
      <Header/>
      
      <main className="flex-1 bg-gradient-to-b from-green-50 to-white py-8">
        <div className="container mx-auto px-4 max-w-7xl">
          {/* Tabs */}
          <div className="flex mb-8 border-b border-gray-300 overflow-x-auto">
            <button 
              className={`px-6 py-3 font-medium border-b-2 ${
                activeTab === 'gov-support' 
                  ? 'text-primary border-primary' 
                  : 'text-gray-500 border-transparent'
              }`}
              onClick={() => setActiveTab('gov-support')}
            >
              Gov Support
            </button>
            <button 
              className={`px-6 py-3 font-medium border-b-2 ${
                activeTab === 'tips' 
                  ? 'text-primary border-primary' 
                  : 'text-gray-500 border-transparent'
              }`}
              onClick={() => setActiveTab('tips')}
            >
              Tips & Techniques
            </button>
            <button 
              className={`px-6 py-3 font-medium border-b-2 ${
                activeTab === 'weather' 
                  ? 'text-primary border-primary' 
                  : 'text-gray-500 border-transparent'
              }`}
              onClick={() => setActiveTab('weather')}
            >
              Weather Advisory
            </button>
          </div>
          
          {/* Search Bar */}
          <SearchBar onSearch={handleSearch} />
          
          {/* Tutorials Section */}
          <section className="mb-12">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-primary">Educational Tutorials</h2>
              <a href="#" className="text-secondary font-medium hover:underline">View All</a>
            </div>
            
            {/* Video Categories */}
            {videoCategories.map(category => (
              <CategorySection 
                key={category.name} 
                category={category} 
                searchTerm={searchTerm}
              />
            ))}
          </section>
          
          {/* Articles Section */}
          <section className="mb-12">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-primary">Government Support Articles</h2>
              <a href="#" className="text-secondary font-medium hover:underline">View All</a>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {articles.map(article => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          </section>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

