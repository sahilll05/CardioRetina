import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  HeartPulse,
  Layers,
  Menu,
  ShieldCheck,
} from 'lucide-react';
import { PipelineShowcase } from '@/components/pipeline/PipelineShowcase';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { BrandMark } from '@/components/instrument/BrandMark';
import { HeroSpotlight } from '@/components/instrument/Atmosphere';
import { NumberTicker } from '@/components/instrument/NumberTicker';
import { DRGradeChart } from '@/components/charts/DRGradeChart';
import { RiskDistributionChart } from '@/components/charts/RiskDistributionChart';
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';

const NAV_LINKS = [
  { label: 'Architecture', href: '#architecture' },
  { label: 'Biomarkers', href: '#biomarkers' },
  { label: 'Comparison', href: '#comparison' },
];

const PIPELINE_STAGES = [
  {
    code: 'Stage 01',
    role: 'Gatekeeper',
    name: 'Quality Assessment',
    model: 'MobileNetV3-Small',
    metric: '96.2% Accuracy',
    input: '224 × 224 RGB',
    image: '/pipeline/stage-1-raw.jpg',
    alt: 'Raw retinal fundus photograph checked by quality gate',
    detail:
      'Rejects motion blur, uneven optic illumination, and cataract occlusion before downstream vascular extraction runs.',
  },
  {
    code: 'Stage 02',
    role: 'Morphometry',
    name: 'Vessel Segmentation',
    model: 'U-Net++ Nested Skip',
    metric: '82.4% Dice · 70.1% IoU',
    input: '512 × 512 px',
    image: '/pipeline/stage-2-vessel.jpg',
    alt: 'Segmented emerald retinal vascular tree map',
    detail:
      'Isolates primary vascular arcades down to microscopic arterioles and venules against the choroidal background.',
  },
  {
    code: 'Stage 03',
    role: 'Delineation',
    name: 'Artery / Vein Separation',
    model: '3-Class U-Net++ Focal',
    metric: '88.7% Accuracy · 68.3% mIoU',
    input: '512 × 512 + Vessel Fusion',
    image: '/pipeline/stage-3-av.jpg',
    alt: 'Classified retinal arteries and veins overlay',
    detail:
      'Distinguishes oxygenated arteriolar narrowing from venular dilation to compute quantitative vascular geometry.',
  },
  {
    code: 'Stage 04',
    role: 'Screening',
    name: 'Diabetic Retinopathy',
    model: 'EfficientNet-B3 (5-Class)',
    metric: '91.64% Acc · 0.892 QWK',
    input: '300 × 300 RGB',
    image: '/pipeline/stage-4-dr.jpg',
    alt: 'Diabetic retinopathy optic disc and macular ROI localization',
    detail:
      'Detects microaneurysms, hemorrhages, and hard exudates across international clinical severity grades 0 through 4.',
  },
];

const BIOMARKER_SPECS = [
  {
    name: 'Arteriolar-to-Venular Ratio (AVR)',
    normal: '0.65 – 0.80',
    method: 'Skeletonization + Euclidean distance transform',
    clinical: 'Low AVR signals arteriolar narrowing linked to systemic hypertension & coronary stiffness.',
  },
  {
    name: 'Vascular Tortuosity Index',
    normal: '1.00 – 1.20',
    method: 'Contour arc-length / chord-length ratio',
    clinical: 'Elevated curvature tracks microvascular wall stress and proliferative hypoxia.',
  },
  {
    name: 'Vessel Area Density',
    normal: '10% – 15%',
    method: 'Retinal vessel pixel fraction',
    clinical: 'Sparse density flags capillary dropout/ischemia; hyper-density flags neovascularization.',
  },
  {
    name: 'Bifurcation Branching Angle',
    normal: '85° – 95°',
    method: 'Hough line intersection on 3-neighbor junctions',
    clinical: 'Deviation reflects chronic vascular remodeling under elevated hemodynamic load.',
  },
];

