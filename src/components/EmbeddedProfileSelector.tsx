import React from 'react';
import { motion } from 'framer-motion';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import type { BusinessProfile } from '../state/atoms';

interface EmbeddedProfileSelectorProps {
  profiles: BusinessProfile[];
  selectedProfileId: string | null;
  onSelect: (profileId: string) => void;
}

export const EmbeddedProfileSelector: React.FC<
  EmbeddedProfileSelectorProps
> = ({ profiles, selectedProfileId, onSelect }) => {
  if (profiles.length === 0) {
    return (
      <motion.div
        className='py-16 text-center'
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className='mb-6'>
          <div className='mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-muted'>
            <svg
              className='h-8 w-8 text-muted-foreground'
              fill='none'
              viewBox='0 0 24 24'
              stroke='currentColor'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z'
              />
            </svg>
          </div>
        </div>
        <h3 className='mb-3 text-xl font-semibold text-foreground'>
          No Business Profiles Found
        </h3>
        <p className='mx-auto mb-6 max-w-md text-muted-foreground'>
          You need to create a business profile before generating posters. Your
          profile contains your brand colors, fonts, and business information.
        </p>
        <Button
          onClick={() => (window.location.href = '/profiles')}
          size='lg'
          className='flex items-center space-x-2'
        >
          <svg
            className='h-5 w-5'
            fill='none'
            stroke='currentColor'
            viewBox='0 0 24 24'
          >
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth={2}
              d='M12 6v6m0 0v6m0-6h6m-6 0H6'
            />
          </svg>
          <span>Create Your First Profile</span>
        </Button>
      </motion.div>
    );
  }

  return (
    <div className='space-y-8'>
      <motion.div
        className='text-center'
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <motion.div
          className='from-accent-light to-accent-medium mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br shadow-lg'
          whileHover={{ scale: 1.05, rotate: 5 }}
          style={{ boxShadow: '0 0 25px rgba(59, 130, 246, 0.3)' }}
        >
          <svg
            className='h-8 w-8 text-white'
            fill='none'
            stroke='currentColor'
            viewBox='0 0 24 24'
          >
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth={2}
              d='M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z'
            />
          </svg>
        </motion.div>

        <h2 className='mb-4 text-2xl font-bold text-foreground sm:text-3xl'>
          Select Your Business Profile
        </h2>
        <p className='mx-auto max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base'>
          Choose which business profile to use for your poster generation. Your
          profile's colors, fonts, and branding will be applied to the template.
        </p>
      </motion.div>

      <div className='grid gap-4 sm:gap-6'>
        {profiles.map((profile, index) => (
          <motion.div
            key={profile.id}
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              delay: index * 0.1,
              type: 'spring',
              stiffness: 300,
              damping: 30,
            }}
            whileHover={{ y: -5 }}
          >
            <Card
              className={`group relative cursor-pointer overflow-hidden transition-all duration-500 hover:shadow-2xl ${
                selectedProfileId === profile.id
                  ? 'ring-accent-medium border-accent-medium from-accent-light/5 to-accent-medium/5 bg-gradient-to-br shadow-2xl ring-2'
                  : 'hover:border-accent-light hover:shadow-xl'
              }`}
              onClick={() => onSelect(profile.id)}
              style={{
                boxShadow:
                  selectedProfileId === profile.id
                    ? '0 0 40px rgba(59, 130, 246, 0.2)'
                    : undefined,
              }}
            >
              {/* Animated Background Gradient */}
              <div className='via-accent-light/5 to-accent-medium/10 absolute inset-0 bg-gradient-to-br from-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100' />

              <div className='relative p-4 sm:p-6'>
                <div className='flex flex-col items-start space-y-4 sm:flex-row sm:space-x-6 sm:space-y-0'>
                  {/* Logo */}
                  <div className='mx-auto flex-shrink-0 sm:mx-0'>
                    {profile.logo ? (
                      <motion.img
                        src={profile.logo}
                        alt={`${profile.name} logo`}
                        className='h-20 w-20 rounded-xl object-cover shadow-lg sm:h-16 sm:w-16'
                        whileHover={{ scale: 1.05, rotate: 2 }}
                        transition={{
                          type: 'spring',
                          stiffness: 300,
                          damping: 30,
                        }}
                      />
                    ) : (
                      <motion.div
                        className='flex h-20 w-20 items-center justify-center rounded-xl text-2xl font-bold text-white shadow-lg sm:h-16 sm:w-16 sm:text-xl'
                        style={{
                          backgroundColor: profile.colorPalette.primary,
                          boxShadow: `0 0 20px ${profile.colorPalette.primary}40`,
                        }}
                        whileHover={{ scale: 1.05, rotate: 2 }}
                        transition={{
                          type: 'spring',
                          stiffness: 300,
                          damping: 30,
                        }}
                      >
                        {profile.name.charAt(0).toUpperCase()}
                      </motion.div>
                    )}
                  </div>

                  {/* Profile Info */}
                  <div className='min-w-0 flex-1 text-center sm:text-left'>
                    <div className='flex flex-col items-center justify-between sm:flex-row sm:items-start'>
                      <div className='flex-1'>
                        <h3 className='mb-2 text-xl font-bold text-foreground sm:text-lg'>
                          {profile.name}
                        </h3>
                        <p className='mb-4 text-sm leading-relaxed text-muted-foreground sm:text-base'>
                          {profile.tagline}
                        </p>
                      </div>

                      {selectedProfileId === profile.id && (
                        <motion.div
                          className='mb-4 flex-shrink-0 sm:mb-0 sm:ml-4'
                          initial={{ scale: 0, rotate: -180 }}
                          animate={{ scale: 1, rotate: 0 }}
                          transition={{
                            type: 'spring',
                            stiffness: 500,
                            damping: 30,
                          }}
                        >
                          <div
                            className='flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-green-400 to-green-600 shadow-lg'
                            style={{
                              boxShadow: '0 0 20px rgba(34, 197, 94, 0.4)',
                            }}
                          >
                            <motion.svg
                              className='h-6 w-6 text-white'
                              fill='currentColor'
                              viewBox='0 0 20 20'
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              transition={{
                                delay: 0.2,
                                type: 'spring',
                                stiffness: 500,
                                damping: 30,
                              }}
                            >
                              <path
                                fillRule='evenodd'
                                d='M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z'
                                clipRule='evenodd'
                              />
                            </motion.svg>
                          </div>
                        </motion.div>
                      )}
                    </div>

                    {/* Color Palette */}
                    <div className='mb-4 flex flex-col items-center space-y-2 sm:flex-row sm:items-start sm:space-x-4 sm:space-y-0'>
                      <span className='text-sm font-medium text-muted-foreground'>
                        Brand Colors:
                      </span>
                      <div className='flex space-x-3'>
                        {[
                          profile.colorPalette.primary,
                          profile.colorPalette.secondary,
                          profile.colorPalette.accent,
                        ].map((color, colorIndex) => (
                          <motion.div
                            key={colorIndex}
                            className='relative h-8 w-8 rounded-full border-2 border-white shadow-lg'
                            style={{
                              backgroundColor: color,
                              boxShadow: `0 0 15px ${color}40`,
                            }}
                            whileHover={{ scale: 1.3, y: -2 }}
                            transition={{
                              type: 'spring',
                              stiffness: 400,
                              damping: 30,
                            }}
                            title={`${colorIndex === 0 ? 'Primary' : colorIndex === 1 ? 'Secondary' : 'Accent'}: ${color}`}
                          >
                            <motion.div
                              className='absolute inset-0 rounded-full'
                              style={{ backgroundColor: color }}
                              whileHover={{
                                boxShadow: `0 0 25px ${color}60, 0 0 40px ${color}30`,
                              }}
                            />
                          </motion.div>
                        ))}
                      </div>
                    </div>

                    {/* Typography */}
                    <div className='mb-4 flex flex-col items-center space-y-2 sm:flex-row sm:items-start sm:space-x-4 sm:space-y-0'>
                      <span className='text-sm font-medium text-muted-foreground'>
                        Fonts:
                      </span>
                      <div className='flex flex-wrap justify-center gap-2 sm:justify-start'>
                        <motion.span
                          className='rounded-lg bg-gradient-to-r from-muted to-muted/80 px-3 py-1.5 text-xs shadow-sm'
                          style={{ fontFamily: profile.typography.primary }}
                          whileHover={{ scale: 1.05 }}
                        >
                          {profile.typography.primary}
                        </motion.span>
                        <motion.span
                          className='rounded-lg bg-gradient-to-r from-muted to-muted/80 px-3 py-1.5 text-xs shadow-sm'
                          style={{ fontFamily: profile.typography.secondary }}
                          whileHover={{ scale: 1.05 }}
                        >
                          {profile.typography.secondary}
                        </motion.span>
                      </div>
                    </div>

                    {/* Products/Services */}
                    {profile.products.length > 0 && (
                      <div className='flex flex-col items-center space-y-2 sm:flex-row sm:items-start sm:space-x-4 sm:space-y-0'>
                        <span className='text-sm font-medium text-muted-foreground'>
                          Services:
                        </span>
                        <div className='flex flex-wrap justify-center gap-2 sm:justify-start'>
                          {profile.products
                            .slice(0, 3)
                            .map((product, productIndex) => (
                              <motion.span
                                key={productIndex}
                                className='from-accent-light to-accent-light/80 text-accent-dark inline-flex items-center rounded-full bg-gradient-to-r px-3 py-1.5 text-xs font-medium shadow-sm'
                                initial={{ opacity: 0, scale: 0.8, y: 10 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                transition={{
                                  delay: index * 0.1 + productIndex * 0.05,
                                  type: 'spring',
                                  stiffness: 400,
                                  damping: 30,
                                }}
                                whileHover={{ scale: 1.05, y: -2 }}
                              >
                                {product}
                              </motion.span>
                            ))}
                          {profile.products.length > 3 && (
                            <motion.span
                              className='inline-flex items-center rounded-full bg-muted px-3 py-1.5 text-xs font-medium text-muted-foreground'
                              whileHover={{ scale: 1.05 }}
                            >
                              +{profile.products.length - 3} more
                            </motion.span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Hover Effect */}
                <motion.div
                  className='from-accent-medium/5 to-accent-dark/5 pointer-events-none absolute inset-0 rounded-lg bg-gradient-to-r opacity-0'
                  whileHover={{ opacity: 1 }}
                  transition={{ duration: 0.2 }}
                />
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {profiles.length > 0 && (
        <motion.div
          className='pt-6 text-center'
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <p className='text-sm text-muted-foreground'>
            Need a different profile?{' '}
            <a
              href='/profiles'
              className='text-accent-medium font-medium hover:underline'
            >
              Create a new one
            </a>
          </p>
        </motion.div>
      )}
    </div>
  );
};
