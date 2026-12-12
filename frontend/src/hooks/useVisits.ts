import { useState, useCallback } from 'react';
import { toast } from 'sonner';
import { useSessionDataStore } from '@/store/sessionDataStore';

export interface VisitData {
  id: number;
  visit_id: string;
  patient_id: number;
  bp_systolic: number | null;
  bp_diastolic: number | null;
  blood_sugar: number | null;
  cholesterol: number | null;
  hba1c: number | null;
  visit_date: string;
  created_at: string;
}

export interface VisitCreate {
  patient_id: string; // PAT-XXXX
  bp_systolic?: number;
  bp_diastolic?: number;
  blood_sugar?: number;
  cholesterol?: number;
  hba1c?: number;
}

export function useVisits() {
  const [visits, setVisits] = useState<VisitData[]>([]);
  const getVisitsByPatientId = useSessionDataStore((s) => s.getVisitsByPatientId);
  const getVisitById = useSessionDataStore((s) => s.getVisitById);
  const addVisit = useSessionDataStore((s) => s.addVisit);

  const fetchPatientVisits = useCallback(
    async (patientId: string): Promise<VisitData[]> => {
      const list = getVisitsByPatientId(patientId);
      setVisits(list);
      return list;
    },
    [getVisitsByPatientId]
  );

  const getVisit = useCallback(
    async (visitId: string): Promise<VisitData | null> => {
      return getVisitById(visitId);
    },
    [getVisitById]
  );

  const createVisit = useCallback(
    async (data: VisitCreate): Promise<VisitData | null> => {
      const created = addVisit(data);
      if (!created) {
        toast.error('Patient not found for visit.');
        return null;
      }
      toast.success('Clinical visit saved to local session.');
      return created;
    },
    [addVisit]
  );

  return { visits, loading: false, fetchPatientVisits, getVisit, createVisit };
}
