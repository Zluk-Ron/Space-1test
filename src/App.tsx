import { useRef, useEffect, useState, useCallback } from 'react';

interface Planet {
  name: string;
  nameEn: string;
  color: string;
  gradient: [string, string];
  radius: number;
  orbitRadius: number;
  speed: number;
  angle: number;
  diameter: string;
  distance: string;
  period: string;
  temp: string;
  type: string;
  hasRings?: boolean;
  screenX?: number;
  screenY?: number;
}

const initialPlanets: Planet[] = [
  {
    name: 'Меркурий', nameEn: 'Mercury', color: '#b5b5b5',
    gradient: ['#d4d4d4', '#8a8a8a'], radius: 4, orbitRadius: 60, speed: 4.15,
    angle: Math.random() * Math.PI * 2,
    diameter: '4 879 км', distance: '57.9 млн км', period: '88 дней',
    temp: 'от -180 до +430°C', type: 'Скалистая планета'
  },
  {
    name: 'Венера', nameEn: 'Venus', color: '#e8c56d',
    gradient: ['#f5d98a', '#c4943d'], radius: 7, orbitRadius: 95, speed: 1.62,
    angle: Math.random() * Math.PI * 2,
    diameter: '12 104 км', distance: '108.2 млн км', period: '225 дней',
    temp: '+462°C', type: 'Скалистая планета'
  },
  {
    name: 'Земля', nameEn: 'Earth', color: '#4da6ff',
    gradient: ['#6dbfff', '#2d7bc4'], radius: 7.5, orbitRadius: 135, speed: 1.0,
    angle: Math.random() * Math.PI * 2,
    diameter: '12 756 км', distance: '149.6 млн км', period: '365.25 дней',
    temp: 'от -89 до +57°C', type: 'Скалистая планета'
  },
  {
    name: 'Марс', nameEn: 'Mars', color: '#e07040',
    gradient: ['#f08050', '#b04020'], radius: 5.5, orbitRadius: 175, speed: 0.53,
    angle: Math.random() * Math.PI * 2,
    diameter: '6 792 км', distance: '227.9 млн км', period: '687 дней',
    temp: 'от -140 до +20°C', type: 'Скалистая планета'
  },
  {
    name: 'Юпитер', nameEn: 'Jupiter', color: '#d4a574',
    gradient: ['#e8c090', '#b08050'], radius: 18, orbitRadius: 240, speed: 0.084,
    angle: Math.random() * Math.PI * 2,
    diameter: '142 984 км', distance: '778.6 млн км', period: '11.86 лет',
    temp: '-110°C', type: 'Газовый гигант'
  },
  {
    name: 'Сатурн', nameEn: 'Saturn', color: '#e8d088',
    gradient: ['#f0e0a0', '#c0a050'], radius: 15, orbitRadius: 310, speed: 0.034,
    angle: Math.random() * Math.PI * 2,
    diameter: '120 536 км', distance: '1 433.5 млн км', period: '29.46 лет',
    temp: '-140°C', type: 'Газовый гигант', hasRings: true
  },
  {
    name: 'Уран', nameEn: 'Uranus', color: '#7ec8d4',
    gradient: ['#a0e0ec', '#5aa0b0'], radius: 11, orbitRadius: 370, speed: 0.012,
    angle: Math.random() * Math.PI * 2,
    diameter: '51 118 км', distance: '2 872.5 млн км', period: '84.01 лет',
    temp: '-195°C', type: 'Ледяной гигант'
  },
  {
    name: 'Нептун', nameEn: 'Neptune', color: '#4060e0',
    gradient: ['#5080ff', '#3040a0'], radius: 10, orbitRadius: 420, speed: 0.006,
    angle: Math.random() * Math.PI * 2,
    diameter: '49 528 км', distance: '4 495.1 млн км', period: '164.8 лет',
    temp: '-200°C', type: 'Ледяной гигант'
  }
];

interface Star {
  x: number;
  y: number;
  size: number;
  opacity: number;
  twinkleSpeed: number;
}

