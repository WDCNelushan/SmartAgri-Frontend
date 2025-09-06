import { useState } from "react";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import HomePage from "./pages/home/homePage";
import AboutUsPage from "./pages/AboutUsPage/AboutUsPage";
import FAQView from "./pages/FAQ/FAQView";
import ContactUsPage from "./pages/ContactUs/ContactUsPage";
import FarmerReviews from "./pages/AboutUsPage/FarmerReviews";
// import DriverReviews from "./pages/AboutUsPage/DriverReviews";
import AboutUsDashboard from "./pages/AboutUsPage/AboutUsDashBoard";



function App() {
  const [count, setCount] = useState(0);

  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/*" element={<HomePage />} />
          
          {/* About Us */}
          <Route path="/about" element={<AboutUsPage />} />
          <Route path="/aboutFarmer" element={<FarmerReviews />} />
          {/* <Route path="/aboutDriver" element={<DriverReviews />} /> */}
          <Route path="/aboutDash" element={<AboutUsDashboard />} />

          {/* FAQ */}
          <Route path="/faq" element={<FAQView />} />

          {/* Contact Us */}
          <Route path="/contact" element={<ContactUsPage />} />
          
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
