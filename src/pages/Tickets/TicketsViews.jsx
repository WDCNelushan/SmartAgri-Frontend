// import { useState, useEffect } from 'react';
// import Footer from "../../components/footer";
// import Header from "../../components/header";
// import { Link, Routes, Route } from 'react-router-dom';
// import { Leaf, ShoppingCart, Truck, Users, MessageSquare, Plus, Eye, Reply } from 'lucide-react';



// export default function TicketsViews() {
//   return (
//     <div className='min-h-screen w-full'>
//       <Header/>

//       <div className='w-full min-h-[calc(100vh-140px)] bg-gradient-to-b from-green-50 to-white'>

//         <Routes>
          
         
//             <div>
//               {/* Hero Section */}
//               <section className="py-20 px-4">
//                 <div className="max-w-6xl mx-auto text-center">
//                   <div className="flex justify-center mb-6">
//                     <img 
//                       src={logoImg} 
//                       alt="SmartAgri Logo" 
//                       className="w-60 h-60 object-contain"
//                     />
//                   </div>
//                   <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
//                     Your trusted partner in modern agricultural solutions. Quality products for sustainable farming.
//                   </p>
//                   <div className="space-x-4">
//                     <Link to="/tickets">
//                       <button className="bg-green-800 hover:bg-green-700 text-white px-8 py-3 rounded-lg font-medium transition-colors duration-200">
//                         Support Tickets
//                       </button>
//                     </Link>
//                     <button className="border-2 border-green-800 text-green-800 hover:bg-green-800 hover:text-white px-8 py-3 rounded-lg font-medium transition-all duration-200">
//                       Learn More
//                     </button>
//                   </div>
//                 </div>
//               </section>

//               {/* Features Section */}
//               <section className="py-16 px-4 bg-white">
//                 <div className="max-w-6xl mx-auto">
//                   <h2 className="text-3xl font-bold text-center text-green-800 mb-12">Why Choose SmartAgri?</h2>
//                   <div className="grid md:grid-cols-3 gap-8">
                    
//                     <div className="text-center p-6 rounded-lg border border-green-100 hover:shadow-lg transition-shadow duration-200">
//                       <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
//                         <ShoppingCart className="w-6 h-6 text-green-800" />
//                       </div>
//                       <h3 className="text-xl font-semibold text-green-800 mb-3">Quality Products</h3>
//                       <p className="text-gray-600">Premium agricultural products sourced from trusted suppliers worldwide.</p>
//                     </div>

//                     <div className="text-center p-6 rounded-lg border border-green-100 hover:shadow-lg transition-shadow duration-200">
//                       <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
//                         <Truck className="w-6 h-6 text-green-800" />
//                       </div>
//                       <h3 className="text-xl font-semibold text-green-800 mb-3">Fast Delivery</h3>
//                       <p className="text-gray-600">Quick and reliable delivery to ensure your farming operations never stop.</p>
//                     </div>

//                     <div className="text-center p-6 rounded-lg border border-green-100 hover:shadow-lg transition-shadow duration-200">
//                       <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
//                         <Users className="w-6 h-6 text-green-800" />
//                       </div>
//                       <h3 className="text-xl font-semibold text-green-800 mb-3">Expert Support</h3>
//                       <p className="text-gray-600">24/7 customer support from agricultural experts to guide your decisions.</p>
//                     </div>
//                   </div>
//                 </div>
//               </section>

//               {/* CTA Section */}
//               <section className="py-16 px-4 bg-green-50">
//                 <div className="max-w-4xl mx-auto text-center">
//                   <h2 className="text-3xl font-bold text-green-800 mb-4">Ready to Transform Your Farm?</h2>
//                   <p className="text-lg text-gray-600 mb-8">
//                     Join thousands of farmers who trust SmartAgri for their agricultural needs.
//                   </p>
//                   <Link to="/tickets">
//                     <button className="bg-green-800 hover:bg-green-700 text-white px-8 py-3 rounded-lg font-medium transition-colors duration-200">
//                       Contact Support
//                     </button>
//                   </Link>
//                 </div>
//               </section>
//             </div>
          
//         </Routes>

//       </div>
      
//       <Footer/>
//     </div>
//   );
// }

