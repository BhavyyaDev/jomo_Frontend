import { useState } from 'react';
import { Sparkles, Grid3x3, Users } from 'lucide-react';

const DashboardCreativeCard = () => {
  const [hoveredTool, setHoveredTool] = useState<string | null>(null);

  const tools = [
    {
      id: 'generate',
      name: 'Generate Posters',
      icon: Sparkles,
      description: 'Create stunning posters with AI',
      gradient: 'from-teal-400 to-teal-500',
    },
    {
      id: 'browse',
      name: 'Browse Templates',
      icon: Grid3x3,
      description: 'Explore our template library',
      gradient: 'from-teal-500 to-teal-600',
    },
    {
      id: 'manage',
      name: 'Manage Profiles',
      icon: Users,
      description: 'Organize your team profiles',
      gradient: 'from-teal-600 to-teal-700',
    },
  ];

  return (
    <div className='mx-auto w-full p-1'>
      {/* Main horizontal card */}
      <div className='group relative'>
        {/* Background with subtle animation */}
        <div className='absolute inset-0 rounded-2xl bg-gradient-to-r from-slate-900/95 via-teal-950/95 to-slate-900/95'></div>
        <div className='via-teal-400/8 absolute inset-0 rounded-2xl bg-gradient-to-r from-teal-500/5 to-teal-500/5 opacity-0 transition-opacity duration-700 group-hover:opacity-100'></div>

        {/* Floating particles */}
        <div className='absolute inset-0 overflow-hidden rounded-2xl'>
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className='absolute h-1 w-1 animate-pulse rounded-full bg-teal-400/20'
              style={{
                top: `${20 + Math.random() * 60}%`,
                left: `${10 + Math.random() * 80}%`,
                animationDelay: `${Math.random() * 3}s`,
                animationDuration: `${2 + Math.random() * 2}s`,
              }}
            />
          ))}
        </div>

        {/* Content container */}
        <div className='relative overflow-hidden rounded-2xl border border-teal-400/20 bg-white/5 backdrop-blur-xl'>
          <div className='flex items-center justify-between p-6'>
            {/* Left side - Hero content */}
            <div className='max-w-md flex-1'>
              <div className='relative'>
                <h2 className='mb-2 text-2xl font-bold leading-tight text-white md:text-3xl'>
                  Make ideas{' '}
                  <span className='bg-gradient-to-r from-teal-300 to-cyan-300 bg-clip-text text-transparent'>
                    extraordinary
                  </span>
                </h2>
                <div className='mb-3 h-0.5 w-16 bg-gradient-to-r from-teal-400 to-transparent'></div>
              </div>
              <p className='text-sm leading-relaxed text-teal-100/70'>
                Transform your creative workflow with powerful AI tools and
                intuitive design management.
              </p>
            </div>

            {/* Right side - Action buttons */}
            <div className='flex items-center space-x-4'>
              {tools.map(tool => {
                const IconComponent = tool.icon;
                const isHovered = hoveredTool === tool.id;

                return (
                  <div
                    key={tool.id}
                    className='relative'
                    onMouseEnter={() => setHoveredTool(tool.id)}
                    onMouseLeave={() => setHoveredTool(null)}
                  >
                    {/* Tool button */}
                    <button className='group/btn relative flex min-w-[120px] flex-col items-center rounded-xl border border-teal-600/30 bg-teal-800/20 p-4 transition-all duration-300 hover:scale-105 hover:border-teal-500/50 hover:bg-teal-700/30 hover:shadow-lg hover:shadow-teal-500/20'>
                      {/* Background glow on hover */}
                      <div className='absolute inset-0 rounded-xl bg-gradient-to-br from-teal-400/10 to-teal-600/10 opacity-0 transition-opacity duration-300 group-hover/btn:opacity-100'></div>

                      {/* Icon container */}
                      <div
                        className={`relative h-10 w-10 bg-gradient-to-br ${tool.gradient} mb-2 flex items-center justify-center rounded-lg transition-all duration-300 group-hover/btn:shadow-lg`}
                      >
                        <IconComponent className='h-5 w-5 text-white' />
                        <div className='absolute inset-1 rounded-md bg-gradient-to-br from-white/20 to-transparent'></div>
                      </div>

                      {/* Tool name */}
                      <span className='text-center text-xs font-medium leading-tight text-teal-200/80 transition-colors duration-300 group-hover/btn:text-teal-100'>
                        {tool.name}
                      </span>
                    </button>

                    {/* Enhanced tooltip */}
                    {isHovered && (
                      <div className='absolute -bottom-14 left-1/2 z-50 -translate-x-1/2 transform whitespace-nowrap rounded-lg border border-teal-400/30 bg-teal-900/95 px-3 py-2 text-xs font-medium text-white backdrop-blur-lg duration-200 animate-in fade-in slide-in-from-top-2'>
                        {tool.description}
                        <div className='absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 transform border-l border-t border-teal-400/30 bg-teal-900'></div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom accent line */}
          <div className='absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-teal-400/50 to-transparent'></div>
        </div>

        {/* Subtle reflection effect */}
        <div className='from-white/2 absolute left-4 right-4 top-full h-8 scale-y-[-1] transform rounded-b-2xl bg-gradient-to-b to-transparent opacity-20'></div>
      </div>
    </div>
  );
};

export default DashboardCreativeCard;
