import React from 'react';
import { useParams } from 'react-router-dom';
import { ErrorBoundary } from '../components/ui';
import BrandFlowContainer from '../components/brands/BrandFlowContainer';

export const BrandFlowPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  // Determine mode based on URL
  const mode = id ? 'edit' : 'create';

  return (
    <ErrorBoundary>
      <BrandFlowContainer mode={mode} />
    </ErrorBoundary>
  );
};
