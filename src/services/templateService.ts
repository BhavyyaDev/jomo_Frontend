import type {
  Template,
  TemplateFilters,
  PaginatedResponse,
  TemplateSearchSuggestion,
  TagTypeaheadResponse,
} from '../types/template';

// Real template data with Indian festivals and varied aspect ratios
const templateImages = {
  Holi: [
    'https://dalovinium-templates-bucket.s3.amazonaws.com/fa2339a5-c58f-5ff2-bf3c-d007b59de14f.png',
    'https://dalovinium-templates-bucket.s3.amazonaws.com/6af1c95e-533c-5b60-83e4-e56853525822.png',
    'https://dalovinium-templates-bucket.s3.amazonaws.com/2310b83a-1eab-5970-831c-138b258a8343.png',
    'https://dalovinium-templates-bucket.s3.amazonaws.com/72745b5e-9798-517b-8c9d-dd7ddad38de0.png',
  ],
  Diwali: [
    'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/f4a8485f-35cd-50ff-8057-98c62375a916.png',
    'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/4c624d76-475e-5655-a39f-0d744f301d96.png',
    'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/bbea982e-60be-5887-9c86-cd34c9fd6fee.png',
  ],
  Eid: [
    'https://dalovinium-templates-bucket.s3.amazonaws.com/3dff79f8-d906-5fc4-8223-c0afdfb3efe9.png',
    'https://dalovinium-templates-bucket.s3.amazonaws.com/311a9bdf-3ccd-5bc1-bb47-c77c15a2a23d.png',
    'https://dalovinium-templates-bucket.s3.amazonaws.com/2661c9a4-7a3b-50e1-a54e-1aaa9924a33d.png',
    'https://dalovinium-templates-bucket.s3.amazonaws.com/f52d0d2b-e979-50ea-8553-1960e36e68d2.png',
    'https://dalovinium-templates-bucket.s3.amazonaws.com/bf9d59ed-b8df-5ee3-825d-f2b0eb61f873.png',
    'https://dalovinium-templates-bucket.s3.amazonaws.com/ef731878-2dcb-5455-971b-086f7b7c9d36.png',
  ],
  Janmashtami: [
    'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/43cdf4f6-60dd-5172-926c-fc4a1f3b4563.png',
    'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/ea5d18fd-7402-5307-8881-ced575ced19e.png',
    'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/099386c6-ed33-550b-862f-583816089316.png',
    'https://dalovinium-templates-bucket.s3.amazonaws.com/b0731910-9c44-5309-9c34-86eec4d92051.png',
    'https://dalovinium-templates-bucket.s3.amazonaws.com/f937a12f-2005-565a-9ba7-204eaa2277b5.png',
    'https://dalovinium-templates-bucket.s3.amazonaws.com/1f145c5a-b8dd-5fc4-99aa-3f8a179845c1.png',
    'https://dalovinium-templates-bucket.s3.amazonaws.com/472960b1-bc30-5e2f-b657-9098e49a8334.png',
    'https://dalovinium-templates-bucket.s3.amazonaws.com/535d8480-29f9-5d6a-87d4-50a4048bcf49.png',
    'https://dalovinium-templates-bucket.s3.amazonaws.com/2d263879-60b5-5bc6-957c-2052cef56472.png',
  ],
  'Chatt Puja': [
    'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/7eae7754-231e-5a57-b47c-f42d60dcc213.png',
    'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/800b6ac4-8e16-5a1f-b183-fea010989e3e.png',
  ],
  "Women's Day": [
    'https://dalovinium-templates-bucket.s3.amazonaws.com/48969fe6-f545-50be-b88c-79b8075b599e.png',
    'https://dalovinium-templates-bucket.s3.amazonaws.com/f0e9cc39-5d7c-5986-81b7-44066a966eee.png',
    'https://dalovinium-templates-bucket.s3.amazonaws.com/88183f22-50af-550c-9cbd-0e4cd27f0357.png',
    'https://dalovinium-templates-bucket.s3.amazonaws.com/b09850a1-c42e-5ebb-b2da-8c3cbb124bda.png',
    'https://dalovinium-templates-bucket.s3.amazonaws.com/f04acc3e-953f-558f-a06c-5d07e632aaf6.png',
    'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/5fcefe0a-ddf9-51b4-955e-c14640e28525.png',
    'https://dalovinium-templates-bucket.s3.amazonaws.com/fe977551-7b26-5114-8a9a-8e430937d864.png',
    'https://dalovinium-templates-bucket.s3.amazonaws.com/6c25eb28-aadb-59f2-af86-9a892d958fbd.png',
    'https://dalovinium-templates-bucket.s3.amazonaws.com/2ddff1dd-3761-597b-b914-068d4903797f.png',
    'https://dalovinium-templates-bucket.s3.amazonaws.com/e9f00831-1769-5091-a08b-69fa8e38d15f.png',
    'https://dalovinium-templates-bucket.s3.amazonaws.com/0e575fec-cf31-5bed-966c-a4fb04b83f9e.png',
  ],
  'Independence Day': [
    'https://dalovinium-templates-bucket.s3.amazonaws.com/551304a0-4ed9-56c6-91b4-567ff0135007.png',
    'https://dalovinium-templates-bucket.s3.amazonaws.com/8dfa081e-5632-55b7-8b39-bc5c2ba329c9.png',
    'https://dalovinium-templates-bucket.s3.amazonaws.com/169b085c-155f-5a74-832b-3f60ae3caa4c.png',
    'https://dalovinium-templates-bucket.s3.amazonaws.com/ba62f768-8b88-57c8-a0f1-0a6c87fb660b.png',
    'https://dalovinium-templates-bucket.s3.amazonaws.com/d02f7f60-a570-5fbb-a3c7-e1fc792a3cba.png',
  ],
  Christmas: [
    'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/fe153a5c-af7b-5df3-af52-553e0045fda7.png',
    'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/abb3ede5-c534-53b2-a7bc-0aee541ecb7c.png',
    'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/9e794622-9018-587c-8ba5-cff6b0d8ba84.png',
    'https://dalovinium-templates-bucket.s3.amazonaws.com/559da994-e0fa-5022-ab48-42011c821462.png',
    'https://dalovinium-templates-bucket.s3.amazonaws.com/cb8914bd-8dec-53a4-a289-ac66929eabe5.png',
    'https://dalovinium-templates-bucket.s3.amazonaws.com/3846c6d0-81e9-59d2-a703-5ad2c4d3ac6e.png',
    'https://dalovinium-templates-bucket.s3.amazonaws.com/65b5ce7f-6ace-5b5c-b868-01c14c2ae8d6.png',
    'https://dalovinium-templates-bucket.s3.amazonaws.com/57341e91-382d-5976-aee2-da1a739add12.png',
    'https://dalovinium-templates-bucket.s3.amazonaws.com/20ac4930-5d3f-5bac-a637-ab6c684736b4.png',
    'https://dalovinium-templates-bucket.s3.amazonaws.com/4e0f683c-fc30-5405-80f6-455b27bde8c6.png',
    'https://dalovinium-templates-bucket.s3.amazonaws.com/ad83de09-0f12-53ba-987a-642015012308.png',
  ],
};

