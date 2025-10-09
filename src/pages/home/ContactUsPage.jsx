import React, { useState, useEffect } from "react";
import {Mail, Phone, MapPin, Clock, Send, UserPlus, LogIn, AlertTriangle} from "lucide-react";
import axios from "axios";
import { toast } from 'react-hot-toast';
import Header from "../../components/header";
import Footer from "../../components/footer";

export default function ContactUsPage() {
  const [currentUser, setCurrentUser] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (user) {
      setCurrentUser(user);
      setFormData((prev) => ({
        ...prev,
        name: user.name || "",
        email: user.email || "",
      }));
    }
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validateForm = () => {
    let newErrors = {};

    if (!formData.subject) {
      newErrors.subject = "Please select a subject.";
    }

    if (!formData.message.trim()) {
      newErrors.message = "Message is required.";
    } else if (formData.message.length < 10) {
      newErrors.message = "Message must be at least 10 characters.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        toast("Please log in to send a message.");
        return;
      }

      const newContact = {
        subject: formData.subject,
        message: formData.message,
      };

      const res = await axios.post(
        "http://localhost:5000/api/contactUs",
        newContact,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success("Message sent successfully!");
      setFormData({
        name: currentUser.name || "",
        email: currentUser.email || "",
        subject: "",
        message: "",
      });
    } catch (error) {
      console.error("Network error:", error);
      if (error.response?.data?.message) {
        toast(`❌ ${error.response.data.message}`);
      } else {
        toast("❌ Network error. Please try again later.");
      }
    }
  };

  return (
    <div className="min-h-screen w-full">
      <Header />
      <div className="w-full min-h-[calc(100vh-140px)] bg-gradient-to-b from-green-50 to-white">
        {/* Hero Section  */}
        <section className="py-20 px-4 relative overflow-hidden">
          <div className="absolute inset-0 opacity-5">
            <div className="absolute top-10 left-10 w-20 h-20 bg-green-600 rounded-full"></div>
            <div className="absolute top-32 right-20 w-16 h-16 bg-green-400 rounded-full"></div>
            <div className="absolute bottom-20 left-1/4 w-12 h-12 bg-green-500 rounded-full"></div>
          </div>

          <div className="max-w-6xl mx-auto text-center relative z-10">
            <h1 className="text-4xl md:text-5xl font-bold text-green-800 mb-6">
              Contact Us
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed mb-8">
              Have questions about our products or need agricultural advice?
              We're here to help you grow your farming success.
            </p>

            {/* Decorative Elements */}
            <div className="flex justify-center items-center space-x-4 mt-8">
              <div className="w-12 h-0.5 bg-gradient-to-r from-transparent to-green-800"></div>
              <div className="w-3 h-3 bg-green-800 rounded-full"></div>
              <div className="w-12 h-0.5 bg-gradient-to-l from-transparent to-green-800"></div>
            </div>
          </div>
        </section>

        <div className="max-w-6xl mx-auto px-4 pb-20">
          <div className="grid lg:grid-cols-2 gap-12">
            {/* Contact Information */}
            <div className="space-y-8">
              <div>
                <h2 className="text-2xl font-bold text-green-800 mb-6">
                  Get in Touch
                </h2>
                <p className="text-gray-600 mb-8">
                  Our team of agricultural experts is ready to assist you with
                  any questions about our products, farming techniques, or how
                  to optimize your agricultural operations.
                </p>
              </div>

              {/* Contact Details */}
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <Phone className="w-6 h-6 text-green-800" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-green-800 mb-1">
                      Phone
                    </h3>
                    <p className="text-gray-600">+94-11-234-5678</p>
                    <p className="text-sm text-gray-500">
                      Monday - Friday, 8:00 AM - 6:00 PM
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <Mail className="w-6 h-6 text-green-800" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-green-800 mb-1">
                      Email
                    </h3>
                    <p className="text-gray-600">support@smartagri.com</p>
                    <p className="text-sm text-gray-500">
                      We'll respond within 24 hours
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-6 h-6 text-green-800" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-green-800 mb-1">
                      Address
                    </h3>
                    <p className="text-gray-600">
                      123 Agriculture Street, <br />                      
                      Colombo 07, <br />                      
                      Sri Lanka
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <Clock className="w-6 h-6 text-green-800" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-green-800 mb-1">
                      Business Hours
                    </h3>
                    <p className="text-gray-600">
                      Monday – Sunday: Open 24 Hours
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Form or Login Prompt */}
            {!currentUser ? (
              <div className="bg-white p-8 rounded-lg shadow-lg border border-green-100 text-center">
                <div className="mb-6">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <LogIn className="w-8 h-8 text-green-800" />
                  </div>
                  <h2 className="text-2xl font-bold text-green-800 mb-4">
                    Please Sign In to Contact Us
                  </h2>
                  <p className="text-gray-600 mb-6">
                    To send us a message, please sign in to your account or
                    create a new one.
                  </p>
                </div>

                <div className="space-y-4">
                  <a
                    href="/login"
                    className="block w-full bg-green-800 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200 flex items-center justify-center space-x-2"
                  >
                    <LogIn className="w-5 h-5" />
                    <span>Log In</span>
                  </a>

                  <a
                    href="/register"
                    className="block w-full bg-white hover:bg-gray-50 text-green-800 border-2 border-green-800 px-6 py-3 rounded-lg font-medium transition-colors duration-200 flex items-center justify-center space-x-2"
                  >
                    <UserPlus className="w-5 h-5" />
                    <span>Sign Up</span>
                  </a>
                </div>

                <p className="text-sm text-gray-500 mt-6">
                  Already have an account?{" "}
                  <a
                    href="/login"
                    className="text-green-800 font-medium hover:underline"
                  >
                    Log in here
                  </a>
                </p>
              </div>
            ) : currentUser.role === "admin" ||
              currentUser.role === "agriOfficer" ? (
              <div className="bg-green-50 border border-green-200 rounded-lg p-8 text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <AlertTriangle className="w-8 h-8 text-yellow-800" />
                </div>
                {/* <h3 className="text-xl font-bold text-yellow-800 mb-2">Restricted Access</h3> */}
                <p className="text-grey-600">
                  👮‍♂️ As an <strong>{currentUser.role}</strong>, you cannot
                  submit contact requests through this form.
                  <br />
                  Please use internal support channels or email support
                  directly.
                </p>
              </div>
            ) : (
              <div className="bg-white p-8 rounded-lg shadow-lg border border-green-100">
                <h2 className="text-2xl font-bold text-green-800 mb-6">
                  Send us a Message
                </h2>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="name"
                        className="block text-sm font-medium text-gray-700 mb-2"
                      >
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={formData.name}
                        readOnly
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors duration-200"
                      />
                      {errors.name && (
                        <p className="text-red-500 text-sm mt-1">
                          {errors.name}
                        </p>
                      )}
                    </div>
                    <div>
                      <label
                        htmlFor="email"
                        className="block text-sm font-medium text-gray-700 mb-2"
                      >
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={formData.email}
                        readOnly
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors duration-200"
                      />
                      {errors.email && (
                        <p className="text-red-500 text-sm mt-1">
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="subject"
                      className="block text-sm font-medium text-gray-700 mb-2"
                    >
                      Subject *
                    </label>
                    <select
                      id="subject"
                      name="subject"
                      value={formData.subject}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors duration-200"
                    >
                      <option value="">Select a subject</option>
                      <option value="product-inquiry">Product Inquiry</option>
                      <option value="technical-support">Delivery Issue</option>
                      <option value="pricing">Pricing Information</option>
                      <option value="partnership">
                        Partnership Opportunities
                      </option>
                      <option value="feedback">Feedback & Suggestions</option>
                      <option value="complaints">Complaints</option>
                      <option value="other">Other</option>
                    </select>
                    {errors.subject && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.subject}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="message"
                      className="block text-sm font-medium text-gray-700 mb-2"
                    >
                      Message *
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleInputChange}
                      required
                      rows={5}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors duration-200 resize-vertical"
                      placeholder="Tell us how we can help you..."
                    ></textarea>
                    {errors.message && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.message}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-green-800 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200 flex items-center justify-center space-x-2"
                  >
                    <Send className="w-5 h-5" />
                    <span>Send Message</span>
                  </button>
                </form>
              </div>
            )}
          </div>

          {/* Additional Information Section */}
          <div className="mt-16 bg-green-50 rounded-lg p-8">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-green-800 mb-4">
                Why Contact SmartAgri?
              </h2>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Phone className="w-8 h-8 text-green-800" />
                </div>
                <h3 className="text-lg font-semibold text-green-800 mb-2">
                  Expert Consultation
                </h3>
                <p className="text-gray-600">
                  Get personalized advice from our agricultural experts to
                  optimize your farming operations.
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Mail className="w-8 h-8 text-green-800" />
                </div>
                <h3 className="text-lg font-semibold text-green-800 mb-2">
                  Product Support
                </h3>
                <p className="text-gray-600">
                  Need help choosing the right products? Our team will guide you
                  to the best solutions.
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <MapPin className="w-8 h-8 text-green-800" />
                </div>
                <h3 className="text-lg font-semibold text-green-800 mb-2">
                  Local Partnerships
                </h3>
                <p className="text-gray-600">
                  Explore partnership opportunities and connect with local
                  agricultural networks.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
