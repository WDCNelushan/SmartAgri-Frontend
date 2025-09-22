import VideoCard from "./VideoCard.jsx";
import { Link } from "react-router-dom";

export default function VideoSection({ category, videos }) { 
  return (
    <section className="mb-12">
      <h2 className="text-2xl font-semibold text-[#0A400C] mb-4">
        {category || "Videos"}
      </h2>
      {videos.length === 0 ? (
        <p className="text-gray-500">No videos found.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {videos.map((video) => (

            <Link key={video._id} to={`/awareness/video/${video._id}`} className="block">
              <VideoCard video={video} />
            </Link>
            
          ))}
        </div>
      )}
    </section>
  );
}
