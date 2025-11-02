import React from 'react';
import { useParams } from 'react-router-dom';
import { Layout } from '../components/layout';
import { ErrorBoundary } from '../components/ui';
import BrandFlowContainer from '../components/brands/BrandFlowContainer';

export const BrandFlowPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  // Determine mode based on URL
  const mode = id ? 'edit' : 'create';

  return (
    <Layout showBreadcrumbs={false} noPadding>
      <ErrorBoundary>
        <BrandFlowContainer mode={mode} />
      </ErrorBoundary>
    </Layout>
  );
};
