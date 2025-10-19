import { useState } from "react";
import axios from "axios";
import { Heart } from "lucide-react";
import toast from "react-hot-toast";

export default function TipCard({ tip }) {
  const [likes, setLikes] = useState(tip.likes_count || 0);
  const [liked, setLiked] = useState(tip.isLiked);

  const handleLike = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.patch(
        `http://localhost:5000/api/tips/${tip._id}/like`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const tipResponse = response.data;
      setLikes(tipResponse.totalLikes);
      setLiked(tipResponse.isLiked);
      toast.success(tipResponse.message);
    } catch (err) {
      console.error("Error liking tip", err);
    }
  };

  return (
    <div className="w-full bg-white rounded-lg shadow-md border border-gray-100 mb-4 p-4 hover:shadow-lg transition-shadow duration-300">
      <div className="flex items-center gap-4">
        {/* Image Section - Left Side */}
        {tip.image && (
          <div className="flex-shrink-0">
            <img
              src={tip.image}
              alt={tip.title}
              className="w-24 h-20 object-cover rounded-md"
            />
          </div>
        )}
        
        {/* Content Section - Right Side */}
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-semibold text-[#0A400C] mb-2 truncate">{tip.title}</h3>
          <p className="text-gray-600 text-sm leading-relaxed mb-3 line-clamp-3">
            💡 {tip.tip_text}
          </p>
          
          {/* Like Section */}
          <div className="flex items-center justify-between text-sm text-[#819067]">
            <span className="text-xs flex items-center gap-1">
              ❤️ {likes} {likes === 1 ? 'like' : 'likes'}
            </span>
            <button
              onClick={handleLike}
              className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium transition-all duration-200 cursor-pointer ${
                liked 
                  ? "bg-red-100 text-red-600" 
                  : "bg-green-50 text-[#819067] hover:bg-[#819067] hover:text-white hover:scale-105"
              }`}
            >
              <Heart className={`w-3 h-3 ${liked ? 'fill-current' : ''}`} />
              {liked ? "Like" : "Like"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
