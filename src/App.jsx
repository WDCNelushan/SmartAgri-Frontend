import { useState } from 'react'
import './App.css'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import HomePage from './pages/home/homePage'
import LoginPage from './pages/home/loginPage'
import ForgotPasswordPage from './pages/home/forgetPasswordPage'
import ResetPasswordPage from './pages/home/resetPasswordPage'
import RegisterPage from './pages/home/registerPage'
import FarmerHomePage from './pages/home/farmerHomePage'
import DriverHomePage from './pages/home/driverHomePage'
import BuyerHomePage from './pages/home/buyerHomePage';
import AgriOfficerHomePage from './pages/home/agriOfficerHomePage'
import ProfilePage from './pages/home/profilePage';
import EditProfilePage from './pages/home/egitProfilePage';
import GovSupport from './pages/home/gov_support'
//Communication Management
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
import DriverReviews from "./pages/AboutUsPage/DriverReviews";
import CropOverview from "./pages/home/cropOverView";
// import ContactUsDashboard from "./pages/ContactUs/ContactUsDashboard"
// import TicketsViews from "./pages/Tickets/TicketsViews"



function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <AuthProvider>

        <CartProvider>
          <BrowserRouter>
            <Routes>
              <Route path='/*' element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path = "/farmer/*" element = {<FarmerHomePage />} />
              <Route path = "/buyer/*" element = {<BuyerHomePage />} />
              <Route path = "/driver/*" element = {<DriverHomePage />} />
              <Route path = "/agriOfficer/*" element = {<AgriOfficerHomePage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/profile/edit" element={<EditProfilePage />} />
              <Route path="/about" element={<AboutUsPage />} />
              <Route path="/reviews" element={<FarmerReviews />} />
              <Route path="/admin/aboutus" element={<AboutUsDashboard />} />
              <Route path="/Awareness" element={<GovSupport />} />
              <Route path="/crop/:cropId" element={<CropOverview />} />
                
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
        </CartProvider>

      </AuthProvider>
    </>
  )
}

export default App