export function Landing() {
  const [scrolled, setScrolled] = useState(false);
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="relative z-10 flex min-h-screen flex-col">
      {/* Seam-Free Full-Bleed Atmospheric Spotlight Across 1536px+ Gutters */}
      <HeroSpotlight />

      {/* Single Translucent Sticky Navbar */}
      <header
        className={`sticky top-0 z-30 transition-all duration-200 ease-instrument ${
          scrolled
            ? 'bg-[var(--ui-canvas)]/88 backdrop-blur-md border-b border-[var(--ui-hairline)]'
            : 'bg-[var(--ui-canvas)]/35 backdrop-blur-sm border-b border-transparent'
        }`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="shrink-0">
            <BrandMark subtitle="Ophthalmic · Vascular AI" />
          </Link>

          {/* Desktop Section Anchors */}
          <nav
            className="hidden md:flex items-center gap-1 rounded-pill border border-[var(--ui-hairline)] bg-[var(--ui-surface)]/75 px-1.5 py-1"
            aria-label="Primary sections"
            onMouseLeave={() => setHoveredNav(null)}
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onMouseEnter={() => setHoveredNav(item.href)}
                className="relative px-3 py-1 text-xs font-medium text-[var(--ui-text-secondary)] hover:text-[var(--ui-text)] transition-colors"
              >
                {hoveredNav === item.href && (
                  <motion.span
                    layoutId="landing-nav-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-pill bg-[var(--ui-raised)] border border-[var(--ui-hairline-strong)]"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </a>
            ))}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Badge variant="ok" pulseDot className="hidden sm:inline-flex font-mono text-[10px]">
              DIRECT ACCESS
            </Badge>

            <ThemeToggle />

            <Button asChild variant="vermilion" size="sm" className="hidden sm:inline-flex">
              <Link to="/dashboard">
                Open Workstation
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </Button>

            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="md:hidden inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-control border border-[var(--ui-hairline)] bg-[var(--ui-surface)] text-[var(--ui-text)]"
            >
              <Menu className="w-5 h-5" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {/* Asymmetric 12-Column Hero */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Column: Editorial Manuscript Headline + Tabular Telemetry */}
            <div className="lg:col-span-6 space-y-6 min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--ui-accent-text)]">
                  [ 01 // NON-INVASIVE CARDIO-RETINAL TELEMETRY ]
                </span>
                <Badge variant="accent">Sub-350MB Pipeline</Badge>
              </div>

              <h1 className="font-serif text-[length:var(--text-display)] font-semibold tracking-tight text-[var(--ui-text)] leading-[1.04]">
                Vascular truth,{' '}
                <em className="italic font-normal text-[var(--ui-accent-text)]">
                  read
                  <br />
                  through the living retina.
                </em>
              </h1>

              <p className="text-[length:var(--text-base)] sm:text-[length:var(--text-lg)] text-[var(--ui-text-secondary)] max-w-xl leading-relaxed">
                Retinal arterioles and venules mirror systemic coronary health years before clinical events. CardioRetina runs four specialized neural networks to grade retinopathy and stratify cardiovascular risk—directly inside your session.
              </p>

              {/* Capability Micro-Badges */}
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline">
                  <Layers className="w-3 h-3 text-[var(--ui-accent-text)]" strokeWidth={1.5} />
                  4 Sequential PyTorch Models
                </Badge>
                <Badge variant="outline">
                  <HeartPulse className="w-3 h-3 text-[var(--ui-verdigris)]" strokeWidth={1.5} />
                  Zero Blood Draws
                </Badge>
                <Badge variant="outline">
                  <ShieldCheck className="w-3 h-3 text-[var(--ui-venous)]" strokeWidth={1.5} />
                  Local Browser Session
                </Badge>
              </div>

              {/* Action CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button asChild variant="vermilion" size="lg">
                  <Link to="/dashboard">
                    Enter Clinical Workstation
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link to="/analysis/new">
                    <Eye className="w-4 h-4 text-[var(--ui-accent-text)]" strokeWidth={1.5} />
                    Start Retinal Intake
                  </Link>
                </Button>
              </div>

              {/* Divider + 3 Tabular Telemetry Stats */}
              <div className="pt-5 border-t border-[var(--ui-hairline)] grid grid-cols-3 gap-4">
                <div>
                  <div className="font-mono text-lg sm:text-xl font-medium text-[var(--ui-text)]">
                    <NumberTicker value={91.64} decimals={2} suffix="%" />
                  </div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--ui-text-muted)] mt-0.5">
                    DR Grading Acc
                  </div>
                </div>
                <div>
                  <div className="font-mono text-lg sm:text-xl font-medium text-[var(--ui-verdigris)]">
                    <NumberTicker value={82.4} decimals={1} suffix="%" />
                  </div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--ui-text-muted)] mt-0.5">
                    Vessel Dice Score
                  </div>
                </div>
                <div>
                  <div className="font-mono text-lg sm:text-xl font-medium text-[var(--ui-accent-text)]">
                    <NumberTicker value={320} suffix=" MB" />
                  </div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--ui-text-muted)] mt-0.5">
                    Peak Runtime RAM
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Interactive Retinal Stage Scanner */}
            <div className="lg:col-span-6 min-w-0">
              <PipelineShowcase compact />
            </div>
          </div>
        </section>

        {/* Section 02: Sequential Neural Architecture */}
        <section
          id="architecture"
          className="border-t border-[var(--ui-hairline)] bg-[var(--ui-surface)]/45 py-16 lg:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--ui-accent-text)]">
                  [ 02 // SEQUENTIAL NEURAL ARCHITECTURE ]
                </div>
                <h2 className="font-serif text-[length:var(--text-2xl)] font-medium text-[var(--ui-text)]">
                  Four specialized instruments,{' '}
                  <em className="italic font-normal text-[var(--ui-accent-text)]">zero black-box shortcuts.</em>
                </h2>
                <p className="text-sm text-[var(--ui-text-secondary)]">
                  Each diagnostic stage outputs inspectable optical masks or calibrated class probabilities before releasing memory to the next model.
                </p>
              </div>

              <Button asChild variant="outline" size="sm">
                <Link to="/dashboard">Open Telemetry Dashboard</Link>
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {PIPELINE_STAGES.map((stage) => (
                <Card key={stage.code} cropMarks interactive className="p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono text-[11px] text-[var(--ui-accent-text)] font-medium">
                        {stage.code}
                      </span>
                      <Badge variant="secondary">{stage.role}</Badge>
                    </div>
                    <div className="rounded-control border border-[var(--ui-hairline)] bg-[#040907] aspect-square overflow-hidden">
                      <img
                        src={stage.image}
                        alt={stage.alt}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div>
                      <h3 className="font-serif text-base font-medium text-[var(--ui-text)]">
                        {stage.name}
                      </h3>
                      <div className="font-mono text-[11px] text-[var(--ui-text-muted)] mt-0.5">
                        {stage.model}
                      </div>
                    </div>
                    <p className="text-xs text-[var(--ui-text-secondary)] leading-relaxed">
                      {stage.detail}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[var(--ui-hairline)] flex items-center justify-between gap-2 font-mono text-[11px]">
                    <span className="text-[var(--ui-text-muted)]">{stage.input}</span>
                    <span className="text-[var(--ui-verdigris)] font-medium">{stage.metric.split(' · ')[0]}</span>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Section 03: Biomarkers & Validated Benchmarks */}
        <section id="biomarkers" className="border-t border-[var(--ui-hairline)] py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="space-y-2 max-w-2xl">
              <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--ui-accent-text)]">
                [ 03 // CLINICAL BIOMARKERS &amp; BENCHMARKS ]
              </div>
              <h2 className="font-serif text-[length:var(--text-2xl)] font-medium text-[var(--ui-text)]">
                Calibrated microvascular measurements.
              </h2>
              <p className="text-sm text-[var(--ui-text-secondary)]">
                Quantified directly from binary vessel skeletons fused with artery/vein classification maps and integrated with systemic vitals.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Biomarker Reference Table */}
              <Card className="lg:col-span-7 overflow-hidden">
                <div className="panel-header flex items-center justify-between">
                  <span className="font-mono text-xs font-medium text-[var(--ui-text)]">
                    PHYSIOLOGICAL BIOMARKER REFERENCE
                  </span>
                  <Badge variant="cool">Geometric Morphometry</Badge>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-[var(--ui-sunken)]/70 border-b border-[var(--ui-hairline)] text-[var(--ui-text-muted)] font-mono text-[11px]">
                      <tr>
                        <th className="px-4 py-3 font-medium">Biomarker</th>
                        <th className="px-4 py-3 font-medium">Normal Range</th>
                        <th className="px-4 py-3 font-medium">Clinical Significance</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--ui-hairline)]">
                      {BIOMARKER_SPECS.map((row) => (
                        <tr key={row.name} className="hover:bg-[var(--ui-sunken)]/40 transition-colors">
                          <td className="px-4 py-3.5 font-medium text-[var(--ui-text)]">
                            {row.name}
                          </td>
                          <td className="px-4 py-3.5 font-mono text-[var(--ui-verdigris)] whitespace-nowrap">
                            {row.normal}
                          </td>
                          <td className="px-4 py-3.5 text-[var(--ui-text-secondary)]">
                            {row.clinical}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>

              {/* Validation Benchmarks Chart */}
              <Card cropMarks className="lg:col-span-5 overflow-hidden">
                <div className="panel-header flex items-center justify-between">
                  <span className="font-mono text-xs font-medium text-[var(--ui-text)]">
                    APTOS 2019 DR DISTRIBUTION (3,662 SCANS)
                  </span>
                  <Badge variant="ok">91.64% Acc</Badge>
                </div>
                <div className="p-5 space-y-4">
                  <DRGradeChart />
                  <div className="pt-3 border-t border-[var(--ui-hairline)] grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <div className="font-mono text-[10px] text-[var(--ui-text-muted)]">COHORT RISK MIX</div>
                      <p className="text-[11px] text-[var(--ui-text-secondary)] mt-0.5">
                        Multi-factor fusion combines retinal biomarkers with BP, glucose, cholesterol &amp; age.
                      </p>
                    </div>
                    <div className="flex items-center justify-end">
                      <Button asChild size="sm" variant="outline">
                        <Link to="/dashboard">View Analytics</Link>
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </section>

        {/* Section 04: Screening Modality Comparison */}
        <section
          id="comparison"
          className="border-t border-[var(--ui-hairline)] bg-[var(--ui-surface)]/45 py-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-5">
                <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--ui-accent-text)]">
                  [ 04 // CLINICAL WORKFLOW IMPACT ]
                </div>
                <h2 className="font-serif text-[length:var(--text-2xl)] font-medium text-[var(--ui-text)]">
                  Minutes at point-of-care instead of weeks of invasive referrals.
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Card className="p-4 space-y-2">
                    <div className="font-mono text-[11px] text-[var(--ui-text-muted)]">
                      CONVENTIONAL WORKUP
                    </div>
                    <div className="font-serif text-lg text-[var(--ui-text)]">
                      Days to Weeks &middot; Invasive
                    </div>
                    <p className="text-xs text-[var(--ui-text-secondary)]">
                      Requires venipuncture lipid panels, resting ECGs, and multi-visit stress testing ($500–$5,000+).
                    </p>
                  </Card>
                  <Card cropMarks className="p-4 space-y-2 border-[var(--ui-vermilion)]/40">
                    <div className="font-mono text-[11px] text-[var(--ui-accent-text)]">
                      CARDIORETINA AI SCREENING
                    </div>
                    <div className="font-serif text-lg text-[var(--ui-text)]">
                      &lt; 60 Seconds &middot; Non-Invasive
                    </div>
                    <p className="text-xs text-[var(--ui-text-secondary)]">
                      Single optical fundus photograph outputs microvascular biomarkers, DR stage, and printable clinical PDFs.
                    </p>
                  </Card>
                </div>

                <ul className="space-y-2 text-xs text-[var(--ui-text-secondary)]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[var(--ui-verdigris)] shrink-0" strokeWidth={1.5} />
                    <span>Zero login walls — direct access to patient selection, visit logging, and archive exports.</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[var(--ui-verdigris)] shrink-0" strokeWidth={1.5} />
                    <span>Browser <code className="font-mono text-[var(--ui-text)]">sessionStorage</code> keeps clinical workspace state isolated locally.</span>
                  </li>
                </ul>
              </div>

              <Card className="lg:col-span-5 overflow-hidden">
                <div className="panel-header flex items-center justify-between">
                  <span className="font-mono text-xs font-medium text-[var(--ui-text)]">
                    RISK STRATIFICATION BANDS
                  </span>
                  <Badge variant="accent">Rule + Biomarker Fusion</Badge>
                </div>
                <div className="p-5">
                  <RiskDistributionChart />
                </div>
              </Card>
            </div>
          </div>
        </section>
      </main>

      {/* 4-Column Editorial Footer */}
      <footer className="border-t border-[var(--ui-hairline)] bg-[var(--ui-surface)]/75 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-xs">
            <div className="space-y-3">
              <BrandMark subtitle="Clinical Instrument" />
              <p className="text-[var(--ui-text-muted)] leading-relaxed">
                Ophthalmic microvascular biomarker extraction and diabetic retinopathy screening console.
              </p>
            </div>

            <div className="space-y-2.5">
              <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--ui-text-muted)]">
                Workstation
              </div>
              <ul className="space-y-2 text-[var(--ui-text-secondary)]">
                <li>
                  <Link to="/dashboard" className="hover:text-[var(--ui-text)] transition-colors">
                    Dashboard Overview
                  </Link>
                </li>
                <li>
                  <Link to="/patients" className="hover:text-[var(--ui-text)] transition-colors">
                    Patient Cohort Registry
                  </Link>
                </li>
                <li>
                  <Link to="/analysis/new" className="hover:text-[var(--ui-text)] transition-colors">
                    New Retinal Scan
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--ui-text-muted)]">
                Telemetry &amp; Archive
              </div>
              <ul className="space-y-2 text-[var(--ui-text-secondary)]">
                <li>
                  <Link to="/reports" className="hover:text-[var(--ui-text)] transition-colors">
                    Diagnostic Reports Archive
                  </Link>
                </li>
                <li>
                  <Link to="/ingestion/queue" className="hover:text-[var(--ui-text)] transition-colors">
                    DICOM &amp; PACS Queue
                  </Link>
                </li>
                <li>
                  <Link to="/settings" className="hover:text-[var(--ui-text)] transition-colors">
                    Session Preferences
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--ui-text-muted)]">
                Clinical Notice
              </div>
              <p className="text-[var(--ui-text-muted)] leading-relaxed">
                Intended strictly as a clinical decision-support aid — not an autonomous diagnosis. All patient entries reside in local browser session storage.
              </p>
            </div>
          </div>

          <div className="pt-6 border-t border-[var(--ui-hairline)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <span className="font-serif text-xl sm:text-2xl text-[var(--ui-text)]/20 tracking-tight select-none">
              CardioRetina AI
            </span>
            <span className="font-mono text-[11px] text-[var(--ui-text-muted)]">
              &copy; {new Date().getFullYear()} Sahil Powar &middot; Ophthalmic &amp; Cardiovascular AI
            </span>
          </div>
        </div>
      </footer>

      {/* Mobile Drawer Navigation for Landing */}
      <Sheet open={mobileDrawerOpen} onOpenChange={setMobileDrawerOpen}>
        <SheetContent side="right" className="p-5 flex flex-col justify-between">
          <div className="space-y-6">
            <SheetTitle className="sr-only">CardioRetina Navigation</SheetTitle>
            <SheetDescription className="sr-only">
              Quick links to Landing sections and Clinical Workstation routes.
            </SheetDescription>
            <BrandMark subtitle="Navigation" />
            <nav className="space-y-2" aria-label="Mobile menu">
              {NAV_LINKS.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setMobileDrawerOpen(false)}
                  className="block px-3 py-2.5 rounded-control text-sm text-[var(--ui-text-secondary)] hover:text-[var(--ui-text)] hover:bg-[var(--ui-raised)]"
                >
                  {l.label}
                </a>
              ))}
              <div className="my-2 border-t border-[var(--ui-hairline)]" />
              <Link
                to="/dashboard"
                onClick={() => setMobileDrawerOpen(false)}
                className="block px-3 py-2.5 rounded-control text-sm font-medium text-[var(--ui-accent-text)] hover:bg-[var(--ui-raised)]"
              >
                Dashboard Overview
              </Link>
              <Link
                to="/patients"
                onClick={() => setMobileDrawerOpen(false)}
                className="block px-3 py-2.5 rounded-control text-sm text-[var(--ui-text)] hover:bg-[var(--ui-raised)]"
              >
                Patients
              </Link>
              <Link
                to="/analysis/new"
                onClick={() => setMobileDrawerOpen(false)}
                className="block px-3 py-2.5 rounded-control text-sm text-[var(--ui-text)] hover:bg-[var(--ui-raised)]"
              >
                New Analysis
              </Link>
            </nav>
          </div>
          <Button asChild variant="vermilion" size="lg" className="w-full">
            <Link to="/dashboard" onClick={() => setMobileDrawerOpen(false)}>
              Open Workstation
              <ArrowRight className="w-4 h-4" />
            </Link>
          </Button>
        </SheetContent>
      </Sheet>
    </div>
  );
}
