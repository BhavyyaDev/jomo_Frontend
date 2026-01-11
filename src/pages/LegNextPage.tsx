import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Zap, Server, Shield, Code, ExternalLink, X, Check, Sparkles, TrendingUp, Clock } from 'lucide-react';

export const LegNextPage: React.FC = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: Server,
      title: 'No Discord Required',
      description: 'Access Midjourney\'s powerful image generation without needing a Discord account or server setup.',
    },
    {
      icon: Code,
      title: 'Simple REST API',
      description: 'Clean, well-documented REST API that integrates seamlessly into any application or workflow.',
    },
    {
      icon: Shield,
      title: 'Production Ready',
      description: 'Enterprise-grade reliability with high uptime, fast response times, and scalable infrastructure.',
    },
  ];

  const previousApis = [
    {
      name: 'Ideogram',
      issues: ['Limited artistic styles', 'Inconsistent quality for festival themes'],
    },
    {
      name: 'Flux',
      issues: ['Good for general images', 'Lacked the artistic flair we needed'],
    },
    {
      name: 'SeedDream',
      issues: ['Decent results', 'Not suitable for professional poster designs'],
    },
  ];

  const journeySteps = [
    {
      phase: 'The Challenge',
      icon: Clock,
      description: 'We tried multiple AI image APIs but none delivered the artistic quality our users deserved.',
    },
    {
      phase: 'The Discovery',
      icon: Sparkles,
      description: 'Midjourney had the artistic excellence we needed, but no official API meant no automation.',
    },
    {
      phase: 'The Solution',
      icon: TrendingUp,
      description: 'LegNext bridged the gap, giving us programmatic access to Midjourney\'s capabilities.',
    },
  ];

  return (
    <div className='min-h-screen bg-gray-50 transition-colors dark:bg-gradient-to-br dark:from-gray-900 dark:via-black dark:to-gray-900'>
      {/* Header */}
      <header className='sticky top-0 z-50 border-b border-gray-200 bg-white/80 backdrop-blur-xl dark:border-white/10 dark:bg-black/50'>
        <div className='mx-auto flex max-w-7xl items-center justify-between px-4 py-4 md:px-6'>
          <button
            onClick={() => navigate(-1)}
            className='flex items-center gap-2 text-gray-600 transition-colors hover:text-gray-900 dark:text-gray-400 dark:hover:text-white'
          >
            <ArrowLeft className='h-5 w-5' />
            <span className='hidden sm:inline'>Back</span>
          </button>
          <a
            href='https://legnext.ai'
            target='_blank'
            rel='noopener noreferrer'
            className='flex items-center gap-2 rounded-full bg-teal-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-500'
          >
            Visit LegNext
            <ExternalLink className='h-4 w-4' />
          </a>
        </div>
      </header>

      {/* Hero Section */}
      <section className='relative overflow-hidden px-4 py-16 md:px-6 md:py-24'>
        <div className='absolute left-1/4 top-0 h-96 w-96 rounded-full bg-teal-500/10 blur-3xl dark:bg-teal-500/20' />
        <div className='absolute bottom-0 right-1/4 h-96 w-96 rounded-full bg-purple-500/10 blur-3xl dark:bg-purple-500/20' />

        <div className='relative mx-auto max-w-4xl text-center'>
          <div className='mb-8 flex justify-center'>
            <img
              src='https://legnext.ai/_next/image?url=%2F_next%2Fstatic%2Fmedia%2Flogo.d56343b8.svg&w=640&q=75&dpl=dpl_FJjkuvomb4aeRUa8sbsy9piGZdmr'
              alt='LegNext Logo'
              className='h-16 w-auto md:h-20'
            />
          </div>

          <div className='mb-6 inline-flex items-center gap-2 rounded-full border border-teal-500/30 bg-teal-500/10 px-4 py-2'>
            <Zap className='h-4 w-4 text-teal-600 dark:text-teal-400' />
            <span className='text-sm font-medium text-teal-700 dark:text-teal-300'>Powering Our AI Image Generation</span>
          </div>

          <h1 className='mb-6 text-4xl font-bold leading-tight text-gray-900 dark:text-white md:text-5xl lg:text-6xl'>
            The #1{' '}
            <span className='bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent dark:from-teal-400 dark:to-cyan-400'>
              Midjourney API
            </span>{' '}
            Platform
          </h1>

          <p className='mx-auto mb-8 max-w-2xl text-lg text-gray-600 dark:text-gray-400 md:text-xl'>
            Integrate the Midjourney API into your apps and workflows — no Midjourney account required.
          </p>

          <div className='flex flex-col items-center justify-center gap-4 sm:flex-row'>
            <a
              href='https://legnext.ai'
              target='_blank'
              rel='noopener noreferrer'
              className='flex items-center gap-2 rounded-full bg-gradient-to-r from-teal-500 to-cyan-500 px-8 py-3 font-semibold text-white shadow-lg shadow-teal-500/25 transition-all hover:shadow-xl hover:shadow-teal-500/30'
            >
              Get Started with LegNext
              <ExternalLink className='h-4 w-4' />
            </a>
          </div>
        </div>
      </section>

      {/* Case Study Section */}
      <section className='border-t border-gray-200 bg-white px-4 py-16 dark:border-white/10 dark:bg-gradient-to-b dark:from-black dark:to-gray-900/50 md:px-6 md:py-24'>
        <div className='mx-auto max-w-6xl'>
          <div className='mb-12 text-center'>
            <div className='mb-4 inline-flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/10 px-4 py-2'>
              <span className='text-sm font-medium text-purple-700 dark:text-purple-300'>Case Study</span>
            </div>
            <h2 className='mb-4 text-3xl font-bold text-gray-900 dark:text-white md:text-4xl'>
              Our Journey to Finding the Perfect API
            </h2>
            <p className='mx-auto max-w-2xl text-gray-600 dark:text-gray-400'>
              How we went from struggling with multiple AI APIs to discovering LegNext — the game-changer for our platform.
            </p>
          </div>

          {/* Journey Timeline */}
          <div className='mb-16 grid gap-6 md:grid-cols-3'>
            {journeySteps.map((step, idx) => {
              const Icon = step.icon;
              return (
                <div key={idx} className='relative'>
                  <div className='rounded-2xl border border-gray-200 bg-gray-50 p-6 text-center dark:border-white/10 dark:bg-white/5'>
                    <div className='mx-auto mb-4 inline-flex rounded-xl bg-gradient-to-br from-teal-500/20 to-purple-500/20 p-3'>
                      <Icon className='h-6 w-6 text-teal-600 dark:text-teal-400' />
                    </div>
                    <div className='mb-2 text-xs font-semibold uppercase tracking-wider text-teal-600 dark:text-teal-400'>
                      Step {idx + 1}
                    </div>
                    <h3 className='mb-2 text-lg font-bold text-gray-900 dark:text-white'>{step.phase}</h3>
                    <p className='text-sm text-gray-600 dark:text-gray-400'>{step.description}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Before/After Comparison */}
          <div className='grid gap-8 lg:grid-cols-2'>
            {/* Before - Other APIs */}
            <div className='rounded-2xl border border-red-200 bg-red-50 p-6 dark:border-red-500/20 dark:bg-red-500/5 md:p-8'>
              <div className='mb-6 flex items-center gap-3'>
                <div className='rounded-full bg-red-100 p-2 dark:bg-red-500/20'>
                  <X className='h-5 w-5 text-red-600 dark:text-red-400' />
                </div>
                <h3 className='text-xl font-bold text-gray-900 dark:text-white'>Before LegNext</h3>
              </div>
              <p className='mb-6 text-gray-600 dark:text-gray-400'>
                We experimented with several AI image generation APIs, but none could deliver the artistic quality our festival posters demanded.
              </p>
              <div className='space-y-4'>
                {previousApis.map((api, idx) => (
                  <div key={idx} className='rounded-xl border border-red-100 bg-white p-4 dark:border-white/5 dark:bg-black/30'>
                    <h4 className='mb-2 font-semibold text-gray-900 dark:text-white'>{api.name}</h4>
                    <ul className='space-y-1'>
                      {api.issues.map((issue, i) => (
                        <li key={i} className='flex items-start gap-2 text-sm text-gray-500'>
                          <X className='mt-0.5 h-4 w-4 flex-shrink-0 text-red-400/60' />
                          {issue}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <div className='mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-500/20 dark:bg-amber-500/10'>
                <p className='text-sm text-amber-800 dark:text-amber-300'>
                  <strong>The Problem:</strong> Midjourney had the artistic excellence we needed, but without an official API, 
                  there was no way to automate image generation for our platform.
                </p>
              </div>
            </div>

            {/* After - LegNext */}
            <div className='rounded-2xl border border-teal-200 bg-teal-50 p-6 dark:border-teal-500/20 dark:bg-teal-500/5 md:p-8'>
              <div className='mb-6 flex items-center gap-3'>
                <div className='rounded-full bg-teal-100 p-2 dark:bg-teal-500/20'>
                  <Check className='h-5 w-5 text-teal-600 dark:text-teal-400' />
                </div>
                <h3 className='text-xl font-bold text-gray-900 dark:text-white'>After LegNext</h3>
              </div>
              <p className='mb-6 text-gray-600 dark:text-gray-400'>
                LegNext was a lifesaver — finally giving us programmatic access to Midjourney's stunning artistic capabilities.
              </p>
              <div className='space-y-3'>
                {[
                  'Full Midjourney quality via simple REST API',
                  'No Discord account or bot setup required',
                  'Seamless integration into our workflow',
                  'Reliable uptime for production use',
                  'Fast generation times for great UX',
                  'Artistic excellence our users love',
                ].map((benefit, idx) => (
                  <div key={idx} className='flex items-center gap-3 rounded-lg bg-teal-100 px-4 py-2 dark:bg-teal-500/10'>
                    <Check className='h-4 w-4 flex-shrink-0 text-teal-600 dark:text-teal-400' />
                    <span className='text-sm text-gray-700 dark:text-gray-300'>{benefit}</span>
                  </div>
                ))}
              </div>
              <div className='mt-6 rounded-xl border border-teal-300 bg-teal-100 p-4 dark:border-teal-500/30 dark:bg-teal-500/10'>
                <p className='text-sm text-teal-800 dark:text-teal-300'>
                  <strong>The Result:</strong> We can now deliver stunning, artistic festival posters to our users — 
                  all powered by Midjourney through LegNext's reliable API.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Integration Showcase */}
      <section className='border-t border-gray-200 bg-gray-50 px-4 py-16 dark:border-white/10 dark:bg-black/30 md:px-6 md:py-24'>
        <div className='mx-auto max-w-6xl'>
          <div className='mb-12 text-center'>
            <h2 className='mb-4 text-3xl font-bold text-gray-900 dark:text-white md:text-4xl'>
              The Artistic Difference
            </h2>
            <p className='mx-auto max-w-2xl text-gray-600 dark:text-gray-400'>
              See the stunning quality we achieve with Midjourney through LegNext's API.
            </p>
          </div>

          <div className='relative mx-auto max-w-4xl overflow-hidden rounded-2xl border border-gray-200 bg-white p-1 dark:border-white/10 dark:bg-gradient-to-br dark:from-gray-900 dark:to-black'>
            <div className='rounded-xl bg-gray-50 p-6 dark:bg-gray-900/80 md:p-8'>
              <div className='grid gap-8 md:grid-cols-2'>
                <div className='space-y-4'>
                  <div className='inline-flex items-center gap-2 rounded-lg bg-teal-100 px-3 py-1.5 dark:bg-teal-500/10'>
                    <div className='h-2 w-2 animate-pulse rounded-full bg-teal-500 dark:bg-teal-400' />
                    <span className='text-sm font-medium text-teal-700 dark:text-teal-300'>Live Integration</span>
                  </div>
                  <h3 className='text-2xl font-bold text-gray-900 dark:text-white'>Seamless Image Generation</h3>
                  <p className='text-gray-600 dark:text-gray-400'>
                    When you create a festival poster on JOMO, our system sends your brand details and template 
                    preferences to LegNext's API. Within seconds, you receive a professionally crafted, 
                    AI-generated image ready for social media.
                  </p>
                  <ul className='space-y-2 text-gray-600 dark:text-gray-400'>
                    <li className='flex items-center gap-2'>
                      <div className='h-1.5 w-1.5 rounded-full bg-teal-500 dark:bg-teal-400' />
                      Fast generation times (typically under 60 seconds)
                    </li>
                    <li className='flex items-center gap-2'>
                      <div className='h-1.5 w-1.5 rounded-full bg-teal-500 dark:bg-teal-400' />
                      High-resolution output (1024x1024 and above)
                    </li>
                    <li className='flex items-center gap-2'>
                      <div className='h-1.5 w-1.5 rounded-full bg-teal-500 dark:bg-teal-400' />
                      Consistent artistic quality across all generations
                    </li>
                  </ul>
                </div>
                <div className='flex items-center justify-center'>
                  <div className='relative'>
                    <div className='grid grid-cols-2 gap-3'>
                      {[
                        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/f4a8485f-35cd-50ff-8057-98c62375a916.png',
                        'https://dalovinium-templates-bucket.s3.amazonaws.com/fa2339a5-c58f-5ff2-bf3c-d007b59de14f.png',
                        'https://dalovinium-templates-bucket.s3.amazonaws.com/3dff79f8-d906-5fc4-8223-c0afdfb3efe9.png',
                        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/43cdf4f6-60dd-5172-926c-fc4a1f3b4563.png',
                      ].map((img, idx) => (
                        <div
                          key={idx}
                          className='overflow-hidden rounded-lg shadow-xl shadow-gray-300/50 dark:shadow-black/50'
                        >
                          <img
                            src={img}
                            alt={`Generated poster ${idx + 1}`}
                            className='h-24 w-24 object-cover md:h-32 md:w-32'
                          />
                        </div>
                      ))}
                    </div>
                    <div className='absolute -inset-4 -z-10 rounded-2xl bg-gradient-to-r from-teal-500/10 to-purple-500/10 blur-xl dark:from-teal-500/20 dark:to-purple-500/20' />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className='bg-white px-4 py-16 dark:bg-transparent md:px-6 md:py-24'>
        <div className='mx-auto max-w-6xl'>
          <div className='mb-12 text-center'>
            <h2 className='mb-4 text-3xl font-bold text-gray-900 dark:text-white md:text-4xl'>
              Why LegNext?
            </h2>
            <p className='mx-auto max-w-2xl text-gray-600 dark:text-gray-400'>
              LegNext provides the most reliable and developer-friendly Midjourney API on the market.
            </p>
          </div>

          <div className='grid gap-6 md:grid-cols-3'>
            {features.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <div
                  key={idx}
                  className='group rounded-2xl border border-gray-200 bg-gray-50 p-6 transition-all hover:border-teal-500/30 hover:bg-teal-50 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10'
                >
                  <div className='mb-4 inline-flex rounded-xl bg-teal-100 p-3 dark:bg-teal-500/10'>
                    <Icon className='h-6 w-6 text-teal-600 dark:text-teal-400' />
                  </div>
                  <h3 className='mb-2 text-xl font-semibold text-gray-900 dark:text-white'>{feature.title}</h3>
                  <p className='text-gray-600 dark:text-gray-400'>{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className='border-t border-gray-200 bg-gradient-to-r from-teal-50 via-white to-cyan-50 px-4 py-16 dark:border-white/10 dark:from-teal-900/20 dark:via-black dark:to-cyan-900/20 md:px-6 md:py-24'>
        <div className='mx-auto max-w-4xl text-center'>
          <h2 className='mb-4 text-3xl font-bold text-gray-900 dark:text-white md:text-4xl'>
            Ready to Build with Midjourney?
          </h2>
          <p className='mb-8 text-lg text-gray-600 dark:text-gray-400'>
            Whether you're building the next creative tool or adding AI image generation to your app, 
            LegNext makes it simple.
          </p>
          <a
            href='https://legnext.ai'
            target='_blank'
            rel='noopener noreferrer'
            className='inline-flex items-center gap-2 rounded-full bg-gray-900 px-8 py-4 font-semibold text-white transition-all hover:bg-gray-800 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-100'
          >
            Explore LegNext API
            <ExternalLink className='h-5 w-5' />
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className='border-t border-gray-200 bg-gray-50 px-4 py-8 dark:border-white/10 dark:bg-black md:px-6'>
        <div className='mx-auto max-w-6xl text-center'>
          <p className='text-sm text-gray-500'>
            LegNext is a third-party service. JOMO is not affiliated with Midjourney or LegNext.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default LegNextPage;
