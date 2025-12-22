import React, { useEffect, useState } from 'react';
import type {
  AdminTemplate,
  AdminTemplateFilters,
  BatchOperation,
  UploadTemplateData,
} from '../../types/admin';
import { adminService } from '../../services/adminService';
import { Card } from '../ui/Card';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { Spinner } from '../ui/Spinner';
import { Textarea } from '../ui/Textarea';

interface TemplateGridProps {
  templates: AdminTemplate[];
  selectedTemplates: string[];
  onSelectTemplate: (templateId: string) => void;
  onSelectAll: (selected: boolean) => void;
  onUpdateStatus: (templateId: string, status: AdminTemplate['status']) => void;
}

const TemplateGrid: React.FC<TemplateGridProps> = ({
  templates,
  selectedTemplates,
  onSelectTemplate,
  onSelectAll,
  onUpdateStatus,
}) => {
  const allSelected =
    templates.length > 0 && selectedTemplates.length === templates.length;
  const someSelected =
    selectedTemplates.length > 0 && selectedTemplates.length < templates.length;

  const getStatusBadge = (status: AdminTemplate['status']) => {
    const statusConfig = {
      active: 'bg-green-100 text-green-800',
      inactive: 'bg-gray-100 text-gray-800',
      pending: 'bg-yellow-100 text-yellow-800',
    };
    return statusConfig[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className='space-y-4'>
      {/* Select All Header */}
      <div className='flex items-center space-x-2 rounded-lg bg-gray-50 p-4'>
        <input
          type='checkbox'
          checked={allSelected}
          ref={input => {
            if (input) input.indeterminate = someSelected;
          }}
          onChange={e => onSelectAll(e.target.checked)}
          className='rounded border-gray-300 text-blue-600 focus:ring-blue-500'
        />
        <span className='text-sm text-gray-600'>
          Select all templates ({templates.length})
        </span>
      </div>

      {/* Template Grid */}
      <div className='grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
        {templates.map(template => (
          <div
            key={template.id}
            className='overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm'
          >
            <div className='relative'>
              <input
                type='checkbox'
                checked={selectedTemplates.includes(template.id)}
                onChange={() => onSelectTemplate(template.id)}
                className='absolute left-2 top-2 z-10 rounded border-gray-300 text-blue-600 focus:ring-blue-500'
              />
              <img
                src={template.thumbnail}
                alt={template.name}
                className='h-48 w-full object-cover'
              />
              <div className='absolute right-2 top-2'>
                <span
                  className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${getStatusBadge(template.status)}`}
                >
                  {template.status}
                </span>
              </div>
            </div>
            <div className='p-4'>
              <h3 className='mb-1 font-semibold text-gray-900'>
                {template.name}
              </h3>
              <p className='mb-2 line-clamp-2 text-sm text-gray-600'>
                {template.description}
              </p>
              <div className='mb-3 flex items-center justify-between text-xs text-gray-500'>
                <span>{template.category}</span>
                <span>{template.usageCount} uses</span>
              </div>
              <div className='flex items-center justify-between'>
                <div className='flex items-center space-x-1'>
                  <span className='text-yellow-400'>★</span>
                  <span className='text-sm text-gray-600'>
                    {template.rating.toFixed(1)}
                  </span>
                </div>
                <div className='space-x-1'>
                  {template.status === 'pending' && (
                    <>
                      <button
                        onClick={() => onUpdateStatus(template.id, 'active')}
                        className='rounded bg-green-100 px-2 py-1 text-xs text-green-800 hover:bg-green-200'
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => onUpdateStatus(template.id, 'inactive')}
                        className='rounded bg-red-100 px-2 py-1 text-xs text-red-800 hover:bg-red-200'
                      >
                        Reject
                      </button>
                    </>
                  )}
                  {template.status === 'active' && (
                    <button
                      onClick={() => onUpdateStatus(template.id, 'inactive')}
                      className='rounded bg-gray-100 px-2 py-1 text-xs text-gray-800 hover:bg-gray-200'
                    >
                      Deactivate
                    </button>
                  )}
                  {template.status === 'inactive' && (
                    <button
                      onClick={() => onUpdateStatus(template.id, 'active')}
                      className='rounded bg-green-100 px-2 py-1 text-xs text-green-800 hover:bg-green-200'
                    >
                      Activate
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

interface UploadTemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (data: UploadTemplateData) => Promise<void>;
}

const UploadTemplateModal: React.FC<UploadTemplateModalProps> = ({
  isOpen,
  onClose,
  onUpload,
}) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    tags: '',
  });
  const [file, setFile] = useState<File | null>(null);
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    try {
      setUploading(true);
      await onUpload({
        ...formData,
        tags: formData.tags
          .split(',')
          .map(tag => tag.trim())
          .filter(Boolean),
        file,
        thumbnail: thumbnail || undefined,
      });
      onClose();
      setFormData({ name: '', description: '', category: '', tags: '' });
      setFile(null);
      setThumbnail(null);
    } catch (error) {
      console.error('Upload failed:', error);
    } finally {
      setUploading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title='Upload Template' size='lg'>
      <form onSubmit={handleSubmit} className='space-y-4'>
        <div>
          <label className='mb-1 block text-sm font-medium text-gray-700'>
            Template Name
          </label>
          <Input
            value={formData.name}
            onChange={e =>
              setFormData(prev => ({ ...prev, name: e.target.value }))
            }
            required
          />
        </div>

        <div>
          <label className='mb-1 block text-sm font-medium text-gray-700'>
            Description
          </label>
          <Textarea
            value={formData.description}
            onChange={e =>
              setFormData(prev => ({ ...prev, description: e.target.value }))
            }
            rows={3}
            required
          />
        </div>

        <div>
          <label className='mb-1 block text-sm font-medium text-gray-700'>
            Category
          </label>
          <Select
            value={formData.category}
            onChange={e =>
              setFormData(prev => ({ ...prev, category: e.target.value }))
            }
            required
            placeholder='Select Category'
            options={[
              { value: 'Business', label: 'Business' },
              { value: 'Events', label: 'Events' },
              { value: 'Marketing', label: 'Marketing' },
              { value: 'Social Media', label: 'Social Media' },
              { value: 'Education', label: 'Education' },
            ]}
          />
        </div>

        <div>
          <label className='mb-1 block text-sm font-medium text-gray-700'>
            Tags (comma-separated)
          </label>
          <Input
            value={formData.tags}
            onChange={e =>
              setFormData(prev => ({ ...prev, tags: e.target.value }))
            }
            placeholder='business, professional, modern'
          />
        </div>

        <div>
          <label className='mb-1 block text-sm font-medium text-gray-700'>
            Template File
          </label>
          <input
            type='file'
            accept='.psd,.ai,.svg,.png,.jpg,.jpeg'
            onChange={e => setFile(e.target.files?.[0] || null)}
            className='block w-full text-sm text-gray-500 file:mr-4 file:rounded-full file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-blue-700 hover:file:bg-blue-100'
            required
          />
        </div>

        <div>
          <label className='mb-1 block text-sm font-medium text-gray-700'>
            Thumbnail (optional)
          </label>
          <input
            type='file'
            accept='.png,.jpg,.jpeg'
            onChange={e => setThumbnail(e.target.files?.[0] || null)}
            className='block w-full text-sm text-gray-500 file:mr-4 file:rounded-full file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-blue-700 hover:file:bg-blue-100'
          />
        </div>

        <div className='flex justify-end space-x-3 pt-4'>
          <Button type='button' variant='outline' onClick={onClose}>
            Cancel
          </Button>
          <Button type='submit' loading={uploading}>
            Upload Template
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export const TemplateManagement: React.FC = () => {
  const [templates, setTemplates] = useState<AdminTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTemplates, setSelectedTemplates] = useState<string[]>([]);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [filters, setFilters] = useState<AdminTemplateFilters>({});

  useEffect(() => {
    fetchTemplates();
  }, [filters]);

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      const data = await adminService.getTemplates(filters);
      setTemplates(data);
    } catch (error) {
      console.error('Failed to fetch templates:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectTemplate = (templateId: string) => {
    setSelectedTemplates(prev =>
      prev.includes(templateId)
        ? prev.filter(id => id !== templateId)
        : [...prev, templateId]
    );
  };

  const handleSelectAll = (selected: boolean) => {
    setSelectedTemplates(
      selected ? templates.map(template => template.id) : []
    );
  };

  const handleUpdateStatus = async (
    templateId: string,
    status: AdminTemplate['status']
  ) => {
    try {
      await adminService.updateTemplateStatus(templateId, status);
      await fetchTemplates();
    } catch (error) {
      console.error('Failed to update template status:', error);
    }
  };

  const handleBatchOperation = async (type: BatchOperation['type']) => {
    if (selectedTemplates.length === 0) return;

    try {
      await adminService.batchUpdateTemplates({
        type,
        targetIds: selectedTemplates,
      });
      setSelectedTemplates([]);
      await fetchTemplates();
    } catch (error) {
      console.error('Failed to perform batch operation:', error);
    }
  };

  const handleUploadTemplate = async (data: UploadTemplateData) => {
    await adminService.uploadTemplate(data);
    await fetchTemplates();
  };

  const handleFilterChange = (key: keyof AdminTemplateFilters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className='space-y-6'>
      {/* Header */}
      <div className='flex items-center justify-between'>
        <h2 className='text-2xl font-bold text-gray-900'>
          Template Management
        </h2>
        <Button onClick={() => setShowUploadModal(true)}>
          Upload Template
        </Button>
      </div>

      {/* Filters */}
      <Card className='p-6'>
        <div className='grid grid-cols-1 gap-4 md:grid-cols-4'>
          <Input
            placeholder='Search templates...'
            value={filters.search || ''}
            onChange={e => handleFilterChange('search', e.target.value)}
          />
          <Select
            value={filters.category || ''}
            onChange={e => handleFilterChange('category', e.target.value)}
            options={[
              { value: '', label: 'All Categories' },
              { value: 'Business', label: 'Business' },
              { value: 'Events', label: 'Events' },
              { value: 'Marketing', label: 'Marketing' },
              { value: 'Social Media', label: 'Social Media' },
              { value: 'Education', label: 'Education' },
            ]}
          />
          <Select
            value={filters.status || 'all'}
            onChange={e => handleFilterChange('status', e.target.value)}
            options={[
              { value: 'all', label: 'All Status' },
              { value: 'active', label: 'Active' },
              { value: 'inactive', label: 'Inactive' },
              { value: 'pending', label: 'Pending' },
            ]}
          />
          <div className='flex space-x-2'>
            <Button variant='outline' size='sm' onClick={() => setFilters({})}>
              Clear Filters
            </Button>
          </div>
        </div>
      </Card>

      {/* Batch Actions */}
      {selectedTemplates.length > 0 && (
        <Card className='p-4'>
          <div className='flex items-center justify-between'>
            <span className='text-sm text-gray-600'>
              {selectedTemplates.length} template
              {selectedTemplates.length > 1 ? 's' : ''} selected
            </span>
            <div className='space-x-2'>
              <Button
                variant='outline'
                size='sm'
                onClick={() => handleBatchOperation('activate')}
              >
                Activate
              </Button>
              <Button
                variant='outline'
                size='sm'
                onClick={() => handleBatchOperation('deactivate')}
              >
                Deactivate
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

      {/* Templates Grid */}
      <Card className='p-6'>
        {loading ? (
          <div className='flex h-64 items-center justify-center'>
            <Spinner size='lg' />
          </div>
        ) : (
          <TemplateGrid
            templates={templates}
            selectedTemplates={selectedTemplates}
            onSelectTemplate={handleSelectTemplate}
            onSelectAll={handleSelectAll}
            onUpdateStatus={handleUpdateStatus}
          />
        )}
      </Card>

      {/* Upload Modal */}
      <UploadTemplateModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        onUpload={handleUploadTemplate}
      />
    </div>
  );
};
