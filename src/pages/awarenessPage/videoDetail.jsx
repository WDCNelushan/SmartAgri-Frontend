import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import Header from "../../components/header.jsx";
import Footer from "../../components/footer.jsx";
import DetailLayout from "../../components/Awareness/DetailLayout.jsx";

export default function VideoDetail() {
  const { id } = useParams();
  const [video, setVideo] = useState(null);

  useEffect(() => {
    const fetchVideo = async () => {
      try {
        const token = localStorage.getItem("token");

        const res = await axios.get(`http://localhost:5000/api/videos/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setVideo(res.data);

        // increment views
        await axios.patch(
          `http://localhost:5000/api/videos/${id}/views`,
          {},
          { headers: { Authorization: `Bearer ${token}` } }
        );
      } catch (err) {
        console.error("Error fetching video details", err);
      }
    };

    fetchVideo();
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
              <strong>Views:</strong> {video.view_count ?? 0}
            </span>
          </>
        }
      >
        {/* Video Player */}
        <div className="mb-6">
          <video
            controls
            className="w-full rounded-lg border-2 border-green-300 shadow-md"
            src={video.content_url}
          >
            Your browser does not support the video tag.
          </video>
        </div>

        {/* Description */}
        <p>{video.description || "No description available."}</p>
      </DetailLayout>

      <Footer />
    </div>
  );
}
