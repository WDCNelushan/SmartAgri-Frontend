// import React, { useState } from 'react';
// import { Download, FileText, BarChart3, Calendar, Filter } from 'lucide-react';
// // import { faqManager } from '../data/faqData';

// const ReportGenerator = () => {
//   const [reportType, setReportType] = useState('summary');
//   const [dateRange, setDateRange] = useState('all');
//   const [category, setCategory] = useState('all');

//   const analytics = faqManager.getAnalytics();
//   const faqs = faqManager.getAllFAQs();

//   const generatePDFReport = () => {
//     const reportWindow = window.open('', '_blank');
//     const reportHTML = generateReportHTML();
    
//     reportWindow.document.write(reportHTML);
//     reportWindow.document.close();
    
//     setTimeout(() => {
//       reportWindow.print();
//       reportWindow.close();
//     }, 500);
//   };

//   const generateReportHTML = () => {
//     const currentDate = new Date().toLocaleDateString();
//     const filteredFAQs = getFilteredFAQs();
    
//     let reportContent = '';
    
//     if (reportType === 'summary') {
//       reportContent = `
//         <div class="report-section">
//           <h2>FAQ Summary Report</h2>
//           <div class="stats-grid">
//             <div class="stat-item">
//               <h3>Total FAQs</h3>
//               <p class="stat-number">${analytics.totalFAQs}</p>
//             </div>
//             <div class="stat-item">
//               <h3>Total Views</h3>
//               <p class="stat-number">${analytics.totalViews}</p>
//             </div>
//             <div class="stat-item">
//               <h3>Average Views</h3>
//               <p class="stat-number">${analytics.avgViews}</p>
//             </div>
//           </div>
          
//           <h3>Category Breakdown</h3>
//           <table class="category-table">
//             <thead>
//               <tr>
//                 <th>Category</th>
//                 <th>Count</th>
//                 <th>Percentage</th>
//               </tr>
//             </thead>
//             <tbody>
//               ${Object.entries(analytics.categoryStats).map(([category, count]) => `
//                 <tr>
//                   <td>${category}</td>
//                   <td>${count}</td>
//                   <td>${Math.round((count / analytics.totalFAQs) * 100)}%</td>
//                 </tr>
//               `).join('')}
//             </tbody>
//           </table>
//         </div>
//       `;
//     } else if (reportType === 'detailed') {
//       reportContent = `
//         <div class="report-section">
//           <h2>Detailed FAQ Report</h2>
//           <p>Total FAQs in this report: ${filteredFAQs.length}</p>
          
//           ${filteredFAQs.map(faq => `
//             <div class="faq-item">
//               <div class="faq-header">
//                 <h3>${faq.question}</h3>
//                 <div class="faq-meta">
//                   <span class="category">${faq.category}</span>
//                   <span class="views">${faq.views} views</span>
//                   <span class="date">Updated: ${faq.updatedAt}</span>
//                 </div>
//               </div>
//               <div class="faq-answer">
//                 <p>${faq.answer}</p>
//               </div>
//             </div>
//           `).join('')}
//         </div>
//       `;
//     } else if (reportType === 'analytics') {
//       reportContent = `
//         <div class="report-section">
//           <h2>FAQ Analytics Report</h2>
          
//           <h3>Top Performing FAQs</h3>
//           <table class="analytics-table">
//             <thead>
//               <tr>
//                 <th>Question</th>
//                 <th>Category</th>
//                 <th>Views</th>
//               </tr>
//             </thead>
//             <tbody>
//               ${analytics.topFAQs.map(faq => `
//                 <tr>
//                   <td>${faq.question}</td>
//                   <td>${faq.category}</td>
//                   <td>${faq.views}</td>
//                 </tr>
//               `).join('')}
//             </tbody>
//           </table>
          
//           <h3>Recent Activity</h3>
//           <table class="analytics-table">
//             <thead>
//               <tr>
//                 <th>Question</th>
//                 <th>Category</th>
//                 <th>Last Updated</th>
//               </tr>
//             </thead>
//             <tbody>
//               ${analytics.recentFAQs.map(faq => `
//                 <tr>
//                   <td>${faq.question}</td>
//                   <td>${faq.category}</td>
//                   <td>${faq.updatedAt}</td>
//                 </tr>
//               `).join('')}
//             </tbody>
//           </table>
//         </div>
//       `;
//     }

