import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import DataTable from '../../components/Common/DataTable';
import tablesConfig from '../../config/tables.json';
import { getUsers, deleteUser } from '../../store/actions/userActions';

export default function Users() {
  const dispatch = useDispatch();
  const router = useRouter();
  const { users, loading } = useSelector((state) => state.user);

  // Fetch users on mount
  useEffect(() => {
    dispatch(getUsers());
  }, [dispatch]);

  // Transform API data to match table format
  const transformedUsers = useMemo(() => {
    if (!users || !Array.isArray(users)) return [];
    
    return users.map((user) => ({
      id: user.id,
      name: user.firstName && user.lastName 
        ? `${user.firstName} ${user.lastName}` 
        : user.firstName || user.email || 'N/A',
      email: user.email,
      role: user.role?.name || 'N/A',
      status: user.status || 'active',
      createdAt: user.createdAt,
    }));
  }, [users]);

  const handleEdit = (user) => {
    router.push(`/users/edit/${user.id}`);
  };

  const handleDelete = (user) => {
    if (window.confirm(`Are you sure you want to delete ${user.name}?`)) {
      dispatch(deleteUser(user.id));
      // Refresh users list after delete
      setTimeout(() => {
        dispatch(getUsers());
      }, 500);
    }
  };
console.log('transformedUsers', transformedUsers)
  return (
    <div>
      <DataTable
        config={tablesConfig.users}
        data={transformedUsers}
        onEdit={handleEdit}
        onDelete={handleDelete}
        loading={loading}
      />
    </div>
  );
}

// Define required permission for this page
Users.pagePermission = {
  module: 'users',
  permission: 'READ'
};

