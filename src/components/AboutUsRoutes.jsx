import { Routes, Route } from 'react-router-dom';
import AboutUsPage from '../pages/AboutUsPage/AboutUsPage';
import FarmerReviews from '../pages/AboutUsPage/FarmerReviews';
import AboutUsDashboard from '../pages/AboutUsPage/AboutUsDashboard';
import DriverReviews from '../pages/AboutUsPage/DriverReviews';

export default function AboutUsRoutes() {
  return (
    <Routes>
      <Route path="/" element={<AboutUsPage />} />
      <Route path="/reviews/farmers" element={<FarmerReviews />} />
      <Route path="/reviews/drivers" element={<DriverReviews />} />
      <Route path="/admin" element={<AboutUsDashboard />} />
    </Routes>
  );
}