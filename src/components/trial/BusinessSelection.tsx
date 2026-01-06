import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { toast } from 'sonner';
import { TrialGenerationContainer } from './modals/TrialGenerationContainer';

interface BusinessSelectionProps {
  selectedTemplateId: string;
  onBack: () => void;
  onGenerate: () => void;
}

interface GenerationResponse {
  success: boolean;
  userId: string;
  jobId: string;
  message: string;
}

const niches = [
  {
    id: '69554734e71d37bfec0aef42',
    label: 'Fashion & Accessories',
    image:
      'https://ik.imagekit.io/cloudservice0805/jomo-assets/293ae7b9-109f-40ed-91fb-966ef977dd1f.png',
    gradient: 'from-purple-600/70 via-pink-600/60 to-rose-500/70',
  },
  {
    id: '69554791e71d37bfec0aef44',
    label: 'Jewellery',
    image:
      'https://ik.imagekit.io/cloudservice0805/jomo-assets/78715a36-4bf1-4957-b89b-50db0a4a5cff.png',
    gradient: 'from-amber-500/70 via-yellow-400/60 to-orange-500/70',
  },
  {
    id: '695547dfe71d37bfec0aef46',
    label: 'Beauty',
    image:
      'https://ik.imagekit.io/cloudservice0805/jomo-assets/7f2ef9d2-3ef0-4228-a26b-7801e9207cc5.png',
    gradient: 'from-pink-500/70 via-rose-400/60 to-fuchsia-500/70',
  },
  {
    id: '695549fde71d37bfec0aef49',
    label: 'Electronics',
    image:
      'https://ik.imagekit.io/cloudservice0805/jomo-assets/67ff7496-52b5-4cd4-b453-8dae279702e1.png',
    gradient: 'from-blue-600/70 via-cyan-500/60 to-indigo-600/70',
  },
  {
    id: '69554cb5e71d37bfec0aef4b',
    label: 'Food & Beverages',
    image:
      'https://ik.imagekit.io/cloudservice0805/jomo-assets/39003beb-c838-4756-b379-bddb8b273cea.png',
    gradient: 'from-orange-600/70 via-red-500/60 to-yellow-500/70',
  },
  {
    id: '69554d05e71d37bfec0aef4d',
    label: 'Sports',
    image:
      'https://ik.imagekit.io/cloudservice0805/jomo-assets/5fa2c1a2-3495-4c08-9bbd-bba8a2940507.png',
    gradient: 'from-green-600/70 via-emerald-500/60 to-teal-600/70',
  },
];

