import { useState, useCallback, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  UploadCloud,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Search,
  User as UserIcon,
  Calendar,
  Plus,
  Loader2,
  X,
  Activity,
} from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { usePatients, type PatientData, type PatientCreate } from '@/hooks/usePatients';
import { useVisits, type VisitData, type VisitCreate } from '@/hooks/useVisits';
import { useAnalysis } from '@/hooks/useAnalysis';
import { useSessionDataStore } from '@/store/sessionDataStore';
import { HAS_REMOTE_API } from '@/config/api';
import { AddPatientModal } from '@/components/modals/AddPatientModal';
import { AddVisitModal } from '@/components/modals/AddVisitModal';
import { PageHeader } from '@/components/instrument/PageHeader';
import { CopyId } from '@/components/instrument/CopyId';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const steps = [
  { id: 1, title: 'Patient & Visit' },
  { id: 2, title: 'Fundus Scan' },
  { id: 3, title: 'Review & Execute' },
];

export function NewAnalysisWizard() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedPatient, setSelectedPatient] = useState<PatientData | null>(null);
  const [selectedVisit, setSelectedVisit] = useState<VisitData | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [addPatientOpen, setAddPatientOpen] = useState(false);
  const [addVisitOpen, setAddVisitOpen] = useState(false);

  const { patients, loading: pLoading, fetchPatients, createPatient } = usePatients();
  const { visits, loading: vLoading, fetchPatientVisits, createVisit } = useVisits();
  const { startAnalysis, submitting } = useAnalysis();
  const getVisitById = useSessionDataStore((s) => s.getVisitById);

  useEffect(() => {
    fetchPatients();
    const prePatientId = searchParams.get('patientId');
    if (prePatientId) {
      setSearchQuery(prePatientId);
    }
  }, [fetchPatients, searchParams]);

  useEffect(() => {
    const prePatientId = searchParams.get('patientId');
    const preVisitId = searchParams.get('visitId');

    if (preVisitId && patients.length > 0 && !selectedVisit) {
      const targetVisit = getVisitById(preVisitId);
      if (targetVisit) {
        const owner = patients.find((p) => p.id === targetVisit.patient_id);
        if (owner) {
          setSelectedPatient(owner);
          fetchPatientVisits(owner.patient_id);
          setSelectedVisit(targetVisit);
          setSearchQuery('');
          return;
        }
      }
    }

    if (prePatientId && patients.length > 0 && !selectedPatient) {
      const found = patients.find((p) => p.patient_id === prePatientId);
      if (found) {
        setSelectedPatient(found);
        fetchPatientVisits(found.patient_id);
        setSearchQuery('');
      }
    }
  }, [patients, searchParams, getVisitById, fetchPatientVisits, selectedPatient, selectedVisit]);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const selected = acceptedFiles[0];
    if (selected) {
      setFile(selected);
      setPreview(URL.createObjectURL(selected));
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/jpeg': ['.jpeg', '.jpg'], 'image/png': ['.png'] },
    maxSize: 10485760,
  });

  const handleSelectPatient = (patient: PatientData) => {
    setSelectedPatient(patient);
    setSelectedVisit(null);
    fetchPatientVisits(patient.patient_id);
  };

  const handleCreatePatient = async (data: PatientCreate) => {
    const result = await createPatient(data);
    if (result) {
      await fetchPatients();
      handleSelectPatient(result);
    }
    return result;
  };

  const handleCreateVisit = async (data: VisitCreate) => {
    const result = await createVisit(data);
    if (result && selectedPatient) {
      await fetchPatientVisits(selectedPatient.patient_id);
      setSelectedVisit(result);
    }
    return result;
  };

  const canGoToStep2 = Boolean(selectedPatient && selectedVisit);
  const canSubmit = Boolean(selectedPatient && selectedVisit && file);

  const submitAnalysis = async () => {
    if (!selectedPatient || !selectedVisit || !file) return;

    const jobId = await startAnalysis({
      patient_id: selectedPatient.patient_id,
      patient_name: selectedPatient.name,
      visit_id: String(selectedVisit.visit_id),
      age: selectedPatient.age,
      bp_systolic: selectedVisit.bp_systolic ?? undefined,
      bp_diastolic: selectedVisit.bp_diastolic ?? undefined,
      blood_sugar: selectedVisit.blood_sugar ?? undefined,
      cholesterol: selectedVisit.cholesterol ?? undefined,
      diabetes_history: selectedPatient.diabetes_history,
      image: file,
    });

    if (jobId) {
      navigate(`/analysis/${jobId}`);
    }
  };

  const filteredPatients = patients.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.patient_id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <PageHeader
        kicker="[ 03 // DIAGNOSTIC INTAKE ]"
        title="New Retinal"
        italicWord="Analysis"
        description="Select a patient and clinical visit from your local session, attach an optical fundus scan, and launch the 4-stage pipeline."
      />

      {/* Step Tracker */}
      <div className="grid grid-cols-3 gap-2">
        {steps.map((step) => {
          const isActive = step.id === currentStep;
          const isCompleted = step.id < currentStep;
          return (
            <div
              key={step.id}
              className={`p-3 rounded-control border flex items-center gap-2.5 transition-colors ${
                isActive
                  ? 'border-[var(--ui-vermilion)] bg-[var(--ui-surface)]'
                  : isCompleted
                  ? 'border-[var(--ui-verdigris-fill)]/50 bg-[var(--ui-surface)]'
                  : 'border-[var(--ui-hairline)] bg-[var(--ui-sunken)]/60'
              }`}
            >
              <div
                className={`w-6 h-6 rounded-control flex items-center justify-center text-xs font-mono shrink-0 border ${
                  isActive
                    ? 'border-[var(--ui-vermilion)] bg-[var(--ui-vermilion)] text-[#0B0D10] font-semibold'
                    : isCompleted
                    ? 'border-[var(--ui-verdigris)] bg-[var(--ui-verdigris-fill)]/15 text-[var(--ui-verdigris)]'
                    : 'border-[var(--ui-hairline)] bg-[var(--ui-canvas)] text-[var(--ui-text-muted)]'
                }`}
              >
                {isCompleted ? <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2} /> : step.id}
              </div>
              <span
                className={`text-xs font-medium truncate ${
                  isActive ? 'text-[var(--ui-text)]' : 'text-[var(--ui-text-muted)]'
                }`}
              >
                {step.title}
              </span>
            </div>
          );
        })}
      </div>

      {/* Main Wizard Card */}
      <Card cropMarks className="overflow-hidden">
        <div className="p-5 sm:p-6 min-h-[380px] flex flex-col">
          <AnimatePresence mode="wait">
            {/* Step 1: Patient & Visit */}
            {currentStep === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="space-y-6 flex-1"
              >
                {/* Patient Selection */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center pb-2 border-b border-[var(--ui-hairline)]">
                    <span className="text-xs font-medium text-[var(--ui-text)] flex items-center gap-1.5">
                      <UserIcon className="w-3.5 h-3.5 text-[var(--ui-accent-text)]" strokeWidth={1.5} />
                      Patient Record Selection
                    </span>
                    <button
                      type="button"
                      onClick={() => setAddPatientOpen(true)}
                      className="text-xs text-[var(--ui-accent-text)] hover:underline inline-flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" strokeWidth={1.5} /> New patient
                    </button>
                  </div>

                  {selectedPatient ? (
                    <div className="p-3.5 rounded-control border border-[var(--ui-hairline-strong)] bg-[var(--ui-sunken)] flex items-center justify-between gap-3">
                      <div className="min-w-0 space-y-1">
                        <p className="text-xs font-medium text-[var(--ui-text)] truncate">
                          {selectedPatient.name}
                        </p>
                        <div className="flex flex-wrap items-center gap-2">
                          <CopyId value={selectedPatient.patient_id} />
                          <span className="font-mono text-[11px] text-[var(--ui-text-muted)]">
                            {selectedPatient.age} yrs &middot; {selectedPatient.gender || 'N/A'}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPatient(null);
                          setSelectedVisit(null);
                        }}
                        className="text-[var(--ui-text-muted)] hover:text-[var(--ui-text)] p-1.5 rounded-control"
                        aria-label="Deselect patient"
                      >
                        <X className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="relative">
                        <Search
                          className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--ui-text-muted)]"
                          strokeWidth={1.5}
                        />
                        <input
                          aria-label="Search patient by name or medical record ID"
                          placeholder="Search patient by name or record ID…"
                          className="w-full pl-9 pr-3 py-2 bg-[var(--ui-sunken)] border border-[var(--ui-hairline)] text-[var(--ui-text)] placeholder:text-[var(--ui-text-muted)] focus:outline-none focus:border-[var(--ui-hairline-strong)] text-xs rounded-control"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                        />
                      </div>

                      {pLoading ? (
                        <div className="flex items-center justify-center h-20 text-xs text-[var(--ui-text-muted)] gap-2">
                          <Loader2 className="h-4 w-4 animate-spin text-[var(--ui-vermilion)]" />
                          <span>Loading records…</span>
                        </div>
                      ) : (
                        <div className="max-h-48 overflow-y-auto border border-[var(--ui-hairline)] rounded-control divide-y divide-[var(--ui-hairline)] bg-[var(--ui-sunken)]/50">
                          {filteredPatients.length === 0 ? (
                            <div className="p-4 text-center text-xs text-[var(--ui-text-muted)]">
                              No matching patient records found.
                            </div>
                          ) : (
                            filteredPatients.slice(0, 8).map((p) => (
                              <button
                                key={p.patient_id}
                                type="button"
                                className="w-full p-3 text-left hover:bg-[var(--ui-raised)] text-[var(--ui-text)] flex justify-between items-center transition-colors text-xs"
                                onClick={() => handleSelectPatient(p)}
                              >
                                <span className="font-medium truncate">{p.name}</span>
                                <span className="font-mono text-[var(--ui-text-muted)] text-[11px] shrink-0 ml-2">
                                  {p.patient_id}
                                </span>
                              </button>
                            ))
                          )}
                        </div>
                      )}
                    </>
                  )}
                </div>

                {/* Visit Selection */}
                {selectedPatient && (
                  <div className="space-y-3 pt-2">
                    <div className="flex justify-between items-center pb-2 border-b border-[var(--ui-hairline)]">
                      <span className="text-xs font-medium text-[var(--ui-text)] flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[var(--ui-accent-text)]" strokeWidth={1.5} />
                        Clinical Visit Selection
                      </span>
                      <button
                        type="button"
                        onClick={() => setAddVisitOpen(true)}
                        className="text-xs text-[var(--ui-accent-text)] hover:underline inline-flex items-center gap-1"
                      >
                        <Plus className="w-3 h-3" strokeWidth={1.5} /> Log visit
                      </button>
                    </div>

                    {vLoading ? (
                      <div className="flex items-center justify-center h-20 text-xs text-[var(--ui-text-muted)] gap-2">
                        <Loader2 className="h-4 w-4 animate-spin text-[var(--ui-vermilion)]" />
                        <span>Loading visits…</span>
                      </div>
                    ) : visits.length === 0 ? (
                      <div className="p-4 border border-dashed border-[var(--ui-hairline)] rounded-control text-center text-xs text-[var(--ui-text-muted)] space-y-2">
                        <p>No visits logged for this patient yet.</p>
                        <Button
                          type="button"
                          onClick={() => setAddVisitOpen(true)}
                          size="sm"
                          variant="outline"
                        >
                          <Plus className="w-3 h-3" strokeWidth={1.5} /> Log Today&apos;s Visit
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-48 overflow-y-auto">
                        {visits.map((v) => {
                          const isSelected = selectedVisit?.visit_id === v.visit_id;
                          return (
                            <button
                              key={v.visit_id}
                              type="button"
                              className={`w-full p-3 rounded-control border text-left transition-colors duration-150 flex justify-between items-center text-xs ${
                                isSelected
                                  ? 'border-[var(--ui-vermilion)] bg-[var(--ui-raised)] text-[var(--ui-text)] font-medium'
                                  : 'border-[var(--ui-hairline)] bg-[var(--ui-sunken)]/60 text-[var(--ui-text-secondary)] hover:bg-[var(--ui-raised)] hover:text-[var(--ui-text)]'
                              }`}
                              onClick={() => setSelectedVisit(v)}
                            >
                              <div className="flex flex-wrap items-center gap-2 min-w-0">
                                <span className="font-mono text-[11px]">{v.visit_id}</span>
                                <span className="text-[var(--ui-text-muted)]">&middot;</span>
                                <span>
                                  {new Date(v.visit_date).toLocaleDateString('en-US', {
                                    year: 'numeric',
                                    month: 'short',
                                    day: 'numeric',
                                  })}
                                </span>
                              </div>
                              {isSelected && (
                                <CheckCircle2
                                  className="w-4 h-4 text-[var(--ui-vermilion)] shrink-0"
                                  strokeWidth={2}
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            )}

            {/* Step 2: Optical Fundus Dropzone */}
            {currentStep === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="space-y-4 flex-1"
              >
                <div className="p-3 rounded-control border border-[var(--ui-hairline)] bg-[var(--ui-sunken)] text-xs text-[var(--ui-text-secondary)] flex flex-wrap justify-between items-center gap-2">
                  <span>
                    Patient: <strong className="text-[var(--ui-text)]">{selectedPatient?.name}</strong>
                  </span>
                  <span className="font-mono text-[11px]">
                    Visit #{selectedVisit?.visit_id} (
                    {selectedVisit && new Date(selectedVisit.visit_date).toLocaleDateString()})
                  </span>
                </div>

                <div
                  {...getRootProps()}
                  className={`relative border border-dashed rounded-card p-8 sm:p-10 text-center transition-colors duration-150 cursor-pointer ${
                    isDragActive
                      ? 'border-[var(--ui-vermilion)] bg-[var(--ui-vermilion)]/8 text-[var(--ui-text)]'
                      : 'border-[var(--ui-hairline-strong)] hover:border-[var(--ui-vermilion)]/70 bg-[var(--ui-sunken)]/50 text-[var(--ui-text-secondary)]'
                  }`}
                >
                  <input {...getInputProps()} aria-label="Upload retinal fundus image" />
                  <UploadCloud
                    className="w-10 h-10 mx-auto mb-3 text-[var(--ui-accent-text)]"
                    strokeWidth={1.5}
                  />
                  <p className="text-xs font-medium text-[var(--ui-text)]">
                    {isDragActive
                      ? 'Drop retinal scan file here'
                      : 'Drop retinal fundus photograph here, or click to browse'}
                  </p>
                  <p className="font-mono text-[11px] text-[var(--ui-text-muted)] mt-1.5">
                    JPEG or PNG up to 10 MB &middot; Posterior pole color fundus recommended
                  </p>
                </div>

                {preview && (
                  <div className="pt-2 flex flex-col items-center">
                    <Card cropMarks className="p-2.5 w-full max-w-sm relative">
                      <div className="absolute top-4 right-4 z-10">
                        <Badge variant="ok">Frame Ready</Badge>
                      </div>
                      <img
                        src={preview}
                        alt="Uploaded retinal fundus preview"
                        className="h-44 w-full object-cover rounded-control border border-[var(--ui-hairline)] bg-[var(--ui-sunken)]"
                      />
                      <div className="mt-2 text-center font-mono text-[11px] text-[var(--ui-text-muted)] truncate">
                        {file?.name} ({file?.size ? (file.size / 1024 / 1024).toFixed(2) : 0} MB)
                      </div>
                    </Card>
                    <button
                      type="button"
                      onClick={() => {
                        setFile(null);
                        setPreview(null);
                      }}
                      className="mt-3 text-xs text-[var(--ui-signal)] hover:underline inline-flex items-center gap-1"
                    >
                      <X className="w-3 h-3" strokeWidth={1.5} /> Remove scan
                    </button>
                  </div>
                )}
              </motion.div>
            )}

            {/* Step 3: Telemetry Review */}
            {currentStep === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="space-y-6 flex-1"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-control border border-[var(--ui-hairline)] bg-[var(--ui-sunken)]/60 space-y-3">
                    <h2 className="font-serif text-sm font-medium text-[var(--ui-text)] border-b border-[var(--ui-hairline)] pb-2">
                      Patient Clinical Profile
                    </h2>
                    <div className="text-xs space-y-2 text-[var(--ui-text-secondary)]">
                      <p>
                        <span className="inline-block w-24 text-[var(--ui-text-muted)]">Name:</span>
                        <strong className="text-[var(--ui-text)]">{selectedPatient?.name}</strong>
                      </p>
                      <p>
                        <span className="inline-block w-24 text-[var(--ui-text-muted)]">ID:</span>
                        <span className="font-mono text-[var(--ui-text)]">
                          {selectedPatient?.patient_id}
                        </span>
                      </p>
                      <p>
                        <span className="inline-block w-24 text-[var(--ui-text-muted)]">Demographics:</span>
                        <span className="font-mono text-[var(--ui-text)]">
                          {selectedPatient?.age} yrs / {selectedPatient?.gender || 'N/A'}
                        </span>
                      </p>
                      <p>
                        <span className="inline-block w-24 text-[var(--ui-text-muted)]">Visit Date:</span>
                        <span className="font-mono text-[var(--ui-text)]">
                          {selectedVisit && new Date(selectedVisit.visit_date).toLocaleDateString()}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="p-4 rounded-control border border-[var(--ui-hairline)] bg-[var(--ui-sunken)]/60 space-y-3">
                    <h2 className="font-serif text-sm font-medium text-[var(--ui-text)] border-b border-[var(--ui-hairline)] pb-2">
                      Optical Frame Queued
                    </h2>
                    {preview ? (
                      <div className="flex items-center gap-3">
                        <img
                          src={preview}
                          alt="Retinal Preview"
                          className="w-16 h-16 object-cover rounded-control border border-[var(--ui-hairline)] shrink-0"
                        />
                        <div className="text-xs min-w-0">
                          <p className="font-medium text-[var(--ui-text)] truncate">{file?.name}</p>
                          <p className="font-mono text-[11px] text-[var(--ui-verdigris)] mt-1">
                            Validated for 4-stage pipeline
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="p-4 text-center text-xs text-[var(--ui-text-muted)]">
                        No scan file uploaded.
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-4 rounded-control border border-[var(--ui-hairline)] bg-[var(--ui-sunken)] text-xs text-[var(--ui-text-secondary)] space-y-2">
                  <div className="flex items-center gap-2 text-[var(--ui-text)] font-medium">
                    <Activity className="w-4 h-4 text-[var(--ui-vermilion)]" strokeWidth={1.5} />
                    <span>Sequential Pipeline Verification</span>
                  </div>
                  <p className="text-[11px] leading-relaxed">
                    Stage 1 Quality Gate (MobileNetV3) &rarr; Stage 2 Vessel Segmentation (U-Net++) &rarr; Stage 3 Arteriolar/Venular Ratio &rarr; Stage 4 Diabetic Retinopathy Classification (EfficientNet-B3).
                  </p>
                  {!HAS_REMOTE_API && (
                    <p className="text-[11px] text-[var(--ui-amber)] border-t border-[var(--ui-hairline)] pt-2">
                      Note: No ML inference server URL (<code className="font-mono">VITE_API_URL</code>) is connected in this deployment. Patient &amp; visit entries remain stored locally in your browser session.
                    </p>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer Controls */}
        <div className="border-t border-[var(--ui-hairline)] p-4 bg-[var(--ui-sunken)]/70 flex justify-between items-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setCurrentStep((p) => Math.max(p - 1, 1))}
            disabled={currentStep === 1}
          >
            <ChevronLeft className="w-3.5 h-3.5" strokeWidth={1.5} /> Back
          </Button>

          {currentStep < 3 ? (
            <Button
              type="button"
              variant="vermilion"
              size="sm"
              onClick={() => setCurrentStep((p) => Math.min(p + 1, 3))}
              disabled={currentStep === 1 ? !canGoToStep2 : currentStep === 2 ? !file : false}
            >
              Continue <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.5} />
            </Button>
          ) : (
            <Button
              type="button"
              variant="vermilion"
              size="sm"
              onClick={submitAnalysis}
              disabled={!canSubmit || submitting}
            >
              {submitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Running Pipeline…
                </>
              ) : (
                'Execute Retinal Analysis'
              )}
            </Button>
          )}
        </div>
      </Card>

      <AddPatientModal
        open={addPatientOpen}
        onClose={() => setAddPatientOpen(false)}
        onSave={handleCreatePatient}
      />
      {selectedPatient && (
        <AddVisitModal
          open={addVisitOpen}
          patientId={selectedPatient.patient_id}
          onClose={() => setAddVisitOpen(false)}
          onSave={handleCreateVisit}
        />
      )}
    </div>
  );
}
