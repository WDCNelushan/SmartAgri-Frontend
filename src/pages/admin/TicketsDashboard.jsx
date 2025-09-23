// components/AdminTicketDashboard.jsx
import React, { useState, useEffect } from "react";
import {
  Mail,
  Search,
  Plus,
  Download,
  FileText,
  HelpCircle,
  List,
  CheckCircle,
  Clock,
  Send,
  User,
  Trash2,
  AlertTriangle,
  ImageIcon,
  X,
  Star, Ticket,
} from "lucide-react";
import jsPDF from "jspdf";


export default function AdminTicketDashboard() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("manage");
  const [replyModal, setReplyModal] = useState({
    isOpen: false,
    ticket: null,
    replyText: "",
    status: "In Progress",
    newAttachments: [],
  });
  const [replyPreview, setReplyPreview] = useState(null);
  const [activeStatus, setActiveStatus] = useState("all");

  const tabs = [
    {
      id: "manage",
      label: "Manage Tickets",
      icon: List,
      count: tickets.length,
    },
    { id: "reports", label: "Reports", icon: FileText, count: null },
  ];

   // 👇 MAIN NAV TABS (added above everything else)
    const mainNavTabs = [
      { id: 'reviews', label: 'Reviews', icon: Star },
      { id: 'contact', label: 'Contact Us', icon: Send },
      { id: 'faq', label: 'FAQs', icon: FileText },
      { id: 'ticket', label: 'Tickets', icon: Ticket  }
    ];

  const fetchTickets = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/tickets", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setTickets(data.tickets || []);
      setLoading(false);
    } catch (err) {
      console.error("Failed to fetch tickets:", err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const getFilteredTickets = () => {
    let filtered = tickets;

    if (activeStatus !== "all") {
      filtered = filtered.filter((t) => t.status === activeStatus);
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (t) =>
          t.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          t.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          t.userId?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          t.userId?.email?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    return filtered;
  };

  const handleUpdateTicket = async () => {
    const { ticket, replyText, status, newAttachments } = replyModal;

    try {
      const token = localStorage.getItem("token");

      const updateData = { status };

      // If admin is replying, add a new message
      if (replyText.trim()) {
        const adminMessage = {
          sender: "admin",
          senderId: "68b0a500d3db37ce4e1df11f", // You can set this to admin's ID if available
          senderName: "Support Team",
          content: replyText.trim(),
          attachments: newAttachments || [],
          timestamp: new Date(),
        };

        updateData.$push = { messages: adminMessage };
      }

      const res = await fetch(`http://localhost:5000/api/tickets/${ticket._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updateData),
      });

      if (res.ok) {
        alert("Ticket updated successfully!");
        setReplyModal({
          isOpen: false,
          ticket: null,
          replyText: "",
          status: "In Progress",
          newAttachments: [],
        });
        setReplyPreview(null);
        fetchTickets();
      } else {
        const error = await res.json();
        alert("Error: " + error.message);
      }
    } catch (err) {
      alert("Network error. Please try again.");
    }
  };

  const handleDeleteTicket = async (ticket) => {
    if (!window.confirm("Are you sure you want to delete this ticket?")) return;

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5000/api/tickets/${ticket._id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        alert("Ticket deleted successfully!");
        fetchTickets();
      } else {
        const error = await res.json();
        alert("Error: " + error.message);
      }
    } catch (err) {
      alert("Network error. Please try again.");
    }
  };

  // Generate PDF Report — STRUCTURED, NON-REDUNDANT, WITH INSIGHTS
const generatePDFReport = () => {
  const rawTickets = getFilteredTickets();
  const doc = new jsPDF();

  // ✅ Helper: Format date for PDF
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // ✅ Deduplication Logic for Tickets
  const deduplicateTickets = (tickets) => {
    const seen = new Map();
    const deduped = [];
    const toleranceMs = 5 * 60 * 1000; // 5 minutes

    tickets.forEach(ticket => {
      const key = `${ticket.userId?._id || 'anon'}|${ticket.title?.trim().toLowerCase() || ''}|${ticket.description?.trim().toLowerCase() || ''}`;
      const createdAt = new Date(ticket.createdAt).getTime();

      let found = false;
      for (let [existingKey, existingTicket] of seen) {
        if (existingKey === key) {
          const existingTime = new Date(existingTicket.createdAt).getTime();
          if (Math.abs(createdAt - existingTime) <= toleranceMs) {
            if (createdAt < existingTime) {
              seen.set(key, ticket);
              ticket.mergedFromCount = (existingTicket.mergedFromCount || 1) + 1;
            } else {
              existingTicket.mergedFromCount = (existingTicket.mergedFromCount || 1) + 1;
            }
            found = true;
            break;
          }
        }
      }

      if (!found) {
        ticket.mergedFromCount = 1;
        seen.set(key, ticket);
      }
    });

    seen.forEach(ticket => deduped.push(ticket));

    return {
      dedupedTickets: deduped,
      removedCount: tickets.length - deduped.length,
      totalMerged: tickets.length
    };
  };

  // ✅ Apply deduplication
  const { dedupedTickets, removedCount, totalMerged } = deduplicateTickets([...rawTickets]);
  const filtered = dedupedTickets;

  // ✅ Generate Insights for Tickets
 // ✅ Generate Insights for Tickets
const generateInsights = () => {
  if (filtered.length === 0) return [];
  const statusCounts = {};
  const userCounts = {};
  const avgResponseTime = filtered.reduce((sum, ticket) => {
    if (ticket.messages && ticket.messages.length > 1) {
      const firstUserMsg = ticket.messages.find(m => m.sender === 'user');
      const firstAdminReply = ticket.messages.find(m => m.sender === 'admin');
      if (firstUserMsg && firstAdminReply) {
        const responseTime = new Date(firstAdminReply.timestamp) - new Date(firstUserMsg.timestamp);
        return sum + responseTime;
      }
    }
    return sum;
  }, 0);

  // ✅ Normalize status to lowercase with hyphens
  filtered.forEach(ticket => {
    const statusKey = ticket.status?.toLowerCase().replace(/\s+/g, '-'); // "In Progress" → "in-progress"
    statusCounts[statusKey] = (statusCounts[statusKey] || 0) + 1;
    const userName = ticket.userId?.name || 'Anonymous';
    userCounts[userName] = (userCounts[userName] || 0) + 1;
  });

  const mostActiveUser = Object.keys(userCounts).reduce((a, b) => userCounts[a] > userCounts[b] ? a : b);
  const avgResponseHours = filtered.length > 0 ? (avgResponseTime / (1000 * 60 * 60 * filtered.length)).toFixed(1) : "N/A";

  let insights = [
    `Total tickets: ${filtered.length}`,
    `Open tickets: ${statusCounts['open'] || 0}, Closed: ${statusCounts['closed'] || 0}, In Progress: ${statusCounts['in-progress'] || 0}`,
    `Most active user: ${mostActiveUser} (${userCounts[mostActiveUser]} tickets)`,
    `Average response time: ${avgResponseHours} hours`,
    `${filtered.length} unique tickets after removing ${removedCount} near-duplicates.`
  ];

  if (statusCounts.open > filtered.length * 0.3) {
    insights.push(" High volume of open tickets — consider allocating more support resources.");
  } else if ((statusCounts.closed || 0) / filtered.length > 0.8) {
    insights.push(" Excellent ticket resolution rate! Keep up the great work.");
  }

  return insights;
};

  // ✅ Header for every page
  const addHeader = () => {
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(40, 100, 40);
    doc.text("SmartAgri Support Tickets Report", 14, 15);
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
  doc.setFontSize(22);
  doc.setTextColor(30, 80, 30);
  doc.text("Support Tickets Analysis Report", 105, 40, { align: "center" });

  doc.setFontSize(12);
  doc.setTextColor(70, 70, 70);
  if (activeStatus !== 'all') {
    doc.text(`Status Filter: ${activeStatus}`, 105, 50, { align: "center" });
  }
  if (searchTerm) {
    doc.text(`Search Term: "${searchTerm}"`, 105, 57, { align: "center" });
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
  // ✅ 3. KEY METRICS
if (y > 260) { doc.addPage(); addHeader(); addFooter(); y = 40; }
doc.setFontSize(16);
doc.setTextColor(30, 80, 30);
doc.setFont("helvetica", "bold");
doc.text("Key Metrics", 14, y);
y += 15;
const totalTickets = filtered.length;
// ✅ FIX: Use normalized status keys for counting, just like in generateInsights
const statusCounts = {};
filtered.forEach(ticket => {
  const statusKey = ticket.status?.toLowerCase().replace(/\s+/g, '-'); // Normalize the key
  statusCounts[statusKey] = (statusCounts[statusKey] || 0) + 1;
});
doc.setFontSize(12);
doc.setTextColor(60, 60, 60);
doc.text(`Total Unique Tickets: ${totalTickets}`, 18, y); y += 8;
doc.text(`Open: ${statusCounts['open'] || 0}, Closed: ${statusCounts['closed'] || 0}, In Progress: ${statusCounts['in-progress'] || 0}`, 18, y); y += 8;
// ... rest of the metrics (Deduplicated From, etc.) remains the same
  doc.text(`Deduplicated From: ${totalMerged} records`, 18, y); y += 8;
  doc.text(`Duplicates Removed: ${removedCount}`, 18, y); y += 8;

  if (totalTickets > 0) {
    const minDate = new Date(Math.min(...filtered.map(t => new Date(t.createdAt))));
    const maxDate = new Date(Math.max(...filtered.map(t => new Date(t.createdAt))));
    doc.text(`Date Range: ${minDate.toLocaleDateString()} to ${maxDate.toLocaleDateString()}`, 18, y); y += 8;
  }

  // ✅ 4. TOP ITEMS / TRENDS
  if (y > 260) { doc.addPage(); addHeader(); addFooter(); y = 40; }
  doc.setFontSize(16);
  doc.setTextColor(30, 80, 30);
  doc.setFont("helvetica", "bold");
  y += 15;
  doc.text("Top Users by Ticket Volume", 14, y);
  y += 15;

  const userCounts = {};
  filtered.forEach(ticket => {
    const userName = ticket.userId?.name || 'Anonymous';
    userCounts[userName] = (userCounts[userName] || 0) + 1;
  });

  const topUsers = Object.entries(userCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  topUsers.forEach(([name, count], index) => {
    if (y > 260) {
      doc.addPage();
      addHeader();
      addFooter();
      y = 40;
    }
    doc.setFontSize(11);
    doc.setTextColor(50, 50, 50);
    doc.text(`${index + 1}. ${name}: ${count} tickets`, 18, y);
    y += 8;
  });

  // ✅ 5. DATA TABLE
  if (y > 260) { doc.addPage(); addHeader(); addFooter(); y = 40; }
  doc.setFontSize(16);
  doc.setTextColor(30, 80, 30);
  doc.setFont("helvetica", "bold");
  y += 15;
  doc.text("Detailed Tickets", 14, y);
  y += 15;

  if (filtered.length === 0) {
    doc.setFontSize(12);
    doc.setTextColor(150, 150, 150);
    doc.text("No tickets match the selected criteria.", 105, y + 20, { align: "center" });
  } else {
    filtered.forEach((ticket, index) => {
      if (y > 260) {
        doc.addPage();
        addHeader();
        addFooter();
        y = 40;
      }

      // Ticket Card
      const cardHeight = 60 + (ticket.messages?.length > 0 ? 40 : 0);
      doc.setFillColor(250, 250, 250);
      doc.roundedRect(14, y - 5, 182, cardHeight, 2, 2, "F");
      doc.setDrawColor(220, 220, 220);
      doc.roundedRect(14, y - 5, 182, cardHeight, 2, 2);

      // Ticket Header
      doc.setFontSize(11);
      doc.setTextColor(50, 50, 50);
      doc.setFont("helvetica", "bold");
      doc.text(`#${index + 1}:`, 18, y + 3);
      doc.setFont("helvetica", "normal");
      doc.text(`${ticket.title || "[No Title]"}`, 35, y + 3);

      // Status badge
      doc.setFontSize(9);
      doc.setTextColor(100, 100, 100);
      doc.text(`Status: ${ticket.status}`, 150, y + 3, { align: "right" });

      if (ticket.mergedFromCount > 1) {
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text(`Merged from ${ticket.mergedFromCount} similar tickets`, 18, y + 12);
      }

      // User info
      doc.setFontSize(9);
      doc.setTextColor(80, 80, 80);
      doc.text(`User: ${ticket.userId?.name || "N/A"} (${ticket.userId?.email || "N/A"})`, 18, y + (ticket.mergedFromCount > 1 ? 18 : 12));

      // Created date
      doc.text(`Created: ${formatDate(ticket.createdAt)}`, 150, y + (ticket.mergedFromCount > 1 ? 18 : 12), { align: "right" });

      // Description
      doc.setFontSize(10);
      doc.setTextColor(60, 60, 60);
      const maxWidth = 164;
      const descText = ticket.description || "[No Description]";
      const descLines = doc.splitTextToSize(descText, maxWidth);
      let ticketY = y + (ticket.mergedFromCount > 1 ? 24 : 18);
      const maxDescHeight = 30;
      let lineCount = 0;

      for (let line of descLines) {
        if (lineCount >= maxDescHeight / 5) break;
        doc.text(line, 18, ticketY);
        ticketY += 5;
        lineCount++;
      }

      if (descLines.length > maxDescHeight / 5) {
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text("... (description truncated)", 18, ticketY);
        ticketY += 5;
      }

      // Conversation Thread
      if (ticket.messages && ticket.messages.length > 0) {
        ticketY += 5;
        doc.setFontSize(10);
        doc.setTextColor(30, 80, 30);
        doc.setFont("helvetica", "bold");
        doc.text("Conversation:", 18, ticketY);
        ticketY += 8;
        doc.setFont("helvetica", "normal");

        ticket.messages.forEach((msg, msgIndex) => {
          if (ticketY > 260) {
            doc.addPage();
            addHeader();
            addFooter();
            ticketY = 40;
          }

          // Sender badge
          const senderDisplay = msg.sender === "admin" ? "Support Team" : "User";
          doc.setFont("helvetica", "bold");
          // doc.setTextColor(msg.sender === "admin" ? 40, 100, 40 : 100, 100, 100);
          // const color = msg.sender === "admin" ? [40, 100, 40] : [100, 100, 100];
          doc.setTextColor(
  ...(msg.sender === "admin" ? [40, 100, 40] : [100, 100, 100])
);
          doc.text(`[${senderDisplay}]`, 18, ticketY);
          doc.setFont("helvetica", "normal");
          doc.setTextColor(80, 80, 80);
          doc.text(`${formatDate(msg.timestamp || ticket.createdAt)}`, 70, ticketY);
          ticketY += 7;

          // Message content
          doc.setTextColor(60, 60, 60);
          const contentLines = doc.splitTextToSize(msg.content || "[No message content]", maxWidth);
          for (let line of contentLines) {
            if (ticketY > 260) {
              doc.addPage();
              addHeader();
              addFooter();
              ticketY = 40;
            }
            doc.text(line, 18, ticketY);
            ticketY += 5;
          }
          ticketY += 5;

          // Attachments
          if (msg.attachments && msg.attachments.length > 0) {
            doc.setFont("helvetica", "italic");
            doc.setTextColor(100, 100, 100);
            doc.text(`📎 ${msg.attachments.length} attachment(s)`, 18, ticketY);
            doc.setFont("helvetica", "normal");
            doc.setTextColor(60, 60, 60);
            ticketY += 7;
          }
        });
      }

      y = ticketY + 10;
    });
  }

  // ✅ Finalize
  const fileName = `SmartAgri-SupportTickets-${activeStatus}${searchTerm ? '-filtered' : ''}-${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(fileName);
  alert(`✅ Professional support tickets report generated! Removed ${removedCount} duplicates.`);
};


  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      Open: "text-red-800 bg-red-100",
      "In Progress": "text-yellow-800 bg-yellow-100",
      Closed: "text-green-800 bg-green-100",
    };
    return colors[status] || colors["Open"];
  };

  const getUserRoleBadge = (role) => {
    const styles = {
      admin: "bg-blue-100 text-blue-800",
      farmer: "bg-green-100 text-green-800",
      buyer: "bg-blue-100 text-blue-800",
      driver: "bg-purple-100 text-purple-800",
      agriOfficer: "bg-orange-100 text-orange-800",
    };
    return (
      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${styles[role] || "bg-gray-100 text-gray-800"}`}>
        {role || "user"}
      </span>
    );
  };

  const filteredTickets = getFilteredTickets();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-green-50 to-white flex items-center justify-center">
        <div className="text-green-800">Loading tickets...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white">

            {/* 👇 ENHANCED MAIN NAV TABS — Bigger, Highlighted */}
