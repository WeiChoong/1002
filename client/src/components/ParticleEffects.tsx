import { useEffect, useState } from "react";

interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  emoji?: string;
  type: 'circle' | 'emoji' | 'text';
  text?: string;
  rotation?: number;
  rotationSpeed?: number;
}

interface ParticleEffectsProps {
  trigger: boolean;
  x?: number;
  y?: number;
  color?: string;
  count?: number;
  type?: 'basic' | 'confetti' | 'food_celebration' | 'score_burst';
  foodEmoji?: string;
  scoreValue?: number;
}

export default function ParticleEffects({ 
  trigger, 
  x = 0, 
  y = 0, 
  color = "#FFA500", 
  count = 8,
  type = 'basic',
  foodEmoji = "🍜",
  scoreValue = 0
}: ParticleEffectsProps) {
  const [particles, setParticles] = useState<Particle[]>([]);

  const createParticles = () => {
    const newParticles: Particle[] = [];
    
    switch (type) {
      case 'confetti':
        // Multi-colored confetti explosion
        const confettiColors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8'];
        for (let i = 0; i < count; i++) {
          newParticles.push({
            id: Date.now() + i,
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 12,
            vy: (Math.random() - 0.5) * 12 - 4,
            life: 90,
            maxLife: 90,
            color: confettiColors[Math.floor(Math.random() * confettiColors.length)],
            size: Math.random() * 6 + 3,
            type: 'circle',
            rotation: Math.random() * 360,
            rotationSpeed: (Math.random() - 0.5) * 10
          });
        }
        break;
        
      case 'food_celebration':
        // Food emoji particles with bouncy physics
        for (let i = 0; i < count; i++) {
          newParticles.push({
            id: Date.now() + i,
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 10,
            vy: (Math.random() - 0.5) * 8 - 5,
            life: 120,
            maxLife: 120,
            color: '',
            size: Math.random() * 8 + 12,
            type: 'emoji',
            emoji: foodEmoji,
            rotation: 0,
            rotationSpeed: (Math.random() - 0.5) * 5
          });
        }
        break;
        
      case 'score_burst':
        // Score value text with upward floating motion
        newParticles.push({
          id: Date.now(),
          x: x,
          y: y,
          vx: 0,
          vy: -3,
          life: 180,
          maxLife: 180,
          color: '#FFD700',
          size: 20,
          type: 'text',
          text: `+${scoreValue}`,
          rotation: 0,
          rotationSpeed: 0
        });
        
        // Add some sparkles around the score
        for (let i = 0; i < 6; i++) {
          newParticles.push({
            id: Date.now() + i + 1000,
            x: x + (Math.random() - 0.5) * 40,
            y: y + (Math.random() - 0.5) * 40,
            vx: (Math.random() - 0.5) * 4,
            vy: (Math.random() - 0.5) * 4 - 1,
            life: 120,
            maxLife: 120,
            color: '#FFD700',
            size: Math.random() * 3 + 2,
            type: 'circle'
          });
        }
        break;
        
      default: // 'basic'
        for (let i = 0; i < count; i++) {
          newParticles.push({
            id: Date.now() + i,
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 8,
            vy: (Math.random() - 0.5) * 8 - 2,
            life: 60,
            maxLife: 60,
            color: color,
            size: Math.random() * 4 + 2,
            type: 'circle'
          });
        }
        break;
    }
    
    return newParticles;
  };

  useEffect(() => {
    if (!trigger) return;
    
    const newParticles = createParticles();
    setParticles(prev => [...prev, ...newParticles]);
  }, [trigger, x, y, color, count, type, foodEmoji, scoreValue]);

  useEffect(() => {
    if (particles.length === 0) return;

    const interval = setInterval(() => {
      setParticles(prev => 
        prev
          .map(particle => {
            let newVy = particle.vy;
            
            // Apply different physics based on particle type
            if (particle.type === 'text') {
              // Score text floats upward with gentle deceleration
              newVy = particle.vy * 0.98;
            } else if (particle.type === 'emoji') {
              // Food emojis have stronger gravity and bounce
              newVy = particle.vy + 0.3;
            } else {
              // Regular particles have normal gravity
              newVy = particle.vy + 0.2;
            }
            
            return {
              ...particle,
              x: particle.x + particle.vx,
              y: particle.y + newVy,
              vy: newVy,
              life: particle.life - 1,
              size: particle.type === 'text' 
                ? particle.size // Text keeps constant size
                : Math.max(0, particle.size * (particle.life / particle.maxLife)),
              rotation: particle.rotation ? particle.rotation + (particle.rotationSpeed || 0) : 0
            };
          })
          .filter(particle => particle.life > 0)
      );
    }, 16); // ~60fps

    return () => clearInterval(interval);
  }, [particles.length]);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {particles.map(particle => {
        const opacity = particle.life / particle.maxLife;
        const transform = `translate(-50%, -50%) rotate(${particle.rotation || 0}deg)`;
        
        if (particle.type === 'emoji') {
          return (
            <div
              key={particle.id}
              className="absolute select-none"
              style={{
                left: `${particle.x}px`,
                top: `${particle.y}px`,
                fontSize: `${particle.size}px`,
                opacity,
                transform,
                filter: `drop-shadow(0 0 4px rgba(0,0,0,0.3))`
              }}
            >
              {particle.emoji}
            </div>
          );
        } else if (particle.type === 'text') {
          return (
            <div
              key={particle.id}
              className="absolute select-none font-bold"
              style={{
                left: `${particle.x}px`,
                top: `${particle.y}px`,
                fontSize: `${particle.size}px`,
                color: particle.color,
                opacity,
                transform,
                textShadow: '2px 2px 4px rgba(0,0,0,0.5)',
                fontFamily: 'Arial, sans-serif'
              }}
            >
              {particle.text}
            </div>
          );
        } else {
          // Regular circle particles
          return (
            <div
              key={particle.id}
              className="absolute rounded-full"
              style={{
                left: `${particle.x}px`,
                top: `${particle.y}px`,
                width: `${particle.size}px`,
                height: `${particle.size}px`,
                backgroundColor: particle.color,
                opacity,
                transform,
                boxShadow: `0 0 ${particle.size}px ${particle.color}40`
              }}
            />
          );
        }
      })}
    </div>
  );
}