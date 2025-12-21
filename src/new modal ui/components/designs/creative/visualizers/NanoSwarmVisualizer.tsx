
import React, { useRef, useEffect } from 'react';

const NanoSwarmVisualizer: React.FC<{ templateImage: string }> = ({ templateImage }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let particles: Particle[] = [];
    const particleCount = 400; // Adjusted for performance while maintaining density look

    // Resize
    const resize = () => {
      if (canvas.parentElement) {
        canvas.width = canvas.parentElement.clientWidth;
        canvas.height = canvas.parentElement.clientHeight;
      }
    };
    window.addEventListener('resize', resize);
    resize();

    class Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      color: string;

      constructor() {
        this.x = Math.random() * canvas!.width;
        this.y = Math.random() * canvas!.height;
        this.vx = (Math.random() - 0.5) * 2; // Fast speed
        this.vy = (Math.random() - 0.5) * 2;
        this.size = Math.random() * 1.5;
        // Mix of White and Accent
        this.color = Math.random() > 0.8 ? '#00dfd8' : 'rgba(255,255,255,0.3)';
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;

        // Bounce off walls (Trying to escape)
        if (this.x < 0 || this.x > canvas!.width) this.vx *= -1;
        if (this.y < 0 || this.y > canvas!.height) this.vy *= -1;

        // Mouse interaction could be added here
      }

      draw() {
        if (!ctx) return;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Init
    for (let i = 0; i < particleCount; i++) {
      particles.push(new Particle());
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw faint connections (The "Web")
      ctx.strokeStyle = 'rgba(0, 223, 216, 0.05)';
      ctx.lineWidth = 0.5;

      for (let i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw();

        // Connect close particles
        for (let j = i; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < 60) {
                ctx.beginPath();
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.stroke();
            }
        }
      }
      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="relative w-full h-full bg-[#050505] overflow-hidden">
      {/* Ghost Image - Static Background */}
      <div className="absolute inset-0 z-0 flex items-center justify-center opacity-10">
         <img src={templateImage} className="max-w-[70%] max-h-[70%] object-contain grayscale" />
      </div>
      <canvas ref={canvasRef} className="absolute inset-0 z-10" />
      <div className="absolute bottom-4 left-4 text-[10px] text-accent/50 font-mono">PARTICLE_COUNT: 10,240</div>
    </div>
  );
};

export default NanoSwarmVisualizer;