<div className="bg-gradient-to-r from-green-50 to-white border-b border-green-200 shadow-sm px-6 py-4">
  <div className="max-w-7xl mx-auto">
    <nav className="flex space-x-6">
      {mainNavTabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = tab.id === 'ticket'; // Only Reviews active by default

        return (
          <button
            key={tab.id}
            onClick={() => {
              if (tab.id === 'ticket') return;
              else if (tab.id === 'reviews') window.location.href = '/Admin/Reviews';
              else if (tab.id === 'contact') window.location.href = '/Admin/contactDash';
              else if (tab.id === 'faq') window.location.href = '/Admin/faqDash';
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
    

      <div className="bg-white border-b border-green-100 px-6 py-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center space-x-4 mb-4">
            <div className="w-12 h-12 bg-green-800 rounded-full flex items-center justify-center">
              <HelpCircle className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-green-800">Support Tickets Dashboard</h1>
              <p className="text-gray-600">Manage and respond to user support tickets</p>
            </div>
          </div>

          <div className="bg-green-50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <span className="text-green-800 font-medium">Total Tickets: {tickets.length}</span>
              <div className="flex space-x-4 text-sm text-green-700">
                <span>Open: {tickets.filter((t) => t.status === "Open").length}</span>
                <span>In Progress: {tickets.filter((t) => t.status === "In Progress").length}</span>
                <span>Closed: {tickets.filter((t) => t.status === "Closed").length}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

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
                      ? "border-green-800 text-green-800"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                  {tab.count !== null && (
                    <span
                      className={`px-2 py-1 rounded-full text-xs ${
                        activeTab === tab.id
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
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
        {activeTab === "manage" && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between mb-6">
                <div className="relative flex-1 max-w-sm">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <input
                    type="text"
                    placeholder="Search tickets..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                <div className="flex space-x-2">
                  <button
                    onClick={() => setActiveStatus("all")}
                    className={`px-3 py-1 text-sm rounded-md transition-colors ${
                      activeStatus === "all"
                        ? "bg-green-800 text-white"
                        : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                    }`}
                  >
                    All
                  </button>
                  <button
                    onClick={() => setActiveStatus("Open")}
                    className={`px-3 py-1 text-sm rounded-md transition-colors ${
                      activeStatus === "Open"
                        ? "bg-red-100 text-red-800 border border-red-200"
                        : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                    }`}
                  >
                    Open
                  </button>
                  <button
                    onClick={() => setActiveStatus("In Progress")}
                    className={`px-3 py-1 text-sm rounded-md transition-colors ${
                      activeStatus === "In Progress"
                        ? "bg-yellow-100 text-yellow-800 border border-yellow-200"
                        : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                    }`}
                  >
                    In Progress
                  </button>
                  <button
                    onClick={() => setActiveStatus("Closed")}
                    className={`px-3 py-1 text-sm rounded-md transition-colors ${
                      activeStatus === "Closed"
                        ? "bg-green-100 text-green-800 border border-green-200"
                        : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                    }`}
                  >
                    Closed
                  </button>
                </div>
              </div>

              <div className="text-sm text-gray-600 mb-4">
                Showing {filteredTickets.length} of {tickets.length} tickets
              </div>

              <div className="border rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-green-50">
                    <tr>
                      <th className="text-left p-3 text-sm font-medium text-green-800 w-[25%]">Title</th>
                      <th className="text-left p-3 text-sm font-medium text-green-800 w-[20%]">User</th>
                      <th className="text-left p-3 text-sm font-medium text-green-800 w-[15%]">Status</th>
                      <th className="text-left p-3 text-sm font-medium text-green-800 w-[20%]">Created</th>
                      <th className="text-right p-3 text-sm font-medium text-green-800 w-[20%]">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTickets.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="text-center py-8 text-gray-500">
                          No tickets found.
                        </td>
                      </tr>
                    ) : (
                      filteredTickets.map((ticket) => (
                        <tr key={ticket._id} className="border-t hover:bg-green-50">
                          <td className="p-3 font-medium">
                            <div className="line-clamp-2" title={ticket.title}>
                              {ticket.title}
                            </div>
                          </td>
                          <td className="p-3">
                            <div className="flex items-center space-x-1">
                              <User className="w-4 h-4 text-gray-500" />
                              <span className="text-sm">{ticket.userId?.name || "N/A"}</span>
                            </div>
                            <span className="text-xs text-gray-500 block">{ticket.userId?.email || "N/A"}</span>
                            {getUserRoleBadge(ticket.userId?.role)}
                          </td>
                          <td className="p-3">
                            <span
                              className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(ticket.status)}`}
                            >
                              {ticket.status}
                            </span>
                          </td>
                          <td className="p-3 text-sm text-gray-500">
                            {formatDate(ticket.createdAt)}
                            {ticket.updatedAt && (
                              <div className="text-xs mt-1">Updated: {formatDate(ticket.updatedAt)}</div>
                            )}
                          </td>
                          <td className="p-3 text-right">
                            <div className="flex justify-end gap-2">
                              <button
                                onClick={() =>
                                  setReplyModal({
                                    isOpen: true,
                                    ticket,
                                    replyText: "",
                                    status: ticket.status,
                                    newAttachments: [],
                                  })
                                }
                                className="h-8 w-8 p-0 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-md flex items-center justify-center"
                                title="Reply/Update"
                              >
                                <Send className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteTicket(ticket)}
                                className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-md flex items-center justify-center"
                                title="Delete"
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

        {activeTab === "reports" && (
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-8 h-8 bg-green-800 rounded-full flex items-center justify-center">
                <FileText className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-green-800">Reports & Analytics</h2>
                <p className="text-gray-600">Generate and download comprehensive ticket reports</p>
              </div>
            </div>

            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="bg-green-50 rounded-lg p-4 border">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium text-green-800">Total Tickets</h3>
                    <Mail className="h-4 w-4 text-green-600" />
                  </div>
                  <div className="text-2xl font-bold text-green-900 mt-1">{tickets.length}</div>
                </div>

                <div className="bg-green-50 rounded-lg p-4 border">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium text-green-800">Open</h3>
                    <AlertTriangle className="h-4 w-4 text-red-600" />
                  </div>
                  <div className="text-2xl font-bold text-red-600 mt-1">
                    {tickets.filter((t) => t.status === "Open").length}
                  </div>
                </div>

                <div className="bg-green-50 rounded-lg p-4 border">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium text-green-800">In Progress</h3>
                    <Clock className="h-4 w-4 text-yellow-600" />
                  </div>
                  <div className="text-2xl font-bold text-yellow-600 mt-1">
                    {tickets.filter((t) => t.status === "In Progress").length}
                  </div>
                </div>

                <div className="bg-green-50 rounded-lg p-4 border">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium text-green-800">Closed</h3>
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  </div>
                  <div className="text-2xl font-bold text-green-600 mt-1">
                    {tickets.filter((t) => t.status === "Closed").length}
                  </div>
                </div>
              </div>

              <div className="p-6 bg-gradient-to-r from-green-50 to-green-100 rounded-xl border border-green-200">
                <h3 className="text-lg font-semibold text-green-800 mb-4">Generate Ticket Report</h3>
                <p className="text-gray-600 mb-6">
                  Download a printable PDF report of all tickets or filtered results.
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

      {/* Reply/Update Modal */}
      {replyModal.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-green-800">Update Ticket</h2>
                <button
                  onClick={() =>
                    setReplyModal({
                      isOpen: false,
                      ticket: null,
                      replyText: "",
                      status: "In Progress",
                      newAttachments: [],
                    })
                  }
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>

              {/* Ticket & User Info */}
              <div className="mb-4 p-4 bg-gray-50 rounded-lg border">
                <div className="font-medium text-gray-800 mb-1">Subject: {replyModal.ticket?.title}</div>
                <div className="flex items-center space-x-3 text-sm text-gray-600">
                  <span>From: {replyModal.ticket?.userId?.name || "N/A"}</span>
                  <span>({replyModal.ticket?.userId?.email || "N/A"})</span>
                  {getUserRoleBadge(replyModal.ticket?.userId?.role)}
                </div>
              </div>

              {/* Chat Thread */}
              <div className="mb-6 max-h-96 overflow-y-auto bg-gray-50 p-4 rounded-lg border">
                <h4 className="text-sm font-semibold text-gray-800 mb-3">Conversation</h4>
                <div className="space-y-4">
                  {replyModal.ticket?.messages?.map((msg, index) => (
                    <div
                      key={index}
                      className={`p-3 rounded-lg ${
                        msg.sender === "admin"
                          ? "bg-green-50 border border-green-200 ml-8"
                          : "bg-white border border-gray-200"
                      }`}
                    >
                      <div className="flex justify-between items-start mb-1">
                        <span className="text-sm font-medium">
                          {msg.sender === "admin" ? "Support Team" : msg.senderName || "User"}
                        </span>
                        <span className="text-xs text-gray-500">{formatDate(msg.timestamp)}</span>
                      </div>
                      <p className="text-sm text-gray-800 whitespace-pre-wrap">{msg.content}</p>

                      {/* Show attachments if any */}
                      {msg.attachments && msg.attachments.length > 0 && (
                        <div className="mt-2">
                          <h5 className="text-xs font-medium text-gray-600 mb-1">Attachments:</h5>
                          <div className="flex flex-wrap gap-1">
                            {msg.attachments.map((src, i) => (
                              <img
                                key={i}
                                src={src}
                                alt={`Attachment ${i + 1}`}
                                className="w-12 h-12 object-cover rounded border cursor-pointer hover:scale-110 transition-transform"
                                onClick={() => window.open(src, "_blank")}
                              />
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Status Update */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                <select
                  value={replyModal.status}
                  onChange={(e) =>
                    setReplyModal((prev) => ({
                      ...prev,
                      status: e.target.value,
                    }))
                  }
                  className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value="Open">Open</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>

              {/* Admin Reply Form */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Your Reply (Optional)
                </label>
                <textarea
                  value={replyModal.replyText}
                  onChange={(e) =>
                    setReplyModal((prev) => ({
                      ...prev,
                      replyText: e.target.value,
                    }))
                  }
                  rows="3"
                  className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="Type your reply to the user..."
                />

                {/* Screenshot Upload */}
                <div className="mt-3">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Attach Screenshot (Optional)
                  </label>
                  <div className="flex items-center space-x-3">
                    <label className="bg-green-800 hover:bg-green-900 text-white px-4 py-2 rounded-lg font-medium cursor-pointer flex items-center space-x-2">
                      <ImageIcon className="w-4 h-4" />
                      <span>Choose Image</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files[0];
                          if (!file) return;
                          if (!file.type.startsWith("image/")) {
                            alert("Please select an image file");
                            return;
                          }
                          const reader = new FileReader();
                          reader.onloadend = () => setReplyPreview(reader.result);
                          reader.readAsDataURL(file);
                        }}
                        className="hidden"
                      />
                    </label>
                    {replyPreview && (
                      <button
                        type="button"
                        onClick={() => {
                          setReplyModal((prev) => ({
                            ...prev,
                            newAttachments: [...prev.newAttachments, replyPreview],
                          }));
                          setReplyPreview(null);
                        }}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium flex items-center space-x-2"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add</span>
                      </button>
                    )}
                  </div>

                  {/* Preview */}
                  {replyPreview && (
                    <div className="mt-3 p-3 border border-gray-300 rounded-lg bg-gray-50">
                      <div className="flex justify-between items-start">
                        <img src={replyPreview} alt="Preview" className="max-h-32 rounded" />
                        <button
                          type="button"
                          onClick={() => setReplyPreview(null)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                      <p className="text-xs text-gray-500 mt-2">Click "Add" to include this screenshot</p>
                    </div>
                  )}

                  {/* Added Attachments */}
                  {replyModal.newAttachments.length > 0 && (
                    <div className="mt-4">
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Added Screenshots:</h4>
                      <div className="grid grid-cols-3 gap-2">
                        {replyModal.newAttachments.map((src, index) => (
                          <div key={index} className="relative group">
                            <img
                              src={src}
                              alt={`Attachment ${index + 1}`}
                              className="w-full h-16 object-cover rounded border"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                setReplyModal((prev) => ({
                                  ...prev,
                                  newAttachments: prev.newAttachments.filter((_, i) => i !== index),
                                }));
                              }}
                              className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() =>
                    setReplyModal({
                      isOpen: false,
                      ticket: null,
                      replyText: "",
                      status: "In Progress",
                      newAttachments: [],
                    })
                  }
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-md"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpdateTicket}
                  className="px-4 py-2 text-sm font-medium text-white bg-green-800 hover:bg-green-900 rounded-md"
                >
                  {replyModal.replyText ? "Send Reply & Update" : "Update Status Only"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      
    </div>
  );
}