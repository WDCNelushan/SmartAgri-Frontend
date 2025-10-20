import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import Header from "../../components/header.jsx";
import Footer from "../../components/footer.jsx";
import DetailLayout from "../../components/Awareness/DetailLayout.jsx";

export default function ArticleDetail() {
  const { id } = useParams();
  const [article, setArticle] = useState(null);
  const [viewCount, setViewCount] = useState(0);
  const viewRecorded = useRef(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    viewRecorded.current = false;

    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    const fetchArticleAndIncrementView = async () => {
      if (!id || viewRecorded.current) return;

      try {
        const token = localStorage.getItem("token");
        
        // Fetch article details first
        const articleResponse = await axios.get(`http://localhost:5000/api/articles/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        
        if (mounted.current) {
          setArticle(articleResponse.data);
          setViewCount(articleResponse.data.view_count);
        }

        // Increment view count (only once)
        if (!viewRecorded.current) {
          viewRecorded.current = true;
          
          const viewResponse = await axios.patch(
            `http://localhost:5000/api/articles/${id}/views`,
            {},
            { headers: { Authorization: `Bearer ${token}` } }
          );

          if (mounted.current) {
            setViewCount(viewResponse.data.totalViews || viewResponse.data.article.view_count);
          }
        }

      } catch (error) {
        console.error("Error fetching article details", error);
        viewRecorded.current = false; // Reset on error
      }
    };

    fetchArticleAndIncrementView();
  }, [id]);

  if (!article) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-green-50 to-white">
        <p className="text-[#0A400C] text-lg">Loading article...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-green-50 to-white">
      <Header />

      <DetailLayout
        title={article.title}
        meta={
          <>
            <span>
              <strong>Author:</strong> {article.author}
            </span>
            <span>
              <strong>Published:</strong>{" "}
              {new Date(article.publish_date).toLocaleDateString()}
            </span>
            <span>
              <strong>Views:</strong> {viewCount ?? 0}
            </span>
            <span>
              <strong>Source:</strong>{" "}
              <a
                href={article.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 underline"
              >
                Official Link
              </a>
            </span>
          </>
        }
      >
        {/* Article Image */}
        {article.image && (
          <div className="mb-6">
            <img
              src={article.image}
              alt={article.title}
              className="w-full max-w-2xl mx-auto rounded-lg shadow-md"
            />
          </div>
        )}

        {/* Description */}
        <p className="text-lg text-gray-700 mb-6">
          {article.description || "No summary available."}
        </p>

        {/* Full Body */}
        <div className="whitespace-pre-line">
          {article.body || "No detailed information available."}
        </div>
      </DetailLayout>

      <Footer />
    </div>
  );
}
