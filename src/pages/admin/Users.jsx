// pages/admin/SystemUsers.jsx

import { useState } from 'react';
import ActiveUsers from './ActiveUsers';
import InactiveUsers from './InactiveUsers';
import BlockedUsers from './BlockedUsers';
import UserReports from './UserReports'; // ← New component

export default function SystemUsers() {
  // ✅ Changed default tab to 'reports'
  const [mainTab, setMainTab] = useState('reports');

  const mainNavTabs = [
    {
      id: 'reports',
      label: 'User Dashboard',
      icon: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2.337" />
      </svg>
    },
    {
      id: 'active',
      label: 'Active Users',
      icon: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
      </svg>
    },
    {
      id: 'inactive',
      label: 'Inactive Users',
      icon: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    },
    {
      id: 'blocked',
      label: 'Blocked Users',
      icon: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
      </svg>
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-green-50">
      
      {/* Header Tabs */}
      <div className="bg-gradient-to-r from-green-50 to-white border-b border-green-200 shadow-sm px-6 py-4">
        <div className="max-w-7xl mx-auto">
          <nav className="flex space-x-6">
            {mainNavTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = mainTab === tab.id;

              return (
                <button
                  key={tab.id}
                  onClick={() => setMainTab(tab.id)}
                  className={`
                    group flex items-center space-x-3 py-3 px-6 rounded-t-lg font-semibold transition-all duration-300 ease-in-out
                    ${
                      isActive
                        ? 'bg-white text-green-800 border-t-4 border-x-4 border-green-800 shadow-md -mb-px'
                        : 'bg-green-50 text-gray-700 border-t-2 border-transparent hover:bg-white hover:text-green-800 hover:border-green-400 hover:shadow'
                    }
                  `}
                >
                  <Icon />
                  <span className="text-lg">{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Content Area */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {mainTab === 'active' && <ActiveUsers />}
        {mainTab === 'inactive' && <InactiveUsers />}
        {mainTab === 'blocked' && <BlockedUsers />}
        {mainTab === 'reports' && <UserReports />}
      </main>
    </div>
  );
}