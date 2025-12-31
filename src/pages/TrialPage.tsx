import React, { useState, useEffect } from 'react';
import Header from '../components/trial/Header';
import TemplatePreview from '../components/trial/TemplatePreview';
import Carousel from '../components/trial/Carousel';
import ActionArea from '../components/trial/ActionArea';
import BusinessSelection from '../components/trial/BusinessSelection';
import { mockTemplates } from '../data/mockTemplates';
import type { Template } from '../types/trial';

export const TrialPage: React.FC = () => {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState<1 | 2>(1);

  // Simulate API fetch
  useEffect(() => {
    const fetchTemplates = async () => {
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 800));
      setTemplates(mockTemplates);
      if (mockTemplates.length > 0) {
        setSelectedTemplateId(mockTemplates[0]._id.$oid);
      }
      setLoading(false);
    };

    fetchTemplates();
  }, []);

  const selectedTemplate =
    templates.find(t => t._id.$oid === selectedTemplateId) || templates[0];

  if (loading) {
    return (
      <div className='flex h-screen w-screen items-center justify-center overflow-hidden bg-[#050505] bg-[radial-gradient(ellipse_at_top,_#0b322e_0%,_#050505_60%,_#050505_100%)]'>
        <div className='flex flex-col items-center gap-4'>
          <div className='h-10 w-10 animate-spin rounded-full border-4 border-[hsl(var(--accent)/0.3)] border-t-[hsl(var(--accent))]'></div>
          <p className='animate-pulse text-sm font-medium tracking-wide text-[hsl(var(--accent))]'>
            Loading Templates...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className='flex h-screen w-full flex-col overflow-hidden bg-[#050505] bg-[radial-gradient(ellipse_at_top,_#0b322e_0%,_#050505_60%,_#050505_100%)] text-white'>
      {step === 1 ? (
        <div className='relative z-10 flex h-full w-full flex-col duration-500 animate-in fade-in slide-in-from-right-4'>
          <Header />

          <main className='relative flex h-full w-full flex-1 flex-col overflow-hidden'>
            {selectedTemplate && (
              <TemplatePreview
                template={selectedTemplate}
                templates={templates}
                selectedId={selectedTemplateId || ''}
                onSelect={setSelectedTemplateId}
              />
            )}

            <Carousel
              templates={templates}
              selectedId={selectedTemplateId || ''}
              onSelect={setSelectedTemplateId}
            />

            <ActionArea onContinue={() => setStep(2)} />
          </main>
        </div>
      ) : (
        <div className='relative z-10 h-full w-full duration-500 animate-in fade-in slide-in-from-right-8'>
          <BusinessSelection
            onBack={() => setStep(1)}
            onGenerate={() => console.log('Generate Posters')}
          />
        </div>
      )}
    </div>
  );
};

export default TrialPage;
