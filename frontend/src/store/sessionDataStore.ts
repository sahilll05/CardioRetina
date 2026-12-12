import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { PatientData, PatientCreate, PatientUpdate } from '@/hooks/usePatients';
import type { VisitData, VisitCreate } from '@/hooks/useVisits';
import type { AnalysisResult } from '@/hooks/useAnalysis';

export interface SessionAnalysisRecord {
  job_id: string;
  patient_id: string;
  patient_name: string;
  visit_id: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  created_at: string;
  completed_at: string | null;
  results?: AnalysisResult;
}

export interface ClinicianProfile {
  name: string;
  email: string;
  specialization: string;
}

export interface SessionPreferences {
  notifyOnComplete: boolean;
  flagHighRisk: boolean;
  weeklyDigest: boolean;
  dicomBanner: boolean;
  hotFolderAlert: boolean;
  reportLanguage: string;
}

function createInitialPatients(): PatientData[] {
  const now = new Date().toISOString();
  return [
    {
      id: 1,
      patient_id: 'PAT-1042',
      name: 'Elena Rostova',
      age: 62,
      gender: 'Female',
      phone: '+1-555-0142',
      email: 'elena.rostova@example.org',
      diabetes_history: true,
      hypertension: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: 2,
      patient_id: 'PAT-1087',
      name: 'Marcus Vance',
      age: 54,
      gender: 'Male',
      phone: '+1-555-0187',
      email: 'marcus.vance@example.org',
      diabetes_history: false,
      hypertension: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: 3,
      patient_id: 'PAT-1124',
      name: 'Priya Nair',
      age: 41,
      gender: 'Female',
      phone: '+1-555-0124',
      email: 'priya.nair@example.org',
      diabetes_history: false,
      hypertension: false,
      created_at: now,
      updated_at: now,
    },
  ];
}

function createInitialVisits(): VisitData[] {
  const now = new Date().toISOString();
  return [
    {
      id: 1,
      visit_id: 'VIS-2026-001',
      patient_id: 1,
      bp_systolic: 148,
      bp_diastolic: 92,
      blood_sugar: 164,
      cholesterol: 224,
      hba1c: 7.4,
      visit_date: now,
      created_at: now,
    },
    {
      id: 2,
      visit_id: 'VIS-2026-002',
      patient_id: 2,
      bp_systolic: 142,
      bp_diastolic: 88,
      blood_sugar: 108,
      cholesterol: 210,
      hba1c: 5.8,
      visit_date: now,
      created_at: now,
    },
    {
      id: 3,
      visit_id: 'VIS-2026-003',
      patient_id: 3,
      bp_systolic: 118,
      bp_diastolic: 76,
      blood_sugar: 94,
      cholesterol: 172,
      hba1c: 5.3,
      visit_date: now,
      created_at: now,
    },
  ];
}

interface SessionDataState {
  patients: PatientData[];
  visits: VisitData[];
  analyses: SessionAnalysisRecord[];
  clinicianProfile: ClinicianProfile;
  preferences: SessionPreferences;

  // Patient actions
  addPatient: (data: PatientCreate) => PatientData;
  updatePatient: (patientId: string, data: PatientUpdate) => PatientData | null;
  deletePatient: (patientId: string) => boolean;
  getPatientById: (patientId: string) => PatientData | null;

  // Visit actions
  getVisitsByPatientId: (patientId: string) => VisitData[];
  getVisitById: (visitId: string) => VisitData | null;
  addVisit: (data: VisitCreate) => VisitData | null;

  // Analysis actions
  upsertAnalysis: (record: SessionAnalysisRecord) => void;
  getAnalysisByJobId: (jobId: string) => SessionAnalysisRecord | null;

  // Settings & session management
  updateClinicianProfile: (profile: ClinicianProfile) => void;
  updatePreferences: (prefs: Partial<SessionPreferences>) => void;
  resetSessionData: () => void;
  clearAllSessionData: () => void;
}

const DEFAULT_PROFILE: ClinicianProfile = {
  name: 'Local Clinician',
  email: 'workstation@cardioretina.local',
  specialization: 'Cardiology / Ophthalmology',
};

const DEFAULT_PREFERENCES: SessionPreferences = {
  notifyOnComplete: true,
  flagHighRisk: true,
  weeklyDigest: false,
  dicomBanner: true,
  hotFolderAlert: true,
  reportLanguage: 'English (Clinical Standard)',
};

