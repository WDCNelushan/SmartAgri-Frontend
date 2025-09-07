// import React, { useState, useEffect } from 'react';
// import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
// import { FileQuestion, Eye, TrendingUp, Calendar, Users, Activity } from 'lucide-react';
// import { faqManager } from '../data/faqData';

// const FAQDashboard = () => {
//   const [analytics, setAnalytics] = useState(null);
//   const [timeRange, setTimeRange] = useState('30days');

//   useEffect(() => {
//     loadAnalytics();
//   }, [timeRange]);

//   const loadAnalytics = () => {
//     const data = faqManager.getAnalytics();
//     setAnalytics(data);
//   };

//   if (!analytics) {
//     return <div>Loading...</div>;
//   }

//   const categoryData = Object.entries(analytics.categoryStats).map(([name, value]) => ({
//     name,
//     value,
//     percentage: Math.round((value / analytics.totalFAQs) * 100)
//   }));

//   const viewsData = analytics.topFAQs.map(faq => ({
//     name: faq.question.substring(0, 30) + '...',
//     views: faq.views,
//     category: faq.category
//   }));

//   const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#84CC16'];

//   const StatCard = ({ title, value, icon: Icon, color, change }) => (
//     <div className="bg-white rounded-lg shadow p-6">
//       <div className="flex items-center justify-between">
//         <div>
//           <p className="text-sm font-medium text-gray-600">{title}</p>
//           <p className="text-2xl font-semibold text-gray-900">{value}</p>
//           {change && (
//             <p className={`text-sm ${change > 0 ? 'text-green-600' : 'text-red-600'} flex items-center`}>
//               <TrendingUp className="w-4 h-4 mr-1" />
//               {change > 0 ? '+' : ''}{change}%
//             </p>
//           )}
//         </div>
//         <div className={`p-3 rounded-full ${color}`}>
//           <Icon className="w-6 h-6 text-white" />
//         </div>
//       </div>
//     </div>
//   );

//   return (
//     <div className="space-y-6">
//       <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
//         <h2 className="text-2xl font-bold text-gray-900">FAQ Dashboard</h2>
//         <select
//           value={timeRange}
//           onChange={(e) => setTimeRange(e.target.value)}
//           className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
//         >
//           <option value="7days">Last 7 Days</option>
//           <option value="30days">Last 30 Days</option>
//           <option value="90days">Last 90 Days</option>
//           <option value="all">All Time</option>
//         </select>
//       </div>

//       {/* Stats Cards */}
//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
//         <StatCard
//           title="Total FAQs"
//           value={analytics.totalFAQs}
//           icon={FileQuestion}
//           color="bg-blue-500"
//           change={12}
//         />
//         <StatCard
//           title="Total Views"
//           value={analytics.totalViews.toLocaleString()}
//           icon={Eye}
//           color="bg-green-500"
//           change={8}
//         />
//         <StatCard
//           title="Average Views"
//           value={analytics.avgViews}
//           icon={Activity}
//           color="bg-purple-500"
//           change={-2}
//         />
//         <StatCard
//           title="Categories"
//           value={Object.keys(analytics.categoryStats).length}
//           icon={Users}
//           color="bg-orange-500"
//           change={5}
//         />
//       </div>

//       {/* Charts Row */}
//       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//         {/* Category Distribution */}
//         <div className="bg-white rounded-lg shadow p-6">
//           <h3 className="text-lg font-semibold text-gray-900 mb-4">FAQ Distribution by Category</h3>
//           <ResponsiveContainer width="100%" height={300}>
//             <PieChart>
//               <Pie
//                 data={categoryData}
//                 cx="50%"
//                 cy="50%"
//                 labelLine={false}
//                 label={({ name, percentage }) => `${name} (${percentage}%)`}
//                 outerRadius={80}
//                 fill="#8884d8"
//                 dataKey="value"
//               >
//                 {categoryData.map((entry, index) => (
//                   <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
//                 ))}
//               </Pie>
//               <Tooltip />
//             </PieChart>
//           </ResponsiveContainer>
//         </div>

