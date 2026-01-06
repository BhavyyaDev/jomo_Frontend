import React, { useState, useEffect, useMemo, lazy, Suspense } from 'react';
import { useRecoilState, useRecoilValue } from 'recoil';
import { useNavigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth0 } from '@auth0/auth0-react';
import {
  businessProfilesState,
  activeProfileIdState,
  userProfileDataState,
  type BusinessProfile,
  type ActiveBrand,
} from '../state/atoms';
import { useProfileService } from '../hooks/useProfileService';
import { saveActiveBrand, loadActiveBrand } from '../utils/brandStorage';
import BrandHeader from '../components/brands/BrandHeader';
import BrandCard from '../components/brands/BrandCard';
import { Layout } from '../components/layout';

// Lazy load heavy components for performance (Requirement 30.1, 30.2)
const BrandKitModal = lazy(() => import('../components/brands/BrandKitModal'));
const ConceptContainer = lazy(
  () => import('../components/brands/ConceptContainer')
);

/**
 * Local state interface for BrandKit component
 */
interface BrandKitState {
  /** Flag indicating if the creation flow is open */
  isCreating: boolean;
  /** ID of the brand being viewed in the modal, null if modal is closed */
  viewingBrandId: string | null;
  /** Flag indicating if profiles are being loaded */
  isLoading: boolean;
  /** Flag to skip draft check when opening creation flow (for new users) */
  skipDraftCheck: boolean;
}

/**
 * BrandKit Page Component
 *
 * Main page for managing brand profiles. Provides functionality for:
 * - Viewing all brand profiles in a responsive grid layout
 * - Creating new brand profiles through a multi-step wizard
 * - Activating brands to set them as the default for poster generation
 * - Viewing and editing brand details through a modal interface
 * - Displaying subscription information and slot limits
 *
 * Features:
 * - Responsive grid: 1 column (mobile), 2 columns (tablet), 3 columns (desktop)
 * - Active brand sorting (active brand appears first)
 * - Form draft persistence for creation flow
 * - Active brand restoration from localStorage
 * - Theme support (light/dark)
 * - Lazy loading of heavy components
 * - Toast notifications for user feedback
 *
 * @component
 * @example
 * ```tsx
 * <BrandKit />
 * ```
 *
 * Requirements: 1.1, 1.2, 1.3, 3.1, 3.2, 3.6, 4.1, 4.2, 18.1, 23.1, 23.2, 23.3, 30.1, 30.2
 */
