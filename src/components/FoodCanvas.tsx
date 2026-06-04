import { useEffect, useRef } from 'react';

const EMOJIS = ['🍜', '🍔', '🍣', '🍕', '🥗', '🍱', '🍛', '🥘', '🍝', '🍤', '🧆', '🌮', '🥟', '🍲'];

interface Particle {
  x: number;
  y: number;
  emoji: string;
  size: number;
  speed: number;
  opacity: number;
  dx: number;
  wobble: number;
  wobbleSpeed: number;
}

export default function FoodCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    let animId: number;
    let t = 0;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const makeParticle = (startAtBottom = true): Particle => ({
      x: Math.random() * canvas.width,
      y: startAtBottom
        ? canvas.height + 40 + Math.random() * 200
        : Math.random() * canvas.height,
      emoji: EMOJIS[Math.floor(Math.random() * EMOJIS.length)],
      size: 18 + Math.random() * 14,
      speed: 0.25 + Math.random() * 0.35,
      opacity: 0.05 + Math.random() * 0.1,
      dx: (Math.random() - 0.5) * 0.4,
      wobble: Math.random() * Math.PI * 2,
      wobbleSpeed: 0.01 + Math.random() * 0.015,
    });

    const particles: Particle[] = Array.from({ length: 14 }, () => makeParticle(false));

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      t++;

      particles.forEach(p => {
        p.wobble += p.wobbleSpeed;
        ctx.globalAlpha = p.opacity;
        ctx.font = `${p.size}px serif`;
        ctx.fillText(p.emoji, p.x + Math.sin(p.wobble) * 6, p.y);
        p.y -= p.speed;
        p.x += p.dx;

        if (p.y < -60) {
          const next = makeParticle(true);
          Object.assign(p, next);
        }
      });

      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="food-canvas" />;
}
