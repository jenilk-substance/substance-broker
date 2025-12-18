import { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useRouter } from 'next/router';
import { MdNotifications, MdArrowDropDown, MdLogout, MdMenu } from 'react-icons/md';
import { logoutUser } from '../../store/actions/authActions';
import styles from './Header.module.scss';

const Header = ({ onMenuClick }) => {
  const router = useRouter();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Build user display data from Redux state
  const getUserName = () => {
    if (!user) return 'User';
    if (user.firstName && user.lastName) {
      return `${user.firstName} ${user.lastName}`;
    }
    if (user.firstName) return user.firstName;
    if (user.email) return user.email;
    return 'User';
  };

  const getUserRole = () => {
    if (!user || !user.role) return 'User';
    return user.role.name || 'User';
  };

  const getUserInitials = () => {
    if (!user) return 'U';
    if (user.firstName) {
      return user.firstName.charAt(0).toUpperCase();
    }
    if (user.email) {
      return user.email.charAt(0).toUpperCase();
    }
    return 'U';
  };

  const getUserAvatar = () => {
    if (user && user.avatar) {
      return user.avatar;
    }
    return null;
  };

  const displayName = getUserName();
  const displayRole = getUserRole();
  const initials = getUserInitials();
  const avatar = getUserAvatar();

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };

    if (dropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [dropdownOpen]);

  // Handle logout
  const handleLogout = () => {
    // Remove token from localStorage
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
    }
    
    // Redirect to login
    router.push('/login');
  };

  return (
    <header className={styles.header}>
      <div className={styles.headerContent}>
        <div className={styles.headerLeft}>
          {onMenuClick && (
            <button 
              className={styles.menuButton}
              onClick={onMenuClick}
              aria-label="Toggle sidebar"
            >
              <MdMenu size={24} />
            </button>
          )}
        </div>

        <div className={styles.headerRight}>
          <div className={styles.notifications}>
            <MdNotifications size={24} />
            <span className={styles.badge}>3</span>
          </div>

          <div 
            className={styles.userMenu}
            ref={dropdownRef}
            onClick={() => setDropdownOpen(!dropdownOpen)}
          >
            <div className={styles.userInfo}>
              <span className={styles.userName}>{displayName}</span>
              <span className={styles.userRole}>{displayRole}</span>
            </div>
            <div className={styles.userAvatar}>
              {avatar ? (
                <img src={avatar} alt={displayName} />
              ) : (
                initials
              )}
            </div>
            <MdArrowDropDown 
              size={20} 
              className={`${styles.dropdownIcon} ${dropdownOpen ? styles.rotated : ''}`}
            />
            
            {/* Dropdown Menu */}
            {dropdownOpen && (
              <div className={styles.dropdownMenu}>
                <button 
                  className={styles.dropdownItem}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleLogout();
                  }}
                >
                  <MdLogout size={18} />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;