//     return `
//       <!DOCTYPE html>
//       <html>
//       <head>
//         <title>SmartAgri FAQ Report</title>
//         <style>
//           body {
//             font-family: Arial, sans-serif;
//             margin: 20px;
//             line-height: 1.6;
//             color: #333;
//           }
//           .report-header {
//             text-align: center;
//             border-bottom: 2px solid #16a34a;
//             padding-bottom: 20px;
//             margin-bottom: 30px;
//           }
//           .report-header h1 {
//             color: #16a34a;
//             margin: 0;
//           }
//           .report-section {
//             margin-bottom: 30px;
//           }
//           .stats-grid {
//             display: grid;
//             grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
//             gap: 20px;
//             margin: 20px 0;
//           }
//           .stat-item {
//             border: 1px solid #e5e7eb;
//             padding: 15px;
//             text-align: center;
//             border-radius: 8px;
//           }
//           .stat-item h3 {
//             margin: 0 0 10px 0;
//             color: #374151;
//             font-size: 14px;
//           }
//           .stat-number {
//             font-size: 24px;
//             font-weight: bold;
//             color: #16a34a;
//             margin: 0;
//           }
//           table {
//             width: 100%;
//             border-collapse: collapse;
//             margin: 20px 0;
//           }
//           th, td {
//             border: 1px solid #e5e7eb;
//             padding: 12px;
//             text-align: left;
//           }
//           th {
//             background-color: #f9fafb;
//             font-weight: bold;
//           }
//           .faq-item {
//             border: 1px solid #e5e7eb;
//             border-radius: 8px;
//             margin: 20px 0;
//             padding: 20px;
//           }
//           .faq-header {
//             margin-bottom: 15px;
//           }
//           .faq-header h3 {
//             margin: 0 0 10px 0;
//             color: #16a34a;
//           }
//           .faq-meta {
//             display: flex;
//             gap: 15px;
//             font-size: 12px;
//             color: #6b7280;
//           }
//           .category {
//             background-color: #dbeafe;
//             color: #1e40af;
//             padding: 2px 8px;
//             border-radius: 12px;
//           }
//           .faq-answer p {
//             margin: 0;
//             line-height: 1.6;
//           }
//           @media print {
//             body { margin: 0; }
//             .no-print { display: none; }
//           }
//         </style>
//       </head>
//       <body>
//         <div class="report-header">
//           <h1>SmartAgri FAQ Management System</h1>
//           <p>Report Generated: ${currentDate}</p>
//         </div>
//         ${reportContent}
//       </body>
//       </html>
//     `;
//   };

//   const getFilteredFAQs = () => {
//     let filtered = [...faqs];
    
//     if (category !== 'all') {
//       filtered = filtered.filter(faq => faq.category === category);
//     }
    
//     if (dateRange !== 'all') {
//       const now = new Date();
//       const cutoffDate = new Date();
      
//       switch (dateRange) {
//         case '7days':
//           cutoffDate.setDate(now.getDate() - 7);
//           break;
//         case '30days':
//           cutoffDate.setDate(now.getDate() - 30);
//           break;
//         case '90days':
//           cutoffDate.setDate(now.getDate() - 90);
//           break;
//       }
      
//       filtered = filtered.filter(faq => new Date(faq.updatedAt) >= cutoffDate);
//     }
    
//     return filtered;
//   };

//   const categories = ['all', ...new Set(faqs.map(faq => faq.category))];

//   return (
//     <div className="space-y-6">
//       <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
//         <h2 className="text-2xl font-bold text-gray-900">Report Generator</h2>
//         <button
//           onClick={generatePDFReport}
//           className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
//         >
//           <Download className="w-4 h-4" />
//           <span>Download PDF</span>
//         </button>
//       </div>

//       {/* Report Configuration */}
//       <div className="bg-white rounded-lg shadow p-6">
//         <h3 className="text-lg font-semibold text-gray-900 mb-4">Report Configuration</h3>
        
//         <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-2">
//               <FileText className="w-4 h-4 inline mr-1" />
//               Report Type
//             </label>
//             <select
//               value={reportType}
//               onChange={(e) => setReportType(e.target.value)}
//               className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
//             >
//               <option value="summary">Summary Report</option>
//               <option value="detailed">Detailed FAQ List</option>
//               <option value="analytics">Analytics Report</option>
//             </select>
//           </div>

//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-2">
//               <Calendar className="w-4 h-4 inline mr-1" />
//               Date Range
//             </label>
//             <select
//               value={dateRange}
//               onChange={(e) => setDateRange(e.target.value)}
//               className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
//             >
//               <option value="all">All Time</option>
//               <option value="7days">Last 7 Days</option>
//               <option value="30days">Last 30 Days</option>
//               <option value="90days">Last 90 Days</option>
//             </select>
//           </div>

