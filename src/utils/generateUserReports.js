import jsPDF from 'jspdf';
import { autoTable } from 'jspdf-autotable';

// Attach autoTable to jsPDF prototype
jsPDF.autoTable = autoTable;

/**
 * Generates a comprehensive user management PDF report
 * @param {Object} data - All user and stats data
 */
export const generateUserManagementReport = (data) => {
  const doc = new jsPDF();

  let currentY = 20;

  // Title
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('SmartAgri – Comprehensive User Management Report', 105, currentY, { align: 'center' });
  currentY += 10;

  // Generated Date
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generated: ${new Date().toLocaleDateString()}`, 105, currentY, { align: 'center' });
  currentY += 20;

  // === 1. Summary Statistics Table ===
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('1. User Statistics Overview', 14, currentY);
  currentY += 10;

  doc.autoTable({
    startY: currentY,
    head: [['Category', 'Count']],
    body: [
      ['Total Registered Users', data.summary?.totalUsers || 0],
      ['Active Users', data.summary?.activeUsers || 0],
      ['Inactive Users', data.summary?.inactiveUsers || 0],
      ['Blocked Users', data.summary?.blockedUsers || 0],
      ['Pending Farmers', data.summary?.pendingFarmers || 0]
    ],
    theme: 'grid',
    styles: { fontSize: 10 },
    headStyles: { fillColor: [144, 238, 144], textColor: 0 },
    margin: { left: 14, right: 14 }
  });

  currentY = doc.lastAutoTable.finalY + 15;

  // === 2. Farmers List ===
  if (data.farmers && data.farmers.length > 0) {
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('2. Farmers List', 14, currentY);
    currentY += 10;

    doc.autoTable({
      startY: currentY,
      head: [['Name', 'Email', 'NIC', 'Phone', 'Address', 'District', 'Status']],
      body: data.farmers.map(f => [
        f.name,
        f.email,
        f.nic,
        f.phone,
        f.address,
        f.district,
        f.farmerDetails?.status || 'N/A'
      ]),
      theme: 'striped',
      styles: { fontSize: 9 },
      headStyles: { fillColor: [70, 130, 180], textColor: 255 },
      margin: { left: 14, right: 14 }
    });

    currentY = doc.lastAutoTable.finalY + 15;
  }

  // === 3. Buyers List ===
  if (data.buyers && data.buyers.length > 0) {
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('3. Buyers List', 14, currentY);
    currentY += 10;

    doc.autoTable({
      startY: currentY,
      head: [['Name', 'Email', 'NIC', 'Phone', 'Shop Name', 'Address', 'District']],
      body: data.buyers.map(b => [
        b.name,
        b.email,
        b.nic,
        b.phone,
        b.buyerDetails?.shopName || 'N/A',
        b.address,
        b.district
      ]),
      theme: 'striped',
      styles: { fontSize: 9 },
      headStyles: { fillColor: [34, 139, 34], textColor: 255 },
      margin: { left: 14, right: 14 }
    });

    currentY = doc.lastAutoTable.finalY + 15;
  }

  // === 4. Drivers List ===
  if (data.drivers && data.drivers.length > 0) {
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('4. Drivers List', 14, currentY);
    currentY += 10;

    doc.autoTable({
      startY: currentY,
      head: [['Name', 'Email', 'NIC', 'Phone', 'License No.', 'Vehicle Type', 'Number Plate']],
      body: data.drivers.map(d => [
        d.name,
        d.email,
        d.nic,
        d.phone,
        d.driverDetails?.licenseNumber || 'N/A',
        d.driverDetails?.vehicleType || 'N/A',
        d.driverDetails?.numberPlate || 'N/A'
      ]),
      theme: 'striped',
      styles: { fontSize: 9 },
      headStyles: { fillColor: [255, 140, 0], textColor: 255 },
      margin: { left: 14, right: 14 }
    });

    currentY = doc.lastAutoTable.finalY + 15;
  }

  // === 5. Agri Officers List ===
  if (data.officers && data.officers.length > 0) {
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('5. Agri Officers List', 14, currentY);
    currentY += 10;

    doc.autoTable({
      startY: currentY,
      head: [['Name', 'Email', 'NIC', 'Phone', 'District']],
      body: data.officers.map(o => [
        o.name,
        o.email,
        o.nic,
        o.phone,
        o.district
      ]),
      theme: 'striped',
      styles: { fontSize: 9 },
      headStyles: { fillColor: [138, 43, 226], textColor: 255 },
      margin: { left: 14, right: 14 }
    });

    currentY = doc.lastAutoTable.finalY + 15;
  }

  // === 6. Admin List ===
  if (data.admins && data.admins.length > 0) {
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('6. Admin List', 14, currentY);
    currentY += 10;

    doc.autoTable({
      startY: currentY,
      head: [['Name', 'Email', 'NIC', 'Phone']],
      body: data.admins.map(a => [
        a.name,
        a.email,
        a.nic,
        a.phone
      ]),
      theme: 'striped',
      styles: { fontSize: 9 },
      headStyles: { fillColor: [128, 128, 128], textColor: 255 },
      margin: { left: 14, right: 14 }
    });

    currentY = doc.lastAutoTable.finalY + 15;
  }

  // === 7. Users by District ===
  if (data.districtSummary && Object.keys(data.districtSummary).length > 0) {
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('7. Users by District', 14, currentY);
    currentY += 10;

    const districtRows = Object.entries(data.districtSummary).map(([district, counts]) => [
      district,
      counts.farmers || 0,
      counts.officers || 0
    ]);

    doc.autoTable({
      startY: currentY,
      head: [['District', 'No. of Farmers', 'No. of Agri Officers']],
      body: districtRows,
      theme: 'grid',
      styles: { fontSize: 9 },
      headStyles: { fillColor: [60, 179, 113], textColor: 255 },
      margin: { left: 14, right: 14 }
    });
  }

  // Save PDF
  doc.save(`smartagri_user_management_report_${new Date().toISOString().split('T')[0]}.pdf`);
};