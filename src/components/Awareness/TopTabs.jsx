// src/components/Awareness/TopTabs.jsx
import { useNavigate } from "react-router-dom";

export default function TopTabs({ activeTab }) {
  const navigate = useNavigate();
  const tabs = [
    { key: "gov", label: "Gov Support", url: "/awareness" },
    { key: "tips", label: "Tips & Techniques", url: "/awareness/tips" },
    { key: "weather", label: "Weather Advisor", url: "/awareness/weatherPage" },
  ];

  return (
    <div className="flex gap-6 mb-8">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          onClick={() => tab.key !== activeTab && navigate(tab.url)}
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
