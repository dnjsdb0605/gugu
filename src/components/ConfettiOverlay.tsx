import { useEffect, useRef } from 'react';

interface ConfettiOverlayProps {
  active?: boolean;
}

type ParticleShape = 'rect' | 'circle' | 'star';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
  tiltAngle: number;
  tiltSpeed: number;
  alpha: number;
  decay: number;
  gravity: number;
  drag: number;
  shape: ParticleShape;
}

const BRIGHT_COLORS = [
  '#FACC15', // 밝은 노랑
  '#FB923C', // 주황
  '#F43F5E', // 핑크 레드
  '#38BDF8', // 하늘색
  '#34D399', // 민트 초록
  '#A78BFA', // 연보라
  '#F472B6', // 밝은 분홍
];

function drawStar(
  ctx: CanvasRenderingContext2D,
  radius: number
) {
  const spikes = 5;
  const innerRadius = radius * 0.48;
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? radius : innerRadius;
    const angle = (i * Math.PI) / spikes - Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}

export function ConfettiOverlay({ active = true }: ConfettiOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const particles: Particle[] = [];
    const shapes: ParticleShape[] = ['rect', 'rect', 'circle', 'star'];

    const spawnFireworkBurst = (originX: number, originY: number, count: number) => {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
        const speed = 4 + Math.random() * 9.5;
        particles.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (2 + Math.random() * 2.5),
          size: 6 + Math.random() * 7,
          color: BRIGHT_COLORS[Math.floor(Math.random() * BRIGHT_COLORS.length)],
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.22,
          tiltAngle: Math.random() * Math.PI * 2,
          tiltSpeed: 0.08 + Math.random() * 0.14,
          alpha: 1,
          decay: 0.0045 + Math.random() * 0.004,
          gravity: 0.16 + Math.random() * 0.06,
          drag: 0.982,
          shape: shapes[Math.floor(Math.random() * shapes.length)],
        });
      }
    };

    const spawnSideCannon = (fromLeft: boolean, count: number) => {
      const originX = fromLeft ? width * 0.05 : width * 0.95;
      const originY = height * 0.72;
      for (let i = 0; i < count; i++) {
        const baseAngle = fromLeft ? -Math.PI / 3.2 : -Math.PI + Math.PI / 3.2;
        const angle = baseAngle + (Math.random() - 0.5) * 0.55;
        const speed = 10 + Math.random() * 8;
        particles.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 6 + Math.random() * 7,
          color: BRIGHT_COLORS[Math.floor(Math.random() * BRIGHT_COLORS.length)],
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.25,
          tiltAngle: Math.random() * Math.PI * 2,
          tiltSpeed: 0.1 + Math.random() * 0.14,
          alpha: 1,
          decay: 0.005 + Math.random() * 0.0035,
          gravity: 0.22,
          drag: 0.985,
          shape: shapes[Math.floor(Math.random() * shapes.length)],
        });
      }
    };

    let animationId = 0;
    let isRunning = false;
    let lastTime = performance.now();

    const startLoop = () => {
      if (isRunning) return;
      isRunning = true;
      lastTime = performance.now();
      animationId = window.requestAnimationFrame(animate);
    };

    const animate = (now: number) => {
      const dt = Math.min((now - lastTime) / 16.67, 2.2);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.vx *= Math.pow(p.drag, dt);
        p.vy *= Math.pow(p.drag, dt);
        p.vy += p.gravity * dt;
        p.x += p.vx * dt + Math.sin(p.tiltAngle) * 0.7;
        p.y += p.vy * dt;
        p.rotation += p.rotationSpeed * dt;
        p.tiltAngle += p.tiltSpeed * dt;
        p.alpha -= p.decay * dt;

        if (p.alpha <= 0.02 || p.y > height + 40) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;

        const scaleY = Math.cos(p.tiltAngle);
        if (p.shape === 'rect') {
          ctx.scale(1, Math.max(0.25, Math.abs(scaleY)));
          ctx.fillRect(-p.size * 0.65, -p.size * 0.35, p.size * 1.3, p.size * 0.7);
        } else if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.48, 0, Math.PI * 2);
          ctx.fill();
        } else {
          drawStar(ctx, p.size * 0.75);
        }

        ctx.restore();
      }

      if (particles.length > 0) {
        animationId = window.requestAnimationFrame(animate);
      } else {
        isRunning = false;
        ctx.clearRect(0, 0, width, height);
      }
    };

    // 10문제 완료 축하 폭죽 릴레이 발사
    spawnSideCannon(true, 45);
    spawnSideCannon(false, 45);
    spawnFireworkBurst(width * 0.5, height * 0.28, 52);
    startLoop();

    const timers: number[] = [
      window.setTimeout(() => {
        spawnFireworkBurst(width * 0.25, height * 0.24, 44);
        startLoop();
      }, 380),
      window.setTimeout(() => {
        spawnFireworkBurst(width * 0.75, height * 0.24, 44);
        startLoop();
      }, 740),
      window.setTimeout(() => {
        spawnFireworkBurst(width * 0.5, height * 0.2, 56);
        startLoop();
      }, 1150),
    ];

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      window.cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
    };
  }, [active]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-50 pointer-events-none"
    />
  );
}
