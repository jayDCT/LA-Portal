import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import toast from 'react-hot-toast';

const FinalReportPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  
  // Check if we're in view mode (no edit parameter)
  const isViewMode = !window.location.pathname.includes('/edit');

  const [formData, setFormData] = useState({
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

  // View mode fields (calculated values)
  const [viewData, setViewData] = useState({
    totalExtent: '',
    totalGiftArea: '',
    totalAvailableArea: '',
    totalOtherWastageArea: '',
    arrivedGrossSaleableArea: '',
    allocatedArea: '',
    netSaleableArea: ''
  });

  const handleInputChange = (field, value) => {
    // Only allow changes if not in view mode
    if (!isViewMode) {
      setFormData(prev => ({
        ...prev,
        [field]: value
      }));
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

      // Update the lead
      await fetch(`/api/leads/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          finalReportInput
        })
      });

      toast.success('Final report saved successfully!');
      navigate('/pages/reports');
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
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-xl sm:text-2xl font-semibold text-indigo-700">View Report</h1>
          <Button
            onClick={handleBack}
            variant="outline"
            className="text-gray-700"
          >
            ← Back to Reports
          </Button>
        </div>

        {/* View Mode Fields */}
        <div className="mb-6">
          <Card>
            <CardHeader>
              <CardTitle>Calculated Areas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Total Extent as per Approval</Label>
                  <Input
                    value={viewData.totalExtent}
                    readOnly
                    className="bg-gray-50"
                    placeholder="Calculated total extent"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Total Gift Area</Label>
                  <Input
                    value={viewData.totalGiftArea}
                    readOnly
                    className="bg-gray-50"
                    placeholder="Calculated gift area"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Total Available Area</Label>
                  <Input
                    value={viewData.totalAvailableArea}
                    readOnly
                    className="bg-gray-50"
                    placeholder="Calculated available area"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Total Other Wastage Area</Label>
                  <Input
                    value={viewData.totalOtherWastageArea}
                    readOnly
                    className="bg-gray-50"
                    placeholder="Calculated wastage area"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Arrived Gross Saleable Area</Label>
                  <Input
                    value={viewData.arrivedGrossSaleableArea}
                    readOnly
                    className="bg-gray-50"
                    placeholder="Calculated gross saleable area"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Allocated Area</Label>
                  <Input
                    value={viewData.allocatedArea}
                    readOnly
                    className="bg-gray-50"
                    placeholder="Calculated allocated area"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Net Saleable Area</Label>
                  <Input
                    value={viewData.netSaleableArea}
                    readOnly
                    className="bg-gray-50"
                    placeholder="Calculated net saleable area"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <form onSubmit={handleSave}>
          {/* Total Extent Card */}
          <Card className="border border-gray-200 mb-6">
            <CardHeader>
              <CardTitle>Total Extent (as per deed)</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="A">Total Extent</Label>
                  <Input
                    id="A"
                    type="number"
                    value={formData.A}
                    onChange={(e) => handleInputChange('A', e.target.value)}
                    placeholder="Enter total extent"
                    disabled={isViewMode}
                    className="bg-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="unit">Unit</Label>
                  <Select value={formData.unit} onValueChange={(value) => handleInputChange('unit', value)} disabled={isViewMode}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select unit" />
                    </SelectTrigger>
                    <SelectContent>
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
                    className="bg-white"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Deductions Card */}
          <Card className="border border-gray-200 mb-6">
            <CardHeader>
              <CardTitle>Deductions</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="B">Adjustment - Unavailability of Patta/FMB/Site Area</Label>
                  <Input
                    id="B"
                    type="number"
                    value={formData.B}
                    onChange={(e) => handleInputChange('B', e.target.value)}
                    placeholder="Enter adjustment area"
                    disabled={isViewMode}
                    className="bg-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="D">Road</Label>
                  <Input
                    id="D"
                    type="number"
                    value={formData.D}
                    onChange={(e) => handleInputChange('D', e.target.value)}
                    placeholder="Enter road area"
                    disabled={isViewMode}
                    className="bg-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="E">PP1</Label>
                  <Input
                    id="E"
                    type="number"
                    value={formData.E}
                    onChange={(e) => handleInputChange('E', e.target.value)}
                    placeholder="Enter PP1 area"
                    disabled={isViewMode}
                    className="bg-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="F">PP2</Label>
                  <Input
                    id="F"
                    type="number"
                    value={formData.F}
                    onChange={(e) => handleInputChange('F', e.target.value)}
                    placeholder="Enter PP2 area"
                    disabled={isViewMode}
                    className="bg-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="G">EB</Label>
                  <Input
                    id="G"
                    type="number"
                    value={formData.G}
                    onChange={(e) => handleInputChange('G', e.target.value)}
                    placeholder="Enter EB area"
                    disabled={isViewMode}
                    className="bg-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="H">Panchayat</Label>
                  <Input
                    id="H"
                    type="number"
                    value={formData.H}
                    onChange={(e) => handleInputChange('H', e.target.value)}
                    placeholder="Enter panchayat area"
                    disabled={isViewMode}
                    className="bg-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="K">Canal set back</Label>
                  <Input
                    id="K"
                    type="number"
                    value={formData.K}
                    onChange={(e) => handleInputChange('K', e.target.value)}
                    placeholder="Enter canal set back area"
                    disabled={isViewMode}
                    className="bg-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="L">Storm Water Drain</Label>
                  <Input
                    id="L"
                    type="number"
                    value={formData.L}
                    onChange={(e) => handleInputChange('L', e.target.value)}
                    placeholder="Enter storm water drain area"
                    disabled={isViewMode}
                    className="bg-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="M">Others</Label>
                  <Input
                    id="M"
                    type="number"
                    value={formData.M}
                    onChange={(e) => handleInputChange('M', e.target.value)}
                    placeholder="Enter others area"
                    disabled={isViewMode}
                    className="bg-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="P">Reserved for Next phase</Label>
                  <Input
                    id="P"
                    type="number"
                    value={formData.P}
                    onChange={(e) => handleInputChange('P', e.target.value)}
                    placeholder="Enter reserved for next phase area"
                    disabled={isViewMode}
                    className="bg-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="Q">Owner's use</Label>
                  <Input
                    id="Q"
                    type="number"
                    value={formData.Q}
                    onChange={(e) => handleInputChange('Q', e.target.value)}
                    placeholder="Enter owner's use area"
                    disabled={isViewMode}
                    className="bg-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="R">No Development Area</Label>
                  <Input
                    id="R"
                    type="number"
                    value={formData.R}
                    onChange={(e) => handleInputChange('R', e.target.value)}
                    placeholder="Enter no development area"
                    disabled={isViewMode}
                    className="bg-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="S">Future use</Label>
                  <Input
                    id="S"
                    type="number"
                    value={formData.S}
                    onChange={(e) => handleInputChange('S', e.target.value)}
                    placeholder="Enter future use area"
                    disabled={isViewMode}
                    className="bg-white"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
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
              {saving ? 'Saving...' : 'Save Final Report'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FinalReportPage;
