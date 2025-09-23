import React, { useState, useEffect } from 'react';
import { 
  Star, Search, FileText, Download, CheckCircle, Clock, Trash2, Send, User, Ticket 
} from 'lucide-react';
import jsPDF from 'jspdf';
// import Header from "../../components/header";
// import Footer from "../../components/footer";

export default function AboutUsDashboard() {
  // State
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('system'); // 'system', 'farmer', 'driver', 'reports'
  const [activeGroup, setActiveGroup] = useState('all'); // 'all', 'replied', 'not-replied' — adjust if needed
  const [ratingFilter, setRatingFilter] = useState('all'); // 'all', '5', '4', '3', '2', '1'

  const tabs = [
    { id: 'system', label: 'System Reviews', icon: Star, count: reviews.filter(r => r.targetType === 'system').length },
    { id: 'farmer', label: 'Farmer Reviews', icon: User, count: reviews.filter(r => r.targetType === 'farmer').length },
    { id: 'driver', label: 'Driver Reviews', icon: User, count: reviews.filter(r => r.targetType === 'driver').length },
    { id: 'reports', label: 'Reports', icon: FileText, count: null }
  ];

  // 👇 MAIN NAV TABS (added above everything else)
  const mainNavTabs = [
    { id: 'reviews', label: 'Reviews', icon: Star },
    { id: 'contact', label: 'Contact Us', icon: Send },
    { id: 'faq', label: 'FAQs', icon: FileText },
    { id: 'ticket', label: 'Tickets', icon: Ticket  }
  ];

  // Fetch all reviews
  const fetchReviews = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/reviews", {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setReviews(data.list || []);
      setLoading(false);
    } catch (err) {
      console.error("Failed to fetch reviews:", err);
      setLoading(false);
    }
  };

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    console.log("✅ Logged in user role:", user?.role);
    fetchReviews();
  }, []);

  // Get filtered reviews based on tab + filters
  const getFilteredReviews = () => {
    let filtered = reviews;

    // Filter by tab
    if (activeTab === 'system') {
      filtered = filtered.filter(r => r.targetType === 'system');
    } else if (activeTab === 'farmer') {
      filtered = filtered.filter(r => r.targetType === 'farmer');
    } else if (activeTab === 'driver') {
      filtered = filtered.filter(r => r.targetType === 'driver');
    }

    // Filter by rating
    if (ratingFilter !== 'all') {
      filtered = filtered.filter(r => r.rating === parseInt(ratingFilter));
    }

    // Filter by search
    // if (searchTerm) {
    //   filtered = filtered.filter(r => 
    //     r.comment.toLowerCase().includes(searchTerm.toLowerCase()) ||
    //     r.reviewer?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    //     r.reviewer?.email?.toLowerCase().includes(searchTerm.toLowerCase())
    //   );
    // }

    // Filter by search — include target name for farmer/driver reviews
if (searchTerm) {
  const term = searchTerm.toLowerCase();
  filtered = filtered.filter(r => 
    r.comment.toLowerCase().includes(term) ||
    r.reviewer?.name?.toLowerCase().includes(term) ||
    r.reviewer?.email?.toLowerCase().includes(term) ||
    (r.targetId?.name && r.targetId.name.toLowerCase().includes(term)) // ✅ Search by reviewed farmer/driver name
  );
}

    return filtered;
  };

  // Generate PDF Report
  // const generatePDFReport = () => {
  //   const filtered = getFilteredReviews();
  //   const doc = new jsPDF();

  //   doc.setFontSize(18);
  //   doc.text("SmartAgri Reviews Report", 14, 20);
  //   doc.setFontSize(11);
  //   doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 30);
  //   doc.text(`Total Reviews: ${filtered.length}`, 14, 40);
  //   doc.text(`Category: ${activeTab === 'system' ? 'System' : activeTab === 'farmer' ? 'Farmers' : 'Drivers'}`, 14, 50);

  //   let y = 70;
  //   filtered.forEach((review, index) => {
  //     if (y > 250) {
  //       doc.addPage();
  //       y = 20;
  //     }

  //     doc.setFontSize(12);
  //     doc.setFont("helvetica", "bold");
  //     doc.text(`#${index + 1}: ${review.reviewer?.name || 'Anonymous'}`, 14, y);
  //     y += 8;

  //     doc.setFont("helvetica", "normal");
  //     doc.text(`Rating: ${review.rating} ★`, 14, y);
  //     y += 7;

  //     doc.text(`Email: ${review.reviewer?.email || 'N/A'}`, 14, y);
  //     y += 7;

  //     if (review.reviewer?.role) {
  //       doc.text(`Role: ${review.reviewer.role}`, 14, y);
  //       y += 7;
  //     }

  //     const commentLines = doc.splitTextToSize(review.comment, 180);
  //     doc.text("Review:", 14, y);
  //     y += 7;
  //     doc.text(commentLines, 14, y);
  //     y += commentLines.length * 7 + 5;

  //     if (review.updatedAt && review.updatedAt !== review.createdAt) {
  //       doc.setTextColor(255, 165, 0);
  //       doc.text(`Edited: ${new Date(review.updatedAt).toLocaleDateString()}`, 14, y);
  //       y += 7;
  //       doc.setTextColor(0);
  //     }

  //     doc.setDrawColor(200, 200, 200);
  //     doc.line(14, y, 200, y);
  //     y += 10;
  //   });

  //   doc.save(`Reviews-Report-${activeTab}-${new Date().toISOString().split('T')[0]}.pdf`);
  //   alert('Review report downloaded successfully!');
  // };

  // Generate PDF Report — ENHANCED
