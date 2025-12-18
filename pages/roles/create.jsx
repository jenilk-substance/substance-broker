import { useRouter } from 'next/router';
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { MdArrowBack } from 'react-icons/md';
import CommonForm from '../../components/Common/CommonForm';
import formsConfig from '../../config/forms.json';
import { createRole } from '../../store/actions/roleActions';
import styles from '../../styles/CreatePage.module.scss';

export default function CreateRole() {
  const router = useRouter();
  const dispatch = useDispatch();
  const [formData, setFormData] = useState({});
  const [permissions, setPermissions] = useState({});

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

  const handleSubmit = (data, perms) => {
    // Convert permissions object to array format expected by API
    const permissionsArray = [];
    Object.keys(perms || {}).forEach((moduleId) => {
      Object.keys(perms[moduleId] || {}).forEach((permission) => {
        if (perms[moduleId][permission]) {
          permissionsArray.push({
            module: moduleId,
            permissionType: permission.toUpperCase(),
          });
        }
      });
    });

    // Prepare role data for API
    const roleData = {
      name: data.roleName,
      permissions: permissionsArray,
    };

    // Dispatch create role action
    dispatch(createRole(roleData));
  };

  const handleCancel = () => {
    router.push('/roles');
  };

  return (
    <div className={styles.createPage}>
      <button className={styles.backButton} onClick={handleCancel}>
        <MdArrowBack />
        <span>Back to Roles</span>
      </button>

      <CommonForm 
        config={formsConfig.createRole}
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
CreateRole.pagePermission = {
  module: 'roles',
  permission: 'CREATE'
};

