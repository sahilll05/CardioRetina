import { useState } from 'react';
import { Search, Download, Eye, Plus, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSessionDataStore } from '@/store/sessionDataStore';
import { resolveMediaUrl } from '@/hooks/useAnalysis';
import { openPrintableClinicalReport } from '@/lib/reportGenerator';
import { PageHeader } from '@/components/instrument/PageHeader';
import { CopyId } from '@/components/instrument/CopyId';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const DR_LABELS: Record<number, string> = {
  0: 'No DR',
  1: 'Mild NPDR',
  2: 'Moderate NPDR',
  3: 'Severe NPDR',
  4: 'Proliferative DR',
};

export function ReportsList() {
  const analyses = useSessionDataStore((s) => s.analyses);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'HIGH' | 'MODERATE' | 'LOW'>('all');

  const completed = analyses.filter((a) => a.status === 'completed');

  const filtered = completed.filter((a) => {
    const riskLevel = a.results?.risk?.risk_level;
    const matchesFilter = filter === 'all' || riskLevel === filter;
    const matchesSearch =
      !search ||
      a.job_id.toLowerCase().includes(search.toLowerCase()) ||
      a.patient_name.toLowerCase().includes(search.toLowerCase()) ||
      a.patient_id.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        kicker="[ 04 // DIAGNOSTIC ARCHIVE ]"
        title="Clinical"
        italicWord="Reports"
        description="Completed retinal screening records saved locally in your browser session with one-click print-to-PDF export."
        actions={
          <Button asChild variant="vermilion" size="sm">
            <Link to="/analysis/new">
              <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
              New Analysis
            </Link>
          </Button>
        }
      />

      {/* Filter Bar */}
      <Card className="p-3.5 flex flex-wrap gap-3 items-center justify-between">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--ui-text-muted)]"
            strokeWidth={1.5}
          />
          <input
            aria-label="Search report by job ID or patient"
            placeholder="Search report by job ID or patient…"
            className="w-full pl-9 pr-3 py-2 bg-[var(--ui-sunken)] border border-[var(--ui-hairline)] text-[var(--ui-text)] placeholder:text-[var(--ui-text-muted)] focus:outline-none focus:border-[var(--ui-hairline-strong)] text-xs rounded-control"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {(['all', 'HIGH', 'MODERATE', 'LOW'] as const).map((f) => {
            const isSelected = filter === f;
            const label =
              f === 'all'
                ? 'All reports'
                : f === 'HIGH'
                ? 'High risk'
                : f === 'MODERATE'
                ? 'Moderate risk'
                : 'Low risk';

            return (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 text-xs rounded-control transition-colors duration-150 border ${
                  isSelected
                    ? 'border-[var(--ui-hairline-strong)] bg-[var(--ui-raised)] text-[var(--ui-text)] font-medium'
                    : 'border-transparent text-[var(--ui-text-muted)] hover:bg-[var(--ui-sunken)] hover:text-[var(--ui-text)]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </Card>

      {/* Archive Table */}
      {filtered.length === 0 ? (
        <Card className="p-10 text-center text-[var(--ui-text-muted)] text-xs space-y-3">
          <FileText className="w-8 h-8 opacity-60 mx-auto" strokeWidth={1.5} />
          <p>
            {search || filter !== 'all'
              ? 'No reports match the selected filters.'
              : 'No completed analysis reports in this browser session yet.'}
          </p>
          <Button asChild variant="outline" size="sm">
            <Link to="/analysis/new">Run First Analysis</Link>
          </Button>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[var(--ui-sunken)]/70 text-[var(--ui-text-muted)] border-b border-[var(--ui-hairline)] font-mono text-[11px]">
                <tr>
                  <th className="px-4 py-3 font-medium">Job Identifier</th>
                  <th className="px-4 py-3 font-medium">Patient</th>
                  <th className="px-4 py-3 font-medium">CV Risk</th>
                  <th className="px-4 py-3 font-medium">DR Grade</th>
                  <th className="px-4 py-3 font-medium">Completed</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--ui-hairline)]">
                {filtered.map((a) => {
                  const riskLevel = a.results?.risk?.risk_level;
                  const drGrade = a.results?.disease?.dr_grade;
                  const reportUrl = a.results?.report_url
                    ? resolveMediaUrl(a.results.report_url)
                    : '';

                  return (
                    <tr
                      key={a.job_id}
                      className="hover:bg-[var(--ui-sunken)]/45 transition-colors duration-100"
                    >
                      <td className="px-4 py-3">
                        <CopyId value={a.job_id} />
                      </td>
                      <td className="px-4 py-3 font-medium text-[var(--ui-text)]">
                        {a.patient_name}
                      </td>
                      <td className="px-4 py-3">
                        {riskLevel ? (
                          <Badge
                            variant={
                              riskLevel === 'HIGH'
                                ? 'destructive'
                                : riskLevel === 'MODERATE'
                                ? 'warning'
                                : 'ok'
                            }
                            pulseDot={riskLevel === 'HIGH'}
                          >
                            {riskLevel} RISK
                          </Badge>
                        ) : (
                          <span className="text-[var(--ui-text-muted)]">N/A</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-[var(--ui-text-secondary)]">
                        {drGrade != null ? (
                          <span>
                            Grade {drGrade} &middot; {DR_LABELS[drGrade] || ''}
                          </span>
                        ) : (
                          'N/A'
                        )}
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] text-[var(--ui-text-muted)]">
                        {a.completed_at
                          ? new Date(a.completed_at).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                            })
                          : 'N/A'}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Button asChild variant="outline" size="sm">
                            <Link to={`/analysis/${a.job_id}`}>
                              <Eye className="h-3.5 w-3.5" strokeWidth={1.5} /> View
                            </Link>
                          </Button>
                          {reportUrl ? (
                            <Button asChild variant="secondary" size="sm">
                              <a
                                href={reportUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                download
                              >
                                <Download className="h-3.5 w-3.5" strokeWidth={1.5} /> PDF
                              </a>
                            </Button>
                          ) : (
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => openPrintableClinicalReport(a)}
                            >
                              <Download className="h-3.5 w-3.5" strokeWidth={1.5} /> PDF
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
