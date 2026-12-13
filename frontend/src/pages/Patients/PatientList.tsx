import { useState, useEffect } from 'react';
import {
  Search,
  Plus,
  ChevronLeft,
  ChevronRight,
  Activity,
  Calendar,
  MoreVertical,
  Edit2,
  Trash2,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Link } from 'react-router-dom';
import { usePatients, type PatientData, type PatientCreate } from '@/hooks/usePatients';
import { AddPatientModal } from '@/components/modals/AddPatientModal';
import { ConfirmDialog } from '@/components/modals/ConfirmDialog';
import { PageHeader } from '@/components/instrument/PageHeader';
import { CopyId } from '@/components/instrument/CopyId';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const PAGE_SIZE = 10;

function RiskBadge({ history }: { history: { diabetes: boolean; hypertension: boolean } }) {
  if (history.diabetes && history.hypertension)
    return <Badge variant="destructive">High Risk History</Badge>;
  if (history.diabetes || history.hypertension)
    return <Badge variant="warning">Moderate Risk History</Badge>;
  return <Badge variant="ok">Clear Baseline</Badge>;
}

function PatientCard({
  patient,
  onEdit,
  onDelete,
}: {
  patient: PatientData;
  onEdit: (p: PatientData) => void;
  onDelete: (p: PatientData) => void;
}) {
  const initials = patient.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <Card cropMarks interactive className="p-5 space-y-4">
      <div className="flex justify-between items-start gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-10 w-10 rounded-control border border-[var(--ui-hairline-strong)] bg-[var(--ui-sunken)] flex items-center justify-center text-[var(--ui-accent-text)] font-mono text-xs shrink-0 font-medium">
            {initials}
          </div>
          <div className="min-w-0 space-y-1">
            <h3 className="font-serif font-medium text-base text-[var(--ui-text)] truncate">
              {patient.name}
            </h3>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--ui-text-muted)]">
              <CopyId value={patient.patient_id} />
              <span className="font-mono text-[11px]">
                {patient.age} yrs &middot; {patient.gender || 'Unspecified'}
              </span>
            </div>
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="h-9 w-9 text-[var(--ui-text-muted)] hover:text-[var(--ui-text)] hover:bg-[var(--ui-raised)] transition-colors flex items-center justify-center rounded-control"
              aria-label={`Patient options for ${patient.name}`}
            >
              <MoreVertical className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="text-xs">
            <DropdownMenuItem onClick={() => onEdit(patient)} className="cursor-pointer">
              <Edit2 className="w-3.5 h-3.5 mr-2 text-[var(--ui-text-muted)]" strokeWidth={1.5} />
              Edit record
            </DropdownMenuItem>
            <DropdownMenuItem
              className="cursor-pointer text-[var(--ui-signal)] focus:text-[var(--ui-signal)]"
              onClick={() => onDelete(patient)}
            >
              <Trash2 className="w-3.5 h-3.5 mr-2" strokeWidth={1.5} />
              Delete record
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs text-[var(--ui-text-muted)] border-y border-[var(--ui-hairline)] py-2.5">
        <div className="flex items-center gap-1.5 min-w-0">
          <Calendar className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
          <span className="truncate font-mono text-[11px]">
            {new Date(patient.created_at).toLocaleDateString()}
          </span>
        </div>
        {patient.phone ? (
          <div className="flex items-center gap-1.5 min-w-0 justify-end">
            <Activity className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
            <span className="truncate font-mono text-[11px]">{patient.phone}</span>
          </div>
        ) : (
          <div className="text-right text-[11px] opacity-70">No phone</div>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5 items-center">
        <RiskBadge history={{ diabetes: patient.diabetes_history, hypertension: patient.hypertension }} />
        {patient.diabetes_history && <Badge variant="outline">Diabetes Mellitus</Badge>}
        {patient.hypertension && <Badge variant="outline">Hypertension</Badge>}
      </div>

      <div className="pt-1 flex flex-col sm:flex-row gap-2">
        <Button asChild variant="outline" size="sm" className="flex-1">
          <Link to={`/patients/${patient.patient_id}`}>Clinical Dossier</Link>
        </Button>
        <Button asChild variant="vermilion" size="sm" className="flex-1">
          <Link to={`/analysis/new?patientId=${patient.patient_id}`}>New Retinal Scan</Link>
        </Button>
      </div>
    </Card>
  );
}

export function PatientList() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editPatient, setEditPatient] = useState<PatientData | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PatientData | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { patients, fetchPatients, createPatient, updatePatient, deletePatient } = usePatients();

  useEffect(() => {
    fetchPatients();
  }, [fetchPatients]);

  const filtered = patients.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.patient_id.toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleCreate = async (data: PatientCreate) => {
    const result = await createPatient(data);
    if (result) await fetchPatients();
    return result;
  };

  const handleUpdate = async (data: PatientCreate) => {
    if (!editPatient) return null;
    const result = await updatePatient(editPatient.patient_id, data);
    if (result) {
      await fetchPatients();
      setEditPatient(null);
    }
    return result;
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    const ok = await deletePatient(deleteTarget.patient_id);
    if (ok) await fetchPatients();
    setIsDeleting(false);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        kicker="[ 02 // COHORT DIRECTORY ]"
        title="Patient"
        italicWord="Registry"
        description="Select any patient case to inspect vitals and historical retinal screenings, or register new records inside your local session."
        actions={
          <Button onClick={() => setAddModalOpen(true)} variant="vermilion" size="sm">
            <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
            Register Patient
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
            aria-label="Search patient by name or ID"
            placeholder="Search patient by name or record ID…"
            className="w-full pl-9 pr-3 py-2 bg-[var(--ui-sunken)] border border-[var(--ui-hairline)] text-[var(--ui-text)] placeholder:text-[var(--ui-text-muted)] focus:outline-none focus:border-[var(--ui-hairline-strong)] text-xs rounded-control"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <span className="font-mono text-xs text-[var(--ui-text-muted)]">
          {filtered.length} patient{filtered.length !== 1 ? 's' : ''} in session
        </span>
      </Card>

      {/* Main Grid */}
      {filtered.length === 0 ? (
        <Card className="p-10 text-center text-[var(--ui-text-muted)] text-xs space-y-3">
          <p>{search ? 'No patient records match your search.' : 'Patient registry is currently empty.'}</p>
          {!search && (
            <Button onClick={() => setAddModalOpen(true)} variant="outline" size="sm">
              <Plus className="h-3.5 w-3.5" strokeWidth={1.5} /> Initialize First Record
            </Button>
          )}
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {paginated.map((p) => (
            <PatientCard
              key={p.patient_id}
              patient={p}
              onEdit={(pat) => setEditPatient(pat)}
              onDelete={(pat) => setDeleteTarget(pat)}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-4 border-t border-[var(--ui-hairline)] text-xs text-[var(--ui-text-muted)]">
          <Button
            variant="outline"
            size="sm"
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
          >
            <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.5} /> Previous
          </Button>
          <div className="font-mono text-[11px]">
            Page {page} of {totalPages}
          </div>
          <Button
            variant="outline"
            size="sm"
            disabled={page === totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.5} />
          </Button>
        </div>
      )}

      <AddPatientModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onSave={handleCreate}
      />

      <AddPatientModal
        open={!!editPatient}
        onClose={() => setEditPatient(null)}
        onSave={handleUpdate}
        editPatient={editPatient}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Patient Record"
        description={`This action will permanently remove "${deleteTarget?.name}" (${deleteTarget?.patient_id}) and associated visit entries from this browser session.`}
        confirmLabel="Confirm Deletion"
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
