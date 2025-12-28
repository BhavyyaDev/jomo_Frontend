import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Plus,
  Edit,
  Trash2,
  Eye,
  Filter,
  X,
  Grid,
  List,
  User,
} from 'lucide-react';
import { Button } from './ui/Button';

import { Select } from './ui/Select';
import { Card, CardContent } from './ui/Card';
import { Modal } from './ui/Modal';
import { ProfileListSkeleton } from './ui/ProfileListSkeleton';
import type { BusinessProfile } from '../state/atoms';
import type { ProfileFilters } from '../types/profile';
// import { use } from 'framer-motion/client';

export interface ProfileListProps {
  profiles: BusinessProfile[];
  onCreateProfile: () => void;
  onEditProfile: (profile: BusinessProfile) => void;
  onDeleteProfile: (profileId: string) => void;
  onViewProfile: (profile: BusinessProfile) => void;
  isLoading?: boolean;
  filters: ProfileFilters;
  onFiltersChange: (filters: ProfileFilters) => void;
}

const sortOptions = [
  { value: 'name', label: 'Name' },
  { value: 'createdAt', label: 'Created Date' },
  { value: 'updatedAt', label: 'Updated Date' },
];

const sortOrderOptions = [
  { value: 'asc', label: 'Ascending' },
  { value: 'desc', label: 'Descending' },
];

function TextWithTooltip({
  children,
  tooltipText,
}: {
  children: React.ReactNode;
  tooltipText: string;
}) {
  const [isHovering, setIsHovering] = useState(false);

  // Base classes for the tooltip pop-up
  const tooltipClasses = [
    // Positioning
    'absolute bottom-full left-1/2 -translate-x-1/2 mb-2',

    // Theme-aware colors
    'bg-foreground text-background',

    // Styling
    'px-3 py-1.5 text-xs md:text-sm font-semibold rounded-md shadow-md',

    // Prevent tooltip from wrapping
    'whitespace-nowrap',

    // Animation
    'transition-opacity duration-300',

    // Prevents the tooltip from interfering with mouse events
    'pointer-events-none',
  ].join(' ');

  return (
    <div
      className='relative inline-block'
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      {/* The content that triggers the tooltip */}
      {children}

      {/* The tooltip itself */}
      <div
        className={` ${tooltipClasses} ${isHovering ? 'visible opacity-100' : 'invisible opacity-0'} `}
        role='tooltip'
      >
        {tooltipText}
      </div>
    </div>
  );
}

