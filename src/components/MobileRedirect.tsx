import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

/**
 * Redirects mobile-sized viewports to /m routes automatically.
 */
export function MobileRedirect() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const isMobileViewport = window.innerWidth < 768;
    const isAlreadyMobile = location.pathname.startsWith('/m');
    const isAdmin = location.pathname.startsWith('/admin');
    const isAuth = location.pathname === '/auth';

    if (isMobileViewport && !isAlreadyMobile && !isAdmin && !isAuth) {
      // Map desktop routes to mobile equivalents
      const routeMap: Record<string, string> = {
        '/': '/m',
        '/builders': '/m/builders',
        '/updates': '/m/updates',
        '/apply/builder': '/m/apply',
        '/apply/funder': '/m/apply',
        '/about': '/m',
      };
      const mobileRoute = routeMap[location.pathname] || '/m';
      navigate(mobileRoute, { replace: true });
    }
  }, [location.pathname, navigate]);

  return null;
}