const BusinessSelection: React.FC<BusinessSelectionProps> = ({
  selectedTemplateId,
  onBack,
  // onGenerate, // Not used - generation happens internally
}) => {
  const [selectedId, setSelectedId] = useState(niches[0].id);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationData, setGenerationData] =
    useState<GenerationResponse | null>(null);

  const handleGenerate = async () => {
    setIsGenerating(true);

    try {
      // Check if there's an existing guestUserId for retry
      const existingGuestUserId = localStorage.getItem('guestUserId');

      const requestBody: any = {
        templateId: selectedTemplateId,
        profileId: selectedId,
      };

      // Include guestUserId if exists (for retry)
      if (existingGuestUserId) {
        requestBody.guestUserId = existingGuestUserId;
        console.log(
          '[BusinessSelection] Retrying with existing guestUserId:',
          existingGuestUserId
        );
      }

      const response = await fetch(
        import.meta.env.VITE_API_BASE_URL + '/api/trial/generate',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestBody),
        }
      );

      const data: GenerationResponse = await response.json();

      if (!response.ok) {
        // Handle different error types with user-friendly messages
        if (response.status === 429) {
          toast.error(
            "Whoa, slow down! You've hit your generation limit. Try again in an hour! ⏰"
          );
        } else if (response.status === 404) {
          toast.error(
            "Oops! We couldn't find what we needed. Please try selecting a different option! 🔍"
          );
        } else {
          toast.error('Something went wrong! Give it another shot! 🚀');
        }
        setIsGenerating(false);
        return;
      }

      // Success - store generation data and show container
      console.log('[BusinessSelection] Generation started successfully:', data);

      // Store jobId in localStorage for returning users
      localStorage.setItem('guestJobId', data.jobId);
      console.log(
        '[BusinessSelection] Stored guestJobId in localStorage:',
        data.jobId
      );

      // Store trial flag and draft for brand creation
      localStorage.setItem('isGuest', 'true');
      const selectedNiche = niches.find(n => n.id === selectedId);
      if (selectedNiche) {
        localStorage.setItem(
          'trialBrandDraft',
          JSON.stringify({
            niche: selectedNiche.label,
            nicheId: selectedNiche.id,
            timestamp: Date.now(),
          })
        );
        console.log(
          '[BusinessSelection] Stored trial draft:',
          selectedNiche.label
        );
      }

      setGenerationData(data);
    } catch (error) {
      console.error('[BusinessSelection] Generation error:', error);
      toast.error(
        "Couldn't connect to our servers. Check your internet and try again! 🌐"
      );
      setIsGenerating(false);
    }
  };

  // If generation started, show container
  if (generationData) {
    return (
      <TrialGenerationContainer
        userId={generationData.userId}
        jobId={generationData.jobId}
        templateId={selectedTemplateId}
        profileId={selectedId}
      />
    );
  }

  return (
    <div className='relative z-20 mx-auto flex h-full w-full max-w-7xl flex-col'>
      {/* Step 2 Header */}
      <header className='flex w-full flex-shrink-0 items-center justify-between px-6 py-4'>
        <button
          onClick={onBack}
          className='flex items-center gap-2 text-white/80 transition-colors hover:text-white'
        >
          <ArrowLeft size={20} />
          <span className='font-medium'>Back</span>
        </button>
        <span className='rounded-full bg-[hsl(var(--accent))/10] px-3 py-1 text-sm font-semibold text-[hsl(var(--accent))]'>
          Step 2 of 2
        </span>
      </header>

      {/* Scrollable Content Area */}
      <div className='no-scrollbar flex-1 overflow-y-auto px-6 pb-40'>
        {/* Hero Section */}
        <div className='mb-8 mt-2 text-center'>
          <h1 className='mb-3 text-2xl font-bold text-white md:text-4xl'>
            What Type of Business Are You?
          </h1>
          <p className='mx-auto max-w-lg font-mono text-xs font-thin leading-relaxed tracking-wide text-white/70 md:text-sm'>
            We'll customize your poster with business-specific details and
            messaging.
          </p>
        </div>

        {/* Niche Grid */}
        <div className='mx-auto grid max-w-5xl grid-cols-2 gap-5 md:grid-cols-6'>
          {niches.map(niche => {
            const isSelected = selectedId === niche.id;
            return (
              <div
                key={niche.id}
                onClick={() => setSelectedId(niche.id)}
                className={`group relative aspect-[4/5] cursor-pointer overflow-hidden rounded-xl transition-all duration-300 ${
                  isSelected
                    ? 'scale-[1.02] shadow-[0_0_20px_hsl(var(--accent)/0.4)] ring-4 ring-[hsl(var(--accent))]'
                    : 'border border-white/10 hover:opacity-90 active:scale-95'
                } `}
              >
                {/* Vibrant Gradient Background */}
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${niche.gradient}`}
                />

                {/* Background Image - Object Contain to fit fully inside */}
                <img
                  src={niche.image}
                  alt={niche.label}
                  className='absolute inset-0 h-full w-full object-contain p-4 transition-transform duration-700 group-hover:scale-105'
                />

                {/* Checkmark Badge - Top Right Corner */}
                {isSelected && (
                  <div className='absolute right-2 top-2 z-20 rounded-full bg-[hsl(var(--accent))] p-1 shadow-lg'>
                    <Check size={16} strokeWidth={3} className='text-black' />
                  </div>
                )}

                {/* Bottom Label Area with Dark Overlay */}
                <div className='absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-3 pb-3 pt-8'>
                  <span
                    className={`block text-center text-sm font-bold leading-tight drop-shadow-[0_2px_8px_rgba(0,0,0,1)] md:text-base ${isSelected ? 'text-[hsl(var(--accent))]' : 'text-white'} `}
                  >
                    {niche.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Fixed Bottom CTA Section - Positioned fixed to screen to ensure full width */}
      <div className='fixed bottom-0 left-0 z-50 w-full bg-gradient-to-t from-[#050505] via-[#050505] to-transparent p-6'>
        <div className='mx-auto flex max-w-md flex-col gap-4'>
          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className='group relative w-full overflow-hidden rounded-xl bg-[hsl(var(--accent))] py-4 text-lg font-bold text-black shadow-[0_4px_20px_rgba(35,196,177,0.3)] transition-all duration-300 hover:shadow-[0_4px_30px_rgba(35,196,177,0.5)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:shadow-[0_4px_20px_rgba(35,196,177,0.3)]'
          >
            <span className='relative z-10 flex items-center justify-center gap-2'>
              {isGenerating
                ? 'Creating Your Posters...'
                : 'Generate My Posters'}
              {!isGenerating && (
                <ArrowRight className='h-5 w-5 transition-transform duration-300 group-hover:translate-x-1' />
              )}
            </span>
          </button>

          {/* Trust Indicators */}
          <div className='flex flex-wrap justify-center gap-x-4 gap-y-2 text-[10px] font-medium text-gray-400 md:text-xs'>
            <span className='flex items-center gap-1.5'>
              <Check size={12} className='text-green-500' /> Instant generation
            </span>
            <span className='flex items-center gap-1.5'>
              <Check size={12} className='text-green-500' /> 4 unique designs
            </span>
            <span className='flex items-center gap-1.5'>
              <Check size={12} className='text-green-500' /> Download
              immediately
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BusinessSelection;
