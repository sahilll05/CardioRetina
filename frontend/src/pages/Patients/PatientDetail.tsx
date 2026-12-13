import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Phone,
  Mail,
  Trash2,
  Edit2,
  Activity,
  Calendar,
  Plus,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { usePatients, type PatientData, type PatientCreate } from '@/hooks/usePatients';
import { useVisits, type VisitData, type VisitCreate } from '@/hooks/useVisits';
import { AddPatientModal } from '@/components/modals/AddPatientModal';
import { AddVisitModal } from '@/components/modals/AddVisitModal';
import { ConfirmDialog } from '@/components/modals/ConfirmDialog';
import { CopyId } from '@/components/instrument/CopyId';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { RiskTrendChart } from '@/components/charts/RiskTrendChart';

function VisitRow({ visit }: { visit: VisitData }) {
  return (
    <Card interactive className="p-4 space-y-3">
      <div className="flex flex-wrap justify-between items-center gap-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <CopyId value={visit.visit_id} />
          <span className="font-mono text-xs text-[var(--ui-text-muted)]">
            {new Date(visit.visit_date).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            })}
          </span>
        </div>
        <Button asChild size="sm" variant="secondary">
          <Link to={`/analysis/new?visitId=${visit.visit_id}`}>
            <Activity className="w-3.5 h-3.5 text-[var(--ui-accent-text)]" strokeWidth={1.5} />
            Analyze Retinal Scan
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-3 border-t border-[var(--ui-hairline)]">
        <div>
          <span className="text-[var(--ui-text-muted)] block text-[11px] font-mono">
            BLOOD PRESSURE
          </span>
          <span className="font-mono text-[var(--ui-text)] font-medium mt-0.5 block">
            {visit.bp_systolic && visit.bp_diastolic
              ? `${visit.bp_systolic}/${visit.bp_diastolic} mmHg`
              : '—'}
          </span>
        </div>
        <div>
          <span className="text-[var(--ui-text-muted)] block text-[11px] font-mono">
            FASTING GLUCOSE
          </span>
          <span className="font-mono text-[var(--ui-text)] font-medium mt-0.5 block">
            {visit.blood_sugar ? `${visit.blood_sugar} mg/dL` : '—'}
          </span>
        </div>
        <div>
          <span className="text-[var(--ui-text-muted)] block text-[11px] font-mono">
            CHOLESTEROL
          </span>
          <span className="font-mono text-[var(--ui-text)] font-medium mt-0.5 block">
            {visit.cholesterol ? `${visit.cholesterol} mg/dL` : '—'}
          </span>
        </div>
        <div>
          <span className="text-[var(--ui-text-muted)] block text-[11px] font-mono">HBA1C</span>
          <span className="font-mono text-[var(--ui-text)] font-medium mt-0.5 block">
            {visit.hba1c ? `${visit.hba1c}%` : '—'}
          </span>
        </div>
      </div>
    </Card>
  );
}

