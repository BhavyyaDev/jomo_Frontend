export interface GenerationStep {
  id: string;
  title: string;
  description: string;
  isCompleted: boolean;
  isActive: boolean;
}

export interface GenerationWizardData {
  profileId: string | null;
  templateId: string | null;
  customizations?: {
    text?: string;
    colors?: string[];
    fonts?: string[];
  };
}

export interface GenerationCostCalculation {
  baseCredits: number;
  complexityMultiplier: number;
  customizationCredits: number;
  totalCredits: number;
  breakdown: {
    label: string;
    credits: number;
  }[];
}

export interface GenerationProgress {
  jobId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  stage: string;
  estimatedTimeRemaining?: number;
  error?: string;
}

export interface GenerationResult {
  jobId: string;
  imageUrl: string;
  downloadUrls: {
    original: string;
    high: string;
    medium: string;
    low: string;
    thumbnail: string;
  };
  metadata: {
    dimensions: { width: number; height: number };
    format: string;
    size: number;
    createdAt: Date;
  };
}

export interface ShareOptions {
  platform: 'facebook' | 'instagram' | 'twitter' | 'linkedin' | 'whatsapp';
  format: 'original' | 'optimized';
  includeWatermark: boolean;
}
