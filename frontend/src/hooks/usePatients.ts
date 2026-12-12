import { useCallback } from 'react';
import { toast } from 'sonner';
import { useSessionDataStore } from '@/store/sessionDataStore';

export interface PatientData {
  id: number;
  patient_id: string;
  name: string;
  age: number;
  gender: string | null;
  phone: string | null;
  email: string | null;
  diabetes_history: boolean;
  hypertension: boolean;
  created_at: string;
  updated_at: string;
}

export interface PatientCreate {
  name: string;
  age: number;
  gender?: string;
  phone?: string;
  email?: string;
  diabetes_history: boolean;
  hypertension: boolean;
}

export interface PatientUpdate extends Partial<PatientCreate> {}

export function usePatients() {
  const patients = useSessionDataStore((s) => s.patients);
  const addPatient = useSessionDataStore((s) => s.addPatient);
  const updatePatientInSession = useSessionDataStore((s) => s.updatePatient);
  const deletePatientInSession = useSessionDataStore((s) => s.deletePatient);
  const getPatientById = useSessionDataStore((s) => s.getPatientById);

  const fetchPatients = useCallback(async (skip = 0, limit = 100) => {
    const current = useSessionDataStore.getState().patients;
    return current.slice(skip, skip + limit);
  }, []);

  const getPatient = useCallback(
    async (patientId: string): Promise<PatientData | null> => {
      const found = getPatientById(patientId);
      if (!found) {
        toast.error('Patient record not found in local session.');
        return null;
      }
      return found;
    },
    [getPatientById]
  );

  const createPatient = useCallback(
    async (data: PatientCreate): Promise<PatientData | null> => {
      const created = addPatient(data);
      toast.success(`Patient "${created.name}" saved in local session.`);
      return created;
    },
    [addPatient]
  );

  const updatePatient = useCallback(
    async (patientId: string, data: PatientUpdate): Promise<PatientData | null> => {
      const updated = updatePatientInSession(patientId, data);
      if (!updated) {
        toast.error('Failed to update patient in local session.');
        return null;
      }
      toast.success('Patient record updated.');
      return updated;
    },
    [updatePatientInSession]
  );

  const deletePatient = useCallback(
    async (patientId: string): Promise<boolean> => {
      const ok = deletePatientInSession(patientId);
      if (!ok) {
        toast.error('Patient record not found.');
        return false;
      }
      toast.success('Patient record removed from local session.');
      return true;
    },
    [deletePatientInSession]
  );

  return {
    patients,
    loading: false,
    error: null as string | null,
    fetchPatients,
    getPatient,
    createPatient,
    updatePatient,
    deletePatient,
  };
}
