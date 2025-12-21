
import React, { useState } from 'react';
import Gallery from './components/Gallery';
import ModalOverlay from './components/shared/ModalOverlay';
import MinimalistModal from './components/designs/MinimalistModal';
import ModernModal from './components/designs/ModernModal';
import AdaptiveStudioModal from './components/designs/AdaptiveStudioModal';
import CreativeStudioModal from './components/designs/CreativeStudioModal';
import DeckQueueModal from './components/concepts/DeckQueueModal';
import StreamQueueModal from './components/concepts/StreamQueueModal';
import { Template, DesignStyle, PosterConfig } from './types';
import { SAMPLE_TEMPLATES } from './constants';

const App: React.FC = () => {
  // State for the list of templates (initialized with samples)
  const [templates, setTemplates] = useState<Template[]>(SAMPLE_TEMPLATES);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [designStyle, setDesignStyle] = useState<DesignStyle>('Creative');
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Pagination State
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  // Simulate API Request to fetch next batch
  const handleLoadMore = async () => {
    if (isLoadingMore) return;
    setIsLoadingMore(true);

    console.log("[System] Fetching next batch of templates...");

    // Simulate Network Latency (1s - 2s)
    setTimeout(() => {
      // Create new mock data based on existing samples but with unique IDs
      const newBatch: Template[] = SAMPLE_TEMPLATES.map((t, index) => ({
        ...t,
        id: `${t.id}-batch-${Date.now()}-${index}`, // Ensure unique ID
        name: `${t.name} ${Math.floor(Math.random() * 100)}` // Slight variation in name
      }));

      setTemplates(prev => [...prev, ...newBatch]);
      setIsLoadingMore(false);
    }, 1500);
  };

  const handleGenerate = (config: PosterConfig) => {
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      setSelectedTemplate(null);
      alert('Generation started! Your poster will be ready in approximately 5 minutes.');
    }, 1500);
  };

  const handleCloseModal = () => {
    const lastViewedId = selectedTemplate?.id;
    
    // Close modal
    setSelectedTemplate(null);
    
    // Smooth scroll to the item in the main grid
    if (!isGenerating && lastViewedId) {
        setTimeout(() => {
            const element = document.getElementById(`template-card-${lastViewedId}`);
            if (element) {
                element.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }, 100);
    }
  };

  const renderModalContent = () => {
    if (!selectedTemplate) return null;

    const props = {
      template: selectedTemplate,
      allTemplates: templates, // Pass the full dynamic list
      onSwitchTemplate: (t: Template) => setSelectedTemplate(t),
      isOpen: !!selectedTemplate,
      onClose: handleCloseModal,
      onGenerate: handleGenerate,
      onLoadMore: handleLoadMore,
      isLoadingMore: isLoadingMore
    };

    switch (designStyle) {
      case 'Minimalist': return <MinimalistModal {...props} />;
      case 'Modern': return <ModernModal {...props} />;
      case 'Adaptive': return <AdaptiveStudioModal {...props} />;
      case 'Creative': return <CreativeStudioModal {...props} />;
      case 'Deck': return <DeckQueueModal {...props} />;
      case 'Stream': return <StreamQueueModal {...props} />;
      default: return <CreativeStudioModal {...props} />;
    }
  };

  return (
    <div className="min-h-screen bg-primary flex flex-col selection:bg-accent selection:text-white pb-10 lg:pb-0">
      {/* Navbar */}
      <header className="sticky top-0 z-40 bg-primaryDark/80 backdrop-blur-md text-white shadow-2xl px-6 py-4 flex items-center justify-between border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center shadow-lg shadow-accent/20">
            <svg className="w-6 h-6 text-primaryDark" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
          </div>
          <div className="hidden sm:block">
            <h1 className="text-lg font-black tracking-tight uppercase leading-none">TealPoster</h1>
            <p className="text-[10px] text-accent font-bold tracking-[0.2em] uppercase">Studio Edition</p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-primaryDark p-1 rounded-full border border-white/10 overflow-x-auto no-scrollbar max-w-[50vw]">
          {(['Minimalist', 'Modern', 'Adaptive', 'Creative', 'Deck', 'Stream'] as DesignStyle[]).map((style) => (
            <button
              key={style}
              onClick={() => setDesignStyle(style)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                designStyle === style 
                  ? 'bg-accent text-primary shadow-md' 
                  : 'text-textDim hover:text-white hover:bg-white/5'
              }`}
            >
              {style}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <div className="max-w-7xl mx-auto py-8 lg:py-10">
          <div className="px-6 mb-8 lg:mb-12 text-center">
            <h2 className="text-4xl lg:text-5xl font-black text-white mb-4 tracking-tight uppercase italic leading-tight">Studio Gallery</h2>
            <div className="h-1.5 w-24 bg-accent mx-auto mb-6 rounded-full shadow-[0_0_15px_rgba(0,223,216,0.5)]" />
            <p className="text-textDim max-w-xl mx-auto text-base lg:text-lg font-medium opacity-70">
              Select a template to configure in <span className="text-accent font-extrabold italic uppercase">{designStyle}</span> mode.
            </p>
          </div>
          
          <Gallery 
            templates={templates} 
            onSelect={setSelectedTemplate}
            onLoadMore={handleLoadMore}
            isLoadingMore={isLoadingMore} 
          />
        </div>
      </main>

      {/* Modal */}
      <ModalOverlay 
        isOpen={!!selectedTemplate} 
        onClose={() => !isGenerating && handleCloseModal()}
      >
        {isGenerating ? (
          <div className="flex flex-col items-center justify-center h-full min-h-[500px] p-12 bg-primaryDark text-center">
            <div className="relative w-24 h-24 mb-8">
              <div className="absolute inset-0 border-4 border-accent/20 rounded-full" />
              <div className="absolute inset-0 border-4 border-t-accent rounded-full animate-spin" />
            </div>
            <h3 className="text-3xl font-black text-white mb-4 uppercase italic">Initializing System</h3>
            <p className="text-textDim max-w-xs mx-auto font-medium">Please wait while we prepare your creative environment...</p>
          </div>
        ) : renderModalContent()}
      </ModalOverlay>

      <footer className="bg-primaryDark border-t border-white/5 py-12 lg:py-16 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-12">
          <div className="text-center md:text-left">
            <h4 className="text-white text-xl font-black mb-2 uppercase italic tracking-widest">TealPoster Studio</h4>
            <p className="text-textDim text-sm max-w-xs opacity-60">High-fidelity generative art for forward-thinking brands.</p>
          </div>
          <div className="flex flex-wrap justify-center gap-6 lg:gap-10">
            {['API', 'Security', 'Enterprise', 'Support'].map(link => (
              <a key={link} href="#" className="text-textDim hover:text-accent text-[10px] font-black uppercase tracking-widest transition-colors">{link}</a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
