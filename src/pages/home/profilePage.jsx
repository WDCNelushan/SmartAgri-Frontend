export default function ProfilePage() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-teal-50 to-green-50">
            {/* Header */}
            <header className="bg-white shadow-sm border-b">
                <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
                    <h1 className="text-xl font-bold text-teal-700">Your Profile</h1>
                    <button
                        onClick={() => window.history.back()}
                        className="text-teal-600 hover:text-teal-800">
                        ← Back
                    </button>
                </div>
            </header>

            <main className="max-w-4xl mx-auto px-4 py-8">
                <div className="bg-white rounded-xl shadow-lg p-8">
                    
                </div>
            </main>
        </div>

    )
}

