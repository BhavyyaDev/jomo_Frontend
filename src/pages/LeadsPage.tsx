/**
 * LeadsPage - Premium Lead Capture Landing Page
 * Animated masonry background with alternating scroll directions
 * Fully responsive design for mobile devices
 */

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Star,
  Loader2,
  CheckCircle2,
  X,
  Gift,
  Zap,
  ChevronDown,
  Palette,
  LayoutGrid,
  Send,
  Globe,
  Smartphone,
  FileImage,
} from 'lucide-react';
import { Clock } from 'lucide-react';
import { saveLead } from '../lib/supabase';
import { Logo } from '../components/ui/Logo';

const showcaseImages = [
  'https://dalovinium-templates-bucket.s3.amazonaws.com/fa5da639-8185-5005-bd95-7fd272c70ca4.png',
  'https://dalovinium-templates-bucket.s3.amazonaws.com/694071dd-2798-5a26-9bd8-4089afb1a657.png',
  'https://dalovinium-templates-bucket.s3.amazonaws.com/8a67845f-b6d6-507d-8f36-2942a4bfdfda.png',
  'https://dalovinium-templates-bucket.s3.amazonaws.com/33137ff8-8f01-5c0a-b9b5-77e3c2cd39c9.png',
  'https://dalovinium-templates-bucket.s3.amazonaws.com/3ec28979-1478-5653-83c7-dd56803f8254.png',
  'https://dalovinium-templates-bucket.s3.amazonaws.com/a1adfb33-cd30-56b6-9699-05b7151b86c1.png',
  'https://dalovinium-templates-bucket.s3.amazonaws.com/83eb9560-74ef-5be3-b913-3da30b19088d.png',
  'https://dalovinium-templates-bucket.s3.amazonaws.com/5982010c-5ca4-5223-b79a-d12a949e4276.png',
];

const countryCodes = [
  { code: '+91', country: 'IN', name: 'India' },
  { code: '+1', country: 'US', name: 'USA' },
  { code: '+44', country: 'GB', name: 'UK' },
  { code: '+971', country: 'AE', name: 'UAE' },
  { code: '+65', country: 'SG', name: 'Singapore' },
  { code: '+61', country: 'AU', name: 'Australia' },
  { code: '+49', country: 'DE', name: 'Germany' },
  { code: '+33', country: 'FR', name: 'France' },
  { code: '+81', country: 'JP', name: 'Japan' },
  { code: '+86', country: 'CN', name: 'China' },
  { code: '+55', country: 'BR', name: 'Brazil' },
  { code: '+60', country: 'MY', name: 'Malaysia' },
];

interface FormData {
  email: string;
  countryCode: string;
  phone: string;
}

// Masonry Column Component with animation direction
const MasonryColumn = ({
  images,
  direction,
}: {
  images: string[];
  direction: 'up' | 'down';
}) => (
  <div
    className={`flex flex-col gap-3 sm:gap-4 ${direction === 'up' ? 'animate-scroll-up' : 'animate-scroll-down'}`}
  >
    {[...images, ...images].map((src, i) => (
      <div
        key={i}
        className='aspect-[3/4] w-full overflow-hidden rounded-xl border border-white/20 shadow-lg sm:rounded-2xl'
      >
        <img
          src={src}
          alt='Template'
          className='h-full w-full object-cover'
          loading='lazy'
        />
      </div>
    ))}
  </div>
);

