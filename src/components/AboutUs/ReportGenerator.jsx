import React, { useState } from "react";
import { FileText, Download, Calendar, BarChart3 } from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const ReportGenerator = ({ reviewsData }) => {
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerateReport = () => {
    setIsGenerating(true);
    try {
      generateReviewsReport(reviewsData);
    } catch (error) {
      console.error("Error generating report:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const getTotalReviews = () => {
    const farmers = reviewsData?.farmers || [];
    const drivers = reviewsData?.drivers || [];
    const system = reviewsData?.system || [];
    return farmers.length + drivers.length + system.length;
  };

  const getAverageRating = () => {
    const allReviews = [
      ...(reviewsData?.farmers || []),
      ...(reviewsData?.drivers || []),
      ...(reviewsData?.system || []),
    ];
    const totalRating = allReviews.reduce((sum, r) => sum + (r.rating || 0), 0);
    return allReviews.length > 0 ? (totalRating / allReviews.length).toFixed(1) : 0;
  };

  const getLatestReviewDate = () => {
    const allReviews = [
      ...(reviewsData?.farmers || []),
      ...(reviewsData?.drivers || []),
      ...(reviewsData?.system || []),
    ];
    if (allReviews.length === 0) return "N/A";

    const latest = allReviews.reduce((latest, r) =>
      new Date(r.date) > new Date(latest.date) ? r : latest
    );
    return new Date(latest.date).toLocaleDateString();
  };

  return (
    <div className="bg-white rounded-lg border border-green-100 p-6">
      {/* Header */}
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-8 h-8 bg-green-800 rounded-full flex items-center justify-center">
          <FileText className="w-4 h-4 text-white" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-green-800">Report Generator</h3>
          <p className="text-gray-600">Generate comprehensive reviews report</p>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-green-50 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <BarChart3 className="w-5 h-5 text-green-700" />
            <span className="text-sm font-medium text-green-700">Total Reviews</span>
          </div>
          <p className="text-2xl font-bold text-green-800 mt-1">{getTotalReviews()}</p>
        </div>

        <div className="bg-green-50 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <BarChart3 className="w-5 h-5 text-green-700" />
            <span className="text-sm font-medium text-green-700">Average Rating</span>
          </div>
          <p className="text-2xl font-bold text-green-800 mt-1">{getAverageRating()}/5</p>
        </div>

        <div className="bg-green-50 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <Calendar className="w-5 h-5 text-green-700" />
            <span className="text-sm font-medium text-green-700">Latest Review</span>
          </div>
          <p className="text-lg font-bold text-green-800 mt-1">{getLatestReviewDate()}</p>
        </div>
      </div>

      {/* Generate Button */}
      <button
        onClick={handleGenerateReport}
        disabled={isGenerating || getTotalReviews() === 0}
        className={`w-full flex items-center justify-center space-x-2 py-3 px-4 rounded-lg font-medium transition-all duration-200 ${
          isGenerating || getTotalReviews() === 0
            ? "bg-gray-300 text-gray-500 cursor-not-allowed"
            : "bg-green-800 text-white hover:bg-green-700 hover:shadow-md"
        }`}
      >
        <Download className={`w-5 h-5 ${isGenerating ? "animate-bounce" : ""}`} />
        <span>
          {isGenerating
            ? "Generating Report..."
            : getTotalReviews() === 0
            ? "No Reviews Available"
            : "Download PDF Report"}
        </span>
      </button>
      {getTotalReviews() === 0 && (
        <p className="text-sm text-gray-500 text-center mt-2">
          Add some reviews to generate a report
        </p>
      )}
    </div>
  );
};

// ------------------- PDF Generator -------------------
const generateReviewsReport = (reviewsData) => {
  const doc = new jsPDF();
  const currentDate = new Date().toLocaleDateString();

  const farmers = reviewsData?.farmers || [];
  const drivers = reviewsData?.drivers || [];
  const system = reviewsData?.system || [];

  // Header
  doc.setFontSize(20);
  doc.setTextColor(34, 197, 94);
  doc.text("SmartAgri Reviews Report", 20, 20);
  doc.setFontSize(12);
  doc.setTextColor(0, 0, 0);
  doc.text(`Generated on: ${currentDate}`, 20, 30);

  // Summary table
  const totalReviews = farmers.length + drivers.length + system.length;
  const avg = (arr) =>
    arr.length > 0 ? (arr.reduce((sum, r) => sum + (r.rating || 0), 0) / arr.length).toFixed(1) : 0;

  const summaryData = [
    ["Category", "Total Reviews", "Average Rating"],
    ["Farmers", farmers.length.toString(), avg(farmers)],
    ["Drivers", drivers.length.toString(), avg(drivers)],
    ["System", system.length.toString(), avg(system)],
    [
      "Total",
      totalReviews.toString(),
      ((parseFloat(avg(farmers)) + parseFloat(avg(drivers)) + parseFloat(avg(system))) / 3).toFixed(1),
    ],
  ];

  autoTable(doc, {
    head: [summaryData[0]],
    body: summaryData.slice(1),
    startY: 40,
    theme: "grid",
    headStyles: { fillColor: [34, 197, 94] },
    margin: { left: 20 },
  });

  let yPosition = doc.lastAutoTable.finalY + 10;

  // Function to add review sections
  const addReviewSection = (title, reviews, columns) => {
    if (reviews.length === 0) return;
    doc.setFontSize(14);
    doc.text(title, 20, yPosition);
    yPosition += 10;

    const bodyData = reviews.map((r) =>
      columns.map((col) => (r[col] ? r[col].toString() : "N/A"))
    );

    autoTable(doc, {
      head: [columns],
      body: bodyData,
      startY: yPosition,
      theme: "striped",
      headStyles: { fillColor: [34, 197, 94] },
      margin: { left: 20 },
      columnStyles: { 3: { cellWidth: 60 } },
    });

    yPosition = doc.lastAutoTable.finalY + 15;
  };

  addReviewSection("Farmers Reviews", farmers, [
    "userName",
    "rating",
    "product",
    "comment",
    "date",
  ]);
  addReviewSection("Drivers Reviews", drivers, [
    "userName",
    "rating",
    "deliveryId",
    "comment",
    "date",
  ]);
  addReviewSection("System Reviews", system, ["userName", "rating", "feature", "comment", "date"]);

  // Footer
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(10);
    doc.text(`Page ${i} of ${pageCount}`, 180, 285);
    doc.text("SmartAgri Admin Dashboard", 20, 285);
  }

  // Save PDF
  doc.save(`SmartAgri_Reviews_Report_${new Date().toISOString().split("T")[0]}.pdf`);
};

export default ReportGenerator;
