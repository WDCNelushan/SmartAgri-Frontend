// src/components/Awareness/TopTabs.jsx
export default function TopTabs({ activeTab }) {
  const tabs = [
    { key: "gov", label: "Gov Support", url: "/gov-support" },
    { key: "tips", label: "Tips & Techniques", url: "/tips" },
    { key: "weather", label: "Weather Advisor", url: "/weather" },
  ];

  return (
    <div className="flex gap-6 mb-8">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          onClick={() => (tab.key !== activeTab ? (window.location.href = tab.url) : null)}
          className={`px-6 py-2 rounded-2xl font-semibold transition border-2 ${
            activeTab === tab.key
              ? "bg-[#0A400C] text-white border-[#819067]"
              : "bg-[#0A400C] text-white border-transparent hover:border-[#819067]"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
