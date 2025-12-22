import type {
  SystemMetrics,
  UserAnalytics,
  AdminUser,
  AdminTemplate,
  HealthCheck,
  UserFilters,
  AdminTemplateFilters,
  BatchOperation,
  UploadTemplateData,
} from '../types/admin';

// Mock data for development - replace with actual API calls
const mockSystemMetrics: SystemMetrics = {
  totalUsers: 1250,
  activeUsers: 890,
  totalGenerations: 15420,
  totalCreditsUsed: 45600,
  systemHealth: 'healthy',
  uptime: 99.8,
  responseTime: 120,
  errorRate: 0.02,
};

const mockUserAnalytics: UserAnalytics = {
  newUsersToday: 12,
  newUsersThisWeek: 85,
  newUsersThisMonth: 340,
  activeUsersToday: 156,
  activeUsersThisWeek: 650,
  activeUsersThisMonth: 890,
  topUsers: [
    {
      id: '1',
      name: 'John Doe',
      email: 'john@example.com',
      generationsCount: 245,
      creditsUsed: 1200,
    },
    {
      id: '2',
      name: 'Jane Smith',
      email: 'jane@example.com',
      generationsCount: 189,
      creditsUsed: 950,
    },
    {
      id: '3',
      name: 'Bob Johnson',
      email: 'bob@example.com',
      generationsCount: 156,
      creditsUsed: 780,
    },
  ],
};

const mockUsers: AdminUser[] = [
  {
    id: '1',
    email: 'john@example.com',
    name: 'John Doe',
    avatar:
      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=32&h=32&fit=crop&crop=face',
    role: 'user',
    status: 'active',
    createdAt: new Date('2024-01-15'),
    lastLoginAt: new Date('2024-01-30'),
    generationsCount: 245,
    creditsUsed: 1200,
    subscription: {
      plan: 'pro',
      status: 'active',
    },
  },
  {
    id: '2',
    email: 'jane@example.com',
    name: 'Jane Smith',
    avatar:
      'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=32&h=32&fit=crop&crop=face',
    role: 'user',
    status: 'active',
    createdAt: new Date('2024-01-10'),
    lastLoginAt: new Date('2024-01-29'),
    generationsCount: 189,
    creditsUsed: 950,
    subscription: {
      plan: 'basic',
      status: 'active',
    },
  },
  {
    id: '3',
    email: 'admin@jomobit.com',
    name: 'Admin User',
    role: 'admin',
    status: 'active',
    createdAt: new Date('2024-01-01'),
    lastLoginAt: new Date('2024-01-30'),
    generationsCount: 0,
    creditsUsed: 0,
  },
];

const mockTemplates: AdminTemplate[] = [
  {
    id: '1',
    name: 'Modern Business Card',
    description: 'Clean and professional business card template',
    thumbnail:
      'https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=300&h=200&fit=crop',
    category: 'Business',
    tags: ['business', 'professional', 'modern'],
    status: 'active',
    usageCount: 1250,
    rating: 4.8,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-15'),
  },
  {
    id: '2',
    name: 'Event Poster',
    description: 'Eye-catching event poster template',
    thumbnail:
      'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=300&h=200&fit=crop',
    category: 'Events',
    tags: ['event', 'poster', 'colorful'],
    status: 'active',
    usageCount: 890,
    rating: 4.6,
    createdAt: new Date('2024-01-05'),
    updatedAt: new Date('2024-01-20'),
  },
];

const mockHealthChecks: HealthCheck[] = [
  {
    service: 'API Gateway',
    status: 'healthy',
    responseTime: 45,
    lastChecked: new Date(),
  },
  {
    service: 'Database',
    status: 'healthy',
    responseTime: 12,
    lastChecked: new Date(),
  },
  {
    service: 'AI Service',
    status: 'healthy',
    responseTime: 1200,
    lastChecked: new Date(),
  },
  {
    service: 'File Storage',
    status: 'healthy',
    responseTime: 89,
    lastChecked: new Date(),
  },
];

