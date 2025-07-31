import React from 'react';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import type { BusinessProfile } from '../state/atoms';

interface ProfileSelectorProps {
  profiles: BusinessProfile[];
  selectedProfileId: string | null;
  onSelect: (profileId: string) => void;
}

export const ProfileSelector: React.FC<ProfileSelectorProps> = ({
  profiles,
  selectedProfileId,
  onSelect
}) => {
  if (profiles.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="mb-4">
          <svg
            className="mx-auto h-12 w-12 text-muted-foreground"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-2M7 21h2m3-18v18m3-18v18m3-18v18"
            />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-foreground mb-2">
          No Business Profiles Found
        </h3>
        <p className="text-muted-foreground mb-4">
          You need to create a business profile before generating posters.
        </p>
        <Button
          onClick={() => window.location.href = '/profiles'}
          variant="primary"
        >
          Create Profile
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="mb-6">
        <h3 className="text-lg font-medium text-foreground mb-2">
          Select Business Profile
        </h3>
        <p className="text-muted-foreground">
          Choose which business profile to use for your poster generation.
        </p>
      </div>

      <div className="grid gap-4 max-h-96 overflow-y-auto">
        {profiles.map((profile) => (
          <Card
            key={profile.id}
            className={`cursor-pointer transition-all hover:shadow-md ${
              selectedProfileId === profile.id
                ? 'ring-2 ring-accent-medium border-accent-medium'
                : 'hover:border-accent-light'
            }`}
            onClick={() => onSelect(profile.id)}
          >
            <div className="p-4">
              <div className="flex items-start space-x-4">
                {/* Logo */}
                <div className="flex-shrink-0">
                  {profile.logo ? (
                    <img
                      src={profile.logo}
                      alt={`${profile.name} logo`}
                      className="w-12 h-12 rounded-lg object-cover"
                    />
                  ) : (
                    <div
                      className="w-12 h-12 rounded-lg flex items-center justify-center text-white font-semibold"
                      style={{ backgroundColor: profile.colorPalette.primary }}
                    >
                      {profile.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>

                {/* Profile Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className="text-base font-medium text-foreground truncate">
                      {profile.name}
                    </h4>
                    {selectedProfileId === profile.id && (
                      <div className="flex-shrink-0 ml-2">
                        <div className="w-5 h-5 bg-accent-medium rounded-full flex items-center justify-center">
                          <svg
                            className="w-3 h-3 text-white"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                    {profile.tagline}
                  </p>

                  {/* Color Palette Preview */}
                  <div className="flex items-center space-x-2 mt-3">
                    <span className="text-xs text-muted-foreground">Colors:</span>
                    <div className="flex space-x-1">
                      <div
                        className="w-4 h-4 rounded-full border border-border"
                        style={{ backgroundColor: profile.colorPalette.primary }}
                        title="Primary"
                      />
                      <div
                        className="w-4 h-4 rounded-full border border-border"
                        style={{ backgroundColor: profile.colorPalette.secondary }}
                        title="Secondary"
                      />
                      <div
                        className="w-4 h-4 rounded-full border border-border"
                        style={{ backgroundColor: profile.colorPalette.accent }}
                        title="Accent"
                      />
                    </div>
                  </div>

                  {/* Products/Services */}
                  {profile.products.length > 0 && (
                    <div className="mt-2">
                      <div className="flex flex-wrap gap-1">
                        {profile.products.slice(0, 3).map((product, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center px-2 py-1 rounded-md text-xs bg-muted text-muted-foreground"
                          >
                            {product}
                          </span>
                        ))}
                        {profile.products.length > 3 && (
                          <span className="inline-flex items-center px-2 py-1 rounded-md text-xs bg-muted text-muted-foreground">
                            +{profile.products.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};