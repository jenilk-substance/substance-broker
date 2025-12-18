import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useDispatch, useSelector } from 'react-redux';
import { getUserLoginDetails } from '../../store/actions/authActions';

const AuthWrapper = ({ children }) => {
  const router = useRouter();
  const dispatch = useDispatch();
  const { isAuthenticated, loading, error } = useSelector((state) => state.auth);
  const [authChecked, setAuthChecked] = useState(false);
  const [initialCheck, setInitialCheck] = useState(false);

  // Pages that don't require authentication
  const publicPages = ['/login', '/signup', '/forgot-password'];
  const isPublicPage = publicPages.includes(router.pathname);

  useEffect(() => {
    // Skip auth check for public pages
    if (isPublicPage) {
      setAuthChecked(true);
      return;
    }

    // Check if token exists on initial load
    if (!initialCheck && typeof window !== 'undefined') {
      setInitialCheck(true);
      const token = localStorage.getItem('token');
      
      if (!token) {
        // No token, redirect to login
        router.push('/login');
        setAuthChecked(true);
        return;
      }

      // Token exists, verify it by getting user details
      dispatch(getUserLoginDetails());
    }
  }, [dispatch, router, isPublicPage, initialCheck]);

  useEffect(() => {
    // Handle authentication state changes after initial check
    if (initialCheck && !isPublicPage) {
      // If auth check completed (loading finished) and not authenticated, redirect
      if (!loading && !isAuthenticated) {
        const token = localStorage.getItem('token');
        if (!token || error) {
          // Only redirect if we're not already on login page
          if (router.pathname !== '/login') {
            router.push('/login');
          }
          setAuthChecked(true);
        }
      }
      
      // If authenticated, mark as checked
      if (isAuthenticated && !loading) {
        setAuthChecked(true);
      }
    }
  }, [isAuthenticated, loading, error, initialCheck, isPublicPage, router]);

  // If on public page, render immediately
  if (isPublicPage) {
    return <>{children}</>;
  }

  // Show loading state while checking auth for protected pages
  if (!authChecked || loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh' 
      }}>
        <div>Loading...</div>
      </div>
    );
  }

  // If authenticated, render children
  if (isAuthenticated) {
    return <>{children}</>;
  }

  // If not authenticated, don't render (redirect will happen)
  return null;
};

export default AuthWrapper;