class AdminService {
  // System Metrics
  async getSystemMetrics(): Promise<SystemMetrics> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    return mockSystemMetrics;
  }

  async getUserAnalytics(): Promise<UserAnalytics> {
    await new Promise(resolve => setTimeout(resolve, 500));
    return mockUserAnalytics;
  }

  // User Management
  async getUsers(filters?: UserFilters): Promise<AdminUser[]> {
    await new Promise(resolve => setTimeout(resolve, 300));

    let filteredUsers = [...mockUsers];

    if (filters?.search) {
      const search = filters.search.toLowerCase();
      filteredUsers = filteredUsers.filter(
        user =>
          user.name.toLowerCase().includes(search) ||
          user.email.toLowerCase().includes(search)
      );
    }

    if (filters?.role && filters.role !== 'all') {
      filteredUsers = filteredUsers.filter(user => user.role === filters.role);
    }

    if (filters?.status && filters.status !== 'all') {
      filteredUsers = filteredUsers.filter(
        user => user.status === filters.status
      );
    }

    return filteredUsers;
  }

  async getUser(id: string): Promise<AdminUser | null> {
    await new Promise(resolve => setTimeout(resolve, 200));
    return mockUsers.find(user => user.id === id) || null;
  }

  async updateUserStatus(
    id: string,
    status: AdminUser['status']
  ): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 300));
    const user = mockUsers.find(u => u.id === id);
    if (user) {
      user.status = status;
    }
  }

  async batchUpdateUsers(operation: BatchOperation): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 500));
    // Mock implementation - in real app, this would make API calls
    console.log('Batch operation:', operation);
  }

  // Template Management
  async getTemplates(filters?: AdminTemplateFilters): Promise<AdminTemplate[]> {
    await new Promise(resolve => setTimeout(resolve, 300));

    let filteredTemplates = [...mockTemplates];

    if (filters?.search) {
      const search = filters.search.toLowerCase();
      filteredTemplates = filteredTemplates.filter(
        template =>
          template.name.toLowerCase().includes(search) ||
          template.description.toLowerCase().includes(search)
      );
    }

    if (filters?.category) {
      filteredTemplates = filteredTemplates.filter(
        template => template.category === filters.category
      );
    }

    if (filters?.status && filters.status !== 'all') {
      filteredTemplates = filteredTemplates.filter(
        template => template.status === filters.status
      );
    }

    return filteredTemplates;
  }

  async uploadTemplate(data: UploadTemplateData): Promise<AdminTemplate> {
    await new Promise(resolve => setTimeout(resolve, 1000));

    const newTemplate: AdminTemplate = {
      id: Date.now().toString(),
      name: data.name,
      description: data.description,
      thumbnail: URL.createObjectURL(data.thumbnail || data.file),
      category: data.category,
      tags: data.tags,
      status: 'pending',
      usageCount: 0,
      rating: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    mockTemplates.push(newTemplate);
    return newTemplate;
  }

  async updateTemplateStatus(
    id: string,
    status: AdminTemplate['status']
  ): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 300));
    const template = mockTemplates.find(t => t.id === id);
    if (template) {
      template.status = status;
    }
  }

  async batchUpdateTemplates(operation: BatchOperation): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 500));
    console.log('Batch template operation:', operation);
  }

  // System Monitoring
  async getHealthChecks(): Promise<HealthCheck[]> {
    await new Promise(resolve => setTimeout(resolve, 200));
    return mockHealthChecks;
  }

  async runHealthCheck(service: string): Promise<HealthCheck> {
    await new Promise(resolve => setTimeout(resolve, 1000));
    const healthCheck = mockHealthChecks.find(hc => hc.service === service);
    if (healthCheck) {
      healthCheck.lastChecked = new Date();
      healthCheck.responseTime = Math.floor(Math.random() * 100) + 10;
    }
    return healthCheck!;
  }
}

export const adminService = new AdminService();