export const LeadsPage: React.FC = () => {
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    email: '',
    countryCode: '+91',
    phone: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  // Countdown timer - ends Dec 25, 2025
  useEffect(() => {
    const targetDate = new Date('2026-01-01T00:00:00').getTime();

    const updateTimer = () => {
      const now = new Date().getTime();
      const difference = targetDate - now;

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor(
            (difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
          ),
          minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((difference % (1000 * 60)) / 1000),
        });
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    document.body.style.overflow = showModal ? 'hidden' : 'unset';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [showModal]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest('.country-dropdown'))
        setIsDropdownOpen(false);
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'phone' ? value.replace(/\D/g, '').slice(0, 12) : value,
    }));
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError('Please enter a valid email address');
      return;
    }
    if (formData.phone.length < 8) {
      setError('Please enter a valid phone number');
      return;
    }
    setIsSubmitting(true);
    const result = await saveLead({
      email: formData.email,
      phone: `${formData.countryCode}${formData.phone}`,
      source: 'leads_page_v3',
    });
    if (result.success) {
      // Show loading state for 3 seconds then redirect
      await new Promise(resolve => setTimeout(resolve, 3000));
      setIsSubmitting(false);
      closeModal();
      navigate('/login');
    } else {
      setIsSubmitting(false);
      setError('Something went wrong. Please try again.');
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setError(null);
    setFormData({ email: '', countryCode: '+91', phone: '' });
  };

  const selectedCountry = countryCodes.find(
    c => c.code === formData.countryCode
  );

  return (
    <>
      <Helmet>
        <title>
          Jomobit - Beyond Beautiful | AI-Powered Festival Excellence
        </title>
        <meta
          name='description'
          content='Create stunning festival posters with AI.'
        />
      </Helmet>

      <div className='relative min-h-screen overflow-hidden bg-[#080808]'>
        {/* Animated Masonry Background */}
        <div className='absolute inset-0 z-0 flex gap-2 px-2 sm:gap-3 sm:px-3 lg:gap-4 lg:px-4'>
          {/* Column 1 - Scrolls Down */}
          <div className='flex-1'>
            <MasonryColumn
              images={showcaseImages.slice(0, 4)}
              direction='down'
            />
          </div>
          {/* Column 2 - Scrolls Up */}
          <div className='flex-1'>
            <MasonryColumn images={showcaseImages.slice(2, 6)} direction='up' />
          </div>
          {/* Column 3 - Scrolls Down (hidden on small mobile) */}
          <div className='hidden flex-1 xs:block sm:block'>
            <MasonryColumn
              images={showcaseImages.slice(4, 8)}
              direction='down'
            />
          </div>
          {/* Column 4 - Scrolls Up (tablet+) */}
          <div className='hidden flex-1 md:block'>
            <MasonryColumn images={showcaseImages.slice(1, 5)} direction='up' />
          </div>
          {/* Column 5 - Scrolls Down (desktop) */}
          <div className='hidden flex-1 lg:block'>
            <MasonryColumn
              images={showcaseImages.slice(3, 7)}
              direction='down'
            />
          </div>
        </div>

        {/* Gradient Overlays - Less dark for visibility */}
        <div className='absolute inset-0 z-[1] bg-gradient-to-b from-black/70 via-black/40 to-black/70' />
        <div className='absolute inset-0 z-[1] bg-black/30' />

        {/* Announcement Bar */}
        <div className='relative z-20 w-full bg-gradient-to-r from-red-600 via-red-500 to-amber-500 px-3 py-2 sm:px-4 sm:py-2.5 lg:py-3'>
          <div className='mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 sm:flex-row sm:gap-4'>
            <div className='flex items-center gap-1.5 sm:gap-2'>
              <Star className='h-3 w-3 fill-yellow-300 text-yellow-300 sm:h-3.5 sm:w-3.5 lg:h-4 lg:w-4' />
              <span className='text-[9px] font-black uppercase tracking-wider text-white sm:text-[10px] lg:text-xs'>
                Trusted by 10,000+ Businesses Worldwide
              </span>
            </div>
            <button
              onClick={() => setShowModal(true)}
              className='rounded-full bg-white px-3 py-1 text-[8px] font-black uppercase tracking-wider text-red-600 shadow-lg transition-all hover:scale-105 active:scale-95 sm:px-4 sm:py-1.5 sm:text-[9px] lg:px-5 lg:text-[10px]'
            >
              Claim Free Credits Now
            </button>
          </div>
        </div>

        {/* Hero Content */}
        <div className='relative z-10 flex min-h-[calc(100vh-44px)] flex-col items-center justify-center px-4 py-8 text-center sm:min-h-[calc(100vh-48px)] sm:py-12'>
          {/* Glassmorphism backdrop for text readability */}
          <div className='rounded-3xl bg-black/30 px-6 py-8 backdrop-blur-md sm:px-10 sm:py-12 lg:px-16 lg:py-16'>
            {/* Badge */}
            <div className='mb-4 inline-flex flex-wrap items-center justify-center gap-1 rounded-lg border border-yellow-500/50 bg-yellow-500/20 px-3 py-1.5 backdrop-blur-sm sm:mb-6 sm:gap-2 sm:px-5 sm:py-2 lg:mb-8 lg:px-6'>
              <span className='text-[9px] font-black uppercase tracking-wider text-yellow-400 sm:text-[10px] lg:text-xs'>
                #1 AI Engine for Content Creation
              </span>
              <span className='rounded bg-white px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider text-black sm:text-[10px] lg:text-xs'>
                Built for SMEs
              </span>
            </div>

            {/* Main Headline - Big and Bold */}
            <h1 className='mb-1 text-4xl font-black uppercase leading-[0.85] tracking-tighter text-white drop-shadow-2xl sm:mb-2 sm:text-6xl md:text-7xl lg:text-[100px] xl:text-[120px]'>
              World-Class
            </h1>
            <h1 className='mb-1 text-4xl font-black uppercase leading-[0.85] tracking-tighter text-white drop-shadow-2xl sm:mb-2 sm:text-6xl md:text-7xl lg:text-[100px] xl:text-[120px]'>
              Festive Posts
            </h1>
            <h1 className='mb-6 text-4xl font-black uppercase italic leading-[0.85] tracking-tighter text-[#00E5BC] drop-shadow-[0_0_60px_rgba(0,229,188,0.6)] sm:mb-8 sm:text-6xl md:text-7xl lg:mb-10 lg:text-[100px] xl:text-[120px]'>
              Your Brand
            </h1>

            {/* Subheadline - Centered */}
            <p className='mx-auto mb-8 max-w-xs text-center text-sm font-extrabold uppercase leading-relaxed tracking-wide text-white sm:mb-10 sm:max-w-lg sm:text-base md:max-w-xl md:text-lg lg:mb-12 lg:max-w-2xl lg:text-xl xl:text-2xl'>
              Stunning, Ready-to-Post Creatives in{' '}
              <span className='text-[#00E5BC]'>Seconds.</span>
              <br />
              <span className='text-red-500 underline decoration-red-500 decoration-2 underline-offset-2 sm:underline-offset-4'>
                No Prompts Needed.
              </span>
            </p>

            {/* CTA Button - RED - Centered */}
            <div className='flex justify-center'>
              <button
                onClick={() => setShowModal(true)}
                className='group flex h-12 items-center gap-2 rounded-xl bg-red-600 px-5 text-xs font-black uppercase tracking-wider text-white shadow-[0_0_30px_rgba(239,68,68,0.4)] transition-all hover:-translate-y-1 hover:bg-red-500 hover:shadow-[0_0_50px_rgba(239,68,68,0.5)] active:scale-[0.98] sm:h-14 sm:gap-3 sm:rounded-2xl sm:px-8 sm:text-sm lg:h-16 lg:px-10 lg:text-base'
              >
                Get Started Free
                <ArrowRight className='h-4 w-4 transition-transform group-hover:translate-x-1 sm:h-5 sm:w-5' />
              </button>
            </div>
          </div>
        </div>

        {/* Section 2: One Engine. Infinite Content. */}
        <section className='relative z-10 bg-black px-4 py-20 sm:px-6 sm:py-28 lg:py-36'>
          <div className='mx-auto max-w-7xl'>
            <div className='grid items-center gap-12 lg:grid-cols-2 lg:gap-20'>
              {/* Left Content */}
              <div>
                {/* Logo */}
                <div className='mb-8'>
                  <Logo
                    variant='full'
                    className='h-16 w-auto sm:h-20 lg:h-24 xl:h-28'
                  />
                </div>

                <h2 className='mb-8 text-4xl font-black uppercase leading-[0.9] tracking-tight text-white sm:text-6xl lg:text-7xl xl:text-8xl'>
                  One Engine.
                  <br />
                  <span className='text-[#00E5BC]'>Infinite</span>
                  <br />
                  <span className='text-white'>Content.</span>
                </h2>
                <p className='mb-10 text-base font-extrabold uppercase tracking-wider text-white/60 sm:text-lg lg:text-xl'>
                  Everything you need to scale your holiday presence to 10M+
                  impressions.
                </p>

                {/* Features Grid - Now includes value points */}
                <div className='mb-10 grid grid-cols-2 gap-5 sm:gap-8 lg:gap-10'>
                  {[
                    {
                      Icon: Palette,
                      title: 'Premium Designs',
                      subtitle: 'No designers needed',
                    },
                    {
                      Icon: Zap,
                      title: 'Instant Content',
                      subtitle: 'Brand-aligned',
                    },
                    {
                      Icon: Smartphone,
                      title: 'Multi-Platform',
                      subtitle: 'Social, email & web',
                    },
                    {
                      Icon: Globe,
                      title: 'Multi-Language',
                      subtitle: 'Support',
                    },
                    {
                      Icon: FileImage,
                      title: 'Print-Ready 4K',
                      subtitle: 'PDF/PNG',
                    },
                    {
                      Icon: Star,
                      title: 'Boost Engagement',
                      subtitle: 'This festive season',
                    },
                  ].map((feature, i) => (
                    <div key={i} className='flex items-start gap-3 sm:gap-4'>
                      <div className='flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-[#00E5BC]/20 sm:h-14 sm:w-14 lg:h-16 lg:w-16'>
                        <feature.Icon className='h-5 w-5 text-[#00E5BC] sm:h-6 sm:w-6 lg:h-7 lg:w-7' />
                      </div>
                      <div>
                        <p className='text-sm font-black uppercase tracking-wider text-white sm:text-base lg:text-lg'>
                          {feature.title}
                        </p>
                        <p className='text-sm font-bold uppercase tracking-wider text-white/50 sm:text-base'>
                          {feature.subtitle}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Countdown Timer - New Year */}
                <div className='mb-10'>
                  <div className='mb-4 flex items-center gap-2'>
                    <Clock className='h-4 w-4 text-yellow-400 sm:h-5 sm:w-5' />
                    <span className='text-xs font-black uppercase tracking-wider text-yellow-400 sm:text-sm'>
                      New Year Offer Ends In
                    </span>
                  </div>
                  <div className='flex gap-2 sm:gap-3'>
                    {[
                      { value: timeLeft.days, label: 'Days' },
                      { value: timeLeft.hours, label: 'Hrs' },
                      { value: timeLeft.minutes, label: 'Min' },
                      { value: timeLeft.seconds, label: 'Sec' },
                    ].map((item, i) => (
                      <div key={i} className='flex flex-col items-center'>
                        <div className='flex h-12 w-12 items-center justify-center rounded-xl border border-yellow-500/30 bg-black/50 sm:h-14 sm:w-14'>
                          <span className='text-xl font-black text-white sm:text-2xl'>
                            {String(item.value).padStart(2, '0')}
                          </span>
                        </div>
                        <span className='mt-1.5 text-[9px] font-bold uppercase tracking-wider text-white/50 sm:text-[10px]'>
                          {item.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => setShowModal(true)}
                  className='rounded-full bg-red-600 px-10 py-4 text-base font-black uppercase tracking-wider text-white shadow-[0_0_30px_rgba(239,68,68,0.4)] transition-all hover:scale-105 hover:bg-red-500 hover:shadow-[0_0_50px_rgba(239,68,68,0.5)] active:scale-[0.98] sm:px-12 sm:py-5 sm:text-lg lg:text-xl'
                >
                  Start Free Trial
                </button>
              </div>

              {/* Right Content - Animated Masonry Grid */}
              <div className='relative'>
                <div className='overflow-hidden rounded-3xl border-2 border-[#00E5BC]/20 bg-gradient-to-br from-gray-900 to-black p-3 shadow-[0_0_60px_rgba(0,229,188,0.15)] sm:rounded-[2.5rem] sm:p-4 lg:p-5'>
                  {/* Animated Masonry Grid */}
                  <div className='relative h-[320px] overflow-hidden sm:h-[400px] lg:h-[480px]'>
                    <div className='grid h-full grid-cols-2 gap-2 sm:gap-3'>
                      {/* Column 1 - Scrolls Up */}
                      <div className='animate-section-scroll-up flex flex-col gap-2 sm:gap-3'>
                        {[
                          ...showcaseImages.slice(0, 4),
                          ...showcaseImages.slice(0, 4),
                        ].map((src, i) => (
                          <div
                            key={i}
                            className='aspect-[3/4] w-full flex-shrink-0 overflow-hidden rounded-xl sm:rounded-2xl'
                          >
                            <img
                              src={src}
                              alt='AI Generated'
                              className='h-full w-full object-cover'
                            />
                          </div>
                        ))}
                      </div>
                      {/* Column 2 - Scrolls Down */}
                      <div className='animate-section-scroll-down flex flex-col gap-2 sm:gap-3'>
                        {[
                          ...showcaseImages.slice(4, 8),
                          ...showcaseImages.slice(4, 8),
                        ].map((src, i) => (
                          <div
                            key={i}
                            className='aspect-[3/4] w-full flex-shrink-0 overflow-hidden rounded-xl sm:rounded-2xl'
                          >
                            <img
                              src={src}
                              alt='AI Generated'
                              className='h-full w-full object-cover'
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className='mt-4 flex items-center justify-center gap-3 rounded-2xl bg-[#00E5BC]/10 py-4'>
                    <CheckCircle2 className='h-5 w-5 text-[#00E5BC] sm:h-6 sm:w-6' />
                    <span className='text-sm font-black uppercase tracking-wider text-white sm:text-base'>
                      AI Processing Complete
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: The 3-Step Protocol */}
        <section id='how-it-works' className='relative z-10 bg-[#050505] px-4 py-20 sm:px-6 sm:py-28 lg:py-36'>
          <div className='mx-auto max-w-6xl text-center'>
            <p className='mb-4 text-xs font-black uppercase tracking-[0.3em] text-[#00E5BC] sm:mb-6 sm:text-sm lg:text-base'>
              Universal Success Formula
            </p>
            <h2 className='mb-14 text-4xl font-black uppercase tracking-tight text-white sm:mb-20 sm:text-5xl lg:text-6xl xl:text-7xl'>
              The 3-Step Protocol
            </h2>

            <div className='grid gap-6 sm:grid-cols-3 sm:gap-8 lg:gap-10'>
              {[
                {
                  Icon: Palette,
                  num: '1',
                  title: 'Brand Sync',
                  desc: 'Our AI extracts your hex codes and logo instantly.',
                },
                {
                  Icon: LayoutGrid,
                  num: '2',
                  title: 'Generate',
                  desc: 'Select from 100k+ high-performance templates.',
                },
                {
                  Icon: Send,
                  num: '3',
                  title: 'Dominate',
                  desc: 'Launch pixel-perfect 4K designs to every platform.',
                },
              ].map((step, i) => (
                <div
                  key={i}
                  className='group rounded-2xl border border-white/10 bg-white/[0.02] p-8 transition-all duration-300 hover:border-[#00E5BC]/40 hover:bg-[#00E5BC]/5 sm:rounded-3xl sm:p-10 lg:p-12'
                >
                  <div className='mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#111] shadow-lg transition-all duration-300 group-hover:bg-[#00E5BC]/20 sm:mb-8 sm:h-20 sm:w-20 lg:h-24 lg:w-24'>
                    <step.Icon className='h-7 w-7 text-[#00E5BC] sm:h-8 sm:w-8 lg:h-10 lg:w-10' />
                  </div>
                  <h3 className='mb-3 text-lg font-black uppercase text-white sm:mb-4 sm:text-xl lg:text-2xl'>
                    {step.num}. {step.title}
                  </h3>
                  <p className='text-sm font-medium text-white/50 sm:text-base lg:text-lg'>
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 4: Ready to Win CTA */}
        <section className='relative z-10 bg-black px-4 py-24 text-center sm:px-6 sm:py-32 lg:py-40'>
          <div className='mx-auto max-w-5xl'>
            {/* Logo */}
            <div className='mb-10 flex justify-center sm:mb-12'>
              <Logo
                variant='icon'
                className='h-14 w-14 sm:h-16 sm:w-16 lg:h-20 lg:w-20'
              />
            </div>

            <h2 className='mb-3 text-5xl font-black uppercase leading-[0.85] tracking-tight text-white sm:mb-4 sm:text-7xl lg:text-8xl xl:text-9xl'>
              Ready to
            </h2>
            <h2 className='mb-10 text-5xl font-black uppercase italic leading-[0.85] tracking-tight text-[#00E5BC] drop-shadow-[0_0_40px_rgba(0,229,188,0.5)] sm:mb-14 sm:text-7xl lg:text-8xl xl:text-9xl'>
              Win?
            </h2>
            <p className='mb-8 text-base font-extrabold uppercase italic tracking-wider text-white/50 sm:mb-10 sm:text-lg lg:text-xl'>
              Limited spots available for the 2025 beta launch.
              <br />
              Join 12,000+ winners today.
            </p>

            {/* Countdown Timer */}
            <div className='mb-10 sm:mb-14'>
              <div className='mb-4 flex items-center justify-center gap-2'>
                <Clock className='h-4 w-4 text-red-500 sm:h-5 sm:w-5' />
                <span className='text-xs font-black uppercase tracking-wider text-red-500 sm:text-sm'>
                  New Year Offer Ends In
                </span>
              </div>
              <div className='flex justify-center gap-2 sm:gap-4'>
                {[
                  { value: timeLeft.days, label: 'Days' },
                  { value: timeLeft.hours, label: 'Hours' },
                  { value: timeLeft.minutes, label: 'Mins' },
                  { value: timeLeft.seconds, label: 'Secs' },
                ].map((item, i) => (
                  <div key={i} className='flex flex-col items-center'>
                    <div className='flex h-14 w-14 items-center justify-center rounded-xl border border-white/10 bg-white/5 sm:h-20 sm:w-20 sm:rounded-2xl lg:h-24 lg:w-24'>
                      <span className='text-2xl font-black text-white sm:text-4xl lg:text-5xl'>
                        {String(item.value).padStart(2, '0')}
                      </span>
                    </div>
                    <span className='mt-1.5 text-[9px] font-bold uppercase tracking-wider text-white/40 sm:mt-2 sm:text-xs'>
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={() => setShowModal(true)}
              className='w-full max-w-lg rounded-full bg-red-600 px-12 py-6 text-xl font-black uppercase tracking-wider text-white shadow-[0_0_50px_rgba(239,68,68,0.4)] transition-all hover:scale-105 hover:bg-red-500 hover:shadow-[0_0_80px_rgba(239,68,68,0.5)] active:scale-[0.98] sm:py-7 sm:text-2xl lg:max-w-xl lg:py-8 lg:text-3xl'
            >
              Activate Free
              <br />
              Credits
            </button>
          </div>
        </section>

        {/* Modal */}
        {showModal && (
          <div className='fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-2 sm:p-4 lg:p-6'>
            {/* Backdrop */}
            <div
              className='absolute inset-0 bg-black/85 backdrop-blur-sm'
              onClick={closeModal}
            />

            {/* Modal Container - Fixed overflow */}
            <div className='animate-modal-in relative my-auto w-full max-w-[96%] sm:max-w-[480px] lg:max-w-[820px]'>
              <div className='max-h-[92vh] overflow-y-auto rounded-2xl border border-white/10 shadow-2xl sm:max-h-[90vh] sm:rounded-3xl lg:flex lg:max-h-none lg:overflow-visible lg:rounded-[2rem]'>
                {/* Left Panel - Orange/Red Gradient - Compact on mobile */}
                <div className='relative overflow-hidden rounded-t-2xl bg-gradient-to-br from-orange-500 via-red-500 to-red-600 p-4 sm:rounded-t-3xl sm:p-6 lg:w-[42%] lg:rounded-l-[2rem] lg:rounded-tr-none lg:p-8'>
                  {/* Decorative glows */}
                  <div className='absolute -right-16 -top-16 h-32 w-32 rounded-full bg-yellow-400/30 blur-3xl sm:h-40 sm:w-40' />
                  <div className='absolute -bottom-8 -left-8 h-24 w-24 rounded-full bg-red-600/50 blur-2xl sm:h-32 sm:w-32' />

                  <div className='relative z-10'>
                    {/* Gift Icon + Headline Row on Mobile */}
                    <div className='mb-2 flex items-center gap-3 sm:mb-0 sm:block'>
                      <div className='flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-white/20 backdrop-blur-sm sm:mb-5 sm:h-14 sm:w-14 sm:rounded-2xl lg:mb-6'>
                        <Gift className='h-5 w-5 text-white sm:h-7 sm:w-7' />
                      </div>
                      {/* Headline - Inline on mobile */}
                      <h2 className='text-lg font-black uppercase italic leading-[0.95] tracking-tight text-white sm:mb-4 sm:text-2xl lg:text-3xl'>
                        <span className='sm:hidden'>Your Gift is Ready</span>
                        <span className='hidden sm:inline'>
                          Your Christmas
                          <br />
                          Gift is Ready.
                        </span>
                      </h2>
                    </div>

                    {/* Description - Hidden on mobile */}
                    <p className='mb-3 hidden text-xs font-medium leading-relaxed text-white/90 sm:mb-5 sm:block sm:text-sm lg:mb-6'>
                      Claim your 25 free credits and transform your holiday
                      marketing in seconds.
                    </p>

                    {/* Features - Single row on mobile */}
                    <div className='flex flex-wrap gap-x-3 gap-y-1 sm:mb-5 sm:flex-col sm:gap-2.5 lg:mb-6'>
                      {['100K+ Templates', 'Auto-Brand', '4K Downloads'].map(
                        (feature, i) => (
                          <div
                            key={i}
                            className='flex items-center gap-1 sm:gap-2'
                          >
                            <CheckCircle2 className='h-2.5 w-2.5 text-white sm:h-4 sm:w-4' />
                            <span className='text-[9px] font-bold uppercase tracking-wider text-white sm:text-xs'>
                              {feature}
                            </span>
                          </div>
                        )
                      )}
                    </div>

                    {/* Testimonial - Hidden on mobile */}
                    <div className='hidden rounded-xl bg-black/20 p-3 backdrop-blur-sm sm:block sm:rounded-2xl sm:p-4'>
                      <div className='mb-1.5 flex gap-0.5 sm:mb-2'>
                        {[1, 2, 3, 4, 5].map(i => (
                          <Star
                            key={i}
                            className='h-2.5 w-2.5 fill-yellow-400 text-yellow-400 sm:h-3 sm:w-3'
                          />
                        ))}
                      </div>
                      <p className='mb-1.5 text-[10px] italic text-white/90 sm:mb-2 sm:text-xs'>
                        "Jomobit saved us over $2000 in design fees this month
                        alone."
                      </p>
                      <p className='text-[9px] font-bold uppercase tracking-wider text-white/70 sm:text-[10px]'>
                        — Sarah K., CEO
                      </p>
                    </div>
                  </div>
                </div>

                {/* Right Panel - Dark Form */}
                <div className='relative rounded-b-2xl bg-[#111] p-4 sm:rounded-b-3xl sm:p-6 lg:flex-1 lg:rounded-r-[2rem] lg:rounded-bl-none lg:p-8'>
                  {/* Close Button */}
                  <button
                    onClick={closeModal}
                    className='absolute right-2 top-2 rounded-full p-1.5 text-white/30 transition-colors hover:bg-white/5 hover:text-white sm:right-4 sm:top-4 sm:p-2'
                  >
                    <X className='h-4 w-4 sm:h-5 sm:w-5' />
                  </button>

                  {/* Badge */}
                  <div className='mb-2 inline-flex items-center gap-1.5 rounded-full bg-[#00E5BC]/10 px-2 py-0.5 sm:mb-4 sm:gap-2 sm:px-3 sm:py-1.5'>
                    <Zap className='h-2.5 w-2.5 fill-[#00E5BC] text-[#00E5BC] sm:h-3.5 sm:w-3.5' />
                    <span className='text-[8px] font-bold uppercase tracking-wider text-[#00E5BC] sm:text-[10px]'>
                      25 Bonus Credits Reserved
                    </span>
                  </div>

                  {/* Headline */}
                  <h3 className='mb-1 text-lg font-black uppercase leading-tight tracking-tight text-white sm:mb-2 sm:text-2xl lg:text-3xl'>
                    Claim Your Free Access
                  </h3>
                  <p className='mb-3 text-[9px] text-white/40 sm:mb-5 sm:text-xs lg:mb-6'>
                    Join 10,000+ businesses automating their marketing with AI.
                  </p>

                  {/* Form - Compact spacing on mobile */}
                  <form
                    onSubmit={handleSubmit}
                    className='space-y-2.5 sm:space-y-4'
                  >
                    {/* Email */}
                    <div>
                      <label className='mb-1 block text-[8px] font-bold uppercase tracking-wider text-white/40 sm:mb-2 sm:text-[10px]'>
                        Corporate Email Address
                      </label>
                      <input
                        type='email'
                        name='email'
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder='EX: NAME@COMPANY.COM'
                        required
                        className='h-10 w-full rounded-lg border border-white/10 bg-white/5 px-3 text-xs font-medium text-white placeholder-white/20 transition-all focus:border-white/30 focus:bg-white/[0.08] focus:outline-none sm:h-12 sm:rounded-xl sm:px-4 sm:text-sm'
                      />
                    </div>

                    {/* Phone */}
                    <div>
                      <label className='mb-1 block text-[8px] font-bold uppercase tracking-wider text-white/40 sm:mb-2 sm:text-[10px]'>
                        WhatsApp Number
                      </label>
                      <div className='flex gap-1.5 sm:gap-2'>
                        {/* Country Selector */}
                        <div className='country-dropdown relative'>
                          <button
                            type='button'
                            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                            className='flex h-10 w-[68px] items-center justify-between rounded-lg border border-white/10 bg-white/5 px-2 text-[11px] font-medium text-white transition-all hover:bg-white/[0.08] focus:outline-none sm:h-12 sm:w-[85px] sm:rounded-xl sm:px-3 sm:text-sm'
                          >
                            <span className='truncate'>
                              {selectedCountry?.country} {formData.countryCode}
                            </span>
                            <ChevronDown
                              className={`h-2.5 w-2.5 flex-shrink-0 text-white/40 transition-transform sm:h-3.5 sm:w-3.5 ${isDropdownOpen ? 'rotate-180' : ''}`}
                            />
                          </button>

                          {isDropdownOpen && (
                            <div className='absolute left-0 top-full z-50 mt-1 max-h-36 w-36 overflow-y-auto rounded-lg border border-white/10 bg-[#1a1a1a] shadow-2xl sm:mt-2 sm:max-h-48 sm:w-48 sm:rounded-xl'>
                              {countryCodes.map(country => (
                                <button
                                  key={country.code}
                                  type='button'
                                  onClick={() => {
                                    setFormData(prev => ({
                                      ...prev,
                                      countryCode: country.code,
                                    }));
                                    setIsDropdownOpen(false);
                                  }}
                                  className={`flex w-full items-center gap-1 px-2.5 py-1.5 text-left text-[11px] transition-colors hover:bg-white/5 sm:gap-2 sm:px-3 sm:py-2.5 sm:text-sm ${formData.countryCode === country.code ? 'bg-white/10' : ''}`}
                                >
                                  <span className='font-medium text-white'>
                                    {country.country}
                                  </span>
                                  <span className='flex-1 truncate text-white/50'>
                                    {country.name}
                                  </span>
                                  <span className='text-white/30'>
                                    {country.code}
                                  </span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>

                        <input
                          type='tel'
                          name='phone'
                          value={formData.phone}
                          onChange={handleInputChange}
                          placeholder='98765 43210'
                          required
                          className='h-10 flex-1 rounded-lg border border-white/10 bg-white/5 px-3 text-xs font-medium text-white placeholder-white/20 transition-all focus:border-white/30 focus:bg-white/[0.08] focus:outline-none sm:h-12 sm:rounded-xl sm:px-4 sm:text-sm'
                        />
                      </div>
                    </div>

                    {/* Error */}
                    {error && (
                      <p className='text-center text-[9px] font-medium text-red-400 sm:text-xs'>
                        {error}
                      </p>
                    )}

                    {/* Submit Button */}
                    <button
                      type='submit'
                      disabled={isSubmitting}
                      className='group flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-red-600 text-[11px] font-black uppercase tracking-wider text-white shadow-lg transition-all hover:bg-red-500 active:scale-[0.98] disabled:opacity-60 sm:h-12 sm:gap-2 sm:rounded-xl sm:text-sm'
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className='h-4 w-4 animate-spin sm:h-5 sm:w-5' />
                          <span>Loading Your Credits...</span>
                        </>
                      ) : (
                        <>
                          Activate My Credits
                          <ArrowRight className='h-3 w-3 transition-transform group-hover:translate-x-1 sm:h-4 sm:w-4' />
                        </>
                      )}
                    </button>

                    {/* Terms - Hidden on very small screens */}
                    <p className='hidden text-center text-[8px] uppercase leading-relaxed tracking-wider text-white/20 sm:block sm:text-[9px]'>
                      By clicking, you agree to our terms.
                      <br />
                      Instant 4K generation unlocked after verification.
                    </p>
                  </form>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Styles */}
        <style>{`
          @keyframes scroll-up {
            0% { transform: translateY(0); }
            100% { transform: translateY(-50%); }
          }
          @keyframes scroll-down {
            0% { transform: translateY(-50%); }
            100% { transform: translateY(0); }
          }
          @keyframes section-scroll-up {
            0% { transform: translateY(0); }
            100% { transform: translateY(-50%); }
          }
          @keyframes section-scroll-down {
            0% { transform: translateY(-50%); }
            100% { transform: translateY(0); }
          }
          @keyframes modal-in {
            from { opacity: 0; transform: scale(0.95) translateY(10px); }
            to { opacity: 1; transform: scale(1) translateY(0); }
          }
          .animate-scroll-up {
            animation: scroll-up 25s linear infinite;
          }
          .animate-scroll-down {
            animation: scroll-down 25s linear infinite;
          }
          .animate-section-scroll-up {
            animation: section-scroll-up 20s linear infinite;
          }
          .animate-section-scroll-down {
            animation: section-scroll-down 20s linear infinite;
          }
          .animate-modal-in {
            animation: modal-in 0.3s ease-out;
          }
          
          /* Custom breakpoint for extra small screens */
          @media (min-width: 400px) {
            .xs\\:block { display: block; }
          }
        `}</style>
      </div>
    </>
  );
};

export default LeadsPage;
