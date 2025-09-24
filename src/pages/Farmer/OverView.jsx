import React, { useState } from 'react';
import OrderList from './OrderList';
import CropList from './CropList';

export default function OverView() {
    const [activeTab, setActiveTab] = useState('crops');

    return (
        <div className="bg-gray-100 min-h-screen">
            <div className="container mx-auto px-4 py-6">
                <div className="mb-6">
                    <h1 className="text-3xl font-bold text-gray-800 mb-4">Farmer Dashboard</h1>
                    
                    {/* Tab Navigation */}
                    <div className="border-b border-gray-200">
                        <nav className="-mb-px flex space-x-8">
                            <button
                                onClick={() => setActiveTab('crops')}
                                className={`${
                                    activeTab === 'crops'
                                        ? 'border-green-500 text-green-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
                            >
                                Manage Crops
                            </button>
                            <button
                                onClick={() => setActiveTab('orders')}
                                className={`${
                                    activeTab === 'orders'
                                        ? 'border-green-500 text-green-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
                            >
                                Manage Orders
                            </button>
                        </nav>
                    </div>
                </div>

                {/* Tab Content */}
                <div className="mt-6">
                    {activeTab === 'crops' ? (
                        <CropList />
                    ) : (
                        <OrderList />
                    )}
                </div>
            </div>
        </div>
    );
}
