import React, { useState, useEffect, useRef } from "react";
import { 
  Send, 
  Trash2, 
  Bot, 
  User, 
  Sparkles, 
  Copy, 
  Check, 
  Volume2, 
  VolumeX, 
  MessageSquare, 
  RotateCcw,
  Clock,
  Brain,
  ShieldCheck,
  Image,
  X,
  Plus,
  Menu,
  History,
  BarChart3,
  LineChart,
  PieChart,
  Presentation,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  Maximize2,
  Minimize2,
  Download,
  RefreshCw,
  Sliders,
  Layout,
  Eye
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface MessageAttachment {
  name: string;
  mimeType: string;
  data: string; // Base64 representation without data: prefix
  url?: string; // local preview URL
}

interface Message {
  id: string;
  role: "user" | "model";
  content: string;
  timestamp: string;
  attachments?: MessageAttachment[];
}

interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  createdAt: string;
}

// --- VISUAL AUTOMATION WIDGETS ---

interface ChartDataPoint {
  name: string;
  value: number;
  color?: string;
}

interface InteractiveChartProps {
  data: ChartDataPoint[];
  title?: string;
  xAxisLabel?: string;
  yAxisLabel?: string;
  initialType?: "bar" | "line" | "pie" | "area";
  key?: any;
}

