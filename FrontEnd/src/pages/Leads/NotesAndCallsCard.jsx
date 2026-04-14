// Notes and Calls Card Component
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { useState, useEffect, useMemo } from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { leadsAPI } from "../../services/api.js"
import { useMaster } from "@/context/Mastercontext"

// Helper to check if a date is today
const isToday = (dateString) => {
  if (!dateString) return false;
  const date = new Date(dateString);
  const today = new Date();
  return date.toDateString() === today.toDateString();
};

// Helper to get current time values
const getCurrentTimeValues = () => {
  const now = new Date();
  let hours = now.getHours();
  const minutes = now.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12;
  return { hours, minutes, ampm };
};

// Convert 12h to 24h format
const to24Hour = (hours, ampm) => {
  let h = parseInt(hours, 10);
  if (ampm === 'PM' && h !== 12) h += 12;
  if (ampm === 'AM' && h === 12) h = 0;
  return h;
};

// Format time to HH:MM
const formatTime = (hours, minutes, ampm) => {
  const h = to24Hour(hours, ampm);
  return `${String(h).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
};

export function NotesAndCallsCard({
  formData,
  viewMode,
  errors,
  calls,
  handleChange,
  handleCallChange,
  leadId,
  onNoteInsert
}) {
  // State to track current time for validation
  const [currentTime, setCurrentTime] = useState(getCurrentTimeValues());
  const [timeError, setTimeError] = useState("");
  const [isInsertingNote, setIsInsertingNote] = useState(false);
  
  // Get notes categories from MasterContext
  const { masters, loading } = useMaster();

  // Function to handle individual note insertion
  const handleInsertIndividualNote = async () => {
    if (!formData.callNotes?.trim()) {
      alert("Please enter a note before inserting");
      return;
    }

    setIsInsertingNote(true);
    try {
      // Get current user information
      const userData = localStorage.getItem('user') || sessionStorage.getItem('user');
      let currentUser = { user_id: '', name: '', role: '' };
      
      if (userData) {
        try {
          const parsed = JSON.parse(userData);
          currentUser = {
            user_id: parsed._id || parsed.user_id || parsed.id,
            name: parsed.name || 'Unknown User',
            role: parsed.role || ''
          };
        } catch (e) {
          console.error('Error parsing user data:', e);
        }
      }

      const result = await leadsAPI.insertIndividualNote({
        leadId: leadId,
        note: formData.callNotes,
        callDate: formData.callDate || new Date().toISOString().split('T')[0],
        callTime: formData.callTime || '',
        leadCategory: formData.leadCategory || 'Call Notes',
        name: currentUser.name,
        userId: currentUser.user_id,
        userRole: currentUser.role
      });
      
      if (result.success) {
        // Clear the notes input after successful insertion
        handleCallChange("note", "");
        // Notify parent component to refresh calls
        if (onNoteInsert) {
          onNoteInsert(result.data);
        }
        alert("Note inserted successfully!");
      } else {
        alert(result.message || "Failed to insert note");
      }
    } catch (error) {
      console.error('Error inserting individual note:', error);
      alert("Error inserting note. Please try again.");
    } finally {
      setIsInsertingNote(false);
    }
  };
  
  // Parse formData.callTime into components
  const parseTime = (timeString) => {
    if (!timeString) return { hours: "12", minutes: "00", ampm: "AM" };
    const [h, m] = timeString.split(':').map(Number);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const hours = h % 12 || 12;
    return { hours: String(hours), minutes: String(m).padStart(2, '0'), ampm };
  };
  
  const timeComponents = useMemo(() => parseTime(formData.callTime), [formData.callTime]);
  
  // Update current time every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(getCurrentTimeValues());
    }, 60000);
    return () => clearInterval(interval);
  }, []);
  
  // Get max date (today) in YYYY-MM-DD format
  const maxDate = new Date().toISOString().split('T')[0];
  
  // Check if a time is in the future (for today only)
  const isFutureTime = (hours, minutes, ampm) => {
    if (!isToday(formData.callDate)) return false;
    const selectedHour24 = to24Hour(hours, ampm);
    const currentHour24 = to24Hour(currentTime.hours, currentTime.ampm);
    
    if (selectedHour24 > currentHour24) return true;
    if (selectedHour24 === currentHour24 && parseInt(minutes) > currentTime.minutes) return true;
    return false;
  };
  
  // Handle time component changes
  const handleTimeChange = (component, value) => {
    const newComponents = { ...timeComponents, [component]: value };
    
    // Check if new time is in the future
    if (isFutureTime(newComponents.hours, newComponents.minutes, newComponents.ampm)) {
      setTimeError("Cannot select future time");
      return;
    }
    
    setTimeError("");
    const timeString = formatTime(newComponents.hours, newComponents.minutes, newComponents.ampm);
    handleCallChange("callTime", timeString);
  };
  return (
    <Card className="border-0 shadow-md bg-white mt-8 mb-8">
      <CardHeader>
        <CardTitle className="text-xl text-gray-800">Notes & Calls</CardTitle>
        <CardDescription>Additional notes and call history</CardDescription>
         <div className="space-y-4 flex justify-end">
            {!viewMode && leadId && (
                <Button
                  onClick={handleInsertIndividualNote}
                  disabled={isInsertingNote || !formData.callNotes?.trim()}
                  size="sm"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 h-8"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  {isInsertingNote ? "Inserting..." : "Insert Note"}
                </Button>
              )}
            </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Calls Section */}
       
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                    value={formData.callDate || ""}
                      // value= {""}
                    onChange={(e) => {
                      const selectedDate = e.target.value;
                      // Clear time if date is today and time is in future
                      if (isToday(selectedDate) && formData.callTime) {
                        const [hours, minutes] = formData.callTime.split(':').map(Number);
                        const selectedDateTime = new Date();
                        selectedDateTime.setHours(hours || 0, minutes || 0, 0, 0);
                        if (selectedDateTime > new Date()) {
                          handleCallChange("callTime", "");
                        }
                      }
                      handleCallChange("callDate", selectedDate);
                    }}
                    max={maxDate}
                    className={`bg-gray-50/50 ${errors.callDate ? "border-red-500" : ""}`}
                    style={{
                      // Additional styling for disabled future dates in calendar
                      colorScheme: "light"
                    }}
                  />
                  <style>{`
                    input[type="date"]::-webkit-calendar-picker-indicator {
                      filter: invert(0.4);
                      cursor: pointer;
                    }
                    input[type="date"]:invalid {
                      color: #9ca3af;
                    }
                  `}</style>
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
                <div className={`flex gap-2 ${!formData.callDate ? "opacity-50" : ""}`}>
                  {/* Hours Dropdown */}
                  <Select
                    value={timeComponents.hours}
                    // value= {""}
                    onValueChange={(value) => handleTimeChange("hours", value)}
                    disabled={!formData.callDate}
                  >
                    <SelectTrigger className="w-[70px] bg-gray-50/50">
                      <SelectValue placeholder="HH" />
                    </SelectTrigger>
                    <SelectContent className="max-h-[200px] overflow-y-auto bg-white">
                      {Array.from({ length: 12 }, (_, i) => i + 1).map((hour) => {
                        const hourStr = String(hour);
                        const isDisabled = isFutureTime(hourStr, timeComponents.minutes, timeComponents.ampm);
                        return (
                          <SelectItem 
                            key={hour} 
                            value={hourStr}
                            disabled={isDisabled}
                            className={isDisabled ? "opacity-40 cursor-not-allowed" : ""}
                          >
                            {hourStr}
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                  
                  <span className="flex items-center text-gray-400">:</span>
                  
                  {/* Minutes Dropdown */}
                  <Select
                    value={timeComponents.minutes}
                      // value= {""}
                    onValueChange={(value) => handleTimeChange("minutes", value)}
                    disabled={!formData.callDate}
                  >
                    <SelectTrigger className="w-[70px] bg-gray-50/50">
                      <SelectValue placeholder="MM" />
                    </SelectTrigger>
                    <SelectContent className="max-h-[200px] overflow-y-auto bg-white">
                      {Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0')).map((minute) => {
                        const isDisabled = isFutureTime(timeComponents.hours, minute, timeComponents.ampm);
                        return (
                          <SelectItem 
                            key={minute} 
                            value={minute}
                            disabled={isDisabled}
                            className={isDisabled ? "opacity-40 cursor-not-allowed" : ""}
                          >
                            {minute}
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                  
                  {/* AM/PM Dropdown */}
                  <Select
                    // value= {""}
                    value={timeComponents.ampm}
                    onValueChange={(value) => handleTimeChange("ampm", value)}
                    disabled={!formData.callDate}
                  >
                    <SelectTrigger className="w-[70px] bg-gray-50/50">
                      <SelectValue placeholder="AM/PM" />
                    </SelectTrigger>
                    <SelectContent className="max-h-[200px] overflow-y-auto bg-white">
                      {['AM', 'PM'].map((ampm) => {
                        const isDisabled = isFutureTime(timeComponents.hours, timeComponents.minutes, ampm);
                        return (
                          <SelectItem 
                            key={ampm} 
                            value={ampm}
                            disabled={isDisabled}
                            className={isDisabled ? "opacity-40 cursor-not-allowed" : ""}
                          >
                            {ampm}
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </div>
              )}
              {timeError && (
                <p className="text-red-500 text-xs mt-1">{timeError}</p>
              )}
              {!formData.callDate && !viewMode && (
                <p className="text-gray-400 text-xs mt-1">Please select a date first</p>
              )}
            </div>
            <div className="space-y-2 ">
          <Label className="text-gray-600">Notes Category</Label>
          {viewMode ? (
            <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
              {formData.leadCategory || "-"}
            </div>
          ) : (
            <Select
              value={formData.leadCategory || ""}
              onValueChange={(value) => handleChange("leadCategory", value)}
            >
              <SelectTrigger className="w-full bg-gray-50/50">
                <SelectValue placeholder="Select Notes category" />
              </SelectTrigger>
              <SelectContent className="bg-white">
                {loading?.notesCategories ? (
                  <SelectItem value="" disabled>Loading...</SelectItem>
                ) : masters?.notesCategories && masters.notesCategories.length > 0 ? (
                  masters.notesCategories.map((category) => (
                    <SelectItem key={category.id} value={category.name}>
                      {category.name}
                    </SelectItem>
                  ))
                ) : (
                  <>
                    <SelectItem value="General">General</SelectItem>
                    <SelectItem value="Call Notes">Call Notes</SelectItem>
                  </>
                )}
              </SelectContent>
            </Select>
          )}
        </div>
          </div>
     
          <div className="space-y-2 mt-4">
            <div className="flex justify-between items-center">
              <Label className="text-gray-600">Call Notes</Label>
            
            {viewMode ? (
              <div className="p-2 bg-gray-50 border border-gray-200 rounded-md text-gray-800 min-h-[40px] flex items-center">
                {calls?.length > 0 ? (calls[0].note || "-") : (formData.callNotes || "-")}
              </div>
            ) : (
              <Input
                type="text"
                value={formData.callNotes || ""}
                onChange={(e) => handleCallChange("note", e.target.value)}
                placeholder="Enter call notes..."
                className="bg-gray-50/50 resize-y"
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
              value={formData.remark || ""}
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