export const ProfileList: React.FC<ProfileListProps> = ({
  profiles,
  onCreateProfile,
  onEditProfile,
  onDeleteProfile,
  onViewProfile,
  isLoading = false,
  filters,
  onFiltersChange,
}) => {
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [profileToDelete, setProfileToDelete] =
    useState<BusinessProfile | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [activeProfileID, setActiveProfileID] = useState<string | null>(null);

  const filteredProfiles = useMemo(() => {
    let filtered = [...profiles];

    // Apply search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(
        profile =>
          profile.name.toLowerCase().includes(searchLower) ||
          profile.tagline.toLowerCase().includes(searchLower) ||
          profile.description.toLowerCase().includes(searchLower) ||
          profile.products.some(product =>
            product.toLowerCase().includes(searchLower)
          )
      );
    }

    // Apply sorting
    if (filters.sortBy) {
      filtered.sort((a, b) => {
        const aValue = a[filters.sortBy!];
        const bValue = b[filters.sortBy!];
        const order = filters.sortOrder === 'desc' ? -1 : 1;

        if (aValue < bValue) return -1 * order;
        if (aValue > bValue) return 1 * order;
        return 0;
      });
    }

    return filtered;
  }, [profiles, filters]);

  useEffect(() => {
    if (activeProfileID) {
      // Store as object to match the new format used by BrandKit
      const brand = profiles.find(p => p.id === activeProfileID);
      if (brand) {
        localStorage.setItem(
          'activeProfileID',
          JSON.stringify({ id: activeProfileID, name: brand.name })
        );
      }
    } else {
      // Try to load from localStorage
      const saved = localStorage.getItem('activeProfileID');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          // Handle both old string format and new object format
          if (typeof parsed === 'string') {
            setActiveProfileID(parsed);
          } else if (parsed && parsed.id) {
            setActiveProfileID(parsed.id);
          }
        } catch {
          // Legacy string format
          setActiveProfileID(saved);
        }
      }
    }
  }, [activeProfileID, profiles]);

  const handleSearchChange = (search: string) => {
    onFiltersChange({ ...filters, search });
  };

  const handleSortChange = (sortBy: string) => {
    onFiltersChange({ ...filters, sortBy: sortBy as ProfileFilters['sortBy'] });
  };

  const handleSortOrderChange = (sortOrder: string) => {
    onFiltersChange({
      ...filters,
      sortOrder: sortOrder as ProfileFilters['sortOrder'],
    });
  };

  const handleDeleteClick = (profile: BusinessProfile) => {
    setProfileToDelete(profile);
    setDeleteModalOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (profileToDelete) {
      onDeleteProfile(profileToDelete.id);
      setDeleteModalOpen(false);
      setProfileToDelete(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteModalOpen(false);
    setProfileToDelete(null);
  };

  if (isLoading) {
    return <ProfileListSkeleton count={6} />;
  }

  return (
    <div className='space-y-6'>
      {/* Header */}
      <div className='flex flex-col gap-4'>
        <div className='flex items-center justify-between'>
          <h2 className='text-xl font-bold text-foreground sm:text-2xl'>
            Business Profiles
          </h2>
          <Button
            onClick={onCreateProfile}
            icon={<Plus className='h-4 w-4' />}
            size='sm'
            className='shrink-0'
          >
            <span className='hidden xs:inline'>Create</span>
            <span className='sr-only xs:hidden'>Create Profile</span>
          </Button>
        </div>

        {/* Search and Controls Bar - Single Line */}
        <div className='space-y-3'>
          {/* Main Controls Row */}
          <div className='flex items-center gap-2 sm:gap-3'>
            {/* Search Bar - Takes most space */}
            <div className='relative flex-1'>
              <Search className='absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transform text-muted-foreground' />
              <input
                type='text'
                value={filters.search || ''}
                onChange={e => handleSearchChange(e.target.value)}
                placeholder='Search profiles...'
                className='w-full rounded-lg border border-border bg-background py-2.5 pl-10 pr-10 text-sm placeholder:text-muted-foreground focus:border-transparent focus:outline-none focus:ring-2 focus:ring-ring'
              />
              {filters.search && (
                <button
                  onClick={() => handleSearchChange('')}
                  className='absolute right-3 top-1/2 -translate-y-1/2 transform rounded-full p-1 transition-colors hover:bg-muted'
                  aria-label='Clear search'
                >
                  <X className='h-3 w-3 text-muted-foreground' />
                </button>
              )}
            </div>

            {/* Filter Button */}
            <Button
              variant={showFilters ? 'primary' : 'outline'}
              size='md'
              onClick={() => setShowFilters(!showFilters)}
              className='relative shrink-0'
            >
              <Filter className='h-5 w-5' />
              {/* <span className="hidden sm:inline ">Filter</span> */}
              {(filters.sortBy !== 'name' || filters.sortOrder !== 'asc') && (
                <span className='absolute -right-1 -top-1 h-2 w-2 rounded-full bg-primary'></span>
              )}
            </Button>

            {/* View Mode Toggle */}
            <div className='hidden shrink-0 items-center rounded-lg border border-border bg-secondary p-1 sm:flex'>
              <button
                onClick={() => setViewMode('list')}
                className={`rounded p-1.5 transition-colors ${
                  viewMode === 'list'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
                aria-label='List view'
              >
                <List className='h-4 w-4' />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`rounded p-1.5 transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
                aria-label='Grid view'
              >
                <Grid className='h-4 w-4' />
              </button>
            </div>

            {/* Results Count */}
            <div className='hidden shrink-0 text-xs text-muted-foreground xs:block'>
              {filteredProfiles.length} profile
              {filteredProfiles.length !== 1 ? 's' : ''}
            </div>
          </div>

          {/* Mobile View Toggle */}
          <div className='flex items-center justify-between sm:hidden'>
            <div className='flex items-center rounded-lg border border-border p-1'>
              <button
                onClick={() => setViewMode('list')}
                className={`rounded p-1.5 transition-colors ${
                  viewMode === 'list'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
                aria-label='List view'
              >
                <List className='h-4 w-4' />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`rounded p-1.5 transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
                aria-label='Grid view'
              >
                <Grid className='h-4 w-4' />
              </button>
            </div>

            <div className='text-xs text-muted-foreground'>
              {filteredProfiles.length} profile
              {filteredProfiles.length !== 1 ? 's' : ''}
            </div>
          </div>

          {/* Collapsible Filter Panel */}
          {showFilters && (
            <Card className='border-l-4 border-l-primary'>
              <CardContent className='p-4'>
                <div className='space-y-4'>
                  <div className='flex items-center justify-between'>
                    <h3 className='text-sm font-medium text-foreground'>
                      Sort & Filter
                    </h3>
                    <Button
                      variant='ghost'
                      size='sm'
                      onClick={() => {
                        onFiltersChange({
                          search: filters.search,
                          sortBy: 'name',
                          sortOrder: 'asc',
                        });
                      }}
                      className='text-xs'
                    >
                      Reset
                    </Button>
                  </div>

                  <div className='grid gap-4 sm:grid-cols-2'>
                    <div>
                      <label className='mb-2 block text-xs font-medium text-muted-foreground'>
                        Sort by
                      </label>
                      <Select
                        value={filters.sortBy || 'name'}
                        onChange={e => handleSortChange(e.target.value)}
                        options={sortOptions}
                        fullWidth
                      />
                    </div>

                    <div>
                      <label className='mb-2 block text-xs font-medium text-muted-foreground'>
                        Order
                      </label>
                      <Select
                        value={filters.sortOrder || 'asc'}
                        onChange={e => handleSortOrderChange(e.target.value)}
                        options={sortOrderOptions}
                        fullWidth
                      />
                    </div>
                  </div>

                  {/* Quick Sort Buttons */}
                  <div className='flex flex-wrap gap-2'>
                    <Button
                      variant='outline'
                      size='sm'
                      onClick={() =>
                        onFiltersChange({
                          ...filters,
                          sortBy: 'name',
                          sortOrder: 'asc',
                        })
                      }
                      className={`text-xs ${filters.sortBy === 'name' && filters.sortOrder === 'asc' ? 'border-primary bg-primary/10' : ''}`}
                    >
                      A-Z
                    </Button>
                    <Button
                      variant='outline'
                      size='sm'
                      onClick={() =>
                        onFiltersChange({
                          ...filters,
                          sortBy: 'name',
                          sortOrder: 'desc',
                        })
                      }
                      className={`text-xs ${filters.sortBy === 'name' && filters.sortOrder === 'desc' ? 'border-primary bg-primary/10' : ''}`}
                    >
                      Z-A
                    </Button>
                    <Button
                      variant='outline'
                      size='sm'
                      onClick={() =>
                        onFiltersChange({
                          ...filters,
                          sortBy: 'createdAt',
                          sortOrder: 'desc',
                        })
                      }
                      className={`text-xs ${filters.sortBy === 'createdAt' && filters.sortOrder === 'desc' ? 'border-primary bg-primary/10' : ''}`}
                    >
                      Newest
                    </Button>
                    <Button
                      variant='outline'
                      size='sm'
                      onClick={() =>
                        onFiltersChange({
                          ...filters,
                          sortBy: 'updatedAt',
                          sortOrder: 'desc',
                        })
                      }
                      className={`text-xs ${filters.sortBy === 'updatedAt' && filters.sortOrder === 'desc' ? 'border-primary bg-primary/10' : ''}`}
                    >
                      Recently Updated
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Profile List */}
      {filteredProfiles.length === 0 ? (
        <Card>
          <CardContent className='p-8 text-center sm:p-12'>
            <div className='mx-auto max-w-md text-muted-foreground'>
              {filters.search ? (
                <div className='space-y-4'>
                  <div className='mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-muted'>
                    <Search className='h-6 w-6 text-muted-foreground' />
                  </div>
                  <div>
                    <p className='mb-2 text-lg font-medium text-foreground'>
                      No profiles found
                    </p>
                    <p className='mb-4 text-sm text-muted-foreground'>
                      No profiles match "{filters.search}". Try different
                      keywords or create a new profile.
                    </p>
                    <div className='flex flex-col justify-center gap-2 sm:flex-row'>
                      <Button
                        variant='outline'
                        onClick={() => handleSearchChange('')}
                        size='sm'
                      >
                        Clear Search
                      </Button>
                      <Button
                        onClick={onCreateProfile}
                        icon={<Plus className='h-4 w-4' />}
                        size='sm'
                      >
                        Create Profile
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className='space-y-4'>
                  <div className='mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10'>
                    <User className='h-6 w-6 text-primary' />
                  </div>
                  <div>
                    <p className='mb-2 text-lg font-medium text-foreground'>
                      No profiles yet
                    </p>
                    <p className='mb-4 text-sm text-muted-foreground'>
                      Create your first business profile to start generating
                      professional posters and marketing materials.
                    </p>
                    <Button
                      onClick={onCreateProfile}
                      icon={<Plus className='h-4 w-4' />}
                      className='w-full sm:w-auto'
                    >
                      Create Your First Profile
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        <div
          className={`${viewMode === 'grid' ? 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3' : 'space-y-4'} pb-20 sm:pb-6`}
        >
          {filteredProfiles.map(profile => (
            <Card
              key={profile.id}
              variant='elevated'
              isSelected={profile.id === activeProfileID}
              className='profile-card group fade-in'
              onClick={() => setActiveProfileID(profile.id)}
            >
              <CardContent
                className={`${viewMode === 'grid' ? 'p-4' : 'p-4 sm:p-6'} relative`}
              >
                {viewMode === 'grid' ? (
                  /* Grid View Layout */
                  <div className='flex flex-col'>
                    {/* Actions - Top Right Corner */}
                    <div className='absolute right-0 top-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100'>
                      <div className='flex gap-1 rounded-lg border border-border bg-background/90 p-1 shadow-lg backdrop-blur-sm'>
                        {profile.id === activeProfileID && (
                          <TextWithTooltip tooltipText='This profile will be used for generations'>
                            <span className='p-1 font-mono text-xs font-bold text-foreground'>
                              Active Profile
                            </span>
                          </TextWithTooltip>
                        )}
                        <Button
                          size='sm'
                          variant='ghost'
                          onClick={() => onViewProfile(profile)}
                          aria-label='View profile'
                          className='h-auto p-1.5'
                        >
                          <Eye className='h-3.5 w-3.5' />
                        </Button>
                        <Button
                          size='sm'
                          variant='ghost'
                          onClick={() => onEditProfile(profile)}
                          aria-label='Edit profile'
                          className='h-auto p-1.5'
                        >
                          <Edit className='h-3.5 w-3.5' />
                        </Button>
                        <Button
                          size='sm'
                          variant='ghost'
                          onClick={() => handleDeleteClick(profile)}
                          aria-label='Delete profile'
                          className='h-auto p-1.5 text-destructive hover:text-destructive'
                        >
                          <Trash2 className='h-3.5 w-3.5' />
                        </Button>
                      </div>
                    </div>

                    {/* Logo */}
                    <div className='mx-auto mb-3 flex-shrink-0'>
                      {profile.logo ? (
                        <img
                          src={profile.logo}
                          alt={`${profile.name} logo`}
                          className='h-16 w-16 rounded-lg border border-border object-cover'
                        />
                      ) : (
                        <div className='flex h-16 w-16 items-center justify-center rounded-lg bg-muted'>
                          <span className='text-2xl font-bold text-muted-foreground'>
                            {profile.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className='space-y-3 text-center'>
                      <div>
                        <h3 className='truncate text-base font-semibold text-foreground'>
                          {profile.name}
                        </h3>
                        <p className='line-clamp-1 text-sm text-muted-foreground'>
                          {profile.tagline}
                        </p>
                      </div>

                      <p className='line-clamp-2 text-sm text-foreground'>
                        {profile.description}
                      </p>

                      {/* Color Palette Preview */}
                      <div className='flex items-center justify-center gap-2'>
                        <span className='text-xs text-muted-foreground'>
                          Colors:
                        </span>
                        <div className='flex gap-1'>
                          <div
                            className='h-4 w-4 rounded border border-border'
                            style={{
                              backgroundColor: profile.colorPalette.primary,
                            }}
                            title='Primary color'
                          />
                          <div
                            className='h-4 w-4 rounded border border-border'
                            style={{
                              backgroundColor: profile.colorPalette.secondary,
                            }}
                            title='Secondary color'
                          />
                          <div
                            className='h-4 w-4 rounded border border-border'
                            style={{
                              backgroundColor: profile.colorPalette.accent,
                            }}
                            title='Accent color'
                          />
                        </div>
                      </div>

                      {/* Products */}
                      <div className='flex flex-wrap justify-center gap-1'>
                        {profile.products.slice(0, 2).map((product, index) => (
                          <span
                            key={index}
                            className='inline-flex items-center rounded-full bg-muted px-2 py-1 text-xs text-muted-foreground'
                          >
                            {product}
                          </span>
                        ))}
                        {profile.products.length > 2 && (
                          <span className='inline-flex items-center rounded-full bg-muted px-2 py-1 text-xs text-muted-foreground'>
                            +{profile.products.length - 2} more
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  /* List View Layout */
                  <div className='flex flex-col gap-4 sm:flex-row sm:items-start'>
                    {/* Logo */}
                    <div className='mx-auto flex-shrink-0 sm:mx-0'>
                      {profile.logo ? (
                        <img
                          src={profile.logo}
                          alt={`${profile.name} logo`}
                          className='h-16 w-16 rounded-lg border border-border object-cover sm:h-20 sm:w-20'
                        />
                      ) : (
                        <div className='flex h-16 w-16 items-center justify-center rounded-lg bg-muted sm:h-20 sm:w-20'>
                          <span className='text-2xl font-bold text-muted-foreground sm:text-3xl'>
                            {profile.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className='min-w-0 flex-1'>
                      <div className='mb-3 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between'>
                        <div className='flex-1 text-center sm:text-left'>
                          <h3 className='truncate text-lg font-semibold text-foreground sm:text-xl'>
                            {profile.name}
                          </h3>
                          <p className='line-clamp-1 text-sm text-muted-foreground'>
                            {profile.tagline}
                          </p>
                        </div>

                        {/* Actions */}
                        <div className='flex justify-center gap-1 sm:ml-4 sm:justify-start'>
                          {profile.id === activeProfileID && (
                            <TextWithTooltip tooltipText='This profile will be used for generations'>
                              <span className='p-1 font-mono text-xs font-bold text-foreground'>
                                Active Profile
                              </span>
                            </TextWithTooltip>
                          )}
                          <Button
                            size='sm'
                            variant='ghost'
                            onClick={() => onViewProfile(profile)}
                            aria-label='View profile'
                            className='p-2'
                          >
                            <Eye className='h-4 w-4' />
                          </Button>
                          <Button
                            size='sm'
                            variant='ghost'
                            onClick={() => onEditProfile(profile)}
                            aria-label='Edit profile'
                            className='p-2'
                          >
                            <Edit className='h-4 w-4' />
                          </Button>
                          <Button
                            size='sm'
                            variant='ghost'
                            onClick={() => handleDeleteClick(profile)}
                            aria-label='Delete profile'
                            className='p-2'
                          >
                            <Trash2 className='h-4 w-4' />
                          </Button>
                        </div>
                      </div>

                      <p className='mb-3 line-clamp-2 text-center text-sm text-foreground sm:text-left'>
                        {profile.description}
                      </p>

                      {/* Color Palette Preview */}
                      <div className='mb-3 flex items-center justify-center gap-2 sm:justify-start'>
                        <span className='text-xs text-muted-foreground'>
                          Colors:
                        </span>
                        <div className='flex gap-1'>
                          <div
                            className='h-4 w-4 rounded border border-border'
                            style={{
                              backgroundColor: profile.colorPalette.primary,
                            }}
                            title='Primary color'
                          />
                          <div
                            className='h-4 w-4 rounded border border-border'
                            style={{
                              backgroundColor: profile.colorPalette.secondary,
                            }}
                            title='Secondary color'
                          />
                          <div
                            className='h-4 w-4 rounded border border-border'
                            style={{
                              backgroundColor: profile.colorPalette.accent,
                            }}
                            title='Accent color'
                          />
                        </div>
                      </div>

                      {/* Products */}
                      <div className='mb-3 flex flex-wrap justify-center gap-1 sm:justify-start'>
                        {profile.products.slice(0, 3).map((product, index) => (
                          <span
                            key={index}
                            className='inline-flex items-center rounded-full bg-muted px-2 py-1 text-xs text-muted-foreground'
                          >
                            {product}
                          </span>
                        ))}
                        {profile.products.length > 3 && (
                          <span className='inline-flex items-center rounded-full bg-muted px-2 py-1 text-xs text-muted-foreground'>
                            +{profile.products.length - 3} more
                          </span>
                        )}
                      </div>

                      {/* Metadata */}
                      <div className='flex flex-col gap-1 text-center text-xs text-muted-foreground sm:flex-row sm:items-center sm:gap-4 sm:text-left'>
                        <span>
                          Created: {profile.createdAt.toLocaleDateString()}
                        </span>
                        <span>
                          Updated: {profile.updatedAt.toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={handleDeleteCancel}
        title='Delete Profile'
        size='sm'
      >
        <div className='space-y-4'>
          <p className='text-foreground'>
            Are you sure you want to delete the profile "{profileToDelete?.name}
            "? This action cannot be undone.
          </p>

          <div className='flex justify-end gap-3'>
            <Button variant='outline' onClick={handleDeleteCancel}>
              Cancel
            </Button>
            <Button variant='danger' onClick={handleDeleteConfirm}>
              Delete Profile
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
