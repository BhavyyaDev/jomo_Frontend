import { vi } from 'vitest';
import { adminService } from '../adminService';
import type { UserFilters, AdminTemplateFilters, BatchOperation, UploadTemplateData } from '../../types/admin';

// Mock setTimeout for async operations
vi.useFakeTimers();

// Mock URL.createObjectURL
global.URL.createObjectURL = vi.fn(() => 'mocked-url');

describe('AdminService', () => {
  afterEach(() => {
    vi.clearAllTimers();
  });

  describe('System Metrics', () => {
    it('should fetch system metrics', async () => {
      const promise = adminService.getSystemMetrics();
      vi.advanceTimersByTime(500);
      
      const metrics = await promise;
      
      expect(metrics).toHaveProperty('totalUsers');
      expect(metrics).toHaveProperty('activeUsers');
      expect(metrics).toHaveProperty('totalGenerations');
      expect(metrics).toHaveProperty('systemHealth');
      expect(typeof metrics.totalUsers).toBe('number');
      expect(['healthy', 'warning', 'critical']).toContain(metrics.systemHealth);
    });

    it('should fetch user analytics', async () => {
      const promise = adminService.getUserAnalytics();
      vi.advanceTimersByTime(500);
      
      const analytics = await promise;
      
      expect(analytics).toHaveProperty('newUsersToday');
      expect(analytics).toHaveProperty('activeUsersToday');
      expect(analytics).toHaveProperty('topUsers');
      expect(Array.isArray(analytics.topUsers)).toBe(true);
      expect(analytics.topUsers.length).toBeGreaterThan(0);
    });
  });

  describe('User Management', () => {
    it('should fetch users without filters', async () => {
      const promise = adminService.getUsers();
      vi.advanceTimersByTime(300);
      
      const users = await promise;
      
      expect(Array.isArray(users)).toBe(true);
      expect(users.length).toBeGreaterThan(0);
      expect(users[0]).toHaveProperty('id');
      expect(users[0]).toHaveProperty('email');
      expect(users[0]).toHaveProperty('role');
    });

    it('should filter users by search term', async () => {
      const filters: UserFilters = { search: 'john' };
      const promise = adminService.getUsers(filters);
      vi.advanceTimersByTime(300);
      
      const users = await promise;
      
      expect(users.length).toBeGreaterThan(0);
      expect(
        users.some(user => 
          user.name.toLowerCase().includes('john') || 
          user.email.toLowerCase().includes('john')
        )
      ).toBe(true);
    });

    it('should update user status', async () => {
      const promise = adminService.updateUserStatus('1', 'suspended');
      vi.advanceTimersByTime(300);
      
      await expect(promise).resolves.toBeUndefined();
    });
  });

  describe('Template Management', () => {
    it('should fetch templates without filters', async () => {
      const promise = adminService.getTemplates();
      vi.advanceTimersByTime(300);
      
      const templates = await promise;
      
      expect(Array.isArray(templates)).toBe(true);
      expect(templates.length).toBeGreaterThan(0);
      expect(templates[0]).toHaveProperty('id');
      expect(templates[0]).toHaveProperty('name');
      expect(templates[0]).toHaveProperty('status');
    });

    it('should upload new template', async () => {
      const mockFile = new File(['template content'], 'template.psd', { type: 'image/psd' });
      const mockThumbnail = new File(['thumbnail'], 'thumb.jpg', { type: 'image/jpeg' });
      
      const uploadData: UploadTemplateData = {
        name: 'Test Template',
        description: 'Test description',
        category: 'Business',
        tags: ['test', 'business'],
        file: mockFile,
        thumbnail: mockThumbnail,
      };
      
      const promise = adminService.uploadTemplate(uploadData);
      vi.advanceTimersByTime(1000);
      
      const template = await promise;
      
      expect(template).toHaveProperty('id');
      expect(template.name).toBe('Test Template');
      expect(template.status).toBe('pending');
      expect(template.tags).toEqual(['test', 'business']);
    });
  });

  describe('System Monitoring', () => {
    it('should fetch health checks', async () => {
      const promise = adminService.getHealthChecks();
      vi.advanceTimersByTime(200);
      
      const healthChecks = await promise;
      
      expect(Array.isArray(healthChecks)).toBe(true);
      expect(healthChecks.length).toBeGreaterThan(0);
      expect(healthChecks[0]).toHaveProperty('service');
      expect(healthChecks[0]).toHaveProperty('status');
      expect(healthChecks[0]).toHaveProperty('responseTime');
      expect(['healthy', 'degraded', 'unhealthy']).toContain(healthChecks[0].status);
    });

    it('should run health check for specific service', async () => {
      const promise = adminService.runHealthCheck('API Gateway');
      vi.advanceTimersByTime(1000);
      
      const healthCheck = await promise;
      
      expect(healthCheck).toHaveProperty('service');
      expect(healthCheck.service).toBe('API Gateway');
      expect(healthCheck).toHaveProperty('lastChecked');
      expect(healthCheck.lastChecked).toBeInstanceOf(Date);
    });
  });
});