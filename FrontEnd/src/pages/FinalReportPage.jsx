import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import toast from 'react-hot-toast';
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { leadsAPI } from '../services/api';
import {
  ChevronLeft,

} from "lucide-react";
const FinalReportPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  
  // Check if we're in view mode (no edit parameter and has an ID)
  const isViewMode = !window.location.pathname.includes('/edit') && id;

  const [formData, setFormData] = useState({
    leadId: '',
    mediatorName: '',
    A: '',
    unit: 'cents',
    A_amount: '',
    B: '',
    D: '',
    E: '',
    F: '',
    G: '',
    H: '',
    K: '',
    L: '',
    M: '',
    P: '',
    Q: '',
    R: '',
    S: ''
  });

  const [availableLeads, setAvailableLeads] = useState([]);
  const [availableMediators, setAvailableMediators] = useState([]);
  const [loadingLeads, setLoadingLeads] = useState(false);

  // View mode fields (calculated values)
  const [viewData, setViewData] = useState({
    C: '', // Total Extent as per Approval
    I: '', // Total Gift Area
    J: '', // Total Available Area
    N: '', // Total Other wastage Area
    O: '', // Arrived Gross Saleable Area
    T: '', // Allocated Area
    U: '',  // Net Saleable Area
    // Calculated amounts
    A_amount: '', // Total Extent as per Deed Amount
    B_amount: '', // Adjustment Amount
    C_amount: '', // Total Extent as per Approval Amount
    I_amount: '', // Total Gift Area Amount
    J_amount: '', // Total Available Area Amount
    N_amount: '', // Total Other wastage Area Amount
    O_amount: '', // Arrived Gross Saleable Area Amount
    T_amount: '', // Allocated Area Amount
    U_amount: '',  // Net Saleable Area Amount
    // Efficiency percentages
    C_efficiency: '', // Total Extent as per Approval Efficiency
    I_efficiency: '', // Total Gift Area Efficiency
    J_efficiency: '', // Total Available Area Efficiency
    N_efficiency: '', // Total Other wastage Area Efficiency
    O_efficiency: '', // Arrived Gross Saleable Area Efficiency
    T_efficiency: '', // Allocated Area Efficiency
    U_efficiency: ''   // Net Saleable Area Efficiency
  });

  // Track formData changes for debugging
  useEffect(() => {
    console.log('FormData state changed:', formData);
    console.log('Form field A:', formData.A);
    console.log('Form field unit:', formData.unit);
    console.log('Form field A_amount:', formData.A_amount);
  }, [formData]);

  // Track viewData changes for debugging
  useEffect(() => {
    console.log('ViewData state changed:', viewData);
    console.log('ViewData A_amount:', viewData.A_amount);
    console.log('ViewData B_amount:', viewData.B_amount);
    console.log('ViewData C_amount:', viewData.C_amount);
  }, [viewData]);

  // Load existing report data when ID is provided
  useEffect(() => {
    if (id) {
      loadReportData();
    } else {
      // Load available leads for create mode
      loadAvailableLeads();
      
      // Check if lead is pre-selected via URL parameters
      const urlParams = new URLSearchParams(window.location.search);
      const preSelectedLeadId = urlParams.get('leadId');
      if (preSelectedLeadId) {
        // Pre-select the lead after leads are loaded
        setTimeout(() => {
          handleInputChange('leadId', preSelectedLeadId);
        }, 1000);
      }
    }
  }, [id]);

  const loadAvailableLeads = async () => {
    try {
      setLoadingLeads(true);

      // determine role/admin and call shared API helper
      const adminIdFromStorage = sessionStorage.getItem('user_id');
      let resolvedRole = sessionStorage.getItem('userRole') || localStorage.getItem('userRole');
      if (!resolvedRole) {
        const userData = sessionStorage.getItem('user') || localStorage.getItem('user');
        if (userData) {
          try {
            const parsed = JSON.parse(userData);
            resolvedRole = parsed.role;
          } catch (e) {
            console.error('Error parsing stored user for role', e);
          }
        }
      }
      const isAdminUser = resolvedRole === 'admin' || resolvedRole === 'super_admin';
      const adminId = isAdminUser ? adminIdFromStorage : null;
      console.log('loadAvailableLeads - role', resolvedRole, 'adminId', adminId);

      const pendingLeads = await leadsAPI.getAll(null, resolvedRole, adminId);
      console.log('API Response for leads via leadsAPI.getAll:', pendingLeads);

      setAvailableLeads(pendingLeads || []);
      const uniqueMediators = [...new Set((pendingLeads || []).map(lead => {
        return lead.mediatorName || lead.mediator_name || lead.mediator || '';
      }).filter(Boolean))];
      console.log('Unique mediators:', uniqueMediators);
      setAvailableMediators(uniqueMediators);
    } catch (error) {
      console.error('Error loading leads:', error);
    } finally {
      setLoadingLeads(false);
    }
  };
  const loadReportData = async () => {
    try {
      const response = await fetch(`http://13.201.132.94
 :5000/api/leads/${id}`, {
        headers: {
          'Authorization': `Bearer ${sessionStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const apiResponse = await response.json();
        console.log('API Response received:', apiResponse);
        
        // Access the actual data from the nested response structure
        const report = apiResponse.data || apiResponse;
        console.log('Report data extracted:', report);
        console.log('Has finalReportInput:', !!report.finalReportInput);
        console.log('Has finalReport:', !!report.finalReport);
        console.log('finalReportInput type:', typeof report.finalReportInput);
        console.log('finalReportInput value:', report.finalReportInput);
        console.log('finalReport type:', typeof report.finalReport);
        console.log('finalReport value:', report.finalReport);
        
        // Check for finalReport.inputs specifically
        if (report.finalReport) {
          console.log('Has finalReport.inputs:', !!report.finalReport.inputs);
          console.log('finalReport.inputs type:', typeof report.finalReport.inputs);
          console.log('finalReport.inputs value:', report.finalReport.inputs);
        }
        
        if (report.finalReportInput) {
          // finalReportInput is already an object in the response, no need to parse
          let finalReportInputData = report.finalReportInput;
          
          console.log('FinalReportInput data:', finalReportInputData);
          
          setFormData({
            leadId: report.lead_id || report.leadId || report.id || '',
            mediatorName: report.mediatorName || report.mediator_name || report.mediator || '',
            A: finalReportInputData.A?.toString() || '',
            unit: finalReportInputData.unit || 'cents',
            A_amount: finalReportInputData.A_amount?.toString() || '',
            B: finalReportInputData.B?.toString() || '',
            D: finalReportInputData.D?.toString() || '',
            E: finalReportInputData.E?.toString() || '',
            F: finalReportInputData.F?.toString() || '',
            G: finalReportInputData.G?.toString() || '',
            H: finalReportInputData.H?.toString() || '',
            K: finalReportInputData.K?.toString() || '',
            L: finalReportInputData.L?.toString() || '',
            M: finalReportInputData.M?.toString() || '',
            P: finalReportInputData.P?.toString() || '',
            Q: finalReportInputData.Q?.toString() || '',
            R: finalReportInputData.R?.toString() || '',
            S: finalReportInputData.S?.toString() || ''
          });
          
          console.log('FormData after setting:', finalReportInputData);
          console.log('Form state A:', finalReportInputData.A);
          console.log('Form state unit:', finalReportInputData.unit);
        } else if (report.finalReport && report.finalReport.inputs) {
          // Fallback: use finalReport.inputs if finalReportInput is missing
          let finalReportInputData = report.finalReport.inputs;
          
          console.log('Using finalReport.inputs as fallback:', finalReportInputData);
          
          setFormData({
            leadId: report.lead_id || report.leadId || report.id || '',
            mediatorName: report.mediatorName || report.mediator_name || report.mediator || '',
            A: finalReportInputData.A?.toString() || '',
            unit: finalReportInputData.unit || 'cents',
            A_amount: finalReportInputData.A_amount?.toString() || '',
            B: finalReportInputData.B?.toString() || '',
            D: finalReportInputData.D?.toString() || '',
            E: finalReportInputData.E?.toString() || '',
            F: finalReportInputData.F?.toString() || '',
            G: finalReportInputData.G?.toString() || '',
            H: finalReportInputData.H?.toString() || '',
            K: finalReportInputData.K?.toString() || '',
            L: finalReportInputData.L?.toString() || '',
            M: finalReportInputData.M?.toString() || '',
            P: finalReportInputData.P?.toString() || '',
            Q: finalReportInputData.Q?.toString() || '',
            R: finalReportInputData.R?.toString() || '',
            S: finalReportInputData.S?.toString() || ''
          });
          
          console.log('FormData after fallback setting:', finalReportInputData);
        } else {
          console.log('No input data found in finalReportInput or finalReport.inputs');
          // Clear form data if no input data exists
          setFormData({
            leadId: report.lead_id || report.leadId || report.id || '',
            mediatorName: report.mediatorName || report.mediator_name || report.mediator || '',
            A: '', unit: 'cents', A_amount: '', B: '', D: '', E: '', F: '', 
            G: '', H: '', K: '', L: '', M: '', P: '', Q: '', R: '', S: ''
          });
        }
        
        // Populate calculated values for view mode
        if (report.finalReport && report.finalReport.areas) {
          console.log('Final Report areas:', report.finalReport.areas);
          console.log('Final Report amounts:', report.finalReport.amounts);
          console.log('Final Report efficiency:', report.finalReport.efficiency);
          
          const viewDataToSet = {
            C: report.finalReport.areas.C?.toString() || '',
            I: report.finalReport.areas.I?.toString() || '',
            J: report.finalReport.areas.J?.toString() || '',
            N: report.finalReport.areas.N?.toString() || '',
            O: report.finalReport.areas.O?.toString() || '',
            T: report.finalReport.areas.T?.toString() || '',
            U: report.finalReport.areas.U?.toString() || '',
            // Populate calculated amounts
            A_amount: report.finalReport.amounts.A?.toFixed(2) || '',
            B_amount: report.finalReport.amounts.B?.toFixed(2) || '',
            C_amount: report.finalReport.amounts.C?.toFixed(2) || '',
            I_amount: report.finalReport.amounts.I?.toFixed(2) || '',
            J_amount: report.finalReport.amounts.J?.toFixed(2) || '',
            N_amount: report.finalReport.amounts.N?.toFixed(2) || '',
            O_amount: report.finalReport.amounts.O?.toFixed(2) || '',
            T_amount: report.finalReport.amounts.T?.toFixed(2) || '',
            U_amount: report.finalReport.amounts.U?.toFixed(2) || '',
            // Populate efficiency percentages
            C_efficiency: report.finalReport.efficiency?.C?.toFixed(2) || '',
            I_efficiency: report.finalReport.efficiency?.I?.toFixed(2) || '',
            J_efficiency: report.finalReport.efficiency?.J?.toFixed(2) || '',
            N_efficiency: report.finalReport.efficiency?.N?.toFixed(2) || '',
            O_efficiency: report.finalReport.efficiency?.O?.toFixed(2) || '',
            T_efficiency: report.finalReport.efficiency?.T?.toFixed(2) || '',
            U_efficiency: report.finalReport.efficiency?.U?.toFixed(2) || ''
          };
          
          console.log('ViewData to set:', viewDataToSet);
          setViewData(viewDataToSet);
        } else {
          console.log('No finalReport data found for view mode');
          // Clear viewData if no finalReport exists
          setViewData({
            C: '', I: '', J: '', N: '', O: '', T: '', U: '',
            A_amount: '', B_amount: '', C_amount: '', I_amount: '', 
            J_amount: '', N_amount: '', O_amount: '', T_amount: '', U_amount: ''
          });
        }
      }
    } catch (error) {
      console.error('Error loading report data:', error);
      toast.error('Failed to load report data');
    }
  };

  const handleInputChange = (field, value) => {
    // Only allow changes if not in view mode
    if (!isViewMode) {
      setFormData(prev => ({
        ...prev,
        [field]: value
      }));

      // Auto-populate mediator name when lead is selected
      if (field === 'leadId') {
        const selectedLead = availableLeads.find(lead => lead._id === value);
        if (selectedLead) {
          setFormData(prev => ({
            ...prev,
            leadId: value, // Keep _id for form state
            mediatorName: selectedLead.mediatorName || selectedLead.mediator_name || selectedLead.mediator || ''
          }));
        }
      }
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    
    // Prevent saving in view mode
    if (isViewMode) {
      toast.error('Cannot save in view mode');
      return;
    }
    
    try {
      setSaving(true);
      
      const finalReportInput = {
        A: parseFloat(formData.A) || 0,
        unit: formData.unit,
        A_amount: parseFloat(formData.A_amount) || 0,
        B: parseFloat(formData.B) || 0,
        D: parseFloat(formData.D) || 0,
        E: parseFloat(formData.E) || 0,
        F: parseFloat(formData.F) || 0,
        G: parseFloat(formData.G) || 0,
        H: parseFloat(formData.H) || 0,
        K: parseFloat(formData.K) || 0,
        L: parseFloat(formData.L) || 0,
        M: parseFloat(formData.M) || 0,
        P: parseFloat(formData.P) || 0,
        Q: parseFloat(formData.Q) || 0,
        R: parseFloat(formData.R) || 0,
        S: parseFloat(formData.S) || 0
      };

      console.log('Saving final report with data:', finalReportInput);
      console.log('Is edit mode:', !!id);
      console.log('Lead ID:', id || formData.leadId);

      if (id) {
        // Update existing lead
        const response = await fetch(`http://13.201.132.94
 :5000/api/leads/update/${id}`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${sessionStorage.getItem('token')}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            finalReportInput
          })
        });
        
        if (!response.ok) {
          throw new Error('Failed to update report');
        }
        
        const result = await response.json();
        console.log('Update API Response:', result);
        
        toast.success('Final report updated successfully!');
        navigate('/pages/reports');
      } else {
        // Create new final report for existing lead
        if (!formData.leadId) {
          toast.error('Please select a lead');
          return;
        }
        
        const response = await fetch(`http://13.201.132.94
 :5000/api/leads/update/${formData.leadId}`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${sessionStorage.getItem('token')}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            finalReportInput
          })
        });
        
        if (!response.ok) {
          throw new Error('Failed to create report');
        }
        
        const result = await response.json();
        console.log('API Response:', result);
        
        toast.success('Final report created successfully!');
        navigate('/pages/reports');
      }
    } catch (error) {
      console.error('Error saving final report:', error);
      toast.error('Failed to save final report');
    } finally {
      setSaving(false);
    }
  };

  const handleBack = () => {
    navigate('/pages/reports');
  };

  // const handleDownloadPDF = () => {
  //   try {
  //     // Create HTML content for report
  //     const htmlContent = `
  //       <!DOCTYPE html>
  //       <html>
  //       <head>
  //         <title>DARE Format - ${id}</title>
  //         <style>
  //           body { font-family: Arial, sans-serif; margin: 20px; }
  //           .header-info { position: absolute; top: 20px; right: 20px; text-align: right; font-size: 12px; }
  //           .logo-container { text-align: center; margin-bottom: 30px; }
  //           .logo { max-width: 200px; height: auto; }
  //           h1 { color: #1e40af; margin-top: 20px; }
  //           h2 { color: #059669; margin-top: 30px; }
  //           table { border-collapse: collapse; width: 100%; margin: 20px 0; }
  //           th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
  //           th { background-color: #f3f4f6; font-weight: bold; }
  //           .header { background-color: #dbeafe; }
  //           .deductions { background-color: #fee2e2; }
  //         </style>
  //       </head>
  //       <body>
  //         <div class="logo-container">
  //           <img src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjgwIiB2aWV3QmNvbG9yPSIjM0IgzODJGNiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48c3ZnIHdpZHRoPSIyMDAiIGhlaWdodD0iODAiIHZpZXdCb3g9IjAgMCAyMDAgODAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjM0IgzODJGNiIgLz48L3JlY3Q+PC9zdmc+" alt="Casagrand Logo" class="logo" />
  //         </div>
          
  //         <div class="header-info">
  //           <p><strong>Lead ID:</strong> ${id}</p>
  //           <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
  //         </div>
          
  //         <h2>DARE Reports</h2>
          
  //         <h3>Report Summary</h3>
  //         <table>
  //           <thead class="header">
  //             <tr>
  //               <th>Section</th>
  //               <th>Area</th>
  //               <th>Amount</th>
  //               <th>Efficiency %</th>
  //             </tr>
  //           </thead>
  //           <tbody>
  //             <tr><td>Net Saleable Area</td><td>${viewData.U || '0'}</td><td>${viewData.U_amount || '0'}</td><td>${viewData.U_efficiency || '0'}</td></tr>
  //             <tr><td>Total Extent as per Approval (C)</td><td>${viewData.C || '0'}</td><td>${viewData.C_amount || '0'}</td><td>${viewData.C_efficiency || '0'}</td></tr>
  //             <tr><td>Total Gift Area (I)</td><td>${viewData.I || '0'}</td><td>${viewData.I_amount || '0'}</td><td>${viewData.I_efficiency || '0'}</td></tr>
  //             <tr><td>Total Available Area (J)</td><td>${viewData.J || '0'}</td><td>${viewData.J_amount || '0'}</td><td>${viewData.J_efficiency || '0'}</td></tr>
  //             <tr><td>Total Other Wastage Area (N)</td><td>${viewData.N || '0'}</td><td>${viewData.N_amount || '0'}</td><td>${viewData.N_efficiency || '0'}</td></tr>
  //             <tr><td>Arrived Gross Saleable Area (O)</td><td>${viewData.O || '0'}</td><td>${viewData.O_amount || '0'}</td><td>${viewData.O_efficiency || '0'}</td></tr>
  //             <tr><td>Allocated Area (T)</td><td>${viewData.T || '0'}</td><td>${viewData.T_amount || '0'}</td><td>${viewData.T_efficiency || '0'}</td></tr>
  //           </tbody>
  //         </table>
          
  //         <h3>Deductions Breakdown</h3>
  //         <table>
  //           <thead class="deductions">
  //             <tr>
  //               <th>Deduction Type</th>
  //               <th>Area</th>
  //             </tr>
  //           </thead>
  //           <tbody>
  //             <tr><td>Total Extent as per Deed (A)</td><td>${formData.A || '0'}</td></tr>
  //             <tr><td>Adjustment (B)</td><td>${formData.B || '0'}</td></tr>
  //             <tr><td>For Road</td><td>${formData.D || '0'}</td></tr>
  //             <tr><td>For PP1</td><td>${formData.E || '0'}</td></tr>
  //             <tr><td>PP2</td><td>${formData.F || '0'}</td></tr>
  //             <tr><td>EB</td><td>${formData.G || '0'}</td></tr>
  //             <tr><td>Panchayat</td><td>${formData.H || '0'}</td></tr>
  //             <tr><td>Canal set back</td><td>${formData.K || '0'}</td></tr>
  //             <tr><td>Storm Water Drain</td><td>${formData.L || '0'}</td></tr>
  //             <tr><td>Others</td><td>${formData.M || '0'}</td></tr>
  //             <tr><td>Reserved for Next phase</td><td>${formData.P || '0'}</td></tr>
  //             <tr><td>Owner's use</td><td>${formData.Q || '0'}</td></tr>
  //             <tr><td>No Development Area</td><td>${formData.R || '0'}</td></tr>
  //             <tr><td>Future use</td><td>${formData.S || '0'}</td></tr>
  //           </tbody>
  //         </table>
  //       </body>
  //       </html>
  //     `;
      
  //     // Create a blob and download
  //     const blob = new Blob([htmlContent], { type: 'text/html' });
  //     const url = window.URL.createObjectURL(blob);
  //     const a = document.createElement('a');
  //     a.href = url;
  //     a.download = `final-report-${id}.html`;
  //     document.body.appendChild(a);
  //     a.click();
  //     window.URL.revokeObjectURL(url);
  //     document.body.removeChild(a);
      
  //     toast.success('Report downloaded successfully! (HTML format - can be printed to PDF)');
  //   } catch (error) {
  //     console.error('Error generating report:', error);
  //     toast.error('Failed to generate report');
  //   }
  // };

  const handleDownloadPDF = () => {
    try {
      const doc = new jsPDF();
  
      // Title
      doc.setFontSize(18);
      doc.setTextColor(30, 64, 175); // Indigo
      doc.text("DARE REPORT", 14, 20);
  
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text(`Lead ID: ${id}`, 14, 28);
      doc.text(`Date: ${new Date().toLocaleDateString()}`, 14, 34);
  
      // =========================
      // REPORT SUMMARY TABLE
      // =========================
      autoTable(doc, {
        startY: 45,
        head: [["Section", "Area", "Amount", "Efficiency %"]],
        body: [
          ["Net Saleable Area", viewData.U || 0, viewData.U_amount || 0, viewData.U_efficiency || 0],
          ["Total Extent (C)", viewData.C || 0, viewData.C_amount || 0, viewData.C_efficiency || 0],
          ["Total Gift Area (I)", viewData.I || 0, viewData.I_amount || 0, viewData.I_efficiency || 0],
          ["Total Available Area (J)", viewData.J || 0, viewData.J_amount || 0, viewData.J_efficiency || 0],
          ["Arrived Gross Saleable Area (O)", viewData.O || 0, viewData.O_amount || 0, viewData.O_efficiency || 0],
        ],
        theme: "grid",
        headStyles: {
          fillColor: [219, 234, 254], // light blue
          textColor: 0,
          fontStyle: "bold",
        },
        styles: {
          fontSize: 9,
          cellPadding: 3,
        },
      });
  
      // =========================
      // DEDUCTIONS TABLE
      // =========================
      autoTable(doc, {
        startY: doc.lastAutoTable.finalY + 10,
        head: [["Deduction Type", "Area"]],
        body: [
          ["Unit", formData.unit || 0],
          ["Total Extent as per Deed (A)", formData.A || 0],
          ["Adjustment (B)", formData.B || 0],
          ["For Road", formData.D || 0],
          ["For PP1", formData.E || 0],
          ["PP2", formData.F || 0],
          ["EB", formData.G || 0],
          ["Panchayat", formData.H || 0],
          ["Canal set back", formData.K || 0],
          ["Storm Water Drain", formData.L || 0],
          ["Others", formData.M || 0],
        ],
        theme: "grid",
        headStyles: {
          fillColor: [254, 226, 226], // light red
          textColor: 0,
          fontStyle: "bold",
        },
        styles: {
          fontSize: 9,
          cellPadding: 3,
        },
      });
  
      doc.save(`DARE-Report-${id}.pdf`);
  
    } catch (error) {
      console.error(error);
    }
  };
  const handleDownloadExcel = () => {
    try {
      // Create CSV content (Excel-compatible)
      let csvContent = '\ufeff'; // UTF-8 BOM for Excel
      
      // Add title and metadata
      csvContent += 'DARE Format\n';
      csvContent += `Lead ID,${id}\n`;
      csvContent += `Date,${new Date().toLocaleDateString()}\n\n`;
      
      // Add main report data
      csvContent += 'Section,Area,Amount,Efficiency %\n';
      csvContent += `Net Saleable Area,${viewData.U || '0'},${viewData.U_amount || '0'},${viewData.U_efficiency || '0'}\n`;
      csvContent += `Total Extent as per Approval (C),${viewData.C || '0'},${viewData.C_amount || '0'},${viewData.C_efficiency || '0'}\n`;
      csvContent += `Total Gift Area (I),${viewData.I || '0'},${viewData.I_amount || '0'},${viewData.I_efficiency || '0'}\n`;
      csvContent += `Total Available Area (J),${viewData.J || '0'},${viewData.J_amount || '0'},${viewData.J_efficiency || '0'}\n`;
      csvContent += `Total Other Wastage Area (N),${viewData.N || '0'},${viewData.N_amount || '0'},${viewData.N_efficiency || '0'}\n`;
      csvContent += `Arrived Gross Saleable Area (O),${viewData.O || '0'},${viewData.O_amount || '0'},${viewData.O_efficiency || '0'}\n`;
      csvContent += `Allocated Area (T),${viewData.T || '0'},${viewData.T_amount || '0'},${viewData.T_efficiency || '0'}\n\n`;
      
      // Add deductions breakdown
      csvContent += 'Deductions Breakdown\n';
      csvContent += 'Deduction Type,Area\n';
      csvContent += `Unit,${formData.unit || '0'}\n`;
      csvContent += `Total Extent as per Deed (A),${formData.A || '0'}\n`;
      csvContent += `Adjustment (B),${formData.B || '0'}\n`;
      csvContent += `For Road,${formData.D || '0'}\n`;
      csvContent += `For PP1,${formData.E || '0'}\n`;
      csvContent += `PP2,${formData.F || '0'}\n`;
      csvContent += `EB,${formData.G || '0'}\n`;
      csvContent += `Panchayat,${formData.H || '0'}\n`;
      csvContent += `Canal set back,${formData.K || '0'}\n`;
      csvContent += `Storm Water Drain,${formData.L || '0'}\n`;
      csvContent += `Others,${formData.M || '0'}\n`;
      csvContent += `Reserved for Next phase,${formData.P || '0'}\n`;
      csvContent += `Owner's use,${formData.Q || '0'}\n`;
      csvContent += `No Development Area,${formData.R || '0'}\n`;
      csvContent += `Future use,${formData.S || '0'}\n`;
      
      // Create blob and download
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `final-report-${id}.xlsx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast.success('Excel downloaded successfully!');
    } catch (error) {
      console.error('Error generating Excel:', error);
      toast.error('Failed to generate Excel');
    }
  };

  if (saving) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {/* Header */}
       
        <div className="flex items-center justify-between mb-6">

{/* Left Section */}
<div className="flex items-center gap-3">
  <Button
    variant="outline"
    size="icon"
    onClick={handleBack}
    className="bg-white shadow-sm hover:shadow-md transition-all duration-200 border-slate-200"
  >
    <ChevronLeft className="h-5 w-5 text-slate-700" />
  </Button>

  <h1 className="text-xl sm:text-2xl font-semibold text-indigo-700">
    {id 
      ? (isViewMode ? "View Report" : "Edit Report") 
      : "Create Report"}
  </h1>
</div>

{/* Right Section */}
{isViewMode && (
  <div className="flex items-center gap-3">
    <Button
      onClick={handleDownloadPDF}
      variant="outline"
      className="text-green-700 border-green-300 hover:bg-green-50 transition"
    >
      📄 Download PDF
    </Button>

    {/* Uncomment if needed */}
    {/* 
    <Button
      onClick={handleDownloadExcel}
      variant="outline"
      className="text-blue-700 border-blue-300 hover:bg-blue-50 transition"
    >
      📊 Download Excel
    </Button> 
    */}
  </div>
)}

</div>

        {/* View Mode - Structured Report Display */}
        {isViewMode && (
          <div className="space-y-6">
            {/* U - Net Saleable Area */}
            <Card>
              <CardHeader className="bg-green-50">
                <CardTitle className="text-green-700">Net Saleable Area</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label className="text-gray-600">Net Saleable Area (O - T)</Label>
                    <Input
                      value={viewData.U}
                      readOnly
                      className="bg-gray-50"
                      placeholder="Calculated U value"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-600">Net Saleable Area Amount</Label>
                    <Input
                      value={viewData.C_amount}
                      readOnly
                      className="bg-gray-50"
                      placeholder="U amount"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-600">Net Saleable Area Efficiency</Label>
                    <div className="relative">
                      <Input
                        value={viewData.U_efficiency}
                        readOnly
                        className="bg-green-100 border-green-300 text-green-800 font-semibold"
                        placeholder="Efficiency %"
                      />
                      <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-green-600 font-semibold">%</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* A - Total Extent as per Deed */}
            {!isViewMode && (
            <Card>
              <CardHeader className="bg-blue-50">
                <CardTitle className="text-blue-700">Total Extent as per Deed</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label className="text-gray-600">Total Extent as per Deed</Label>
                    <Input
                      value={formData.A}
                      readOnly
                      className="bg-gray-50"
                      placeholder="Input A value"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-600">Calculated A</Label>
                    <Input
                      value={viewData.C ? (parseFloat(viewData.C) + parseFloat(formData.B || 0)).toString() : ''}
                      readOnly
                      className="bg-gray-50"
                      placeholder="Calculated A value"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-600">Total Extent as per Deed Amount</Label>
                    <Input
                      value={viewData.A_amount}
                      readOnly
                      className="bg-gray-50"
                      placeholder="A amount"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
            )}

            {/* B - Adjustment */}
            {/* <Card>
              <CardHeader className="bg-orange-50">
                <CardTitle className="text-orange-700">Adjustment</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-gray-600">Less: Adjustment - Unavailability of Patta/FMB/Site Area</Label>
                    <Input
                      value={formData.B}
                      readOnly
                      className="bg-gray-50"
                      placeholder="Input B value"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-600">Adjustment Amount</Label>
                    <Input
                      value={viewData.B_amount}
                      readOnly
                      className="bg-gray-50"
                      placeholder="B amount"
                    />
                  </div>
                </div>
              </CardContent>
            </Card> */}

            {/* C - Total Extent as per Approval */}
            <Card>
              <CardHeader className="bg-purple-50">
                <CardTitle className="text-purple-700">Total Extent as per Approval</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label className="text-gray-600">Total Extent as per Deed (A)</Label>
                    <Input
                      value={formData.A}
                      readOnly
                      className="bg-gray-50"
                      placeholder="Input A value"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-600">Adjustment (B)</Label>
                    <Input
                      value={formData.B}
                      readOnly
                      className="bg-gray-50"
                      placeholder="Input B value"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-600">Total Extent as per Approval (A - B)</Label>
                    <Input
                      value={viewData.C}
                      readOnly
                      className="bg-gray-50"
                      placeholder="Calculated C value"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-600">Total Extent as per Approval Amount</Label>
                    <Input
                      value={viewData.C_amount}
                      readOnly
                      className="bg-gray-50"
                      placeholder="C amount"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-600">Total Extent as per Approval Efficiency</Label>
                    <div className="relative">
                      <Input
                        value={viewData.C_efficiency}
                        readOnly
                        className="bg-green-100 border-green-300 text-green-800 font-semibold"
                        placeholder="Efficiency %"
                      />
                      <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-green-600 font-semibold">%</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* I - Total Gift Area */}
            <Card>
              <CardHeader className="bg-purple-50">
                <CardTitle className="text-purple-700">Total Gift Area</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <Label className="text-gray-600">Less: For Road</Label>
                    <Input
                      value={formData.D}
                      readOnly
                      className="bg-gray-50"
                      placeholder="Input D value"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-600">Less: For PP1</Label>
                    <Input
                      value={formData.E}
                      readOnly
                      className="bg-gray-50"
                      placeholder="Input E value"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-600">Less: PP2</Label>
                    <Input
                      value={formData.F}
                      readOnly
                      className="bg-gray-50"
                      placeholder="Input F value"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-600">Less: EB</Label>
                    <Input
                      value={formData.G}
                      readOnly
                      className="bg-gray-50"
                      placeholder="Input G value"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-600">Less: Panchayat</Label>
                    <Input
                      value={formData.H}
                      readOnly
                      className="bg-gray-50"
                      placeholder="Input H value"
                    />
                  </div>
                  <div className="space-y-2">
                  {/* otal Gift Area (D + E + F + G + H) */}
                    <Label className="text-gray-600">Total Gift Area</Label>
                    <Input
                      value={viewData.I}
                      readOnly
                      className="bg-gray-50"
                      placeholder="Calculated I value"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-600">Total Gift Area Amount</Label>
                    <Input
                      value={viewData.I_amount}
                      readOnly
                      className="bg-gray-50"
                      placeholder="I amount"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-600">Total Gift Area Efficiency</Label>
                    <div className="relative">
                      <Input
                        value={viewData.I_efficiency}
                        readOnly
                        className="bg-green-100 border-green-300 text-green-800 font-semibold"
                        placeholder="Efficiency %"
                      />
                      <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-green-600 font-semibold">%</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* J - Total Available Area */}
            <Card>
              <CardHeader className="bg-green-50">
                <CardTitle className="text-green-700">Total Available Area</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label className="text-gray-600">Total Available Area (C - I)</Label>
                    <Input
                      value={viewData.J}
                      readOnly
                      className="bg-gray-50"
                      placeholder="Calculated J value"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-600">Total Available Area Amount</Label>
                    <Input
                      value={viewData.J_amount}
                      readOnly
                      className="bg-gray-50"
                      placeholder="J amount"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-600">Total Available Area Efficiency</Label>
                    <div className="relative">
                      <Input
                        value={viewData.J_efficiency}
                        readOnly
                        className="bg-green-100 border-green-300 text-green-800 font-semibold"
                        placeholder="Efficiency %"
                      />
                      <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-green-600 font-semibold">%</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* N - Total Other Wastage Area */}
            <Card>
              <CardHeader className="bg-indigo-50">
                <CardTitle className="text-indigo-700">Total Other Wastage Area</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <Label className="text-gray-600">Less: Canal set back</Label>
                    <Input
                      value={formData.K}
                      readOnly
                      className="bg-gray-50"
                      placeholder="Input K value"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-600">Less: Storm Water Drain</Label>
                    <Input
                      value={formData.L}
                      readOnly
                      className="bg-gray-50"
                      placeholder="Input L value"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-600">Less: Others</Label>
                    <Input
                      value={formData.M}
                      readOnly
                      className="bg-gray-50"
                      placeholder="Input M value"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-600">Total Other wastage Area </Label>
                    <Input
                      value={viewData.N}
                      readOnly
                      className="bg-gray-50"
                      placeholder="Calculated N value"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-600">Total Other Wastage Area Amount</Label>
                    <Input
                      value={viewData.N_amount}
                      readOnly
                      className="bg-gray-50"
                      placeholder="N amount"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-600">Total Other Wastage Area Efficiency</Label>
                    <div className="relative">
                      <Input
                        value={viewData.N_efficiency}
                        readOnly
                        className="bg-green-100 border-green-300 text-green-800 font-semibold"
                        placeholder="Efficiency %"
                      />
                      <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-green-600 font-semibold">%</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* O - Arrived Gross Saleable Area */}
            <Card>
              <CardHeader className="bg-green-50">
                <CardTitle className="text-green-700">Arrived Gross Saleable Area</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label className="text-gray-600">Arrived Gross Saleable Area (J - N)</Label>
                    <Input
                      value={viewData.O}
                      readOnly
                      className="bg-gray-50"
                      placeholder="Calculated O value"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-600">Arrived Gross Saleable Area Amount</Label>
                    <Input
                      value={viewData.O_amount}
                      readOnly
                      className="bg-gray-50"
                      placeholder="O amount"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-600">Arrived Gross Saleable Area Efficiency</Label>
                    <div className="relative">
                      <Input
                        value={viewData.O_efficiency}
                        readOnly
                        className="bg-green-100 border-green-300 text-green-800 font-semibold"
                        placeholder="Efficiency %"
                      />
                      <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-green-600 font-semibold">%</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* T - Allocated Area */}
            <Card>
              <CardHeader className="bg-indigo-50">
                <CardTitle className="text-indigo-700">Allocated Area</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                  <div className="space-y-2">
                    <Label className="text-gray-600">Less: Reserved for Next phase</Label>
                    <Input
                      value={formData.P}
                      readOnly
                      className="bg-gray-50"
                      placeholder="Input P value"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-600">Less: Owner's use</Label>
                    <Input
                      value={formData.Q}
                      readOnly
                      className="bg-gray-50"
                      placeholder="Input Q value"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-600">Less: No Development Area</Label>
                    <Input
                      value={formData.R}
                      readOnly
                      className="bg-gray-50"
                      placeholder="Input R value"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-600">Less: Future use</Label>
                    <Input
                      value={formData.S}
                      readOnly
                      className="bg-gray-50"
                      placeholder="Input S value"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-600">Allocated Area </Label>
                    <Input
                      value={viewData.T}
                      readOnly
                      className="bg-gray-50"
                      placeholder="Calculated T value"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-600">Allocated Area Amount</Label>
                    <Input
                      value={viewData.T_amount}
                      readOnly
                      className="bg-gray-50"
                      placeholder="T amount"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-600">Allocated Area Efficiency</Label>
                    <div className="relative">
                      <Input
                        value={viewData.T_efficiency}
                        readOnly
                        className="bg-green-100 border-green-300 text-green-800 font-semibold"
                        placeholder="Efficiency %"
                      />
                      <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-green-600 font-semibold">%</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            </div>
        )}

        <form onSubmit={handleSave}>
          {/* Lead Selection Card - Only show in create mode */}
          {/* {!id && (
            <Card className="border border-gray-200 mb-6">
              <CardHeader>
                <CardTitle>Select Lead</CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="leadId">Lead ID</Label>
                    <Select value={formData.leadId} onValueChange={(value) => handleInputChange('leadId', value)} disabled={isViewMode}>
                      <SelectTrigger className={isViewMode ? "bg-gray-50" : ""}>
                        <SelectValue placeholder="Select a lead" />
                      </SelectTrigger>
                      <SelectContent>
                        {console.log('Dropdown rendering - availableLeads:', availableLeads, 'loadingLeads:', loadingLeads)}
                        {loadingLeads ? (
                          <div className="p-2 text-center text-sm text-gray-500">Loading leads...</div>
                        ) : availableLeads.length > 0 ? (
                          availableLeads.map((lead) => (
                            <SelectItem key={lead._id} value={lead._id}>
                              {lead.lead_id || lead.id}
                            </SelectItem>
                          ))
                        ) : (
                          <div className="p-2 text-center text-sm text-gray-500">No leads available</div>
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="mediatorName">Mediator Name</Label>
                    <Input
                      id="mediatorName"
                      value={formData.mediatorName}
                      onChange={(e) => handleInputChange('mediatorName', e.target.value)}
                      placeholder="Auto-populated from lead selection"
                      disabled={isViewMode || !!formData.leadId}
                      className={(isViewMode || !!formData.leadId) ? "bg-gray-50" : "bg-white"}
                      readOnly={!!formData.leadId}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )} */}

          {/* Debug Display - Remove this after fixing */}
          {/* <div className="mb-4 p-4 bg-yellow-100 border border-yellow-300 rounded">
            <h3 className="font-bold text-sm">Debug - FormData Values:</h3>
            <p className="text-xs">A: {formData.A} | Unit: {formData.unit} | Amount: {formData.A_amount}</p>
            <p className="text-xs">B: {formData.B} | D: {formData.D} | E: {formData.E}</p>
          </div> */}

          {/* Debug Display for ViewMode - Remove this after fixing */}
          {/* {isViewMode && (
            <div className="mb-4 p-4 bg-blue-100 border border-blue-300 rounded">
              <h3 className="font-bold text-sm">Debug - ViewData Amounts:</h3>
              <p className="text-xs">A_amount: {viewData.A_amount} | B_amount: {viewData.B_amount}</p>
              <p className="text-xs">C_amount: {viewData.C_amount} | I_amount: {viewData.I_amount}</p>
            </div>
          )} */}

          {/* Total Extent Card */}
          {!isViewMode && (
          <Card className="border border-gray-200 mb-6">
            <CardHeader>
              <CardTitle className="text-indigo-500">Total Extent (as per deed)</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="A">Total Extent as per Deed</Label>
                  <Input
                    id="A"
                    type="number"
                    value={formData.A}
                    onChange={(e) => handleInputChange('A', e.target.value)}
                    placeholder="Enter total extent"
                    disabled={isViewMode}
                    className={isViewMode ? "bg-gray-50" : "bg-white"}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="unit">Unit</Label>
                  <Select value={formData.unit} onValueChange={(value) => handleInputChange('unit', value)} disabled={isViewMode}>
                    <SelectTrigger className={isViewMode ? "bg-white border border-slate-300 focus:ring-2 focus:ring-indigo-500" : ""}>
                      <SelectValue placeholder="Select unit" />
                    </SelectTrigger>
                    <SelectContent className="bg-white border border-slate-200 shadow-md">
                      <SelectItem value="sqft">Square Feet (sqft)</SelectItem>
                      <SelectItem value="cents">Cents</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="A_amount">Amount</Label>
                  <Input
                    id="A_amount"
                    type="number"
                    value={formData.A_amount}
                    onChange={(e) => handleInputChange('A_amount', e.target.value)}
                    placeholder="Enter amount"
                    disabled={isViewMode}
                    className={isViewMode ? "bg-gray-50" : "bg-white"}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
          )}

          {/* Deductions Card */}
          {!isViewMode && (
          <Card className="border border-gray-200 mb-6">
            <CardHeader>
              <CardTitle className="text-indigo-500" >Deductions</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="B">Less: Adjustment - Unavailability of Patta/FMB/Site Area</Label>
                  <Input
                    id="B"
                    type="number"
                    value={formData.B}
                    onChange={(e) => handleInputChange('B', e.target.value)}
                    placeholder="Enter adjustment area"
                    disabled={isViewMode}
                    className={isViewMode ? "bg-gray-50" : "bg-white"}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="D">Less: For Road</Label>
                  <Input
                    id="D"
                    type="number"
                    value={formData.D}
                    onChange={(e) => handleInputChange('D', e.target.value)}
                    placeholder="Enter road area"
                    disabled={isViewMode}
                    className={isViewMode ? "bg-gray-50" : "bg-white"}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="E">Less: For PP1</Label>
                  <Input
                    id="E"
                    type="number"
                    value={formData.E}
                    onChange={(e) => handleInputChange('E', e.target.value)}
                    placeholder="Enter PP1 area"
                    disabled={isViewMode}
                    className={isViewMode ? "bg-gray-50" : "bg-white"}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="F">Less: PP2</Label>
                  <Input
                    id="F"
                    type="number"
                    value={formData.F}
                    onChange={(e) => handleInputChange('F', e.target.value)}
                    placeholder="Enter PP2 area"
                    disabled={isViewMode}
                    className={isViewMode ? "bg-gray-50" : "bg-white"}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="G">Less: EB</Label>
                  <Input
                    id="G"
                    type="number"
                    value={formData.G}
                    onChange={(e) => handleInputChange('G', e.target.value)}
                    placeholder="Enter EB area"
                    disabled={isViewMode}
                    className={isViewMode ? "bg-gray-50" : "bg-white"}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="H">Less: Panchayat</Label>
                  <Input
                    id="H"
                    type="number"
                    value={formData.H}
                    onChange={(e) => handleInputChange('H', e.target.value)}
                    placeholder="Enter panchayat area"
                    disabled={isViewMode}
                    className={isViewMode ? "bg-gray-50" : "bg-white"}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="K">Less: Canal set back</Label>
                  <Input
                    id="K"
                    type="number"
                    value={formData.K}
                    onChange={(e) => handleInputChange('K', e.target.value)}
                    placeholder="Enter canal set back area"
                    disabled={isViewMode}
                    className={isViewMode ? "bg-gray-50" : "bg-white"}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="L">Less: Storm Water Drain</Label>
                  <Input
                    id="L"
                    type="number"
                    value={formData.L}
                    onChange={(e) => handleInputChange('L', e.target.value)}
                    placeholder="Enter storm water drain area"
                    disabled={isViewMode}
                    className={isViewMode ? "bg-gray-50" : "bg-white"}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="M">Less: Others</Label>
                  <Input
                    id="M"
                    type="number"
                    value={formData.M}
                    onChange={(e) => handleInputChange('M', e.target.value)}
                    placeholder="Enter others area"
                    disabled={isViewMode}
                    className={isViewMode ? "bg-gray-50" : "bg-white"}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="P">Less: Reserved for Next phase</Label>
                  <Input
                    id="P"
                    type="number"
                    value={formData.P}
                    onChange={(e) => handleInputChange('P', e.target.value)}
                    placeholder="Enter reserved for next phase area"
                    disabled={isViewMode}
                    className={isViewMode ? "bg-gray-50" : "bg-white"}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="Q">Less: Owner's use</Label>
                  <Input
                    id="Q"
                    type="number"
                    value={formData.Q}
                    onChange={(e) => handleInputChange('Q', e.target.value)}
                    placeholder="Enter owner's use area"
                    disabled={isViewMode}
                    className={isViewMode ? "bg-gray-50" : "bg-white"}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="R">Less: No Development Area</Label>
                  <Input
                    id="R"
                    type="number"
                    value={formData.R}
                    onChange={(e) => handleInputChange('R', e.target.value)}
                    placeholder="Enter no development area"
                    disabled={isViewMode}
                    className={isViewMode ? "bg-gray-50" : "bg-white"}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="S">Less: Future use</Label>
                  <Input
                    id="S"
                    type="number"
                    value={formData.S}
                    onChange={(e) => handleInputChange('S', e.target.value)}
                    placeholder="Enter future use area"
                    disabled={isViewMode}
                    className={isViewMode ? "bg-gray-50" : "bg-white"}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
          )}

          {/* Action Buttons */}
          {!isViewMode && (
            <div className="flex justify-end space-x-4 pt-6 border-t">
              <Button
                type="button"
                onClick={handleBack}
                variant="outline"
                size="lg"
                className="bg-white border-gray-300 w-full sm:w-auto"
                disabled={saving}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="lg"
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 shadow-lg"
                disabled={saving}
              >
                {saving ? (id ? 'Saving...' : 'Creating...') : (id ? 'Save ' : 'Create ')}
              </Button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default FinalReportPage;
