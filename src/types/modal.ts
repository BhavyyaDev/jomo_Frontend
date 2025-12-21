export type PosterType = 'Wishing' | 'Awareness' | 'CTA';

export interface AspectRatio {
  label: string;
  value: string;
}

export interface QualityOption {
  label: string;
  value: number;
  description: string;
}

export interface Template {
  id: string;
  name: string;
  type: string;
  imageUrl: string;
}

export type DesignStyle =
  | 'Minimalist'
  | 'Modern'
  | 'Adaptive'
  | 'Creative'
  | 'Deck'
  | 'Stream';

export interface ModalProps {
  template: Template;
  allTemplates?: Template[];
  onSwitchTemplate?: (template: Template) => void;
  isOpen: boolean;
  onClose: () => void;
  onGenerate: (config: PosterConfig) => void;
  // Pagination Props
  onLoadMore?: () => void;
  isLoadingMore?: boolean;
}

export interface PosterConfig {
  posterType: PosterType;
  aspectRatio: string;
  quality: number;
}
