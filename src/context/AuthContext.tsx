'use client';

import React, { createContext, useState, useEffect, useContext, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';

// 1. Define the User type
export interface User {
  id: string;
  role: string; // 'admin', 'manager', 'user', 'staff', etc.
  email: string;
  name: string;
  token: string;
  permissions?: string[]; // Optional specific permissions
}

// 2. Define the Auth Context Type
interface AuthContextType {
  user: User | null;
  login: (userData: User) => void;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
  hasRole: (roles: string | string[]) => boolean;
  hasPermission: (permission: string) => boolean;
  updateUser: (updates: Partial<User>) => void;
  debugState: () => void; // For debugging
  getCurrentUserRole: () => string | null; // NEW: Get current role
  checkRoleAccess: (requiredRoles: string[]) => boolean; // NEW: Check if user has any of required roles
}

// 3. Create the context with a default value
const AuthContext = createContext<AuthContextType | null>(null);

// 4. Create the AuthProvider component
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  // Define hasRole FIRST, before debugState uses it
  // 9. Check if user has specific role(s) - ENHANCED
  const hasRole = useCallback((roles: string | string[]): boolean => {
    if (!user || !user.role) {
      console.log('[AuthContext] 🔍 hasRole check: No user or role', { hasUser: !!user, hasRole: !!user?.role });
      return false;
    }
    
    const userRole = user.role.toLowerCase();
    const roleArray = Array.isArray(roles) ? roles : [roles];
    
    const hasAccess = roleArray.some(role => role.toLowerCase() === userRole);
    
    if (process.env.NODE_ENV === 'development') {
      console.log('[AuthContext] 🔍 hasRole check:', {
        userRole,
        requiredRoles: roleArray,
        result: hasAccess
      });
    }
    
    return hasAccess;
  }, [user?.role]);

  // Debug function - Enhanced (NOW hasRole is defined)
  const debugState = useCallback(() => {
    console.log('=== AuthContext Debug ===');
    console.log('User:', user);
    console.log('User role:', user?.role || 'No role');
    console.log('isLoading:', isLoading);
    console.log('isAuthenticated:', !!user);
    console.log('LocalStorage user:', localStorage.getItem('user'));
    console.log('LocalStorage token:', localStorage.getItem('access_token'));
    
    // Parse and show user from localStorage
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        console.log('Parsed localStorage user:', parsed);
        console.log('Parsed user role:', parsed?.role || 'No role in localStorage');
      } catch (e) {
        console.log('Error parsing localStorage user:', e);
      }
    }
    
    // Show role-based access check examples
    if (user?.role) {
      console.log('--- Role Access Examples ---');
      console.log(`Is admin? ${hasRole('admin')}`);
      console.log(`Is admin or manager? ${hasRole(['admin', 'manager'])}`);
      console.log(`Current role: ${user.role}`);
    }
    
    console.log('========================');
  }, [user, isLoading, hasRole]); // hasRole is now defined

  // 5. Load user data from localStorage on initial load - ENHANCED
  useEffect(() => {
    const loadUser = () => {
      try {
        console.log('[AuthContext] Loading user from localStorage...');
        const storedUser = localStorage.getItem('user');
        const storedToken = localStorage.getItem('access_token');
        
        console.log('[AuthContext] Stored user:', storedUser);
        console.log('[AuthContext] Stored token:', storedToken ? 'Yes' : 'No');
        
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);
          
          console.log('[AuthContext] Parsed user:', parsedUser);
          
          // Validate user structure
          if (parsedUser && parsedUser.role && parsedUser.token) {
            console.log('[AuthContext] ✅ Valid user loaded. Email:', parsedUser.email, 'Role:', parsedUser.role);
            setUser(parsedUser);
          } else {
            console.error('[AuthContext] ❌ Invalid user structure in localStorage:', parsedUser);
            console.log('[AuthContext] Missing fields:', {
              hasRole: !!parsedUser?.role,
              hasToken: !!parsedUser?.token,
              hasId: !!parsedUser?.id,
              hasEmail: !!parsedUser?.email
            });
            localStorage.removeItem('user');
            localStorage.removeItem('access_token');
          }
        } else {
          console.log('[AuthContext] ℹ️ No user found in localStorage');
        }
      } catch (error) {
        console.error('[AuthContext] ❌ Error loading user from localStorage:', error);
        localStorage.removeItem('user');
        localStorage.removeItem('access_token');
      } finally {
        setIsLoading(false);
        console.log('[AuthContext] Auth loading complete.');
        console.log('[AuthContext] isAuthenticated:', !!user);
        console.log('[AuthContext] Current user role:', user?.role || 'None');
      }
    };

    loadUser();
  }, []);

  // 6. Login function - ENHANCED
  const login = useCallback((userData: User) => {
    console.log('[AuthContext] 🚀 Login called with:', {
      email: userData.email,
      role: userData.role,
      hasToken: !!userData.token,
      fullData: userData
    });
    
    // Validate userData structure
    if (!userData || !userData.role || !userData.token) {
      console.error('[AuthContext] ❌ Invalid user data structure:', userData);
      console.log('[AuthContext] Missing:', {
        role: !userData?.role,
        token: !userData?.token,
        email: !userData?.email,
        id: !userData?.id
      });
      throw new Error('Invalid user data structure. Missing role or token.');
    }

    // Ensure role is lowercase for consistency
    const normalizedUser = {
      ...userData,
      role: userData.role.toLowerCase(),
      name: userData.name || userData.email?.split('@')[0] || 'User',
    };

    console.log('[AuthContext] ✅ Normalized user data:', normalizedUser);
    
    setUser(normalizedUser);
    
    // Save to localStorage
    localStorage.setItem('user', JSON.stringify(normalizedUser));
    localStorage.setItem('access_token', normalizedUser.token);
    
    console.log('[AuthContext] ✅ User saved to localStorage');
    console.log('[AuthContext] LocalStorage user:', JSON.stringify(normalizedUser));
    
    // Log role-based info
    console.log('[AuthContext] 👤 User logged in as:', normalizedUser.role);
    console.log('[AuthContext] 📋 Available permissions for this role:', 
      normalizedUser.permissions || 'No specific permissions'
    );
    
    // Redirect after login
    setTimeout(() => {
      console.log('[AuthContext] 🔀 Redirecting to /');
      router.push('/');
    }, 100);
  }, [router]);

  // 7. Logout function - ENHANCED
  const logout = useCallback(() => {
    console.log('[AuthContext] 👋 Logout called. Current user role was:', user?.role || 'None');
    setUser(null);
    localStorage.removeItem('user');
    localStorage.removeItem('access_token');
    
    // Clear all auth-related items
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('refresh_token_expiry');
    localStorage.removeItem('remember_me');
    
    // Clear cookie
    document.cookie = 'access_token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;';
    
    console.log('[AuthContext] ✅ All auth data cleared');
    
    // Redirect after logout
    console.log('[AuthContext] 🔀 Redirecting to /signin');
    router.push('/signin');
  }, [router, user]);

  // 8. Update user function
  const updateUser = useCallback((updates: Partial<User>) => {
    console.log('[AuthContext] 🔄 Update user called with:', updates);
    
    setUser(prev => {
      if (!prev) {
        console.error('[AuthContext] ❌ Cannot update user: no user logged in');
        return prev;
      }
      
      const updatedUser = { ...prev, ...updates };
      
      // Ensure role stays lowercase if being updated
      if (updates.role) {
        updatedUser.role = updates.role.toLowerCase();
        console.log('[AuthContext] 📝 Role updated to:', updatedUser.role);
      }
      
      localStorage.setItem('user', JSON.stringify(updatedUser));
      console.log('[AuthContext] ✅ User updated in localStorage');
      return updatedUser;
    });
  }, []);

  // 10. Check if user has specific permission
  const hasPermission = useCallback((permission: string): boolean => {
    if (!user) {
      console.log('[AuthContext] 🔍 hasPermission check: No user');
      return false;
    }
    
    // If user has specific permissions array, check it
    if (user.permissions && user.permissions.includes(permission)) {
      console.log('[AuthContext] ✅ hasPermission: User has specific permission:', permission);
      return true;
    }
    
    // Define role-based permissions
    const rolePermissions: Record<string, string[]> = {
      admin: [
        'view_dashboard', 'manage_users', 'manage_products', 'view_reports',
        'manage_settings', 'manage_inventory', 'manage_finance', 'all_access'
      ],
      manager: [
        'view_dashboard', 'manage_products', 'view_reports', 'manage_inventory',
        'view_finance', 'manage_sales', 'view_analytics'
      ],
      staff: [
        'view_dashboard', 'view_products', 'view_sales', 'create_sales'
      ],
      user: [
        'view_dashboard', 'view_profile'
      ]
    };
    
    const userRole = user.role.toLowerCase();
    const hasPerm = rolePermissions[userRole]?.includes(permission) || false;
    
    console.log('[AuthContext] 🔍 hasPermission check:', {
      userRole,
      permission,
      result: hasPerm
    });
    
    return hasPerm;
  }, [user]);

  // NEW: Get current user role
  const getCurrentUserRole = useCallback((): string | null => {
    return user?.role || null;
  }, [user]);

  // NEW: Check if user has any of the required roles
  const checkRoleAccess = useCallback((requiredRoles: string[]): boolean => {
    return hasRole(requiredRoles);
  }, [hasRole]);

  // 11. Prepare the context value
  const contextValue = useMemo(() => ({
    user,
    login,
    logout,
    isAuthenticated: !!user,
    isLoading,
    hasRole,
    hasPermission,
    updateUser,
    debugState,
    getCurrentUserRole,
    checkRoleAccess,
  }), [
    user,
    login,
    logout,
    isLoading,
    hasRole,
    hasPermission,
    updateUser,
    debugState,
    getCurrentUserRole,
    checkRoleAccess,
  ]);

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

// 12. Create a custom hook to use the auth context
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  
  return context;
};