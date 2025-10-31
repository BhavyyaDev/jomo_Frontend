import React, { useState, useEffect } from 'react';
import { HexColorPicker } from 'react-colorful';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

export interface ColorPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  color: string;
  onChange: (color: string) => void;
  label: string;
  previewText?: string;
}

const ColorPickerModal: React.FC<ColorPickerModalProps> = ({
  isOpen,
  onClose,
  color,
  onChange,
  label,
  previewText = 'Preview',
}) => {
  const [localColor, setLocalColor] = useState(color);
  const [hexInput, setHexInput] = useState(color);
  const [error, setError] = useState('');

  // Sync local state with prop when modal opens
  useEffect(() => {
    if (isOpen) {
      setLocalColor(color);
      setHexInput(color);
      setError('');
    }
  }, [isOpen, color]);

  const validateHexColor = (hex: string): boolean => {
    const hexPattern = /^#[0-9A-Fa-f]{6}$/;
    return hexPattern.test(hex);
  };

  const handleHexInputChange = (value: string) => {
    setHexInput(value);
    
    if (validateHexColor(value)) {
      setLocalColor(value);
      setError('');
    } else if (value.length === 7) {
      setError('Invalid hex color format');
    }
  };

  const handleApply = () => {
    if (validateHexColor(localColor)) {
      onChange(localColor);
      onClose();
    } else {
      setError('Please enter a valid hex color');
    }
  };

  const handleCancel = () => {
    setLocalColor(color);
    setHexInput(color);
    setError('');
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleCancel}
      title={`Choose ${label}`}
      size="md"
      closeOnOverlayClick={false}
    >
      <div className="space-y-4">
        {/* Color Picker */}
        <div className="flex justify-center">
          <HexColorPicker
            color={localColor}
            onChange={(newColor) => {
              setLocalColor(newColor);
              setHexInput(newColor);
              setError('');
            }}
            style={{ width: '100%', height: '200px' }}
          />
        </div>

        {/* Hex Input */}
        <div>
          <Input
            label="Hex Color Code"
            value={hexInput}
            onChange={(e) => handleHexInputChange(e.target.value)}
            placeholder="#000000"
            error={error}
            fullWidth
          />
        </div>

        {/* Preview */}
        <div className="flex items-center gap-4 p-4 bg-muted/30 rounded-lg">
          <div
            className="w-16 h-16 rounded-lg border-2 border-border flex-shrink-0"
            style={{ backgroundColor: localColor }}
            aria-label={`Preview of ${localColor}`}
          />
          <div className="flex-1">
            <p className="text-sm font-medium mb-1">Preview</p>
            <p
              className="text-lg font-bold"
              style={{ color: localColor }}
            >
              {previewText}
            </p>
            <p className="text-xs text-muted-foreground mt-1">{localColor}</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="outline" onClick={handleCancel}>
            Cancel
          </Button>
          <Button onClick={handleApply} disabled={!!error}>
            Apply
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export { ColorPickerModal };
