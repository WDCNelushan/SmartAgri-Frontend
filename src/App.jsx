import { useState } from 'react'
import './App.css'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import HomePage from './pages/home/homePage'
import LoginPage from './pages/home/loginPage'
import RegisterPage from './pages/home/registerPage'
import FarmerHomePage from './pages/home/farmerHomePage'
import AboutUsPage from "./pages/AboutUsPage/AboutUsPage";
import FarmerReviews from "./pages/AboutUsPage/FarmerReviews";
import AboutUsDashboard from "./pages/AboutUsPage/AboutUsDashboard";
import GovSupport from './pages/awarenessPage/gov_support';
import UploadVideoForm from './pages/awarenessPage/videoForm.jsx';
import UploadArticleForm from './pages/awarenessPage/articleForm.jsx';
import UploadTipForm from './pages/awarenessPage/tipsForm.jsx';
import AwarenessDashboard from './pages/home/awarenessDashBoard';
import Tips from './pages/awarenessPage/tips';
import VideoDetail from './pages/awarenessPage/videoDetail';
import ArticleDetail from "./pages/awarenessPage/articleDetail";



function App() {
  const [count, setCount] = useState(0)

  return (
    <>

      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path='/*' element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path = "/farmer/*" element = {<FarmerHomePage />} />
            <Route path="/about" element={<AboutUsPage />} />
            <Route path="/reviews" element={<FarmerReviews />} />
            <Route path="/admin/aboutus" element={<AboutUsDashboard />} />
            <Route path="/agriofficer/*" element={<AwarenessDashboard />} /> 
             
            <Route path="/awareness" element={<GovSupport />} />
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
        </BrowserRouter>
        <Toaster position="top-right" />
      </AuthProvider>

    </>
  )
}

export default App
