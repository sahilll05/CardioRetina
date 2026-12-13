import {
  Users,
  Activity,
  AlertTriangle,
  Plus,
  Eye,
  ArrowRight,
  FileText,
} from 'lucide-react';
import { PipelineShowcase } from '@/components/pipeline/PipelineShowcase';
import { Link } from 'react-router-dom';
import { useSessionDataStore } from '@/store/sessionDataStore';
import { useWsStore } from '@/store/wsStore';
import { AlertsTicker } from '@/components/dashboard/AlertsTicker';
import { PageHeader } from '@/components/instrument/PageHeader';
import { NumberTicker } from '@/components/instrument/NumberTicker';
import { CopyId } from '@/components/instrument/CopyId';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DRGradeChart } from '@/components/charts/DRGradeChart';
import { RiskDistributionChart } from '@/components/charts/RiskDistributionChart';

function StatBlock({
  title,
  value,
  unit,
  icon: Icon,
  tone = 'default',
  cropMarks = false,
}: {
  title: string;
  value: number;
  unit?: string;
  icon: React.ElementType;
  tone?: 'default' | 'accent' | 'ok' | 'warning';
  cropMarks?: boolean;
}) {
  const iconClass =
    tone === 'warning'
      ? 'text-[var(--ui-signal)]'
      : tone === 'accent'
      ? 'text-[var(--ui-accent-text)]'
      : tone === 'ok'
      ? 'text-[var(--ui-verdigris)]'
      : 'text-[var(--ui-text-muted)]';

  return (
    <Card cropMarks={cropMarks} interactive className="p-5 flex flex-col justify-between gap-4">
      <div className="flex items-center justify-between gap-2 text-xs text-[var(--ui-text-muted)]">
        <span className="font-mono text-[11px] uppercase tracking-wider">{title}</span>
        <Icon className={`w-4 h-4 shrink-0 ${iconClass}`} strokeWidth={1.5} />
      </div>
      <div className="flex items-baseline gap-2">
        <span className="font-mono text-2xl font-medium text-[var(--ui-text)]">
          <NumberTicker value={value} />
        </span>
        {unit && (
          <span className="text-xs text-[var(--ui-text-muted)] font-mono">{unit}</span>
        )}
      </div>
    </Card>
  );
}

