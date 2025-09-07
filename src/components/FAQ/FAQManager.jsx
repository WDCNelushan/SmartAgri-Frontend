// import React, { useState, useEffect } from 'react';
// import { Plus, Edit, Trash2, Eye, Search, Filter } from 'lucide-react';
// import { faqManager } from '../data/faqData';
// import FAQForm from './FAQForm';

// const FAQManager = () => {
//   const [faqs, setFaqs] = useState([]);
//   const [showForm, setShowForm] = useState(false);
//   const [editingFAQ, setEditingFAQ] = useState(null);
//   const [searchTerm, setSearchTerm] = useState('');
//   const [filterCategory, setFilterCategory] = useState('All');

//   useEffect(() => {
//     loadFAQs();
//   }, []);

//   const loadFAQs = () => {
//     setFaqs(faqManager.getAllFAQs());
//   };

//   const handleSaveFAQ = (faqData) => {
//     if (editingFAQ) {
//       faqManager.updateFAQ(editingFAQ.id, faqData);
//     } else {
//       faqManager.addFAQ(faqData);
//     }
//     loadFAQs();
//     setShowForm(false);
//     setEditingFAQ(null);
//   };

//   const handleEditFAQ = (faq) => {
//     setEditingFAQ(faq);
//     setShowForm(true);
//   };

//   const handleDeleteFAQ = (id) => {
//     if (window.confirm('Are you sure you want to delete this FAQ?')) {
//       faqManager.deleteFAQ(id);
//       loadFAQs();
//     }
//   };

//   const categories = ['All', ...new Set(faqs.map(faq => faq.category))];

//   const filteredFAQs = faqs.filter(faq => {
//     const matchesSearch = faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
//                          faq.answer.toLowerCase().includes(searchTerm.toLowerCase());
//     const matchesCategory = filterCategory === 'All' || faq.category === filterCategory;
//     return matchesSearch && matchesCategory;
//   });

//   return (
//     <div className="space-y-6">
//       <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
//         <h2 className="text-2xl font-bold text-gray-900">FAQ Management</h2>
//         <button
//           onClick={() => setShowForm(true)}
//           className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
//         >
//           <Plus className="w-4 h-4" />
//           <span>Add FAQ</span>
//         </button>
//       </div>

//       {/* Search and Filter */}
//       <div className="flex flex-col sm:flex-row gap-4">
//         <div className="relative flex-1">
//           <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
//           <input
//             type="text"
//             placeholder="Search FAQs..."
//             value={searchTerm}
//             onChange={(e) => setSearchTerm(e.target.value)}
//             className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
//           />
//         </div>
//         <div className="relative">
//           <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
//           <select
//             value={filterCategory}
//             onChange={(e) => setFilterCategory(e.target.value)}
//             className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
//           >
//             {categories.map(cat => (
//               <option key={cat} value={cat}>{cat}</option>
//             ))}
//           </select>
//         </div>
//       </div>

//       {/* FAQ List */}
//       <div className="bg-white rounded-lg shadow overflow-hidden">
//         <div className="overflow-x-auto">
//           <table className="min-w-full divide-y divide-gray-200">
//             <thead className="bg-gray-50">
//               <tr>
//                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                   Question
//                 </th>
//                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                   Category
//                 </th>
//                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                   Views
//                 </th>
//                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                   Updated
//                 </th>
//                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                   Actions
//                 </th>
//               </tr>
//             </thead>
//             <tbody className="bg-white divide-y divide-gray-200">
//               {filteredFAQs.map((faq) => (
//                 <tr key={faq.id} className="hover:bg-gray-50">
//                   <td className="px-6 py-4">
//                     <div className="text-sm font-medium text-gray-900 max-w-xs truncate">
//                       {faq.question}
//                     </div>
//                     <div className="text-sm text-gray-500 max-w-xs truncate">
//                       {faq.answer}
//                     </div>
//                   </td>
//                   <td className="px-6 py-4 whitespace-nowrap">
//                     <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
//                       {faq.category}
//                     </span>
//                   </td>
//                   <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
//                     <div className="flex items-center">
//                       <Eye className="w-4 h-4 text-gray-400 mr-1" />
//                       {faq.views}
//                     </div>
//                   </td>
//                   <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                     {faq.updatedAt}
//                   </td>
//                   <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
//                     <div className="flex space-x-2">
//                       <button
//                         onClick={() => handleEditFAQ(faq)}
//                         className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50"
//                       >
//                         <Edit className="w-4 h-4" />
//                       </button>
//                       <button
//                         onClick={() => handleDeleteFAQ(faq.id)}
//                         className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50"
//                       >
//                         <Trash2 className="w-4 h-4" />
//                       </button>
//                     </div>
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
        
//         {filteredFAQs.length === 0 && (
//           <div className="text-center py-12">
//             <p className="text-gray-500">No FAQs found matching your criteria.</p>
//           </div>
//         )}
//       </div>

//       {showForm && (
//         <FAQForm
//           faq={editingFAQ}
//           onSave={handleSaveFAQ}
//           onCancel={() => {
//             setShowForm(false);
//             setEditingFAQ(null);
//           }}
//         />
//       )}
//     </div>
//   );
// };

// export default FAQManager;