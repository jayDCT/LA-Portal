import React, { createContext, useContext, useState, useEffect } from 'react';
import { usersAPI, authAPI } from '../services/api';
import { 
  getToken, 
  getUserId, 
  getUserData, 
  getUserRole,
  getUserAccess,
  setUserAccess as storeUserAccess,
  clearAllAuthData,
  storeAuthSession,
  isRememberMeEnabled,
  getRememberedEmail,
  // new helpers
  getCompany,
  getTheme,
  setCompany as storeCompany,
  setTheme as storeTheme,
  getAdminId,
  setAdminId as storeAdminId
} from '../utils/authStorage';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Token validation helper
const isTokenExpired = (token) => {
  if (!token) return true;
  
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const currentTime = Date.now() / 1000;
    // Add 30 second buffer to handle clock skew and timing issues
    return payload.exp < (currentTime + 30);
  } catch (error) {
    console.error('Invalid token format:', error);
    return true;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFirstLogin, setIsFirstLogin] = useState(false);
  const [forcePasswordChange, setForcePasswordChange] = useState(false);
  const [userAccess, setUserAccess] = useState([]);
  const [company, setCompany] = useState(null);
  const [theme, setTheme] = useState(null);
  const [adminId, setAdminIdState] = useState(null);

  // Clear session helper
  const clearSession = () => {
    clearAllAuthData();
    setUser(null);
    setError(null);
    setIsFirstLogin(false);
    setForcePasswordChange(false);
    setUserAccess([]);
    setCompany(null);
    setTheme(null);
    setAdminIdState(null);
  };

  useEffect(() => {
    const initAuth = async () => {
      try {
        // populate company/theme/admin_id from generic storage in case user object lost
        const storedCompany = getCompany();
        const storedTheme = getTheme();
        const storedAdminId = getAdminId();
        if (storedCompany) setCompany(storedCompany);
        if (storedTheme) setTheme(storedTheme);
        if (storedAdminId) setAdminIdState(storedAdminId);

        const token = getToken(); // Check both localStorage and sessionStorage
        const userId = getUserId();
        const userData = getUserData();
        const userAccessData = getUserAccess(); // Get stored access data

        if (!token) {
          setLoading(false);
          return;
        }

        // Validate token expiration
        if (isTokenExpired(token)) {
          clearSession();
          setError('Your session has expired. Please log in again.');
          setLoading(false);
          return;
        }

        // Set user access from storage if available
        if (userAccessData) {
          setUserAccess(userAccessData);
        }

        if (userData) {
          // Parse stored user data
          try {
            const parsedUser = JSON.parse(userData);
            console.log('AuthContext - Parsed user data:', parsedUser);
            setUser({ ...parsedUser, token });
            // restore company/theme/admin_id state
            if (parsedUser.company) setCompany(parsedUser.company);
            if (parsedUser.theme) setTheme(parsedUser.theme);
            if (parsedUser.created_by) setAdminIdState(parsedUser.created_by);
            // Check if it's first login from stored data
            if (parsedUser.firstLogin) {
              setIsFirstLogin(true);
              setForcePasswordChange(true);
            }
          } catch (parseError) {
            console.error('Failed to parse user data:', parseError);
            // Try to fetch user data if parsing fails
            if (userId) {
              try {
                const response = await usersAPI.getById(userId);
                const userData = { ...response, token };
                console.log('AuthContext - Fetched user data:', userData);
                setUser(userData);
                if (response.company) setCompany(response.company);
                if (response.theme) setTheme(response.theme);
                storeAuthSession({ user: response, rememberMe: isRememberMeEnabled() });
              } catch (fetchError) {
                console.error('Failed to fetch user profile:', fetchError);
                // If we can't get user data but token is valid, keep minimal user
                setUser({ token });
              }
            } else {
              setUser({ token });
            }
          }
        } else if (userId) {
          // Fetch user profile using token and user ID (legacy support)
          try {
            const response = await usersAPI.getById(userId);
            const userData = { ...response, token };
            console.log('AuthContext - Fetched user data (legacy):', userData);
            setUser(userData);
            // Store user data for future use
            storeAuthSession({ user: response, rememberMe: isRememberMeEnabled() });
          } catch (fetchError) {
            console.error('Failed to fetch user profile:', fetchError);
            // If token is expired, this will be caught by API layer
            if (fetchError.message.includes('session has expired')) {
              clearSession();
              setError('Your session has expired. Please log in again.');
            } else {
              setUser({ token }); // Fallback to token only
            }
          }
        } else {
          console.log('AuthContext - No user data found, using token only');
          setUser({ token });
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        if (error.message.includes('session has expired')) {
          clearSession();
          setError('Your session has expired. Please log in again.');
        } else {
          setError('Could not verify your session. Please log in again.');
          clearSession();
        }
      } finally {
        setLoading(false);
      }
    };

    // Listen for logout events from API layer
    const handleLogout = () => {
      clearSession();
      setError(error);
    };

    window.addEventListener('auth:logout', handleLogout);
    initAuth();

    return () => {
      window.removeEventListener('auth:logout', handleLogout);
    };
  }, []);

  // Periodic token validation
  useEffect(() => {
    if (!user?.token) return;

    const validateToken = () => {
      if (isTokenExpired(user.token)) {
        clearSession();
        setError(error);
      }
    };

    // Check token every 5 minutes
    const interval = setInterval(validateToken, 5 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, [user?.token]);

  const login = async (credentials, rememberMe = false) => {
    try {
      setLoading(true);
      setError(null);
      const response = await authAPI.login(credentials);
console.log('responseii :>> ', response);
      if (response?.token) {
        // Validate the new token
        if (isTokenExpired(response.token)) {
          throw new Error('Received expired token from server');
        }

        // Store complete auth session with proper persistence
        storeAuthSession({
          token: response.token,
          user: response.user,
          rememberMe,
          email: credentials.email
        });

        // Set user state and access
        if (response.user) {
          setUser({ ...response.user, token: response.token });
          
          // also save company/theme to state (and storage already handled above)
          if (response.user.company !== undefined) {
            setCompany(response.user.company);
            storeCompany(response.user.company);
          }
          if (response.user.theme !== undefined) {
            setTheme(response.user.theme);
            storeTheme(response.user.theme);
          }
          if (response.user.created_by !== undefined) {
            storeAdminId(response.user.created_by);
            setAdminIdState(response.user.created_by);
          }

          // Store access data if available
          if (response.access) {
            setUserAccess(response.access);
            storeUserAccess(response.access); // Store in storage
          }

          // Check if it's first login
          if (response.user.firstLogin) {
            setIsFirstLogin(true);
            setForcePasswordChange(true);
          } else {
            setIsFirstLogin(false);
            setForcePasswordChange(false);
          }
        } else {
          setUser({ token: response.token });
          setIsFirstLogin(false);
          setForcePasswordChange(false);
        }
      }

      return response;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    try {
      setLoading(true);
      setError(null);
      return await authAPI.register(userData);
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    clearAllAuthData();
    setUser(null);
    setError(null);
    setIsFirstLogin(false);
    setForcePasswordChange(false);
    setUserAccess([]);
  };

  const markPasswordChanged = () => {
    setIsFirstLogin(false);
    setForcePasswordChange(false);
    // Update stored user data
    if (user) {
      const updatedUser = { ...user, firstLogin: false };
      storeAuthSession({ user: updatedUser, rememberMe: isRememberMeEnabled() });
      setUser(updatedUser);
    }
  };

  const updateUserProfile = (updatedData) => {
    if (user) {
      const updatedUser = { ...user, ...updatedData };
      // Preserve the token when storing the session
      storeAuthSession({ 
        token: user.token, 
        user: updatedUser, 
        rememberMe: isRememberMeEnabled() 
      });
      setUser(updatedUser);
      if (updatedData.company !== undefined) {
        setCompany(updatedData.company);
        storeCompany(updatedData.company);
      }
      if (updatedData.theme !== undefined) {
        setTheme(updatedData.theme);
        storeTheme(updatedData.theme);
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        login,
        register,
        logout,
        markPasswordChanged,
        updateUserProfile,
        isFirstLogin,
        forcePasswordChange,
        isAuthenticated: Boolean(user?.token && !isTokenExpired(user.token)),
        userRole: user?.role,
        userAccess,
        company,
        theme,
        adminId,
        clearError: () => setError(null),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;