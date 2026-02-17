import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';

const FinalReportForm = ({ report, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    A: report?.finalReport?.inputs?.A || '',
    unit: report?.finalReport?.inputs?.unit || 'cents',
    A_amount: report?.finalReport?.inputs?.A_amount || '',
    B: report?.finalReport?.inputs?.B || '',
    D: report?.finalReport?.inputs?.D || '',
    E: report?.finalReport?.inputs?.E || '',
    F: report?.finalReport?.inputs?.F || '',
    G: report?.finalReport?.inputs?.G || '',
    H: report?.finalReport?.inputs?.H || '',
    K: report?.finalReport?.inputs?.K || '',
    L: report?.finalReport?.inputs?.L || '',
    M: report?.finalReport?.inputs?.M || '',
    P: report?.finalReport?.inputs?.P || '',
    Q: report?.finalReport?.inputs?.Q || '',
    R: report?.finalReport?.inputs?.R || '',
    S: report?.finalReport?.inputs?.S || ''
  });

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <Card className="border-0 shadow-md">
      <CardHeader className="flex flex-row items-center justify-between pb-4">
        <CardTitle className="text-xl font-semibold text-gray-900">Report Details</CardTitle>
        <Button
          onClick={onCancel}
          variant="outline"
          size="sm"
          className="text-gray-500 hover:text-gray-700"
        >
          ×
        </Button>
      </CardHeader>

      <CardContent className="space-y-6">
        <form onSubmit={handleSubmit}>
          {/* Total Extent Card */}
          <Card className="border border-gray-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg font-medium text-gray-800">Total Extent (as per deed)</CardTitle>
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
                    className="w-full"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="unit">Unit</Label>
                  <Select value={formData.unit} onValueChange={(value) => handleInputChange('unit', value)}>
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
                    className="w-full"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Deductions Card */}
          <Card className="border border-gray-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg font-medium text-gray-800">Deductions</CardTitle>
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
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="H">Panchayat</Label>
                  <Input
                    id="H"
                    type="number"
                    value={formData.H}
                    onChange={(e) => handleInputChange('H', e.target.value)}
                    placeholder="Enter Panchayat area"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="K">Canal set back</Label>
                  <Input
                    id="K"
                    type="number"
                    value={formData.K}
                    onChange={(e) => handleInputChange('K', e.target.value)}
                    placeholder="Enter canal area"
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
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="P">Reserved for Next phase</Label>
                  <Input
                    id="P"
                    type="number"
                    value={formData.P}
                    onChange={(e) => handleInputChange('P', e.target.value)}
                    placeholder="Enter reserved area"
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
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-4 pt-6 border-t">
            <Button
              type="button"
              onClick={onCancel}
              variant="outline"
              size="lg"
              className="bg-white border-gray-300 w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="lg"
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 shadow-lg"
            >
              Save Final Report
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default FinalReportForm;
