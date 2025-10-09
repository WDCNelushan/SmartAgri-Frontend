import React, { useState, useEffect } from "react";
import {Mail, Trash2, Search, Plus, Download, FileText, HelpCircle, List, CheckCircle, Clock, Send, User, Star, Ticket,} from "lucide-react";
import jsPDF from "jspdf";
import { toast } from "react-hot-toast";

export default function ContactUsDashboard() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("manage");
  const [replyModal, setReplyModal] = useState({
    isOpen: false,
    message: null,
    replyText: "",
  });
  const [activeGroup, setActiveGroup] = useState("all"); 

  const tabs = [
    {
      id: "manage",
      label: "Manage Messages",
      icon: List,
      count: messages.length,
    },
    { id: "reports", label: "Reports", icon: FileText, count: null },
  ];

  // Navigation tabs
  const mainNavTabs = [
    { id: "reviews", label: "Reviews", icon: Star },
    { id: "contact", label: "Contact Us", icon: Send },
    { id: "faq", label: "FAQs", icon: FileText },
    { id: "ticket", label: "Tickets", icon: Ticket },
  ];

  // Fetch messages
  const fetchMessages = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/contactUs", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setMessages(data.list || []);
      setLoading(false);
    } catch (err) {
      console.error("Failed to fetch messages:", err);
      setLoading(false);
    }
  };

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    fetchMessages();
  }, []);

  // Filter messages
  const getFilteredMessages = () => {
    let filtered = messages;

    // Filter by group
    if (activeGroup === "replied") {
      filtered = filtered.filter((m) => m.replied);
    } else if (activeGroup === "not-replied") {
      filtered = filtered.filter((m) => !m.replied);
    }

    // Filter by search
    if (searchTerm) {
      filtered = filtered.filter(
        (m) =>
          m.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
          m.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
          m.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    return filtered;
  };

  // Handle Reply
  const handleReply = async () => {
    const { message, replyText } = replyModal;
    if (!replyText.trim()) {
      toast.error("Please enter a reply message.");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(
        `http://localhost:5000/api/contactUs/${message._id}/reply`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ replyMessage: replyText }),
        }
      );

      if (res.ok) {
        toast.success("Reply sent successfully!");
        setReplyModal({ isOpen: false, message: null, replyText: "" });
        fetchMessages(); 
      } else {
        const error = await res.json();
        toast.error("Error: " + error.message);
      }
    } catch (err) {
      toast.error("Network error. Please try again.");
    }
  };

  // Delete Message
  const handleDelete = async (message) => {
    if (!window.confirm("Are you sure you want to delete this message?"))
      return;

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(
        `http://localhost:5000/api/contactUs/${message._id}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.ok) {
        toast.success("Message deleted successfully!");
        fetchMessages();
      } else {
        const error = await res.json();
        toast.error("Error: " + error.message);
      }
    } catch (err) {
      toast.error("Network error. Please try again.");
    }
  };

  // Generate PDF Report 
  const generatePDFReport = () => {
    const rawMessages = getFilteredMessages();
    const doc = new jsPDF();

    // Deduplication Logic for Messages
    const deduplicateMessages = (messages) => {
      const seen = new Map();
      const deduped = [];
      const toleranceMs = 5 * 60 * 1000; // 5 minutes

      messages.forEach((msg) => {
        const key = `${msg.email.trim().toLowerCase()}|${msg.subject
          .trim()
          .toLowerCase()}|${msg.message.trim().toLowerCase()}`;
        const createdAt = new Date(msg.createdAt).getTime();

        let found = false;
        for (let [existingKey, existingMsg] of seen) {
          if (existingKey === key) {
            const existingTime = new Date(existingMsg.createdAt).getTime();
            if (Math.abs(createdAt - existingTime) <= toleranceMs) {
              if (createdAt < existingTime) {
                seen.set(key, msg);
                msg.mergedFromCount = (existingMsg.mergedFromCount || 1) + 1;
              } else {
                existingMsg.mergedFromCount =
                  (existingMsg.mergedFromCount || 1) + 1;
              }
              found = true;
              break;
            }
          }
        }

        if (!found) {
          msg.mergedFromCount = 1;
          seen.set(key, msg);
        }
      });

      seen.forEach((msg) => deduped.push(msg));

      return {
        dedupedMessages: deduped,
        removedCount: messages.length - deduped.length,
        totalMerged: messages.length,
      };
    };

    // Apply deduplication
    const { dedupedMessages, removedCount, totalMerged } = deduplicateMessages([
      ...rawMessages,
    ]);
    const filtered = dedupedMessages;

    // Generate Insights for Messages
    const generateInsights = () => {
      if (filtered.length === 0) return [];

      const emailDomains = {};
      const repliedCount = filtered.filter((m) => m.replied).length;

      filtered.forEach((msg) => {
        const domain = msg.email.split("@")[1] || "unknown";
        emailDomains[domain] = (emailDomains[domain] || 0) + 1;
      });

      const mostCommonDomain = Object.keys(emailDomains).reduce((a, b) =>
        emailDomains[a] > emailDomains[b] ? a : b
      );
      const topDomains = Object.entries(emailDomains)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([domain, count]) => `${domain} (${count} messages)`);

      let insights = [
        `Total messages: ${filtered.length}`,
        `Reply rate: ${((repliedCount / filtered.length) * 100).toFixed(
          1
        )}% (${repliedCount} replied)`,
        `Most common email domain: ${mostCommonDomain}`,
        `${filtered.length} unique messages after removing ${removedCount} near-duplicates.`,
      ];

      if (repliedCount / filtered.length < 0.5) {
        insights.push(
          "Low reply rate detected. Consider improving response time."
        );
      } else if (repliedCount / filtered.length > 0.8) {
        insights.push(
          "Excellent reply rate! Keep up the great customer service."
        );
      }

      return insights;
    };

    // Header for every page
    const addHeader = () => {
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(40, 100, 40);
      doc.text("SmartAgri Contact Messages Report", 14, 15);
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(100, 100, 100);
      doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 22);
      doc.text(`Page ${doc.getCurrentPageInfo().pageNumber}`, 190, 15, {
        align: "right",
      });
      doc.setDrawColor(70, 130, 70);
      doc.line(14, 25, 196, 25);
    };

    // Footer for every page
    const addFooter = () => {
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text("Confidential — SmartAgri Internal Use Only", 14, 285);
      doc.text("© 2025 SmartAgri Platform", 190, 285, { align: "right" });
    };

    // Add first page
    addHeader();
    addFooter();

    // HEADER SECTION
    const groupDisplay =
      activeGroup === "all"
        ? "All Messages"
        : activeGroup === "replied"
        ? "Replied Messages"
        : "Not Replied Messages";

    doc.setFontSize(22);
    doc.setTextColor(30, 80, 30);
    doc.text("Contact Messages Analysis Report", 105, 40, { align: "center" });

    doc.setFontSize(12);
    doc.setTextColor(70, 70, 70);
    doc.text(`Message Group: ${groupDisplay}`, 105, 50, { align: "center" });
    if (searchTerm) {
      doc.text(`Search Term: "${searchTerm}"`, 105, 57, { align: "center" });
    }

    let y = 75;

    // EXECUTIVE SUMMARY
    doc.setFontSize(16);
    doc.setTextColor(30, 80, 30);
    doc.setFont("helvetica", "bold");
    doc.text("Executive Summary", 14, y);
    y += 15;

    const insights = generateInsights();
    insights.forEach((insight) => {
      if (y > 260) {
        doc.addPage();
        addHeader();
        addFooter();
        y = 40;
      }
      doc.setFontSize(11);
      doc.setTextColor(50, 50, 50);
      const lines = doc.splitTextToSize(insight, 180);
      lines.forEach((line) => {
        doc.text(`• ${line}`, 18, y);
        y += 8;
      });
      y += 5;
    });

    // KEY METRICS
    if (y > 260) {
      doc.addPage();
      addHeader();
      addFooter();
      y = 40;
    }
    doc.setFontSize(16);
    doc.setTextColor(30, 80, 30);
    doc.setFont("helvetica", "bold");
    doc.text("Key Metrics", 14, y);
    y += 15;

    const totalMessages = filtered.length;
    const repliedCount = filtered.filter((m) => m.replied).length;
    const replyRate =
      totalMessages > 0
        ? ((repliedCount / totalMessages) * 100).toFixed(1)
        : "0.0";

    doc.setFontSize(12);
    doc.setTextColor(60, 60, 60);
    doc.text(`Total Unique Messages: ${totalMessages}`, 18, y);
    y += 8;
    doc.text(`Replied Messages: ${repliedCount} (${replyRate}%)`, 18, y);
    y += 8;
    doc.text(`Not Replied: ${totalMessages - repliedCount}`, 18, y);
    y += 8;
    doc.text(`Deduplicated From: ${totalMerged} records`, 18, y);
    y += 8;
    doc.text(`Duplicates Removed: ${removedCount}`, 18, y);
    y += 8;

    if (totalMessages > 0) {
      const minDate = new Date(
        Math.min(...filtered.map((m) => new Date(m.createdAt)))
      );
      const maxDate = new Date(
        Math.max(...filtered.map((m) => new Date(m.createdAt)))
      );
      doc.text(
        `Date Range: ${minDate.toLocaleDateString()} to ${maxDate.toLocaleDateString()}`,
        18,
        y
      );
      y += 8;
    }

    // TOP ITEMS / TRENDS
    if (y > 260) {
      doc.addPage();
      addHeader();
      addFooter();
      y = 40;
    }
    doc.setFontSize(16);
    doc.setTextColor(30, 80, 30);
    doc.setFont("helvetica", "bold");
    y += 15;
    doc.text("Top Email Domains", 14, y);
    y += 15;

    const emailDomains = {};
    filtered.forEach((msg) => {
      const domain = msg.email.split("@")[1] || "unknown";
      emailDomains[domain] = (emailDomains[domain] || 0) + 1;
    });

    const topDomains = Object.entries(emailDomains)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    topDomains.forEach(([domain, count], index) => {
      if (y > 260) {
        doc.addPage();
        addHeader();
        addFooter();
        y = 40;
      }
      doc.setFontSize(11);
      doc.setTextColor(50, 50, 50);
      doc.text(`${index + 1}. ${domain}: ${count} messages`, 18, y);
      y += 8;
    });

    // DATA TABLE
    if (y > 260) {
      doc.addPage();
      addHeader();
      addFooter();
      y = 40;
    }
    doc.setFontSize(16);
    doc.setTextColor(30, 80, 30);
    doc.setFont("helvetica", "bold");
    y += 15;
    doc.text("Detailed Messages", 14, y);
    y += 15;

    if (filtered.length === 0) {
      doc.setFontSize(12);
      doc.setTextColor(150, 150, 150);
      doc.text("No messages match the selected criteria.", 105, y + 20, {
        align: "center",
      });
    } else {
      filtered.forEach((msg, index) => {
        if (y > 260) {
          doc.addPage();
          addHeader();
          addFooter();
          y = 40;
        }

        doc.setFillColor(250, 250, 250);
        doc.roundedRect(14, y - 5, 182, 75, 2, 2, "F");
        doc.setDrawColor(220, 220, 220);
        doc.roundedRect(14, y - 5, 182, 75, 2, 2);

        doc.setFontSize(11);
        doc.setTextColor(50, 50, 50);
        doc.setFont("helvetica", "bold");
        doc.text(`#${index + 1}`, 18, y + 3);
        doc.setFont("helvetica", "normal");
        doc.text(`${msg.subject}`, 35, y + 3);

        doc.setFontSize(9);
        doc.setTextColor(100, 100, 100);
        doc.text(`From: ${msg.email}`, 35, y + 9);

        if (msg.userId?.role) {
          doc.text(`Role: ${msg.userId.role}`, 35, y + 15);
        }

        if (msg.mergedFromCount > 1) {
          doc.setFontSize(8);
          doc.setTextColor(150, 150, 150);
          doc.text(
            `Merged from ${msg.mergedFromCount} similar messages`,
            18,
            y + 21
          );
        }

        doc.setFontSize(9);
        doc.setTextColor(80, 80, 80);
        doc.text(
          `Posted: ${new Date(msg.createdAt).toLocaleDateString()}`,
          150,
          y + 3,
          { align: "right" }
        );

        if (msg.repliedAt) {
          doc.text(
            `Replied: ${new Date(msg.repliedAt).toLocaleDateString()}`,
            150,
            y + 9,
            { align: "right" }
          );
        }

        // Message content
        doc.setFontSize(10);
        doc.setTextColor(60, 60, 60);
        const maxWidth = 164;
        const messageLines = doc.splitTextToSize(`"${msg.message}"`, maxWidth);
        let messageY = y + (msg.mergedFromCount > 1 ? 27 : 22);
        const maxMessageHeight = 30;
        let lineCount = 0;

        for (let line of messageLines) {
          if (lineCount >= maxMessageHeight / 5) break;
          doc.text(line, 18, messageY);
          messageY += 5;
          lineCount++;
        }

        if (messageLines.length > maxMessageHeight / 5) {
          doc.setFontSize(8);
          doc.setTextColor(150, 150, 150);
          doc.text("... (message truncated)", 18, messageY);
          messageY += 5;
        }

        // Reply content (if exists)
        if (msg.replied && msg.replyMessage) {
          doc.setFontSize(9);
          doc.setTextColor(0, 128, 0);
          doc.text("✓ Reply:", 18, messageY);
          messageY += 7;

          const replyLines = doc.splitTextToSize(msg.replyMessage, maxWidth);
          let replyY = messageY;
          const maxReplyHeight = 25;
          let replyLineCount = 0;

          for (let line of replyLines) {
            if (replyLineCount >= maxReplyHeight / 5) break;
            doc.text(line, 18, replyY);
            replyY += 5;
            replyLineCount++;
          }

          if (replyLines.length > maxReplyHeight / 5) {
            doc.setFontSize(8);
            doc.setTextColor(150, 150, 150);
            doc.text("... (reply truncated)", 18, replyY);
            replyY += 5;
          }

          messageY = replyY;
        }

        y = messageY + 10;
      });
    }

    // Finalize
    const fileName = `SmartAgri-ContactMessages-${activeGroup}${
      searchTerm ? "-filtered" : ""
    }-${new Date().toISOString().split("T")[0]}.pdf`;
    doc.save(fileName);
    toast.success(
      `Report generated successfully!`
    );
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

  const filteredMessages = getFilteredMessages();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-green-50 to-white flex items-center justify-center">
        <div className="text-green-800">Loading messages...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white">
      {/* <Header /> */}

      {/* Navigation tabs */}
      <div className="bg-gradient-to-r from-green-50 to-white border-b border-green-200 shadow-sm px-6 py-4">
        <div className="max-w-7xl mx-auto">
          <nav className="flex space-x-6">
            {mainNavTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = tab.id === "contact"; 

              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    if (tab.id === "contact") return;
                    else if (tab.id === "reviews")
                      window.location.href = "/Admin/Reviews";
                    else if (tab.id === "faq")
                      window.location.href = "/Admin/faqDash";
                    else if (tab.id === "ticket")
                      window.location.href = "/Admin/ticketDash";
                  }}
                  className={`
              group flex items-center space-x-3 py-3 px-6 rounded-t-lg font-semibold transition-all duration-300 ease-in-out
              ${
                isActive
                  ? "bg-white text-green-800 border-t-4 border-x-4 border-green-800 shadow-md -mb-px"
                  : "bg-green-50 text-gray-700 border-t-2 border-transparent hover:bg-white hover:text-green-800 hover:border-green-400 hover:shadow"
              }
            `}
                >
                  <Icon
                    className={`w-5 h-5 ${
                      isActive
                        ? "text-green-800"
                        : "text-gray-500 group-hover:text-green-700"
                    }`}
                  />
                  <span className="text-lg">{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Hero Banner */}
      <div className="bg-white border-b border-green-100 px-6 py-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center space-x-4 mb-4">
            <div className="w-12 h-12 bg-green-800 rounded-full flex items-center justify-center">
              <Mail className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-green-800">
                Contact Messages Dashboard
              </h1>
              <p className="text-gray-600">
                Manage and respond to user inquiries
              </p>
            </div>
          </div>

          <div className="bg-green-50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <span className="text-green-800 font-medium">
                Total Messages: {messages.length}
              </span>
              <div className="flex space-x-4 text-sm text-green-700">
                <span>Replied: {messages.filter((m) => m.replied).length}</span>
                <span>
                  Pending: {messages.filter((m) => !m.replied).length}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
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
        {/* Tab: Manage Messages */}
        {activeTab === "manage" && (
          <div className="space-y-6">
            {/* Controls */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between mb-6">
                <div className="relative flex-1 max-w-sm">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <input
                    type="text"
                    placeholder="Search messages..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                {/* Group Filter */}
                <div className="flex space-x-2">
                  <button
                    onClick={() => setActiveGroup("all")}
                    className={`px-3 py-1 text-sm rounded-md transition-colors ${
                      activeGroup === "all"
                        ? "bg-green-800 text-white"
                        : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                    }`}
                  >
                    All
                  </button>
                  <button
                    onClick={() => setActiveGroup("not-replied")}
                    className={`px-3 py-1 text-sm rounded-md transition-colors ${
                      activeGroup === "not-replied"
                        ? "bg-red-100 text-red-800 border border-red-200"
                        : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                    }`}
                  >
                    Not Replied
                  </button>
                  <button
                    onClick={() => setActiveGroup("replied")}
                    className={`px-3 py-1 text-sm rounded-md transition-colors ${
                      activeGroup === "replied"
                        ? "bg-green-100 text-green-800 border border-green-200"
                        : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                    }`}
                  >
                    Replied
                  </button>
                </div>
              </div>

              <div className="text-sm text-gray-600 mb-4">
                Showing {filteredMessages.length} of {messages.length} messages
              </div>

              {/* Table */}
              <div className="border rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-green-50">
                    <tr>
                      <th className="text-left p-3 text-sm font-medium text-green-800 w-[25%]">
                        Subject
                      </th>
                      <th className="text-left p-3 text-sm font-medium text-green-800 w-[20%]">
                        From (Email)
                      </th>
                      <th className="text-left p-3 text-sm font-medium text-green-800 w-[30%]">
                        Message
                      </th>
                      <th className="text-left p-3 text-sm font-medium text-green-800 w-[15%]">
                        Date
                      </th>
                      <th className="text-right p-3 text-sm font-medium text-green-800 w-[10%]">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredMessages.length === 0 ? (
                      <tr>
                        <td
                          colSpan="5"
                          className="text-center py-8 text-gray-500"
                        >
                          No messages found.
                        </td>
                      </tr>
                    ) : (
                      filteredMessages.map((msg) => (
                        <tr
                          key={msg._id}
                          className="border-t hover:bg-green-50"
                        >
                          <td className="p-3 font-medium">
                            <div className="flex items-center space-x-2">
                              {msg.replied ? (
                                <CheckCircle className="w-4 h-4 text-green-600" />
                              ) : (
                                <Clock className="w-4 h-4 text-red-600" />
                              )}
                              <span
                                className="line-clamp-2"
                                title={msg.subject}
                              >
                                {msg.subject}
                              </span>
                            </div>
                          </td>
                          <td className="p-3">
                            <div className="flex items-center space-x-1">
                              <User className="w-4 h-4 text-gray-500" />
                              <span className="text-sm">{msg.email}</span>
                            </div>
                            {msg.userId?.role && (
                              <span className="text-xs text-gray-500 mt-1 block">
                                Role: {msg.userId.role}
                              </span>
                            )}
                          </td>
                          <td className="p-3">
                            <div
                              className="line-clamp-2 text-sm text-gray-600"
                              title={msg.message}
                            >
                              {msg.message}
                            </div>
                            {msg.replied && (
                              <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded text-xs text-green-800">
                                <strong>Reply:</strong> {msg.replyMessage}
                              </div>
                            )}
                          </td>
                          <td className="p-3 text-sm text-gray-500">
                            {formatDate(msg.createdAt)}
                            {msg.replied && (
                              <div className="text-xs text-green-600 mt-1">
                                Replied: {formatDate(msg.repliedAt)}
                              </div>
                            )}
                          </td>
                          <td className="p-3 text-right">
                            <div className="flex justify-end gap-2">
                              {!msg.replied && (
                                <button
                                  onClick={() =>
                                    setReplyModal({
                                      isOpen: true,
                                      message: msg,
                                      replyText: "",
                                    })
                                  }
                                  className="h-8 w-8 p-0 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-md flex items-center justify-center"
                                  title="Reply"
                                >
                                  <Send className="w-4 h-4" />
                                </button>
                              )}
                              <button
                                onClick={() => handleDelete(msg)}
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

        {/* Tab: Reports */}
        {activeTab === "reports" && (
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-8 h-8 bg-green-800 rounded-full flex items-center justify-center">
                <FileText className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-green-800">
                  Reports & Analytics
                </h2>
                <p className="text-gray-600">
                  Generate and download comprehensive contact reports
                </p>
              </div>
            </div>

            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-green-50 rounded-lg p-4 border">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium text-green-800">
                      Total Messages
                    </h3>
                    <Mail className="h-4 w-4 text-green-600" />
                  </div>
                  <div className="text-2xl font-bold text-green-900 mt-1">
                    {messages.length}
                  </div>
                </div>

                <div className="bg-green-50 rounded-lg p-4 border">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium text-green-800">
                      Replied
                    </h3>
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  </div>
                  <div className="text-2xl font-bold text-green-900 mt-1">
                    {messages.filter((m) => m.replied).length}
                  </div>
                </div>

                <div className="bg-green-50 rounded-lg p-4 border">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium text-green-800">
                      Pending
                    </h3>
                    <Clock className="h-4 w-4 text-red-600" />
                  </div>
                  <div className="text-2xl font-bold text-red-600 mt-1">
                    {messages.filter((m) => !m.replied).length}
                  </div>
                </div>
              </div>

              <div className="p-6 bg-gradient-to-r from-green-50 to-green-100 rounded-xl border border-green-200">
                <h3 className="text-lg font-semibold text-green-800 mb-4">
                  Generate Contact Report
                </h3>
                <p className="text-gray-600 mb-6">
                  Download a printable PDF report of all messages or filtered
                  results.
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

      {/* Reply Modal */}
      {replyModal.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-green-800">
                  Reply to Message
                </h2>
                <button
                  onClick={() =>
                    setReplyModal({
                      isOpen: false,
                      message: null,
                      replyText: "",
                    })
                  }
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>

              <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                <div className="font-medium text-gray-800 mb-1">
                  From: {replyModal.message?.email}
                </div>
                <div className="text-sm text-gray-600 mb-2">
                  Subject: {replyModal.message?.subject}
                </div>
                <div className="text-gray-700 text-sm">
                  Message: {replyModal.message?.message}
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Your Reply
                  </label>
                  <textarea
                    value={replyModal.replyText}
                    onChange={(e) =>
                      setReplyModal((prev) => ({
                        ...prev,
                        replyText: e.target.value,
                      }))
                    }
                    rows="4"
                    className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Type your reply here..."
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() =>
                      setReplyModal({
                        isOpen: false,
                        message: null,
                        replyText: "",
                      })
                    }
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-md"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleReply}
                    className="px-4 py-2 text-sm font-medium text-white bg-green-800 hover:bg-green-900 rounded-md"
                  >
                    Send Reply
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