// const generatePDFReport = () => {
//   const filtered = getFilteredReviews();
//   const doc = new jsPDF();

//   // Add custom font (optional — if you want better typography)
//   // doc.setFont("helvetica");

//   // Report Title & Metadata
//   const searchTermDisplay = searchTerm ? `"${searchTerm}"` : "All Reviews";
//   const tabName = activeTab === 'system' ? 'System' : 
//                   activeTab === 'farmer' ? 'Farmers' : 
//                   activeTab === 'driver' ? 'Drivers' : 'All';
//   const ratingDisplay = ratingFilter === 'all' ? 'All Ratings' : `${ratingFilter}★`;

//   // Header for every page
//   const addHeader = () => {
//     doc.setFontSize(14);
//     doc.setFont("helvetica", "bold");
//     doc.setTextColor(40, 100, 40);
//     doc.text("SmartAgri Review Report", 14, 15);

//     doc.setFontSize(10);
//     doc.setFont("helvetica", "normal");
//     doc.setTextColor(100, 100, 100);
//     doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 22);
//     doc.text(`Page ${doc.getCurrentPageInfo().pageNumber}`, 190, 15, { align: "right" });

//     doc.setDrawColor(70, 130, 70);
//     doc.line(14, 25, 196, 25);
//   };

//   // Footer for every page
//   const addFooter = () => {
//     doc.setFontSize(8);
//     doc.setTextColor(150, 150, 150);
//     doc.text("Confidential — SmartAgri Internal Use Only", 14, 285);
//     doc.text("© 2025 SmartAgri Platform", 190, 285, { align: "right" });
//   };

//   // Add first page
//   addHeader();
//   addFooter();

//   // Title Section
//   doc.setFontSize(22);
//   doc.setTextColor(30, 80, 30);
//   doc.text("Review Analysis Report", 105, 40, { align: "center" });

//   doc.setFontSize(12);
//   doc.setTextColor(70, 70, 70);
//   doc.text(`Category: ${tabName} Reviews`, 105, 50, { align: "center" });
//   doc.text(`Filter: ${ratingDisplay}`, 105, 57, { align: "center" });
//   if (searchTerm) {
//     doc.text(`Search Term: ${searchTermDisplay}`, 105, 64, { align: "center" });
//   }

//   // Summary Box
//   doc.setFillColor(240, 248, 240); // Light green background
//   doc.roundedRect(14, 72, 182, 36, 3, 3, "F");
//   doc.setTextColor(30, 80, 30);
//   doc.setFont("helvetica", "bold");
//   doc.text("📊 Executive Summary", 18, 80);

//   doc.setFont("helvetica", "normal");
//   doc.setTextColor(60, 60, 60);
//   doc.text(`Total Reviews: ${filtered.length}`, 18, 88);
//   const avgRating = filtered.length > 0 
//     ? (filtered.reduce((sum, r) => sum + r.rating, 0) / filtered.length).toFixed(1) 
//     : "0.0";
//   doc.text(`Average Rating: ${avgRating} ★`, 18, 96);
//   doc.text(`Date Range: ${filtered.length > 0 
//     ? `${formatDate(Math.min(...filtered.map(r => new Date(r.createdAt))))} to ${formatDate(Math.max(...filtered.map(r => new Date(r.createdAt))))}`
//     : "N/A"
//   }`, 100, 88);