export const BrandKit: React.FC = () => {
  // Recoil state
  const [profiles, setProfiles] = useRecoilState(businessProfilesState);
  const [activeBrand, setActiveBrand] = useRecoilState(activeProfileIdState);
  const userProfile = useRecoilValue(userProfileDataState);

  // Auth0
  const { getAccessTokenSilently } = useAuth0();

  // Navigation
  const navigate = useNavigate();
  const location = useLocation();

  // Local state
  const [state, setState] = useState<BrandKitState>({
    isCreating: false,
    viewingBrandId: null,
    isLoading: false,
    skipDraftCheck: false,
  });

  // Services
  const profileService = useProfileService();

  // Auto-open creation flow if navigated with openCreateBrand state (e.g., from HomePage when user has no brands)
  useEffect(() => {
    const locationState = location.state as {
      openCreateBrand?: boolean;
      skipDraftCheck?: boolean;
    } | null;
    if (locationState?.openCreateBrand) {
      setState(prev => ({
        ...prev,
        isCreating: true,
        skipDraftCheck: locationState?.skipDraftCheck || false,
      }));
      // Clear the state to prevent re-opening on subsequent renders
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, location.pathname, navigate]);

  // Load profiles on mount (Requirement 1.2)
  useEffect(() => {
    loadProfiles();
  }, []);

  // Restore active brand from localStorage on mount (Requirement 3.6)
  // This effect verifies the active brand (set by Recoil atom) exists in profiles
  useEffect(() => {
    // Only run if we have profiles loaded
    if (profiles.length === 0) {
      return;
    }

    // Check if Recoil state already has an active brand (set by atom's effect)
    if (activeBrand && activeBrand.id) {
      // Verify the active brand still exists in the profiles list
      const brandExists = profiles.some(p => p.id === activeBrand.id);

      if (brandExists) {
        // Brand is valid, no action needed
        return;
      } else {
        // Active brand no longer exists, clear it
        setActiveBrand(null);
        localStorage.removeItem('activeProfileID');
        return;
      }
    }

    // If no active brand in Recoil state, try to restore from localStorage
    // This handles the case where the atom's effect didn't run or failed
    const savedActiveBrand = loadActiveBrand();

    if (savedActiveBrand && savedActiveBrand.id) {
      // Find the matching brand in the fetched profiles
      const matchingBrand = profiles.find(p => p.id === savedActiveBrand.id);

      if (matchingBrand) {
        // Brand exists, restore it as active
        // Update the saved brand with current name in case it changed
        const restoredBrand: ActiveBrand = {
          id: matchingBrand.id,
          name: matchingBrand.name,
        };

        setActiveBrand(restoredBrand);

        // Update localStorage with current name
        saveActiveBrand(matchingBrand.id, matchingBrand.name);
      } else {
        // Saved brand no longer exists in the profiles list
        setActiveBrand(null);
        localStorage.removeItem('activeProfileID');
      }
    }
  }, [profiles]); // Only depend on profiles, not on setActiveBrand or activeBrand

  /**
   * Load all brand profiles from API
   * Requirement 1.2: Fetch all brand profiles using Profile_Service
   */
  const loadProfiles = async () => {
    setState(prev => ({ ...prev, isLoading: true }));
    try {
      const fetchedProfiles = await profileService.getProfiles();
      setProfiles(fetchedProfiles);
    } catch (error) {
      console.error('[BrandKit] Failed to load profiles:', error);
      toast.error('Failed to load brands', {
        duration: 3000,
        position: 'top-center',
      });
    } finally {
      setState(prev => ({ ...prev, isLoading: false }));
    }
  };

  /**
   * Sort profiles with active brand first
   * Requirement 1.3: Sort brands with Active_Brand displayed first
   */
  const sortedProfiles = useMemo(() => {
    return [...profiles].sort((a, b) => {
      // Active brand comes first
      if (activeBrand?.id === a.id) return -1;
      if (activeBrand?.id === b.id) return 1;
      // Then sort by creation date (newest first)
      return b.createdAt.getTime() - a.createdAt.getTime();
    });
  }, [profiles, activeBrand]);

  /**
   * Get subscription information
   * Requirement 1.5: Display subscription information
   */
  const subscription = useMemo(() => {
    if (!userProfile) {
      return {
        name: 'Free Plan',
        usedSlots: profiles.length,
        maxSlots: 3,
      };
    }

    return {
      name: userProfile.plan.name || 'Free Plan',
      usedSlots: profiles.length,
      maxSlots: userProfile.plan.brands_limit || 3,
    };
  }, [userProfile, profiles]);

  /**
   * Handle brand activation
   * Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.7
   */
  const handleActivate = async (brandId: string) => {
    try {
      const brandToActivate = profiles.find(p => p.id === brandId);
      if (!brandToActivate) {
        toast.error('Brand not found', {
          duration: 3000,
          position: 'top-center',
        });
        return;
      }

      // Update active brand in Recoil state and localStorage (Requirement 3.3, 3.4)
      const newActiveBrand: ActiveBrand = {
        id: brandToActivate.id,
        name: brandToActivate.name,
      };
      setActiveBrand(newActiveBrand);
      saveActiveBrand(brandToActivate.id, brandToActivate.name);

      // Call API to persist active status (Requirement 3.7)
      await profileService.updateProfile(brandId, {
        name: brandToActivate.name,
        tagline: brandToActivate.tagline,
        description: brandToActivate.description,
        colorPalette: brandToActivate.colorPalette,
        typography: brandToActivate.typography,
        products: brandToActivate.products,
        address: brandToActivate.address,
      });

      // Show success toast (Requirement 3.5)
      toast.success(`Now creating as '${brandToActivate.name}'`, {
        duration: 3000,
        position: 'top-center',
      });
    } catch (error) {
      console.error('[BrandKit] Failed to activate brand:', error);
      toast.error('Something went wrong', {
        duration: 3000,
        position: 'top-center',
      });
    }
  };

  /**
   * Handle opening creation flow
   * Requirements: 4.1, 4.2
   */
  const handleCreateNew = () => {
    // Check if subscription slots are available (Requirement 4.1, 4.2)
    if (subscription.usedSlots >= subscription.maxSlots) {
      toast.error('Brand limit reached. Please upgrade your plan.', {
        duration: 4000,
        position: 'top-center',
      });

      // Automatically route to subscription page
      setTimeout(() => {
        navigate('/subscription');
      }, 1000);

      return;
    }

    setState(prev => ({ ...prev, isCreating: true }));
  };

  /**
   * Handle canceling creation flow
   * Requirement 4.6
   */
  const handleCancelCreation = () => {
    setState(prev => ({ ...prev, isCreating: false }));
  };

  /**
   * Handle successful brand creation
   * Requirements: 15.1, 15.2, 15.3, 15.4, 15.5, 15.6, 15.7
   */
  const handleCreationSuccess = async (brandName: string) => {
    console.log('='.repeat(80));
    console.log('[BrandKit] ========== handleCreationSuccess START ==========');
    console.log('[BrandKit] Brand name received:', brandName);
    console.log('[BrandKit] Current localStorage state:', {
      isGuest: localStorage.getItem('isGuest'),
      guestJobId: localStorage.getItem('guestJobId'),
      guestUserId: localStorage.getItem('guestUserId'),
      trialBrandDraft: localStorage.getItem('trialBrandDraft'),
    });
    console.log('='.repeat(80));

    try {
      // Close creation flow (Requirement 15.1)
      setState(prev => ({ ...prev, isCreating: false, skipDraftCheck: false }));

      // Display success toast (Requirement 15.2)
      toast.success(`Brand '${brandName}' created successfully`, {
        duration: 3000,
        position: 'top-center',
      });

      // Reload profiles to get the new brand (Requirement 15.3, 15.7)
      const fetchedProfiles = await profileService.getProfiles();
      setProfiles(fetchedProfiles);

      // Find the newly created brand and set it as active (Requirement 15.4)
      console.log('[BrandKit] Searching for new brand in profiles...');
      console.log('[BrandKit] Brand name to find:', brandName);
      console.log(
        '[BrandKit] Available profiles:',
        fetchedProfiles.map(p => ({ id: p.id, name: p.name }))
      );

      const newBrand = fetchedProfiles.find(p => p.name === brandName);
      console.log(
        '[BrandKit] New brand found:',
        newBrand ? { id: newBrand.id, name: newBrand.name } : 'NOT FOUND'
      );

      if (newBrand) {
        // Set new brand as active (Requirement 15.4)
        const newActiveBrand: ActiveBrand = {
          id: newBrand.id,
          name: newBrand.name,
        };
        setActiveBrand(newActiveBrand);

        // Save to localStorage (Requirement 15.5)
        saveActiveBrand(newBrand.id, newBrand.name);

        console.log('[BrandKit] New brand set as active:', newActiveBrand);

        // Check if this is a trial user (first profile creation after trial)
        const isGuest = localStorage.getItem('isGuest');
        const guestJobId = localStorage.getItem('guestJobId');

        console.log('='.repeat(80));
        console.log('[BrandKit] ========== TRIAL USER CHECK ==========');
        console.log('[BrandKit] isGuest value:', isGuest);
        console.log('[BrandKit] guestJobId value:', guestJobId);
        console.log('[BrandKit] isGuest === "true":', isGuest === 'true');
        console.log('[BrandKit] !!guestJobId:', !!guestJobId);
        console.log(
          '[BrandKit] Will sync?:',
          isGuest === 'true' && !!guestJobId
        );
        console.log('='.repeat(80));

        if (isGuest === 'true' && guestJobId) {
          console.log(
            '[BrandKit] Trial user detected, syncing profile to job:',
            {
              guestJobId,
              profileId: newBrand.id,
            }
          );
          console.log(
            '[BrandKit] API Base URL:',
            import.meta.env.VITE_API_BASE_URL
          );

          try {
            // Call backend to sync profile to job
            console.log('[BrandKit] Step 1: Getting access token...');
            const token = await getAccessTokenSilently();
            console.log(
              '[BrandKit] Step 2: Token obtained, length:',
              token?.length || 0
            );

            const apiUrl = `${import.meta.env.VITE_API_BASE_URL}/api/auth/sync-profile-to-job`;
            console.log('[BrandKit] Step 3: Calling sync API:', apiUrl);
            console.log(
              '[BrandKit] Step 3: Request body:',
              JSON.stringify({
                jobId: guestJobId,
                profileId: newBrand.id,
              })
            );

            const response = await fetch(apiUrl, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({
                jobId: guestJobId,
                profileId: newBrand.id,
              }),
            });

            console.log('[BrandKit] Step 4: Response received');
            console.log('[BrandKit] Response status:', response.status);
            console.log('[BrandKit] Response ok:', response.ok);

            const data = await response.json();
            console.log(
              '[BrandKit] Step 5: Response data:',
              JSON.stringify(data, null, 2)
            );

            if (response.ok && data.success) {
              console.log(
                '[BrandKit] Profile synced successfully to trial job'
              );

              // Clean up trial data
              localStorage.removeItem('isGuest');
              localStorage.removeItem('trialBrandDraft');
              localStorage.removeItem('guestJobId'); // Also remove guestJobId

              // Navigate to gallery instead of templates
              toast.success('Your trial poster is ready to continue!', {
                duration: 3000,
                position: 'top-center',
              });
              navigate('/gallery');
              return; // Exit early to prevent normal navigation
            } else {
              console.error('[BrandKit] Profile sync failed:', data);
              toast.error(
                'Could not link your trial poster. Please check your gallery.'
              );
            }
          } catch (error) {
            console.error('[BrandKit] Error syncing profile:', error);
            toast.error(
              'Could not link your trial poster. Please check your gallery.'
            );
          }
        }
      } else {
        console.warn(
          '[BrandKit] Could not find newly created brand:',
          brandName
        );
      }

      // Redirect to templates page after successful brand creation (normal flow)
      navigate('/templates');
    } catch (error) {
      console.error(
        '[BrandKit] Failed to reload profiles after creation:',
        error
      );
      toast.error('Brand created but failed to refresh list', {
        duration: 3000,
        position: 'top-center',
      });
      // Still redirect to templates even if profile refresh failed
      navigate('/templates');
    }

    // Note: Form draft is cleared in ConceptContainer.tsx (Requirement 15.6)
  };

  /**
   * Handle viewing a brand
   * Requirement 18.1
   */
  const handleView = (brandId: string) => {
    setState(prev => ({ ...prev, viewingBrandId: brandId }));
  };

  /**
   * Handle editing a brand (opens modal in edit mode)
   * Requirement 18.1
   */
  const handleEdit = (brandId: string) => {
    setState(prev => ({ ...prev, viewingBrandId: brandId }));
  };

  /**
   * Handle closing the brand kit modal
   * Requirement 18.11
   */
  const handleCloseModal = () => {
    setState(prev => ({ ...prev, viewingBrandId: null }));
  };

  /**
   * Handle updating a brand from the modal
   * Requirement 18.11
   */
  const handleUpdateBrand = (updatedBrand: BusinessProfile) => {
    // Update the brand in the profiles list
    setProfiles(prev =>
      prev.map(p => (p.id === updatedBrand.id ? updatedBrand : p))
    );

    // Show success toast
    toast.success(`Updates saved for ${updatedBrand.name}`, {
      duration: 3000,
      position: 'top-center',
    });

    // Close modal
    handleCloseModal();
  };

  // Get the brand being viewed
  const viewingBrand = useMemo(() => {
    if (!state.viewingBrandId) return null;
    return profiles.find(p => p.id === state.viewingBrandId) || null;
  }, [state.viewingBrandId, profiles]);

  // If creation flow is open, render it (Requirement 4.3)
  if (state.isCreating) {
    return (
      <Suspense
        fallback={
          <div className='flex min-h-screen items-center justify-center bg-background'>
            <div className='text-center'>
              <div className='mb-4 h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent'></div>
              <p className='text-muted-foreground'>Loading creator...</p>
            </div>
          </div>
        }
      >
        <ConceptContainer
          onCancel={handleCancelCreation}
          onSuccess={handleCreationSuccess}
          skipDraftCheck={state.skipDraftCheck}
        />
      </Suspense>
    );
  }

  return (
    <Layout>
      <div className='mx-auto max-w-7xl px-4 py-8'>
        {/* Header - Requirement 1.7 */}
        <BrandHeader
          subscription={subscription}
          onCreateNew={handleCreateNew}
        />

        {/* Loading State - Requirement 24.1 */}
        {state.isLoading && (
          <div className='flex min-h-[400px] items-center justify-center'>
            <div className='text-center'>
              <div className='mb-4 inline-block h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent'></div>
              <p className='text-muted-foreground'>Loading brands...</p>
            </div>
          </div>
        )}

        {/* Empty State - Requirement 1.4 */}
        {!state.isLoading && profiles.length === 0 && (
          <div className='flex min-h-[400px] items-center justify-center'>
            <div className='text-center'>
              <p className='text-xl text-muted-foreground'>
                Initialize first identity
              </p>
            </div>
          </div>
        )}

        {/* Brand Grid - Requirements: 1.1, 1.3, 23.1, 23.2, 23.3 */}
        {!state.isLoading && profiles.length > 0 && (
          <div className='grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'>
            {sortedProfiles.map(brand => (
              <BrandCard
                key={brand.id}
                brand={{
                  ...brand,
                  isActive: activeBrand?.id === brand.id,
                }}
                onActivate={handleActivate}
                onEdit={handleEdit}
                onView={handleView}
              />
            ))}

            {/* Empty Slot Placeholder - Requirement 1.6 */}
            {subscription.usedSlots < subscription.maxSlots && (
              <div
                onClick={handleCreateNew}
                className='group flex min-h-[380px] cursor-pointer flex-col items-center justify-center rounded-[24px] border-2 border-dashed border-border bg-muted/30 p-6 transition-all duration-300 hover:border-primary hover:bg-muted/50 md:min-h-[420px] md:rounded-[32px]'
              >
                <div className='mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary transition-transform group-hover:scale-110'>
                  <svg
                    className='h-8 w-8'
                    fill='none'
                    stroke='currentColor'
                    viewBox='0 0 24 24'
                  >
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      strokeWidth={2}
                      d='M12 4v16m8-8H4'
                    />
                  </svg>
                </div>
                <p className='text-sm font-medium text-muted-foreground'>
                  Add New Brand
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Brand Kit Modal - Requirement 18.1, 18.11 */}
      {state.viewingBrandId && viewingBrand && (
        <Suspense fallback={null}>
          <BrandKitModal
            brand={viewingBrand}
            onClose={handleCloseModal}
            onUpdate={handleUpdateBrand}
          />
        </Suspense>
      )}
    </Layout>
  );
};

export default BrandKit;
