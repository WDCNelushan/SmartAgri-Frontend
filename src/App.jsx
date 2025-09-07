import { useState } from 'react'
import './App.css'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import HomePage from './pages/home/homePage'
import LoginPage from './pages/home/loginPage'
import RegisterPage from './pages/home/registerPage'
import FarmerHomePage from './pages/home/farmerHomePage'
//Communication Management
import AboutUsPage from "./pages/AboutUsPage/AboutUsPage";
// import FAQView from "./pages/FAQ/FAQView";
// import ContactUsPage from "./pages/ContactUs/ContactUsPage";
import FarmerReviews from "./pages/AboutUsPage/FarmerReviews";
// import DriverReviews from "./pages/AboutUsPage/DriverReviews";
import AboutUsDashboard from "./pages/AboutUsPage/AboutUsDashboard";
// import ContactUsDashboard from "./pages/ContactUs/ContactUsDashboard"
// import TicketsViews from "./pages/Tickets/TicketsViews"

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path='/*' element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path = "/farmer/*" element = {<FarmerHomePage />} />

          {/* About Us */}
          <Route path="/about" element={<AboutUsPage />} />
          <Route path="/aboutFarmer" element={<FarmerReviews />} />
          {/* <Route path="/aboutDriver" element={<DriverReviews />} /> */}
          <Route path="/aboutDash" element={<AboutUsDashboard />} />

          {/* FAQ */}
          {/* <Route path="/faq" element={<FAQView />} /> */}
          {/* <Route path="/faqDash" element={<FAQDashboard />} /> */}
          

          {/* Contact Us */}
          {/* <Route path="/contact" element={<ContactUsPage />} /> */}

          {/* Ticketings */}
          {/* <Route path="/ticket" element={<TicketsViews />} /> */}
          
          

        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" />
    </>
  )
}

export default App