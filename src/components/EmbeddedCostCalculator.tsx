import React, { useState, useEffect } from 'react';
import { useRecoilValue } from 'recoil';
import { motion, AnimatePresence } from 'framer-motion';
import { businessProfilesState } from '../state/atoms';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { Spinner } from './ui/Spinner';
import { generationService } from '../services/generationService';
import { templateService } from '../services/templateService';
import type { GenerationCostCalculation } from '../types/generation';
import type { Template } from '../types/template';
import type { BusinessProfile } from '../state/atoms';

interface EmbeddedCostCalculatorProps {
  profileId: string;
  templateId: string;
  customizations?: {
    text?: string;
    colors?: string[];
    fonts?: string[];
  };
  availableCredits: number;
  onGenerate: () => void;
  isGenerating: boolean;
}

export const EmbeddedCostCalculator: React.FC<EmbeddedCostCalculatorProps> = ({
  profileId,
  templateId,
  customizations,
  availableCredits,
  onGenerate,
  isGenerating
}) => {
  const [costCalculation, setCostCalculation] = useState<GenerationCostCalculation | null>(null);
  const [template, setTemplate] = useState<Template | null>(null);
  const [profile, setProfile] = useState<BusinessProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const profiles = useRecoilValue(businessProfilesState);

  // Debug: Log initial state and changes
  useEffect(() => {
    console.log('[COST CALCULATOR] Component mounted/updated');
    console.log('[COST CALCULATOR] availableCredits prop:', availableCredits);
    console.log('[COST CALCULATOR] profileId:', profileId);
    console.log('[COST CALCULATOR] templateId:', templateId);
  }, [availableCredits, profileId, templateId]);

  useEffect(() => {
    loadData();
  }, [profileId, templateId, customizations]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load template and profile data
      const [templateData, profileData] = await Promise.all([
        templateService.getTemplate(templateId),
        Promise.resolve(profiles.find(p => p.id === profileId) || null)
      ]);

      if (!templateData) {
        throw new Error('Template not found');
      }

      if (!profileData) {
        throw new Error('Profile not found');
      }

      setTemplate(templateData);
      setProfile(profileData);

      // Calculate cost
      const cost = await generationService.calculateCost(templateData, customizations);
      setCostCalculation(cost);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to calculate cost');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-center">
          <Spinner size="lg" />
          <p className="mt-4 text-muted-foreground">Calculating cost...</p>
        </div>
      </div>
    );
  }

  if (error || !costCalculation || !template || !profile) {
    return (
      <motion.div
        className="text-center py-16"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="mb-6">
          <div className="w-16 h-16 mx-auto bg-destructive/10 rounded-full flex items-center justify-center">
            <svg
              className="w-8 h-8 text-destructive"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
          </div>
        </div>
        <h3 className="text-xl font-semibold text-foreground mb-3">
          Error Loading Data
        </h3>
        <p className="text-muted-foreground mb-6">
          {error || 'Failed to load template or profile data'}
        </p>
        <Button onClick={loadData} variant="outline">
          Try Again
        </Button>
      </motion.div>
    );
  }

  const hasInsufficientCredits = availableCredits < costCalculation.totalCredits;

  return (
    <div className="space-y-6">
      <motion.div
        className="text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h2 className="text-2xl font-bold text-foreground mb-3">
          Confirm Your Generation
        </h2>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Review your selection and confirm the poster generation. Your poster will be customized with your business profile.
        </p>
      </motion.div>

      {/* Selection Summary */}
      <motion.div
        className="grid md:grid-cols-2 gap-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        {/* Profile Summary */}
        <Card className="overflow-hidden">
          <div className="p-6">
            <div className="flex items-center space-x-2 mb-4">
              <svg className="w-5 h-5 text-accent-medium" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <h3 className="text-lg font-semibold text-foreground">Selected Profile</h3>
            </div>
            
            <div className="flex items-start space-x-4">
              {profile.logo ? (
                <motion.img
                  src={profile.logo}
                  alt={`${profile.name} logo`}
                  className="w-12 h-12 rounded-lg object-cover shadow-sm"
                  whileHover={{ scale: 1.05 }}
                />
              ) : (
                <motion.div
                  className="w-12 h-12 rounded-lg flex items-center justify-center text-white font-semibold shadow-sm"
                  style={{ backgroundColor: profile.colorPalette.primary }}
                  whileHover={{ scale: 1.05 }}
                >
                  {profile.name.charAt(0).toUpperCase()}
                </motion.div>
              )}
              
              <div className="flex-1 min-w-0">
                <h4 className="text-base font-semibold text-foreground mb-1">
                  {profile.name}
                </h4>
                <p className="text-sm text-muted-foreground mb-3">
                  {profile.tagline}
                </p>
                
                {/* Color Palette Preview */}
                <div className="flex items-center space-x-2">
                  <span className="text-xs text-muted-foreground">Colors:</span>
                  <div className="flex space-x-1">
                    {[profile.colorPalette.primary, profile.colorPalette.secondary, profile.colorPalette.accent].map((color, index) => (
                      <motion.div
                        key={index}
                        className="w-4 h-4 rounded-full border border-border shadow-sm"
                        style={{ backgroundColor: color }}
                        whileHover={{ scale: 1.2 }}
                        title={`${index === 0 ? 'Primary' : index === 1 ? 'Secondary' : 'Accent'}: ${color}`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Template Summary */}
        <Card className="overflow-hidden">
          <div className="p-6">
            <div className="flex items-center space-x-2 mb-4">
              <svg className="w-5 h-5 text-accent-medium" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <h3 className="text-lg font-semibold text-foreground">Selected Template</h3>
            </div>
            
            <div className="flex items-start space-x-4">
              <motion.div
                className="w-12 h-12 rounded-lg overflow-hidden shadow-sm"
                whileHover={{ scale: 1.05 }}
              >
                <img
                  src={template.thumbnail}
                  alt={template.name}
                  className="w-full h-full object-cover"
                />
              </motion.div>
              
              <div className="flex-1 min-w-0">
                <h4 className="text-base font-semibold text-foreground mb-1">
                  {template.name}
                </h4>
                <p className="text-sm text-muted-foreground mb-3">
                  {template.category} • {template.aspectRatio}
                </p>
                
                <span
                  className={`inline-flex items-center px-2 py-1 rounded-md text-xs font-medium ${
                    template.complexity === 'simple'
                      ? 'bg-green-100 text-green-800'
                      : template.complexity === 'medium'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-red-100 text-red-800'
                  }`}
                >
                  {template.complexity} complexity
                </span>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Cost Breakdown */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card>
          <div className="p-6">
            <div className="flex items-center space-x-2 mb-6">
              <svg className="w-5 h-5 text-accent-medium" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
              <h3 className="text-lg font-semibold text-foreground">Credit Cost Breakdown</h3>
            </div>
            
            <div className="space-y-4">
              {costCalculation.breakdown.map((item, index) => (
                <motion.div
                  key={index}
                  className="flex justify-between items-center py-2"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + (index * 0.1) }}
                >
                  <span className="text-sm text-muted-foreground">
                    {item.label}
                  </span>
                  <span className="text-sm font-medium text-foreground">
                    {item.credits} credits
                  </span>
                </motion.div>
              ))}
              
              <motion.div
                className="border-t border-border pt-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                <div className="flex justify-between items-center">
                  <span className="text-base font-semibold text-foreground">
                    Total Cost
                  </span>
                  <span className="text-xl font-bold text-foreground">
                    {costCalculation.totalCredits} credits
                  </span>
                </div>
              </motion.div>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Credit Balance */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card className={hasInsufficientCredits ? 'border-destructive bg-destructive/5' : 'border-green-200 bg-green-50'}>
          <div className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <div className="flex items-center space-x-2 mb-2">
                  <svg 
                    className={`w-5 h-5 ${hasInsufficientCredits ? 'text-destructive' : 'text-green-600'}`} 
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                  </svg>
                  <h3 className={`text-lg font-semibold ${hasInsufficientCredits ? 'text-destructive' : 'text-green-800'}`}>
                    Available Credits
                  </h3>
                </div>
                <p className={`text-sm ${hasInsufficientCredits ? 'text-destructive/80' : 'text-green-700'}`}>
                  Your current credit balance
                </p>
              </div>
              
              <div className="text-right">
                <p className={`text-2xl font-bold ${hasInsufficientCredits ? 'text-destructive' : 'text-green-600'}`}>
                  {availableCredits}
                </p>
                <p className={`text-sm ${hasInsufficientCredits ? 'text-destructive/80' : 'text-green-600'}`}>
                  credits
                </p>
              </div>
            </div>

            <AnimatePresence>
              {hasInsufficientCredits && (
                <motion.div
                  className="mt-6 p-4 bg-destructive/10 rounded-lg"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <div className="flex items-start space-x-3">
                    <svg
                      className="w-5 h-5 text-destructive mt-0.5"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-destructive mb-1">
                        Insufficient Credits
                      </p>
                      <p className="text-sm text-destructive/80 mb-3">
                        You need {costCalculation.totalCredits - availableCredits} more credits to generate this poster.
                      </p>
                      <Button
                        variant="outline"
                        size="sm"
                        className="border-destructive text-destructive hover:bg-destructive hover:text-white"
                        onClick={() => window.location.href = '/subscription'}
                      >
                        Buy Credits
                      </Button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </Card>
      </motion.div>

      {/* Generate Button */}
      <motion.div
        className="flex justify-center pt-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Button
          onClick={() => {
            console.log('[COST CALCULATOR] Generate button clicked');
            console.log('[COST CALCULATOR] availableCredits:', availableCredits);
            console.log('[COST CALCULATOR] costCalculation.totalCredits:', costCalculation.totalCredits);
            console.log('[COST CALCULATOR] hasInsufficientCredits:', hasInsufficientCredits);
            console.log('[COST CALCULATOR] isGenerating:', isGenerating);
            console.log('[COST CALCULATOR] Button disabled:', hasInsufficientCredits || isGenerating);
            console.log('[COST CALCULATOR] Calling onGenerate...');
            onGenerate();
          }}
          disabled={hasInsufficientCredits || isGenerating}
          loading={isGenerating}
          size="lg"
          className="min-w-[250px] h-12 text-lg flex items-center space-x-3"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          <span>
            {isGenerating 
              ? 'Generating...' 
              : hasInsufficientCredits 
              ? 'Insufficient Credits' 
              : `Generate for ${costCalculation.totalCredits} Credits`
            }
          </span>
        </Button>
      </motion.div>
    </div>
  );
};