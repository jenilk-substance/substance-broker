import { useRouter } from 'next/router';
import Link from 'next/link';
import { useSelector } from 'react-redux';
import * as MdIcons from 'react-icons/md';
import styles from './Sidebar.module.scss';

const Sidebar = ({ modules = [], logo = 'AdminPanel', subtitle = 'Role Management', isOpen = true, onClose }) => {
  const router = useRouter();
  const { user } = useSelector((state) => state.auth);

  const getIcon = (iconName) => {
    const Icon = MdIcons[iconName];
    return Icon ? <Icon size={20} /> : null;
  };

  const isActive = (path) => {
    return router.pathname === path || router.pathname.startsWith(path + '/');
  };

  // Check if user has permission for a module
  const hasModulePermission = (moduleId) => {
    // If no user, show nothing (or all if you want public access)
    if (!user) return false;
    
    const userPermissions = user?.role?.permissions || [];
    
    // Check if user has at least READ permission for this module
    return userPermissions.some(
      (perm) => perm.module === moduleId && perm.permissionType === 'READ'
    );
  };

  // Filter modules by permissions
  const filteredModules = modules.filter(module => {
    // Always show dashboard
    if (module.id === 'dashboard') return true;
    
    // Check permission for other modules
    return hasModulePermission(module.id);
  });

  // Group modules by section
  const mainModules = filteredModules.filter(m => m.section === 'main');
  const adminModules = filteredModules.filter(m => m.section === 'admin');

  return (
    <aside className={`${styles.sidebar} ${!isOpen ? styles.closed : ''}`}>
      <div className={styles.logo}>
        <div className={styles.logoIcon}>
          <MdIcons.MdSecurity size={24} />
        </div>
        <div className={styles.logoText}>
          <h4>{logo}</h4>
          <span>{subtitle}</span>
        </div>
        {onClose && (
          <button 
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <MdIcons.MdArrowBack size={20} />
          </button>
        )}
      </div>

      <nav className={styles.nav}>
        {mainModules.map((module) => (
          <Link
            key={module.id}
            href={module.path}
            className={`${styles.navItem} ${isActive(module.path) ? styles.active : ''}`}
          >
            <span className={styles.navIcon}>{getIcon(module.icon)}</span>
            <span className={styles.navText}>{module.name}</span>
          </Link>
        ))}

        {adminModules.length > 0 && (
          <>
            <div className={styles.navDivider}>
              <span>ADMINISTRATION</span>
            </div>
            {adminModules.map((module) => (
              <Link
                key={module.id}
                href={module.path}
                className={`${styles.navItem} ${isActive(module.path) ? styles.active : ''}`}
              >
                <span className={styles.navIcon}>{getIcon(module.icon)}</span>
                <span className={styles.navText}>{module.name}</span>
              </Link>
            ))}
          </>
        )}
      </nav>
    </aside>
  );
};

export default Sidebar;

