import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  Cpu,
  Eye,
  GitBranch,
  Layers,
  Pause,
  Play,
  ScanEye,
  ShieldCheck,
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface PipelineStage {
  id: string;
  step: string;
  shortTitle: string;
  title: string;
  model: string;
  metricLabel: string;
  metricValue: string;
  ramBudget: string;
  image: string;
  alt: string;
  summary: string;
  findings: { label: string; value: string; tone?: 'emerald' | 'artery' | 'vein' | 'neutral' }[];
}

export const PIPELINE_STAGES: PipelineStage[] = [
  {
    id: 'quality',
    step: '01',
    shortTitle: 'Quality Gate',
    title: 'Fundus Quality Assessment',
    model: 'MobileNetV3-Small · 224x224',
    metricLabel: 'Val Accuracy',
    metricValue: '96.2%',
    ramBudget: 'Sequential Gate',
    image: '/pipeline/stage-1-raw.jpg',
    alt: 'Raw color retinal fundus photograph prior to vascular segmentation',
    summary:
      'Rejects motion blur, uneven optic illumination, field-of-view clipping, and cataract occlusion before downstream neural extraction runs.',
    findings: [
      { label: 'FOV Frame', value: 'PASS · 512 px', tone: 'emerald' },
      { label: 'Illumination', value: '0.94 Balanced', tone: 'neutral' },
      { label: 'Media Clarity', value: 'Gradable Scan', tone: 'emerald' },
    ],
  },
  {
    id: 'vessel',
    step: '02',
    shortTitle: 'Vessel Map',
    title: 'Dense Vascular Tree Segmentation',
    model: 'U-Net++ Nested Skip · 512x512',
    metricLabel: 'Vessel Dice / IoU',
    metricValue: '82.4% / 70.1%',
    ramBudget: 'GC freed after pass',
    image: '/pipeline/stage-2-vessel.jpg',
    alt: 'Green vascular segmentation overlay showing full retinal vessel tree from U-Net++',
    summary:
      'Isolates primary vascular arcades down to microscopic arterioles and venules against the choroidal background via nested dense skip pathways.',
    findings: [
      { label: 'Vessel Density', value: '12.4% FOV', tone: 'emerald' },
      { label: 'Dice Similarity', value: '82.4%', tone: 'emerald' },
      { label: 'Capillary Tree', value: 'Extracted', tone: 'neutral' },
    ],
  },
  {
    id: 'av',
    step: '03',
    shortTitle: 'A/V Separation',
    title: '3-Class Artery / Vein Separation',
    model: '3-Class U-Net++ Focal · Vessel Fusion',
    metricLabel: 'A/V Acc / mIoU',
    metricValue: '88.7% / 68.3%',
    ramBudget: 'GC freed after pass',
    image: '/pipeline/stage-3-av.jpg',
    alt: 'Classified retinal arteries in crimson red and veins in cyan blue',
    summary:
      'Distinguishes oxygenated arteriolar narrowing (crimson) from venular dilation (cyan) to unlock quantitative arteriolar-to-venular geometry.',
    findings: [
      { label: 'Arterial Tree', value: 'Oxygenated', tone: 'artery' },
      { label: 'Venous Tree', value: 'Deoxygenated', tone: 'vein' },
      { label: 'A/V Ratio (AVR)', value: '0.72 Normal', tone: 'emerald' },
    ],
  },
  {
    id: 'dr',
    step: '04',
    shortTitle: 'DR Screening',
    title: 'Diabetic Retinopathy Grading',
    model: 'EfficientNet-B3 (5-Class) · 300x300',
    metricLabel: 'DR Acc / QWK',
    metricValue: '91.64% / 0.892',
    ramBudget: 'GC freed after pass',
    image: '/pipeline/stage-4-dr.jpg',
    alt: 'Retinal fundus showing localized optic disc and macular ROI screening reticles',
    summary:
      'Detects microaneurysms, hemorrhages, and hard exudates across international clinical severity grades G0 through G4 around optic disc & macula.',
    findings: [
      { label: 'ICDR Severity', value: 'Grade 0 · None', tone: 'emerald' },
      { label: 'Macular Zone', value: 'Clear Fovea', tone: 'neutral' },
      { label: 'Quadratic Kappa', value: '0.892 QWK', tone: 'emerald' },
    ],
  },
  {
    id: 'biomarkers',
    step: '05',
    shortTitle: 'Biomarkers',
    title: 'Morphometry & Cardiovascular Risk Fusion',
    model: 'OpenCV + SciPy Centerline Engine',
    metricLabel: 'Peak Stack RAM',
    metricValue: '< 320 MB',
    ramBudget: 'Single-thread CPU',
    image: '/pipeline/stage-5-biomarkers.jpg',
    alt: 'Morphological vascular centerline skeleton derived from separated arteries and veins',
    summary:
      'Computes AVR, arc-to-chord Tortuosity Index, Vessel Area Density, and Bifurcation Branching Angle alongside Framingham systemic risk.',
    findings: [
      { label: 'AVR · Caliber', value: '0.72', tone: 'emerald' },
      { label: 'Tortuosity Index', value: '1.11', tone: 'neutral' },
      { label: 'Branching Angle', value: '88.4 deg', tone: 'vein' },
    ],
  },
];

