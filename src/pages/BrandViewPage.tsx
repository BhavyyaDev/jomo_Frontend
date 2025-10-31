import React from 'react';
import { useParams } from 'react-router-dom';

export const BrandViewPage: React.FC = () => {
  const { id } = useParams();

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold">Brand View Page</h1>
      <p className="text-muted-foreground">Brand ID: {id}</p>
      <p className="text-sm text-muted-foreground mt-2">
        Brand view will be implemented here
      </p>
    </div>
  );
};
