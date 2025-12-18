import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useSelector } from 'react-redux';

const PermissionWrapper = ({ Component, pageProps, children }) => {
  const router = useRouter();
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const [hasPermission, setHasPermission] = useState(null); // null = checking, true = has permission, false = no permission

  // Pages that don't require permission check (public pages)
  const publicPages = ['/login', '/signup', '/forgot-password'];
  const isPublicPage = publicPages.includes(router.pathname);

  useEffect(() => {
    // Skip permission check for public pages
    if (isPublicPage) {
      setHasPermission(true);
      return;
    }

    // Check if page requires permission
    const pagePermission = Component?.pagePermission;

    // If no permission requirement, allow access
    if (!pagePermission) {
      setHasPermission(true);
      return;
    }

    // If not authenticated yet, wait
    if (!isAuthenticated || !user) {
      setHasPermission(null);
      return;
    }

    // Get user permissions
    const userPermissions = user?.role?.permissions || [];

    // Check if user has the required permission
    const { module, permission } = pagePermission;

    const hasAccess = userPermissions.some(
      (perm) =>
        perm.module === module &&
        perm.permissionType === permission
    );

    if (hasAccess) {
      setHasPermission(true);
    } else {
      setHasPermission(false);
      // Redirect to home page if no permission
      if (router.pathname !== '/') {
        router.replace('/dashboard');
      }
    }
  }, [Component, user, isAuthenticated, router, isPublicPage]);

  // Show loading while checking
  if (hasPermission === null && !isPublicPage) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh'
      }}>
        <div>Checking permissions...</div>
      </div>
    );
  }

  // If no permission, don't render (redirect will happen)
  if (hasPermission === false) {
    return null;
  }

  // Render children if has permission or no permission requirement
  return <>{children}</>;
};

export default PermissionWrapper;

