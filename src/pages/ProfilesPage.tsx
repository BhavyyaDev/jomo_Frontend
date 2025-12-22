import React, { useState, useEffect } from 'react';
import { useRecoilState } from 'recoil';
import { Layout } from '../components/layout';
import { ProfileList, ProfileForm } from '../components';
import { Modal } from '../components/ui';
import { businessProfilesState, selectedProfileState } from '../state/atoms';
import { useProfileService } from '../hooks/useProfileService';
import type { BusinessProfile } from '../state/atoms';
import type { BusinessProfileFormData, ProfileFilters } from '../types/profile';
import { useNavigate } from 'react-router-dom';

export const ProfilesPage: React.FC = () => {
  const [profiles, setProfiles] = useRecoilState(businessProfilesState);
  const [selectedProfile, setSelectedProfile] =
    useRecoilState(selectedProfileState);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isFormLoading, setIsFormLoading] = useState(false);
  const [filters, setFilters] = useState<ProfileFilters>({
    search: '',
    sortBy: 'name',
    sortOrder: 'asc',
  });

  const profileService = useProfileService();
  const navigate = useNavigate();

  // Load profiles on component mount
  useEffect(() => {
    loadProfiles();
  }, [filters]);

  const loadProfiles = async () => {
    setIsLoading(true);
    try {
      const fetchedProfiles = await profileService.getProfiles(filters);
      setProfiles(fetchedProfiles);
    } catch (error) {
      console.error('Failed to load profiles:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateProfile = () => {
    navigate('/brands/new');
    setSelectedProfile(null);
    // setIsCreateModalOpen(true);
  };

  const handleEditProfile = (profile: BusinessProfile) => {
    setSelectedProfile(profile);
    setIsEditModalOpen(true);
  };

  const handleViewProfile = (profile: BusinessProfile) => {
    setSelectedProfile(profile);
    setIsViewModalOpen(true);
  };

  const handleDeleteProfile = async (profileId: string) => {
    try {
      await profileService.deleteProfile(profileId);
      setProfiles(prev => prev.filter(p => p.id !== profileId));
    } catch (error) {
      console.error('Failed to delete profile:', error);
    }
  };

  const handleCreateSubmit = async (data: BusinessProfileFormData) => {
    setIsFormLoading(true);
    try {
      const newProfile = await profileService.createProfile(data);
      setProfiles(prev => [...prev, newProfile]);
      setIsCreateModalOpen(false);
    } catch (error) {
      console.error('Failed to create profile:', error);
    } finally {
      setIsFormLoading(false);
    }
  };

  const handleEditSubmit = async (data: BusinessProfileFormData) => {
    if (!selectedProfile) return;

    setIsFormLoading(true);
    try {
      const updatedProfile = await profileService.updateProfile(
        selectedProfile.id,
        data
      );
      setProfiles(prev =>
        prev.map(p => (p.id === selectedProfile.id ? updatedProfile : p))
      );
      setIsEditModalOpen(false);
      setSelectedProfile(null);
    } catch (error) {
      console.error('Failed to update profile:', error);
    } finally {
      setIsFormLoading(false);
    }
  };

  const handleCloseModals = () => {
    setIsCreateModalOpen(false);
    setIsEditModalOpen(false);
    setIsViewModalOpen(false);
    setSelectedProfile(null);
  };

  return (
    <Layout>
      <div className='mx-auto max-w-7xl'>
        <ProfileList
          profiles={profiles}
          onCreateProfile={handleCreateProfile}
          onEditProfile={handleEditProfile}
          onDeleteProfile={handleDeleteProfile}
          onViewProfile={handleViewProfile}
          isLoading={isLoading}
          filters={filters}
          onFiltersChange={setFilters}
        />

        {/* Create Profile Modal */}
        <Modal
          isOpen={isCreateModalOpen}
          onClose={handleCloseModals}
          title='Create Business Profile'
          size='xl'
        >
          <ProfileForm
            onSubmit={handleCreateSubmit}
            onCancel={handleCloseModals}
            isLoading={isFormLoading}
          />
        </Modal>

        {/* Edit Profile Modal */}
        <Modal
          isOpen={isEditModalOpen}
          onClose={handleCloseModals}
          title='Edit Business Profile'
          size='xl'
        >
          {selectedProfile && (
            <ProfileForm
              initialData={selectedProfile}
              onSubmit={handleEditSubmit}
              onCancel={handleCloseModals}
              isLoading={isFormLoading}
            />
          )}
        </Modal>

        {/* View Profile Modal */}
        <Modal
          isOpen={isViewModalOpen}
          onClose={handleCloseModals}
          title='Profile Details'
          size='lg'
        >
          {selectedProfile && (
            <div className='space-y-6'>
              {/* Profile Header */}
              <div className='flex flex-col gap-4 sm:flex-row sm:items-start'>
                <div className='mx-auto flex-shrink-0 sm:mx-0'>
                  {selectedProfile.logo ? (
                    <img
                      src={selectedProfile.logo}
                      alt={`${selectedProfile.name} logo`}
                      className='h-20 w-20 rounded-lg border border-border object-cover'
                    />
                  ) : (
                    <div className='flex h-20 w-20 items-center justify-center rounded-lg bg-muted'>
                      <span className='text-3xl font-bold text-muted-foreground'>
                        {selectedProfile.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
                </div>
                <div className='flex-1 text-center sm:text-left'>
                  <h3 className='text-xl font-bold text-foreground sm:text-2xl'>
                    {selectedProfile.name}
                  </h3>
                  <p className='text-base text-muted-foreground sm:text-lg'>
                    {selectedProfile.tagline}
                  </p>
                </div>
              </div>

              {/* Description */}
              <div>
                <h4 className='mb-2 text-sm font-medium text-foreground'>
                  Description
                </h4>
                <p className='text-sm leading-relaxed text-muted-foreground'>
                  {selectedProfile.description}
                </p>
              </div>

              {/* Color Palette */}
              <div>
                <h4 className='mb-2 text-sm font-medium text-foreground'>
                  Color Palette
                </h4>
                <div className='flex flex-wrap justify-center gap-4 sm:justify-start'>
                  <div className='text-center'>
                    <div
                      className='mx-auto mb-1 h-12 w-12 rounded border border-border'
                      style={{
                        backgroundColor: selectedProfile.colorPalette.primary,
                      }}
                    />
                    <p className='text-xs text-muted-foreground'>Primary</p>
                    <p className='font-mono text-xs'>
                      {selectedProfile.colorPalette.primary}
                    </p>
                  </div>
                  <div className='text-center'>
                    <div
                      className='mx-auto mb-1 h-12 w-12 rounded border border-border'
                      style={{
                        backgroundColor: selectedProfile.colorPalette.secondary,
                      }}
                    />
                    <p className='text-xs text-muted-foreground'>Secondary</p>
                    <p className='font-mono text-xs'>
                      {selectedProfile.colorPalette.secondary}
                    </p>
                  </div>
                  <div className='text-center'>
                    <div
                      className='mx-auto mb-1 h-12 w-12 rounded border border-border'
                      style={{
                        backgroundColor: selectedProfile.colorPalette.accent,
                      }}
                    />
                    <p className='text-xs text-muted-foreground'>Accent</p>
                    <p className='font-mono text-xs'>
                      {selectedProfile.colorPalette.accent}
                    </p>
                  </div>
                </div>
              </div>

              {/* Typography */}
              <div>
                <h4 className='mb-2 text-sm font-medium text-foreground'>
                  Typography
                </h4>
                <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
                  <div className='text-center sm:text-left'>
                    <p className='mb-1 text-xs text-muted-foreground'>
                      Primary Font
                    </p>
                    <p
                      className='text-sm font-medium'
                      style={{ fontFamily: selectedProfile.typography.primary }}
                    >
                      {selectedProfile.typography.primary}
                    </p>
                  </div>
                  <div className='text-center sm:text-left'>
                    <p className='mb-1 text-xs text-muted-foreground'>
                      Secondary Font
                    </p>
                    <p
                      className='text-sm font-medium'
                      style={{
                        fontFamily: selectedProfile.typography.secondary,
                      }}
                    >
                      {selectedProfile.typography.secondary}
                    </p>
                  </div>
                </div>
              </div>

              {/* Products/Services */}
              <div>
                <h4 className='mb-2 text-sm font-medium text-foreground'>
                  Products & Services
                </h4>
                <div className='flex flex-wrap justify-center gap-2 sm:justify-start'>
                  {selectedProfile.products.map((product, index) => (
                    <span
                      key={index}
                      className='inline-flex items-center rounded-full bg-muted px-3 py-1 text-sm text-muted-foreground'
                    >
                      {product}
                    </span>
                  ))}
                </div>
              </div>

              {/* Address */}
              {selectedProfile.address && (
                <div>
                  <h4 className='mb-2 text-sm font-medium text-foreground'>
                    Address
                  </h4>
                  <div className='text-center text-sm text-muted-foreground sm:text-left'>
                    <p>{selectedProfile.address.street}</p>
                    <p>
                      {selectedProfile.address.city},{' '}
                      {selectedProfile.address.state}{' '}
                      {selectedProfile.address.zipCode}
                    </p>
                    <p>{selectedProfile.address.country}</p>
                  </div>
                </div>
              )}

              {/* Metadata */}
              <div className='border-t border-border pt-4'>
                <div className='flex flex-col gap-2 text-center text-xs text-muted-foreground sm:flex-row sm:justify-between sm:text-left'>
                  <span>
                    Created: {selectedProfile.createdAt.toLocaleDateString()}
                  </span>
                  <span>
                    Updated: {selectedProfile.updatedAt.toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </Layout>
  );
};
