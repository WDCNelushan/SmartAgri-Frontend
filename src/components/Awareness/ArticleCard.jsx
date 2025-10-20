export default function ArticleCard({ article }) {
  return (
    <div className="bg-white rounded-xl overflow-hidden shadow-md border border-gray-100 hover:shadow-lg transition-shadow duration-300 hover:-translate-y-1 transition-transform">
      <div className="p-5">
        <h3 className="text-lg font-semibold text-primary mb-3">{article.title}</h3>
        <p className="text-sm text-gray-600 mb-4 line-clamp-3">{article.description}</p>
        <div className="flex justify-between items-center text-sm text-secondary pt-3 border-t border-gray-300">
          <div className="flex flex-col space-y-1">
            <span>By: {article.author || "Government"}</span>
            <span>{new Date(article.publish_date).toLocaleDateString()}</span>
          </div>
          <div className="flex items-center space-x-1 text-gray-500">
            <span className="text-xs font-medium">{article.view_count || 0} views</span>
          </div>
        </div>
      </div>
    </div>
  );
}
