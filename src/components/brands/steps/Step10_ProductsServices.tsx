import React, { useState, useEffect, useRef } from 'react';
import { Plus, Sparkles, Package } from 'lucide-react';
import { brandService } from '../../../services/brandService';
import { useApiService } from '../../../services/apiService';
import { SkeletonSuggestions } from '../SkeletonSuggestions';
import { SuggestionChip } from '../SuggestionChip';
import { ProductChiplet } from '../ProductChiplet';
import { Input } from '../../ui/Input';
import { Button } from '../../ui/Button';

interface Step10_ProductsServicesProps {
  products: string[];
  onChange: (products: string[]) => void;
  niche: string;
}

const Step10_ProductsServices: React.FC<Step10_ProductsServicesProps> = ({
  products,
  onChange,
  niche,
}) => {
  const { callApi } = useApiService();
  const [isLoading, setIsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [customProduct, setCustomProduct] = useState('');
  const [suggestedProducts, setSuggestedProducts] = useState<Set<string>>(
    new Set()
  );
  const fetchedRef = useRef<string | null>(null);
  const isMountedRef = useRef(true);

  // Fetch product suggestions only once per niche
  useEffect(() => {
    isMountedRef.current = true;

    const fetchProductSuggestions = async () => {
      if (!niche) return;

      // Prevent duplicate fetches for the same niche
      if (fetchedRef.current === niche) return;

      fetchedRef.current = niche;
      setIsLoading(true);

      try {
        const fetchedSuggestions = await brandService.getProductSuggestions(
          niche,
          callApi
        );
        if (isMountedRef.current) {
          setSuggestions(fetchedSuggestions);
        }
      } catch (error) {
        console.error('Failed to fetch product suggestions:', error);
      } finally {
        if (isMountedRef.current) {
          setIsLoading(false);
        }
      }
    };

    fetchProductSuggestions();

    return () => {
      isMountedRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [niche]);

  // Handle adding a product from suggestions
  const handleAddSuggestion = (product: string) => {
    if (!products.includes(product)) {
      const updatedProducts = [...products, product];
      onChange(updatedProducts);
      // Track that this product was suggested
      setSuggestedProducts(prev => new Set([...prev, product]));
    }
  };

  // Handle adding a custom product
  const handleAddCustomProduct = () => {
    const trimmedProduct = customProduct.trim();

    if (!trimmedProduct) return;

    // Prevent duplicate products
    if (products.includes(trimmedProduct)) {
      setCustomProduct('');
      return;
    }

    const updatedProducts = [...products, trimmedProduct];
    onChange(updatedProducts);
    setCustomProduct('');
  };

  // Handle Enter key press
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddCustomProduct();
    }
  };

  // Handle removing a product
  const handleRemoveProduct = (productToRemove: string) => {
    const updatedProducts = products.filter(p => p !== productToRemove);
    onChange(updatedProducts);
    // Remove from suggested tracking if it was suggested
    if (suggestedProducts.has(productToRemove)) {
      setSuggestedProducts(prev => {
        const newSet = new Set(prev);
        newSet.delete(productToRemove);
        return newSet;
      });
    }
  };

  // Filter out already added products from suggestions
  const availableSuggestions = (suggestions || []).filter(
    s => !products.includes(s)
  );

  return (
    <div className='mx-auto max-w-4xl space-y-8'>
      {/* Added Products Display */}
      <div>
        <div className='mb-4 flex items-center gap-2'>
          <Package className='h-5 w-5 text-primary' />
          <h3 className='text-lg font-semibold text-foreground'>
            Your Products & Services
          </h3>
        </div>

        {products.length === 0 ? (
          <div className='rounded-lg border-2 border-dashed border-border px-4 py-8 text-center'>
            <Package className='mx-auto mb-3 h-12 w-12 text-muted-foreground opacity-50' />
            <p className='text-muted-foreground'>No products added yet</p>
            <p className='mt-1 text-sm text-muted-foreground'>
              Add products from suggestions below or create your own
            </p>
          </div>
        ) : (
          <div className='flex flex-wrap gap-3'>
            {products.map(product => (
              <ProductChiplet
                key={product}
                label={product}
                onRemove={() => handleRemoveProduct(product)}
                suggested={suggestedProducts.has(product)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Manual Product Input */}
      <div>
        <h3 className='mb-4 text-lg font-semibold text-foreground'>
          Add Custom Product
        </h3>
        <div className='flex gap-3'>
          <Input
            value={customProduct}
            onChange={e => setCustomProduct(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder='Enter a product or service name'
            className='flex-1'
          />
          <Button
            onClick={handleAddCustomProduct}
            disabled={!customProduct.trim()}
            icon={<Plus className='h-4 w-4' />}
          >
            Add
          </Button>
        </div>
      </div>

      {/* AI Suggestions */}
      <div>
        <div className='mb-4 flex items-center gap-2'>
          <Sparkles className='h-5 w-5 text-primary' />
          <h3 className='text-lg font-semibold text-foreground'>
            AI Suggestions
          </h3>
        </div>

        {isLoading ? (
          <SkeletonSuggestions count={6} />
        ) : availableSuggestions.length > 0 ? (
          <div className='flex flex-wrap gap-3'>
            {availableSuggestions.map(suggestion => (
              <SuggestionChip
                key={suggestion}
                label={suggestion}
                onClick={() => handleAddSuggestion(suggestion)}
                icon={<Sparkles className='h-4 w-4' />}
                variant='ai'
              />
            ))}
          </div>
        ) : (
          <p className='text-sm text-muted-foreground'>
            All suggestions have been added. You can add more custom products
            above.
          </p>
        )}
      </div>
    </div>
  );
};

export { Step10_ProductsServices };
