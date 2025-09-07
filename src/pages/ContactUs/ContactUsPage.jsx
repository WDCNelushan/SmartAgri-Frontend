// import { Mail, Phone, MapPin, Clock, Send } from 'lucide-react';
// import { useState } from 'react';

// export default function ContactUsPage() {
//   const [formData, setFormData] = useState({
//     name: '',
//     email: '',
//     subject: '',
//     message: ''
//   });

//   const handleInputChange = (e) => {
//     const { name, value } = e.target;
//     setFormData(prev => ({
//       ...prev,
//       [name]: value
//     }));
//   };

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     // Handle form submission here
//     console.log('Form submitted:', formData);
//     alert('Thank you for your message! We will get back to you soon.');
//     setFormData({ name: '', email: '', subject: '', message: '' });
//   };

//   return (
//     <div className="py-20 px-4">
//       <div className="max-w-6xl mx-auto">
//         {/* Header Section */}
//         <div className="text-center mb-16">
//           <h1 className="text-4xl font-bold text-green-800 mb-4">Contact Us</h1>
//           <p className="text-xl text-gray-600 max-w-2xl mx-auto">
//             Have questions about our products or need agricultural advice? We're here to help you grow your farming success.
//           </p>
//         </div>

//         <div className="grid lg:grid-cols-2 gap-12">
//           {/* Contact Information */}
//           <div className="space-y-8">
//             <div>
//               <h2 className="text-2xl font-bold text-green-800 mb-6">Get in Touch</h2>
//               <p className="text-gray-600 mb-8">
//                 Our team of agricultural experts is ready to assist you with any questions about our products, 
//                 farming techniques, or how to optimize your agricultural operations.
//               </p>
//             </div>

//             {/* Contact Details */}
//             <div className="space-y-6">
//               <div className="flex items-start space-x-4">
//                 <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
//                   <Phone className="w-6 h-6 text-green-800" />
//                 </div>
//                 <div>
//                   <h3 className="text-lg font-semibold text-green-800 mb-1">Phone</h3>
//                   <p className="text-gray-600">+1 (555) 123-4567</p>
//                   <p className="text-sm text-gray-500">Monday - Friday, 8:00 AM - 6:00 PM</p>
//                 </div>
//               </div>

//               <div className="flex items-start space-x-4">
//                 <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
//                   <Mail className="w-6 h-6 text-green-800" />
//                 </div>
//                 <div>
//                   <h3 className="text-lg font-semibold text-green-800 mb-1">Email</h3>
//                   <p className="text-gray-600">support@smartagri.com</p>
//                   <p className="text-sm text-gray-500">We'll respond within 24 hours</p>
//                 </div>
//               </div>

//               <div className="flex items-start space-x-4">
//                 <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
//                   <MapPin className="w-6 h-6 text-green-800" />
//                 </div>
//                 <div>
//                   <h3 className="text-lg font-semibold text-green-800 mb-1">Address</h3>
//                   <p className="text-gray-600">
//                     123 Agriculture Boulevard<br />
//                     Farm Valley, CA 95123<br />
//                     United States
//                   </p>
//                 </div>
//               </div>

//               <div className="flex items-start space-x-4">
//                 <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
//                   <Clock className="w-6 h-6 text-green-800" />
//                 </div>
//                 <div>
//                   <h3 className="text-lg font-semibold text-green-800 mb-1">Business Hours</h3>
//                   <p className="text-gray-600">
//                     Monday - Friday: 8:00 AM - 6:00 PM<br />
//                     Saturday: 9:00 AM - 4:00 PM<br />
//                     Sunday: Closed
//                   </p>
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* Contact Form */}
//           <div className="bg-white p-8 rounded-lg shadow-lg border border-green-100">
//             <h2 className="text-2xl font-bold text-green-800 mb-6">Send us a Message</h2>
//             <form onSubmit={handleSubmit} className="space-y-6">
//               <div className="grid md:grid-cols-2 gap-4">
//                 <div>
//                   <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
//                     Full Name *
//                   </label>
//                   <input
//                     type="text"
//                     id="name"
//                     name="name"
//                     value={formData.name}
//                     onChange={handleInputChange}
//                     required
//                     className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors duration-200"
//                     placeholder="Your full name"
//                   />
//                 </div>
//                 <div>
//                   <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
//                     Email Address *
//                   </label>
//                   <input
//                     type="email"
//                     id="email"
//                     name="email"
//                     value={formData.email}
//                     onChange={handleInputChange}
//                     required
//                     className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors duration-200"
//                     placeholder="your.email@example.com"
//                   />
//                 </div>
//               </div>

//               <div>
//                 <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-2">
//                   Subject *
//                 </label>
//                 <select
//                   id="subject"
//                   name="subject"
//                   value={formData.subject}
//                   onChange={handleInputChange}
//                   required
//                   className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors duration-200"
//                 >
//                   <option value="">Select a subject</option>
//                   <option value="product-inquiry">Product Inquiry</option>
//                   <option value="technical-support">Technical Support</option>
//                   <option value="pricing">Pricing Information</option>
//                   <option value="partnership">Partnership Opportunities</option>
//                   <option value="feedback">Feedback & Suggestions</option>
//                   <option value="other">Other</option>
//                 </select>
//               </div>

//               <div>
//                 <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
//                   Message *
//                 </label>
//                 <textarea
//                   id="message"
//                   name="message"
//                   value={formData.message}
//                   onChange={handleInputChange}
//                   required
//                   rows={5}
//                   className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors duration-200 resize-vertical"
//                   placeholder="Tell us how we can help you..."
//                 ></textarea>
//               </div>

//               <button
//                 type="submit"
//                 className="w-full bg-green-800 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200 flex items-center justify-center space-x-2"
//               >
//                 <Send className="w-5 h-5" />
//                 <span>Send Message</span>
//               </button>
//             </form>
//           </div>
//         </div>

//         {/* Additional Information Section */}
//         <div className="mt-16 bg-green-50 rounded-lg p-8">
//           <div className="text-center mb-8">
//             <h2 className="text-2xl font-bold text-green-800 mb-4">Why Contact SmartAgri?</h2>
//           </div>
//           <div className="grid md:grid-cols-3 gap-8">
//             <div className="text-center">
//               <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
//                 <Phone className="w-8 h-8 text-green-800" />
//               </div>
//               <h3 className="text-lg font-semibold text-green-800 mb-2">Expert Consultation</h3>
//               <p className="text-gray-600">
//                 Get personalized advice from our agricultural experts to optimize your farming operations.
//               </p>
//             </div>
//             <div className="text-center">
//               <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
//                 <Mail className="w-8 h-8 text-green-800" />
//               </div>
//               <h3 className="text-lg font-semibold text-green-800 mb-2">Product Support</h3>
//               <p className="text-gray-600">
//                 Need help choosing the right products? Our team will guide you to the best solutions.
//               </p>
//             </div>
//             <div className="text-center">
//               <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
//                 <MapPin className="w-8 h-8 text-green-800" />
//               </div>
//               <h3 className="text-lg font-semibold text-green-800 mb-2">Local Partnerships</h3>
//               <p className="text-gray-600">
//                 Explore partnership opportunities and connect with local agricultural networks.
//               </p>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }