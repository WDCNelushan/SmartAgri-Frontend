import { useState } from 'react'
import './App.css'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import { NotificationProvider } from './context/NotificationContext'
import HomePage from './pages/home/homePage'
import LoginPage from './pages/home/loginPage'
import ForgotPasswordPage from './pages/home/forgetPasswordPage'
import ResetPasswordPage from './pages/home/resetPasswordPage'
import VerifyEmailPage from './pages/home/verifyEmailPage'
import RegisterPage from './pages/home/registerPage'
import FarmerHomePage from './pages/home/farmerHomePage'
import DriverHomePage from './pages/home/driverHomePage'
import BuyerHomePage from './pages/home/buyerHomePage';
import AgriOfficerHomePage from './pages/home/agriOfficerHomePage'
import AdminHomePage from './pages/home/adminHomePage'
import ProfilePage from './pages/home/profilePage';
import EditUserProfile from './pages/home/editUserProfilePage';
import EditOfficerProfile from './pages/home/editOfficerProfilePage';
import ChangePasswordPage from './pages/home/changePasswordPage';
import AboutTargets from "./pages/home/AboutTargets";
import ContactUsPage from './pages/home/ContactUsPage';
import FAQView from "./pages/home/FAQView";
import TicketsViews from "./pages/home/TicketsViews";
import CropOverview from "./pages/home/cropOverView";
import GovSupport from './pages/home/gov_support';
import AwarenessRoutes from './components/AwarenessRoutes';
import AboutUsRoutes from './components/AboutUsRoutes';
import AboutUsPage from './pages/home/AboutUsPage';





function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <AuthProvider>
        <NotificationProvider>
          <CartProvider>
            <BrowserRouter>
            <Routes>
              <Route path='/*' element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
              <Route path="/verify-email" element={<VerifyEmailPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/farmer/*" element={<FarmerHomePage />} />
              <Route path="/buyer/*" element={<BuyerHomePage />} />
              <Route path="/driver/*" element={<DriverHomePage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/about" element={<AboutUsPage />} />
              <Route path="/Awareness" element={<GovSupport />} />
              <Route path="/agriOfficer/*" element={<AgriOfficerHomePage />} />
              <Route path="/admin/*" element={<AdminHomePage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/profile/edit-user" element={<EditUserProfile />} />
              <Route path="/profile/edit-officer" element={<EditOfficerProfile />} />
              <Route path="/change-password" element={<ChangePasswordPage />} />
              <Route path="/target" element={<AboutTargets />} />
              <Route path="/contact" element={<ContactUsPage />} />
              <Route path="/faq" element={<FAQView />} />
              <Route path="/tickets" element={<TicketsViews />} />
              <Route path="/awareness" element={<GovSupport />} />
              <Route path="/about/*" element={<AboutUsRoutes />} />
              <Route path="/awareness/*" element={<AwarenessRoutes />} />
              <Route path="/crop/:cropId" element={<CropOverview />} />

           
              
              

             
            </Routes>

            </BrowserRouter>
            <Toaster position="top-right" />
          </CartProvider>
        </NotificationProvider>
      </AuthProvider>

    </>
  )
}

export default App
