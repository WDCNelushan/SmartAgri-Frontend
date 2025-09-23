import { useState } from "react";
import axios from "axios";
import { Heart } from "lucide-react";

export default function TipCard({ tip }) {
  const [likes, setLikes] = useState(tip.likes_count || 0);
  const [liked, setLiked] = useState(false);

  const handleLike = async () => {
    if (liked) return; // Prevent multiple likes
    try {
      const token = localStorage.getItem("token");
      await axios.patch(
        `http://localhost:5000/api/tips/${tip._id}/like`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setLikes(likes + 1);
      setLiked(true);
    } catch (err) {
      console.error("Error liking tip", err);
    }
  };

  return (
    <div className="w-full bg-white rounded-xl shadow-md border border-gray-100 mb-6 p-5 hover:shadow-lg transition-shadow duration-300">
      {tip.image && (
        <img
          src={tip.image}
          alt={tip.title}
          className="w-full h-60 object-cover rounded-md mb-4"
        />
      )}
      <h3 className="text-xl font-semibold text-[#0A400C] mb-2">{tip.title}</h3>
      <p className="text-gray-700 mb-3">{tip.tip_text}</p>

      {/* Like Button */}
      <div className="flex items-center justify-between text-sm text-[#819067]">
        <span>Likes: {likes}</span>
        <button
          onClick={handleLike}
          disabled={liked}
          className={`flex items-center gap-1 px-2 py-1 rounded hover:bg-[#819067] hover:text-white transition ${
            liked ? "text-red-600 cursor-not-allowed" : "text-[#819067]"
          }`}
        >
          <Heart className="w-4 h-4" />
          {liked ? "Liked" : "Like"}
        </button>
      </div>
    </div>
  );
}
