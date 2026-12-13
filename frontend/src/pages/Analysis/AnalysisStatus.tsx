import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Loader2,
  Download,
  XCircle,
  AlertTriangle,
  Activity,
  RefreshCw,
} from 'lucide-react';
import { useAnalysis, resolveMediaUrl } from '@/hooks/useAnalysis';
import { useSessionDataStore } from '@/store/sessionDataStore';
import { openPrintableClinicalReport } from '@/lib/reportGenerator';
import { MaskSplitSlider } from '@/components/FundusViewer/MaskSplitSlider';
import { CopyId } from '@/components/instrument/CopyId';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const PIPELINE_STEPS = [
  'Image Quality Assessment',
  'Vessel Segmentation',
  'Artery / Vein Delineation',
  'Biomarker Extraction',
  'Diabetic Retinopathy Screening',
  'Cardiovascular Risk Stratification',
  'Diagnostic Report Generation',
];

const DR_LABELS: Record<number, string> = {
  0: 'No Apparent Retinopathy',
  1: 'Mild Non-Proliferative (NPDR)',
  2: 'Moderate Non-Proliferative (NPDR)',
  3: 'Severe Non-Proliferative (NPDR)',
  4: 'Proliferative Retinopathy (PDR)',
};

const BIOMARKER_REF: Record<
  string,
  { label: string; unit: string; min?: number; max?: number; range: string; higherIsBad?: boolean }
> = {
  av_ratio: { label: 'Arteriolar-to-Venular Ratio (A/V)', unit: '', min: 0.65, max: 0.80, range: '0.65 – 0.80' },
  vessel_density: { label: 'Vessel Area Density', unit: '', min: 0.10, max: 0.15, range: '0.10 – 0.15' },
  tortuosity: { label: 'Vascular Tortuosity Index', unit: '', max: 1.20, range: '< 1.20', higherIsBad: true },
  branching_angle: { label: 'Bifurcation Branching Angle', unit: '°', min: 85, max: 95, range: '85° – 95°' },
};

function biomarkerStatus(key: string, value: number): 'normal' | 'warning' | 'abnormal' {
  const ref = BIOMARKER_REF[key];
  if (!ref) return 'normal';
  if (ref.min !== undefined && ref.max !== undefined) {
    return value >= ref.min && value <= ref.max
      ? 'normal'
      : value < ref.min * 0.9 || value > ref.max * 1.1
      ? 'abnormal'
      : 'warning';
  }
  if (ref.max !== undefined && ref.higherIsBad) {
    return value <= ref.max ? 'normal' : value <= ref.max * 1.15 ? 'warning' : 'abnormal';
  }
  return 'normal';
}

