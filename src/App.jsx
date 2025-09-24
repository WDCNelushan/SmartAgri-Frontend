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
import AdminHomePage from './pages/home/adminHomePage'
import ProfilePage from './pages/home/profilePage';
<<<<<<< HEAD
import EditUserProfile from './pages/home/egitUserProfilePage'
import EditOfficerProfile from './pages/home/editOfficerProfilePage'
import GovSupport from './pages/home/gov_support'
//Communication Management
import AboutUsPage from "./pages/AboutUsPage/AboutUsPage";





// import ContactUsDashboard from "./pages/ContactUs/ContactUsDashboard"
// import TicketsViews from "./pages/Tickets/TicketsViews"

import AboutTargets from "./pages/AboutUsPage/AboutTargets";
import FarmerReviews from "./pages/Farmer/FarmerReviews";
import DriverReviews from "./pages/AboutUsPage/DriverReviews";
import AboutUsDashboard from "./pages/AboutUsPage/AboutUsDashboard";
import FAQView from "./pages/FAQ/FAQView";
import FAQDashboardPage from "./pages/FAQ/FAQDashboardPage";
import ContactUsPage from './pages/ContactUs/ContactUsPage'
import ContactUsDashboard from "./pages/ContactUs/ContactUsDashboard"
import TicketsViews from "./pages/Tickets/TicketsViews"
import TicketsDashboard from "./pages/Tickets/TicketsDashboard"
=======
import EditProfilePage from './pages/home/egitProfilePage';
import AboutTargets from "./pages/home/AboutTargets";
import ContactUsPage from './pages/home/ContactUsPage';
import FAQView from "./pages/home/FAQView";
import TicketsViews from "./pages/home/TicketsViews";
>>>>>>> feature/crop_management/Asuzon
import CropOverview from "./pages/home/cropOverView";
import GovSupport from './pages/home/gov_support';
import AwarenessRoutes from './components/AwarenessRoutes';
import AboutUsRoutes from './components/AboutUsRoutes';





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
<<<<<<< HEAD
              <Route path = "/farmer/*" element = {<FarmerHomePage />} />
              <Route path = "/buyer/*" element = {<BuyerHomePage />} />
              <Route path = "/driver/*" element = {<DriverHomePage />} />
              <Route path = "/agriOfficer/*" element = {<AgriOfficerHomePage />} />
              <Route path = "/admin/*" element = {<AdminHomePage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/edit-user-profile" element={<EditUserProfile />} />
              <Route path="/edit-officer-profile" element={<EditOfficerProfile/>}/>
              <Route path="/about" element={<AboutUsPage />} />
              <Route path="/reviews" element={<FarmerReviews />} />
              <Route path="/admin/aboutus" element={<AboutUsDashboard />} />
              <Route path="/Awareness" element={<GovSupport />} />
=======
              <Route path="/farmer/*" element={<FarmerHomePage />} />
              <Route path="/buyer/*" element={<BuyerHomePage />} />
              <Route path="/driver/*" element={<DriverHomePage />} />
              <Route path="/agriOfficer/*" element={<AgriOfficerHomePage />} />
              <Route path="/admin/*" element={<AdminHomePage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/profile/edit" element={<EditProfilePage />} />
              <Route path="/target" element={<AboutTargets />} />
              <Route path="/contact" element={<ContactUsPage />} />
              <Route path="/faq" element={<FAQView />} />
              <Route path="/tickets" element={<TicketsViews />} />
              <Route path="/awareness" element={<GovSupport />} />
              <Route path="/about/*" element={<AboutUsRoutes />} />
              <Route path="/awareness/*" element={<AwarenessRoutes />} />
>>>>>>> feature/crop_management/Asuzon
              <Route path="/crop/:cropId" element={<CropOverview />} />

           
              
              

             
            </Routes>

          </BrowserRouter>
          <Toaster position="top-right" />
        </CartProvider>

      </AuthProvider>

    </>
  )
}

export default App
