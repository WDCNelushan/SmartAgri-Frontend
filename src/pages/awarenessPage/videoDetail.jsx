import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import Header from "../../components/header.jsx";
import Footer from "../../components/footer.jsx";
import DetailLayout from "../../components/Awareness/DetailLayout.jsx";

export default function VideoDetail() {
  const { id } = useParams();
  const [video, setVideo] = useState(null);
  const [viewCount, setViewCount] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const viewRecorded = useRef(false);

  // Helper function to format duration from seconds to readable format
  const formatDuration = (seconds) => {
    if (!seconds || seconds <= 0) return '0:00';
    
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    const fetchVideoAndIncrementView = async () => {
      if (!id || viewRecorded.current) return;

      try {
        const token = localStorage.getItem("token");

        // Fetch video details first
        const videoResponse = await axios.get(`http://localhost:5000/api/videos/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        
        console.log("Video data received:", videoResponse.data); // Debug log
        setVideo(videoResponse.data);
        setViewCount(videoResponse.data.view_count);

        // Increment view count (only once)
        if (!viewRecorded.current) {
          viewRecorded.current = true;
          
          const viewResponse = await axios.patch(
            `http://localhost:5000/api/videos/${id}/views`,
            {},
            { headers: { Authorization: `Bearer ${token}` } }
          );

          setViewCount(viewResponse.data.totalViews);
        }

      } catch (error) {
        console.error("Error fetching video details", error);
        viewRecorded.current = false; // Reset on error
      }
    };

    fetchVideoAndIncrementView();
  }, [id]);

  if (!video) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-green-50 to-white">
        <p className="text-[#0A400C] text-lg">Loading video...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-green-50 to-white">
      <Header />

      <DetailLayout
        title={video.title}
        author="Government Official"
        date={video.publish_date}
        meta={
          <>
            <span>
              <strong>Published:</strong>{" "}
              {new Date(video.publish_date).toLocaleDateString()}
            </span>
            <span>
              <strong>Views:</strong> {viewCount ?? 0}
            </span>
          </>
        }
      >
        {/* Video Player with Thumbnail */}
        <div className="mb-6">
          {!isPlaying ? (
            // Thumbnail with Play Button
            <div className="relative w-full rounded-lg border-2 border-green-300 shadow-md overflow-hidden cursor-pointer"
                 onClick={() => setIsPlaying(true)}>
              <img
                src={video.thumbnail_image}
                alt={video.title}
                className="w-full h-64 md:h-96 object-cover"
              />
              {/* Play Button Overlay */}
              <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-30 hover:bg-opacity-20 transition-all duration-300">
                <div className="bg-white bg-opacity-90 rounded-full p-4 hover:bg-opacity-100 transition-all duration-200 shadow-lg">
                  <svg
                    className="w-12 h-12 text-green-600 ml-1"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>
              </div>
              {/* Views Badge */}
              <div className="absolute bottom-2 left-2 bg-black bg-opacity-75 text-white px-2 py-1 rounded text-sm">
                {viewCount ?? 0} views
              </div>
              {/* Duration Badge (if available) */}
              {video.video_duration && (
                <div className="absolute bottom-2 right-2 bg-black bg-opacity-75 text-white px-2 py-1 rounded text-sm">
                  {formatDuration(video.video_duration)}
                </div>
              )}
            </div>
          ) : (
            // Actual Video Player
            <div className="relative">
              <video
                controls
                autoPlay
                className="w-full max-h-96 rounded-lg border-2 border-green-300 shadow-md object-contain"
                src={video.video_url}
                poster={video.thumbnail_image}
              >
                Your browser does not support the video tag.
              </video>
              {/* Back to Thumbnail Button */}
              <button
                onClick={() => setIsPlaying(false)}
                className="absolute top-2 right-2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-70 transition-all duration-200 z-10"
                title="Show thumbnail"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                </svg>
              </button>
            </div>
          )}
        </div>

        {/* Description */}
        <div className="whitespace-pre-wrap leading-relaxed text-gray-700">
          {video.description || "No description available."}
        </div>
      </DetailLayout>

      <Footer />
    </div>
  );
}
