export interface FilterTag {
  id: string;
  name: string;
  count?: number;
  color?: string;
}

export interface FilterCategory {
  id: string;
  name: string;
  tags: FilterTag[];
  icon?: string;
  color?: string;
}

export interface EnhancedTemplateFilters {
  search?: string;
  category?: string;
  tags?: string[];
  complexity?: 'simple' | 'medium' | 'complex';
  aspectRatio?: string;
  sortBy?: 'popularity' | 'newest' | 'name';
  sortOrder?: 'asc' | 'desc';
  festivals?: string[];
  businessTypes?: string[];
  colors?: string[];
  selectedTags?: string[];
}

export interface MasonryState {
  columnCount: number;
  itemHeights: Map<string, number>;
  scrollPosition: number;
  isSticky: boolean;
}

// Filter categories data
export const FILTER_CATEGORIES: FilterCategory[] = [
  {
    id: 'festivals',
    name: 'Indian Festivals',
    tags: [
      { id: 'diwali', name: 'Diwali', color: '#FFD700' },
      { id: 'holi', name: 'Holi', color: '#FF69B4' },
      { id: 'eid', name: 'Eid', color: '#32CD32' },
      { id: 'christmas', name: 'Christmas', color: '#DC143C' },
      { id: 'dussehra', name: 'Dussehra', color: '#FF4500' },
      { id: 'ganesh-chaturthi', name: 'Ganesh Chaturthi', color: '#FF6347' },
      { id: 'karva-chauth', name: 'Karva Chauth', color: '#DA70D6' },
      { id: 'raksha-bandhan', name: 'Raksha Bandhan', color: '#FFB6C1' },
      { id: 'navratri', name: 'Navratri', color: '#FF1493' },
      { id: 'durga-puja', name: 'Durga Puja', color: '#FF69B4' },
    ],
    icon: '🎉',
  },
  {
    id: 'business',
    name: 'Business Types',
    tags: [
      { id: 'restaurant', name: 'Restaurant', color: '#FF6B35' },
      { id: 'retail', name: 'Retail', color: '#4ECDC4' },
      { id: 'healthcare', name: 'Healthcare', color: '#45B7D1' },
      { id: 'education', name: 'Education', color: '#96CEB4' },
      { id: 'technology', name: 'Technology', color: '#FFEAA7' },
      { id: 'real-estate', name: 'Real Estate', color: '#DDA0DD' },
      { id: 'fashion', name: 'Fashion', color: '#FFB6C1' },
      { id: 'beauty', name: 'Beauty', color: '#F8BBD9' },
      { id: 'fitness', name: 'Fitness', color: '#A8E6CF' },
      { id: 'travel', name: 'Travel', color: '#87CEEB' },
    ],
    icon: '🏢',
  },
  {
    id: 'colors',
    name: 'Colors',
    tags: [
      { id: 'red', name: 'Red', color: '#FF0000' },
      { id: 'blue', name: 'Blue', color: '#0000FF' },
      { id: 'green', name: 'Green', color: '#008000' },
      { id: 'yellow', name: 'Yellow', color: '#FFFF00' },
      { id: 'orange', name: 'Orange', color: '#FFA500' },
      { id: 'purple', name: 'Purple', color: '#800080' },
      { id: 'pink', name: 'Pink', color: '#FFC0CB' },
      { id: 'black', name: 'Black', color: '#000000' },
      { id: 'white', name: 'White', color: '#FFFFFF' },
      { id: 'gold', name: 'Gold', color: '#FFD700' },
      { id: 'silver', name: 'Silver', color: '#C0C0C0' },
    ],
    icon: '🎨',
  },
];
