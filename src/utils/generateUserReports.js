import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

/**
 * Generates a comprehensive user management PDF report.
 * - Each topic from Pending Farmers onward starts on a new page
 * - Titles include total counts (e.g., "Buyers List – 12")
 * - District-wise table shows names of pending farmers & agri officers
 */
export const generateUserManagementReport = (data) => {
  const doc = new jsPDF();
  let currentY = 20;

  // ========================
  // Title with Rectangle Border & Generated Date
  // ========================
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  const titleText = 'SmartAgri – Comprehensive User Report';
  doc.text(titleText, 105, currentY, { align: 'center' });

  const textWidth = doc.getTextWidth(titleText);
  const rectX = 105 - textWidth / 2 - 5;
  const rectY = currentY - 8;
  const rectWidth = textWidth + 10;
  const rectHeight = 12;
  doc.setDrawColor(0, 0, 0);
  doc.rect(rectX, rectY, rectWidth, rectHeight);

  currentY += 10;

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generated: ${new Date().toLocaleDateString()}`, 105, currentY, { align: 'center' });
  currentY += 20;

  // ========================
  // Total Registered Users Banner
  // ========================
  const totalUsers = data.summary?.totalUsers || 0;
  doc.setFillColor(34, 197, 94); // Green
  doc.roundedRect(14, currentY - 2, 182, 14, 3, 3, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(`Total Registered Users: ${totalUsers}`, 105, currentY + 7, { align: 'center' });
  currentY += 25;
  doc.setTextColor(0, 0, 0);

  // ========================
  // User Activity Summary Table
  // ========================
  const au = data.activeUsersByRole || {};
  const iu = data.inactiveUsersByRole || {};
  const bu = data.blockedUsersByRole || {};

  const tableRows = [
    ['Farmers', au.farmer || 0, iu.farmer || 0, bu.farmer || 0],
    ['Buyers', au.buyer || 0, iu.buyer || 0, bu.buyer || 0],
    ['Drivers', au.driver || 0, iu.driver || 0, bu.driver || 0],
    ['Agri Officers', au.agriOfficer || 0, iu.agriOfficer || 0, bu.agriOfficer || 0],
    ['Admins', au.admin || 0, iu.admin || 0, bu.admin || 0]
  ];

  tableRows.forEach(row => {
    const totalForRow = row[1] + row[2] + row[3];
    row.push(totalForRow);
  });

  const grandActive = tableRows.reduce((sum, row) => sum + row[1], 0);
  const grandInactive = tableRows.reduce((sum, row) => sum + row[2], 0);
  const grandBlocked = tableRows.reduce((sum, row) => sum + row[3], 0);
  const grandTotal = tableRows.reduce((sum, row) => sum + row[4], 0);
  tableRows.push(['Total', grandActive, grandInactive, grandBlocked, grandTotal]);

  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('User Activity Summary by Role', 14, currentY);
  currentY += 10;

  autoTable(doc, {
    startY: currentY,
    head: [['Role', 'Active Users', 'Inactive Users', 'Blocked Users', 'Total']],
    body: tableRows,
    theme: 'striped',
    styles: { fontSize: 10, cellPadding: 4 },
    headStyles: { fillColor: [70, 130, 180], textColor: 255, fontStyle: 'bold' },
    columnStyles: {
      0: { minWidth: 50 },
      1: { cellWidth: 35 },
      2: { cellWidth: 35 },
      3: { cellWidth: 35 },
      4: { cellWidth: 35 }
    },
    margin: { left: 14, right: 14 },
    didDrawPage: footer
  });

  currentY = doc.lastAutoTable.finalY + 15;

  // ========================
  // Secondary Summary Table
  // ========================
  const pendingFarmersCount = data.farmers?.filter(f => f.farmerDetails?.status === 'pending').length || 0;
  const rejectedFarmersCount = data.farmers?.filter(f => f.farmerDetails?.status === 'rejected').length || 0;
  const approvedUsersCount = totalUsers - pendingFarmersCount - rejectedFarmersCount;
  const deactivatedCount = data.deactivatedUsers?.length || 0;

  const secondaryTableData = [
    ['Approved Users', approvedUsersCount],
    ['Pending Farmers', pendingFarmersCount],
    ['Rejected Farmers', rejectedFarmersCount],
    ['Total', totalUsers],
    ['Deactivated Users', deactivatedCount]
  ];

  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Summary of Key User Categories', 14, currentY);
  currentY += 10;

  autoTable(doc, {
    startY: currentY,
    head: [['Category', 'Count']],
    body: secondaryTableData,
    theme: 'striped',
    styles: { fontSize: 10, cellPadding: 4 },
    headStyles: { fillColor: [103, 58, 183], textColor: 255, fontStyle: 'bold' },
    columnStyles: { 0: { cellWidth: 60 }, 1: { cellWidth: 30 } },
    margin: { left: 14, right: 14 },
    didDrawPage: footer
  });

  // ========================
  // Helper: Add New Page & Reset Y
  // ========================
  const newPage = () => {
    doc.addPage();
    return 20;
  };

  // ========================
  // Farmer Lists (each on new page)
  // ========================
  const pendingFarmers = data.farmers?.filter(f => f.farmerDetails?.status === 'pending') || [];
  const approvedFarmers = data.farmers?.filter(f => f.farmerDetails?.status === 'approved') || [];
  const rejectedFarmers = data.farmers?.filter(f => f.farmerDetails?.status === 'rejected') || [];

  // --- Pending Farmers ---
  currentY = newPage();
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(`Pending Farmers – ${pendingFarmers.length}`, 14, currentY);
  currentY += 10;

  if (pendingFarmers.length > 0) {
    autoTable(doc, {
      startY: currentY,
      head: [['#', 'Name', 'Email', 'NIC', 'Phone', 'Address', 'District']],
      body: pendingFarmers.map((f, i) => [i + 1, f.name, f.email, f.nic, f.phone, f.address, f.district]),
      theme: 'striped',
      styles: { fontSize: 9, cellPadding: 3 },
      headStyles: { fillColor: [255, 165, 0], textColor: 255, fontStyle: 'bold' },
      columnStyles: { 0: { cellWidth: 10 }, 1: { cellWidth: 30 }, 2: { cellWidth: 40 }, 3: { cellWidth: 30 }, 4: { cellWidth: 25 }, 5: { cellWidth: 35 }, 6: { cellWidth: 25 } },
      margin: { left: 14, right: 14 },
      didDrawPage: footer
    });
  }

  // --- Approved Farmers ---
  currentY = newPage();
  doc.text(`Approved Farmers – ${approvedFarmers.length}`, 14, currentY);
  currentY += 10;

  if (approvedFarmers.length > 0) {
    autoTable(doc, {
      startY: currentY,
      head: [['#', 'Name', 'Email', 'NIC', 'Phone', 'Address', 'District']],
      body: approvedFarmers.map((f, i) => [i + 1, f.name, f.email, f.nic, f.phone, f.address, f.district]),
      theme: 'striped',
      styles: { fontSize: 9, cellPadding: 3 },
      headStyles: { fillColor: [34, 139, 34], textColor: 255, fontStyle: 'bold' },
      columnStyles: { 0: { cellWidth: 10 }, 1: { cellWidth: 30 }, 2: { cellWidth: 40 }, 3: { cellWidth: 30 }, 4: { cellWidth: 25 }, 5: { cellWidth: 35 }, 6: { cellWidth: 25 } },
      margin: { left: 14, right: 14 },
      didDrawPage: footer
    });
  }

  // --- Rejected Farmers ---
  currentY = newPage();
  doc.text(`Rejected Farmers – ${rejectedFarmers.length}`, 14, currentY);
  currentY += 10;

  if (rejectedFarmers.length > 0) {
    autoTable(doc, {
      startY: currentY,
      head: [['#', 'Name', 'Email', 'NIC', 'Phone', 'Address', 'District']],
      body: rejectedFarmers.map((f, i) => [i + 1, f.name, f.email, f.nic, f.phone, f.address, f.district]),
      theme: 'striped',
      styles: { fontSize: 9, cellPadding: 3 },
      headStyles: { fillColor: [220, 20, 60], textColor: 255, fontStyle: 'bold' },
      columnStyles: { 0: { cellWidth: 10 }, 1: { cellWidth: 30 }, 2: { cellWidth: 40 }, 3: { cellWidth: 30 }, 4: { cellWidth: 25 }, 5: { cellWidth: 35 }, 6: { cellWidth: 25 } },
      margin: { left: 14, right: 14 },
      didDrawPage: footer
    });
  }

  // ========================
  // Buyers List
  // ========================
  currentY = newPage();
  doc.text(`Buyers – ${data.buyers?.length || 0}`, 14, currentY);
  currentY += 10;

  if (data.buyers?.length > 0) {
    autoTable(doc, {
      startY: currentY,
      head: [['#', 'Name', 'Email', 'NIC', 'Phone', 'Address', 'District']],
      body: data.buyers.map((b, i) => [i + 1, b.name, b.email, b.nic, b.phone, b.address, b.district]),
      theme: 'striped',
      styles: { fontSize: 9, cellPadding: 3 },
      headStyles: { fillColor: [34, 139, 34], textColor: 255, fontStyle: 'bold' },
      columnStyles: { 0: { cellWidth: 10 }, 1: { cellWidth: 30 }, 2: { cellWidth: 40 }, 3: { cellWidth: 30 }, 4: { cellWidth: 25 }, 5: { cellWidth: 35 }, 6: { cellWidth: 25 } },
      margin: { left: 14, right: 14 },
      didDrawPage: footer
    });
  }

  // ========================
  // Drivers List
  // ========================
  currentY = newPage();
  doc.text(`Drivers – ${data.drivers?.length || 0}`, 14, currentY);
  currentY += 10;

  if (data.drivers?.length > 0) {
    autoTable(doc, {
      startY: currentY,
      head: [['#', 'Name', 'Email', 'NIC', 'Phone', 'License No.', 'Vehicle Type', 'Number Plate']],
      body: data.drivers.map((d, i) => [
        i + 1,
        d.name,
        d.email,
        d.nic,
        d.phone,
        d.driverDetails?.licenseNumber || 'N/A',
        d.driverDetails?.vehicleType || 'N/A',
        d.driverDetails?.numberPlate || 'N/A'
      ]),
      theme: 'striped',
      styles: { fontSize: 9, cellPadding: 3 },
      headStyles: { fillColor: [255, 140, 0], textColor: 255, fontStyle: 'bold' },
      columnStyles: { 0: { cellWidth: 10 }, 1: { cellWidth: 25 }, 2: { cellWidth: 30 }, 3: { cellWidth: 30 }, 4: { cellWidth: 25 }, 5: { cellWidth: 25 }, 6: { cellWidth: 25 }, 7: { cellWidth: 25 } },
      margin: { left: 14, right: 14 },
      didDrawPage: footer
    });
  }

  // ========================
  // Agri Officers List
  // ========================
  currentY = newPage();
  doc.text(`Agri Officers – ${data.officers?.length || 0}`, 14, currentY);
  currentY += 10;

  if (data.officers?.length > 0) {
    autoTable(doc, {
      startY: currentY,
      head: [['#', 'Name', 'Email', 'NIC', 'Phone', 'District']],
      body: data.officers.map((o, i) => [i + 1, o.name, o.email, o.nic, o.phone, o.district]),
      theme: 'striped',
      styles: { fontSize: 9, cellPadding: 3 },
      headStyles: { fillColor: [138, 43, 226], textColor: 255, fontStyle: 'bold' },
      columnStyles: { 0: { cellWidth: 10 }, 1: { cellWidth: 30 }, 2: { cellWidth: 35 }, 3: { cellWidth: 30 }, 4: { cellWidth: 25 }, 5: { cellWidth: 30 } },
      margin: { left: 14, right: 14 },
      didDrawPage: footer
    });
  }

  // ========================
  // Admin List
  // ========================
  currentY = newPage();
  doc.text(`Administrators – ${data.admins?.length || 0}`, 14, currentY);
  currentY += 10;

  if (data.admins?.length > 0) {
    autoTable(doc, {
      startY: currentY,
      head: [['#', 'Name', 'Email', 'NIC', 'Phone']],
      body: data.admins.map((a, i) => [i + 1, a.name, a.email, a.nic, a.phone]),
      theme: 'striped',
      styles: { fontSize: 9, cellPadding: 3 },
      headStyles: { fillColor: [128, 128, 128], textColor: 255, fontStyle: 'bold' },
      columnStyles: { 0: { cellWidth: 10 }, 1: { cellWidth: 40 }, 2: { cellWidth: 50 }, 3: { cellWidth: 30 }, 4: { cellWidth: 30 } },
      margin: { left: 14, right: 14 },
      didDrawPage: footer
    });
  }

  // ========================
  // DEACTIVATED USERS LIST
  // ========================
  const deactivated = data.deactivatedUsers || [];
  currentY = newPage();
  doc.text(`Deactivated Users – ${deactivated.length}`, 14, currentY);
  currentY += 10;

  if (deactivated.length > 0) {
    autoTable(doc, {
      startY: currentY,
      head: [['#', 'Name', 'Email', 'district', 'role', 'Deactivate At']],
      body: deactivated.map((u, i) => [
        i + 1,
        u.name,
        u.email,
        u.district,
        u.role,
        u.deactivatedAt
      ]),
      theme: 'striped',
      styles: { fontSize: 9, cellPadding: 3 },
      headStyles: { fillColor: [128, 128, 128], textColor: 255, fontStyle: 'bold' },
      columnStyles: { 
        0: { cellWidth: 10 }, 
        1: { cellWidth: 30 }, 
        2: { cellWidth: 40 }, 
        3: { cellWidth: 30 }, 
        4: { cellWidth: 30 }, 
        5: { cellWidth: 30 } 
      },
      margin: { left: 14, right: 14 },
      didDrawPage: footer
    });
  }

  // ========================
  // District-wise Names Table
  // ========================
  currentY = newPage();
  doc.text('District-wise Pending Farmers & Agri Officers', 14, currentY);
  currentY += 10;

  if (data.districtSummary && Object.keys(data.districtSummary).length > 0) {
    const districtRows = [];

    const farmersByDistrict = {};
    pendingFarmers.forEach(f => {
      if (!farmersByDistrict[f.district]) farmersByDistrict[f.district] = [];
      farmersByDistrict[f.district].push(f.name);
    });

    const officersByDistrict = {};
    (data.officers || []).forEach(o => {
      if (!officersByDistrict[o.district]) officersByDistrict[o.district] = [];
      officersByDistrict[o.district].push(o.name);
    });

    const allDistricts = [...new Set([
      ...Object.keys(farmersByDistrict),
      ...Object.keys(officersByDistrict)
    ])];

    allDistricts.sort();

    allDistricts.forEach((district, idx) => {
      const farmerNames = farmersByDistrict[district] || [];
      const officerNames = officersByDistrict[district] || [];

      const maxRows = Math.max(farmerNames.length, officerNames.length, 1);
      for (let i = 0; i < maxRows; i++) {
        districtRows.push([
          i === 0 ? idx + 1 : '',
          i === 0 ? district : '',
          farmerNames[i] || (i === 0 && farmerNames.length === 0 ? '–' : ''),
          officerNames[i] || (i === 0 && officerNames.length === 0 ? '–' : '')
        ]);
      }
    });

    if (districtRows.length > 0) {
      autoTable(doc, {
        startY: currentY,
        head: [['#', 'District', 'Pending Farmers', 'Agri Officers']],
        body: districtRows,
        theme: 'grid',
        styles: { fontSize: 9, cellPadding: 4 },
        headStyles: { fillColor: [60, 179, 113], textColor: 255, fontStyle: 'bold' },
        columnStyles: { 0: { cellWidth: 10 }, 1: { cellWidth: 50 }, 2: { cellWidth: 60 }, 3: { cellWidth: 60 } },
        margin: { left: 14, right: 14 },
        didDrawPage: footer
      });
    }
  }

  // ========================
  // Footer Function
  // ========================
  function footer(data) {
    const pageSize = doc.internal.pageSize;
    const pageHeight = pageSize.height;
    doc.setFontSize(9);
    doc.setTextColor(100);
    const footerText = `Page ${doc.getNumberOfPages()} • SmartAgri User Management Report`;
    const textWidth = doc.getTextWidth(footerText);
    doc.text(footerText, (pageSize.width - textWidth) / 2, pageHeight - 10);
  }

  // Save PDF
  doc.save(`smartagri_user_management_report_${new Date().toISOString().split('T')[0]}.pdf`);
};