function hexToRgb(hex: string): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`
    : '255, 255, 255';
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const planetsRef = useRef<Planet[]>(initialPlanets.map(p => ({ ...p })));
  const starsRef = useRef<Star[]>([]);
  const animFrameRef = useRef<number>(0);
  const isPlayingRef = useRef(true);
  const speedRef = useRef(1);
  const showOrbitsRef = useRef(true);
  const showLabelsRef = useRef(true);
  const hoveredRef = useRef<Planet | null>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [showOrbits, setShowOrbits] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [selectedPlanet, setSelectedPlanet] = useState<Planet | null>(null);
  const [tooltip, setTooltip] = useState<{ name: string; x: number; y: number } | null>(null);

  const initStars = useCallback((w: number, h: number) => {
    const newStars: Star[] = [];
    for (let i = 0; i < 300; i++) {
      newStars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        size: Math.random() * 1.5 + 0.5,
        opacity: Math.random() * 0.8 + 0.2,
        twinkleSpeed: Math.random() * 0.02 + 0.005
      });
    }
    starsRef.current = newStars;
  }, []);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    showOrbitsRef.current = showOrbits;
  }, [showOrbits]);

  useEffect(() => {
    showLabelsRef.current = showLabels;
  }, [showLabels]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let centerX = width / 2;
    let centerY = height / 2;

    const resize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      centerX = width / 2;
      centerY = height / 2;
      initStars(width, height);
    };

    resize();
    window.addEventListener('resize', resize);

    const drawStars = (time: number) => {
      starsRef.current.forEach(star => {
        const twinkle = Math.sin(time * star.twinkleSpeed) * 0.3 + 0.7;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200, 220, 255, ${star.opacity * twinkle})`;
        ctx.fill();
      });
    };

    const drawSun = () => {
      const glowGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 80);
      glowGradient.addColorStop(0, 'rgba(255, 200, 50, 0.3)');
      glowGradient.addColorStop(0.5, 'rgba(255, 150, 20, 0.1)');
      glowGradient.addColorStop(1, 'rgba(255, 100, 0, 0)');
      ctx.beginPath();
      ctx.arc(centerX, centerY, 80, 0, Math.PI * 2);
      ctx.fillStyle = glowGradient;
      ctx.fill();

      const sunGradient = ctx.createRadialGradient(centerX - 5, centerY - 5, 0, centerX, centerY, 30);
      sunGradient.addColorStop(0, '#fff8e0');
      sunGradient.addColorStop(0.3, '#ffdd44');
      sunGradient.addColorStop(0.7, '#ffaa00');
      sunGradient.addColorStop(1, '#ff6600');
      ctx.beginPath();
      ctx.arc(centerX, centerY, 30, 0, Math.PI * 2);
      ctx.fillStyle = sunGradient;
      ctx.fill();

      ctx.save();
      ctx.shadowColor = '#ffaa00';
      ctx.shadowBlur = 40;
      ctx.beginPath();
      ctx.arc(centerX, centerY, 30, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 170, 0, 0.1)';
      ctx.fill();
      ctx.restore();
    };

    const drawOrbit = (radius: number) => {
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(60, 100, 180, 0.15)';
      ctx.lineWidth = 1;
      ctx.stroke();
    };

    const drawPlanet = (planet: Planet, time: number) => {
      const x = centerX + Math.cos(planet.angle) * planet.orbitRadius;
      const y = centerY + Math.sin(planet.angle) * planet.orbitRadius;
      planet.screenX = x;
      planet.screenY = y;

      const isHovered = hoveredRef.current === planet;
      if (isHovered) {
        ctx.beginPath();
        ctx.arc(x, y, planet.radius + 6, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${hexToRgb(planet.color)}, 0.3)`;
        ctx.fill();
      }

      const gradient = ctx.createRadialGradient(
        x - planet.radius * 0.3, y - planet.radius * 0.3, 0,
        x, y, planet.radius
      );
      gradient.addColorStop(0, planet.gradient[0]);
      gradient.addColorStop(1, planet.gradient[1]);

      ctx.beginPath();
      ctx.arc(x, y, planet.radius, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();

      if (planet.hasRings) {
        ctx.beginPath();
        ctx.ellipse(x, y, planet.radius * 2.2, planet.radius * 0.5, -0.3, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(210, 190, 140, 0.6)';
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(x, y, planet.radius * 1.8, planet.radius * 0.4, -0.3, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(190, 170, 120, 0.4)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      if (planet.name === 'Земля') {
        const moonAngle = time * 3;
        const moonX = x + Math.cos(moonAngle) * 14;
        const moonY = y + Math.sin(moonAngle) * 14;
        ctx.beginPath();
        ctx.arc(moonX, moonY, 2, 0, Math.PI * 2);
        ctx.fillStyle = '#ccc';
        ctx.fill();
      }

      if (showLabelsRef.current) {
        ctx.font = '11px Segoe UI, sans-serif';
        ctx.fillStyle = 'rgba(200, 220, 255, 0.7)';
        ctx.textAlign = 'center';
        ctx.fillText(planet.name, x, y - planet.radius - 8);
      }
    };

    const animate = (timestamp: number) => {
      ctx.clearRect(0, 0, width, height);

      const bgGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, Math.max(width, height) * 0.7);
      bgGradient.addColorStop(0, '#0a0a2e');
      bgGradient.addColorStop(0.5, '#050520');
      bgGradient.addColorStop(1, '#000008');
      ctx.fillStyle = bgGradient;
      ctx.fillRect(0, 0, width, height);

      drawStars(timestamp);

      if (showOrbitsRef.current) {
        planetsRef.current.forEach(planet => drawOrbit(planet.orbitRadius));
      }

      drawSun();

      planetsRef.current.forEach(planet => {
        if (isPlayingRef.current) {
          planet.angle += planet.speed * speedRef.current * 0.005;
        }
        drawPlanet(planet, timestamp * 0.001);
      });

      animFrameRef.current = requestAnimationFrame(animate);
    };

    animFrameRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animFrameRef.current);
    };
  }, [initStars]);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    let found: Planet | null = null;
    for (const planet of planetsRef.current) {
      if (planet.screenX === undefined || planet.screenY === undefined) continue;
      const dx = mouseX - planet.screenX;
      const dy = mouseY - planet.screenY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < planet.radius + 10) {
        found = planet;
        break;
      }
    }

    hoveredRef.current = found;
    canvas.style.cursor = found ? 'pointer' : 'default';

    if (found) {
      setTooltip({ name: found.name, x: e.clientX + 15, y: e.clientY - 10 });
    } else {
      setTooltip(null);
    }
  }, []);

  const handleClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    for (const planet of planetsRef.current) {
      if (planet.screenX === undefined || planet.screenY === undefined) continue;
      const dx = mouseX - planet.screenX;
      const dy = mouseY - planet.screenY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < planet.radius + 10) {
        setSelectedPlanet({ ...planet });
        return;
      }
    }
  }, []);

  const togglePlayPause = () => setIsPlaying(prev => !prev);
  const toggleOrbits = () => setShowOrbits(prev => !prev);
  const toggleLabels = () => setShowLabels(prev => !prev);

  const resetOrbits = () => {
    planetsRef.current.forEach(planet => {
      planet.angle = Math.random() * Math.PI * 2;
    });
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#000011] font-sans">
      <canvas
        ref={canvasRef}
        className="absolute inset-0"
        onMouseMove={handleMouseMove}
        onClick={handleClick}
      />

      {/* Title */}
      <div className="absolute top-5 left-5 z-10">
        <h1 className="text-xl font-light text-blue-100/90 tracking-wide">☀️ Солнечная Система</h1>
        <p className="text-xs text-blue-300/50 mt-1">Нажмите на планету для подробной информации</p>
      </div>

      {/* Info Panel */}
      <div
        className={`absolute top-5 right-5 w-80 bg-[#0a0f28]/90 backdrop-blur-xl rounded-2xl border border-blue-400/30 shadow-2xl shadow-blue-900/40 p-6 z-50 transition-transform duration-400 ${
          selectedPlanet ? 'translate-x-0' : 'translate-x-[400px]'
        }`}
      >
        {selectedPlanet && (
          <>
            <button
              onClick={() => setSelectedPlanet(null)}
              className="absolute top-3 right-4 text-blue-300/60 hover:text-white text-xl transition-colors"
            >
              ✕
            </button>
            <h2 className="text-2xl font-semibold flex items-center gap-3">
              <span
                className="inline-block w-8 h-8 rounded-full"
                style={{
                  background: `radial-gradient(circle at 30% 30%, ${selectedPlanet.gradient[0]}, ${selectedPlanet.gradient[1]})`
                }}
              />
              {selectedPlanet.name}
            </h2>
            <p className="text-xs text-blue-300/60 mt-1 mb-5">{selectedPlanet.type}</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-blue-900/20 rounded-xl p-3 border border-blue-500/15">
                <div className="text-[10px] text-blue-300/60 uppercase tracking-wider mb-1">Диаметр</div>
                <div className="text-base font-semibold text-white">{selectedPlanet.diameter}</div>
              </div>
              <div className="bg-blue-900/20 rounded-xl p-3 border border-blue-500/15">
                <div className="text-[10px] text-blue-300/60 uppercase tracking-wider mb-1">Расстояние</div>
                <div className="text-base font-semibold text-white">{selectedPlanet.distance}</div>
              </div>
              <div className="bg-blue-900/20 rounded-xl p-3 border border-blue-500/15">
                <div className="text-[10px] text-blue-300/60 uppercase tracking-wider mb-1">Орбит. период</div>
                <div className="text-base font-semibold text-white">{selectedPlanet.period}</div>
              </div>
              <div className="bg-blue-900/20 rounded-xl p-3 border border-blue-500/15">
                <div className="text-[10px] text-blue-300/60 uppercase tracking-wider mb-1">Температура</div>
                <div className="text-base font-semibold text-white">{selectedPlanet.temp}</div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Controls */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-4 bg-[#0a0f28]/85 backdrop-blur-lg px-6 py-3 rounded-full border border-blue-400/30 shadow-xl shadow-blue-900/30 z-50">
        <button
          onClick={togglePlayPause}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm transition-all border ${
            isPlaying
              ? 'bg-blue-600/30 border-blue-400/40 shadow-lg shadow-blue-500/20'
              : 'bg-blue-600/20 border-blue-400/30'
          } hover:bg-blue-500/40 hover:scale-105`}
        >
          <span>{isPlaying ? '⏸' : '▶'}</span>
          <span>{isPlaying ? 'Пауза' : 'Играть'}</span>
        </button>

        <button
          onClick={resetOrbits}
          className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm bg-blue-600/20 border border-blue-400/30 hover:bg-blue-500/40 hover:scale-105 transition-all"
        >
          ↺ Сброс
        </button>

        <div className="flex items-center gap-2">
          <label className="text-xs text-blue-300/80">Скорость:</label>
          <input
            type="range"
            min="0.1"
            max="5"
            step="0.1"
            value={speed}
            onChange={(e) => setSpeed(parseFloat(e.target.value))}
            className="w-24 h-1 appearance-none bg-blue-700/40 rounded-full outline-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-blue-500 [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:shadow-blue-500/50 [&::-webkit-slider-thumb]:cursor-pointer"
          />
          <span className="text-xs text-blue-400 min-w-[35px] text-center">{speed.toFixed(1)}x</span>
        </div>

        <button
          onClick={toggleOrbits}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm transition-all border ${
            showOrbits
              ? 'bg-blue-600/30 border-blue-400/40 shadow-lg shadow-blue-500/20'
              : 'bg-blue-600/20 border-blue-400/30'
          } hover:bg-blue-500/40 hover:scale-105`}
        >
          ◯ Орбиты
        </button>

        <button
          onClick={toggleLabels}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm transition-all border ${
            showLabels
              ? 'bg-blue-600/30 border-blue-400/40 shadow-lg shadow-blue-500/20'
              : 'bg-blue-600/20 border-blue-400/30'
          } hover:bg-blue-500/40 hover:scale-105`}
        >
          🏷 Названия
        </button>
      </div>

      {/* Tooltip */}
      {tooltip && (
        <div
          className="fixed bg-[#0a0f28]/90 backdrop-blur-md border border-blue-400/30 rounded-lg px-3 py-1.5 text-sm text-white pointer-events-none z-[200] transition-opacity"
          style={{ left: tooltip.x, top: tooltip.y }}
        >
          {tooltip.name}
        </div>
      )}
    </div>
  );
}
