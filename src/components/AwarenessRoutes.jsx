import { Routes, Route } from 'react-router-dom';
import GovSupport from '../pages/awarenessPage/gov_support';
import UploadVideoForm from '../pages/awarenessPage/videoForm.jsx';
import UploadArticleForm from '../pages/awarenessPage/articleForm.jsx';
import UploadTipForm from '../pages/awarenessPage/tipsForm.jsx';
import Tips from '../pages/awarenessPage/tips';
import VideoDetail from '../pages/awarenessPage/videoDetail';
import ArticleDetail from '../pages/awarenessPage/articleDetail';

export default function AwarenessRoutes() {
  return (
    <Routes>
      <Route path="/" element={<GovSupport />} />
      <Route path="/tips" element={<Tips />} />
      <Route path="/videoForm" element={<UploadVideoForm />} />
      <Route path="/videoForm/:id" element={<UploadVideoForm />} />
      <Route path="/articleForm" element={<UploadArticleForm />} />
      <Route path="/articleForm/:id" element={<UploadArticleForm />} />
      <Route path="/tipsForm" element={<UploadTipForm />} />
      <Route path="/tipsForm/:id" element={<UploadTipForm />} />
      <Route path="/video/:id" element={<VideoDetail />} />
      <Route path="/article/:id" element={<ArticleDetail />} />
    </Routes>
  );
}