export function PatientDetail() {
  const { patientId } = useParams<{ patientId: string }>();
  const navigate = useNavigate();
  const [patient, setPatient] = useState<PatientData | null>(null);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [visitModalOpen, setVisitModalOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'visits'>('overview');

  const { getPatient, updatePatient, deletePatient } = usePatients();
  const { visits, loading: visitsLoading, fetchPatientVisits, createVisit } = useVisits();

  useEffect(() => {
    if (!patientId) return;
    setLoading(true);
    Promise.all([getPatient(patientId).then(setPatient), fetchPatientVisits(patientId)]).finally(
      () => setLoading(false)
    );
  }, [patientId, getPatient, fetchPatientVisits]);

  const handleUpdate = async (data: PatientCreate) => {
    if (!patient) return null;
    const updated = await updatePatient(patient.patient_id, data);
    if (updated) setPatient(updated);
    return updated;
  };

  const handleDelete = async () => {
    if (!patient) return;
    setIsDeleting(true);
    const ok = await deletePatient(patient.patient_id);
    setIsDeleting(false);
    if (ok) navigate('/patients');
  };

  const handleCreateVisit = async (data: VisitCreate) => {
    const result = await createVisit(data);
    if (result && patientId) {
      await fetchPatientVisits(patientId);
    }
    return result;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-[var(--ui-text-muted)] text-xs gap-2">
        <Loader2 className="h-4 w-4 animate-spin text-[var(--ui-vermilion)]" />
        <span>Loading patient dossier…</span>
      </div>
    );
  }

  if (!patient) {
    return (
      <Card className="p-8 text-center text-[var(--ui-text-muted)] text-xs space-y-3 max-w-md mx-auto my-12">
        <AlertCircle className="h-8 w-8 text-[var(--ui-signal)] mx-auto" strokeWidth={1.5} />
        <p>Patient record not found in this local session.</p>
        <Button onClick={() => navigate('/patients')} variant="outline" size="sm">
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} /> Return to Directory
        </Button>
      </Card>
    );
  }

  const initials = patient.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const hasHighRisk = patient.diabetes_history && patient.hypertension;

  const trendData = visits.length
    ? [...visits].reverse().map((v, i) => {
        let score = 1;
        if ((v.bp_systolic ?? 0) > 140) score += 2;
        if ((v.blood_sugar ?? 0) > 140) score += 2;
        if ((v.cholesterol ?? 0) > 200) score += 1;
        if (patient.diabetes_history) score += 2;
        return {
          date: `Visit ${i + 1}`,
          score: Math.min(10, score),
          level: score >= 7 ? 'HIGH' : score >= 3 ? 'MODERATE' : 'LOW',
        };
      })
    : undefined;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--ui-hairline)]">
        <button
          type="button"
          onClick={() => navigate('/patients')}
          className="inline-flex items-center gap-1.5 text-xs text-[var(--ui-text-secondary)] hover:text-[var(--ui-text)] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span className="font-mono">Patient Directory</span>
        </button>

        <div className="flex items-center gap-2">
          <Button onClick={() => setEditOpen(true)} variant="outline" size="sm">
            <Edit2 className="h-3.5 w-3.5" strokeWidth={1.5} /> Edit Record
          </Button>
          <Button onClick={() => setDeleteOpen(true)} variant="destructive" size="sm">
            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} /> Delete
          </Button>
        </div>
      </div>

      {/* Patient Profile Banner */}
      <Card cropMarks className="p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-5">
          <div className="flex items-center gap-4 min-w-0">
            <div className="h-14 w-14 rounded-control border border-[var(--ui-hairline-strong)] bg-[var(--ui-sunken)] flex items-center justify-center text-[var(--ui-accent-text)] font-mono font-semibold text-base shrink-0">
              {initials}
            </div>
            <div className="min-w-0 space-y-1.5">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--ui-accent-text)]">
                [ CLINICAL DOSSIER ]
              </div>
              <h1 className="font-serif text-xl sm:text-2xl font-medium text-[var(--ui-text)]">
                {patient.name}
              </h1>
              <div className="flex flex-wrap items-center gap-2.5 text-xs text-[var(--ui-text-muted)]">
                <CopyId value={patient.patient_id} />
                <span className="font-mono">
                  {patient.age} yrs &middot; {patient.gender || 'Not specified'}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-[var(--ui-text-secondary)]">
                {patient.phone && (
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    <Phone className="h-3 w-3 text-[var(--ui-text-muted)]" strokeWidth={1.5} />{' '}
                    {patient.phone}
                  </span>
                )}
                {patient.email && (
                  <span className="inline-flex items-center gap-1.5 min-w-0">
                    <Mail className="h-3 w-3 text-[var(--ui-text-muted)] shrink-0" strokeWidth={1.5} />
                    <a
                      href={`mailto:${patient.email}`}
                      className="hover:text-[var(--ui-accent-text)] transition-colors truncate"
                    >
                      {patient.email}
                    </a>
                  </span>
                )}
              </div>
            </div>
          </div>

          <Button asChild variant="vermilion" size="sm">
            <Link to={`/analysis/new?patientId=${patient.patient_id}`}>
              <Activity className="w-3.5 h-3.5" strokeWidth={1.5} />
              New Retinal Scan
            </Link>
          </Button>
        </div>
      </Card>

      {/* Section Tabs */}
      <div className="flex border-b border-[var(--ui-hairline)] gap-6 text-xs">
        <button
          type="button"
          className={`pb-3 font-medium transition-colors border-b-2 -mb-px ${
            activeTab === 'overview'
              ? 'border-[var(--ui-vermilion)] text-[var(--ui-text)]'
              : 'border-transparent text-[var(--ui-text-muted)] hover:text-[var(--ui-text)]'
          }`}
          onClick={() => setActiveTab('overview')}
        >
          Clinical Summary
        </button>
        <button
          type="button"
          className={`pb-3 font-medium transition-colors border-b-2 -mb-px flex items-center gap-1.5 ${
            activeTab === 'visits'
              ? 'border-[var(--ui-vermilion)] text-[var(--ui-text)]'
              : 'border-transparent text-[var(--ui-text-muted)] hover:text-[var(--ui-text)]'
          }`}
          onClick={() => setActiveTab('visits')}
        >
          <span>Visits History</span>
          <Badge variant="secondary" className="font-mono text-[10px]">
            {visits.length}
          </Badge>
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <Card className="p-4">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--ui-text-muted)] block mb-1">
                Clinical Visits
              </span>
              <span className="reading">{visits.length}</span>
            </Card>
            <Card className="p-4">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--ui-text-muted)] block mb-1">
                Registered Since
              </span>
              <span className="reading font-mono">
                {new Date(patient.created_at).getFullYear()}
              </span>
            </Card>
            <Card className="p-4 space-y-2">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--ui-text-muted)] block">
                Baseline Profile
              </span>
              <div>
                {hasHighRisk ? (
                  <Badge variant="destructive">High Risk History</Badge>
                ) : patient.diabetes_history || patient.hypertension ? (
                  <Badge variant="warning">Moderate Risk History</Badge>
                ) : (
                  <Badge variant="ok">Clear Baseline</Badge>
                )}
              </div>
              <div className="flex gap-2 flex-wrap text-[11px] text-[var(--ui-text-secondary)]">
                {patient.diabetes_history && <span>&middot; Diabetes</span>}
                {patient.hypertension && <span>&middot; Hypertension</span>}
              </div>
            </Card>
          </div>

          <Card className="overflow-hidden">
            <div className="panel-header flex items-center justify-between">
              <h2 className="font-serif text-sm font-medium text-[var(--ui-text)]">
                Metabolic Risk Trajectory
              </h2>
              <Badge variant="cool" className="font-mono text-[10px]">
                Longitudinal Score
              </Badge>
            </div>
            <div className="p-4">
              <RiskTrendChart data={trendData} />
            </div>
          </Card>

          {visits.length > 0 && (
            <Card className="overflow-hidden">
              <div className="panel-header">
                <h2 className="font-serif text-sm font-medium text-[var(--ui-text)]">
                  Most Recent Visit Vitals
                </h2>
              </div>
              <div className="p-4">
                <VisitRow visit={visits[0]} />
              </div>
            </Card>
          )}
        </div>
      )}

      {activeTab === 'visits' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center text-xs">
            <span className="font-mono text-[var(--ui-text-muted)]">
              {visits.length} logged visit{visits.length !== 1 ? 's' : ''}
            </span>
            <Button onClick={() => setVisitModalOpen(true)} variant="vermilion" size="sm">
              <Plus className="w-3.5 h-3.5" strokeWidth={1.5} /> Log New Visit
            </Button>
          </div>

          {visitsLoading ? (
            <div className="flex items-center justify-center h-32 text-[var(--ui-text-muted)] text-xs gap-2">
              <Loader2 className="h-4 w-4 animate-spin text-[var(--ui-vermilion)]" />
              <span>Fetching visits…</span>
            </div>
          ) : visits.length === 0 ? (
            <Card className="p-8 text-center text-[var(--ui-text-muted)] text-xs space-y-3">
              <Calendar className="w-6 h-6 mx-auto opacity-60" strokeWidth={1.5} />
              <p>No visits logged for this patient yet.</p>
              <Button onClick={() => setVisitModalOpen(true)} variant="outline" size="sm">
                <Plus className="w-3.5 h-3.5" strokeWidth={1.5} /> Log Initial Visit
              </Button>
            </Card>
          ) : (
            <div className="space-y-3">
              {visits.map((v) => (
                <VisitRow key={v.visit_id} visit={v} />
              ))}
            </div>
          )}
        </div>
      )}

      <AddPatientModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        onSave={handleUpdate}
        editPatient={patient}
      />

      <AddVisitModal
        open={visitModalOpen}
        patientId={patient.patient_id}
        onClose={() => setVisitModalOpen(false)}
        onSave={handleCreateVisit}
      />

      <ConfirmDialog
        open={deleteOpen}
        title="Delete Patient Record"
        description={`This action will permanently remove "${patient.name}" and all associated visit entries from your local browser session.`}
        confirmLabel="Confirm Deletion"
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteOpen(false)}
      />
    </div>
  );
}
