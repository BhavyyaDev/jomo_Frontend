import React from 'react';
import { useParams } from 'react-router-dom';

export const BrandFlowPage: React.FC = () => {
  const { id, step } = useParams();
  const mode = id ? 'edit' : 'create';

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold">Brand Flow Page</h1>
      <p className="text-muted-foreground">
        Mode: {mode} | Step: {step || '0'} {id && `| ID: ${id}`}
      </p>
      <p className="text-sm text-muted-foreground mt-2">
        Brand creation flow will be implemented here
      </p>
    </div>
  );
};
