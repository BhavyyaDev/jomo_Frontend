import type {
  GenerationCostCalculation,
  GenerationProgress,
  GenerationResult,
} from '../types/generation';
import type { GenerationJob } from '../state/atoms';
import type { Template } from '../types/template';

export interface CreateGenerationJobData {
  profileId: string;
  templateId: string;
  customizations?: {
    text?: string;
    colors?: string[];
    fonts?: string[];
  };
}

class GenerationService {
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async calculateCost(
    template: Template,
    customizations?: CreateGenerationJobData['customizations']
  ): Promise<GenerationCostCalculation> {
    await this.delay(300);

    const baseCredits = 5; // Base cost for any generation

    // Complexity multiplier
    const complexityMultipliers = {
      simple: 1,
      medium: 1.5,
      complex: 2,
    };
    const complexityMultiplier = complexityMultipliers[template.complexity];

    // Customization costs
    let customizationCredits = 0;
    if (customizations?.text) customizationCredits += 2;
    if (customizations?.colors?.length)
      customizationCredits += customizations.colors.length;
    if (customizations?.fonts?.length)
      customizationCredits += customizations.fonts.length;

    const totalCredits = Math.ceil(
      baseCredits * complexityMultiplier + customizationCredits
    );

    const breakdown = [
      { label: 'Base generation', credits: baseCredits },
      {
        label: `${template.complexity} template`,
        credits: Math.ceil(baseCredits * (complexityMultiplier - 1)),
      },
    ];

    if (customizationCredits > 0) {
      breakdown.push({
        label: 'Customizations',
        credits: customizationCredits,
      });
    }

    return {
      baseCredits,
      complexityMultiplier,
      customizationCredits,
      totalCredits,
      breakdown,
    };
  }

  async createGenerationJob(
    data: CreateGenerationJobData
  ): Promise<GenerationJob> {
    await this.delay(500);

    // Calculate cost
    // In a real app, you'd fetch the template first
    const mockTemplate: Template = {
      id: data.templateId,
      name: 'Mock Template',
      description: 'Mock template for cost calculation',
      thumbnail: '',
      previewUrl: '',
      aspectRatio: '1:1',
      tags: [],
      category: 'Mock',
      complexity: 'medium',
      popularity: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const costCalculation = await this.calculateCost(
      mockTemplate,
      data.customizations
    );

    const job: GenerationJob = {
      id: `job_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId: 'current_user', // In real app, get from auth
      profileId: data.profileId,
      templateId: data.templateId,
      status: 'pending',
      progress: 0,
      creditsUsed: costCalculation.totalCredits,
      createdAt: new Date(),
    };

    return job;
  }

  async getGenerationProgress(jobId: string): Promise<GenerationProgress> {
    await this.delay(200);

    // Simulate different stages of generation
    const stages = [
      'Initializing generation',
      'Processing template',
      'Applying profile data',
      'Rendering design',
      'Optimizing output',
      'Finalizing',
    ];

    const randomProgress = Math.floor(Math.random() * 100);
    const stageIndex = Math.floor((randomProgress / 100) * stages.length);
    const currentStage = stages[Math.min(stageIndex, stages.length - 1)];

    return {
      jobId,
      status: randomProgress < 100 ? 'processing' : 'completed',
      progress: randomProgress,
      stage: currentStage,
      estimatedTimeRemaining:
        randomProgress < 100
          ? Math.max(1, Math.floor((100 - randomProgress) / 10))
          : undefined,
    };
  }

  async getGenerationResult(jobId: string): Promise<GenerationResult> {
    await this.delay(300);

    // Mock result with placeholder image
    const mockImageUrl = `https://picsum.photos/800/800?random=${jobId}`;

    return {
      jobId,
      imageUrl: mockImageUrl,
      downloadUrls: {
        original: mockImageUrl,
        high: `${mockImageUrl}&quality=90`,
        medium: `${mockImageUrl}&quality=70`,
        low: `${mockImageUrl}&quality=50`,
        thumbnail: `https://picsum.photos/200/200?random=${jobId}`,
      },
      metadata: {
        dimensions: { width: 800, height: 800 },
        format: 'PNG',
        size: 1024000, // 1MB
        createdAt: new Date(),
      },
    };
  }

  async retryGeneration(jobId: string): Promise<GenerationJob> {
    await this.delay(500);

    // In a real app, you'd update the existing job
    const job: GenerationJob = {
      id: jobId,
      userId: 'current_user',
      profileId: 'mock_profile',
      templateId: 'mock_template',
      status: 'pending',
      progress: 0,
      creditsUsed: 5,
      createdAt: new Date(),
    };

    return job;
  }

  async shareGeneration(
    jobId: string,
    platform: string
  ): Promise<{ shareUrl: string }> {
    await this.delay(300);

    const shareUrls = {
      facebook: `https://facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.origin)}/poster/${jobId}`,
      twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(window.location.origin)}/poster/${jobId}&text=Check out my poster!`,
      linkedin: `https://linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.origin)}/poster/${jobId}`,
      whatsapp: `https://wa.me/?text=Check out my poster! ${encodeURIComponent(window.location.origin)}/poster/${jobId}`,
      instagram: `${window.location.origin}/poster/${jobId}`, // Instagram doesn't support direct sharing
    };

    return {
      shareUrl:
        shareUrls[platform as keyof typeof shareUrls] || shareUrls.facebook,
    };
  }

  async downloadGeneration(
    jobId: string,
    quality: 'original' | 'high' | 'medium' | 'low' = 'original'
  ): Promise<void> {
    const result = await this.getGenerationResult(jobId);
    const downloadUrl = result.downloadUrls[quality];

    // Create download link
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = `poster_${jobId}_${quality}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}

export const generationService = new GenerationService();