const STAGE_ICONS = [ShieldCheck, GitBranch, Layers, ScanEye, Activity] as const;

interface PipelineShowcaseProps {
  compact?: boolean;
  className?: string;
}

export const PipelineShowcase: React.FC<PipelineShowcaseProps> = ({
  compact = false,
  className,
}) => {
  const [activeIndex, setActiveIndex] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [compareRaw, setCompareRaw] = useState<boolean>(false);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % PIPELINE_STAGES.length);
    }, 3400);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const stage = PIPELINE_STAGES[activeIndex];
  const StageIcon = STAGE_ICONS[activeIndex];
  const displayedImage = compareRaw ? PIPELINE_STAGES[0].image : stage.image;

  const selectStage = (idx: number) => {
    setActiveIndex(idx);
    setCompareRaw(false);
    setIsPlaying(false);
  };

  if (compact) {
    return (
      <Card cropMarks className={cn('overflow-hidden shadow-2xl', className)}>
        {/* Top console header */}
        <div className="px-4 py-3 border-b border-[var(--ui-hairline)] bg-[var(--ui-sunken)]/85 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2 h-2 rounded-full bg-[var(--ui-vermilion)] shrink-0 animate-pulse" />
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ui-text-muted)] truncate">
              LIVE PIPELINE · STAGE {stage.step} / 05
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setCompareRaw((v) => !v)}
              className={cn(
                'px-2 py-1 rounded-control font-mono text-[10px] uppercase tracking-[0.1em] border transition-colors cursor-pointer',
                compareRaw
                  ? 'border-[var(--ui-vermilion)] bg-[var(--ui-vermilion)]/15 text-[var(--ui-accent-text)]'
                  : 'border-[var(--ui-hairline)] bg-[var(--ui-surface)] text-[var(--ui-text-muted)] hover:text-[var(--ui-text)]'
              )}
            >
              {compareRaw ? 'Raw Input' : 'Compare Raw'}
            </button>
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              aria-label={isPlaying ? 'Pause pipeline animation' : 'Play pipeline animation'}
              className="w-7 h-7 rounded-control border border-[var(--ui-hairline)] bg-[var(--ui-surface)] text-[var(--ui-text-muted)] hover:text-[var(--ui-accent-text)] flex items-center justify-center transition-colors cursor-pointer"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Real fundus stage optical viewport */}
        <div className="relative bg-[#040907] aspect-square max-h-[340px] w-full overflow-hidden flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.img
              key={`${stage.id}-${compareRaw ? 'raw' : 'proc'}`}
              src={displayedImage}
              alt={compareRaw ? PIPELINE_STAGES[0].alt : stage.alt}
              initial={{ opacity: 0.35, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0.2 }}
              transition={{ duration: 0.35 }}
              className="w-full h-full object-contain select-none"
            />
          </AnimatePresence>

          {/* Animated optical scan sweep */}
          {isPlaying && !compareRaw && (
            <motion.div
              key={`scan-${stage.id}`}
              aria-hidden="true"
              initial={{ top: '-4%', opacity: 0.9 }}
              animate={{ top: '104%', opacity: [0.2, 0.9, 0.2] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
              className="pointer-events-none absolute inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[var(--ui-vermilion)] to-transparent shadow-[0_0_16px_2px_rgba(16,185,129,0.55)]"
            />
          )}

          {/* Top-left floating model readout */}
          <div className="absolute top-3 left-3 px-2.5 py-1.5 rounded-control bg-[#060B09]/85 backdrop-blur-sm border border-[var(--ui-hairline-strong)] max-w-[calc(100%-1.5rem)]">
            <div className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#759184] truncate">
              {compareRaw ? 'Input Reference' : stage.model}
            </div>
            <div className="font-mono text-xs font-medium text-[#34D399]">
              {compareRaw ? '512 x 512 RGB' : `${stage.metricLabel}: ${stage.metricValue}`}
            </div>
          </div>

          {/* Stage-3 & Stage-5 A/V legend chip */}
          {(stage.id === 'av' || stage.id === 'biomarkers') && !compareRaw && (
            <div className="absolute bottom-3 left-3 flex items-center gap-3 px-2.5 py-1 rounded-control bg-[#060B09]/85 backdrop-blur-sm border border-[var(--ui-hairline-strong)] font-mono text-[10px]">
              <span className="inline-flex items-center gap-1.5 text-[#FDA4AF]">
                <span className="w-2 h-2 rounded-full bg-[#F43F5E]" /> Artery
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#7DD3FC]">
                <span className="w-2 h-2 rounded-full bg-[#38BDF8]" /> Vein
              </span>
            </div>
          )}
        </div>

        {/* Interactive 5-stage selector pills */}
        <div className="p-3 bg-[var(--ui-surface)] border-t border-[var(--ui-hairline)] space-y-3">
          <div className="grid grid-cols-5 gap-1.5" role="tablist" aria-label="Pipeline stages">
            {PIPELINE_STAGES.map((item, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => selectStage(idx)}
                  className={cn(
                    'px-1.5 py-2 rounded-control border text-center transition-colors cursor-pointer min-w-0',
                    selected
                      ? 'border-[var(--ui-vermilion)] bg-[var(--ui-vermilion)]/12 text-[var(--ui-text)]'
                      : 'border-[var(--ui-hairline)] bg-[var(--ui-sunken)] text-[var(--ui-text-muted)] hover:border-[var(--ui-hairline-strong)] hover:text-[var(--ui-text)]'
                  )}
                >
                  <div
                    className={cn(
                      'font-mono text-[9px] tabular-nums',
                      selected ? 'text-[var(--ui-accent-text)] font-semibold' : 'text-[var(--ui-text-muted)]'
                    )}
                  >
                    {item.step}
                  </div>
                  <div className="text-[10px] font-medium truncate mt-0.5">{item.shortTitle}</div>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <div className="min-w-0">
              <div className="text-xs font-medium text-[var(--ui-text)] truncate">{stage.title}</div>
              <div className="text-[11px] text-[var(--ui-text-muted)] truncate">{stage.ramBudget}</div>
            </div>
            <Link to="/patients" className="shrink-0">
              <Button size="sm" variant="secondary" className="h-7 px-2.5 text-[11px] gap-1">
                Cohort <ArrowRight className="w-3 h-3" />
              </Button>
            </Link>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card cropMarks className={cn('p-4 sm:p-6 space-y-5 overflow-hidden', className)}>
      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Eye className="w-4 h-4 text-[var(--ui-accent-text)] shrink-0" strokeWidth={1.75} />
            <h2 className="font-serif text-base sm:text-lg font-medium text-[var(--ui-text)]">
              Interactive Retinal Inference Pipeline
            </h2>
            <Badge variant="ok" pulseDot className="font-mono text-[10px]">
              SUB-320MB SEQUENTIAL
            </Badge>
          </div>
          <p className="text-xs text-[var(--ui-text-muted)]">
            Inspect every neural stage on a real retinal scan—from quality screening to separated vascular calibers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setCompareRaw((v) => !v)}
            className={cn(
              'h-8 font-mono text-[10px] uppercase tracking-[0.1em]',
              compareRaw && 'border-[var(--ui-vermilion)] text-[var(--ui-accent-text)]'
            )}
          >
            {compareRaw ? 'Showing Raw Scan' : 'Compare Raw'}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsPlaying((p) => !p)}
            aria-label={isPlaying ? 'Pause stage cycle' : 'Play stage cycle'}
            className="h-8 gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em]"
          >
            {isPlaying ? (
              <>
                <Pause className="w-3 h-3" /> Pause
              </>
            ) : (
              <>
                <Play className="w-3 h-3" /> Play
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Interactive 5-step connected stepper */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2" role="tablist" aria-label="Retinal pipeline steps">
        {PIPELINE_STAGES.map((item, idx) => {
          const Icon = STAGE_ICONS[idx];
          const isActive = idx === activeIndex;
          const isPast = idx < activeIndex;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => selectStage(idx)}
              className={cn(
                'relative text-left p-2.5 sm:p-3 rounded-control border transition-all cursor-pointer group overflow-hidden',
                isActive
                  ? 'border-[var(--ui-vermilion)] bg-[var(--ui-raised)] shadow-[0_0_0_1px_rgba(16,185,129,0.22)]'
                  : 'border-[var(--ui-hairline)] bg-[var(--ui-sunken)] hover:border-[var(--ui-hairline-strong)]'
              )}
            >
              <div className="flex items-center justify-between gap-1 mb-1">
                <span
                  className={cn(
                    'font-mono text-[10px] tracking-[0.1em]',
                    isActive
                      ? 'text-[var(--ui-accent-text)] font-semibold'
                      : isPast
                      ? 'text-[var(--ui-verdigris)]'
                      : 'text-[var(--ui-text-muted)]'
                  )}
                >
                  STAGE {item.step}
                </span>
                <Icon
                  className={cn(
                    'w-3.5 h-3.5 shrink-0',
                    isActive ? 'text-[var(--ui-accent-text)]' : 'text-[var(--ui-text-muted)]'
                  )}
                  strokeWidth={1.6}
                />
              </div>
              <div className="text-xs font-medium text-[var(--ui-text)] truncate">
                {item.shortTitle}
              </div>
              <div className="font-mono text-[10px] text-[var(--ui-text-muted)] truncate mt-0.5">
                {item.metricValue}
              </div>

              {/* Animated step progress line when active */}
              {isActive && isPlaying && (
                <motion.div
                  key={`progress-${item.id}`}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 3.4, ease: 'linear' }}
                  style={{ transformOrigin: '0% 50%' }}
                  className="absolute inset-x-0 bottom-0 h-[2px] bg-[var(--ui-vermilion)]"
                />
              )}
              {isActive && !isPlaying && (
                <div className="absolute inset-x-0 bottom-0 h-[2px] bg-[var(--ui-vermilion)]" />
              )}
            </button>
          );
        })}
      </div>

      {/* Main split display: Real retinal viewport + telemetry inspection */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Retinal stage image canvas */}
        <div className="lg:col-span-6 rounded-card border border-[var(--ui-hairline-strong)] bg-[#040907] relative overflow-hidden flex items-center justify-center min-h-[260px] sm:min-h-[310px]">
          <AnimatePresence mode="wait">
            <motion.img
              key={`${stage.id}-${compareRaw ? 'raw' : 'proc'}`}
              src={displayedImage}
              alt={compareRaw ? PIPELINE_STAGES[0].alt : stage.alt}
              initial={{ opacity: 0.3, scale: 1.015 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0.25 }}
              transition={{ duration: 0.3 }}
              className="w-full max-h-[330px] object-contain select-none"
            />
          </AnimatePresence>

          {/* Sweeping optical scan beam while cycling */}
          {isPlaying && !compareRaw && (
            <motion.div
              key={`beam-${stage.id}`}
              aria-hidden="true"
              initial={{ top: '-3%', opacity: 0.9 }}
              animate={{ top: '103%', opacity: [0.15, 0.9, 0.15] }}
              transition={{ duration: 2.3, repeat: Infinity, ease: 'linear' }}
              className="pointer-events-none absolute inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[var(--ui-vermilion)] to-transparent shadow-[0_0_14px_2px_rgba(16,185,129,0.55)]"
            />
          )}

          {/* Top overlay stage pill */}
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
            <span className="px-2.5 py-1 rounded-control bg-[#060B09]/85 backdrop-blur-sm border border-[var(--ui-hairline-strong)] font-mono text-[10px] text-[#ECF5F0]">
              {compareRaw ? 'REFERENCE INPUT · RAW RGB' : `STAGE ${stage.step} · ${stage.shortTitle.toUpperCase()}`}
            </span>
            <span className="px-2 py-1 rounded-control bg-[#060B09]/85 backdrop-blur-sm border border-[var(--ui-hairline-strong)] font-mono text-[10px] text-[#34D399]">
              512 x 512 px
            </span>
          </div>

          {/* Artery / Vein legend on Stages 3 & 5 */}
          {(stage.id === 'av' || stage.id === 'biomarkers') && !compareRaw && (
            <div className="absolute bottom-3 left-3 flex items-center gap-3 px-2.5 py-1 rounded-control bg-[#060B09]/85 backdrop-blur-sm border border-[var(--ui-hairline-strong)] font-mono text-[10px]">
              <span className="inline-flex items-center gap-1.5 text-[#FDA4AF]">
                <span className="w-2 h-2 rounded-full bg-[#F43F5E]" /> Arterial
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#7DD3FC]">
                <span className="w-2 h-2 rounded-full bg-[#38BDF8]" /> Venous
              </span>
            </div>
          )}
        </div>

        {/* Right telemetry inspection pane */}
        <div className="lg:col-span-6 flex flex-col justify-between gap-4 p-4 sm:p-5 rounded-card border border-[var(--ui-hairline)] bg-[var(--ui-sunken)]">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--ui-accent-text)]">
                <StageIcon className="w-4 h-4" strokeWidth={1.75} />
                <span>{stage.model}</span>
              </div>
              <Badge variant="outline" className="font-mono text-[10px]">
                <Cpu className="w-3 h-3 mr-1" /> {stage.ramBudget}
              </Badge>
            </div>

            <h3 className="font-serif text-lg sm:text-xl font-medium text-[var(--ui-text)] leading-snug">
              {stage.title}
            </h3>

            <p className="text-xs sm:text-sm text-[var(--ui-text-muted)] leading-relaxed">
              {stage.summary}
            </p>
          </div>

          {/* Stage biomarker & validation tiles */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
            {stage.findings.map((finding) => (
              <div
                key={finding.label}
                className="p-2.5 rounded-control border border-[var(--ui-hairline)] bg-[var(--ui-surface)]"
              >
                <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--ui-text-muted)]">
                  {finding.label}
                </div>
                <div
                  className={cn(
                    'font-mono text-xs sm:text-sm font-semibold mt-1 tabular-nums',
                    finding.tone === 'artery'
                      ? 'text-[var(--ui-artery)]'
                      : finding.tone === 'vein'
                      ? 'text-[var(--ui-venous)]'
                      : finding.tone === 'emerald'
                      ? 'text-[var(--ui-accent-text)]'
                      : 'text-[var(--ui-text)]'
                  )}
                >
                  {finding.value}
                </div>
              </div>
            ))}
          </div>

          {/* Bottom footer CTA */}
          <div className="pt-2 border-t border-[var(--ui-hairline)] flex flex-wrap items-center justify-between gap-3">
            <div className="font-mono text-[11px] text-[var(--ui-text-muted)]">
              {stage.metricLabel}:{' '}
              <span className="text-[var(--ui-text)] font-medium">{stage.metricValue}</span>
            </div>
            <Link to="/analysis/new">
              <Button variant="vermilion" size="sm" className="h-8 gap-1.5 text-xs">
                Run On Fundus Scan <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default PipelineShowcase;