export function Dashboard() {
  const patients = useSessionDataStore((s) => s.patients);
  const clinicianProfile = useSessionDataStore((s) => s.clinicianProfile);
  const analyses = useSessionDataStore((s) => s.analyses);
  const { criticalAlerts } = useWsStore();

  const totalPatients = patients.length;
  const completedCount = analyses.filter((a) => a.status === 'completed').length;
  const highRiskAnalyses = analyses.filter(
    (a) => a.status === 'completed' && a.results?.risk?.risk_level === 'HIGH'
  ).length;
  const highRiskCount = criticalAlerts.length + highRiskAnalyses;

  return (
    <div className="space-y-6">
      <AlertsTicker />

      <PageHeader
        kicker="[ 01 // WORKSTATION OVERVIEW ]"
        title="Clinical Telemetry"
        italicWord="Console"
        description={`Active session for ${clinicianProfile.name} (${clinicianProfile.specialization}). Patient cohort and clinical reports reside locally in browser session storage.`}
        actions={
          <>
            <Button asChild variant="outline" size="sm">
              <Link to="/patients">
                <Users className="h-3.5 w-3.5" strokeWidth={1.5} />
                Cohort Registry
              </Link>
            </Button>
            <Button asChild variant="vermilion" size="sm">
              <Link to="/analysis/new">
                <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                Analyze Retinal Scan
              </Link>
            </Button>
          </>
        }
      />

      {/* Telemetry Metrics Row */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <StatBlock
          title="Session Cohort"
          value={totalPatients}
          unit="patients"
          icon={Users}
          tone="ok"
        />
        <StatBlock
          title="Pipeline Reports"
          value={completedCount}
          unit="completed"
          icon={FileText}
          tone="accent"
        />
        <StatBlock
          title="Inference Runtime"
          value={15}
          unit="sec avg"
          icon={Activity}
          tone="default"
        />
        <StatBlock
          title="Priority Alerts"
          value={highRiskCount}
          unit="high risk"
          icon={AlertTriangle}
          tone={highRiskCount > 0 ? 'warning' : 'default'}
          cropMarks={highRiskCount > 0}
        />
      </div>

      {/* Interactive Animated Retinal Process Pipeline */}
      <PipelineShowcase />

      {/* Recharts Clinical Telemetry Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7 overflow-hidden">
          <div className="panel-header flex items-center justify-between gap-2">
            <h2 className="font-serif text-sm font-medium text-[var(--ui-text)]">
              Reference DR Grade Benchmarks (APTOS 2019)
            </h2>
            <Badge variant="secondary" className="font-mono text-[10px]">
              3,662 Scans
            </Badge>
          </div>
          <div className="p-4">
            <DRGradeChart />
          </div>
        </Card>

        <Card className="lg:col-span-5 overflow-hidden">
          <div className="panel-header flex items-center justify-between gap-2">
            <h2 className="font-serif text-sm font-medium text-[var(--ui-text)]">
              Stratification Risk Distribution
            </h2>
            <Badge variant="accent" className="font-mono text-[10px]">
              Baseline Mix
            </Badge>
          </div>
          <div className="p-4">
            <RiskDistributionChart />
          </div>
        </Card>
      </div>

      {/* Recent Cohort Table */}
      <Card className="overflow-hidden">
        <div className="panel-header flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-base font-medium text-[var(--ui-text)]">
              Recent Patient Cohort
            </h2>
            <p className="text-xs text-[var(--ui-text-muted)] mt-0.5">
              Active cases stored in your local browser session
            </p>
          </div>
          <Button asChild variant="ghost" size="sm">
            <Link to="/patients" className="inline-flex items-center gap-1.5">
              View Full Directory <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
            </Link>
          </Button>
        </div>

        <div>
          {patients.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 px-4 text-xs text-[var(--ui-text-muted)] gap-3">
              <p>No patient records in current browser session.</p>
              <Button asChild size="sm" variant="outline">
                <Link to="/patients">Create First Patient Record</Link>
              </Button>
            </div>
          ) : (
            <>
              {/* Mobile Stacked Patient List */}
              <div className="md:hidden divide-y divide-[var(--ui-hairline)]">
                {patients.slice(0, 8).map((p) => {
                  const hasHistory = p.diabetes_history || p.hypertension;
                  return (
                    <div key={p.patient_id} className="p-4 space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 space-y-1">
                          <Link
                            to={`/patients/${p.patient_id}`}
                            className="font-medium text-sm text-[var(--ui-text)] hover:text-[var(--ui-accent-text)] block truncate"
                          >
                            {p.name}
                          </Link>
                          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-[var(--ui-text-muted)]">
                            <CopyId value={p.patient_id} />
                            <span>{p.age} yrs &middot; {p.gender || 'N/A'}</span>
                          </div>
                        </div>
                        <div className="inline-flex items-center gap-1 shrink-0">
                          <Button asChild variant="outline" size="sm">
                            <Link
                              to={`/patients/${p.patient_id}`}
                              aria-label={`View patient ${p.name}`}
                            >
                              <Eye className="h-3.5 w-3.5" strokeWidth={1.5} />
                            </Link>
                          </Button>
                          <Button asChild variant="secondary" size="sm">
                            <Link
                              to={`/analysis/new?patientId=${p.patient_id}`}
                              aria-label={`Start scan for ${p.name}`}
                            >
                              <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                            </Link>
                          </Button>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {p.diabetes_history && <Badge variant="warning">Diabetes</Badge>}
                        {p.hypertension && <Badge variant="destructive">Hypertension</Badge>}
                        {!hasHistory && (
                          <span className="text-[var(--ui-text-muted)] text-[11px]">Clear baseline</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Desktop Cohort Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-[var(--ui-sunken)]/70 text-[var(--ui-text-muted)] border-b border-[var(--ui-hairline)] font-mono text-[11px]">
                    <tr>
                      <th className="px-4 py-3 font-medium">Patient</th>
                      <th className="px-4 py-3 font-medium">Identifier</th>
                      <th className="px-4 py-3 font-medium">Age / Sex</th>
                      <th className="px-4 py-3 font-medium">Clinical History</th>
                      <th className="px-4 py-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--ui-hairline)]">
                    {patients.slice(0, 8).map((p) => {
                      const hasHistory = p.diabetes_history || p.hypertension;
                      return (
                        <tr
                          key={p.patient_id}
                          className="hover:bg-[var(--ui-sunken)]/45 transition-colors duration-150"
                        >
                          <td className="px-4 py-3 font-medium text-[var(--ui-text)]">
                            <Link
                              to={`/patients/${p.patient_id}`}
                              className="hover:text-[var(--ui-accent-text)] transition-colors"
                            >
                              {p.name}
                            </Link>
                          </td>
                          <td className="px-4 py-3">
                            <CopyId value={p.patient_id} />
                          </td>
                          <td className="px-4 py-3 font-mono text-[var(--ui-text-secondary)]">
                            {p.age} yrs &middot; {p.gender || 'N/A'}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              {p.diabetes_history && (
                                <Badge variant="warning">Diabetes</Badge>
                              )}
                              {p.hypertension && (
                                <Badge variant="destructive">Hypertension</Badge>
                              )}
                              {!hasHistory && (
                                <span className="text-[var(--ui-text-muted)] text-[11px]">
                                  Clear baseline
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <Button asChild variant="outline" size="sm">
                                <Link
                                  to={`/patients/${p.patient_id}`}
                                  aria-label={`View patient ${p.name}`}
                                  title="View patient dossier"
                                >
                                  <Eye className="h-3.5 w-3.5" strokeWidth={1.5} />
                                </Link>
                              </Button>
                              <Button asChild variant="secondary" size="sm">
                                <Link
                                  to={`/analysis/new?patientId=${p.patient_id}`}
                                  aria-label={`Start scan for ${p.name}`}
                                  title="Start new analysis"
                                >
                                  <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                                </Link>
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </Card>
    </div>
  );
}