//   let y = 120;

//   // Reviews Section
//   doc.setFontSize(16);
//   doc.setTextColor(30, 80, 30);
//   doc.setFont("helvetica", "bold");
//   doc.text("📋 Detailed Reviews", 14, y);
//   y += 10;

//   if (filtered.length === 0) {
//     doc.setFontSize(12);
//     doc.setTextColor(150, 150, 150);
//     doc.text("No reviews match the selected criteria.", 105, y + 20, { align: "center" });
//   } else {
//     filtered.forEach((review, index) => {
//       // Check page height — add new page if needed
//       if (y > 260) {
//         doc.addPage();
//         addHeader();
//         addFooter();
//         y = 40;
//       }

//       // Review Card
//       doc.setFillColor(250, 250, 250);
//       doc.roundedRect(14, y - 5, 182, 52, 2, 2, "F");
//       doc.setDrawColor(220, 220, 220);
//       doc.roundedRect(14, y - 5, 182, 52, 2, 2);

//       doc.setFontSize(11);
//       doc.setTextColor(50, 50, 50);
//       doc.setFont("helvetica", "bold");
//       doc.text(`#${index + 1}`, 18, y + 3);

//       doc.setFont("helvetica", "normal");
//       doc.text(`${review.reviewer?.name || 'Anonymous'}`, 35, y + 3);
      
//       if (review.reviewer?.email) {
//         doc.setFontSize(9);
//         doc.setTextColor(100, 100, 100);
//         doc.text(`(${review.reviewer.email})`, 35, y + 9);
//       }

//       doc.setTextColor(50, 50, 50);
//       doc.setFontSize(10);
//       doc.text(`${renderStars(review.rating)} ${review.rating}/5`, 18, y + 15);

//       doc.setFontSize(9);
//       doc.setTextColor(80, 80, 80);
//       doc.text(`Posted: ${formatDate(review.createdAt)}`, 150, y + 3, { align: "right" });

//       if (review.updatedAt && review.updatedAt !== review.createdAt) {
//         doc.text(`Edited: ${formatDate(review.updatedAt)}`, 150, y + 9, { align: "right" });
//       }

//       // Review comment
//       doc.setFontSize(10);
//       doc.setTextColor(60, 60, 60);
//       const commentLines = doc.splitTextToSize(`"${review.comment}"`, 160);
//       let commentY = y + 22;
//       commentLines.forEach(line => {
//         doc.text(line, 18, commentY);
//         commentY += 5;
//       });

//       y = commentY + 10;
//     });
//   }

//   // Finalize
//   const fileName = `SmartAgri-Reviews-${tabName}-${ratingFilter}${searchTerm ? '-filtered' : ''}-${new Date().toISOString().split('T')[0]}.pdf`;
//   doc.save(fileName);
//   alert('✅ Professional review report generated and downloaded!');
// };

