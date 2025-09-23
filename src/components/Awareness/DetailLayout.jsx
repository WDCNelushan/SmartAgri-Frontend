import BackButton from "./BackButton";

export default function DetailLayout({ title, children, meta }) {

  return (
    <main className="flex-1 py-12">
      <div className="container mx-auto px-4 max-w-4xl bg-white rounded-xl shadow-md border border-[#B1AB86] p-8">
        
        {/* Back Button */}
        <div className="mb-4">
          <BackButton></BackButton>       
        </div>

        {/* Title */}
        <h1 className="text-3xl font-bold text-[#0A400C] mb-6">{title}</h1>

        {/* Main Content */}
        <div className="prose max-w-none text-[#0A400C] leading-relaxed">
          {children}
        </div>

        {/* Meta Info */}
        <div className="flex flex-wrap gap-6 text-sm text-gray-600 mt-8 pt-4 border-t border-gray-200">
          {meta}
        </div>
      </div>
    </main>
  );
}
