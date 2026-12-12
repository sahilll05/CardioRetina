import { useState, useCallback, useRef } from 'react';
import { api, apiUpload, API_BASE_URL, HAS_REMOTE_API } from '@/config/api';
import { useSessionDataStore } from '@/store/sessionDataStore';
import { toast } from 'sonner';

export interface QualityResult {
  quality_score: number;
  is_gradable: boolean;
}

export interface BiomarkerResult {
  av_ratio: number | null;
  vessel_density: number | null;
  tortuosity: number | null;
  branching_angle: number | null;
}

export interface DiseaseResult {
  dr_grade: number;
  dr_probability: number;
  class_probabilities: number[];
}

export interface RiskResult {
  risk_level: 'LOW' | 'MODERATE' | 'HIGH';
  confidence: number;
  reasons: string[];
}

export interface AnalysisResult {
  status: string;
  image_url?: string;
  masks?: {
    vessel?: string;
    av_overlay?: string;
    [key: string]: any;
  };
  quality?: QualityResult;
  biomarkers?: BiomarkerResult;
  disease?: DiseaseResult;
  risk?: RiskResult;
  report_url?: string;
  error_message?: string;
}

export interface AnalysisResponse {
  job_id: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  results?: AnalysisResult;
}

export interface StartAnalysisParams {
  patient_id: string;
  patient_name?: string;
  visit_id: string;
  age: number;
  bp_systolic?: number;
  bp_diastolic?: number;
  blood_sugar?: number;
  cholesterol?: number;
  diabetes_history: boolean;
  image: File;
}

export function resolveMediaUrl(pathOrUrl?: string): string {
  if (!pathOrUrl) return '';
  if (
    pathOrUrl.startsWith('data:') ||
    pathOrUrl.startsWith('blob:') ||
    pathOrUrl.startsWith('http://') ||
    pathOrUrl.startsWith('https://')
  ) {
    return pathOrUrl;
  }
  return API_BASE_URL ? `${API_BASE_URL}${pathOrUrl}` : pathOrUrl;
}

export function useAnalysis() {
  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [polling, setPolling] = useState(false);
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const upsertAnalysis = useSessionDataStore((s) => s.upsertAnalysis);
  const getAnalysisByJobId = useSessionDataStore((s) => s.getAnalysisByJobId);

  const startAnalysis = useCallback(
    async (params: StartAnalysisParams): Promise<string | null> => {
      if (!HAS_REMOTE_API) {
        toast.error(
          'No ML inference server configured (VITE_API_URL is empty). PyTorch weights are stored locally and require either a running inference API or client-side ONNX conversion.'
        );
        return null;
      }

      setSubmitting(true);
      try {
        const formData = new FormData();
        formData.append('patient_id', params.patient_id);
        formData.append('visit_id', params.visit_id);
        formData.append('age', String(params.age));
        if (params.bp_systolic != null) formData.append('bp_systolic', String(params.bp_systolic));
        if (params.bp_diastolic != null) formData.append('bp_diastolic', String(params.bp_diastolic));
        if (params.blood_sugar != null) formData.append('blood_sugar', String(params.blood_sugar));
        if (params.cholesterol != null) formData.append('cholesterol', String(params.cholesterol));
        formData.append('diabetes_history', String(params.diabetes_history));
        formData.append('image', params.image);

        const res = await apiUpload.post<AnalysisResponse>(
          '/analysis/stateless',
          formData,
          { headers: { 'Content-Type': 'multipart/form-data' } }
        );

        const jobId = res.data.job_id;
        upsertAnalysis({
          job_id: jobId,
          patient_id: params.patient_id,
          patient_name: params.patient_name || params.patient_id,
          visit_id: params.visit_id,
          status: res.data.status,
          created_at: new Date().toISOString(),
          completed_at: res.data.status === 'completed' ? new Date().toISOString() : null,
          results: res.data.results,
        });

        if (res.data.status === 'completed') {
          toast.success('Analysis complete! Results saved to your browser session.');
        } else if (res.data.status === 'failed') {
          toast.error(res.data.results?.error_message || 'Analysis rejected by quality check.');
        }
        return jobId;
      } catch (err: any) {
        const msg = err.response?.data?.detail || 'Failed to connect to ML inference engine.';
        toast.error(msg);
        return null;
      } finally {
        setSubmitting(false);
      }
    },
    [upsertAnalysis]
  );

  const pollAnalysis = useCallback(
    (jobId: string, onComplete?: (data: AnalysisResponse) => void) => {
      if (pollingRef.current) clearInterval(pollingRef.current);

      if (!HAS_REMOTE_API) {
        const local = getAnalysisByJobId(jobId);
        if (local) {
          setAnalysis({ job_id: local.job_id, status: local.status, results: local.results });
        }
        return () => {};
      }

      setPolling(true);
      let isDone = false;

      const poll = async () => {
        if (isDone) return;
        try {
          const res = await api.get<AnalysisResponse>(`/analysis/${jobId}`);
          setAnalysis(res.data);

          if (res.data.status === 'completed' || res.data.status === 'failed') {
            isDone = true;
            if (pollingRef.current) clearInterval(pollingRef.current);
            setPolling(false);

            const existing = getAnalysisByJobId(jobId);
            upsertAnalysis({
              job_id: jobId,
              patient_id: existing?.patient_id || '',
              patient_name: existing?.patient_name || 'Patient',
              visit_id: existing?.visit_id || '',
              status: res.data.status,
              created_at: existing?.created_at || new Date().toISOString(),
              completed_at: new Date().toISOString(),
              results: res.data.results,
            });

            onComplete?.(res.data);

            if (res.data.status === 'completed') {
              toast.success('Analysis complete!');
            } else {
              toast.error(`Analysis failed: ${res.data.results?.error_message || 'Unknown error'}`);
            }
          }
        } catch {
          // silently retry
        }
      };

      poll();
      pollingRef.current = setInterval(poll, 3000);

      return () => {
        isDone = true;
        if (pollingRef.current) clearInterval(pollingRef.current);
        setPolling(false);
      };
    },
    [getAnalysisByJobId, upsertAnalysis]
  );

  const getAnalysis = useCallback(
    async (jobId: string): Promise<AnalysisResponse | null> => {
      const local = getAnalysisByJobId(jobId);
      if (local && (local.status === 'completed' || local.status === 'failed' || !HAS_REMOTE_API)) {
        const resp: AnalysisResponse = {
          job_id: local.job_id,
          status: local.status,
          results: local.results,
        };
        setAnalysis(resp);
        return resp;
      }

      if (!HAS_REMOTE_API) return null;

      try {
        const res = await api.get<AnalysisResponse>(`/analysis/${jobId}`);
        setAnalysis(res.data);
        return res.data;
      } catch {
        return null;
      }
    },
    [getAnalysisByJobId]
  );

  const getReportUrl = (reportPath: string): string => {
    return resolveMediaUrl(reportPath);
  };

  const stopPolling = useCallback(() => {
    if (pollingRef.current) clearInterval(pollingRef.current);
    setPolling(false);
  }, []);

  return {
    analysis,
    submitting,
    polling,
    startAnalysis,
    pollAnalysis,
    getAnalysis,
    getReportUrl,
    stopPolling,
  };
}