// // User Ticketing System Component
// function TicketingSystem() {
//   const [tickets, setTickets] = useState([]);
//   const [showForm, setShowForm] = useState(false);
//   const [formData, setFormData] = useState({
//     subject: '',
//     category: 'general',
//     message: ''
//   });

//   useEffect(() => {
//     // Load tickets from localStorage
//     const savedTickets = JSON.parse(localStorage.getItem('userTickets')) || [];
//     setTickets(savedTickets);
//   }, []);

//   const handleInputChange = (e) => {
//     const { name, value } = e.target;
//     setFormData(prev => ({
//       ...prev,
//       [name]: value
//     }));
//   };

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     const newTicket = {
//       id: Date.now(),
//       subject: formData.subject,
//       category: formData.category,
//       message: formData.message,
//       status: 'open',
//       createdAt: new Date().toISOString(),
//       replies: []
//     };
    
//     const updatedTickets = [...tickets, newTicket];
//     setTickets(updatedTickets);
//     localStorage.setItem('userTickets', JSON.stringify(updatedTickets));
    
//     setFormData({ subject: '', category: 'general', message: '' });
//     setShowForm(false);
//     alert('Ticket submitted successfully!');
//   };

//   return (
//     <div className="max-w-4xl mx-auto py-8 px-4">
//       <div className="flex justify-between items-center mb-8">
//         <h1 className="text-3xl font-bold text-green-800">Support Tickets</h1>
//         <button 
//           onClick={() => setShowForm(!showForm)}
//           className="bg-green-800 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center"
//         >
//           <Plus size={20} className="mr-2" />
//           New Ticket
//         </button>
//       </div>

//       {showForm && (
//         <div className="bg-white p-6 rounded-lg shadow-md mb-8">
//           <h2 className="text-xl font-semibold text-green-800 mb-4">Create New Ticket</h2>
//           <form onSubmit={handleSubmit}>
//             <div className="mb-4">
//               <label className="block text-gray-700 mb-2">Subject</label>
//               <input
//                 type="text"
//                 name="subject"
//                 value={formData.subject}
//                 onChange={handleInputChange}
//                 className="w-full p-2 border border-gray-300 rounded"
//                 required
//               />
//             </div>
            
//             <div className="mb-4">
//               <label className="block text-gray-700 mb-2">Category</label>
//               <select
//                 name="category"
//                 value={formData.category}
//                 onChange={handleInputChange}
//                 className="w-full p-2 border border-gray-300 rounded"
//               >
//                 <option value="general">General Inquiry</option>
//                 <option value="technical">Technical Support</option>
//                 <option value="billing">Billing Issue</option>
//                 <option value="product">Product Question</option>
//               </select>
//             </div>
            
//             <div className="mb-4">
//               <label className="block text-gray-700 mb-2">Message</label>
//               <textarea
//                 name="message"
//                 value={formData.message}
//                 onChange={handleInputChange}
//                 rows="5"
//                 className="w-full p-2 border border-gray-300 rounded"
//                 required
//               ></textarea>
//             </div>
            
//             <div className="flex justify-end space-x-2">
//               <button
//                 type="button"
//                 onClick={() => setShowForm(false)}
//                 className="border border-gray-300 text-gray-700 px-4 py-2 rounded"
//               >
//                 Cancel
//               </button>
//               <button
//                 type="submit"
//                 className="bg-green-800 hover:bg-green-700 text-white px-4 py-2 rounded"
//               >
//                 Submit Ticket
//               </button>
//             </div>
//           </form>
//         </div>
//       )}

//       <div className="bg-white rounded-lg shadow-md overflow-hidden">
//         <div className="bg-green-800 text-white px-6 py-3">
//           <h2 className="text-xl font-semibold">Your Tickets</h2>
//         </div>
        
//         {tickets.length === 0 ? (
//           <div className="p-6 text-center text-gray-600">
//             <MessageSquare size={48} className="mx-auto mb-4 text-gray-400" />
//             <p>You haven't submitted any tickets yet.</p>
//           </div>
//         ) : (
//           <div className="divide-y divide-gray-200">
//             {tickets.map(ticket => (
//               <div key={ticket.id} className="p-6 hover:bg-green-50 transition-colors">
//                 <div className="flex justify-between items-start">
//                   <div>
//                     <h3 className="text-lg font-semibold text-green-800">{ticket.subject}</h3>
//                     <p className="text-gray-600">{ticket.message.substring(0, 100)}...</p>
//                     <div className="flex items-center mt-2 text-sm text-gray-500">
//                       <span className="mr-3 capitalize">{ticket.category}</span>
//                       <span className={`px-2 py-1 rounded-full text-xs ${
//                         ticket.status === 'open' 
//                           ? 'bg-green-100 text-green-800' 
//                           : 'bg-gray-100 text-gray-800'
//                       }`}>
//                         {ticket.status}
//                       </span>
//                     </div>
//                   </div>
//                   <div className="text-right">
//                     <div className="text-sm text-gray-500">
//                       {new Date(ticket.createdAt).toLocaleDateString()}
//                     </div>
//                     {ticket.replies && ticket.replies.length > 0 && (
//                       <div className="text-sm text-green-800 mt-1">
//                         {ticket.replies.length} {ticket.replies.length === 1 ? 'reply' : 'replies'}
//                       </div>
//                     )}
//                   </div>
//                 </div>
//               </div>
//             ))}
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

// // Admin Ticket View Component
// function AdminTicketView() {
//   const [tickets, setTickets] = useState([]);
//   const [selectedTicket, setSelectedTicket] = useState(null);
//   const [replyText, setReplyText] = useState('');

//   useEffect(() => {
//     // Load tickets from localStorage
//     const savedTickets = JSON.parse(localStorage.getItem('userTickets')) || [];
//     setTickets(savedTickets);
//   }, []);

//   const handleReplySubmit = (e) => {
//     e.preventDefault();
//     if (!replyText.trim() || !selectedTicket) return;

//     const updatedTickets = tickets.map(ticket => {
//       if (ticket.id === selectedTicket.id) {
//         const newReply = {
//           id: Date.now(),
//           message: replyText,
//           createdAt: new Date().toISOString(),
//           admin: true
//         };
        
//         return {
//           ...ticket,
//           status: 'replied',
//           replies: [...(ticket.replies || []), newReply]
//         };
//       }
//       return ticket;
//     });

//     setTickets(updatedTickets);
//     localStorage.setItem('userTickets', JSON.stringify(updatedTickets));
//     setSelectedTicket(updatedTickets.find(t => t.id === selectedTicket.id));
//     setReplyText('');
//   };

//   const closeTicket = (ticketId) => {
//     const updatedTickets = tickets.map(ticket => {
//       if (ticket.id === ticketId) {
//         return { ...ticket, status: 'closed' };
//       }
//       return ticket;
//     });

//     setTickets(updatedTickets);
//     localStorage.setItem('userTickets', JSON.stringify(updatedTickets));
//     if (selectedTicket && selectedTicket.id === ticketId) {
//       setSelectedTicket({ ...selectedTicket, status: 'closed' });
//     }
//   };

//   return (
//     <div className="max-w-6xl mx-auto py-8 px-4">
//       <h1 className="text-3xl font-bold text-green-800 mb-8">Admin Ticket Management</h1>
      
//       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
//         {/* Ticket List */}
//         <div className="lg:col-span-1 bg-white rounded-lg shadow-md overflow-hidden">
//           <div className="bg-green-800 text-white px-4 py-3">
//             <h2 className="text-xl font-semibold">All Tickets</h2>
//           </div>
          
//           {tickets.length === 0 ? (
//             <div className="p-6 text-center text-gray-600">
//               <MessageSquare size={48} className="mx-auto mb-4 text-gray-400" />
//               <p>No tickets have been submitted yet.</p>
//             </div>
//           ) : (
//             <div className="divide-y divide-gray-200 max-h-[calc(100vh-200px)] overflow-y-auto">
//               {tickets.map(ticket => (
//                 <div 
//                   key={ticket.id} 
//                   className={`p-4 cursor-pointer hover:bg-green-50 transition-colors ${
//                     selectedTicket && selectedTicket.id === ticket.id ? 'bg-green-50' : ''
//                   }`}
//                   onClick={() => setSelectedTicket(ticket)}
//                 >
//                   <div className="flex justify-between items-start">
//                     <div>
//                       <h3 className="font-semibold text-green-800">{ticket.subject}</h3>
//                       <p className="text-sm text-gray-600 truncate">{ticket.message.substring(0, 60)}...</p>
//                     </div>
//                     <span className={`px-2 py-1 rounded-full text-xs ${
//                       ticket.status === 'open' 
//                         ? 'bg-green-100 text-green-800' 
//                         : ticket.status === 'replied'
//                         ? 'bg-blue-100 text-blue-800'
//                         : 'bg-gray-100 text-gray-800'
//                     }`}>
//                       {ticket.status}
//                     </span>
//                   </div>
//                   <div className="text-xs text-gray-500 mt-2">
//                     {new Date(ticket.createdAt).toLocaleDateString()}
//                   </div>
//                 </div>
//               ))}
//             </div>
//           )}
//         </div>
        
//         {/* Ticket Detail */}
//         <div className="lg:col-span-2">
//           {selectedTicket ? (
//             <div className="bg-white rounded-lg shadow-md overflow-hidden">
//               <div className="bg-green-800 text-white px-6 py-4 flex justify-between items-center">
//                 <h2 className="text-xl font-semibold">{selectedTicket.subject}</h2>
//                 <span className="px-3 py-1 rounded-full text-sm bg-white text-green-800 capitalize">
//                   {selectedTicket.status}
//                 </span>
//               </div>
              
//               <div className="p-6">
//                 <div className="mb-6 pb-4 border-b border-gray-200">
//                   <div className="flex justify-between text-sm text-gray-500 mb-2">
//                     <span>Category: {selectedTicket.category}</span>
//                     <span>{new Date(selectedTicket.createdAt).toLocaleString()}</span>
//                   </div>
//                   <p className="text-gray-800">{selectedTicket.message}</p>
//                 </div>
                
//                 {/* Replies */}
//                 {selectedTicket.replies && selectedTicket.replies.length > 0 && (
//                   <div className="space-y-4 mb-6">
//                     {selectedTicket.replies.map(reply => (
//                       <div 
//                         key={reply.id} 
//                         className={`p-4 rounded-lg ${
//                           reply.admin ? 'bg-green-50 border-l-4 border-green-800' : 'bg-gray-50 border-l-4 border-gray-400'
//                         }`}
//                       >
//                         <div className="flex justify-between text-sm text-gray-500 mb-2">
//                           <span>{reply.admin ? 'Admin' : 'Customer'}</span>
//                           <span>{new Date(reply.createdAt).toLocaleString()}</span>
//                         </div>
//                         <p className="text-gray-800">{reply.message}</p>
//                       </div>
//                     ))}
//                   </div>
//                 )}
                
//                 {/* Reply Form */}
//                 <form onSubmit={handleReplySubmit}>
//                   <div className="mb-4">
//                     <label className="block text-gray-700 mb-2">Reply</label>
//                     <textarea
//                       value={replyText}
//                       onChange={(e) => setReplyText(e.target.value)}
//                       rows="4"
//                       className="w-full p-3 border border-gray-300 rounded"
//                       placeholder="Type your response here..."
//                     ></textarea>
//                   </div>
                  
//                   <div className="flex justify-between">
//                     {selectedTicket.status !== 'closed' && (
//                       <button
//                         type="button"
//                         onClick={() => closeTicket(selectedTicket.id)}
//                         className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded"
//                       >
//                         Close Ticket
//                       </button>
//                     )}
                    
//                     <div className="space-x-2">
//                       <button
//                         type="button"
//                         onClick={() => setSelectedTicket(null)}
//                         className="border border-gray-300 text-gray-700 px-4 py-2 rounded"
//                       >
//                         Back to List
//                       </button>
//                       <button
//                         type="submit"
//                         className="bg-green-800 hover:bg-green-700 text-white px-4 py-2 rounded flex items-center"
//                       >
//                         <Reply size={18} className="mr-2" />
//                         Send Reply
//                       </button>
//                     </div>
//                   </div>
//                 </form>
//               </div>
//             </div>
//           ) : (
//             <div className="bg-white rounded-lg shadow-md p-8 text-center">
//               <Eye size={48} className="mx-auto mb-4 text-gray-400" />
//               <h3 className="text-xl font-semibold text-gray-700 mb-2">Select a Ticket</h3>
//               <p className="text-gray-600">Choose a ticket from the list to view details and respond.</p>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }