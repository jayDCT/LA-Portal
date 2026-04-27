import React, { useState, useEffect } from 'react'
import { useNavigate, useLocation, Link } from "react-router-dom"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/context/AuthContext'
import { Eye, EyeOff } from 'lucide-react'
import loginBg from '@/assets/bg_img.jpeg'
import toast from 'react-hot-toast'
import { getRememberedEmail, isRememberMeEnabled } from '@/utils/authStorage'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const { login, forcePasswordChange, isAuthenticated, loading } = useAuth()
 
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
 
  // Load remembered email on component mount
  useEffect(() => {
    const rememberMeEnabled = isRememberMeEnabled()
    const storedEmail = getRememberedEmail()
    if (rememberMeEnabled && storedEmail) {
      setEmail(storedEmail)
      setRememberMe(true)
    }
  }, [])
 
  // Redirect if already authenticated
  useEffect(() => {
    if (!loading && isAuthenticated) {
      // Always redirect to dashboard after login, regardless of previous page
      // navigate('/pages/dashboard', { replace: true })
    }
  }, [isAuthenticated, loading, navigate])
 
  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)
 
    try {
      const response = await login({ email, password }, rememberMe)
     
      // Check if password change is required
      if (response?.user?.firstLogin) {
        navigate('/first-time-password-change', {
          replace: true,
          state: { isFirstLogin: true }
        })
        return
      }
      if (response?.user?.role == "superAdmin") {
         // Always redirect to dashboard after successful login
      navigate('/pages/admins', { replace: true })
      }
      else{
 // Always redirect to dashboard after successful login
 navigate('/pages/dashboard', { replace: true })
      }
     
     
    } catch (err) {
      const errorMessage = err.message || 'Could not log in. Please try again.'
      setError(errorMessage)
      toast.error(errorMessage)
      console.error('Login error:', err)
    } finally {
      setIsLoading(false)
    }
  }
 
  return (
//     <div
//   className="min-h-screen flex items-center justify-center bg-cover bg-center bg-no-repeat relative pt-20 overflow-hidden"
//   style={{
//      backgroundImage: "url('https://images.pexels.com/photos/323705/pexels-photo-323705.jpeg')"
 
//   }}
// >
 <div
  className="min-h-screen flex items-center justify-center bg-contain bg-center bg-no-repeat relative pt-05 overflow-hidden"
  style={{
    backgroundImage: `url(${loginBg})`
  }}
>
      <div className="absolute inset-0 bg-black opacity-20"></div>
      <Card
  className="w-full max-w-md shadow-2xl border-0 overflow-hidden relative z-10 bg-blue-50" style={{backgroundColor:"#5b92bcc9"}}
>
{/* <center><h6 className='bg-blue-500 '>Version: 2.0</h6></center> */}
  <div className="flex">
    <div className="w-full p-6 lg:p-8">
      <div className="max-w-xs mx-auto">
       
        {/* Header */}
        <div className="flex items-center justify-center mb-6">
          <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center mr-3">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <h2 className="text-lg font-bold text-gray-800">Sign In</h2>
        </div>
 
        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-3">
          <Input
            label="Email Address"
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
 
          <div className="relative">
            <Input
              label="Password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-800 focus:outline-none"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
 
          <div className="flex items-center justify-between">
            <label className="flex items-center">
              <input
                type="checkbox"
                className="w-4 h-4 border-gray-300 rounded"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <span className="ml-2 text-xs text-gray-600">Remember me</span>
            </label>
            <Link to="/forgot-password" className="text-xs text-blue-600 hover:underline font-medium">
              Forgot password?
            </Link>
          </div>
 
          {error && (
            <div className="text-red-500 text-xs mb-2">
              {error}
            </div>
          )}
 
          <Button
            type="submit"
            className="w-full py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-700"
            disabled={isLoading}
          >
            {isLoading ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>
       
      </div>
    </div>
  </div>
</Card>

 
    </div>
 
 
  )
}
 
export default Login
 
 