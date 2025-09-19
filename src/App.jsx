import { useState } from 'react'
import './App.css'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import HomePage from './pages/home/homePage'
import LoginPage from './pages/home/loginPage'
import RegisterPage from './pages/home/registerPage'
import FarmerHomePage from './pages/home/farmerHomePage'
//Communication Management
import AboutUsPage from "./pages/AboutUsPage/AboutUsPage";
import AboutTargets from "./pages/AboutUsPage/AboutTargets";
import FarmerReviews from "./pages/AboutUsPage/FarmerReviews";
import DriverReviews from "./pages/AboutUsPage/DriverReviews";
import AboutUsDashboard from "./pages/AboutUsPage/AboutUsDashboard";
import FAQView from "./pages/FAQ/FAQView";
import FAQDashboardPage from "./pages/FAQ/FAQDashboardPage";
import ContactUsPage from './pages/ContactUs/ContactUsPage'
import ContactUsDashboard from "./pages/ContactUs/ContactUsDashboard"
import TicketsViews from "./pages/Tickets/TicketsViews"
import TicketsDashboard from "./pages/Tickets/TicketsDashboard"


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

            {/* Communication Management */}
            {/* About Us */}
            <Route path="/about" element={<AboutUsPage />} />
            <Route path="/aboutFarmer" element={<FarmerReviews />} />
            <Route path="/aboutDriver" element={<DriverReviews />} />
            <Route path="/aboutDash" element={<AboutUsDashboard />} />
            <Route path="/aboutTargets" element={<AboutTargets />} />
                        
            {/* Contact Us */}
            <Route path="/contact" element={<ContactUsPage />} />
            <Route path="/contactDash" element={<ContactUsDashboard />} />

            {/* FAQ */}
            <Route path="/faq" element={<FAQView />} />
            <Route path="/faqDash" element={<FAQDashboardPage />} />

            {/* Tickets */}
            <Route path="/ticket" element={<TicketsViews />} />
            <Route path="/ticketDash" element={<TicketsDashboard />} />
            
          </Routes>
        </BrowserRouter>
        <Toaster position="top-right" />
      </AuthProvider>
    </>
  )
}

export default App