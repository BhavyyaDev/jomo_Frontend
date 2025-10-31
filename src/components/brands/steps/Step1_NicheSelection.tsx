import React from 'react';
import { 
  Laptop, 
  Coffee, 
  Shirt, 
  Heart, 
  GraduationCap, 
  DollarSign, 
  Home, 
  Palette, 
  ShoppingBag, 
  MoreHorizontal,
  type LucideIcon
} from 'lucide-react';
import { Card, CardContent } from '../../ui/Card';

interface NicheOption {
  id: string;
  label: string;
  icon: LucideIcon;
}

const niches: NicheOption[] = [
  { id: 'tech', label: 'Technology', icon: Laptop },
  { id: 'food', label: 'Food & Beverage', icon: Coffee },
  { id: 'fashion', label: 'Fashion & Apparel', icon: Shirt },
  { id: 'health', label: 'Health & Wellness', icon: Heart },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'finance', label: 'Finance', icon: DollarSign },
  { id: 'real-estate', label: 'Real Estate', icon: Home },
  { id: 'creative', label: 'Creative Services', icon: Palette },
  { id: 'retail', label: 'Retail', icon: ShoppingBag },
  { id: 'other', label: 'Other', icon: MoreHorizontal },
];

interface Step1_NicheSelectionProps {
  value: string;
  onChange: (niche: string) => void;
  onNext: () => void;
}

const Step1_NicheSelection: React.FC<Step1_NicheSelectionProps> = ({
  value,
  onChange,
  onNext,
}) => {
  const handleSelect = (nicheId: string) => {
    onChange(nicheId);
    // Auto-advance after selection with 300ms delay
    setTimeout(() => {
      onNext();
    }, 300);
  };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 lg:gap-4">
      {niches.map((niche) => {
        const Icon = niche.icon;
        const isSelected = value === niche.id;

        return (
          <Card
            key={niche.id}
            isSelected={isSelected}
            className="cursor-pointer hover:shadow-lg transition-all active:scale-95"
            onClick={() => handleSelect(niche.id)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleSelect(niche.id);
              }
            }}
            aria-pressed={isSelected}
          >
            <CardContent className="pt-6 pb-6 text-center min-h-[120px] flex flex-col items-center justify-center">
              <Icon className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-3 text-primary" />
              <p className="font-medium text-sm sm:text-base">{niche.label}</p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

export { Step1_NicheSelection };
