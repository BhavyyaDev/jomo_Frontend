import React from 'react';
import { Layout } from '../components/layout';
export const BrandsPage: React.FC = () => {
  return (
    <Layout showBreadcrumbs={false}>
    <div className="p-8">
      <h1 className="text-2xl font-bold">Brands Page</h1>
      <p className="text-muted-foreground">Brand list will be implemented here</p>
    </div>
    </Layout>
  );
};