export const useSessionDataStore = create<SessionDataState>()(
  persist(
    (set, get) => ({
      patients: createInitialPatients(),
      visits: createInitialVisits(),
      analyses: [],
      clinicianProfile: DEFAULT_PROFILE,
      preferences: DEFAULT_PREFERENCES,

      addPatient: (data) => {
        const now = new Date().toISOString();
        const existing = get().patients;
        const nextNumericId = existing.reduce((max, p) => Math.max(max, p.id), 0) + 1;
        const randomCode = Math.floor(1000 + Math.random() * 9000);
        const newPatient: PatientData = {
          id: nextNumericId,
          patient_id: `PAT-${randomCode}`,
          name: data.name,
          age: data.age,
          gender: data.gender ?? null,
          phone: data.phone ?? null,
          email: data.email ?? null,
          diabetes_history: data.diabetes_history,
          hypertension: data.hypertension,
          created_at: now,
          updated_at: now,
        };
        set({ patients: [newPatient, ...existing] });
        return newPatient;
      },

      updatePatient: (patientId, data) => {
        const existing = get().patients;
        const idx = existing.findIndex((p) => p.patient_id === patientId);
        if (idx === -1) return null;

        const updated: PatientData = {
          ...existing[idx],
          ...data,
          gender: data.gender !== undefined ? data.gender ?? null : existing[idx].gender,
          phone: data.phone !== undefined ? data.phone ?? null : existing[idx].phone,
          email: data.email !== undefined ? data.email ?? null : existing[idx].email,
          updated_at: new Date().toISOString(),
        };

        const nextPatients = [...existing];
        nextPatients[idx] = updated;
        set({ patients: nextPatients });
        return updated;
      },

      deletePatient: (patientId) => {
        const target = get().patients.find((p) => p.patient_id === patientId);
        if (!target) return false;
        set((state) => ({
          patients: state.patients.filter((p) => p.patient_id !== patientId),
          visits: state.visits.filter((v) => v.patient_id !== target.id),
          analyses: state.analyses.filter((a) => a.patient_id !== patientId),
        }));
        return true;
      },

      getPatientById: (patientId) => {
        return get().patients.find((p) => p.patient_id === patientId) ?? null;
      },

      getVisitsByPatientId: (patientId) => {
        const patient = get().patients.find((p) => p.patient_id === patientId);
        if (!patient) return [];
        return get()
          .visits.filter((v) => v.patient_id === patient.id)
          .sort((a, b) => new Date(b.visit_date).getTime() - new Date(a.visit_date).getTime());
      },

      getVisitById: (visitId) => {
        return get().visits.find((v) => v.visit_id === visitId) ?? null;
      },

      addVisit: (data) => {
        const patient = get().patients.find((p) => p.patient_id === data.patient_id);
        if (!patient) return null;

        const now = new Date().toISOString();
        const existing = get().visits;
        const nextId = existing.reduce((max, v) => Math.max(max, v.id), 0) + 1;
        const visitSeq = String(nextId).padStart(3, '0');
        const newVisit: VisitData = {
          id: nextId,
          visit_id: `VIS-${new Date().getFullYear()}-${visitSeq}-${Math.floor(10 + Math.random() * 89)}`,
          patient_id: patient.id,
          bp_systolic: data.bp_systolic ?? null,
          bp_diastolic: data.bp_diastolic ?? null,
          blood_sugar: data.blood_sugar ?? null,
          cholesterol: data.cholesterol ?? null,
          hba1c: data.hba1c ?? null,
          visit_date: now,
          created_at: now,
        };
        set({ visits: [newVisit, ...existing] });
        return newVisit;
      },

      upsertAnalysis: (record) => {
        set((state) => {
          const exists = state.analyses.some((a) => a.job_id === record.job_id);
          if (exists) {
            return {
              analyses: state.analyses.map((a) => (a.job_id === record.job_id ? record : a)),
            };
          }
          return { analyses: [record, ...state.analyses] };
        });
      },

      getAnalysisByJobId: (jobId) => {
        return get().analyses.find((a) => a.job_id === jobId) ?? null;
      },

      updateClinicianProfile: (profile) => {
        set({ clinicianProfile: profile });
      },

      updatePreferences: (prefs) => {
        set((state) => ({
          preferences: { ...state.preferences, ...prefs },
        }));
      },

      resetSessionData: () => {
        set({
          patients: createInitialPatients(),
          visits: createInitialVisits(),
          analyses: [],
          clinicianProfile: DEFAULT_PROFILE,
          preferences: DEFAULT_PREFERENCES,
        });
      },

      clearAllSessionData: () => {
        set({
          patients: [],
          visits: [],
          analyses: [],
        });
      },
    }),
    {
      name: 'cardioretina-session-data',
      storage: createJSONStorage(() => ({
        getItem: (key) => sessionStorage.getItem(key),
        setItem: (key, value) => {
          try {
            sessionStorage.setItem(key, value);
          } catch {
            // If quota exceeded due to large base64 masks on older entries, trim older image payloads
            try {
              const parsed = JSON.parse(value);
              if (Array.isArray(parsed?.state?.analyses) && parsed.state.analyses.length > 1) {
                parsed.state.analyses = parsed.state.analyses.map((a: SessionAnalysisRecord, idx: number) =>
                  idx === 0 || !a.results
                    ? a
                    : { ...a, results: { ...a.results, image_url: undefined, masks: undefined } }
                );
                sessionStorage.setItem(key, JSON.stringify(parsed));
              }
            } catch {
              // ignore unrecoverable storage quota errors
            }
          }
        },
        removeItem: (key) => sessionStorage.removeItem(key),
      })),
    }
  )
);
