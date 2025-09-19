import { useState } from 'react'
import './App.css'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import HomePage from './pages/home/homePage'
import LoginPage from './pages/home/loginPage'
import RegisterPage from './pages/home/registerPage'
import FarmerHomePage from './pages/home/farmerHomePage'
import DriverHomePage from './pages/home/driverHomePage'
//Communication Management
import AboutUsPage from "./pages/AboutUsPage/AboutUsPage";
// import FAQView from "./pages/FAQ/FAQView";
// import ContactUsPage from "./pages/ContactUs/ContactUsPage";
import FarmerReviews from "./pages/AboutUsPage/FarmerReviews";
import DriverReviews from "./pages/AboutUsPage/DriverReviews";
import AboutUsDashboard from "./pages/AboutUsPage/AboutUsDashboard";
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
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/farmer/*" element={<FarmerHomePage />} />
              <Route path="/driver/*" element={<DriverHomePage />} />
              <Route path="/about" element={<AboutUsPage />} />
              <Route path="/reviews" element={<FarmerReviews />} />
              <Route path="/admin/aboutus" element={<AboutUsDashboard />} />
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