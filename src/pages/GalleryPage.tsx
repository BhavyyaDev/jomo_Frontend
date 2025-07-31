import React from 'react';
import { Layout } from '../components/layout';

export const GalleryPage: React.FC = () => {
  return (
    <Layout>
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Poster Gallery</h1>
          <p className="text-muted-foreground mt-2">
            View and manage all your generated posters
          </p>
        </div>

        <div className="bg-card rounded-lg border border-border p-8 text-center">
          <h2 className="text-xl font-semibold text-foreground mb-4">
            Poster Gallery Coming Soon
          </h2>
          <p className="text-muted-foreground">
            This page will contain your poster gallery and management tools.
          </p>
        </div>
      </div>
    </Layout>
  );
};