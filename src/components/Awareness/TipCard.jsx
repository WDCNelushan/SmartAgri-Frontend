// src/components/Awareness/TipCard.jsx
export default function TipCard({ tip }) {
  return (
    <div className="w-full bg-white rounded-xl shadow-md border border-gray-100 mb-6 p-5 hover:shadow-lg transition-shadow duration-300">
      {tip.image && (
        <img src={tip.image} alt={tip.title} className="w-full h-60 object-cover rounded-md mb-4" />
      )}
      <h3 className="text-xl font-semibold text-[#0A400C] mb-2">{tip.title}</h3>
      <p className="text-gray-700 mb-3">{tip.tip_text}</p>
      <div className="flex justify-between text-sm text-[#819067]">
        <span>Category: {tip.category}</span>
        <span>Likes: {tip.likes_count}</span>
      </div>
    </div>
  );
}