// Generate PDF Report — STRUCTURED, NON-REDUNDANT, WITH INSIGHTS
const generatePDFReport = () => {
  const rawReviews = getFilteredReviews();
  const doc = new jsPDF();

  // ✅ Helper: Plain text stars
  const renderStarsText = (rating) => {
    if (typeof rating !== 'number') return "★☆☆☆☆";
    return "★".repeat(Math.floor(rating)) + "☆".repeat(5 - Math.floor(rating));
  };

  // ✅ Deduplication Logic
  const deduplicateReviews = (reviews) => {
    const seen = new Map();
    const deduped = [];
    const toleranceMs = 5 * 60 * 1000; // 5 minutes

    reviews.forEach(review => {
      const key = `${review.reviewer?._id || 'anon'}|${review.comment.trim().toLowerCase()}|${review.rating}`;
      const createdAt = new Date(review.createdAt).getTime();

      let found = false;
      for (let [existingKey, existingReview] of seen) {
        if (existingKey === key) {
          const existingTime = new Date(existingReview.createdAt).getTime();
          if (Math.abs(createdAt - existingTime) <= toleranceMs) {
            if (createdAt < existingTime) {
              seen.set(key, review);
              review.mergedFromCount = (existingReview.mergedFromCount || 1) + 1;
            } else {
              existingReview.mergedFromCount = (existingReview.mergedFromCount || 1) + 1;
            }
            found = true;
            break;
          }
        }
      }

      if (!found) {
        review.mergedFromCount = 1;
        seen.set(key, review);
      }
    });

    seen.forEach(review => deduped.push(review));

    return {
      dedupedReviews: deduped,
      removedCount: reviews.length - deduped.length,
      totalMerged: reviews.length
    };
  };

  // ✅ Apply deduplication
  const { dedupedReviews, removedCount, totalMerged } = deduplicateReviews([...rawReviews]);
  const filtered = dedupedReviews;

  // ✅ Generate Insights
  const generateInsights = () => {
    if (filtered.length === 0) return [];

    const avgRating = (filtered.reduce((sum, r) => sum + r.rating, 0) / filtered.length).toFixed(1);
    const reviewerCounts = {};
    const ratingDistribution = [0, 0, 0, 0, 0];

    filtered.forEach(r => {
      const name = r.reviewer?.name || 'Anonymous';
      reviewerCounts[name] = (reviewerCounts[name] || 0) + 1;
      if (r.rating >= 1 && r.rating <= 5) {
        ratingDistribution[r.rating - 1]++;
      }
    });

    const mostActiveReviewer = Object.keys(reviewerCounts).reduce((a, b) => reviewerCounts[a] > reviewerCounts[b] ? a : b);
    const topReviewers = Object.entries(reviewerCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([name, count]) => `${name} (${count} reviews)`);

    let insights = [
      `Average rating: ${avgRating} `,
      `Most active reviewer: ${mostActiveReviewer}`,
      `${filtered.length} unique reviews after removing ${removedCount} near-duplicates.`
    ];

    if (avgRating >= 4.5) {
      insights.push("🌟 Excellent feedback! Consider highlighting these reviews in marketing.");
    } else if (avgRating < 3.0) {
      insights.push("⚠️ Low ratings detected. Recommend investigating common complaints.");
    }

    return insights;
  };

  // ✅ Header for every page
  const addHeader = () => {
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(40, 100, 40);
    doc.text("SmartAgri Review Report", 14, 15);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100, 100, 100);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 22);
    doc.text(`Page ${doc.getCurrentPageInfo().pageNumber}`, 190, 15, { align: "right" });
    doc.setDrawColor(70, 130, 70);
    doc.line(14, 25, 196, 25);
  };

  // ✅ Footer for every page
  const addFooter = () => {
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text("Confidential — SmartAgri Internal Use Only", 14, 285);
    doc.text("© 2025 SmartAgri Platform", 190, 285, { align: "right" });
  };

  // ✅ Add first page
  addHeader();
  addFooter();

  // ✅ 1. HEADER SECTION
  const tabName = activeTab === 'system' ? 'System' : 
                  activeTab === 'farmer' ? 'Farmers' : 
                  activeTab === 'driver' ? 'Drivers' : 'All';
  const ratingDisplay = ratingFilter === 'all' ? 'All Ratings' : `${ratingFilter}★`;

  doc.setFontSize(22);
  doc.setTextColor(30, 80, 30);
  doc.text("Review Analysis Report", 105, 40, { align: "center" });

  doc.setFontSize(12);
  doc.setTextColor(70, 70, 70);
  doc.text(`Category: ${tabName} Reviews`, 105, 50, { align: "center" });
  doc.text(`Filter: ${ratingDisplay}`, 105, 57, { align: "center" });
  if (searchTerm) {
    doc.text(`Search Term: "${searchTerm}"`, 105, 64, { align: "center" });
  }

  let y = 80;

  // ✅ 2. EXECUTIVE SUMMARY
  doc.setFontSize(16);
  doc.setTextColor(30, 80, 30);
  doc.setFont("helvetica", "bold");
  doc.text("Executive Summary", 14, y);
  y += 15;

  const insights = generateInsights();
  insights.forEach(insight => {
    if (y > 260) {
      doc.addPage();
      addHeader();
      addFooter();
      y = 40;
    }
    doc.setFontSize(11);
    doc.setTextColor(50, 50, 50);
    const lines = doc.splitTextToSize(insight, 180);
    lines.forEach(line => {
      doc.text(`• ${line}`, 18, y);
      y += 8;
    });
    y += 5;
  });

  // ✅ 3. KEY METRICS
  if (y > 260) { doc.addPage(); addHeader(); addFooter(); y = 40; }
  doc.setFontSize(16);
  doc.setTextColor(30, 80, 30);
  doc.setFont("helvetica", "bold");
  doc.text("Key Metrics", 14, y);
  y += 15;

  const totalReviews = filtered.length;
  const avgRating = totalReviews > 0 
    ? (filtered.reduce((sum, r) => sum + r.rating, 0) / totalReviews).toFixed(1) 
    : "0.0";

  doc.setFontSize(12);
  doc.setTextColor(60, 60, 60);
  doc.text(`Total Unique Reviews: ${totalReviews}`, 18, y); y += 8;
  doc.text(`Average Rating: ${avgRating} `, 18, y); y += 8;
  doc.text(`Deduplicated From: ${totalMerged} records`, 18, y); y += 8;
  doc.text(`Duplicates Removed: ${removedCount}`, 18, y); y += 8;

  if (totalReviews > 0) {
    const minDate = new Date(Math.min(...filtered.map(r => new Date(r.createdAt))));
    const maxDate = new Date(Math.max(...filtered.map(r => new Date(r.createdAt))));
    doc.text(`Date Range: ${minDate.toLocaleDateString()} to ${maxDate.toLocaleDateString()}`, 18, y); y += 15;
  }

  // ✅ 4. TOP ITEMS / TRENDS
  if (y > 260) { doc.addPage(); addHeader(); addFooter(); y = 40; }
  doc.setFontSize(16);
  doc.setTextColor(30, 80, 30);
  doc.setFont("helvetica", "bold");
  doc.text("Top Reviewers", 14, y);
  y += 15;

  const reviewerCounts = {};
  filtered.forEach(r => {
    const name = r.reviewer?.name || 'Anonymous';
    reviewerCounts[name] = (reviewerCounts[name] || 0) + 1;
  });

  const topReviewers = Object.entries(reviewerCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  topReviewers.forEach(([name, count], index) => {
    if (y > 260) {
      doc.addPage();
      addHeader();
      addFooter();
      y = 40;
    }
    doc.setFontSize(11);
    doc.setTextColor(50, 50, 50);
    doc.text(`${index + 1}. ${name}: ${count} reviews`, 18, y);
    y += 8;
  }
);

  // ✅ 5. DATA TABLE
  if (y > 260) { doc.addPage(); addHeader(); addFooter(); y = 40; }
  doc.setFontSize(16);
  doc.setTextColor(30, 80, 30);
  doc.setFont("helvetica", "bold");
  y += 15;
  doc.text("Detailed Reviews", 14, y);
  y += 15;
 

  if (filtered.length === 0) {
    doc.setFontSize(12);
    doc.setTextColor(150, 150, 150);
    doc.text("No reviews match the selected criteria.", 105, y + 20, { align: "center" });
  } else {
    filtered.forEach((review, index) => {
      if (y > 260) {
        doc.addPage();
        addHeader();
        addFooter();
        y = 40;
      }

      doc.setFillColor(250, 250, 250);
      doc.roundedRect(14, y - 5, 182, 65, 2, 2, "F");
      doc.setDrawColor(220, 220, 220);
      doc.roundedRect(14, y - 5, 182, 65, 2, 2);

      doc.setFontSize(11);
      doc.setTextColor(50, 50, 50);
      doc.setFont("helvetica", "bold");
      doc.text(`#${index + 1}`, 18, y + 3);
      doc.setFont("helvetica", "normal");
      doc.text(`${review.reviewer?.name || 'Anonymous'}`, 35, y + 3);
      
      if (review.reviewer?.email) {
        doc.setFontSize(9);
        doc.setTextColor(100, 100, 100);
        doc.text(`(${review.reviewer.email})`, 35, y + 9);
      }

      doc.setTextColor(50, 50, 50);
      doc.setFontSize(10);
      doc.text(` ${review.rating}/5`, 18, y + 15);

      if (review.mergedFromCount > 1) {
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text(`Merged from ${review.mergedFromCount} reviews`, 18, y + 21);
      }

      doc.setFontSize(9);
      doc.setTextColor(80, 80, 80);
      doc.text(`Posted: ${new Date(review.createdAt).toLocaleDateString()}`, 150, y + 3, { align: "right" });

      if (review.updatedAt && review.updatedAt !== review.createdAt) {
        doc.text(`Edited: ${new Date(review.updatedAt).toLocaleDateString()}`, 150, y + 9, { align: "right" });
      }

      doc.setFontSize(10);
      doc.setTextColor(60, 60, 60);
      const maxWidth = 164;
      const commentLines = doc.splitTextToSize(`"${review.comment}"`, maxWidth);
      let commentY = y + (review.mergedFromCount > 1 ? 27 : 22);
      const maxCommentHeight = 40;
      let lineCount = 0;

      for (let line of commentLines) {
        if (lineCount >= maxCommentHeight / 5) break;
        doc.text(line, 18, commentY);
        commentY += 5;
        lineCount++;
      }

      if (commentLines.length > maxCommentHeight / 5) {
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text("... (comment truncated)", 18, commentY);
        commentY += 5;
      }

      y = commentY + 10;
    });
  }

  // ✅ 6. APPENDIX / NOTES
  // if (y > 260) { doc.addPage(); addHeader(); addFooter(); y = 40; }
  // doc.setFontSize(16);
  // doc.setTextColor(30, 80, 30);
  // doc.setFont("helvetica", "bold");
  // y += 35;
  // doc.text(" Appendix / Notes", 14, y);
  // y += 15;

  // doc.setFontSize(11);
  // doc.setTextColor(60, 60, 60);
  // doc.text("Deduplication Rules:", 18, y); y += 8;
  // doc.text("• Reviews are considered duplicates if:", 22, y); y += 7;
  // doc.text("  - Same reviewer ID", 26, y); y += 7;
  // doc.text("  - Same comment (case-insensitive, trimmed)", 26, y); y += 7;
  // doc.text("  - Same rating", 26, y); y += 7;
  // doc.text("  - Posted within 5 minutes of each other", 26, y); y += 7;
  // doc.text(`• Total records processed: ${totalMerged}`, 18, y); y += 8;
  // doc.text(`• Duplicates removed: ${removedCount}`, 18, y); y += 8;
  // doc.text(`• Final unique reviews: ${totalReviews}`, 18, y); y += 8;

  // if (searchTerm || ratingFilter !== 'all' || activeTab !== 'system') {
  //   y += 5;
  //   doc.text("Applied Filters:", 18, y); y += 8;
  //   if (searchTerm) {
  //     doc.text(`• Search: "${searchTerm}"`, 22, y); y += 7;
  //   }
  //   if (ratingFilter !== 'all') {
  //     doc.text(`• Rating: ${ratingFilter}★`, 22, y); y += 7;
  //   }
  //   if (activeTab !== 'system') {
  //     doc.text(`• Category: ${tabName}`, 22, y); y += 7;
  //   }
  // }

  // ✅ Finalize
  const fileName = `SmartAgri-Reviews-${tabName}-${ratingFilter}${searchTerm ? '-filtered' : ''}-${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(fileName);
  alert(`✅ Professional report generated! Removed ${removedCount} duplicates.`);
};

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <span key={i} className={`text-xs ${i < rating ? 'text-yellow-400' : 'text-gray-300'}`}>★</span>
    ));
  };

  // Delete Review
  const handleDeleteReview = async (review) => {
    if (!window.confirm(`Are you sure you want to delete this review by ${review.reviewer?.name || 'Anonymous'}?`)) return;

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5000/api/reviews/${review._id}`, {
        method: 'DELETE',
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (res.ok) {
        alert("✅ Review deleted successfully!");
        fetchReviews(); // Refresh list
      } else {
        const error = await res.json();
        alert("❌ Error: " + (error.message || "Failed to delete review"));
      }
    } catch (err) {
      alert("⚠️ Network error. Please try again.");
      console.error("Delete review error:", err);
    }
  };

  const filteredReviews = getFilteredReviews();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-green-50 to-white flex items-center justify-center">
        <div className="text-green-800">Loading reviews...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white">
      {/* <Header /> */}

      {/* 👇 MAIN NAV TABS — Added here, above hero banner */}
      {/* <div className="bg-white border-b border-green-100 px-6">
        <div className="max-w-7xl mx-auto">
          <nav className="flex space-x-8">
            {mainNavTabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    if (tab.id === 'reviews') {
                      // Already on Reviews page — do nothing
                      return;
                    } else if (tab.id === 'contact') {
                      window.location.href = '/contactDash'; // Replace with your route
                    } else if (tab.id === 'faq') {
                      window.location.href = '/faqDash'; // Replace with your route
                    }
                  }}
                  className={`flex items-center space-x-2 py-4 px-2 border-b-2 font-medium text-sm transition-colors ${
                    tab.id === 'reviews' // Only Reviews is active by default
                      ? 'border-green-800 text-green-800'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div> */}

      {/* 👇 ENHANCED MAIN NAV TABS — Bigger, Highlighted */}
