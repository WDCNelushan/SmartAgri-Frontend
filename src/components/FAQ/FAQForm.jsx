// import React, { useState, useEffect } from 'react';
// import { X, Save } from 'lucide-react';

// const FAQForm = ({ faq, onSave, onCancel }) => {
//   const [formData, setFormData] = useState({
//     question: '',
//     answer: '',
//     category: 'General'
//   });

//   const categories = ['General', 'Products', 'Orders', 'Shipping', 'Services', 'Returns', 'Technical'];

//   useEffect(() => {
//     if (faq) {
//       setFormData({
//         question: faq.question,
//         answer: faq.answer,
//         category: faq.category
//       });
//     }
//   }, [faq]);

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     if (formData.question.trim() && formData.answer.trim()) {
//       onSave(formData);
//       if (!faq) {
//         setFormData({ question: '', answer: '', category: 'General' });
//       }
//     }
//   };

//   const handleChange = (e) => {
//     setFormData({
//       ...formData,
//       [e.target.name]: e.target.value
//     });
//   };

//   return (
//     <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
//       <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
//         <div className="flex items-center justify-between p-6 border-b">
//           <h2 className="text-xl font-semibold text-gray-900">
//             {faq ? 'Edit FAQ' : 'Add New FAQ'}
//           </h2>
//           <button
//             onClick={onCancel}
//             className="p-2 hover:bg-gray-100 rounded-full transition-colors"
//           >
//             <X className="w-5 h-5" />
//           </button>
//         </div>

//         <form onSubmit={handleSubmit} className="p-6 space-y-4">
//           <div>
//             <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
//               Category
//             </label>
//             <select
//               id="category"
//               name="category"
//               value={formData.category}
//               onChange={handleChange}
//               className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
//             >
//               {categories.map(cat => (
//                 <option key={cat} value={cat}>{cat}</option>
//               ))}
//             </select>
//           </div>

//           <div>
//             <label htmlFor="question" className="block text-sm font-medium text-gray-700 mb-2">
//               Question *
//             </label>
//             <input
//               type="text"
//               id="question"
//               name="question"
//               value={formData.question}
//               onChange={handleChange}
//               required
//               className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
//               placeholder="Enter the FAQ question..."
//             />
//           </div>

//           <div>
//             <label htmlFor="answer" className="block text-sm font-medium text-gray-700 mb-2">
//               Answer *
//             </label>
//             <textarea
//               id="answer"
//               name="answer"
//               value={formData.answer}
//               onChange={handleChange}
//               required
//               rows={6}
//               className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-vertical"
//               placeholder="Enter the FAQ answer..."
//             />
//           </div>

//           <div className="flex justify-end space-x-3 pt-4">
//             <button
//               type="button"
//               onClick={onCancel}
//               className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
//             >
//               Cancel
//             </button>
//             <button
//               type="submit"
//               className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors flex items-center space-x-2"
//             >
//               <Save className="w-4 h-4" />
//               <span>{faq ? 'Update' : 'Save'} FAQ</span>
//             </button>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// };

// export default FAQForm;