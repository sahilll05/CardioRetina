import type { SessionAnalysisRecord } from '@/store/sessionDataStore';

const DR_LABELS: Record<number, string> = {
  0: 'No Apparent Retinopathy',
  1: 'Mild Non-Proliferative (NPDR)',
  2: 'Moderate Non-Proliferative (NPDR)',
  3: 'Severe Non-Proliferative (NPDR)',
  4: 'Proliferative Retinopathy (PDR)',
};

/**
 * Open a clean, print-ready clinical report in a new tab for browser PDF export.
 */
export function openPrintableClinicalReport(record: SessionAnalysisRecord): void {
  const results = record.results;
  if (!results) return;

  const printWindow = window.open('', '_blank', 'width=900,height=1000');
  if (!printWindow) return;

  const drGrade = results.disease?.dr_grade;
  const drLabel = drGrade !== undefined ? DR_LABELS[drGrade] || `Grade ${drGrade}` : 'N/A';

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>CardioRetina Clinical Report — ${record.job_id}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #111827; margin: 40px; line-height: 1.5; }
    h1 { font-size: 20px; margin: 0 0 4px 0; }
    .meta { color: #4b5563; font-size: 12px; margin-bottom: 24px; border-bottom: 1px solid #d1d5db; padding-bottom: 12px; }
    .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 24px; }
    .card { border: 1px solid #d1d5db; border-radius: 6px; padding: 12px; }
    .label { font-size: 11px; color: #6b7280; text-transform: uppercase; }
    .value { font-size: 18px; font-weight: 600; margin-top: 4px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 24px; font-size: 13px; }
    th, td { border-bottom: 1px solid #e5e7eb; padding: 8px 10px; text-align: left; }
    th { background: #f9fafb; font-weight: 600; color: #374151; }
    .reasons { background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 6px; padding: 14px; font-size: 13px; }
    .footer { margin-top: 32px; font-size: 11px; color: #6b7280; border-top: 1px solid #e5e7eb; padding-top: 10px; }
    @media print { body { margin: 20px; } }
  </style>
</head>
<body>
  <h1>CardioRetina AI — Retinal Microvascular Clinical Report</h1>
  <div class="meta">
    Job ID: <strong>${record.job_id}</strong> &nbsp;|&nbsp;
    Patient: <strong>${record.patient_name}</strong> (${record.patient_id}) &nbsp;|&nbsp;
    Date: ${new Date(record.completed_at || record.created_at).toLocaleString()}
  </div>

  <div class="grid">
    <div class="card">
      <div class="label">Systemic CV Risk</div>
      <div class="value">${results.risk?.risk_level ?? 'N/A'} RISK</div>
    </div>
    <div class="card">
      <div class="label">Diabetic Retinopathy</div>
      <div class="value">${drGrade !== undefined ? `Grade ${drGrade}` : 'N/A'}</div>
      <div style="font-size:12px;color:#4b5563;">${drLabel}</div>
    </div>
    <div class="card">
      <div class="label">Optical Quality Score</div>
      <div class="value">${results.quality ? `${(results.quality.quality_score * 100).toFixed(1)}%` : 'N/A'}</div>
    </div>
  </div>

  <table>
    <thead>
      <tr><th>Biomarker</th><th>Measured Value</th><th>Clinical Reference</th></tr>
    </thead>
    <tbody>
      <tr><td>Arteriolar-to-Venular Ratio (A/V)</td><td>${results.biomarkers?.av_ratio?.toFixed(3) ?? '—'}</td><td>0.65 – 0.80</td></tr>
      <tr><td>Vessel Area Density</td><td>${results.biomarkers?.vessel_density?.toFixed(3) ?? '—'}</td><td>0.10 – 0.15</td></tr>
      <tr><td>Vascular Tortuosity Index</td><td>${results.biomarkers?.tortuosity?.toFixed(3) ?? '—'}</td><td>&lt; 1.20</td></tr>
      <tr><td>Bifurcation Branching Angle</td><td>${results.biomarkers?.branching_angle?.toFixed(1) ?? '—'}°</td><td>85° – 95°</td></tr>
    </tbody>
  </table>

  <div class="reasons">
    <strong>Clinical Risk Justifications:</strong>
    <ul>
      ${(results.risk?.reasons || ['No automated justifications recorded.']).map((r) => `<li>${r}</li>`).join('')}
    </ul>
  </div>

  <div class="footer">
    Generated locally in browser session &bull; Clinical decision-support aid — not an autonomous diagnosis.
  </div>
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`;

  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
}
