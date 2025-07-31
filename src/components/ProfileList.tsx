import React, { useState, useMemo } from 'react';
import { Search, Plus, Edit, Trash2, Eye, Filter, X, Grid, List, User } from 'lucide-react';
import { Button } from './ui/Button';

import { Select } from './ui/Select';
import { Card, CardContent } from './ui/Card';
import { Modal } from './ui/Modal';
import { ProfileListSkeleton } from './ui/ProfileListSkeleton';
import type { BusinessProfile } from '../state/atoms';
import type { ProfileFilters } from '../types/profile';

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
  const [profileToDelete, setProfileToDelete] = useState<BusinessProfile | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

  const filteredProfiles = useMemo(() => {
    let filtered = [...profiles];

    // Apply search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(profile =>
        profile.name.toLowerCase().includes(searchLower) ||
        profile.tagline.toLowerCase().includes(searchLower) ||
        profile.description.toLowerCase().includes(searchLower) ||
        profile.products.some(product => product.toLowerCase().includes(searchLower))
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

  const handleSearchChange = (search: string) => {
    onFiltersChange({ ...filters, search });
  };

  const handleSortChange = (sortBy: string) => {
    onFiltersChange({ ...filters, sortBy: sortBy as ProfileFilters['sortBy'] });
  };

  const handleSortOrderChange = (sortOrder: string) => {
    onFiltersChange({ ...filters, sortOrder: sortOrder as ProfileFilters['sortOrder'] });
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl sm:text-2xl font-bold text-foreground">Business Profiles</h2>
          <Button
            onClick={onCreateProfile}
            icon={<Plus className="w-4 h-4" />}
            size="sm"
            className="shrink-0"
          >
            <span className="hidden xs:inline">Create</span>
            <span className="xs:hidden sr-only">Create Profile</span>
          </Button>
        </div>

        {/* Search and Controls Bar - Single Line */}
        <div className="space-y-3">
          {/* Main Controls Row */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Search Bar - Takes most space */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                value={filters.search || ''}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search profiles..."
                className="w-full pl-10 pr-10 py-2.5 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent text-sm placeholder:text-muted-foreground"
              />
              {filters.search && (
                <button
                  onClick={() => handleSearchChange('')}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 hover:bg-muted rounded-full transition-colors"
                  aria-label="Clear search"
                >
                  <X className="h-3 w-3 text-muted-foreground" />
                </button>
              )}
            </div>

            {/* Filter Button */}
            <Button
              variant={showFilters ? "primary" : "outline"}
              size="md"
              onClick={() => setShowFilters(!showFilters)}
              className="shrink-0 relative"
            >
              <Filter className="w-5 h-5" />
              {/* <span className="hidden sm:inline ">Filter</span> */}
              {(filters.sortBy !== 'name' || filters.sortOrder !== 'asc') && (
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-primary rounded-full"></span>
              )}
            </Button>

            {/* View Mode Toggle */}
            <div className="hidden sm:flex items-center border border-border bg-secondary rounded-lg p-1 shrink-0">
              <button
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded transition-colors ${viewMode === 'list'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                  }`}
                aria-label="List view"
              >
                <List className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded transition-colors ${viewMode === 'grid'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                  }`}
                aria-label="Grid view"
              >
                <Grid className="w-4 h-4" />
              </button>
            </div>

            {/* Results Count */}
            <div className="hidden xs:block text-xs text-muted-foreground shrink-0">
              {filteredProfiles.length} profile{filteredProfiles.length !== 1 ? 's' : ''}
            </div>
          </div>

          {/* Mobile View Toggle */}
          <div className="flex sm:hidden items-center justify-between">
            <div className="flex items-center border border-border rounded-lg p-1">
              <button
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded transition-colors ${viewMode === 'list'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                  }`}
                aria-label="List view"
              >
                <List className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded transition-colors ${viewMode === 'grid'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                  }`}
                aria-label="Grid view"
              >
                <Grid className="w-4 h-4" />
              </button>
            </div>

            <div className="text-xs text-muted-foreground">
              {filteredProfiles.length} profile{filteredProfiles.length !== 1 ? 's' : ''}
            </div>
          </div>

          {/* Collapsible Filter Panel */}
          {showFilters && (
            <Card className="border-l-4 border-l-primary">
              <CardContent className="p-4">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium text-foreground">Sort & Filter</h3>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        onFiltersChange({ search: filters.search, sortBy: 'name', sortOrder: 'asc' });
                      }}
                      className="text-xs"
                    >
                      Reset
                    </Button>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-medium text-muted-foreground mb-2 block">
                        Sort by
                      </label>
                      <Select
                        value={filters.sortBy || 'name'}
                        onChange={(e) => handleSortChange(e.target.value)}
                        options={sortOptions}
                        fullWidth
                      />
                    </div>

                    <div>
                      <label className="text-xs font-medium text-muted-foreground mb-2 block">
                        Order
                      </label>
                      <Select
                        value={filters.sortOrder || 'asc'}
                        onChange={(e) => handleSortOrderChange(e.target.value)}
                        options={sortOrderOptions}
                        fullWidth
                      />
                    </div>
                  </div>

                  {/* Quick Sort Buttons */}
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onFiltersChange({ ...filters, sortBy: 'name', sortOrder: 'asc' })}
                      className={`text-xs ${filters.sortBy === 'name' && filters.sortOrder === 'asc' ? 'bg-primary/10 border-primary' : ''}`}
                    >
                      A-Z
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onFiltersChange({ ...filters, sortBy: 'name', sortOrder: 'desc' })}
                      className={`text-xs ${filters.sortBy === 'name' && filters.sortOrder === 'desc' ? 'bg-primary/10 border-primary' : ''}`}
                    >
                      Z-A
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onFiltersChange({ ...filters, sortBy: 'createdAt', sortOrder: 'desc' })}
                      className={`text-xs ${filters.sortBy === 'createdAt' && filters.sortOrder === 'desc' ? 'bg-primary/10 border-primary' : ''}`}
                    >
                      Newest
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onFiltersChange({ ...filters, sortBy: 'updatedAt', sortOrder: 'desc' })}
                      className={`text-xs ${filters.sortBy === 'updatedAt' && filters.sortOrder === 'desc' ? 'bg-primary/10 border-primary' : ''}`}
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
          <CardContent className="p-8 sm:p-12 text-center">
            <div className="text-muted-foreground max-w-md mx-auto">
              {filters.search ? (
                <div className="space-y-4">
                  <div className="w-16 h-16 mx-auto bg-muted rounded-full flex items-center justify-center">
                    <Search className="w-6 h-6 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-lg font-medium mb-2 text-foreground">No profiles found</p>
                    <p className="text-sm text-muted-foreground mb-4">
                      No profiles match "{filters.search}". Try different keywords or create a new profile.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-2 justify-center">
                      <Button
                        variant="outline"
                        onClick={() => handleSearchChange('')}
                        size="sm"
                      >
                        Clear Search
                      </Button>
                      <Button
                        onClick={onCreateProfile}
                        icon={<Plus className="w-4 h-4" />}
                        size="sm"
                      >
                        Create Profile
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center">
                    <User className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-lg font-medium mb-2 text-foreground">No profiles yet</p>
                    <p className="mb-4 text-sm text-muted-foreground">
                      Create your first business profile to start generating professional posters and marketing materials.
                    </p>
                    <Button
                      onClick={onCreateProfile}
                      icon={<Plus className="w-4 h-4" />}
                      className="w-full sm:w-auto"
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
        <div className={`${viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-4'} pb-20 sm:pb-6`}>
          {filteredProfiles.map((profile) => (
            <Card key={profile.id} variant="elevated" className="profile-card fade-in group">
              <CardContent className={`${viewMode === 'grid' ? 'p-4' : 'p-4 sm:p-6'} relative`}>
                {viewMode === 'grid' ? (
                  /* Grid View Layout */
                  <div className="flex flex-col">
                    {/* Actions - Top Right Corner */}
                    <div className="absolute top-0 right-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <div className="flex gap-1 bg-background/90 backdrop-blur-sm rounded-lg p-1 shadow-lg border border-border">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => onViewProfile(profile)}
                          aria-label="View profile"
                          className="p-1.5 h-auto"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => onEditProfile(profile)}
                          aria-label="Edit profile"
                          className="p-1.5 h-auto"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDeleteClick(profile)}
                          aria-label="Delete profile"
                          className="p-1.5 h-auto text-destructive hover:text-destructive"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>

                    {/* Logo */}
                    <div className="flex-shrink-0 mx-auto mb-3">
                      {profile.logo ? (
                        <img
                          src={profile.logo}
                          alt={`${profile.name} logo`}
                          className="w-16 h-16 object-cover rounded-lg border border-border"
                        />
                      ) : (
                        <div className="w-16 h-16 bg-muted rounded-lg flex items-center justify-center">
                          <span className="text-2xl font-bold text-muted-foreground">
                            {profile.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="text-center space-y-3">
                      <div>
                        <h3 className="text-base font-semibold text-foreground truncate">
                          {profile.name}
                        </h3>
                        <p className="text-sm text-muted-foreground line-clamp-1">{profile.tagline}</p>
                      </div>

                      <p className="text-sm text-foreground line-clamp-2">
                        {profile.description}
                      </p>

                      {/* Color Palette Preview */}
                      <div className="flex items-center justify-center gap-2">
                        <span className="text-xs text-muted-foreground">Colors:</span>
                        <div className="flex gap-1">
                          <div
                            className="w-4 h-4 rounded border border-border"
                            style={{ backgroundColor: profile.colorPalette.primary }}
                            title="Primary color"
                          />
                          <div
                            className="w-4 h-4 rounded border border-border"
                            style={{ backgroundColor: profile.colorPalette.secondary }}
                            title="Secondary color"
                          />
                          <div
                            className="w-4 h-4 rounded border border-border"
                            style={{ backgroundColor: profile.colorPalette.accent }}
                            title="Accent color"
                          />
                        </div>
                      </div>

                      {/* Products */}
                      <div className="flex flex-wrap gap-1 justify-center">
                        {profile.products.slice(0, 2).map((product, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-muted text-muted-foreground"
                          >
                            {product}
                          </span>
                        ))}
                        {profile.products.length > 2 && (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-muted text-muted-foreground">
                            +{profile.products.length - 2} more
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  /* List View Layout */
                  <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                    {/* Logo */}
                    <div className="flex-shrink-0 mx-auto sm:mx-0">
                      {profile.logo ? (
                        <img
                          src={profile.logo}
                          alt={`${profile.name} logo`}
                          className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-lg border border-border"
                        />
                      ) : (
                        <div className="w-16 h-16 sm:w-20 sm:h-20 bg-muted rounded-lg flex items-center justify-center">
                          <span className="text-2xl sm:text-3xl font-bold text-muted-foreground">
                            {profile.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-3">
                        <div className="text-center sm:text-left flex-1">
                          <h3 className="text-lg sm:text-xl font-semibold text-foreground truncate">
                            {profile.name}
                          </h3>
                          <p className="text-sm text-muted-foreground line-clamp-1">{profile.tagline}</p>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-1 justify-center sm:justify-start sm:ml-4">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => onViewProfile(profile)}
                            aria-label="View profile"
                            className="p-2"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => onEditProfile(profile)}
                            aria-label="Edit profile"
                            className="p-2"
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleDeleteClick(profile)}
                            aria-label="Delete profile"
                            className="p-2"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>

                      <p className="text-sm text-foreground mb-3 line-clamp-2 text-center sm:text-left">
                        {profile.description}
                      </p>

                      {/* Color Palette Preview */}
                      <div className="flex items-center gap-2 mb-3 justify-center sm:justify-start">
                        <span className="text-xs text-muted-foreground">Colors:</span>
                        <div className="flex gap-1">
                          <div
                            className="w-4 h-4 rounded border border-border"
                            style={{ backgroundColor: profile.colorPalette.primary }}
                            title="Primary color"
                          />
                          <div
                            className="w-4 h-4 rounded border border-border"
                            style={{ backgroundColor: profile.colorPalette.secondary }}
                            title="Secondary color"
                          />
                          <div
                            className="w-4 h-4 rounded border border-border"
                            style={{ backgroundColor: profile.colorPalette.accent }}
                            title="Accent color"
                          />
                        </div>
                      </div>

                      {/* Products */}
                      <div className="flex flex-wrap gap-1 mb-3 justify-center sm:justify-start">
                        {profile.products.slice(0, 3).map((product, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-muted text-muted-foreground"
                          >
                            {product}
                          </span>
                        ))}
                        {profile.products.length > 3 && (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-muted text-muted-foreground">
                            +{profile.products.length - 3} more
                          </span>
                        )}
                      </div>

                      {/* Metadata */}
                      <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 text-xs text-muted-foreground text-center sm:text-left">
                        <span>Created: {profile.createdAt.toLocaleDateString()}</span>
                        <span>Updated: {profile.updatedAt.toLocaleDateString()}</span>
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
        title="Delete Profile"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-foreground">
            Are you sure you want to delete the profile "{profileToDelete?.name}"?
            This action cannot be undone.
          </p>

          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={handleDeleteCancel}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDeleteConfirm}>
              Delete Profile
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};