import Footer from "../../components/footer";
import Header from "../../components/header";
import { Link, Routes, Route } from 'react-router-dom';

export default function HomePage() {
  return (
    <div className='h-screen w-full'>
        <Header/>

        <div className='w-full h-[calc(100vh-70px)] bg-gray-100'>
          <Routes path="/*">
            <Route path="/" element={<h1>Home page</h1>}/>
            
          </Routes>
        </div>
        
        <Footer/>

    </div>
  );
}