//         {/* Top FAQs by Views */}
//         <div className="bg-white rounded-lg shadow p-6">
//           <h3 className="text-lg font-semibold text-gray-900 mb-4">Most Viewed FAQs</h3>
//           <ResponsiveContainer width="100%" height={300}>
//             <BarChart data={viewsData} layout="horizontal">
//               <CartesianGrid strokeDasharray="3 3" />
//               <XAxis type="number" />
//               <YAxis dataKey="name" type="category" width={150} />
//               <Tooltip />
//               <Bar dataKey="views" fill="#3B82F6" />
//             </BarChart>
//           </ResponsiveContainer>
//         </div>
//       </div>

//       {/* Tables Row */}
//       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//         {/* Top Performing FAQs */}
//         <div className="bg-white rounded-lg shadow p-6">
//           <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Performing FAQs</h3>
//           <div className="overflow-x-auto">
//             <table className="min-w-full divide-y divide-gray-200">
//               <thead className="bg-gray-50">
//                 <tr>
//                   <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Question
//                   </th>
//                   <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Views
//                   </th>
//                   <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                     Category
//                   </th>
//                 </tr>
//               </thead>
//               <tbody className="bg-white divide-y divide-gray-200">
//                 {analytics.topFAQs.slice(0, 5).map((faq) => (
//                   <tr key={faq.id}>
//                     <td className="px-4 py-4 text-sm text-gray-900 max-w-xs truncate">
//                       {faq.question}
//                     </td>
//                     <td className="px-4 py-4 text-sm text-gray-900">
//                       <div className="flex items-center">
//                         <Eye className="w-4 h-4 text-gray-400 mr-1" />
//                         {faq.views}
//                       </div>
//                     </td>
//                     <td className="px-4 py-4 text-sm">
//                       <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
//                         {faq.category}
//                       </span>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         </div>

//         {/* Recent Activity */}
//         <div className="bg-white rounded-lg shadow p-6">
//           <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
//           <div className="space-y-4">
//             {analytics.recentFAQs.slice(0, 5).map((faq) => (
//               <div key={faq.id} className="flex items-start space-x-3">
//                 <div className="flex-shrink-0">
//                   <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
//                     <FileQuestion className="w-4 h-4 text-blue-600" />
//                   </div>
//                 </div>
//                 <div className="flex-1 min-w-0">
//                   <p className="text-sm font-medium text-gray-900 truncate">
//                     {faq.question}
//                   </p>
//                   <div className="flex items-center space-x-2 text-xs text-gray-500">
//                     <span>{faq.category}</span>
//                     <span>•</span>
//                     <span>Updated {faq.updatedAt}</span>
//                     <span>•</span>
//                     <span>{faq.views} views</span>
//                   </div>
//                 </div>
//               </div>
//             ))}
//           </div>
//         </div>
//       </div>

//       {/* Category Stats */}
//       <div className="bg-white rounded-lg shadow p-6">
//         <h3 className="text-lg font-semibold text-gray-900 mb-4">Category Statistics</h3>
//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
//           {Object.entries(analytics.categoryStats).map(([category, count]) => (
//             <div key={category} className="border border-gray-200 rounded-lg p-4">
//               <div className="flex items-center justify-between">
//                 <div>
//                   <p className="text-sm font-medium text-gray-600">{category}</p>
//                   <p className="text-xl font-semibold text-gray-900">{count}</p>
//                 </div>
//                 <div className="text-sm text-gray-500">
//                   {Math.round((count / analytics.totalFAQs) * 100)}%
//                 </div>
//               </div>
//               <div className="mt-2">
//                 <div className="w-full bg-gray-200 rounded-full h-2">
//                   <div 
//                     className="bg-blue-600 h-2 rounded-full" 
//                     style={{ width: `${(count / analytics.totalFAQs) * 100}%` }}
//                   ></div>
//                 </div>
//               </div>
//             </div>
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// };

// export default FAQDashboard;