import React, { useState } from 'react';
import { Layout } from '../components/layout/Layout';
import { AdminDashboard } from '../components/admin/AdminDashboard';
import { UserManagement } from '../components/admin/UserManagement';
import { TemplateManagement } from '../components/admin/TemplateManagement';
import { SystemMonitoring } from '../components/admin/SystemMonitoring';
import { Card } from '../components/ui/Card';

type AdminTab = 'dashboard' | 'users' | 'templates' | 'monitoring';

interface TabButtonProps {
  tab: AdminTab;
  activeTab: AdminTab;
  onClick: (tab: AdminTab) => void;
  children: React.ReactNode;
}

const TabButton: React.FC<TabButtonProps> = ({
  tab,
  activeTab,
  onClick,
  children,
}) => {
  const isActive = tab === activeTab;

  return (
    <button
      onClick={() => onClick(tab)}
      className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
        isActive
          ? 'bg-blue-600 text-white'
          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
      }`}
    >
      {children}
    </button>
  );
};

export const AdminPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <AdminDashboard />;
      case 'users':
        return <UserManagement />;
      case 'templates':
        return <TemplateManagement />;
      case 'monitoring':
        return <SystemMonitoring />;
      default:
        return <AdminDashboard />;
    }
  };

  return (
    <Layout>
      <div className='space-y-6'>
        {/* Header */}
        <div className='bg-white shadow'>
          <div className='px-6 py-4'>
            <h1 className='text-2xl font-bold text-gray-900'>Admin Panel</h1>
            <p className='mt-1 text-gray-600'>
              Manage users, templates, and monitor system health
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <Card className='p-1'>
          <nav className='flex space-x-1'>
            <TabButton
              tab='dashboard'
              activeTab={activeTab}
              onClick={setActiveTab}
            >
              Dashboard
            </TabButton>
            <TabButton tab='users' activeTab={activeTab} onClick={setActiveTab}>
              User Management
            </TabButton>
            <TabButton
              tab='templates'
              activeTab={activeTab}
              onClick={setActiveTab}
            >
              Templates
            </TabButton>
            <TabButton
              tab='monitoring'
              activeTab={activeTab}
              onClick={setActiveTab}
            >
              System Monitoring
            </TabButton>
          </nav>
        </Card>

        {/* Content */}
        <div className='min-h-screen'>{renderContent()}</div>
      </div>
    </Layout>
  );
};
