import { createContext, useContext, useState, useCallback, useEffect } from "react"
import { callsAPI } from "@/services/api"
import { useAuth } from "@/context/AuthContext"
import toast from "react-hot-toast"

const CallsContext = createContext()

export function CallsProvider({ children }) {
    const [calls, setCalls] = useState([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)
    const { isAuthenticated, loading: authLoading } = useAuth()

    // Utility functions for user role management
    const getCurrentUserRole = useCallback(() => {
        // Use authStorage utility to get role from proper storage (localStorage or sessionStorage)
        const directRole = localStorage.getItem('userRole') || sessionStorage.getItem('userRole')

        if (directRole) {
            return directRole
        }

        // Use authStorage utility to get user data from proper storage
        const userData = localStorage.getItem('user') || sessionStorage.getItem('user')

        if (userData) {
            try {
                const parsed = JSON.parse(userData)

                if (parsed.role) {
                    return parsed.role
                }
            } catch (e) {
                console.error('❌ getCurrentUserRole - error parsing userData:', e)
            }
        }

        return 'tele_caller'
    }, [])

    const isAdmin = useCallback(() => {
        const role = getCurrentUserRole()
        return role === 'admin' || role === 'super_admin'
    }, [getCurrentUserRole])

    const getCurrentUserInfo = useCallback(() => {
        // Use authStorage utility to get user data from proper storage (localStorage or sessionStorage)
        const userData = localStorage.getItem('user') || sessionStorage.getItem('user')
        if (userData) {
            try {
                const parsed = JSON.parse(userData)
                return {
                    user_id: parsed._id || parsed.id || parsed.user_id || 'unknown_user',
                    name: parsed.name || parsed.fullName || 'Unknown User',
                    role: parsed.role || 'tele_caller'
                }
            } catch (e) {
                console.error('❌ Error parsing user data from storage:', e)
            }
        }

        // Fallback values when no user data is found
        const fallbackUser = {
            user_id: 'unknown_user',
            name: 'Unknown User',
            role: 'tele_caller'
        }
        return fallbackUser
    }, [])

    const fetchCalls = useCallback(async () => {
        // Only fetch if user is authenticated
        if (!isAuthenticated) {
            return
        }

        setLoading(true)
        setError(null)
        try {
            const userRole = getCurrentUserRole()
            const adminId = isAdmin() ? getCurrentUserInfo().user_id : null
            const data = await callsAPI.getAll(userRole, adminId)
            setCalls(data)
        } catch (err) {
            console.error("Failed to fetch calls:", err)
            setError(err.message)
            toast.error("Failed to load calls")
        } finally {
            setLoading(false)
        }
    }, [isAuthenticated, getCurrentUserRole, isAdmin, getCurrentUserInfo])

    const addCall = async (callData) => {
        try {
            const newCall = await callsAPI.create(callData)
            setCalls((prev) => [newCall, ...prev])
            toast.success("Call logged successfully")
            return newCall
        } catch (err) {
            toast.error("Failed to log call")
            throw err
        }
    }

    const updateCall = async (id, callData) => {
        try {
            const updated = await callsAPI.update(id, callData)
            setCalls((prev) => prev.map((c) => (c._id === id ? updated : c)))
            toast.success("Call updated successfully")
            return updated
        } catch (err) {
            toast.error("Failed to update call")
            throw err
        }
    }

    const deleteCall = async (id) => {
        try {
            await callsAPI.delete(id)
            setCalls((prev) => prev.filter((c) => c._id !== id))
            toast.success("Call deleted successfully")
        } catch (err) {
            toast.error("Failed to delete call")
            throw err
        }
    }

    // Fetch calls only when user is authenticated and auth is not loading
    useEffect(() => {
        if (!authLoading && isAuthenticated) {
            fetchCalls()
        }
    }, [fetchCalls, authLoading, isAuthenticated])

    return (
        <CallsContext.Provider
            value={{
                calls,
                loading,
                error,
                fetchCalls,
                addCall,
                updateCall,
                deleteCall,
            }}
        >
            {children}
        </CallsContext.Provider>
    )
}

export function useCalls() {
    const context = useContext(CallsContext)
    if (!context) {
        throw new Error("useCalls must be used within a CallsProvider")
    }
    return context
}