//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-2">
//               <Filter className="w-4 h-4 inline mr-1" />
//               Category
//             </label>
//             <select
//               value={category}
//               onChange={(e) => setCategory(e.target.value)}
//               className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
//             >
//               {categories.map(cat => (
//                 <option key={cat} value={cat}>
//                   {cat === 'all' ? 'All Categories' : cat}
//                 </option>
//               ))}
//             </select>
//           </div>
//         </div>
//       </div>

//       {/* Report Preview */}
//       <div className="bg-white rounded-lg shadow p-6">
//         <h3 className="text-lg font-semibold text-gray-900 mb-4">Report Preview</h3>
        
//         {reportType === 'summary' && (
//           <div className="space-y-6">
//             <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//               <div className="bg-blue-50 p-4 rounded-lg text-center">
//                 <div className="text-2xl font-bold text-blue-600">{analytics.totalFAQs}</div>
//                 <div className="text-sm text-gray-600">Total FAQs</div>
//               </div>
//               <div className="bg-green-50 p-4 rounded-lg text-center">
//                 <div className="text-2xl font-bold text-green-600">{analytics.totalViews}</div>
//                 <div className="text-sm text-gray-600">Total Views</div>
//               </div>
//               <div className="bg-purple-50 p-4 rounded-lg text-center">
//                 <div className="text-2xl font-bold text-purple-600">{analytics.avgViews}</div>
//                 <div className="text-sm text-gray-600">Average Views</div>
//               </div>
//             </div>
            
//             <div>
//               <h4 className="font-semibold text-gray-900 mb-3">Category Distribution</h4>
//               <div className="space-y-2">
//                 {Object.entries(analytics.categoryStats).map(([cat, count]) => (
//                   <div key={cat} className="flex justify-between items-center">
//                     <span className="text-sm text-gray-600">{cat}</span>
//                     <div className="flex items-center space-x-2">
//                       <div className="w-24 bg-gray-200 rounded-full h-2">
//                         <div 
//                           className="bg-blue-600 h-2 rounded-full" 
//                           style={{ width: `${(count / analytics.totalFAQs) * 100}%` }}
//                         ></div>
//                       </div>
//                       <span className="text-sm font-medium">{count}</span>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             </div>
//           </div>
//         )}

//         {reportType === 'detailed' && (
//           <div>
//             <p className="text-sm text-gray-600 mb-4">
//               This report will include {getFilteredFAQs().length} FAQs with full details.
//             </p>
//             <div className="space-y-3">
//               {getFilteredFAQs().slice(0, 3).map(faq => (
//                 <div key={faq.id} className="border border-gray-200 rounded-lg p-3">
//                   <div className="font-medium text-gray-900 text-sm">{faq.question}</div>
//                   <div className="text-xs text-gray-500 mt-1">
//                     {faq.category} • {faq.views} views • {faq.updatedAt}
//                   </div>
//                 </div>
//               ))}
//               {getFilteredFAQs().length > 3 && (
//                 <div className="text-sm text-gray-500 text-center">
//                   ... and {getFilteredFAQs().length - 3} more FAQs
//                 </div>
//               )}
//             </div>
//           </div>
//         )}

//         {reportType === 'analytics' && (
//           <div className="space-y-6">
//             <div>
//               <h4 className="font-semibold text-gray-900 mb-3">Top Performing FAQs</h4>
//               <div className="space-y-2">
//                 {analytics.topFAQs.slice(0, 5).map(faq => (
//                   <div key={faq.id} className="flex justify-between items-center text-sm">
//                     <span className="text-gray-900 truncate max-w-xs">{faq.question}</span>
//                     <div className="flex items-center space-x-2">
//                       <span className="text-gray-500">{faq.category}</span>
//                       <span className="font-medium text-blue-600">{faq.views} views</span>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             </div>
            
//             <div>
//               <h4 className="font-semibold text-gray-900 mb-3">Recent Activity</h4>
//               <div className="space-y-2">
//                 {analytics.recentFAQs.slice(0, 5).map(faq => (
//                   <div key={faq.id} className="flex justify-between items-center text-sm">
//                     <span className="text-gray-900 truncate max-w-xs">{faq.question}</span>
//                     <span className="text-gray-500">{faq.updatedAt}</span>
//                   </div>
//                 ))}
//               </div>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default ReportGenerator;