function InteractiveChart({ data, title, xAxisLabel, yAxisLabel, initialType = "bar" }: InteractiveChartProps) {
  const [chartType, setChartType] = useState<"bar" | "line" | "pie" | "area">(initialType);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (!data || data.length === 0) {
    return (
      <div className="p-4 bg-slate-100 rounded-xl text-center text-xs text-slate-500">
        Sin datos disponibles para el gráfico.
      </div>
    );
  }

  const values = data.map(d => d.value);
  const maxVal = Math.max(...values, 10) * 1.1;
  const minVal = Math.min(...values, 0);

  const svgWidth = 540;
  const svgHeight = 280;
  const paddingLeft = 50;
  const paddingRight = 20;
  const paddingTop = 30;
  const paddingBottom = 45;

  const chartWidth = svgWidth - paddingLeft - paddingRight;
  const chartHeight = svgHeight - paddingTop - paddingBottom;

  const getX = (index: number) => {
    return paddingLeft + (index / (data.length - 1 || 1)) * chartWidth;
  };
  
  const getY = (value: number) => {
    const range = maxVal - minVal;
    const ratio = (value - minVal) / range;
    return svgHeight - paddingBottom - ratio * chartHeight;
  };

  const linePath = data.map((d, i) => `${i === 0 ? "M" : "L"} ${getX(i)} ${getY(d.value)}`).join(" ");
  const areaPath = `${linePath} L ${getX(data.length - 1)} ${getY(minVal)} L ${getX(0)} ${getY(minVal)} Z`;

  const totalValue = values.reduce((sum, v) => sum + Math.max(0, v), 0) || 1;
  let accumulatedAngle = 0;

  return (
    <div className="bg-slate-900 text-slate-100 p-5 rounded-2xl border border-slate-800 shadow-xl my-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h4 className="text-sm font-bold text-slate-200 tracking-wide flex items-center gap-2 select-none">
            <BarChart3 className="w-4 h-4 text-indigo-400" />
            {title || "Análisis de Datos"}
          </h4>
          {xAxisLabel && <p className="text-[10px] text-slate-500 select-none">{xAxisLabel} vs {yAxisLabel || "Valores"}</p>}
        </div>

        <div className="flex bg-slate-800 p-0.5 rounded-lg border border-slate-700/60 self-start select-none">
          {(["bar", "line", "area", "pie"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setChartType(t)}
              className={`text-[11px] font-medium px-2.5 py-1 rounded-md transition-all cursor-pointer capitalize ${
                chartType === t 
                  ? "bg-indigo-600 text-white shadow-xs" 
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {t === "bar" ? "Barra" : t === "line" ? "Línea" : t === "area" ? "Área" : "Donut"}
            </button>
          ))}
        </div>
      </div>

      <div className="relative w-full overflow-x-auto">
        <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full min-w-[340px] h-auto select-none">
          <defs>
            <linearGradient id="chartAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.00" />
            </linearGradient>
            <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#4f46e5" />
            </linearGradient>
          </defs>

          {chartType !== "pie" && (
            <>
              {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
                const yVal = minVal + ratio * (maxVal - minVal);
                const yPos = getY(yVal);
                return (
                  <g key={idx}>
                    <line 
                      x1={paddingLeft} 
                      y1={yPos} 
                      x2={svgWidth - paddingRight} 
                      y2={yPos} 
                      stroke="#1e293b" 
                      strokeWidth="1" 
                      strokeDasharray="4 4" 
                    />
                    <text 
                      x={paddingLeft - 8} 
                      y={yPos + 4} 
                      fill="#64748b" 
                      fontSize="9" 
                      textAnchor="end" 
                      className="font-mono"
                    >
                      {Math.round(yVal)}
                    </text>
                  </g>
                );
              })}

              {data.map((d, i) => {
                const xPos = getX(i);
                return (
                  <g key={i}>
                    <text 
                      x={xPos} 
                      y={svgHeight - paddingBottom + 16} 
                      fill="#64748b" 
                      fontSize="9.5" 
                      textAnchor="middle"
                      className="font-medium"
                    >
                      {d.name.length > 8 ? d.name.substring(0, 8) + ".." : d.name}
                    </text>
                  </g>
                );
              })}

              <line 
                x1={paddingLeft} 
                y1={getY(minVal)} 
                x2={svgWidth - paddingRight} 
                y2={getY(minVal)} 
                stroke="#334155" 
                strokeWidth="1.5" 
              />
              <line 
                x1={paddingLeft} 
                y1={paddingTop} 
                x2={paddingLeft} 
                y2={svgHeight - paddingBottom} 
                stroke="#334155" 
                strokeWidth="1.5" 
              />
            </>
          )}

          {chartType === "area" && (
            <>
              <path d={areaPath} fill="url(#chartAreaGrad)" />
              <path d={linePath} fill="none" stroke="#6366f1" strokeWidth="2.5" />
            </>
          )}

          {chartType === "line" && (
            <path d={linePath} fill="none" stroke="#6366f1" strokeWidth="2.5" />
          )}

          {(chartType === "line" || chartType === "area") && data.map((d, i) => {
            const x = getX(i);
            const y = getY(d.value);
            const isHovered = hoveredIdx === i;
            return (
              <g key={i}>
                <circle 
                  cx={x} 
                  cy={y} 
                  r={isHovered ? 7 : 4} 
                  fill={isHovered ? "#818cf8" : "#4f46e5"} 
                  stroke="#ffffff" 
                  strokeWidth="1.5"
                  className="transition-all duration-150 cursor-pointer"
                  onMouseEnter={() => setHoveredIdx(i)}
                  onMouseLeave={() => setHoveredIdx(null)}
                />
              </g>
            );
          })}

          {chartType === "bar" && data.map((d, i) => {
            const x = getX(i);
            const y = getY(d.value);
            const barWidth = Math.max(16, Math.min(32, (chartWidth / data.length) * 0.4));
            const xPos = x - barWidth / 2;
            const barHeight = getY(minVal) - y;
            const isHovered = hoveredIdx === i;

            return (
              <rect
                key={i}
                x={xPos}
                y={y}
                width={barWidth}
                height={Math.max(2, barHeight)}
                rx="3"
                fill={isHovered ? "#818cf8" : "url(#barGrad)"}
                className="transition-all duration-150 cursor-pointer"
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
              />
            );
          })}

          {chartType === "pie" && (() => {
            const centerX = svgWidth / 2 - 60;
            const centerY = svgHeight / 2;
            const radius = 80;
            const innerRadius = 50;

            const colors = [
              "#6366f1", "#10b981", "#f43f5e", "#f59e0b", "#06b6d4", "#a855f7", "#ec4899", "#8b5cf6"
            ];

            return data.map((d, i) => {
              const val = Math.max(0, d.value);
              const percentage = val / totalValue;
              const angleRange = percentage * 360;
              const startAngle = accumulatedAngle;
              const endAngle = startAngle + angleRange;
              accumulatedAngle = endAngle;

              if (val === 0) return null;

              const polarToCartesian = (cx: number, cy: number, r: number, angle: number) => {
                const radians = ((angle - 90) * Math.PI) / 180.0;
                return {
                  x: cx + r * Math.cos(radians),
                  y: cy + r * Math.sin(radians),
                };
              };

              const p1 = polarToCartesian(centerX, centerY, radius, startAngle);
              const p2 = polarToCartesian(centerX, centerY, radius, endAngle);
              const p3 = polarToCartesian(centerX, centerY, innerRadius, endAngle);
              const p4 = polarToCartesian(centerX, centerY, innerRadius, startAngle);

              const largeArcFlag = angleRange > 180 ? 1 : 0;
              const sectorColor = d.color || colors[i % colors.length];
              const isHovered = hoveredIdx === i;

              const pathD = `
                M ${p1.x} ${p1.y}
                A ${radius} ${radius} 0 ${largeArcFlag} 1 ${p2.x} ${p2.y}
                L ${p3.x} ${p3.y}
                A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 0 ${p4.x} ${p4.y}
                Z
              `;

              return (
                <path
                  key={i}
                  d={pathD}
                  fill={sectorColor}
                  opacity={isHovered ? 1.0 : 0.85}
                  stroke="#0f172a"
                  strokeWidth="2"
                  className="transition-all duration-150 cursor-pointer"
                  onMouseEnter={() => setHoveredIdx(i)}
                  onMouseLeave={() => setHoveredIdx(null)}
                />
              );
            });
          })()}

          {chartType === "pie" && (
            <g transform={`translate(${svgWidth / 2 + 50}, 45)`}>
              {data.map((d, i) => {
                const colors = [
                  "#6366f1", "#10b981", "#f43f5e", "#f59e0b", "#06b6d4", "#a855f7", "#ec4899", "#8b5cf6"
                ];
                const sectorColor = d.color || colors[i % colors.length];
                const isHovered = hoveredIdx === i;

                return (
                  <g 
                    key={i} 
                    transform={`translate(0, ${i * 22})`} 
                    className="cursor-pointer" 
                    onMouseEnter={() => setHoveredIdx(i)} 
                    onMouseLeave={() => setHoveredIdx(null)}
                  >
                    <rect width="12" height="12" rx="3" fill={sectorColor} />
                    <text 
                      x="20" 
                      y="10" 
                      fill={isHovered ? "#ffffff" : "#94a3b8"} 
                      fontSize="11" 
                      fontWeight={isHovered ? "bold" : "normal"}
                    >
                      {d.name} ({Math.round((Math.max(0, d.value) / totalValue) * 100)}%)
                    </text>
                  </g>
                );
              })}
            </g>
          )}
        </svg>

        <div className="mt-3 flex items-center justify-between bg-slate-800/50 rounded-xl px-4 py-2 border border-slate-800 font-sans text-xs">
          {hoveredIdx !== null ? (
            <div className="flex items-center justify-between w-full">
              <span className="text-slate-400 font-medium">Elemento seleccionado:</span>
              <span className="font-bold text-indigo-400">
                {data[hoveredIdx].name}: {data[hoveredIdx].value}
              </span>
            </div>
          ) : (
            <span className="text-slate-500 italic">Pasa el cursor sobre los datos para ver detalles interactivos</span>
          )}
        </div>
      </div>
    </div>
  );
}

interface Slide {
  title: string;
  bullets: string[];
  theme?: "indigo" | "slate" | "emerald" | "coral";
}

interface PresentationData {
  title: string;
  slides: Slide[];
}

interface PresentationViewerProps {
  data: PresentationData;
  key?: any;
}

function PresentationViewer({ data }: PresentationViewerProps) {
  const [current, setCurrent] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  const slides = data.slides || [];
  const total = slides.length;

  useEffect(() => {
    let interval: any = null;
    let progressInterval: any = null;

    if (isPlaying && total > 0) {
      setProgress(0);
      progressInterval = setInterval(() => {
        setProgress(p => {
          if (p >= 100) return 0;
          return p + 2;
        });
      }, 100);

      interval = setInterval(() => {
        setCurrent(c => (c + 1) % total);
      }, 5000);
    }

    return () => {
      clearInterval(interval);
      clearInterval(progressInterval);
    };
  }, [isPlaying, total]);

  if (total === 0) {
    return (
      <div className="p-4 bg-slate-100 rounded-xl text-center text-xs text-slate-500">
        Presentación vacía.
      </div>
    );
  }

  const slide = slides[current];
  const theme = slide.theme || "indigo";

  const themeClasses = {
    indigo: "bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-900 text-white border-indigo-500/30",
    slate: "bg-gradient-to-br from-slate-900 via-neutral-900 to-slate-950 text-white border-slate-700/50",
    emerald: "bg-gradient-to-br from-teal-950 via-slate-900 to-emerald-950 text-white border-emerald-500/30",
    coral: "bg-gradient-to-br from-rose-950 via-neutral-900 to-amber-950 text-white border-rose-500/30",
  }[theme];

  const handlePrev = () => {
    setIsPlaying(false);
    setCurrent(c => (c === 0 ? total - 1 : c - 1));
  };

  const handleNext = () => {
    setIsPlaying(false);
    setCurrent(c => (c === total - 1 ? 0 : c + 1));
  };

  const slideContent = (isFull: boolean) => (
    <div className={`flex flex-col h-full justify-between p-6 sm:p-8 ${isFull ? "p-12 sm:p-20" : ""}`}>
      <div className="flex justify-between items-center border-b border-white/10 pb-4 mb-4 select-none">
        <span className="text-[10px] font-mono tracking-widest text-indigo-400 uppercase font-bold">
          {data.title || "Presentación"}
        </span>
        <span className="text-xs font-mono text-slate-400">
          Slide {current + 1} de {total}
        </span>
      </div>

      <div className="flex-1 flex flex-col justify-center my-6">
        <h3 className={`font-display font-extrabold tracking-tight text-white mb-6 leading-tight ${
          isFull ? "text-4xl sm:text-5xl" : "text-2xl sm:text-3xl"
        }`}>
          {slide.title}
        </h3>
        
        <ul className="space-y-4">
          {slide.bullets && slide.bullets.map((b, bIdx) => (
            <motion.li 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: bIdx * 0.1 }}
              key={bIdx} 
              className={`flex items-start gap-3 text-slate-200 leading-relaxed ${
                isFull ? "text-lg sm:text-xl" : "text-sm sm:text-[15px]"
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 mt-2 shrink-0 shadow-sm shadow-indigo-400" />
              <span className="select-text">{b}</span>
            </motion.li>
          ))}
        </ul>
      </div>

      {isPlaying && (
        <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden mb-2">
          <div className="h-full bg-indigo-500 transition-all duration-100 ease-linear" style={{ width: `${progress}%` }} />
        </div>
      )}

      <div className="flex justify-between items-center text-slate-400 text-[10px] font-mono mt-4 border-t border-white/5 pt-3 select-none">
        <span>Automatizado por Jair • Inteligencia Artificial</span>
        <span>{new Date().toLocaleDateString()}</span>
      </div>
    </div>
  );

  return (
    <>
      <div className={`my-4 flex flex-col border rounded-2xl overflow-hidden shadow-xl transition-all ${themeClasses}`}>
        <div className="h-80 relative overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
              className="absolute inset-0 h-full w-full"
            >
              {slideContent(false)}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="bg-black/40 px-4 py-3 border-t border-white/10 flex items-center justify-between gap-4 select-none">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              title={isPlaying ? "Pausar reproducción" : "Iniciar reproducción automática (5s)"}
            >
              {isPlaying ? <Pause className="w-4 h-4 text-amber-400" /> : <Play className="w-4 h-4" />}
            </button>
            <span className="text-[10px] font-mono text-slate-400 hidden sm:inline">
              {isPlaying ? "Autoplay activado" : "Autoplay pausado"}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handlePrev}
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              title="Anterior"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-mono text-white font-medium">
              {current + 1} / {total}
            </span>
            <button
              onClick={handleNext}
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              title="Siguiente"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={() => setIsFullscreen(true)}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-medium"
            title="Pantalla completa"
          >
            <Maximize2 className="w-4 h-4" />
            <span className="hidden sm:inline">Pantalla Completa</span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isFullscreen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`fixed inset-0 z-50 flex flex-col justify-between ${themeClasses}`}
          >
            <div className="p-6 border-b border-white/10 flex items-center justify-between bg-black/20 backdrop-blur-xs select-none">
              <div className="flex items-center gap-3">
                <Presentation className="w-5 h-5 text-indigo-400" />
                <span className="font-extrabold text-lg tracking-wide text-white">{data.title}</span>
              </div>
              <button
                onClick={() => setIsFullscreen(false)}
                className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                title="Salir de pantalla completa"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 flex items-center justify-center relative px-4">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                  className="max-w-4xl w-full"
                >
                  {slideContent(true)}
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="p-6 border-t border-white/10 bg-black/40 backdrop-blur-xs flex items-center justify-center gap-6 select-none">
              <button
                onClick={handlePrev}
                className="p-3 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <span className="text-lg font-mono text-white font-bold px-4">
                {current + 1} / {total}
              </span>
              <button
                onClick={handleNext}
                className="p-3 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

interface AIImageCardProps {
  prompt: string;
  title?: string;
  key?: any;
}

function AIImageCard({ prompt, title }: AIImageCardProps) {
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1000000));
  const [loading, setLoading] = useState(true);
  const [stages, setStages] = useState("Iniciando generación...");
  
  const imageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=1024&height=1024&nologo=true&seed=${seed}`;

  useEffect(() => {
    setLoading(true);
    let stageIndex = 0;
    const stagePhrases = [
      "Interpretando el concepto...",
      "Dibujando composición primaria...",
      "Añadiendo paleta de colores...",
      "Focalizando iluminación cinemática...",
      "Mejorando detalles en alta definición (8K)...",
      "Listo para mostrar!"
    ];

    setStages(stagePhrases[0]);

    const interval = setInterval(() => {
      stageIndex++;
      if (stageIndex < stagePhrases.length - 1) {
        setStages(stagePhrases[stageIndex]);
      }
    }, 1500);

    return () => clearInterval(interval);
  }, [seed]);

  const handleRegenerate = () => {
    setSeed(Math.floor(Math.random() * 1000000));
  };

  const handleDownload = async () => {
    try {
      const res = await fetch(imageUrl);
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = `${title?.toLowerCase().replace(/\s+/g, "-") || "generado-jair"}-${seed}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch (e) {
      window.open(imageUrl, "_blank");
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl my-4">
      <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/60 select-none">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4.5 h-4.5 text-amber-400 animate-pulse" />
          <h4 className="text-sm font-bold text-slate-200 truncate">{title || "Imagen de IA por Jair"}</h4>
        </div>
        <span className="text-[10px] font-mono bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded border border-indigo-500/20 font-bold uppercase">
          AI Generated
        </span>
      </div>

      <div className="relative aspect-square w-full bg-slate-950 flex items-center justify-center">
        <img
          src={imageUrl}
          alt={prompt}
          className={`w-full h-full object-cover transition-opacity duration-500 ${loading ? "opacity-0 absolute" : "opacity-100"}`}
          onLoad={() => setLoading(false)}
        />

        {loading && (
          <div className="absolute inset-0 flex flex-col justify-center items-center p-6 text-center select-none bg-slate-950">
            <div className="relative w-16 h-16 mb-5">
              <div className="absolute inset-0 border-4 border-indigo-500/10 rounded-full" />
              <div className="absolute inset-0 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
              <Sparkles className="w-6 h-6 text-indigo-400 absolute inset-0 m-auto animate-pulse" />
            </div>
            
            <p className="text-sm font-semibold text-slate-200 tracking-wide animate-pulse">
              {stages}
            </p>
            <p className="text-[10px] text-slate-500 max-w-xs mt-2 line-clamp-2">
              &ldquo;{prompt}&rdquo;
            </p>
          </div>
        )}
      </div>

      <div className="p-4 bg-slate-900 border-t border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 select-none">
        <p className="text-[11px] text-slate-400 italic max-w-sm font-sans line-clamp-1 truncate">
          {prompt}
        </p>

        <div className="flex gap-2 shrink-0">
          <button
            onClick={handleRegenerate}
            disabled={loading}
            className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 text-xs font-semibold px-3 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 rounded-lg transition-colors cursor-pointer"
            title="Generar otra versión diferente"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            Regenerar
          </button>
          
          <button
            onClick={handleDownload}
            disabled={loading}
            className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 text-xs font-bold px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white rounded-lg transition-colors cursor-pointer"
            title="Descargar imagen en alta definición"
          >
            <Download className="w-3.5 h-3.5" />
            Descargar
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(false);
  const [currentlySpeakingId, setCurrentlySpeakingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [currentUtcTime, setCurrentUtcTime] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [selectedImage, setSelectedImage] = useState<{ name: string; mimeType: string; data: string; url: string } | null>(null);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Suggested prompts
  const suggestions = [
    {
      title: "Automatizar Gráficos",
      desc: "Genera un gráfico interactivo de ventas trimestrales.",
      prompt: "Genera un gráfico interactivo con datos de ventas trimestrales para nuestro nuevo producto de tecnología, incluyendo categorías de hardware, software y servicios.",
    },
    {
      title: "Crear Presentación",
      desc: "Prepara una presentación de diapositivas sobre el futuro de IA.",
      prompt: "Crea una presentación ejecutiva de 4 diapositivas sobre el impacto futuro de la inteligencia artificial y el procesamiento en tiempo real.",
    },
    {
      title: "Diseñar Imagen",
      desc: "Genera una imagen artística del guardián digital Jair.",
      prompt: "Genera una imagen cinemática en alta resolución de un guardián digital inteligente de neón llamado Jair en una metrópolis futurista.",
    },
    {
      title: "Consejo de Jair",
      desc: "Dame un consejo sabio y motivador para hoy.",
      prompt: "Hola Jair, dame un consejo sabio y motivador para empezar el día con el pie derecho y máxima productividad.",
    },
  ];

  // Initialize Speech Synthesis and Load Chat Sessions from LocalStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      synthRef.current = window.speechSynthesis;
      
      const savedSessions = localStorage.getItem("jair_chat_sessions");
      if (savedSessions) {
        try {
          const parsed = JSON.parse(savedSessions);
          setSessions(parsed);
          if (parsed.length > 0) {
            setActiveSessionId(parsed[0].id);
            setMessages(parsed[0].messages);
          }
        } catch (e) {
          console.error("Error parsing saved sessions:", e);
        }
      }
    }

    // Keep dynamic UTC Clock
    const updateTime = () => {
      const now = new Date();
      setCurrentUtcTime(now.toUTCString());
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  // Sync specified messages array with sessions list and localStorage (strip giant base64 data to prevent QuotaExceededError)
  const syncMessagesToSession = (sessionId: string, updatedMsgs: Message[]) => {
    setSessions(all => {
      const simplifiedMsgs = updatedMsgs.map(m => ({
        ...m,
        attachments: m.attachments?.map(att => ({
          name: att.name,
          mimeType: att.mimeType,
          data: att.data.length < 1500000 ? att.data : ""
        }))
      }));

      const updated = all.map(s => s.id === sessionId ? { ...s, messages: simplifiedMsgs } : s);
      try {
        localStorage.setItem("jair_chat_sessions", JSON.stringify(updated));
      } catch (e) {
        console.error("Local storage quota limit hit while syncing sessions:", e);
      }
      return updated;
    });
  };

  // Select a previous conversation session
  const handleSelectSession = (sessionId: string) => {
    stopSpeaking();
    setError(null);
    const found = sessions.find(s => s.id === sessionId);
    if (found) {
      setActiveSessionId(sessionId);
      setMessages(found.messages);
    }
    // Close sidebar on mobile after selection
    setIsSidebarOpen(false);
  };

  // Start a completely fresh chat
  const handleNewChat = () => {
    stopSpeaking();
    setError(null);
    setActiveSessionId(null);
    setMessages([]);
    setIsSidebarOpen(false);
  };

  // Delete an individual past session
  const handleDeleteSession = (sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent selection
    stopSpeaking();
    
    const updated = sessions.filter(s => s.id !== sessionId);
    setSessions(updated);
    localStorage.setItem("jair_chat_sessions", JSON.stringify(updated));

    if (activeSessionId === sessionId) {
      if (updated.length > 0) {
        setActiveSessionId(updated[0].id);
        setMessages(updated[0].messages);
      } else {
        handleNewChat();
      }
    }
  };

  // Delete all conversations (borrar historial)
  const handleClearAllSessions = () => {
    stopSpeaking();
    setSessions([]);
    localStorage.removeItem("jair_chat_sessions");
    handleNewChat();
  };

  // Handle Image input selection
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Por favor, selecciona una imagen válida (PNG, JPG, WEBP).");
      return;
    }

    const imageUrl = URL.createObjectURL(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64data = reader.result as string;
      const base64Raw = base64data.split(",")[1];
      setSelectedImage({
        name: file.name,
        mimeType: file.type,
        data: base64Raw,
        url: imageUrl
      });
    };
    reader.readAsDataURL(file);
  };

  // Scroll to bottom on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isGenerating]);

  // Stop talking when unmounting or starting a new query
  const stopSpeaking = () => {
    if (synthRef.current) {
      synthRef.current.cancel();
    }
    setCurrentlySpeakingId(null);
  };

  // Text-To-Speech reader
  const speakText = (text: string, messageId: string) => {
    if (!synthRef.current) return;

    if (currentlySpeakingId === messageId) {
      stopSpeaking();
      return;
    }

    stopSpeaking();

    // Clean markdown before speaking
    const cleanText = text
      .replace(/[\#\*`_\-]/g, " ")
      .replace(/```[\s\S]*?```/g, " [Bloque de código omitido] ")
      .trim();

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = "es-ES";
    
    // Attempt to select a high quality Spanish voice if available
    const voices = synthRef.current.getVoices();
    const esVoice = voices.find(v => v.lang.startsWith("es") && v.name.includes("Google")) || 
                    voices.find(v => v.lang.startsWith("es"));
    if (esVoice) utterance.voice = esVoice;

    utterance.onend = () => {
      setCurrentlySpeakingId(null);
    };

    utterance.onerror = () => {
      setCurrentlySpeakingId(null);
    };

    utteranceRef.current = utterance;
    setCurrentlySpeakingId(messageId);
    synthRef.current.speak(utterance);
  };

  // Copy text helper
  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Handle Form Submission / Chat API connection
  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || input).trim();
    
    // Check if we have anything to send
    if (!text && !selectedImage) return;

    stopSpeaking();
    setError(null);
    setInput("");

    // Package any active attachments
    const currentAttachments: MessageAttachment[] = [];
    if (selectedImage) {
      currentAttachments.push({
        name: selectedImage.name,
        mimeType: selectedImage.mimeType,
        data: selectedImage.data,
        url: selectedImage.url
      });
      setSelectedImage(null);
    }

    let finalContent = text;
    if (!finalContent) {
      const hasImage = currentAttachments.some(att => att.mimeType.startsWith("image/"));
      if (hasImage) {
        finalContent = "Analiza esta imagen y responde detalladamente.";
      }
    }

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: finalContent,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      attachments: currentAttachments,
    };

    let currentSessionId = activeSessionId;
    let updatedMessages = [...messages, userMessage];

    if (!currentSessionId) {
      currentSessionId = crypto.randomUUID();
      const firstMessageText = finalContent || "Nueva conversación";
      const truncatedTitle = firstMessageText.length > 25 ? firstMessageText.substring(0, 25) + "..." : firstMessageText;
      
      const newSession: ChatSession = {
        id: currentSessionId,
        title: truncatedTitle,
        messages: [userMessage],
        createdAt: new Date().toLocaleDateString([], { day: 'numeric', month: 'short' })
      };
      
      const updatedSessions = [newSession, ...sessions];
      setActiveSessionId(currentSessionId);
      setSessions(updatedSessions);
      setMessages([userMessage]);
      localStorage.setItem("jair_chat_sessions", JSON.stringify(updatedSessions));
    } else {
      setMessages(updatedMessages);
      const updatedSessions = sessions.map(s => s.id === currentSessionId ? { ...s, messages: updatedMessages } : s);
      setSessions(updatedSessions);
      localStorage.setItem("jair_chat_sessions", JSON.stringify(updatedSessions));
    }

    setIsGenerating(true);

    // Add placeholder model response that will be populated via SSE stream
    const modelMessageId = crypto.randomUUID();
    const modelPlaceholder: Message = {
      id: modelMessageId,
      role: "model",
      content: "",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages(prev => {
      const next = [...prev, modelPlaceholder];
      if (currentSessionId) syncMessagesToSession(currentSessionId, next);
      return next;
    });

    try {
      // Send history to backend (with attachments mapped for the API)
      const payload = {
        messages: updatedMessages.map(m => ({
          role: m.role,
          content: m.content,
          attachments: m.attachments?.map(att => ({
            mimeType: att.mimeType,
            data: att.data
          }))
        }))
      };

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "No se pudo obtener respuesta del servidor.");
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder("utf-8");
      if (!reader) throw new Error("La transmisión en tiempo real no pudo iniciarse.");

      let accumulatedResponse = "";
      let partialChunk = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunkStr = decoder.decode(value, { stream: true });
        const lines = (partialChunk + chunkStr).split("\n");
        partialChunk = lines.pop() || "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed) continue;

          if (trimmed.startsWith("data: ")) {
            const dataContent = trimmed.substring(6);
            if (dataContent === "[DONE]") {
              break;
            }

            try {
              const parsed = JSON.parse(dataContent);
              if (parsed.error) {
                throw new Error(parsed.error);
              }
              if (parsed.text) {
                accumulatedResponse += parsed.text;
                // Update the model message content in real time
                setMessages(prev => {
                  const next = prev.map(m => m.id === modelMessageId ? { ...m, content: accumulatedResponse } : m);
                  if (currentSessionId) syncMessagesToSession(currentSessionId, next);
                  return next;
                });
              }
            } catch (err: any) {
              console.error("Error parsing JSON line:", err);
              if (err.message && err.message !== "Unexpected end of JSON input") {
                throw err;
              }
            }
          }
        }
      }

      // If voice enabled, speak the newly received complete response
      if (isVoiceEnabled) {
        speakText(accumulatedResponse, modelMessageId);
      }

    } catch (err: any) {
      console.error("Error sending message:", err);
      setError(err.message || "Ocurrió un problema de red. Intenta nuevamente.");
      // Remove placeholder model message if it stayed empty
      setMessages(prev => {
        const next = prev.filter(m => m.id !== modelMessageId || m.content !== "");
        if (currentSessionId) syncMessagesToSession(currentSessionId, next);
        return next;
      });
    } finally {
      setIsGenerating(false);
      // Focus back to input
      inputRef.current?.focus();
    }
  };

  // Erase complete conversation
  const handleClearChat = () => {
    stopSpeaking();
    setMessages([]);
    setError(null);
    if (activeSessionId) {
      syncMessagesToSession(activeSessionId, []);
    }
  };

  // Parse and render content with elegant, custom markdown highlights
  const renderMessageContent = (text: string, id: string) => {
    if (!text) {
      return (
        <div className="flex space-x-1.5 py-2 items-center">
          <span className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: '0ms' }} />
          <span className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: '150ms' }} />
          <span className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>
      );
    }

    // Split text by codeblocks (delimited by ```)
    const blocks = text.split("```");

    return blocks.map((block, index) => {
      // If index is odd, this is a code block
      if (index % 2 !== 0) {
        // Extract language if specified on the first line
        const lines = block.split("\n");
        let language = "code";
        let codeContent = block;

        if (lines.length > 0 && lines[0].trim().length < 15 && !lines[0].includes(" ") && lines[0].trim() !== "") {
          language = lines[0].trim();
          codeContent = lines.slice(1).join("\n");
        }

        // Intercept special visualization automation languages
        const trimmedLang = language.trim().toLowerCase();
        if (trimmedLang === "json-chart" || trimmedLang === "chart") {
          try {
            const parsed = JSON.parse(codeContent.trim());
            return (
              <InteractiveChart
                key={index}
                data={parsed.data}
                title={parsed.title}
                xAxisLabel={parsed.xAxisLabel}
                yAxisLabel={parsed.yAxisLabel}
                initialType={parsed.type}
              />
            );
          } catch (e) {
            // during streaming, the json might be incomplete, let's fall back to default rendering
          }
        } else if (trimmedLang === "json-slides" || trimmedLang === "slides") {
          try {
            const parsed = JSON.parse(codeContent.trim());
            return <PresentationViewer key={index} data={parsed} />;
          } catch (e) {
            // streaming fallback
          }
        } else if (trimmedLang === "json-image" || trimmedLang === "image") {
          try {
            const parsed = JSON.parse(codeContent.trim());
            return <AIImageCard key={index} prompt={parsed.prompt} title={parsed.title} />;
          } catch (e) {
            // streaming fallback
          }
        }

        return (
          <div key={index} className="my-3 rounded-lg overflow-hidden border border-neutral-700 bg-neutral-900 text-neutral-100 shadow-lg">
            <div className="flex items-center justify-between px-4 py-1.5 bg-neutral-800 text-xs font-mono text-neutral-400 border-b border-neutral-700 select-none">
              <span>{language.toUpperCase()}</span>
              <button 
                onClick={() => copyToClipboard(codeContent.trim(), `${id}-code-${index}`)}
                className="flex items-center gap-1 hover:text-white transition-colors cursor-pointer"
              >
                {copiedId === `${id}-code-${index}` ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400 font-medium">Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copiar código</span>
                  </>
                )}
              </button>
            </div>
            <pre className="p-4 overflow-x-auto font-mono text-sm leading-relaxed text-indigo-200">
              <code>{codeContent.trim()}</code>
            </pre>
          </div>
        );
      }

      // Standard text / inline markdown rendering
      const lines = block.split("\n");
      return (
        <div key={index} className="space-y-2 text-neutral-800 leading-relaxed text-[15px]">
          {lines.map((line, lineIdx) => {
            const trimmed = line.trim();

            // Headings
            if (trimmed.startsWith("### ")) {
              return (
                <h3 key={lineIdx} className="font-display font-bold text-lg text-neutral-900 pt-3 pb-1 select-text">
                  {trimmed.replace("### ", "")}
                </h3>
              );
            }
            if (trimmed.startsWith("## ")) {
              return (
                <h2 key={lineIdx} className="font-display font-bold text-xl text-neutral-900 pt-4 pb-1 border-b border-neutral-100 select-text">
                  {trimmed.replace("## ", "")}
                </h2>
              );
            }

            // Bullet lists
            if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
              const listContent = trimmed.substring(2);
              return (
                <ul key={lineIdx} className="list-disc pl-5 my-1 text-neutral-700 select-text">
                  <li>{parseInlineMarkdown(listContent)}</li>
                </ul>
              );
            }

            // Standard Paragraph
            if (trimmed === "") return <div key={lineIdx} className="h-2" />;

            return (
              <p key={lineIdx} className="select-text">
                {parseInlineMarkdown(line)}
              </p>
            );
          })}
        </div>
      );
    });
  };

  // Helper to parse inline bold `**` and inline code `` ` ``
  const parseInlineMarkdown = (text: string) => {
    // 1. Bold pattern `**text**`
    // 2. Inline code pattern `` `code` ``
    const parts = [];
    let currentIdx = 0;

    // A simple regex matching **...** or `...`
    const regex = /(\*\*.*?\*\*|`.*?`)/g;
    let match;

    while ((match = regex.exec(text)) !== null) {
      const matchIdx = match.index;
      
      // Append text before match
      if (matchIdx > currentIdx) {
        parts.push(text.substring(currentIdx, matchIdx));
      }

      const matchText = match[0];
      if (matchText.startsWith("**") && matchText.endsWith("**")) {
        parts.push(
          <strong key={matchIdx} className="font-semibold text-neutral-900">
            {matchText.substring(2, matchText.length - 2)}
          </strong>
        );
      } else if (matchText.startsWith("`") && matchText.endsWith("`")) {
        parts.push(
          <code key={matchIdx} className="px-1.5 py-0.5 bg-neutral-100 text-rose-600 rounded font-mono text-xs border border-neutral-200">
            {matchText.substring(1, matchText.length - 1)}
          </code>
        );
      }

      currentIdx = regex.lastIndex;
    }

    if (currentIdx < text.length) {
      parts.push(text.substring(currentIdx));
    }

    return parts.length > 0 ? parts : text;
  };

  // Keyboard shortcut to submit on Enter without Shift
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col antialiased">
      {/* Header Bar */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200/80 px-4 py-3 shadow-xs">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Hamburger menu for mobile sidebar toggling */}
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-indigo-600 transition-colors"
              title="Abrir historial"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="relative">
              <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-100">
                <Bot className="w-5.5 h-5.5" />
              </div>
              <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display font-bold text-lg text-slate-900 tracking-tight">Chatbot Jair</h1>
                <span className="text-[10px] font-medium bg-indigo-50 text-indigo-600 px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                  Real-time
                </span>
              </div>
              <p className="text-xs text-slate-500 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
                Disponible y listo para responder lo que sea
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* UTC Clock for visual prestige */}
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-400 bg-slate-100 px-2.5 py-1 rounded-md font-mono select-none">
              <Clock className="w-3.5 h-3.5" />
              <span>{currentUtcTime ? currentUtcTime.substring(17, 25) + " UTC" : "..."}</span>
            </div>

            {/* Read-Aloud Vocal Toggle */}
            <button
              onClick={() => {
                if (isVoiceEnabled) stopSpeaking();
                setIsVoiceEnabled(!isVoiceEnabled);
              }}
              title={isVoiceEnabled ? "Desactivar lectura por voz" : "Activar lectura por voz"}
              className={`p-2 rounded-lg border transition-all cursor-pointer ${
                isVoiceEnabled 
                  ? "bg-indigo-50 text-indigo-600 border-indigo-200 shadow-inner" 
                  : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
              }`}
            >
              {isVoiceEnabled ? <Volume2 className="w-4.5 h-4.5" /> : <VolumeX className="w-4.5 h-4.5" />}
            </button>

            {/* Clear Conversation */}
            {messages.length > 0 && (
              <button
                onClick={handleClearChat}
                title="Limpiar conversación actual"
                className="p-2 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-100 transition-all cursor-pointer"
              >
                <Trash2 className="w-4.5 h-4.5" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Workspace Frame with Sidebar */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto overflow-hidden relative">
        {/* Mobile Sidebar backdrop */}
        <AnimatePresence>
          {isSidebarOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSidebarOpen(false)}
              className="lg:hidden fixed inset-0 z-40 bg-black/50"
            />
          )}
        </AnimatePresence>

        {/* Sidebar Panel (Desktop and Mobile drawer) */}
        <div className={`
          fixed lg:static inset-y-0 left-0 z-50 lg:z-0
          w-64 bg-slate-900 text-slate-100 flex flex-col border-r border-slate-800
          transition-transform duration-300 transform
          ${isSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}>
          {/* Sidebar Header */}
          <div className="p-4 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-indigo-400" />
              <span className="font-semibold text-sm tracking-wide text-slate-200">Historial de Chats</span>
            </div>
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="lg:hidden p-1 rounded hover:bg-slate-800 text-slate-400"
              title="Cerrar historial"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* New Chat Action */}
          <div className="p-3">
            <button
              onClick={handleNewChat}
              className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 px-4 rounded-xl shadow-xs transition-colors cursor-pointer text-sm"
            >
              <Plus className="w-4 h-4" />
              Nuevo chat
            </button>
          </div>

          {/* Session List */}
          <div className="flex-1 overflow-y-auto px-2 py-1 space-y-1 custom-scrollbar">
            {sessions.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-500 italic">
                No hay chats guardados
              </div>
            ) : (
              sessions.map((sess) => {
                const isActive = sess.id === activeSessionId;
                return (
                  <div
                    key={sess.id}
                    onClick={() => handleSelectSession(sess.id)}
                    className={`group relative flex items-center justify-between p-2.5 rounded-xl cursor-pointer transition-all ${
                      isActive 
                        ? "bg-slate-800 text-white font-medium" 
                        : "hover:bg-slate-800/40 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 pr-6">
                      <MessageSquare className={`w-4 h-4 shrink-0 ${isActive ? "text-indigo-400" : "text-slate-500"}`} />
                      <div className="truncate text-xs">
                        <p className="truncate">{sess.title}</p>
                        <p className="text-[9px] text-slate-500 mt-0.5">{sess.createdAt}</p>
                      </div>
                    </div>
                    
                    {/* Delete Session Button */}
                    <button
                      onClick={(e) => handleDeleteSession(sess.id, e)}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-slate-700 text-slate-500 hover:text-rose-400 transition-all cursor-pointer"
                      title="Borrar chat"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })
            )}
          </div>

          {/* Sidebar Footer with delete all */}
          {sessions.length > 0 && (
            <div className="p-3 border-t border-slate-800">
              <button
                onClick={handleClearAllSessions}
                className="w-full flex items-center justify-center gap-1.5 text-xs text-slate-400 hover:text-rose-400 py-2 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Borrar historial completo
              </button>
            </div>
          )}
        </div>

        {/* Right Chat Workspace Panel */}
        <div className="flex-1 flex flex-col p-4 sm:p-6 overflow-hidden">
          {/* Chat Log Window */}
          <div className="flex-1 bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden flex flex-col">
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 custom-scrollbar">
              <AnimatePresence initial={false}>
                {messages.length === 0 ? (
                  // Welcome / Empty State Page
                  <motion.div 
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="h-full flex flex-col justify-center items-center text-center py-10 max-w-xl mx-auto"
                  >
                    <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center mb-4 border border-indigo-100 shadow-sm">
                      <Sparkles className="w-8 h-8 text-indigo-600 animate-pulse" />
                    </div>
                    
                    <h2 className="font-display font-bold text-2xl text-slate-900 tracking-tight mb-2">
                      ¡Hola! Soy Jair, tu asistente en tiempo real
                    </h2>
                    <p className="text-sm text-slate-500 leading-relaxed mb-8">
                      Estoy capacitado con tecnología de vanguardia para dar respuesta inmediata a cualquier cosa. Puedes preguntarme teorías complejas, ideas creativas, chistes, corrección de código, o planificar actividades.
                    </p>

                    <div className="w-full text-left">
                      <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                        <Brain className="w-4 h-4 text-indigo-500" />
                        Sugerencias de inicio rápido:
                      </h3>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        {suggestions.map((item, idx) => (
                          <button
                            key={idx}
                            onClick={() => {
                              setInput(item.prompt);
                              handleSendMessage(item.prompt);
                            }}
                            className="p-3.5 rounded-xl border border-slate-200 bg-white hover:bg-indigo-50/40 hover:border-indigo-200 text-left transition-all group shadow-2xs hover:shadow-sm cursor-pointer"
                          >
                            <h4 className="text-xs font-bold text-slate-900 group-hover:text-indigo-700 transition-colors">
                              {item.title}
                            </h4>
                            <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                              {item.desc}
                            </p>
                          </button>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  // Loaded conversation messages
                  <div className="space-y-6">
                    {messages.map((msg) => (
                      <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex gap-3 sm:gap-4 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                      >
                        {/* Avatar for Model */}
                        {msg.role === "model" && (
                          <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-sm shadow-indigo-100 select-none">
                            <Bot className="w-4.5 h-4.5" />
                          </div>
                        )}

                        {/* Bubble Body */}
                        <div className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3.5 shadow-2xs flex flex-col ${
                          msg.role === "user"
                            ? "bg-indigo-600 text-white rounded-br-none"
                            : "bg-slate-50 border border-slate-200/60 text-slate-800 rounded-bl-none"
                        }`}>
                          
                          {/* Message content text */}
                          <div className="break-words">
                            {msg.role === "user" ? (
                              <p className="whitespace-pre-wrap leading-relaxed text-[15px] select-text">{msg.content}</p>
                            ) : (
                              renderMessageContent(msg.content, msg.id)
                            )}
                          </div>

                          {/* Render attachments if present */}
                          {msg.attachments && msg.attachments.length > 0 && (
                            <div className="mt-3.5 space-y-2.5">
                              {msg.attachments.map((att, attIdx) => {
                                const isImage = att.mimeType.startsWith("image/");
                                const dataUrl = att.url || `data:${att.mimeType};base64,${att.data}`;
                                
                                if (isImage) {
                                  return (
                                    <div key={attIdx} className="relative rounded-lg overflow-hidden border border-slate-200/50 bg-black/5 max-w-sm">
                                      <img 
                                        src={dataUrl} 
                                        alt={att.name || "Imagen"} 
                                        className="max-h-56 w-full object-cover rounded-lg"
                                      />
                                    </div>
                                  );
                                }
                                
                                return null;
                              })}
                            </div>
                          )}

                          {/* Bubble footer bar (Timestamp & Utilities) */}
                          <div className={`flex items-center gap-3 mt-2 text-[10px] font-medium select-none ${
                            msg.role === "user" ? "text-indigo-200 self-end" : "text-slate-400 self-start border-t border-slate-100 pt-1.5 w-full justify-between"
                          }`}>
                            <span className="flex items-center gap-1">
                              {msg.role === "user" ? <User className="w-3 h-3" /> : <Bot className="w-3 h-3" />}
                              {msg.timestamp}
                            </span>

                            {msg.role === "model" && msg.content && (
                              <div className="flex items-center gap-2">
                                {/* Voice reading button */}
                                <button
                                  onClick={() => speakText(msg.content, msg.id)}
                                  title={currentlySpeakingId === msg.id ? "Detener voz" : "Escuchar respuesta"}
                                  className={`p-1 rounded transition-colors cursor-pointer ${
                                    currentlySpeakingId === msg.id ? "bg-indigo-100 text-indigo-700" : "hover:bg-slate-200 text-slate-500"
                                  }`}
                                >
                                  <Volume2 className="w-3.5 h-3.5" />
                                </button>

                                {/* Copy message button */}
                                <button
                                  onClick={() => copyToClipboard(msg.content, msg.id)}
                                  title="Copiar respuesta"
                                  className="p-1 rounded hover:bg-slate-200 text-slate-500 transition-colors cursor-pointer"
                                >
                                  {copiedId === msg.id ? (
                                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                                  ) : (
                                    <Copy className="w-3.5 h-3.5" />
                                  )}
                                </button>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Avatar for User */}
                        {msg.role === "user" && (
                          <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center shrink-0 shadow-xs select-none">
                            <User className="w-4.5 h-4.5" />
                          </div>
                        )}
                      </motion.div>
                    ))}

                    {/* Error Banner inside chat log */}
                    {error && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex flex-col gap-1.5"
                      >
                        <div className="flex items-center gap-2 font-semibold">
                          <span className="w-2 h-2 rounded-full bg-rose-500 inline-block animate-pulse" />
                          No se pudo generar respuesta
                        </div>
                        <p className="text-rose-700 font-mono text-xs select-text">{error}</p>
                        <button
                          onClick={() => handleSendMessage(messages[messages.length - 1]?.role === "user" ? messages[messages.length - 1].content : undefined)}
                          className="mt-1 flex items-center gap-1 self-start font-medium text-indigo-600 hover:text-indigo-700 bg-white border border-slate-200 rounded px-2.5 py-1 text-xs shadow-3xs cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" /> Reintentar
                        </button>
                      </motion.div>
                    )}
                  </div>
                )}
              </AnimatePresence>
              <div ref={chatEndRef} />
            </div>

            {/* Input Bottom Bar Area */}
            <div className="bg-slate-50/50 border-t border-slate-200/80 p-4">
              
              {/* Active Attachment Previews */}
              {selectedImage && (
                <div className="max-w-3xl mx-auto mb-3.5 p-3 bg-slate-100/80 rounded-xl border border-slate-200/60 flex flex-wrap gap-3 items-center justify-between">
                  {/* Image preview */}
                  <div className="relative flex items-center gap-3 bg-white pr-3.5 pl-2 py-1.5 rounded-lg border border-slate-200 max-w-xs shadow-3xs">
                    <img 
                      src={selectedImage.url} 
                      alt="Vista previa" 
                      className="w-10 h-10 rounded object-cover border border-slate-100"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-slate-800 truncate">{selectedImage.name}</p>
                      <p className="text-[10px] text-slate-400 uppercase">Imagen</p>
                    </div>
                    <button 
                      onClick={() => setSelectedImage(null)}
                      className="p-1 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              <div className="flex gap-2 max-w-3xl mx-auto">
                <div className="relative flex-1 bg-white border border-slate-200 rounded-xl shadow-2xs focus-within:ring-2 focus-within:ring-indigo-500/25 focus-within:border-indigo-500 transition-all">
                  
                  {/* Image input selector trigger */}
                  <input 
                    type="file" 
                    ref={imageInputRef} 
                    onChange={handleImageChange} 
                    accept="image/*" 
                    className="hidden" 
                  />

                  {/* Left controls panel */}
                  <div className="absolute left-2 top-1.5 flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => imageInputRef.current?.click()}
                      disabled={isGenerating || !!selectedImage}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors disabled:opacity-40 cursor-pointer"
                      title="Adjuntar imagen"
                    >
                      <Image className="w-4.5 h-4.5" />
                    </button>
                  </div>

                  <textarea
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Escribe o sube imágenes para Jair..."
                    disabled={isGenerating}
                    rows={1}
                    className="w-full pl-12 pr-12 py-3 bg-transparent text-slate-800 text-sm placeholder-slate-400 focus:outline-none resize-none custom-scrollbar max-h-36 min-h-[44px]"
                    style={{ height: "auto" }}
                  />
                  
                  {/* Submit button embedded in input */}
                  <button
                    type="button"
                    onClick={() => handleSendMessage()}
                    disabled={isGenerating || (!input.trim() && !selectedImage)}
                    className="absolute right-2 top-1.5 p-1.5 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 disabled:bg-slate-100 disabled:text-slate-400 disabled:shadow-none transition-all shadow-xs cursor-pointer"
                    title="Enviar"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              {/* Status indicators */}
              <div className="max-w-3xl mx-auto flex items-center justify-between mt-2.5 px-1 select-none">
                <span className="text-[11px] text-slate-400 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-indigo-500" />
                  Seguro y privado • Multimodal Gemini 3.5 Flash
                </span>

                {isGenerating && (
                  <span className="text-xs text-indigo-600 font-medium flex items-center gap-1.5 animate-pulse">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-600"></span>
                    </span>
                    Jair está escribiendo en tiempo real...
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Humble Footer credits */}
          <footer className="text-center mt-4 text-[11px] text-slate-400 font-sans tracking-wide">
            Chatbot Jair • Diseñado con alta precisión técnica y visual • Powered by Gemini AI
          </footer>
        </div>
      </div>
    </div>
  );
}
