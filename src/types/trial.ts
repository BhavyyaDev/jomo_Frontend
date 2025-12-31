export interface ColorScheme {
  name: string;
  colors: string[];
  _id: { $oid: string };
}

export interface TemplateMetadata {
  colorSchemes: ColorScheme[];
  typography: any[];
  layout: {
    textAreas: any[];
    imageAreas: any[];
  };
  aiParameters: {
    styleKeywords: string[];
    excludeKeywords: string[];
  };
}

export interface TemplateImages {
  thumbnail: string;
  preview: string;
  fullSize: string;
}

export interface Template {
  _id: { $oid: string };
  name: string;
  description: string;
  category: string;
  tags: string[];
  images: TemplateImages;
  aspectRatio: {
    width: number;
    height: number;
    ratio: string;
  };
  type: string;
  difficulty: string;
  metadata: TemplateMetadata;
  metrics: {
    usageCount: number;
    rating: number;
    ratingCount: number;
  };
  status: string;
  isPublic: boolean;
  isFeatured: boolean;
  updatedAt: { $date: string };
  createdAt?: { $date: string };
  createdBy?: { $oid: string };
  __v?: number;
}
