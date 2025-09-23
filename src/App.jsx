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
import EditProfilePage from './pages/home/egitProfilePage';

import GovSupport from './pages/home/gov_support'
import AdminHomePage from './pages/home/adminHomePage'
import AboutUsPage from "./pages/home/AboutUsPage";
import AboutTargets from "./pages/home/AboutTargets";
import ContactUsPage from './pages/home/ContactUsPage';
import FAQView from "./pages/home/FAQView";
import TicketsViews from "./pages/home/TicketsV
import AboutUsDashboard from "./pages/agriOfficer/AboutUsDashboard";


import ContactUsDashboard from "./pages/agriOfficer/ContactUsDashboard"


import CropOverview from "./pages/home/cropOverView";


import CropOverview from "./pages/home/cropOverView";
import AwarenessRoutes from './components/AwarenessRoutes';
import AboutUsRoutes from './components/AboutUsRoutes';
import GovSupport from './pages/home/gov_support';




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
              <Route path="/awareness" element={<GovSupport />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route path="/register" element={<RegisterPage />} />

              <Route path = "/farmer/*" element = {<FarmerHomePage />} />
              <Route path = "/buyer/*" element = {<BuyerHomePage />} />
              <Route path = "/driver/*" element = {<DriverHomePage />} />
              <Route path = "/agriOfficer/*" element = {<AgriOfficerHomePage />} />
               <Route path = "/admin/*" element = {<AdminHomePage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/profile/edit" element={<EditProfilePage />} />
              <Route path="/about" element={<AboutUsPage />} />
              <Route path="/target" element={<AboutTargets />} />
              <Route path="/contact" element={<ContactUsPage />} />
              <Route path="/faq" element={<FAQView />} />
              <Route path="/tickets" element={<TicketsViews />} />
              <Route path="/admin/aboutus" element={<AboutUsDashboard />} />
              <Route path="/Awareness" element={<GovSupport />} />

              <Route path="/farmer/*" element={<FarmerHomePage />} />
              <Route path="/buyer/*" element={<BuyerHomePage />} />
              <Route path="/driver/*" element={<DriverHomePage />} />
              <Route path="/agriOfficer/*" element={<AgriOfficerHomePage />} />
              <Route path="/admin/*" element={<AdminHomePage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/profile/edit" element={<EditProfilePage />} />
              <Route path="/about/*" element={<AboutUsRoutes />} />
              <Route path="/awareness/*" element={<AwarenessRoutes />} />

              <Route path="/crop/:cropId" element={<CropOverview />} />

           
              
              

             
            </Routes>

          </BrowserRouter>
          <Toaster position="top-right" />
        </CartProvider>

      </AuthProvider>

            </BrowserRouter>
            <Toaster position="top-right" />
          </CartProvider>

        </AuthProvider>

    </>
  )
}

export default App
