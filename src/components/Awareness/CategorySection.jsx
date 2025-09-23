import VideoCard from '../../components/Awareness/VideoCard.jsx';


export default function CategorySection({ category, searchTerm }){

  if (!category || !category.videos) return null;

  // Filter videos based on search term
  const filteredVideos = category.videos.filter(video => 
    video.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    video.description.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  return (
    <div className="mb-10">
      <h3 className="text-xl font-semibold text-primary mb-4 pl-2 border-l-4 border-secondary">
        {category.name}
      </h3>

      {filteredVideos.length === 0 ? (
        <p className="text-gray-500">No videos found.</p>
      ) : (
      <div className="flex overflow-x-auto gap-5 py-3 px-1 scrollbar-thin scrollbar-thumb-rounded">
        {filteredVideos.map(video => (
          <VideoCard key={video._id} video={video} />
        ))}
      </div>
      )}
    </div>
  );
};
