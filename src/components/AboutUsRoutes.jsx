import { Routes, Route } from 'react-router-dom';
import AboutUsPage from '../pages/home/AboutUsPage';
import FarmerReviews from '../pages/Farmer/FarmerReviews';
import AboutUsDashboard from '../pages/admin/AboutUsDashboard';
import DriverReviews from '../pages/driver/DriverReviews';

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