<div className="bg-gradient-to-r from-green-50 to-white border-b border-green-200 shadow-sm px-6 py-4">
  <div className="max-w-7xl mx-auto">
    <nav className="flex space-x-6">
      {mainNavTabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = tab.id === 'reviews'; // Only Reviews active by default

        return (
          <button
            key={tab.id}
            onClick={() => {
              if (tab.id === 'reviews') return;
              else if (tab.id === 'contact') window.location.href = '/Admin/contactDash';
              else if (tab.id === 'faq') window.location.href = '/Admin/faqDash';
              else if (tab.id === 'ticket') window.location.href = '/Admin/ticketDash';
            }}
                className={`
              group flex items-center space-x-3 py-3 px-6 rounded-t-lg font-semibold transition-all duration-300 ease-in-out
              ${
                isActive
                  ? 'bg-white text-green-800 border-t-4 border-x-4 border-green-800 shadow-md -mb-px'
                  : 'bg-green-50 text-gray-700 border-t-2 border-transparent hover:bg-white hover:text-green-800 hover:border-green-400 hover:shadow'
              }
            `}
          >
            <Icon className={`w-5 h-5 ${isActive ? 'text-green-800' : 'text-gray-500 group-hover:text-green-700'}`} />
            <span className="text-lg">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  </div>
</div>

      {/* Hero Banner — your original code, untouched */}
      <div className="bg-white border-b border-green-100 px-6 py-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center space-x-4 mb-4">
            <div className="w-12 h-12 bg-green-800 rounded-full flex items-center justify-center">
              <Star className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-green-800">Reviews Dashboard</h1>
              <p className="text-gray-600">Manage and analyze user reviews</p>
            </div>
          </div>

          <div className="bg-green-50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <span className="text-green-800 font-medium">Total Reviews: {reviews.length}</span>
              <div className="flex space-x-4 text-sm text-green-700">
                <span>System: {reviews.filter(r => r.targetType === 'system').length}</span>
                <span>Farmers: {reviews.filter(r => r.targetType === 'farmer').length}</span>
                <span>Drivers: {reviews.filter(r => r.targetType === 'driver').length}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs — your original tabs, untouched */}
      <div className="bg-white border-b border-green-100 px-6">
        <div className="max-w-7xl mx-auto">
          <nav className="flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 py-4 px-2 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'border-green-800 text-green-800'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                  {tab.count !== null && (
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      activeTab === tab.id
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-600'
                    }`}>
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-6 py-8">

        {/* Tab: System, Farmer, Driver Reviews — untouched */}
        {activeTab !== 'reports' && (
          <div className="space-y-6">
            {/* Controls */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between mb-6">
                <div className="relative flex-1 max-w-sm">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <input
                    type="text"
                    placeholder="Search reviews..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                {/* Rating Filter */}
                <div className="flex flex-wrap gap-2">
                  {['all', '5', '4', '3', '2', '1'].map(rating => (
                    <button
                      key={rating}
                      onClick={() => setRatingFilter(rating)}
                      className={`px-3 py-1 text-sm rounded-md transition-colors ${
                        ratingFilter === rating
                          ? 'bg-green-800 text-white'
                          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      }`}
                    >
                      {rating === 'all' ? 'All Ratings' : `${rating}★`}
                    </button>
                  ))}
                </div>
              </div>

              <div className="text-sm text-gray-600 mb-4">
                Showing {filteredReviews.length} of {reviews.filter(r => r.targetType === activeTab).length} {activeTab} reviews
              </div>

              {/* Table */}
              <div className="border rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-green-50">
                    <tr>
                      <th className="text-left p-3 text-sm font-medium text-green-800 w-[20%]">Reviewer</th>
                      <th className="text-left p-3 text-sm font-medium text-green-800 w-[15%]">Rating</th>
                      <th className="text-left p-3 text-sm font-medium text-green-800 w-[40%]">Review</th>
                      <th className="text-left p-3 text-sm font-medium text-green-800 w-[15%]">Date</th>
                      <th className="text-right p-3 text-sm font-medium text-green-800 w-[10%]">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredReviews.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="text-center py-8 text-gray-500">
                          No reviews found.
                        </td>
                      </tr>
                    ) : (
                      filteredReviews.map((review) => (
                        <tr key={review._id} className="border-t hover:bg-green-50">
                          <td className="p-3 font-medium">
                            <div className="flex items-center space-x-2">
                              <User className="w-4 h-4 text-gray-500" />
                              <span className="line-clamp-1" title={review.reviewer?.name || 'Anonymous'}>
                                {review.reviewer?.name || 'Anonymous'}
                              </span>
                            </div>
                            {review.reviewer?.email && (
                              <div className="text-xs text-gray-500 mt-1">{review.reviewer.email}</div>
                            )}
                            {review.reviewer?.role && (
                              <span className="text-xs text-gray-500 mt-1 block capitalize">
                                {review.reviewer.role}
                              </span>
                            )}
                            {console.log("REVIEW TARGET:", review.target)}
{console.log("TARGET TYPE:", review.targetType)}
{console.log("TARGET NAME:", review.target?.name)}

{review.targetType !== 'system' && review.targetId?.name && (
  <div className="mt-2">
    <span className="text-xs text-gray-600 bg-gray-100 px-2 py-0.5 rounded">
      Reviewed: {review.targetId.name}
    </span>
  </div>
)}
                             {review.targetType !== 'system' && review.target?.name && (
    <div className="mt-2">
      <span className="text-xs text-gray-600 bg-gray-100 px-2 py-0.5 rounded">
        Reviewed: {review.target.name}
      </span>
    </div>
  )}
                          </td>
                          <td className="p-3">
                            <div className="flex items-center space-x-1">
                              {renderStars(review.rating)}
                              <span className="text-sm ml-1">{review.rating}/5</span>
                            </div>
                          </td>
                          <td className="p-3">
                            <div className="line-clamp-3 text-sm text-gray-600" title={review.comment}>
                              "{review.comment}"
                            </div>
                            {review.updatedAt && review.updatedAt !== review.createdAt && (
                              <div className="text-xs text-amber-600 mt-1">
                                Edited on {formatDate(review.updatedAt)}
                              </div>
                            )}
                          </td>
                          <td className="p-3 text-sm text-gray-500">
                            {formatDate(review.createdAt)}
                          </td>
                          <td className="p-3 text-right">
                            <div className="flex justify-end gap-2">
                              <button
                                onClick={() => handleDeleteReview(review)}
                                className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-md flex items-center justify-center"
                                title="Delete Review"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab: Reports — untouched */}
        {activeTab === 'reports' && (
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-8 h-8 bg-green-800 rounded-full flex items-center justify-center">
                <FileText className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-green-800">Review Reports & Analytics</h2>
                <p className="text-gray-600">Generate and download filtered review reports</p>
              </div>
            </div>

            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="bg-green-50 rounded-lg p-4 border">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium text-green-800">Total Reviews</h3>
                    <Star className="h-4 w-4 text-green-600" />
                  </div>
                  <div className="text-2xl font-bold text-green-900 mt-1">{reviews.length}</div>
                </div>

                <div className="bg-green-50 rounded-lg p-4 border">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium text-green-800">System</h3>
                    <Star className="h-4 w-4 text-blue-600" />
                  </div>
                  <div className="text-2xl font-bold text-blue-600 mt-1">{reviews.filter(r => r.targetType === 'system').length}</div>
                </div>

                <div className="bg-green-50 rounded-lg p-4 border">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium text-green-800">Farmers</h3>
                    <User className="h-4 w-4 text-green-600" />
                  </div>
                  <div className="text-2xl font-bold text-green-600 mt-1">{reviews.filter(r => r.targetType === 'farmer').length}</div>
                </div>

                <div className="bg-green-50 rounded-lg p-4 border">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium text-green-800">Drivers</h3>
                    <User className="h-4 w-4 text-purple-600" />
                  </div>
                  <div className="text-2xl font-bold text-purple-600 mt-1">{reviews.filter(r => r.targetType === 'driver').length}</div>
                </div>
              </div>

              <div className="p-6 bg-gradient-to-r from-green-50 to-green-100 rounded-xl border border-green-200">
                <h3 className="text-lg font-semibold text-green-800 mb-4">Generate Review Report</h3>
                <p className="text-gray-600 mb-6">
                  Select filters above, then download a printable PDF report.
                </p>
                <button
                  onClick={generatePDFReport}
                  className="bg-green-800 hover:bg-green-900 text-white py-3 px-6 rounded-lg font-medium flex items-center space-x-2 transition-transform hover:scale-105"
                >
                  <Download className="w-5 h-5" />
                  <span>Export Report (PDF)</span>
                </button>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* <Footer /> */}
    </div>
  );
}