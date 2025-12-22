import React, { useEffect, useState } from 'react';
import type { AdminUser, UserFilters, BatchOperation } from '../../types/admin';
import { adminService } from '../../services/adminService';
import { Card } from '../ui/Card';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { Spinner } from '../ui/Spinner';
import { SubscriptionBadge } from '../SubscriptionBadge';

interface UserTableProps {
  users: AdminUser[];
  selectedUsers: string[];
  onSelectUser: (userId: string) => void;
  onSelectAll: (selected: boolean) => void;
  onViewUser: (user: AdminUser) => void;
  onUpdateStatus: (userId: string, status: AdminUser['status']) => void;
}

const UserTable: React.FC<UserTableProps> = ({
  users,
  selectedUsers,
  onSelectUser,
  onSelectAll,
  onViewUser,
  onUpdateStatus,
}) => {
  const allSelected = users.length > 0 && selectedUsers.length === users.length;
  const someSelected =
    selectedUsers.length > 0 && selectedUsers.length < users.length;

  const getStatusBadge = (status: AdminUser['status']) => {
    const statusConfig = {
      active: 'bg-green-100 text-green-800',
      suspended: 'bg-yellow-100 text-yellow-800',
      deleted: 'bg-red-100 text-red-800',
    };
    return statusConfig[status] || 'bg-gray-100 text-gray-800';
  };

  const getRoleBadge = (role: AdminUser['role']) => {
    const roleConfig = {
      admin: 'bg-purple-100 text-purple-800',
      user: 'bg-blue-100 text-blue-800',
    };
    return roleConfig[role] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className='overflow-x-auto'>
      <table className='min-w-full divide-y divide-gray-200'>
        <thead className='bg-gray-50'>
          <tr>
            <th className='px-6 py-3 text-left'>
              <input
                type='checkbox'
                checked={allSelected}
                ref={input => {
                  if (input) input.indeterminate = someSelected;
                }}
                onChange={e => onSelectAll(e.target.checked)}
                className='rounded border-gray-300 text-blue-600 focus:ring-blue-500'
              />
            </th>
            <th className='px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500'>
              User
            </th>
            <th className='px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500'>
              Role
            </th>
            <th className='px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500'>
              Status
            </th>
            <th className='px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500'>
              Activity
            </th>
            <th className='px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500'>
              Actions
            </th>
          </tr>
        </thead>
        <tbody className='divide-y divide-gray-200 bg-white'>
          {users.map(user => (
            <tr key={user.id} className='hover:bg-gray-50'>
              <td className='px-6 py-4'>
                <input
                  type='checkbox'
                  checked={selectedUsers.includes(user.id)}
                  onChange={() => onSelectUser(user.id)}
                  className='rounded border-gray-300 text-blue-600 focus:ring-blue-500'
                />
              </td>
              <td className='px-6 py-4'>
                <div className='flex items-center'>
                  {user.avatar && (
                    <div className='relative mr-3 inline-block'>
                      <img
                        className='h-8 w-8 rounded-full'
                        src={user.avatar}
                        alt={user.name}
                      />
                      <SubscriptionBadge
                        tier={
                          (user.subscription?.plan as
                            | 'free'
                            | 'pro'
                            | 'max'
                            | 'enterprise') || 'free'
                        }
                        size='sm'
                        showTooltip={true}
                      />
                    </div>
                  )}
                  <div>
                    <div className='text-sm font-medium text-gray-900'>
                      {user.name}
                    </div>
                    <div className='text-sm text-gray-500'>{user.email}</div>
                  </div>
                </div>
              </td>
              <td className='px-6 py-4'>
                <span
                  className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${getRoleBadge(user.role)}`}
                >
                  {user.role}
                </span>
              </td>
              <td className='px-6 py-4'>
                <span
                  className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${getStatusBadge(user.status)}`}
                >
                  {user.status}
                </span>
              </td>
              <td className='px-6 py-4 text-sm text-gray-900'>
                <div>{user.generationsCount} generations</div>
                <div className='text-gray-500'>
                  {user.creditsUsed} credits used
                </div>
              </td>
              <td className='space-x-2 px-6 py-4 text-sm font-medium'>
                <button
                  onClick={() => onViewUser(user)}
                  className='text-blue-600 hover:text-blue-900'
                >
                  View
                </button>
                {user.status === 'active' && (
                  <button
                    onClick={() => onUpdateStatus(user.id, 'suspended')}
                    className='text-yellow-600 hover:text-yellow-900'
                  >
                    Suspend
                  </button>
                )}
                {user.status === 'suspended' && (
                  <button
                    onClick={() => onUpdateStatus(user.id, 'active')}
                    className='text-green-600 hover:text-green-900'
                  >
                    Activate
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

interface UserDetailModalProps {
  user: AdminUser | null;
  isOpen: boolean;
  onClose: () => void;
}

const UserDetailModal: React.FC<UserDetailModalProps> = ({
  user,
  isOpen,
  onClose,
}) => {
  if (!user) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title='User Details' size='lg'>
      <div className='space-y-6'>
        <div className='flex items-center space-x-4'>
          {user.avatar && (
            <div className='relative inline-block'>
              <img
                className='h-16 w-16 rounded-full'
                src={user.avatar}
                alt={user.name}
              />
              <SubscriptionBadge
                tier={
                  (user.subscription?.plan as
                    | 'free'
                    | 'pro'
                    | 'max'
                    | 'enterprise') || 'free'
                }
                size='md'
                showTooltip={true}
              />
            </div>
          )}
          <div>
            <h3 className='text-lg font-medium text-gray-900'>{user.name}</h3>
            <p className='text-gray-500'>{user.email}</p>
          </div>
        </div>

        <div className='grid grid-cols-2 gap-4'>
          <div>
            <label className='block text-sm font-medium text-gray-700'>
              Role
            </label>
            <p className='mt-1 text-sm text-gray-900'>{user.role}</p>
          </div>
          <div>
            <label className='block text-sm font-medium text-gray-700'>
              Status
            </label>
            <p className='mt-1 text-sm text-gray-900'>{user.status}</p>
          </div>
          <div>
            <label className='block text-sm font-medium text-gray-700'>
              Created
            </label>
            <p className='mt-1 text-sm text-gray-900'>
              {user.createdAt.toLocaleDateString()}
            </p>
          </div>
          <div>
            <label className='block text-sm font-medium text-gray-700'>
              Last Login
            </label>
            <p className='mt-1 text-sm text-gray-900'>
              {user.lastLoginAt.toLocaleDateString()}
            </p>
          </div>
          <div>
            <label className='block text-sm font-medium text-gray-700'>
              Generations
            </label>
            <p className='mt-1 text-sm text-gray-900'>
              {user.generationsCount}
            </p>
          </div>
          <div>
            <label className='block text-sm font-medium text-gray-700'>
              Credits Used
            </label>
            <p className='mt-1 text-sm text-gray-900'>{user.creditsUsed}</p>
          </div>
        </div>

        {user.subscription && (
          <div>
            <label className='block text-sm font-medium text-gray-700'>
              Subscription
            </label>
            <div className='mt-1 rounded-md bg-gray-50 p-3'>
              <p className='text-sm text-gray-900'>
                Plan:{' '}
                <span className='font-medium'>{user.subscription.plan}</span>
              </p>
              <p className='text-sm text-gray-900'>
                Status:{' '}
                <span className='font-medium'>{user.subscription.status}</span>
              </p>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};

export const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [showUserDetail, setShowUserDetail] = useState(false);
  const [filters, setFilters] = useState<UserFilters>({});

  useEffect(() => {
    fetchUsers();
  }, [filters]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const data = await adminService.getUsers(filters);
      setUsers(data);
    } catch (error) {
      console.error('Failed to fetch users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectUser = (userId: string) => {
    setSelectedUsers(prev =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleSelectAll = (selected: boolean) => {
    setSelectedUsers(selected ? users.map(user => user.id) : []);
  };

  const handleViewUser = (user: AdminUser) => {
    setSelectedUser(user);
    setShowUserDetail(true);
  };

  const handleUpdateStatus = async (
    userId: string,
    status: AdminUser['status']
  ) => {
    try {
      await adminService.updateUserStatus(userId, status);
      await fetchUsers();
    } catch (error) {
      console.error('Failed to update user status:', error);
    }
  };

  const handleBatchOperation = async (type: BatchOperation['type']) => {
    if (selectedUsers.length === 0) return;

    try {
      await adminService.batchUpdateUsers({
        type,
        targetIds: selectedUsers,
      });
      setSelectedUsers([]);
      await fetchUsers();
    } catch (error) {
      console.error('Failed to perform batch operation:', error);
    }
  };

  const handleFilterChange = (key: keyof UserFilters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className='space-y-6'>
      {/* Filters */}
      <Card className='p-6'>
        <div className='grid grid-cols-1 gap-4 md:grid-cols-4'>
          <Input
            placeholder='Search users...'
            value={filters.search || ''}
            onChange={e => handleFilterChange('search', e.target.value)}
          />
          <Select
            value={filters.role || 'all'}
            onChange={e => handleFilterChange('role', e.target.value)}
            options={[
              { value: 'all', label: 'All Roles' },
              { value: 'user', label: 'User' },
              { value: 'admin', label: 'Admin' },
            ]}
          />
          <Select
            value={filters.status || 'all'}
            onChange={e => handleFilterChange('status', e.target.value)}
            options={[
              { value: 'all', label: 'All Status' },
              { value: 'active', label: 'Active' },
              { value: 'suspended', label: 'Suspended' },
              { value: 'deleted', label: 'Deleted' },
            ]}
          />
          <Select
            value={filters.plan || 'all'}
            onChange={e => handleFilterChange('plan', e.target.value)}
            options={[
              { value: 'all', label: 'All Plans' },
              { value: 'free', label: 'Free' },
              { value: 'basic', label: 'Basic' },
              { value: 'pro', label: 'Pro' },
              { value: 'enterprise', label: 'Enterprise' },
            ]}
          />
        </div>
      </Card>

      {/* Batch Actions */}
      {selectedUsers.length > 0 && (
        <Card className='p-4'>
          <div className='flex items-center justify-between'>
            <span className='text-sm text-gray-600'>
              {selectedUsers.length} user{selectedUsers.length > 1 ? 's' : ''}{' '}
              selected
            </span>
            <div className='space-x-2'>
              <Button
                variant='outline'
                size='sm'
                onClick={() => handleBatchOperation('suspend')}
              >
                Suspend
              </Button>
              <Button
                variant='outline'
                size='sm'
                onClick={() => handleBatchOperation('unsuspend')}
              >
                Activate
              </Button>
              <Button
                variant='danger'
                size='sm'
                onClick={() => handleBatchOperation('delete')}
              >
                Delete
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Users Table */}
      <Card>
        {loading ? (
          <div className='flex h-64 items-center justify-center'>
            <Spinner size='lg' />
          </div>
        ) : (
          <UserTable
            users={users}
            selectedUsers={selectedUsers}
            onSelectUser={handleSelectUser}
            onSelectAll={handleSelectAll}
            onViewUser={handleViewUser}
            onUpdateStatus={handleUpdateStatus}
          />
        )}
      </Card>

      {/* User Detail Modal */}
      <UserDetailModal
        user={selectedUser}
        isOpen={showUserDetail}
        onClose={() => setShowUserDetail(false)}
      />
    </div>
  );
};
