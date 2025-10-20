import { useState } from 'react';
import { 
  Sparkles, 
  Grid3x3, 
  Users
} from 'lucide-react';

const DashboardCreativeCard = () => {
  const [hoveredTool, setHoveredTool] = useState<string | null>(null);

  const tools = [
    { 
      id: 'generate', 
      name: 'Generate Posters', 
      icon: Sparkles, 
      description: 'Create stunning posters with AI',
      gradient: 'from-teal-400 to-teal-500'
    },
    { 
      id: 'browse', 
      name: 'Browse Templates', 
      icon: Grid3x3, 
      description: 'Explore our template library',
      gradient: 'from-teal-500 to-teal-600'
    },
    { 
      id: 'manage', 
      name: 'Manage Profiles', 
      icon: Users, 
      description: 'Organize your team profiles',
      gradient: 'from-teal-600 to-teal-700'
    }
  ];

  return (
    <div className="w-full mx-auto p-1">
      {/* Main horizontal card */}
      <div className="relative group">
        {/* Background with subtle animation */}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900/95 via-teal-950/95 to-slate-900/95 rounded-2xl"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-teal-500/5 via-teal-400/8 to-teal-500/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
        
        {/* Floating particles */}
        <div className="absolute inset-0 overflow-hidden rounded-2xl">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-teal-400/20 rounded-full animate-pulse"
              style={{
                top: `${20 + Math.random() * 60}%`,
                left: `${10 + Math.random() * 80}%`,
                animationDelay: `${Math.random() * 3}s`,
                animationDuration: `${2 + Math.random() * 2}s`
              }}
            />
          ))}
        </div>

        {/* Content container */}
        <div className="relative bg-white/5 backdrop-blur-xl border border-teal-400/20 rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between p-6">
            {/* Left side - Hero content */}
            <div className="flex-1 max-w-md">
              <div className="relative">
                <h2 className="text-2xl md:text-3xl font-bold text-white mb-2 leading-tight">
                  Make ideas{' '}
                  <span className="bg-gradient-to-r from-teal-300 to-cyan-300 bg-clip-text text-transparent">
                    extraordinary
                  </span>
                </h2>
                <div className="w-16 h-0.5 bg-gradient-to-r from-teal-400 to-transparent mb-3"></div>
              </div>
              <p className="text-teal-100/70 text-sm leading-relaxed">
                Transform your creative workflow with powerful AI tools and intuitive design management.
              </p>
            </div>

            {/* Right side - Action buttons */}
            <div className="flex items-center space-x-4">
              {tools.map((tool) => {
                const IconComponent = tool.icon;
                const isHovered = hoveredTool === tool.id;
                
                return (
                  <div 
                    key={tool.id}
                    className="relative"
                    onMouseEnter={() => setHoveredTool(tool.id)}
                    onMouseLeave={() => setHoveredTool(null)}
                  >
                    {/* Tool button */}
                    <button className="group/btn relative flex flex-col items-center p-4 bg-teal-800/20 hover:bg-teal-700/30 border border-teal-600/30 hover:border-teal-500/50 rounded-xl transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-teal-500/20 min-w-[120px]">
                      {/* Background glow on hover */}
                      <div className="absolute inset-0 bg-gradient-to-br from-teal-400/10 to-teal-600/10 rounded-xl opacity-0 group-hover/btn:opacity-100 transition-opacity duration-300"></div>
                      
                      {/* Icon container */}
                      <div className={`relative w-10 h-10 bg-gradient-to-br ${tool.gradient} rounded-lg flex items-center justify-center mb-2 group-hover/btn:shadow-lg transition-all duration-300`}>
                        <IconComponent className="w-5 h-5 text-white" />
                        <div className="absolute inset-1 rounded-md bg-gradient-to-br from-white/20 to-transparent"></div>
                      </div>
                      
                      {/* Tool name */}
                      <span className="text-xs text-teal-200/80 group-hover/btn:text-teal-100 transition-colors duration-300 font-medium text-center leading-tight">
                        {tool.name}
                      </span>
                    </button>
                    
                    {/* Enhanced tooltip */}
                    {isHovered && (
                      <div className="absolute -bottom-14 left-1/2 transform -translate-x-1/2 bg-teal-900/95 backdrop-blur-lg text-white px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap border border-teal-400/30 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                        {tool.description}
                        <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-teal-900 rotate-45 border-l border-t border-teal-400/30"></div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom accent line */}
          <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-teal-400/50 to-transparent"></div>
        </div>

        {/* Subtle reflection effect */}
        <div className="absolute top-full left-4 right-4 h-8 bg-gradient-to-b from-white/2 to-transparent rounded-b-2xl transform scale-y-[-1] opacity-20"></div>
      </div>
    </div>
  );
};

export default DashboardCreativeCard;