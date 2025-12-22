export interface SystemMetrics {
  totalUsers: number;
  activeUsers: number;
  totalGenerations: number;
  totalCreditsUsed: number;
  systemHealth: 'healthy' | 'warning' | 'critical';
  uptime: number;
  responseTime: number;
  errorRate: number;
}

export interface UserAnalytics {
  newUsersToday: number;
  newUsersThisWeek: number;
  newUsersThisMonth: number;
  activeUsersToday: number;
  activeUsersThisWeek: number;
  activeUsersThisMonth: number;
  topUsers: Array<{
    id: string;
    name: string;
    email: string;
    generationsCount: number;
    creditsUsed: number;
  }>;
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  role: 'user' | 'admin';
  status: 'active' | 'suspended' | 'deleted';
  createdAt: Date;
  lastLoginAt: Date;
  generationsCount: number;
  creditsUsed: number;
  subscription?: {
    plan: string;
    status: string;
  };
}

export interface AdminTemplate {
  id: string;
  name: string;
  description: string;
  thumbnail: string;
  category: string;
  tags: string[];
  status: 'active' | 'inactive' | 'pending';
  usageCount: number;
  rating: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface HealthCheck {
  service: string;
  status: 'healthy' | 'unhealthy' | 'degraded';
  responseTime: number;
  lastChecked: Date;
  details?: string;
}

export interface UserFilters {
  search?: string;
  role?: 'user' | 'admin' | 'all';
  status?: 'active' | 'suspended' | 'deleted' | 'all';
  plan?: 'free' | 'basic' | 'pro' | 'enterprise' | 'all';
  dateRange?: {
    start: Date;
    end: Date;
  };
}

export interface AdminTemplateFilters {
  search?: string;
  category?: string;
  status?: 'active' | 'inactive' | 'pending' | 'all';
  tags?: string[];
  dateRange?: {
    start: Date;
    end: Date;
  };
}

export interface BatchOperation {
  type: 'activate' | 'deactivate' | 'delete' | 'suspend' | 'unsuspend';
  targetIds: string[];
  reason?: string;
}

export interface UploadTemplateData {
  name: string;
  description: string;
  category: string;
  tags: string[];
  file: File;
  thumbnail?: File;
}
