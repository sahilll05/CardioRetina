import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ThemeProvider } from '@/components/theme/ThemeProvider';
import { Atmosphere } from '@/components/instrument/Atmosphere';
import { MainLayout } from '@/components/layout/MainLayout';
import { Dashboard } from '@/pages/Dashboard';
import { PatientList } from '@/pages/Patients/PatientList';
import { PatientDetail } from '@/pages/Patients/PatientDetail';
import { NewAnalysisWizard } from '@/pages/Analysis/NewAnalysisWizard';
import { AnalysisStatus } from '@/pages/Analysis/AnalysisStatus';
import { ReportsList } from '@/pages/Reports/ReportsList';
import { QueueMonitor } from '@/pages/Ingestion/QueueMonitor';
import { Settings } from '@/pages/Settings/Settings';
import { Landing } from '@/pages/Landing';
import { Toaster } from '@/components/ui/toaster';
import { Toaster as Sonner } from 'sonner';

export default function App() {
  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">
        <Atmosphere />
        <Router>
          <Routes>
            {/* Landing Overview */}
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Navigate to="/dashboard" replace />} />

            {/* Open Clinical Workstation Routes (Local Session Storage) */}
            <Route element={<MainLayout />}>
              <Route path="dashboard" element={<Dashboard />} />

              <Route path="patients">
                <Route index element={<PatientList />} />
                <Route path=":patientId" element={<PatientDetail />} />
              </Route>

              <Route path="visits" element={<Navigate to="/patients" replace />} />

              <Route path="analysis">
                <Route index element={<Navigate to="/analysis/new" replace />} />
                <Route path="new" element={<NewAnalysisWizard />} />
                <Route path=":jobId" element={<AnalysisStatus />} />
              </Route>

              <Route path="reports" element={<ReportsList />} />
              <Route path="ingestion/queue" element={<QueueMonitor />} />
              <Route path="settings" element={<Settings />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
        <Toaster />
        <Sonner position="top-right" richColors closeButton />
      </MotionConfig>
    </ThemeProvider>
  );
}
