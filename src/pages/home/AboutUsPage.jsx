import React from "react";
import Footer from "../../components/footer";
import Header from "../../components/header";
import Title from "../../components/AboutUs/Title";
import Introduction from "../../components/AboutUs/Introduction";
import Features from "../../components/AboutUs/Features";
import Reviews from "../../components/AboutUs/Reviews";

export default function AboutUsPage() {
  return (
    <div className="min-h-screen w-full">
      <Header />

      <div className="w-full min-h-[calc(100vh-140px)] bg-gradient-to-b from-green-50 to-white">
        <Title />
        <Introduction />
        <Features />
        <Reviews />
        <Footer />
      </div>
    </div>
  );
}