export function AnalysisStatus() {
  const { jobId } = useParams<{ jobId: string }>();
  const { analysis, getAnalysis, pollAnalysis, stopPolling, getReportUrl } = useAnalysis();
  const pollingCleanup = useRef<(() => void) | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    if (!jobId) return;

    getAnalysis(jobId).then((data) => {
      if (!data) {
        setLoadError(true);
        return;
      }
      if (data.status === 'pending' || data.status === 'processing') {
        pollingCleanup.current = pollAnalysis(jobId);
      }
    });

    return () => {
      pollingCleanup.current?.();
      stopPolling();
    };
  }, [jobId, getAnalysis, pollAnalysis, stopPolling]);

  const status = analysis?.status;
  const results = analysis?.results;
  const reportUrl = results?.report_url ? getReportUrl(results.report_url) : null;
  const sessionRecord = useSessionDataStore((s) =>
    jobId ? s.analyses.find((a) => a.job_id === jobId) : undefined
  );

  if (loadError) {
    return (
      <Card className="p-8 text-center text-[var(--ui-text-muted)] text-xs space-y-3 max-w-md mx-auto my-12">
        <XCircle className="h-8 w-8 text-[var(--ui-signal)] mx-auto" strokeWidth={1.5} />
        <h1 className="font-serif text-base font-medium text-[var(--ui-text)]">
          Analysis Record Not Found
        </h1>
        <p>The requested analysis identifier could not be located in this browser session.</p>
        <Button asChild variant="outline" size="sm">
          <Link to="/dashboard">
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} /> Return to Dashboard
          </Link>
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 pb-5 border-b border-[var(--ui-hairline)]">
        <div className="space-y-1.5 min-w-0">
          <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--ui-accent-text)]">
            [ DIAGNOSTIC READOUT ]
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-serif text-[length:var(--text-2xl)] font-medium text-[var(--ui-text)] tracking-tight">
              {!analysis
                ? 'Initializing Pipeline…'
                : status === 'processing' || status === 'pending'
                ? 'Processing Retinal Analysis'
                : status === 'completed'
                ? 'Diagnostic Telemetry Complete'
                : 'Pipeline Execution Failed'}
            </h1>
            {status === 'completed' && <Badge variant="ok">Completed</Badge>}
            {(status === 'processing' || status === 'pending') && (
              <Badge variant="cool" pulseDot>
                Active Pipeline
              </Badge>
            )}
            {status === 'failed' && <Badge variant="destructive">Failed</Badge>}
          </div>
          {jobId && (
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] text-[var(--ui-text-muted)]">JOB</span>
              <CopyId value={jobId} />
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button asChild variant="outline" size="sm">
            <Link to="/dashboard">
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} /> Exit
            </Link>
          </Button>

          {status === 'completed' && (
            reportUrl ? (
              <Button asChild variant="vermilion" size="sm">
                <a href={reportUrl} target="_blank" rel="noopener noreferrer" download>
                  <Download className="h-3.5 w-3.5" strokeWidth={1.5} /> Export PDF Report
                </a>
              </Button>
            ) : (
              <Button
                variant="vermilion"
                size="sm"
                onClick={() =>
                  openPrintableClinicalReport(
                    sessionRecord || {
                      job_id: jobId || 'JOB',
                      patient_id: 'LOCAL',
                      patient_name: 'Session Patient',
                      visit_id: 'LOCAL',
                      status: 'completed',
                      created_at: new Date().toISOString(),
                      completed_at: new Date().toISOString(),
                      results,
                    }
                  )
                }
              >
                <Download className="h-3.5 w-3.5" strokeWidth={1.5} /> Export PDF Report
              </Button>
            )
          )}
        </div>
      </div>

      {/* Processing View */}
      {(status === 'pending' || status === 'processing' || !analysis) && (
        <div className="grid md:grid-cols-2 gap-6">
          <Card cropMarks className="p-8 flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-16 h-16 rounded-control border border-[var(--ui-hairline-strong)] bg-[var(--ui-sunken)] flex items-center justify-center text-[var(--ui-vermilion)]">
              <Activity className="w-8 h-8" strokeWidth={1.5} />
            </div>
            <div>
              <h2 className="font-serif text-base font-medium text-[var(--ui-text)]">
                Inference In Progress
              </h2>
              <p className="text-xs text-[var(--ui-text-secondary)] mt-1 max-w-xs">
                Executing sequential neural models under active memory guardrails.
              </p>
            </div>
            <div className="font-mono text-xs text-[var(--ui-venous)] flex items-center gap-1.5">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Awaiting telemetry stream…</span>
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="panel-header">
              <h2 className="text-xs font-medium text-[var(--ui-text)] flex items-center gap-2 font-mono">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-[var(--ui-vermilion)]" />
                PIPELINE EXECUTION STEPS
              </h2>
            </div>
            <div className="p-4 divide-y divide-[var(--ui-hairline)] text-xs">
              {PIPELINE_STEPS.map((step, idx) => (
                <div key={step} className="py-2.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-mono text-[11px] text-[var(--ui-text-muted)] w-5 shrink-0">
                      0{idx + 1}
                    </span>
                    <span className="text-[var(--ui-text)] truncate">{step}</span>
                  </div>
                  <span className="text-[11px] text-[var(--ui-venous)] font-mono flex items-center gap-1 shrink-0">
                    <Loader2 className="w-3 h-3 animate-spin" /> Running
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* Completed Results */}
      {status === 'completed' && results && (
        <div className="space-y-6">
          {results.image_url && results.masks && (
            <Card cropMarks className="overflow-hidden">
              <div className="panel-header flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-serif text-sm font-medium text-[var(--ui-text)]">
                    Fundus Telemetry Explorer
                  </h2>
                  <p className="text-[11px] text-[var(--ui-text-muted)] mt-0.5">
                    Interactive vessel split comparison (Original scan vs segmented vasculature)
                  </p>
                </div>
                <Badge variant="secondary" className="font-mono text-[10px]">
                  512 &times; 512 PX
                </Badge>
              </div>

              <div className="p-4 bg-[var(--ui-sunken)]/40">
                <MaskSplitSlider
                  rawUrl={resolveMediaUrl(results.image_url)}
                  vesselMaskUrl={resolveMediaUrl(results.masks.vessel)}
                  avOverlayUrl={resolveMediaUrl(results.masks.av_overlay || results.masks.vessel)}
                />
              </div>
            </Card>
          )}

          {/* Summary Telemetry Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {results.quality && (
              <Card cropMarks className="p-5 space-y-2">
                <div className="flex justify-between items-center gap-2 text-xs">
                  <span className="font-mono text-[11px] text-[var(--ui-text-muted)]">
                    IMAGE QUALITY
                  </span>
                  <Badge variant={results.quality.is_gradable ? 'ok' : 'destructive'}>
                    {results.quality.is_gradable ? 'Clinically Gradable' : 'Sub-Optimal'}
                  </Badge>
                </div>
                <div className="flex items-baseline gap-2 pt-1">
                  <span className="reading">
                    {(results.quality.quality_score * 100).toFixed(1)}%
                  </span>
                  <span className="text-xs text-[var(--ui-text-muted)] font-mono">confidence</span>
                </div>
                <p className="text-[11px] text-[var(--ui-text-secondary)] pt-2 border-t border-[var(--ui-hairline)]">
                  MobileNetV3 optical clarity &amp; illumination check.
                </p>
              </Card>
            )}

            {results.risk && (
              <Card cropMarks className="p-5 space-y-2">
                <div className="flex justify-between items-center gap-2 text-xs">
                  <span className="font-mono text-[11px] text-[var(--ui-text-muted)]">
                    SYSTEMIC CV RISK
                  </span>
                  <Badge
                    variant={
                      results.risk.risk_level === 'HIGH'
                        ? 'destructive'
                        : results.risk.risk_level === 'MODERATE'
                        ? 'warning'
                        : 'ok'
                    }
                    pulseDot={results.risk.risk_level === 'HIGH'}
                  >
                    {results.risk.risk_level} RISK
                  </Badge>
                </div>
                <div className="flex items-baseline gap-2 pt-1">
                  <span className="reading font-mono">
                    {(results.risk.confidence * 100).toFixed(0)}%
                  </span>
                  <span className="text-xs text-[var(--ui-text-muted)] font-mono">
                    model confidence
                  </span>
                </div>
                <p className="text-[11px] text-[var(--ui-text-secondary)] pt-2 border-t border-[var(--ui-hairline)]">
                  Microvascular biomarkers fused with systemic clinical vitals.
                </p>
              </Card>
            )}

            {results.disease && (
              <Card cropMarks className="p-5 space-y-2">
                <div className="flex justify-between items-center gap-2 text-xs">
                  <span className="font-mono text-[11px] text-[var(--ui-text-muted)]">
                    DIABETIC RETINOPATHY
                  </span>
                  <Badge variant={results.disease.dr_grade > 1 ? 'warning' : 'ok'}>
                    Grade {results.disease.dr_grade}
                  </Badge>
                </div>
                <div className="pt-1">
                  <span className="font-serif text-base font-medium text-[var(--ui-text)]">
                    {DR_LABELS[results.disease.dr_grade] || `Grade ${results.disease.dr_grade}`}
                  </span>
                </div>
                <p className="text-[11px] text-[var(--ui-text-secondary)] pt-2 border-t border-[var(--ui-hairline)]">
                  EfficientNet-B3 5-class international severity grading.
                </p>
              </Card>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {results.biomarkers && (
              <Card className="overflow-hidden">
                <div className="panel-header">
                  <h2 className="font-serif text-sm font-medium text-[var(--ui-text)]">
                    Quantitative Vascular Biomarkers
                  </h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-[var(--ui-sunken)]/70 text-[var(--ui-text-muted)] border-b border-[var(--ui-hairline)] font-mono text-[11px]">
                      <tr>
                        <th className="px-4 py-2.5 font-medium">Biomarker</th>
                        <th className="px-4 py-2.5 font-medium">Measured</th>
                        <th className="px-4 py-2.5 font-medium">Reference</th>
                        <th className="px-4 py-2.5 font-medium text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--ui-hairline)]">
                      {Object.entries(results.biomarkers).map(([key, val]) => {
                        if (val == null) return null;
                        const ref = BIOMARKER_REF[key];
                        if (!ref) return null;
                        const st = biomarkerStatus(key, val as number);
                        return (
                          <tr
                            key={key}
                            className="hover:bg-[var(--ui-sunken)]/40 transition-colors"
                          >
                            <td className="px-4 py-3 font-medium text-[var(--ui-text)]">
                              {ref.label}
                            </td>
                            <td className="px-4 py-3 font-mono text-[var(--ui-text)] font-medium">
                              {typeof val === 'number' ? val.toFixed(3) : val}
                              {ref.unit}
                            </td>
                            <td className="px-4 py-3 font-mono text-[11px] text-[var(--ui-text-muted)]">
                              {ref.range}
                            </td>
                            <td className="px-4 py-3 text-right">
                              <Badge
                                variant={
                                  st === 'abnormal'
                                    ? 'destructive'
                                    : st === 'warning'
                                    ? 'warning'
                                    : 'ok'
                                }
                              >
                                {st === 'abnormal'
                                  ? 'Abnormal'
                                  : st === 'warning'
                                  ? 'Borderline'
                                  : 'Normal'}
                              </Badge>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}

            <div className="space-y-4">
              {results.disease && (
                <Card className="p-5 space-y-4">
                  <div className="flex justify-between items-center border-b border-[var(--ui-hairline)] pb-3">
                    <h2 className="font-serif text-sm font-medium text-[var(--ui-text)]">
                      DR Class Probabilities
                    </h2>
                    <span className="font-mono text-[11px] text-[var(--ui-text-muted)]">
                      Top: {(results.disease.dr_probability * 100).toFixed(1)}%
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {results.disease.class_probabilities.map((prob, i) => (
                      <div key={i} className="space-y-1 text-xs">
                        <div className="flex justify-between text-[11px]">
                          <span className="text-[var(--ui-text-secondary)]">
                            Grade {i} ({DR_LABELS[i]?.split(' ')[0] || `Class ${i}`})
                          </span>
                          <span className="font-mono text-[var(--ui-text)]">
                            {(prob * 100).toFixed(1)}%
                          </span>
                        </div>
                        <div className="h-2 w-full bg-[var(--ui-sunken)] rounded-pill overflow-hidden border border-[var(--ui-hairline)]">
                          <div
                            className={`h-full rounded-pill ${
                              i === results.disease?.dr_grade
                                ? 'bg-[var(--ui-vermilion)]'
                                : 'bg-[var(--ui-text-muted)]/35'
                            }`}
                            style={{ width: `${Math.max(2, prob * 100)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              {results.risk?.reasons && results.risk.reasons.length > 0 && (
                <Card className="p-4 bg-[var(--ui-sunken)]/60 space-y-2">
                  <h3 className="text-xs font-medium text-[var(--ui-text)] flex items-center gap-1.5">
                    <AlertTriangle
                      className="w-3.5 h-3.5 text-[var(--ui-amber)]"
                      strokeWidth={1.5}
                    />
                    <span>Clinical Risk Justifications</span>
                  </h3>
                  <ul className="space-y-1.5 text-xs text-[var(--ui-text-secondary)]">
                    {results.risk.reasons.map((r, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-[var(--ui-accent-text)] font-mono">&middot;</span>
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Button asChild variant="vermilion" size="sm">
              <Link to="/analysis/new">Run Another Scan</Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/reports">View Reports Archive</Link>
            </Button>
          </div>
        </div>
      )}

      {status === 'failed' && (
        <Card className="p-8 max-w-xl mx-auto text-center space-y-4">
          <XCircle className="w-10 h-10 text-[var(--ui-signal)] mx-auto" strokeWidth={1.5} />
          <h2 className="font-serif text-base font-medium text-[var(--ui-text)]">
            Pipeline Execution Failed
          </h2>
          <p className="text-xs text-[var(--ui-text-secondary)]">
            {results?.error_message ||
              'An unexpected error occurred during neural inference. Verify scan formatting and retry.'}
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Button asChild variant="vermilion" size="sm">
              <Link to="/analysis/new">Retry Upload</Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/dashboard">Dashboard</Link>
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
