import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function BackButton() {
  const navigate = useNavigate();

  return (
    <button
        onClick={() => navigate("/awareness")}
        className="flex items-center text-[#0A400C] hover:text-blue-600 font-medium"
        >
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Gov Support
    </button>
  );
}
