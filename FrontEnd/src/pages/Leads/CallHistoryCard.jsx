// Call History Card Component - Chat Style
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function CallHistoryCard({ calls, getCurrentUserInfo, data }) {
  return (
    <Card className="max-h-[40vh] border-0 bg-white shadow-sm">
      <CardHeader className="bg-white text-indigo-700 rounded-t-lg py-3">
        <CardTitle className="text-md font-medium flex items-center gap-2">
          <div className="w-2 h-2 bg-blue-300 rounded-full animate-pulse"></div>
          Call History
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="h-[32vh] overflow-y-auto bg-gradient-to-b from-gray-50 to-white">
          {calls?.length > 0 ? (
            <div className="p-2 space-y-1">
              {[...calls].reverse().map((call, idx) => {
                const isCurrentUser = call.name === getCurrentUserInfo()?.name;
                let callDateTime;
                if (call.callDate && call.callTime) {
                  const datePart = new Date(call.callDate);
                  const timePart = call.callTime.split(':');
                  if (!isNaN(datePart.getTime()) && timePart.length >= 2) {
                    callDateTime = new Date(
                      datePart.getFullYear(),
                      datePart.getMonth(),
                      datePart.getDate(),
                      parseInt(timePart[0]) || 0,
                      parseInt(timePart[1]) || 0,
                      parseInt(timePart[2]) || 0
                    );
                  } else {
                    callDateTime = new Date(call.created_at || call.createdAt);
                  }
                } else {
                  callDateTime = new Date(call.created_at || call.createdAt);
                }
                const callDate = callDateTime;
                const today = new Date();
                const yesterday = new Date(today);
                yesterday.setDate(yesterday.getDate() - 1);
                
                let dateLabel = callDate.toLocaleDateString();
                if (callDate.toDateString() === today.toDateString()) {
                  dateLabel = "Today";
                } else if (callDate.toDateString() === yesterday.toDateString()) {
                  dateLabel = "Yesterday";
                }
                
                return (
                  <div key={idx} className="space-y-1">
                    {/* Date separator */}
                    {(idx === 0 || new Date(calls[calls.length - 1 - idx].created_at || calls[calls.length - 1 - idx].createdAt).toDateString() !== callDate.toDateString()) && (
                      <div className="flex items-center justify-center my-1">
                        <div className="bg-gray-200 text-gray-600 text-xs px-2 py-0.5 rounded-full">
                          {dateLabel}
                        </div>
                      </div>
                    )}
                    
                    {/* Chat bubble */}
                    <div className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'} mb-1`}>
                      <div className={`max-w-[70%] ${isCurrentUser ? 'order-2' : 'order-1'}`}>
                        {/* User info */}
                        {!isCurrentUser && (
                          <div className="flex items-center gap-1 mb-0.5 px-1">
                            <div className="w-5 h-5 bg-gradient-to-br from-indigo-400 to-indigo-600 rounded-full flex items-center justify-center text-white text-xs font-medium">
                              {(call.name || call.role || 'U').charAt(0).toUpperCase()}
                            </div>
                            <span className="text-xs text-gray-600 font-medium">
                              {call.name && call.role ? `${call.name} (${call.role})` : call.role || 'Unknown'}
                            </span>
                          </div>
                        )}
                        
                        {/* Message bubble */}
                        <div className={`relative px-3 py-1.5 rounded-2xl ${
                          isCurrentUser 
                            ? 'bg-indigo-500 text-white rounded-br-sm' 
                            : 'bg-gray-100 text-gray-800 rounded-bl-sm'
                        } shadow-sm`}>
                          {/* Call note */}
                          {call.note ? (
                            <p className="text-sm break-words">{call.note}</p>
                          ) : (
                            <p className="text-sm italic opacity-70">No notes recorded</p>
                          )}
                          
                          {/* Timestamp */}
                          <div className={`flex items-center justify-end gap-1 mt-1 text-xs ${
                            isCurrentUser ? 'text-blue-100' : 'text-gray-500'
                          }`}>
                            <span>{callDate.toLocaleTimeString('en-US', { 
                              hour: '2-digit', 
                              minute: '2-digit',
                              hour12: true 
                            })}</span>
                            {isCurrentUser && (
                              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                            )}
                          </div>
                          
                          {/* Tail for chat bubble */}
                          <div className={`absolute bottom-0 w-3 h-3 ${
                            isCurrentUser 
                              ? 'bg-indigo-500 right-0 transform translate-x-1 translate-y-1 rotate-45' 
                              : 'bg-gray-100 left-0 transform -translate-x-1 translate-y-1 rotate-45'
                          }`}></div>
                        </div>
                      </div> 
                        
                      {/* Current user label */}
                      {isCurrentUser && (
                        <div className="flex items-center justify-end gap-2 mt-1 px-1">
                          <span className="text-xs text-indigo-600 font-medium">You</span>
                          <div className="w-6 h-6 bg-gradient-to-br from-indigo-400 to-indigo-600 rounded-full flex items-center justify-center text-white text-xs font-medium">
                            {(getCurrentUserInfo()?.name || 'U').charAt(0).toUpperCase()}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-gray-400 p-8">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
              </div>
              <div className="text-center">
                <div className="text-lg font-medium mb-2 text-gray-600">
                  {data ? "No call history available" : "New lead - No calls yet"}
                </div>
                <div className="text-sm text-gray-400">
                  {data ? "This lead has no recorded calls" : "Start making calls to see them here"}
                </div>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
