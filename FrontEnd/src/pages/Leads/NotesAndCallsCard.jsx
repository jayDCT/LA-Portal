// Notes and Calls Card Component
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"

export function NotesAndCallsCard({
  formData,
  viewMode,
  errors,
  calls,
  handleChange,
  handleCallChange
}) {
  return (
    <Card className="border-0 shadow-md bg-white mt-8 mb-8">
      <CardHeader>
        <CardTitle className="text-xl text-gray-800">Notes & Calls</CardTitle>
        <CardDescription>Additional notes and call history</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Calls Section */}
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-gray-600">Call Date</Label>
              {viewMode ? (
                <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                  {calls?.length > 0 ?
                    new Date(calls[0].created_at || calls[0].createdAt).toLocaleDateString('en-GB', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric'
                    }) :
                    (formData.callDate ? String(formData.callDate).slice(0, 10) : "-")
                  }
                </div>
              ) : (
                <div>
                  <Input
                    type="date"
                    value={formData.calls?.length > 0 && formData.calls[0].callDate ? String(formData.calls[0].callDate).slice(0, 10) : (formData.callDate ? String(formData.callDate).slice(0, 10) : "")}
                    onChange={(e) => handleCallChange("callDate", e.target.value)}
                    className={`bg-gray-50/50 ${errors.callDate ? "border-red-500" : ""}`}
                    max={new Date().toISOString().split('T')[0]}
                  />
                  {errors.callDate && (
                    <p className="text-red-500 text-xs mt-1">{errors.callDate}</p>
                  )}
                </div>
              )}
            </div>
            <div className="space-y-2">
              <Label className="text-gray-600">Call Time</Label>
              {viewMode ? (
                <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                  {calls?.length > 0 ?
                    new Date(calls[0].created_at || calls[0].createdAt).toLocaleTimeString() :
                    (formData.callTime || "-")
                  }
                </div>
              ) : (
                <div>
                  <Input
                    type="time"
                    value={formData.calls?.length > 0 && formData.calls[0].callTime ? formData.calls[0].callTime : (formData.callTime || "")}
                    onChange={(e) => {
                      const callDateValue = formData.calls?.length > 0 && formData.calls[0].callDate ? formData.calls[0].callDate : formData.callDate;
                      const selectedTime = e.target.value;
                      
                      if (callDateValue && selectedTime) {
                        const selectedDate = new Date(callDateValue);
                        const today = new Date();
                        
                        if (selectedDate.toDateString() === today.toDateString()) {
                          const [hours, minutes] = selectedTime.split(':').map(Number);
                          const selectedDateTime = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate(), hours || 0, minutes || 0);
                          
                          if (selectedDateTime > today) {
                            e.target.value = formData.callTime || "";
                            return;
                          }
                        }
                      }
                      
                      handleCallChange("callTime", e.target.value);
                    }}
                    className={`bg-gray-50/50 ${errors.callTime ? "border-red-500" : ""}`}
                    max={(() => {
                      const callDateValue = formData.calls?.length > 0 && formData.calls[0].callDate ? formData.calls[0].callDate : formData.callDate;
                      if (callDateValue) {
                        const selectedDate = new Date(callDateValue);
                        const today = new Date();
                        if (selectedDate.toDateString() === today.toDateString()) {
                          return today.toTimeString().slice(0, 5);
                        }
                      }
                      return "";
                    })()}
                  />
                  {errors.callTime && (
                    <p className="text-red-500 text-xs mt-1">{errors.callTime}</p>
                  )}
                </div>
              )}
            </div>
          </div>
          <div className="space-y-2 mt-4">
            <Label className="text-gray-600">Call Notes</Label>
            {viewMode ? (
              <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                {calls?.length > 0 ? (calls[0].note || "-") : (formData.callNotes || "-")}
              </div>
            ) : (
              <Input
                type="text"
                value={formData.calls?.length > 0 && formData.calls[0].note ? formData.calls[0].note : (formData.callNotes || "")}
                onChange={(e) => handleCallChange("note", e.target.value)}
                placeholder="Enter call notes..."
                className="bg-gray-50/50"
              />
            )}
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-gray-700 font-medium">Remark</Label>
          {viewMode ? (
            <div className="p-3 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[100px] whitespace-pre-wrap">
              {formData.remark || "-"}
            </div>
          ) : (
            <Textarea
              value={formData.remark}
              onChange={(e) => handleChange("remark", e.target.value)}
              rows={4}
              placeholder="Add any additional context here..."
              className="bg-gray-50 resize-y"
            />
          )}
        </div>
      </CardContent>
    </Card>
  )
}
