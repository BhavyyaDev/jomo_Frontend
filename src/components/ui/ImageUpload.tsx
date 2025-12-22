import React, { useState, useRef, useCallback } from 'react';
import { Upload, X, Image as ImageIcon } from 'lucide-react';
import { Button } from './Button';
import type {
  ImageUploadResult,
  ImageUploadOptions,
} from '../../types/profile';
import { profileService } from '../../services/profileService';

export interface ImageUploadProps {
  value?: string;
  onChange: (result: ImageUploadResult | null) => void;
  onError?: (error: string) => void;
  options?: ImageUploadOptions;
  className?: string;
  disabled?: boolean;
  label?: string;
  helperText?: string;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({
  value,
  onChange,
  onError,
  options,
  className = '',
  disabled = false,
  label,
  helperText,
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = useCallback(
    async (file: File) => {
      if (disabled) return;

      setIsUploading(true);
      try {
        const result = await profileService.uploadImage(file, options);
        onChange(result);
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : 'Upload failed';
        onError?.(errorMessage);
      } finally {
        setIsUploading(false);
      }
    },
    [disabled, onChange, onError, options]
  );

  const handleFileSelect = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (file) {
        handleFileUpload(file);
      }
    },
    [handleFileUpload]
  );

  const handleDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      setDragActive(false);

      if (disabled) return;

      const file = event.dataTransfer.files?.[0];
      if (file && file.type.startsWith('image/')) {
        handleFileUpload(file);
      } else {
        onError?.('Please drop an image file');
      }
    },
    [disabled, handleFileUpload, onError]
  );

  const handleDragOver = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      if (!disabled) {
        setDragActive(true);
      }
    },
    [disabled]
  );

  const handleDragLeave = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    setDragActive(false);
  }, []);

  const handleRemove = useCallback(() => {
    onChange(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [onChange]);

  const handleClick = useCallback(() => {
    if (!disabled && fileInputRef.current) {
      fileInputRef.current.click();
    }
  }, [disabled]);

  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label className='mb-2 block text-sm font-medium text-foreground'>
          {label}
        </label>
      )}

      <div
        className={`relative rounded-lg border-2 border-dashed transition-colors ${dragActive ? 'border-primary bg-primary/5' : 'border-border'} ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:border-primary/50'} ${value ? 'p-2' : 'p-8'} `}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={!value ? handleClick : undefined}
      >
        <input
          ref={fileInputRef}
          type='file'
          accept='image/*'
          onChange={handleFileSelect}
          className='hidden'
          disabled={disabled}
        />

        {value ? (
          <div className='group relative'>
            <img
              src={value}
              alt='Uploaded image'
              className='h-48 w-full rounded-md object-cover'
            />
            <div className='absolute inset-0 flex items-center justify-center rounded-md bg-black/50 opacity-0 transition-opacity group-hover:opacity-100'>
              <div className='flex gap-2'>
                <Button
                  size='sm'
                  variant='secondary'
                  onClick={handleClick}
                  disabled={disabled || isUploading}
                >
                  <Upload className='h-4 w-4' />
                  Replace
                </Button>
                <Button
                  size='sm'
                  variant='danger'
                  onClick={handleRemove}
                  disabled={disabled || isUploading}
                >
                  <X className='h-4 w-4' />
                  Remove
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className='text-center'>
            {isUploading ? (
              <div className='flex flex-col items-center'>
                <div className='mb-4 h-8 w-8 animate-spin rounded-full border-b-2 border-primary'></div>
                <p className='text-sm text-muted-foreground'>Uploading...</p>
              </div>
            ) : (
              <div className='flex flex-col items-center'>
                <ImageIcon className='mb-4 h-12 w-12 text-muted-foreground' />
                <p className='mb-2 text-sm font-medium text-foreground'>
                  Drop an image here, or click to select
                </p>
                <p className='text-xs text-muted-foreground'>
                  PNG, JPG, WEBP up to{' '}
                  {options?.maxSize
                    ? `${Math.round(options.maxSize / 1024 / 1024)}MB`
                    : '5MB'}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {helperText && (
        <p className='mt-1 text-sm text-muted-foreground'>{helperText}</p>
      )}
    </div>
  );
};