// Generate templates from real images with varied aspect ratios
const mockTemplates: Template[] = [];
let templateId = 1;

Object.entries(templateImages).forEach(([festival, images]) => {
  images.forEach((imageUrl, index) => {
    // Vary aspect ratios for different templates
    const aspectRatios = ['1:1', '4:5', '3:4', '16:9', '9:16', '2:3'];
    const aspectRatio =
      aspectRatios[Math.floor(Math.random() * aspectRatios.length)];

    mockTemplates.push({
      id: templateId.toString(),
      name: `${festival} ${index + 1}`,
      description: `Beautiful ${festival} template design`,
      thumbnail: imageUrl,
      previewUrl: imageUrl,
      aspectRatio,
      tags: [festival.toLowerCase(), 'festival', 'celebration', 'indian'],
      category: 'Festivals',
      complexity: Math.random() > 0.7 ? 'complex' : 'simple',
      popularity: Math.floor(Math.random() * 30) + 70,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    templateId++;
  });
});

const categories = [
  'Festivals',
  'Business',
  'Social Media',
  'Marketing',
  'Events',
  'Food & Beverage',
  'Fashion',
  'Technology',
  'Travel',
  'Sports',
];

const aspectRatios = ['1:1', '3:4', '4:5', '2:3', '9:16', '16:9'];

// Indian festivals and occasions
const indianFestivals = [
  'Diwali',
  'Holi',
  'Eid',
  'Janmashtami',
  'Chatt Puja',
  'Dussehra',
  'Karva Chauth',
  'Raksha Bandhan',
  'Navratri',
  'Ganesh Chaturthi',
  'Independence Day',
  'Republic Day',
  'Gandhi Jayanti',
];

// Business types
const businessTypes = [
  'Restaurant',
  'Salon',
  'Gym',
  'Clinic',
  'Shop',
  'Office',
  'Hotel',
  'School',
  'Hospital',
  'Bank',
  'Pharmacy',
  'Bakery',
  'Cafe',
  'Spa',
];

// Colors
const colors = [
  'Red',
  'Blue',
  'Green',
  'Yellow',
  'Orange',
  'Purple',
  'Pink',
  'Black',
  'White',
  'Gold',
  'Silver',
  'Teal',
  'Maroon',
  'Navy',
];

// Special occasions
const occasions = [
  'Birthday',
  'Wedding',
  'Anniversary',
  'Graduation',
  'Baby Shower',
  'New Year',
  "Valentine's Day",
  "Mother's Day",
  "Father's Day",
  "Women's Day",
];

// All available tags
const allAvailableTags = [
  ...indianFestivals.map(f => f.toLowerCase()),
  ...businessTypes.map(b => b.toLowerCase()),
  ...colors.map(c => c.toLowerCase()),
  ...occasions.map(o => o.toLowerCase()),
  'traditional',
  'modern',
  'elegant',
  'colorful',
  'minimalist',
  'vintage',
  'professional',
  'creative',
  'festive',
  'celebration',
  'indian',
  'cultural',
];

class TemplateService {
  private baseUrl = import.meta.env.VITE_API_BASE_URL || '';

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Fetch tag suggestions from the typeahead API
   * @param query - Search query (prefix matching)
   * @param limit - Maximum number of suggestions (default: 8, max: 20)
   * @param signal - AbortSignal for cancelling requests
   */
  async getTagTypeahead(
    query: string,
    limit: number = 8,
    signal?: AbortSignal
  ): Promise<TagTypeaheadResponse> {
    if (!query || query.trim().length < 1) {
      return { success: true, tags: [], query: '', total: 0 };
    }

    const params = new URLSearchParams({
      q: query.trim(),
      limit: Math.min(limit, 20).toString(),
    });

    const response = await fetch(
      `${this.baseUrl}/api/templates/tags/typeahead?${params}`,
      { signal }
    );

    if (!response.ok) {
      throw new Error('Failed to fetch tag suggestions');
    }

    return response.json();
  }

  async getTemplates(
    filters: TemplateFilters = {},
    page: number = 1,
    limit: number = 12
  ): Promise<PaginatedResponse<Template>> {
    // Simulate API delay
    await this.delay(500);

    let filteredTemplates = [...mockTemplates];

    // Apply search filter
    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      filteredTemplates = filteredTemplates.filter(
        template =>
          template.name.toLowerCase().includes(searchTerm) ||
          template.description.toLowerCase().includes(searchTerm) ||
          template.tags.some(tag => tag.toLowerCase().includes(searchTerm))
      );
    }

    // Apply category filter
    if (filters.category) {
      filteredTemplates = filteredTemplates.filter(
        template => template.category === filters.category
      );
    }

    // Apply complexity filter
    if (filters.complexity) {
      filteredTemplates = filteredTemplates.filter(
        template => template.complexity === filters.complexity
      );
    }

    // Apply aspect ratio filter
    if (filters.aspectRatio) {
      filteredTemplates = filteredTemplates.filter(
        template => template.aspectRatio === filters.aspectRatio
      );
    }

    // Apply tags filter
    if (filters.tags && filters.tags.length > 0) {
      filteredTemplates = filteredTemplates.filter(template =>
        filters.tags!.some(tag => template.tags.includes(tag))
      );
    }

    // Apply sorting
    const sortBy = filters.sortBy || 'popularity';
    const sortOrder = filters.sortOrder || 'desc';

    filteredTemplates.sort((a, b) => {
      let comparison = 0;

      switch (sortBy) {
        case 'popularity':
          comparison = a.popularity - b.popularity;
          break;
        case 'newest':
          comparison = a.createdAt.getTime() - b.createdAt.getTime();
          break;
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        default:
          comparison = 0;
      }

      return sortOrder === 'desc' ? -comparison : comparison;
    });

    // Apply pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedTemplates = filteredTemplates.slice(startIndex, endIndex);

    return {
      data: paginatedTemplates,
      total: filteredTemplates.length,
      page,
      limit,
      hasMore: endIndex < filteredTemplates.length,
    };
  }

  async getTemplate(id: string): Promise<Template | null> {
    await this.delay(300);
    return mockTemplates.find(template => template.id === id) || null;
  }

  async getSearchSuggestions(
    query: string
  ): Promise<TemplateSearchSuggestion[]> {
    await this.delay(200);

    if (!query || query.length < 2) {
      return [];
    }

    const suggestions: TemplateSearchSuggestion[] = [];
    const queryLower = query.toLowerCase();

    // Template name suggestions
    mockTemplates.forEach(template => {
      if (template.name.toLowerCase().includes(queryLower)) {
        suggestions.push({
          id: `template-${template.id}`,
          text: template.name,
          type: 'template',
        });
      }
    });

    // Category suggestions
    categories.forEach(category => {
      if (category.toLowerCase().includes(queryLower)) {
        suggestions.push({
          id: `category-${category}`,
          text: category,
          type: 'category',
        });
      }
    });

    // Tag suggestions
    const allTags = [...new Set(mockTemplates.flatMap(t => t.tags))];
    allTags.forEach(tag => {
      if (tag.toLowerCase().includes(queryLower)) {
        suggestions.push({
          id: `tag-${tag}`,
          text: tag,
          type: 'tag',
        });
      }
    });

    return suggestions.slice(0, 8); // Limit to 8 suggestions
  }

  async getSimilarTemplates(templateId: string): Promise<Template[]> {
    await this.delay(300);

    const template = mockTemplates.find(t => t.id === templateId);
    if (!template) return [];

    // Find similar templates based on category and tags
    const similar = mockTemplates
      .filter(t => t.id !== templateId)
      .map(t => {
        let score = 0;

        // Same category gets higher score
        if (t.category === template.category) score += 3;

        // Shared tags get points
        const sharedTags = t.tags.filter(tag => template.tags.includes(tag));
        score += sharedTags.length;

        // Same aspect ratio gets points
        if (t.aspectRatio === template.aspectRatio) score += 1;

        return { template: t, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map(item => item.template);

    return similar;
  }

  getCategories(): string[] {
    return categories;
  }

  getAspectRatios(): string[] {
    return aspectRatios;
  }

  getAllTags(): string[] {
    return allAvailableTags;
  }

  getIndianFestivals(): string[] {
    return indianFestivals;
  }

  getBusinessTypes(): string[] {
    return businessTypes;
  }

  getColors(): string[] {
    return colors;
  }

  getOccasions(): string[] {
    return occasions;
  }
}

export const templateService = new TemplateService();
