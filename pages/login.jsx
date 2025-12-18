import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useDispatch, useSelector } from 'react-redux';
import { MdSecurity } from 'react-icons/md';
import { FaCheckCircle } from 'react-icons/fa';
import CommonForm from '../components/Common/CommonForm';
import formsConfig from '../config/forms.json';
import { userLogin } from '../store/actions/authActions';
import styles from '../styles/Login.module.scss';

export default function Login() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { isAuthenticated, error } = useSelector((state) => state.auth);
  const [formData, setFormData] = useState({});
  console.log('isAuthenticated',isAuthenticated)
  const handleChangeInput = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleChangeSelect = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleChangeCheckbox = (name, checked) => {
    setFormData(prev => ({ ...prev, [name]: checked }));
  };

  const handleSubmit = (data) => {
    // Dispatch login action with credentials (email and password)
    const credentials = {
      email: data.email,
      password: data.password,
    };
    dispatch(userLogin(credentials));
  };

  // Redirect to dashboard on successful login
  useEffect(() => {
    if (isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, router]);

  return (
    <div className={styles.loginContainer}>
      <div className={styles.loginLeft}>
        <div className={styles.logoSection}>
          <div className={styles.logoIcon}>
            <MdSecurity size={40} />
          </div>
        </div>
        
        <h1>Welcome Back</h1>
        <p>Sign in to access your dashboard and manage your account with ease.</p>

        <div className={styles.features}>
          <div className={styles.feature}>
            <FaCheckCircle />
            <span>Secure authentication</span>
          </div>
          <div className={styles.feature}>
            <FaCheckCircle />
            <span>24/7 customer support</span>
          </div>
          <div className={styles.feature}>
            <FaCheckCircle />
            <span>Advanced security features</span>
          </div>
        </div>
      </div>

      <div className={styles.loginRight}>
        <div className={styles.formWrapper}>
          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}
          <CommonForm 
            config={formsConfig.login} 
            onSubmit={handleSubmit}
            formData={formData}
            handleChangeInput={handleChangeInput}
            handleChangeSelect={handleChangeSelect}
            handleChangeCheckbox={handleChangeCheckbox}
          />
        </div>
      </div>
    </div>
  );
}

