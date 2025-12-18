import { useRouter } from 'next/router';
import { useState, useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { MdArrowBack } from 'react-icons/md';
import CommonForm from '../../components/Common/CommonForm';
import formsConfig from '../../config/forms.json';
import { createUser } from '../../store/actions/userActions';
import { getRoles } from '../../store/actions/roleActions';
import styles from '../../styles/CreatePage.module.scss';

export default function CreateUser() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { roles } = useSelector((state) => state.role);
  const [formData, setFormData] = useState({});
  const [permissions, setPermissions] = useState({});

  // Fetch roles on mount
  useEffect(() => {
    dispatch(getRoles());
  }, [dispatch]);

  // Transform roles to options format and create dynamic config
  const dynamicFormConfig = useMemo(() => {
    const config = { ...formsConfig.createUser };
    
    // Find the role field and update its options
    if (roles && Array.isArray(roles) && roles.length > 0) {
      const roleOptions = roles.map((role) => ({
        value: role.id,
        label: role.name,
      }));

      // Update the role field options
      const fields = config.fields.map((field) => {
        if (field.name === 'role') {
          return {
            ...field,
            options: roleOptions,
          };
        }
        return field;
      });

      return {
        ...config,
        fields,
      };
    }

    return config;
  }, [roles]);

  const handleChangeInput = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleChangeSelect = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleChangeCheckbox = (name, checked) => {
    setFormData(prev => ({ ...prev, [name]: checked }));
  };

  const handlePermissionChange = (moduleId, permission) => {
    setPermissions(prev => ({
      ...prev,
      [moduleId]: {
        ...prev[moduleId],
        [permission]: !prev[moduleId]?.[permission]
      }
    }));
  };

  const handleSubmit = async (data) => {
    // Prepare user data for API
    const userData = {
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      password: data.password,
      roleId: data.role, // Assuming role is roleId
      status: data.status || 'active',
    };

    // Dispatch create user action
    dispatch(createUser(userData));
  };

  // Note: Redirect after successful creation will be handled via toast notification
  // User can manually navigate or we can add a success listener in the future

  const handleCancel = () => {
    router.push('/users');
  };

  return (
    <div className={styles.createPage}>
      <button className={styles.backButton} onClick={handleCancel}>
        <MdArrowBack />
        <span>Back to Users</span>
      </button>

      <CommonForm 
        config={dynamicFormConfig}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        formData={formData}
        permissions={permissions}
        handleChangeInput={handleChangeInput}
        handleChangeSelect={handleChangeSelect}
        handleChangeCheckbox={handleChangeCheckbox}
        handlePermissionChange={handlePermissionChange}
      />
    </div>
  );
}

// Define required permission for this page
CreateUser.pagePermission = {
  module: 'users',
  permission: 'CREATE'
};

