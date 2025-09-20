import ArticleCard from "./ArticleCard.jsx";

export default function ArticleSection({ articles }) {
  return (
    <section className="mb-12 mt-12">
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {articles.length === 0 ? (
          <p className="text-gray-500">No articles found.</p>
        ) : (
          articles.map((article) => (
            <ArticleCard
              key={article._id}
              title={article.title}
              description={article.description}
              author={article.author}
              date={article.date}
            />
          ))
        )}
      </div>
    </section>
  );
}
