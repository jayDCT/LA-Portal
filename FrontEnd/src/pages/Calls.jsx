import { useState, useEffect, useMemo } from "react"
import { useSearchParams, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Search, RefreshCw, Calendar as CalendarIcon, Phone, User, Hash, FileText, MessageSquare, ChevronDown, ChevronUp, X } from "lucide-react"
import { useCalls } from "@/context/CallsContext"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { format } from "date-fns"
import { toast } from "react-hot-toast"
import { getTheme } from "@/utils/authStorage";
export default function Calls() {
    const [searchParams] = useSearchParams()
    const navigate = useNavigate()
    const dateFilter = searchParams.get("date") || ""
    const { calls: apiCalls, loading, error, fetchCalls } = useCalls()
    const [expandedNotes, setExpandedNotes] = useState(new Set())

    const calls = useMemo(() => apiCalls, [apiCalls])

    // Extract unique users from call logs
    const uniqueUsers = useMemo(() => {
        const userMap = new Map()
        calls.forEach(call => {
            const userName = call.name || call.created_by?.name || "Unknown User"
            const userId = call.userId || call.created_by?._id || userName
            
            if (!userMap.has(userId)) {
                userMap.set(userId, {
                    user_id: userId,
                    name: userName,
                    role: call.role || "user"
                })
            }
        })
        return Array.from(userMap.values())
    }, [calls])

    // Extract unique locations from calls for dropdown
    const uniqueLocations = useMemo(() => {
        const locations = new Set()
        calls.forEach(call => {
            const location = call.location || call.leadId?.location
            if (location && location.trim() !== '') {
                locations.add(location.trim())
            }
        })
        return Array.from(locations).sort()
    }, [calls])

    const toggleNoteExpansion = (callId) => {
        setExpandedNotes(prev => {
            const newSet = new Set(prev)
            if (newSet.has(callId)) {
                newSet.delete(callId)
            } else {
                newSet.add(callId)
            }
            return newSet
        })
    }

    const truncateText = (text, maxLength = 100) => {
        if (!text || text.length <= maxLength) return text
        return text.substring(0, maxLength) + "..."
    }

    const [searchTerm, setSearchTerm] = useState("")
    const [userFilter, setUserFilter] = useState("all")
    const [locationFilter, setLocationFilter] = useState("all")
    const [fromDate, setFromDate] = useState("")
    const [toDate, setToDate] = useState("")
    const [currentPage, setCurrentPage] = useState(1)
    const itemsPerPage = 10
 const theme = getTheme();
    useEffect(() => {
        const loadCalls = async () => {
            try {
                await fetchCalls()
               
            } catch (err) {
                toast.error('Failed to load calls. Please try again.')
                console.error('Error loading calls:', err)
            }
        }
        loadCalls()
    }, [fetchCalls, apiCalls.length])
    const filteredCalls = useMemo(() => {
        return calls.filter((call) => {
            const userName = call.name || call.created_by?.name || ""
            const userRole = call.role || ""
            const leadId = call.leadId?.lead_id?.toString() || "N/A"
            const matchesSearch =
                (call.note?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
                leadId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                userRole.toLowerCase().includes(searchTerm.toLowerCase())

            const matchesUser = userFilter === "all" || (call.userId === userFilter) || (call.created_by?._id === userFilter)

            const matchesLocation = locationFilter === "all" || 
                (call.location && call.location.toLowerCase() === locationFilter.toLowerCase()) ||
                (call.leadId?.location && call.leadId?.location.toLowerCase() === locationFilter.toLowerCase())

            // Date filtering from URL parameter (today/yesterday)
            let matchesUrlDate = true;
            if (dateFilter) {
                const callDateStr = call.created_at || call.createdAt;
                if (callDateStr) {
                    try {
                        const callDate = new Date(callDateStr);
                        const today = new Date();
                        today.setHours(0, 0, 0, 0);
                        const tomorrow = new Date(today);
                        tomorrow.setDate(tomorrow.getDate() + 1);
                        
                        const yesterday = new Date(today);
                        yesterday.setDate(yesterday.getDate() - 1);
                        
                        if (dateFilter === "today") {
                            matchesUrlDate = callDate >= today && callDate < tomorrow;
                        } else if (dateFilter === "yesterday") {
                            matchesUrlDate = callDate >= yesterday && callDate < today;
                        }
                    } catch (error) {
                        matchesUrlDate = false;
                    }
                } else {
                    matchesUrlDate = false;
                }
            }

            // Enhanced date filtering with better error handling
            let matchesDateFrom = true;
            let matchesDateTo = true;
            
            if (fromDate || toDate) {
                const callDateStr = call.created_at || call.createdAt;
                
                if (callDateStr) {
                    try {
                        const callDate = new Date(callDateStr);
                        
                        // Check if the date is valid
                        if (!isNaN(callDate.getTime())) {
                            if (fromDate) {
                                const fromDateObj = new Date(fromDate);
                                fromDateObj.setHours(0, 0, 0, 0); // Start of From date
                                matchesDateFrom = callDate >= fromDateObj;
                            }
                            
                            if (toDate) {
                                const toDateObj = new Date(toDate);
                                toDateObj.setHours(23, 59, 59, 999); // End of To date
                                matchesDateTo = callDate <= toDateObj;
                            }
                        } else {
                            // If call date is invalid, exclude it from date-filtered results
                            matchesDateFrom = false;
                            matchesDateTo = false;
                        }
                    } catch (error) {
                        console.error('Date parsing error:', error);
                        // If there's an error parsing dates, exclude the call
                        matchesDateFrom = false;
                        matchesDateTo = false;
                    }
                } else {
                    // If call has no date, exclude it from date-filtered results
                    matchesDateFrom = false;
                    matchesDateTo = false;
                }
            }

            return matchesSearch && matchesUser && matchesUrlDate && matchesDateFrom && matchesDateTo && matchesLocation
        })
    }, [calls, searchTerm, userFilter, locationFilter, fromDate, toDate, dateFilter])

    // Pagination logic
    const paginatedCalls = useMemo(() => {
        const startIndex = (currentPage - 1) * itemsPerPage
        const endIndex = startIndex + itemsPerPage
        return filteredCalls.slice(startIndex, endIndex)
    }, [filteredCalls, currentPage])

    const totalPages = Math.ceil(filteredCalls.length / itemsPerPage)

    const handlePageChange = (page) => {
        setCurrentPage(page)
    }

    const handlePrevPage = () => {
        setCurrentPage(prev => Math.max(prev - 1, 1))
    }

    const handleNextPage = () => {
        setCurrentPage(prev => Math.min(prev + 1, totalPages))
    }

    // Reset to page 1 when filters change
    useEffect(() => {
        setCurrentPage(1)
    }, [searchTerm, userFilter, locationFilter, fromDate, toDate])

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header Section - Same as LeadsPage */}
            <div className="bg-white border-b px-4 sm:px-8 py-3 sm:py-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between max-w-400 mx-auto gap-3 sm:gap-0">
                    <div className="w-full sm:w-auto">
                        <div className="flex items-center gap-2">
                            <h1 className="text-xl sm:text-2xl font-semibold"  style={{ color: theme }} >Calls</h1>
                            {dateFilter && (
                                <div className="flex items-center gap-1">
                                    <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
                                        {dateFilter === "today" ? "Today" : "Yesterday"} Calls
                                    </span>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => navigate("/pages/calls")}
                                        className="h-5 w-5 p-0 text-blue-600 hover:bg-blue-100"
                                        title="Clear date filter"
                                    >
                                        <X className="h-3 w-3" />
                                    </Button>
                                </div>
                            )}
                        </div>
                        <p className="text-xs sm:text-sm text-gray-500 mt-1">Call history list · Last updated today</p>
                    </div>
                    <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
                        <Button
                            variant="ghost"
                            className="text-gray-700 flex-1 sm:flex-initial text-sm sm:text-base"
                            onClick={async () => {
                                try {
                                    await fetchCalls()
                                    toast.success(`Refreshed ${apiCalls.length} calls`)
                                } catch (err) {
                                    toast.error('Failed to refresh calls')
                                    console.error('Error refreshing calls:', err)
                                }
                            }}
                            disabled={loading}
                        >
                            Refresh
                        </Button>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="px-4 sm:px-8 py-6">
                <div className="max-w-7xl mx-auto">
                    {/* Calls Table with Filters */}
                    <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                        {/* Filters Section Inside Table Card */}
                        <div className="px-4 sm:px-6 py-4 border-b">
                            <div className={`grid gap-3 ${fromDate || toDate ? 'grid-cols-1 md:grid-cols-6' : 'grid-cols-1 md:grid-cols-5'}`}>
                                <div className="space-y-2">
                                    <Label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Search</Label>
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                        <Input
                                            placeholder="Lead ID, user, message..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            className="pl-10 border-slate-200 focus:ring-indigo-500"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-xs font-semibold uppercase tracking-wider text-slate-500">User</Label>
                                    <Select value={userFilter} onValueChange={setUserFilter}>
                                        <SelectTrigger className="border-slate-200 focus:ring-indigo-500">
                                            <SelectValue placeholder="Select User" />
                                        </SelectTrigger>
                                        <SelectContent className="bg-white">
                                            <SelectItem value="all">All Users</SelectItem>
                                            {uniqueUsers.map((user) => (
                                                <SelectItem key={user.user_id} value={user.user_id}>
                                                    {user.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Location</Label>
                                    <select
                                        value={locationFilter}
                                        onChange={(e) => setLocationFilter(e.target.value)}
                                        className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                    >
                                        <option value="all">All Locations</option>
                                        {uniqueLocations.map((location) => (
                                            <option key={location} value={location}>
                                                {location}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-xs font-semibold uppercase tracking-wider text-slate-500">From Date</Label>
                                    <div className="relative">
                                        <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                        <Input
                                            type="date"
                                            value={fromDate}
                                            onChange={(e) => setFromDate(e.target.value)}
                                            className="pl-10 border-slate-200 focus:ring-indigo-500 w-full"
                                            max={toDate || new Date().toISOString().split('T')[0]}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-xs font-semibold uppercase tracking-wider text-slate-500">To Date</Label>
                                    <div className="relative">
                                        <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                        <Input
                                            type="date"
                                            value={toDate}
                                            onChange={(e) => setToDate(e.target.value)}
                                            className="pl-10 border-slate-200 focus:ring-indigo-500 w-full"
                                            min={fromDate}
                                            max={new Date().toISOString().split('T')[0]}
                                        />
                                    </div>
                                </div>

                                {(fromDate || toDate) && (
                                    <div className="space-y-2">
                                        <Label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Actions</Label>
                                        <Button 
                                            variant="outline" 
                                            size="sm" 
                                            onClick={() => {
                                                setFromDate("");
                                                setToDate("");
                                            }}
                                            className="w-full border-slate-200 text-slate-600 hover:bg-slate-50"
                                        >
                                            <X className="h-4 w-4 mr-1" />
                                            Clear Dates
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Table Content - Keep existing table structure */}
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader className="bg-slate-50">
                                    <TableRow>
                                        <TableHead className="w-[120px] font-semibold text-slate-600">Lead ID</TableHead>
                                        <TableHead className="w-[150px] font-semibold text-slate-600">User</TableHead>
                                        <TableHead className="w-[120px] font-semibold text-slate-600">Role</TableHead>
                                        <TableHead className="w-[120px] font-semibold text-slate-600">Location</TableHead>
                                        <TableHead className="font-semibold text-slate-600">Note</TableHead>
                                        <TableHead className="w-[180px] font-semibold text-slate-600">Date & Time</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {error ? (
                                        <TableRow>
                                            <TableCell colSpan={6} className="text-center py-8 text-red-500">
                                                <div className="flex flex-col items-center justify-center space-y-2">
                                                    <span>Failed to load calls. Please try again.</span>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={fetchCalls}
                                                        className="mt-2"
                                                    >
                                                        <RefreshCw className="h-4 w-4 mr-2" />
                                                        Retry
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ) : loading ? (
                                        <TableRow>
                                            <TableCell colSpan={6} className="h-48 text-center">
                                                <div className="flex flex-col items-center justify-center gap-3">
                                                    <p className="text-slate-500 font-medium">Fetching call logs...</p>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ) : filteredCalls.length > 0 ? (
                                        paginatedCalls.map((call) => (
                                            <TableRow
                                                key={call._id}
                                                className="hover:bg-slate-50/80 transition-colors border-slate-100"
                                            >
                                                <TableCell className="font-medium text-indigo-600">
                                                    <div className="flex items-center gap-2">
                                                        <Hash className="h-3 w-3" />
                                                        {call.leadId?.lead_id || "N/A"}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
                                                            <User className="h-4 w-4 text-indigo-600" />
                                                        </div>
                                                        <div className="min-w-0 flex-1">
                                                            <span className="text-slate-700 font-medium block truncate">
                                                                {call.name || call.created_by?.name || "Unknown User"}
                                                            </span>
                                                            <span className="text-xs text-slate-400 truncate block">
                                                                {call.created_by?.email || ""}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                        call.role === 'admin' ? 'bg-purple-100 text-purple-800' :
                                                        call.role === 'tele_caller' ? 'bg-blue-100 text-blue-800' :
                                                        'bg-gray-100 text-gray-800'
                                                    }`}>
                                                        {call.role || "user"}
                                                    </span>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-slate-600 font-medium">
                                                            {call.location || call.leadId?.location || "N/A"}
                                                        </span>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="max-w-[300px]">
                                                    <div className="flex items-start gap-2 py-2 px-3 bg-slate-50 rounded-lg border border-slate-100">
                                                        <MessageSquare className="h-4 w-4 text-indigo-400 mt-1 shrink-0" />
                                                        <div className="flex-1 min-w-0">
                                                            <p className="text-slate-600 text-sm whitespace-pre-wrap break-words">
                                                                {expandedNotes.has(call._id) 
                                                                    ? (call.note || "No note content")
                                                                    : truncateText(call.note || "No note content", 100)
                                                                }
                                                            </p>
                                                            {call.note && call.note.length > 100 && (
                                                                <button
                                                                    onClick={() => toggleNoteExpansion(call._id)}
                                                                    className="flex items-center gap-1 mt-1 text-xs text-indigo-600 hover:text-indigo-800 transition-colors"
                                                                >
                                                                    {expandedNotes.has(call._id) ? (
                                                                        <>
                                                                            <ChevronUp className="h-3 w-3" />
                                                                            Show less
                                                                        </>
                                                                    ) : (
                                                                        <>
                                                                            <ChevronDown className="h-3 w-3" />
                                                                            Show more
                                                                        </>
                                                                    )}
                                                                </button>
                                                            )}
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-slate-600">
                                                    <div className="flex items-center gap-2">
                                                        <CalendarIcon className="h-4 w-4 text-slate-400" />
                                                        <span className="text-sm">
                                                            {call.created_at || call.createdAt
                                                                ? format(new Date(call.created_at || call.createdAt), 'MMM dd, yyyy HH:mm')
                                                                : "N/A"}
                                                        </span>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={6} className="text-center py-8">
                                                <div className="flex flex-col items-center justify-center gap-3">
                                                    <Phone className="h-12 w-12 text-slate-300" />
                                                    <p className="text-slate-500 font-medium">No call logs found</p>
                                                    <p className="text-slate-400 text-sm">Try adjusting your search or filters</p>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>

                        {/* Pagination */}
                        {!loading && filteredCalls.length > 0 && (
                            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-between items-center text-xs text-slate-500 font-medium">
                                <span>
                                    Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredCalls.length)} of {filteredCalls.length} logs
                                </span>
                                <div className="flex gap-1">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={handlePrevPage}
                                        disabled={currentPage === 1}
                                        className="px-2 py-1 h-auto text-xs"
                                    >
                                        Prev
                                    </Button>
                                    <span className="px-3 py-1 text-sm text-gray-600 flex items-center">
                                        Page {currentPage} of {totalPages || 1}
                                    </span>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={handleNextPage}
                                        disabled={currentPage === totalPages}
                                        className="px-2 py-1 h-auto text-xs"
                                    >
                                        Next
                                    </Button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
