import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Layout } from '../components/layout';
import { useRecoilValue } from 'recoil';
import { userProfileDataState } from '../state/atoms';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [whatsNewScrollPos, setWhatsNewScrollPos] = useState(0);
  const whatsNewRef = useRef<HTMLDivElement>(null);
  const userProfileData = useRecoilValue(userProfileDataState);

  // Redirect to brand creation if user has no brands
  useEffect(() => {
    if (userProfileData && userProfileData.brands.count === 0) {
      console.log('No brands found, redirecting to brand creation');
      navigate('/brands/new/0', { replace: true });
    }
  }, [userProfileData, navigate]);

  // Handle window resize for mobile detection
  React.useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Track scroll position for What's New section
  React.useEffect(() => {
    const container = whatsNewRef.current;
    if (!container) return;

    const handleScroll = () => {
      setWhatsNewScrollPos(container.scrollLeft);
    };

    container.addEventListener('scroll', handleScroll);
    return () => container.removeEventListener('scroll', handleScroll);
  }, []);

  // Recent festival templates (just images)
  const recentFestivals = [
    {
      id: 1,
      name: 'Christmas',
      image:
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/fe153a5c-af7b-5df3-af52-553e0045fda7.png',
      tag: 'christmas',
    },
    {
      id: 2,
      name: 'New Year',
      image:
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/f4a8485f-35cd-50ff-8057-98c62375a916.png',
      tag: 'new year',
    },
    {
      id: 3,
      name: 'Holi',
      image:
        'https://dalovinium-templates-bucket.s3.amazonaws.com/fa2339a5-c58f-5ff2-bf3c-d007b59de14f.png',
      tag: 'holi',
    },
    {
      id: 4,
      name: 'Diwali',
      image:
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/f4a8485f-35cd-50ff-8057-98c62375a916.png',
      tag: 'diwali',
    },
    {
      id: 5,
      name: 'Eid',
      image:
        'https://dalovinium-templates-bucket.s3.amazonaws.com/3dff79f8-d906-5fc4-8223-c0afdfb3efe9.png',
      tag: 'eid',
    },
    {
      id: 6,
      name: 'Independence Day',
      image:
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/43cdf4f6-60dd-5172-926c-fc4a1f3b4563.png',
      tag: 'independence day',
    },
    {
      id: 7,
      name: 'Raksha Bandhan',
      image:
        'https://dalovinium-templates-bucket.s3.amazonaws.com/48969fe6-f545-50be-b88c-79b8075b599e.png',
      tag: 'raksha bandhan',
    },
    {
      id: 8,
      name: 'Dussehra',
      image:
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/fa2339a5-c58f-5ff2-bf3c-d007b59de14f.png',
      tag: 'dussehra',
    },
    {
      id: 9,
      name: "Women's Day",
      image:
        'https://dalovinium-templates-bucket.s3.amazonaws.com/48969fe6-f545-50be-b88c-79b8075b599e.png',
      tag: "women's day",
    },
    {
      id: 10,
      name: 'Janmashtami',
      image:
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/43cdf4f6-60dd-5172-926c-fc4a1f3b4563.png',
      tag: 'janmashtami',
    },
  ];

  // Category cards with colors and stacked images
  const categories = [
    {
      id: 'christmas',
      name: 'Christmas',
      subtitle: 'Season of Joy',
      count: '41+',
      bgColor: 'bg-gradient-to-br from-red-500 to-green-500',
      images: [
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/fe153a5c-af7b-5df3-af52-553e0045fda7.png',
        'https://dalovinium-templates-bucket.s3.amazonaws.com/fa2339a5-c58f-5ff2-bf3c-d007b59de14f.png',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/f4a8485f-35cd-50ff-8057-98c62375a916.png',
      ],
      tag: 'christmas',
    },
    {
      id: 'new-year',
      name: 'New Year',
      subtitle: 'Fresh Beginnings',
      count: '47+',
      bgColor: 'bg-gradient-to-br from-purple-500 to-pink-500',
      images: [
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/f4a8485f-35cd-50ff-8057-98c62375a916.png',
        'https://dalovinium-templates-bucket.s3.amazonaws.com/3dff79f8-d906-5fc4-8223-c0afdfb3efe9.png',
        'https://dalovinium-templates-bucket.s3.amazonaws.com/43cdf4f6-60dd-5172-926c-fc4a1f3b4563.png',
      ],
      tag: 'new year',
    },
    {
      id: 'holi',
      name: 'Holi',
      subtitle: 'Festival of Colors',
      count: '45+',
      bgColor: 'bg-gradient-to-br from-pink-500 to-orange-400',
      images: [
        'https://dalovinium-templates-bucket.s3.amazonaws.com/fa2339a5-c58f-5ff2-bf3c-d007b59de14f.png',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/f4a8485f-35cd-50ff-8057-98c62375a916.png',
        'https://dalovinium-templates-bucket.s3.amazonaws.com/48969fe6-f545-50be-b88c-79b8075b599e.png',
      ],
      tag: 'holi',
    },
    {
      id: 'eid',
      name: 'Eid-ul-Fitr',
      subtitle: 'Festival of Joy',
      count: '38+',
      bgColor: 'bg-gradient-to-br from-emerald-500 to-teal-500',
      images: [
        'https://dalovinium-templates-bucket.s3.amazonaws.com/3dff79f8-d906-5fc4-8223-c0afdfb3efe9.png',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/43cdf4f6-60dd-5172-926c-fc4a1f3b4563.png',
        'https://dalovinium-templates-bucket.s3.amazonaws.com/48969fe6-f545-50be-b88c-79b8075b599e.png',
      ],
      tag: 'eid',
    },
    {
      id: 'independence',
      name: 'Independence Day',
      subtitle: 'Celebrate Freedom',
      count: '39+',
      bgColor: 'bg-gradient-to-br from-orange-500 to-green-500',
      images: [
        'https://dalovinium-templates-bucket.s3.amazonaws.com/43cdf4f6-60dd-5172-926c-fc4a1f3b4563.png',
        'https://dalovinium-templates-bucket.s3.amazonaws.com/fa2339a5-c58f-5ff2-bf3c-d007b59de14f.png',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/fe153a5c-af7b-5df3-af52-553e0045fda7.png',
      ],
      tag: 'independence day',
    },
    {
      id: 'raksha-bandhan',
      name: 'Raksha Bandhan',
      subtitle: 'Bond of Protection',
      count: '31+',
      bgColor: 'bg-gradient-to-br from-rose-500 to-pink-500',
      images: [
        'https://dalovinium-templates-bucket.s3.amazonaws.com/48969fe6-f545-50be-b88c-79b8075b599e.png',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/f4a8485f-35cd-50ff-8057-98c62375a916.png',
        'https://dalovinium-templates-bucket.s3.amazonaws.com/3dff79f8-d906-5fc4-8223-c0afdfb3efe9.png',
      ],
      tag: 'raksha bandhan',
    },
    {
      id: 'dussehra',
      name: 'Dussehra',
      subtitle: 'Victory of Good',
      count: '33+',
      bgColor: 'bg-gradient-to-br from-yellow-500 to-red-500',
      images: [
        'https://dalovinium-templates-bucket.s3.amazonaws.com/fa2339a5-c58f-5ff2-bf3c-d007b59de14f.png',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/43cdf4f6-60dd-5172-926c-fc4a1f3b4563.png',
        'https://dalovinium-templates-bucket.s3.amazonaws.com/48969fe6-f545-50be-b88c-79b8075b599e.png',
      ],
      tag: 'dussehra',
    },
    {
      id: 'diwali',
      name: 'Diwali',
      subtitle: 'Festival of Lights',
      count: '52+',
      bgColor: 'bg-gradient-to-br from-yellow-500 to-orange-500',
      images: [
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/f4a8485f-35cd-50ff-8057-98c62375a916.png',
        'https://dalovinium-templates-bucket.s3.amazonaws.com/fa2339a5-c58f-5ff2-bf3c-d007b59de14f.png',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/fe153a5c-af7b-5df3-af52-553e0045fda7.png',
      ],
      tag: 'diwali',
    },
    {
      id: 'womens-day',
      name: "Women's Day",
      subtitle: 'Celebrate Women',
      count: '35+',
      bgColor: 'bg-gradient-to-br from-pink-500 to-purple-500',
      images: [
        'https://dalovinium-templates-bucket.s3.amazonaws.com/48969fe6-f545-50be-b88c-79b8075b599e.png',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/f4a8485f-35cd-50ff-8057-98c62375a916.png',
        'https://dalovinium-templates-bucket.s3.amazonaws.com/3dff79f8-d906-5fc4-8223-c0afdfb3efe9.png',
      ],
      tag: "women's day",
    },
    {
      id: 'chhath',
      name: 'Chhath Puja',
      subtitle: 'Sun Festival',
      count: '28+',
      bgColor: 'bg-gradient-to-br from-orange-400 to-yellow-400',
      images: [
        'https://dalovinium-templates-bucket.s3.amazonaws.com/3dff79f8-d906-5fc4-8223-c0afdfb3efe9.png',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/43cdf4f6-60dd-5172-926c-fc4a1f3b4563.png',
        'https://dalovinium-templates-bucket.s3.amazonaws.com/fa2339a5-c58f-5ff2-bf3c-d007b59de14f.png',
      ],
      tag: 'chhath',
    },
    {
      id: 'janmashtami',
      name: 'Janmashtami',
      subtitle: "Krishna's Birthday",
      count: '28+',
      bgColor: 'bg-gradient-to-br from-blue-500 to-purple-500',
      images: [
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/43cdf4f6-60dd-5172-926c-fc4a1f3b4563.png',
        'https://dalovinium-templates-bucket.s3.amazonaws.com/48969fe6-f545-50be-b88c-79b8075b599e.png',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/fe153a5c-af7b-5df3-af52-553e0045fda7.png',
      ],
      tag: 'janmashtami',
    },
  ];

  // Template rows data
  const festivalTemplateRows = categories.map(cat => ({
    festival: cat,
    templates: Array(10)
      .fill(null)
      .map((_, i) => ({
        id: `${cat.id}-${i}`,
        image: cat.images[i % 3],
        name: `${cat.name} Template ${i + 1}`,
      })),
  }));

  // Scroll functions for horizontal rows
  const scrollRow = (
    ref: React.RefObject<HTMLDivElement>,
    direction: 'left' | 'right'
  ) => {
    if (ref.current) {
      const scrollAmount = 400;
      ref.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  // Create refs and scroll position state for each row
  const rowRefs = useRef<{ [key: string]: React.RefObject<HTMLDivElement> }>(
    {}
  );
  const [rowScrollPositions, setRowScrollPositions] = useState<{
    [key: string]: number;
  }>({});

  categories.forEach(cat => {
    if (!rowRefs.current[cat.id]) {
      rowRefs.current[cat.id] = React.createRef<HTMLDivElement>();
    }
  });

  // Track scroll positions for each row
  React.useEffect(() => {
    const handleRowScroll = (catId: string) => () => {
      const ref = rowRefs.current[catId];
      if (ref?.current) {
        setRowScrollPositions(prev => ({
          ...prev,
          [catId]: ref.current!.scrollLeft,
        }));
      }
    };

    categories.forEach(cat => {
      const ref = rowRefs.current[cat.id];
      if (ref?.current) {
        const handler = handleRowScroll(cat.id);
        ref.current.addEventListener('scroll', handler);
      }
    });

    return () => {
      categories.forEach(cat => {
        const ref = rowRefs.current[cat.id];
        if (ref?.current) {
          ref.current.removeEventListener('scroll', handleRowScroll(cat.id));
        }
      });
    };
  }, []);

  return (
    <Layout showBreadcrumbs={false} noPadding>
      <div className='min-h-screen bg-background'>
        {/* Main Content */}
        <div className='mx-auto max-w-7xl space-y-8 px-3 py-6 pb-20 md:space-y-12 md:px-6 md:py-8 md:pb-20 lg:pb-4'>
          {/* Section 1: Hero Banner - Apple TV+ Style with Image Grid */}
          <div className='relative overflow-hidden rounded-2xl'>
            {/* Two-color gradient background - Teal to Black */}
            <div className='absolute inset-0 bg-gradient-to-r from-black via-teal-950 to-black'></div>

            {/* Right side - Image Grid (no tilt) - 2x2 on mobile, 4x2 on desktop */}
            <div className='absolute bottom-0 right-0 top-0 w-2/3 overflow-hidden opacity-40 md:w-1/2'>
              <div className='grid h-full grid-cols-2 gap-1 p-2 md:grid-cols-4 md:gap-2 md:p-4'>
                {[
                  'https://dalovinium-templates-bucket.s3.amazonaws.com/fa2339a5-c58f-5ff2-bf3c-d007b59de14f.png',
                  'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/f4a8485f-35cd-50ff-8057-98c62375a916.png',
                  'https://dalovinium-templates-bucket.s3.amazonaws.com/3dff79f8-d906-5fc4-8223-c0afdfb3efe9.png',
                  'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/43cdf4f6-60dd-5172-926c-fc4a1f3b4563.png',
                  'https://dalovinium-templates-bucket.s3.amazonaws.com/48969fe6-f545-50be-b88c-79b8075b599e.png',
                  'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/fe153a5c-af7b-5df3-af52-553e0045fda7.png',
                  'https://dalovinium-templates-bucket.s3.amazonaws.com/fa2339a5-c58f-5ff2-bf3c-d007b59de14f.png',
                  'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/f4a8485f-35cd-50ff-8057-98c62375a916.png',
                ].map((img, idx) => (
                  <div
                    key={idx}
                    className={`relative overflow-hidden rounded-lg shadow-2xl ${idx >= 4 ? 'hidden md:block' : ''}`}
                  >
                    <img
                      src={img}
                      alt=''
                      className='h-full w-full object-cover'
                    />
                  </div>
                ))}
              </div>

              {/* Gradient fade on left edge */}
              <div className='absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-black to-transparent md:w-32'></div>
            </div>

            {/* Content overlay */}
            <div className='relative overflow-hidden border border-teal-400/20 bg-gradient-to-r from-black/80 via-teal-950/60 to-transparent'>
              <div className='p-4 md:p-6'>
                {/* Text content */}
                <div className='z-10 max-w-md'>
                  <h2 className='mb-1.5 text-base font-bold leading-tight text-white sm:text-lg md:mb-2 md:text-3xl'>
                    Create festival posters <br className='md:hidden' />
                    <span className='bg-gradient-to-r from-teal-300 to-cyan-300 bg-clip-text text-transparent'>
                      in 3 easy steps
                    </span>
                  </h2>
                  <div className='mb-1.5 h-0.5 w-10 bg-gradient-to-r from-teal-400 to-cyan-400 md:mb-3 md:w-16'></div>
                  <p className='text-[10px] leading-relaxed text-teal-100/80 sm:text-xs md:text-sm'>
                    Transform your festival celebrations{' '}
                    <br className='md:hidden' /> with AI-powered poster
                    generation
                  </p>
                </div>
              </div>

              {/* Bottom accent line */}
              <div className='absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-teal-400/50 to-transparent'></div>
            </div>
          </div>

          {/* Section 2: Recent Festival Templates - With Arrows (Always visible on mobile) */}
          <div className='space-y-4'>
            <div className='flex items-center justify-between'>
              <h2 className='text-xl font-bold text-foreground md:text-2xl'>
                What's new
              </h2>
            </div>
            <div className='group/scroll relative'>
              {/* Left Arrow - Hidden when at start */}
              {whatsNewScrollPos > 10 && (
                <button
                  onClick={() => {
                    if (whatsNewRef.current)
                      whatsNewRef.current.scrollBy({
                        left: -300,
                        behavior: 'smooth',
                      });
                  }}
                  className='absolute left-0 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-lg transition-opacity hover:bg-gray-100 dark:bg-gray-800 dark:hover:bg-gray-700 md:h-10 md:w-10 md:opacity-0 md:group-hover/scroll:opacity-100'
                >
                  <ChevronLeft className='h-4 w-4 text-foreground md:h-5 md:w-5' />
                </button>
              )}

              {/* Right Arrow - Always visible on mobile */}
              <button
                onClick={() => {
                  if (whatsNewRef.current)
                    whatsNewRef.current.scrollBy({
                      left: 300,
                      behavior: 'smooth',
                    });
                }}
                className='absolute right-0 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-lg transition-opacity hover:bg-gray-100 dark:bg-gray-800 dark:hover:bg-gray-700 md:h-10 md:w-10 md:opacity-0 md:group-hover/scroll:opacity-100'
              >
                <ChevronRight className='h-4 w-4 text-foreground md:h-5 md:w-5' />
              </button>

              <div
                ref={whatsNewRef}
                className='scrollbar-hide flex gap-3 overflow-x-auto pb-2 md:gap-4'
                style={{
                  transform: 'none',
                  perspective: 'none',
                  transformStyle: 'flat',
                }}
              >
                {recentFestivals.map(festival => {
                  const [isHovered, setIsHovered] = useState(false);

                  return (
                    <button
                      key={festival.id}
                      onClick={() =>
                        navigate(
                          `/templates?tags=${encodeURIComponent(festival.tag)}`
                        )
                      }
                      onMouseEnter={() => !isMobile && setIsHovered(true)}
                      onMouseLeave={() => !isMobile && setIsHovered(false)}
                      className='relative flex-shrink-0 overflow-hidden rounded-xl'
                      style={{
                        width: isMobile ? '200px' : '256px',
                        height: isMobile ? '120px' : '144px',
                        transform: 'none',
                        transformStyle: 'flat',
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                      }}
                    >
                      {/* Image container */}
                      <div
                        className='absolute inset-0 overflow-hidden'
                        style={{ transform: 'none' }}
                      >
                        <img
                          src={festival.image}
                          alt={festival.name}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            transform:
                              !isMobile && isHovered
                                ? 'scale(1.1)'
                                : 'scale(1)',
                            transformOrigin: 'center center',
                            transition: isMobile
                              ? 'none'
                              : 'transform 500ms ease-out',
                          }}
                        />
                      </div>
                      {/* Gradient overlay - Always visible on mobile */}
                      <div
                        className='absolute inset-0 bg-gradient-to-t from-black/60 to-transparent'
                        style={{
                          opacity: isMobile ? 1 : isHovered ? 1 : 0,
                          transition: isMobile
                            ? 'none'
                            : 'opacity 300ms ease-out',
                        }}
                      />
                      {/* Text label - Always visible on mobile */}
                      <div
                        className='absolute bottom-2 left-2 z-10 text-sm font-semibold text-white md:bottom-3 md:left-3 md:text-base'
                        style={{
                          opacity: isMobile ? 1 : isHovered ? 1 : 0,
                          transition: isMobile
                            ? 'none'
                            : 'opacity 300ms ease-out',
                          transform: 'none',
                        }}
                      >
                        {festival.name}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Section 3: Explore Categories - Stacked Images with horizontal layout on desktop */}
          <div className='space-y-4'>
            <div className='flex items-center justify-between'>
              <h2 className='text-xl font-bold text-foreground md:text-2xl'>
                Explore templates
              </h2>
            </div>
            <div className='grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4'>
              {categories.map(category => (
                <button
                  key={category.id}
                  onClick={() =>
                    navigate(
                      `/templates?tags=${encodeURIComponent(category.tag)}`
                    )
                  }
                  className={`${isMobile ? '' : 'group'} relative overflow-hidden rounded-xl transition-all duration-300 md:rounded-2xl`}
                >
                  {/* Mobile: Vertical layout */}
                  <div
                    className={`${category.bgColor} flex h-48 flex-col p-3 md:hidden`}
                  >
                    <div className='text-left'>
                      <h3 className='mb-1 text-base font-bold text-white'>
                        {category.name}
                      </h3>
                    </div>

                    <div className='relative my-2 h-24 w-full flex-shrink-0'>
                      {category.images.map((img, idx) => {
                        const mobileTransform = `rotate(${(idx - 1) * 15}deg) translateX(${(idx - 1) * 8}px)`;
                        return (
                          <div
                            key={idx}
                            className='absolute h-24 w-16 overflow-hidden rounded-lg shadow-lg transition-all duration-500'
                            style={{
                              left: '50%',
                              bottom: '0',
                              transform: `translateX(-50%) ${mobileTransform}`,
                              zIndex: idx === 1 ? 3 : idx === 0 ? 2 : 1,
                              transformOrigin: 'bottom center',
                            }}
                          >
                            <img
                              src={img}
                              alt={`${category.name} ${idx + 1}`}
                              className='h-full w-full object-cover'
                            />
                          </div>
                        );
                      })}
                    </div>

                    <div className='text-left'>
                      <p className='mb-1 text-xs text-white/80'>
                        {category.subtitle}
                      </p>
                      <p className='text-xs font-semibold text-white/90'>
                        {category.count} templates
                      </p>
                    </div>
                  </div>

                  {/* Desktop: Horizontal layout with stacked images on right */}
                  <div
                    className={`${category.bgColor} relative hidden h-40 items-center overflow-hidden p-4 md:flex`}
                  >
                    {/* Left side - Text content with more space */}
                    <div className='z-10 flex-1 pr-6 text-left'>
                      <h3 className='mb-1 text-lg font-bold text-white'>
                        {category.name}
                      </h3>
                      <p className='mb-1 text-sm text-white/90'>
                        {category.subtitle}
                      </p>
                      <p className='text-sm font-semibold text-white'>
                        {category.count} templates
                      </p>
                    </div>

                    {/* Right side - Stacked images positioned at right edge */}
                    <div className='absolute right-5 top-1/2 h-36 w-28 -translate-y-1/2'>
                      {category.images.map((img, idx) => {
                        return (
                          <div
                            key={idx}
                            className='absolute h-32 w-24 overflow-hidden rounded-lg shadow-2xl transition-all duration-500'
                            style={{
                              right: '0',
                              top: '50%',
                              transform: `translateY(-50%) rotate(${(idx - 1) * 12}deg)`,
                              zIndex: idx === 1 ? 3 : idx === 0 ? 2 : 1,
                              transformOrigin: 'center center',
                            }}
                          >
                            <img
                              src={img}
                              alt={`${category.name} ${idx + 1}`}
                              className='h-full w-full object-cover'
                            />
                          </div>
                        );
                      })}
                      {/* Desktop hover effect */}
                      <style>{`
                        .group:hover .absolute:nth-child(1) {
                          transform: translateY(-50%) rotate(-20deg) translateX(-16px) !important;
                        }
                        .group:hover .absolute:nth-child(2) {
                          transform: translateY(-50%) rotate(0deg) !important;
                        }
                        .group:hover .absolute:nth-child(3) {
                          transform: translateY(-50%) rotate(20deg) translateX(16px) !important;
                        }
                      `}</style>
                    </div>
                  </div>
                </button>
              ))}

              {/* Explore All Card - Large with Button at Bottom Right */}
              <button
                onClick={() => navigate('/templates')}
                className={`${isMobile ? '' : 'group'} relative overflow-hidden rounded-xl md:rounded-2xl`}
              >
                {/* Two-color gradient background - Teal to Black */}
                <div className='absolute inset-0 bg-gradient-to-r from-black via-teal-950 to-black'></div>

                {/* Large Image Grid Background */}
                <div className='absolute inset-0 overflow-hidden opacity-40'>
                  <div className='grid h-full grid-cols-2 gap-1 p-1 md:grid-cols-3 md:gap-2 md:p-2'>
                    {[
                      'https://dalovinium-templates-bucket.s3.amazonaws.com/fa2339a5-c58f-5ff2-bf3c-d007b59de14f.png',
                      'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/f4a8485f-35cd-50ff-8057-98c62375a916.png',
                      'https://dalovinium-templates-bucket.s3.amazonaws.com/3dff79f8-d906-5fc4-8223-c0afdfb3efe9.png',
                      'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/43cdf4f6-60dd-5172-926c-fc4a1f3b4563.png',
                      'https://dalovinium-templates-bucket.s3.amazonaws.com/48969fe6-f545-50be-b88c-79b8075b599e.png',
                      'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/fe153a5c-af7b-5df3-af52-553e0045fda7.png',
                    ].map((img, idx) => (
                      <div
                        key={idx}
                        className='relative overflow-hidden rounded'
                      >
                        <img
                          src={img}
                          alt=''
                          className='h-full w-full object-cover'
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Content */}
                <div className='relative flex h-48 items-center justify-center border border-teal-400/20 bg-gradient-to-r from-black/70 via-teal-950/50 to-black/70 md:h-40'>
                  {/* Center content */}
                  <div className='text-center'>
                    <h3 className='mb-1 text-lg font-bold text-white md:mb-2 md:text-2xl'>
                      Explore All
                    </h3>
                    <p className='mb-1 text-xs font-medium text-teal-300 md:text-sm'>
                      500+ Templates
                    </p>
                    <p className='text-xs text-teal-100/70'>
                      View all festivals
                    </p>
                  </div>

                  {/* Small circular button at bottom right - Black with white icon */}
                  <div className='absolute bottom-3 right-3 md:bottom-4 md:right-4'>
                    <div className='flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black shadow-lg transition-all group-hover:border-white/40 md:h-10 md:w-10'>
                      <ArrowRight
                        className='h-4 w-4 text-white md:h-5 md:w-5'
                        strokeWidth={2.5}
                      />
                    </div>
                  </div>
                </div>

                {/* Bottom accent line */}
                <div className='absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-teal-400/50 to-transparent'></div>
              </button>
            </div>
          </div>

          {/* Section 4: Festival Template Rows with Navigation */}
          {festivalTemplateRows.map(row => (
            <div key={row.festival.id} className='space-y-4'>
              <h3 className='text-lg font-bold text-foreground md:text-xl'>
                {row.festival.name}
              </h3>
              <div className='group/scroll relative'>
                {/* Left Arrow - Hidden when at start */}
                {(rowScrollPositions[row.festival.id] || 0) > 10 && (
                  <button
                    onClick={() =>
                      scrollRow(rowRefs.current[row.festival.id], 'left')
                    }
                    className='absolute left-0 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-lg transition-opacity hover:bg-gray-100 dark:bg-gray-800 dark:hover:bg-gray-700 md:h-10 md:w-10 md:opacity-0 md:group-hover/scroll:opacity-100'
                  >
                    <ChevronLeft className='h-4 w-4 text-foreground md:h-5 md:w-5' />
                  </button>
                )}

                {/* Right Arrow - Always visible on mobile */}
                <button
                  onClick={() =>
                    scrollRow(rowRefs.current[row.festival.id], 'right')
                  }
                  className='absolute right-0 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-lg transition-opacity hover:bg-gray-100 dark:bg-gray-800 dark:hover:bg-gray-700 md:h-10 md:w-10 md:opacity-0 md:group-hover/scroll:opacity-100'
                >
                  <ChevronRight className='h-4 w-4 text-foreground md:h-5 md:w-5' />
                </button>

                <div
                  ref={rowRefs.current[row.festival.id]}
                  className='scrollbar-hide flex gap-3 overflow-x-auto pb-2 md:gap-4'
                >
                  {/* First card - Colored category card with vertical layout (always animated on mobile) */}
                  <button
                    onClick={() =>
                      navigate(
                        `/templates?tags=${encodeURIComponent(row.festival.tag)}`
                      )
                    }
                    className={`w-36 flex-shrink-0 overflow-hidden rounded-xl md:w-48 md:rounded-2xl ${isMobile ? '' : 'group'} relative transition-all duration-300`}
                  >
                    <div
                      className={`${row.festival.bgColor} flex h-56 flex-col justify-between p-3 md:h-64 md:p-4`}
                    >
                      {/* Top - Festival name */}
                      <div className='text-left'>
                        <h4 className='text-base font-bold text-white md:text-xl'>
                          {row.festival.name}
                        </h4>
                      </div>

                      {/* Middle - Stacked Images (always spread on mobile) */}
                      <div className='flex flex-1 items-center justify-center'>
                        <div className='relative h-24 w-24 md:h-32 md:w-32'>
                          {row.festival.images.slice(0, 3).map((img, idx) => {
                            const zIndex = idx === 1 ? 3 : idx === 0 ? 2 : 1;
                            const mobileRotation = (idx - 1) * 15;
                            const mobileOffset = (idx - 1) * 24;

                            return (
                              <div
                                key={idx}
                                className={`absolute h-24 w-16 overflow-hidden rounded-lg shadow-2xl transition-all duration-500 md:h-32 md:w-28 card-${idx}`}
                                style={{
                                  left: isMobile ? '50%' : undefined,
                                  right: isMobile ? undefined : '12%',
                                  top: '50%',
                                  transform: isMobile
                                    ? `translate(calc(-50% + ${mobileOffset}px), -50%) rotate(${mobileRotation}deg)`
                                    : `translateY(-50%) rotate(${(idx - 1) * 12}deg)`,
                                  zIndex: zIndex,
                                  transformOrigin: 'center center',
                                }}
                              >
                                <img
                                  src={img}
                                  alt={`${row.festival.name} ${idx + 1}`}
                                  className='h-full w-full object-cover'
                                />
                              </div>
                            );
                          })}
                          {/* Desktop hover effect only - Flower animation */}
                          <style>{`
                            @media (min-width: 768px) {
                              .group:hover .card-0 {
                                transform: translateY(-50%) rotate(-20deg) translateX(-16px) !important;
                              }
                              .group:hover .card-1 {
                                transform: translateY(-50%) rotate(0deg) !important;
                              }
                              .group:hover .card-2 {
                                transform: translateY(-50%) rotate(20deg) translateX(16px) !important;
                              }
                            }
                          `}</style>
                        </div>
                      </div>

                      {/* Bottom - Description and count */}
                      <div className='text-left'>
                        <p className='mb-1 text-xs text-white/90 md:text-sm'>
                          {row.festival.subtitle}
                        </p>
                        <p className='text-xs font-semibold text-white/90 md:text-sm'>
                          {row.festival.count} templates
                        </p>
                      </div>
                    </div>
                  </button>

                  {/* Template cards - 2 visible at once on mobile */}
                  {row.templates.map(template => (
                    <button
                      key={template.id}
                      onClick={() =>
                        navigate(
                          `/templates?tags=${encodeURIComponent(row.festival.tag)}`
                        )
                      }
                      className={`h-56 w-36 flex-shrink-0 overflow-hidden rounded-xl md:h-64 md:w-48 ${isMobile ? '' : 'group'} relative transition-all duration-300`}
                    >
                      <img
                        src={template.image}
                        alt={template.name}
                        className={`h-full w-full object-cover ${isMobile ? '' : 'transition-transform duration-500 group-hover:scale-110'}`}
                      />
                      {/* <div className={`absolute inset-0 bg-gradient-to-t from-black/60 to-transparent ${isMobile ? 'opacity-0' : 'opacity-0 group-hover:opacity-100 transition-opacity'}`} /> */}
                    </button>
                  ))}

                  {/* Last card - Explore All style */}
                  <button
                    onClick={() =>
                      navigate(
                        `/templates?tags=${encodeURIComponent(row.festival.tag)}`
                      )
                    }
                    className={`w-36 flex-shrink-0 overflow-hidden rounded-xl md:w-48 ${isMobile ? '' : 'group'} relative`}
                  >
                    {/* Two-color gradient background */}
                    <div className='absolute inset-0 bg-gradient-to-r from-black via-teal-950 to-black'></div>

                    {/* Mini Image Grid Background */}
                    <div className='absolute inset-0 overflow-hidden opacity-40'>
                      <div className='grid h-full grid-cols-2 gap-1 p-1'>
                        {row.festival.images.slice(0, 4).map((img, idx) => (
                          <div
                            key={idx}
                            className='relative overflow-hidden rounded'
                          >
                            <img
                              src={img}
                              alt=''
                              className='h-full w-full object-cover'
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Content */}
                    <div className='relative flex h-56 items-center justify-center border border-teal-400/20 bg-gradient-to-r from-black/70 via-teal-950/50 to-black/70 md:h-64'>
                      {/* Center content */}
                      <div className='px-2 text-center'>
                        <h4 className='mb-1 text-base font-bold text-white md:mb-2 md:text-lg'>
                          Explore All
                        </h4>
                        <p className='mb-1 text-xs text-teal-300 md:text-sm'>
                          {row.festival.name}
                        </p>
                        <p className='text-xs text-teal-100/70'>
                          View all templates
                        </p>
                      </div>

                      {/* Small circular button at bottom right */}
                      <div className='absolute bottom-2 right-2 md:bottom-3 md:right-3'>
                        <div className='flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-black shadow-lg transition-all group-hover:border-white/40 md:h-8 md:w-8'>
                          <ArrowRight
                            className='h-3.5 w-3.5 text-white md:h-4 md:w-4'
                            strokeWidth={2.5}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Bottom accent line */}
                    <div className='absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-teal-400/50 to-transparent'></div>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
};
