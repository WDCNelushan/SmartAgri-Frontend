import React, { useState, useEffect } from 'react';
import { Edit, Trash2, Search, Plus, Download, FileText, HelpCircle, List, Star, Send, Ticket } from 'lucide-react';
import jsPDF from 'jspdf';
import { toast } from 'react-hot-toast';

export default function FAQDashboard() {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState(null);
  const [deletingFaq, setDeletingFaq] = useState(null);
  const [formData, setFormData] = useState({ question: '', answer: '' });
  const [formErrors, setFormErrors] = useState({});
  const [activeTab, setActiveTab] = useState('manage');
  const [userRole, setUserRole] = useState(null);

  // Load user role
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user && (user.role === 'admin' )) {
      setUserRole(user.role);
    } else {
      toast.error('Access denied. Admins only.');
      window.location.href = '/login';
    }
  }, []);

  const tabs = [
    { id: 'manage', label: 'Manage FAQs', icon: List, count: faqs.length },
    { id: 'reports', label: 'Reports', icon: FileText, count: null }
  ];

  const mainNavTabs = [
    { id: 'reviews', label: 'Reviews', icon: Star },
    { id: 'contact', label: 'Contact Us', icon: Send },
    { id: 'faq', label: 'FAQs', icon: FileText },
    { id: 'ticket', label: 'Tickets', icon: Ticket }
  ];

  // Fetch FAQs
  const fetchFAQs = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch("http://localhost:5000/api/faqs", {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setFaqs(data.data || data); 
      } else {
        throw new Error(data.message || 'Failed to fetch FAQs');
      }
      setLoading(false);
    } catch (err) {
      console.error("Failed to fetch FAQs:", err);
      toast.error(err.message);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userRole) fetchFAQs();
  }, [userRole]);

  const getFilteredFaqs = () => {
    if (!searchTerm) return faqs;
    return faqs.filter(faq =>
      faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  // Validation
  const validateForm = () => {
    const errors = {};
    if (!formData.question || formData.question.trim().length <= 10) {
      errors.question = 'Question must be more than 10 characters long.';
    }
    if (!formData.answer || formData.answer.trim().length <= 10) {
      errors.answer = 'Answer must be more than 10 characters long.';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Create FAQ
  const handleCreateFaq = async () => {
    if (!validateForm()) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch("http://localhost:5000/api/faqs", {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          question: formData.question.trim(),
          answer: formData.answer.trim()
        })
      });
      const data = await res.json();
      if (res.ok) {
        toast.success('FAQ created successfully!');
        setIsFormOpen(false);
        fetchFAQs();
      } else {
        throw new Error(data.message || 'Failed to create FAQ');
      }
    } catch (err) {
      toast.error(`${err.message}`);
    }
  };

  // Update FAQ
  const handleUpdateFaq = async () => {
    if (!validateForm()) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/api/faqs/${editingFaq._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          question: formData.question.trim(),
          answer: formData.answer.trim()
        })
      });
      const data = await res.json();
      if (res.ok) {
        toast.success('FAQ updated successfully!');
        setIsFormOpen(false);
        fetchFAQs();
      } else {
        throw new Error(data.message || 'Failed to update FAQ');
      }
    } catch (err) {
      toast.error(`${err.message}`);
    }
  };

  // Delete FAQ
  const handleDeleteFaq = async (faq) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/api/faqs/${faq._id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        toast.success('FAQ deleted successfully!');
        setDeletingFaq(null);
        fetchFAQs();
      } else {
        throw new Error(data.message || 'Failed to delete FAQ');
      }
    } catch (err) {
      toast.error(`${err.message}`);
    }
  };

  // PDF Report (unchanged — your existing logic is great!)
  const generatePDFReport = () => {
    // ... (your existing PDF logic — no changes needed)
    const rawFaqs = getFilteredFaqs();
    const doc = new jsPDF();

    //  Deduplication Logic for FAQs
    const deduplicateFaqs = (faqs) => {
      const seen = new Map();
      const deduped = [];
      const toleranceMs = 5 * 60 * 1000; // 5 minutes

      faqs.forEach(faq => {
        const key = `${faq.question.trim().toLowerCase()}|${faq.answer.trim().toLowerCase()}`;
        const createdAt = new Date(faq.createdAt).getTime();

        let found = false;
        for (let [existingKey, existingFaq] of seen) {
          if (existingKey === key) {
            const existingTime = new Date(existingFaq.createdAt).getTime();
            if (Math.abs(createdAt - existingTime) <= toleranceMs) {
              if (createdAt < existingTime) {
                seen.set(key, faq);
                faq.mergedFromCount = (existingFaq.mergedFromCount || 1) + 1;
              } else {
                existingFaq.mergedFromCount = (existingFaq.mergedFromCount || 1) + 1;
              }
              found = true;
              break;
            }
          }
        }

        if (!found) {
          faq.mergedFromCount = 1;
          seen.set(key, faq);
        }
      });

      seen.forEach(faq => deduped.push(faq));

      return {
        dedupedFaqs: deduped,
        removedCount: faqs.length - deduped.length,
        totalMerged: faqs.length
      };
    };

    // Apply deduplication
    const { dedupedFaqs, removedCount, totalMerged } = deduplicateFaqs([...rawFaqs]);
    const filtered = dedupedFaqs;

    // Generate Insights for FAQs
    const generateInsights = () => {
      if (filtered.length === 0) return [];

      const longestFaq = filtered.reduce((prev, current) => 
        current.answer.length > prev.answer.length ? current : prev
      );
      const shortestFaq = filtered.reduce((prev, current) => 
        current.answer.length < prev.answer.length ? current : prev
      );
      const avgAnswerLength = Math.round(filtered.reduce((sum, faq) => sum + faq.answer.length, 0) / filtered.length);

      let insights = [
        `Total FAQs: ${filtered.length}`,
        `Average answer length: ${avgAnswerLength} characters`,
        `Longest answer: "${longestFaq.question}" (${longestFaq.answer.length} chars)`,
        `Shortest answer: "${shortestFaq.question}" (${shortestFaq.answer.length} chars)`,
        `${filtered.length} unique FAQs after removing ${removedCount} near-duplicates.`
      ];

      if (avgAnswerLength > 500) {
        insights.push("Answers are detailed — consider adding a 'Quick Answer' summary.");
      } else if (avgAnswerLength < 100) {
        insights.push("Answers are brief — consider expanding for better clarity.");
      }

      return insights;
    };

    // Header for every page
    const addHeader = () => {
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(40, 100, 40);
      doc.text("SmartAgri FAQ Report", 14, 15);
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(100, 100, 100);
      doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 22);
      doc.text(`Page ${doc.getCurrentPageInfo().pageNumber}`, 190, 15, { align: "right" });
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

    // 1. HEADER SECTION
    doc.setFontSize(22);
    doc.setTextColor(30, 80, 30);
    doc.text("FAQ Analysis Report", 105, 40, { align: "center" });

    doc.setFontSize(12);
    doc.setTextColor(70, 70, 70);
    if (searchTerm) {
      doc.text(`Search Term: "${searchTerm}"`, 105, 50, { align: "center" });
    }

    let y = 70;

    // 2. EXECUTIVE SUMMARY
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

    // 3. KEY METRICS
    if (y > 260) { doc.addPage(); addHeader(); addFooter(); y = 40; }
    doc.setFontSize(16);
    doc.setTextColor(30, 80, 30);
    doc.setFont("helvetica", "bold");
    doc.text("Key Metrics", 14, y);
    y += 15;

    const totalFaqs = filtered.length;
    const avgAnswerLength = totalFaqs > 0 
      ? Math.round(filtered.reduce((sum, faq) => sum + faq.answer.length, 0) / totalFaqs)
      : 0;

    doc.setFontSize(12);
    doc.setTextColor(60, 60, 60);
    doc.text(`Total Unique FAQs: ${totalFaqs}`, 18, y); y += 8;
    doc.text(`Average Answer Length: ${avgAnswerLength} characters`, 18, y); y += 8;
    doc.text(`Deduplicated From: ${totalMerged} records`, 18, y); y += 8;
    doc.text(`Duplicates Removed: ${removedCount}`, 18, y); y += 8;

    if (totalFaqs > 0) {
      const minDate = new Date(Math.min(...filtered.map(f => new Date(f.createdAt))));
      const maxDate = new Date(Math.max(...filtered.map(f => new Date(f.createdAt))));
      doc.text(`Date Range: ${minDate.toLocaleDateString()} to ${maxDate.toLocaleDateString()}`, 18, y); y += 8;
    }

    //  4. TOP ITEMS / TRENDS
    if (y > 260) { doc.addPage(); addHeader(); addFooter(); y = 40; }
    doc.setFontSize(16);
    doc.setTextColor(30, 80, 30);
    doc.setFont("helvetica", "bold");
    y += 15;
    doc.text("Longest & Shortest Answers", 14, y);
    y += 15;

    if (filtered.length > 0) {
      const longestFaq = filtered.reduce((prev, current) => 
        current.answer.length > prev.answer.length ? current : prev
      );
      const shortestFaq = filtered.reduce((prev, current) => 
        current.answer.length < prev.answer.length ? current : prev
      );

      doc.setFontSize(11);
      doc.setTextColor(50, 50, 50);
      doc.text(`Longest Answer:`, 18, y); y += 7;
      doc.setFont("helvetica", "bold");
      doc.text(`"${longestFaq.question}"`, 22, y); y += 7;
      doc.setFont("helvetica", "normal");
      doc.text(`(${longestFaq.answer.length} characters)`, 22, y); y += 10;

      doc.setFont("helvetica", "bold");
      doc.text(`Shortest Answer:`, 18, y); y += 7;
      doc.text(`"${shortestFaq.question}"`, 22, y); y += 7;
      doc.setFont("helvetica", "normal");
      doc.text(`(${shortestFaq.answer.length} characters)`, 22, y); y += 10;
    }

    // 5. DATA TABLE
    if (y > 260) { doc.addPage(); addHeader(); addFooter(); y = 40; }
    doc.setFontSize(16);
    doc.setTextColor(30, 80, 30);
    doc.setFont("helvetica", "bold");
    y += 15;
    doc.text("Detailed FAQs", 14, y);
    y += 15;

    if (filtered.length === 0) {
      doc.setFontSize(12);
      doc.setTextColor(150, 150, 150);
      doc.text("No FAQs match the selected criteria.", 105, y + 20, { align: "center" });
    } else {
      filtered.forEach((faq, index) => {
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
        doc.text(`Q${index + 1}:`, 18, y + 3);
        doc.setFont("helvetica", "normal");
        doc.text(`${faq.question}`, 35, y + 3);

        if (faq.mergedFromCount > 1) {
          doc.setFontSize(8);
          doc.setTextColor(150, 150, 150);
          doc.text(`Merged from ${faq.mergedFromCount} similar FAQs`, 18, y + 12);
        }

        doc.setFontSize(10);
        doc.setTextColor(60, 60, 60);
        const maxWidth = 164;
        const answerLines = doc.splitTextToSize(faq.answer, maxWidth);
        let answerY = y + (faq.mergedFromCount > 1 ? 18 : 12);
        const maxAnswerHeight = 40;
        let lineCount = 0;

        for (let line of answerLines) {
          if (lineCount >= maxAnswerHeight / 5) break;
          doc.text(line, 18, answerY);
          answerY += 5;
          lineCount++;
        }

        if (answerLines.length > maxAnswerHeight / 5) {
          doc.setFontSize(8);
          doc.setTextColor(150, 150, 150);
          doc.text("... (answer truncated)", 18, answerY);
          answerY += 5;
        }

        doc.setFontSize(9);
        doc.setTextColor(100, 100, 100);
        doc.text(`Created: ${new Date(faq.createdAt).toLocaleDateString()}`, 150, y + 3, { align: "right" });

        y = answerY + 10;
      });
    }

    //  Finalize
    const fileName = `SmartAgri-FAQs-${searchTerm ? 'filtered' : 'all'}-${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(fileName);
    toast.success(` Report generated! `);
  };

  const handleAddFaq = () => {
    setEditingFaq(null);
    setFormData({ question: '', answer: '' });
    setFormErrors({});
    setIsFormOpen(true);
  };

  const handleEditFaq = (faq) => {
    setEditingFaq(faq);
    setFormData({ question: faq.question, answer: faq.answer });
    setFormErrors({});
    setIsFormOpen(true);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (editingFaq) {
      handleUpdateFaq();
    } else {
      handleCreateFaq();
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error on change
    if (formErrors[field]) {
      setFormErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const formatDate = (date) => {
    return new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(date));
  };

  const filteredFaqs = getFilteredFaqs();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-green-50 to-white flex items-center justify-center">
        <div className="text-green-800">Loading FAQs...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white">
      {/* Main Nav Tabs */}
      <div className="bg-gradient-to-r from-green-50 to-white border-b border-green-200 shadow-sm px-6 py-4">
        <div className="max-w-7xl mx-auto">
          <nav className="flex space-x-6">
            {mainNavTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = tab.id === 'faq';
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    if (tab.id === 'reviews') window.location.href = '/Admin/Reviews';
                    else if (tab.id === 'contact') window.location.href = '/Admin/contactDash';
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

      {/* Hero Banner */}
      <div className="bg-white border-b border-green-100 px-6 py-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center space-x-4 mb-4">
            <div className="w-12 h-12 bg-green-800 rounded-full flex items-center justify-center">
              <HelpCircle className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-green-800">FAQ Dashboard</h1>
              <p className="text-gray-600">Manage and generate reports for frequently asked questions</p>
            </div>
          </div>

          <div className="bg-green-50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <span className="text-green-800 font-medium">Total FAQs: {faqs.length}</span>
              <div className="flex space-x-4 text-sm text-green-700">
                <span>Filtered: {filteredFaqs.length}</span>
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

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Tab: Manage FAQs */}
        {activeTab === 'manage' && (
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between mb-6">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  placeholder="Search FAQs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
              {userRole && (
                <button
                  onClick={handleAddFaq}
                  className="w-full sm:w-auto bg-green-800 hover:bg-green-900 text-white font-medium py-2 px-4 rounded-md flex items-center justify-center"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add FAQ
                </button>
              )}
            </div>

            <div className="text-sm text-gray-600 mb-4">
              Showing {filteredFaqs.length} of {faqs.length} FAQs
            </div>

            {/* Table */}
            <div className="border rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-green-50">
                  <tr>
                    <th className="text-left p-3 text-sm font-medium text-green-800 w-[40%]">Question</th>
                    <th className="text-left p-3 text-sm font-medium text-green-800 w-[45%]">Answer</th>
                    <th className="text-left p-3 text-sm font-medium text-green-800 w-[10%]">Created</th>
                    <th className="text-right p-3 text-sm font-medium text-green-800 w-[5%]">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredFaqs.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="text-center py-8 text-gray-500">
                        {faqs.length === 0 ? 'No FAQs found. Add your first FAQ!' : 'No FAQs match your search criteria.'}
                      </td>
                    </tr>
                  ) : (
                    filteredFaqs.map((faq) => (
                      <tr key={faq._id} className="border-t hover:bg-green-50">
                        <td className="p-3 font-medium">
                          <div className="line-clamp-2" title={faq.question}>
                            {faq.question}
                          </div>
                        </td>
                        <td className="p-3">
                          <div className="line-clamp-3 text-sm text-gray-600" title={faq.answer}>
                            {faq.answer}
                          </div>
                        </td>
                        <td className="p-3 text-sm text-gray-500">
                          {formatDate(faq.createdAt)}
                        </td>
                        <td className="p-3 text-right">
                          {userRole && (
                            <div className="flex justify-end gap-2">
                              <button
                                onClick={() => handleEditFaq(faq)}
                                className="h-8 w-8 p-0 text-gray-500 hover:text-green-600 hover:bg-green-100 rounded-md flex items-center justify-center"
                              >
                                <Edit className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => setDeletingFaq(faq)}
                                className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-md flex items-center justify-center"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab: Reports */}
        {activeTab === 'reports' && (
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-8 h-8 bg-green-800 rounded-full flex items-center justify-center">
                <FileText className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-green-800">Reports & Analytics</h2>
                <p className="text-gray-600">Generate and download comprehensive FAQ reports</p>
              </div>
            </div>

            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="bg-green-50 rounded-lg p-4 border">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium text-green-800">Total FAQs</h3>
                    <HelpCircle className="h-4 w-4 text-green-600" />
                  </div>
                  <div className="text-2xl font-bold text-green-900 mt-1">{faqs.length}</div>
                </div>

                <div className="bg-green-50 rounded-lg p-4 border">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium text-green-800">Last Created</h3>
                    <List className="h-4 w-4 text-green-600" />
                  </div>
                  <div className="text-2xl font-bold text-green-900 mt-1">
                    {faqs.length > 0 ? formatDate(faqs[faqs.length - 1].createdAt) : '—'}
                  </div>
                </div>
              </div>

              <div className="p-6 bg-gradient-to-r from-green-50 to-green-100 rounded-xl border border-green-200">
                <h3 className="text-lg font-semibold text-green-800 mb-4">Generate FAQ Report</h3>
                <p className="text-gray-600 mb-6">
                  Download a printable PDF report of all FAQs or filtered results based on your current search.
                </p>
                <button
                  onClick={generatePDFReport}
                  className="bg-green-800 hover:bg-green-900 text-white py-3 px-6 rounded-lg font-medium flex items-center space-x-2 transition-transform hover:scale-105"
                >
                  <Download className="w-5 h-5" />
                  <span>Export FAQ Report (PDF)</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* FAQ Form Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-green-800">
                  {editingFaq ? 'Edit FAQ' : 'Add New FAQ'}
                </h2>
                <button
                  onClick={() => setIsFormOpen(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleFormSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="question" className="block text-sm font-medium text-gray-700">
                    Question *
                  </label>
                  <input
                    id="question"
                    type="text"
                    value={formData.question}
                    onChange={(e) => handleInputChange('question', e.target.value)}
                    placeholder="Enter your question (more than 10 characters)..."
                    required
                    className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                  {formErrors.question && (
                    <p className="text-red-500 text-sm">{formErrors.question}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <label htmlFor="answer" className="block text-sm font-medium text-gray-700">
                    Answer *
                  </label>
                  <textarea
                    id="answer"
                    value={formData.answer}
                    onChange={(e) => handleInputChange('answer', e.target.value)}
                    placeholder="Enter the answer (more than 10 characters)..."
                    rows="4"
                    required
                    className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                  {formErrors.answer && (
                    <p className="text-red-500 text-sm">{formErrors.answer}</p>
                  )}
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-md"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-medium text-white bg-green-800 hover:bg-green-900 rounded-md"
                  >
                    {editingFaq ? 'Update FAQ' : 'Create FAQ'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deletingFaq && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
            <div className="mb-4">
              <h3 className="text-lg font-bold text-red-600">Are you sure?</h3>
              <p className="text-gray-600 mt-2">
                This will permanently delete the FAQ: <strong>"{deletingFaq.question}"</strong>. This action cannot be undone.
              </p>
            </div>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeletingFaq(null)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-md"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteFaq(deletingFaq)}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-md"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}