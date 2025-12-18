import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import DataTable from '../../components/Common/DataTable';
import tablesConfig from '../../config/tables.json';
import { getRoles, deleteRole } from '../../store/actions/roleActions';

export default function Roles() {
  const dispatch = useDispatch();
  const router = useRouter();
  const { roles, loading } = useSelector((state) => state.role);

  // Fetch roles on mount
  useEffect(() => {
    dispatch(getRoles());
  }, [dispatch]);

  // Transform API data to match table format
  const transformedRoles = useMemo(() => {
    if (!roles || !Array.isArray(roles)) return [];
    
    return roles.map((role) => ({
      id: role.id,
      name: role.name,
      description: role.description || 'N/A',
      permissions: role.permissions?.length || 0,
      users: role.userCount || 0, // Assuming API provides userCount
      createdAt: role.createdAt,
    }));
  }, [roles]);

  const handleEdit = (role) => {
    router.push(`/roles/edit/${role.id}`);
  };

  const handleDelete = (role) => {
    if (window.confirm(`Are you sure you want to delete ${role.name}?`)) {
      dispatch(deleteRole(role.id));
      // Refresh roles list after delete
      setTimeout(() => {
        dispatch(getRoles());
      }, 500);
    }
  };

  return (
    <div>
      <DataTable
        config={tablesConfig.roles}
        data={transformedRoles}
        onEdit={handleEdit}
        onDelete={handleDelete}
        loading={loading}
      />
    </div>
  );
}

// Define required permission for this page
Roles.pagePermission = {
  module: 'roles',
  permission: 'READ'
};

