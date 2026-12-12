import { create } from 'zustand';

export interface CriticalAlert {
  id: string;
  jobId: string;
  patientId?: string;
  message: string;
  timestamp: number;
  severity: 'HIGH' | 'CRITICAL';
}

interface WsState {
  isConnected: boolean;
  activeJobs: Record<string, any>;
  criticalAlerts: CriticalAlert[];
  lastAlertTimestamp: number;
  connect: (jobId: string) => void;
  disconnect: (jobId: string) => void;
  addAlert: (alert: Omit<CriticalAlert, 'id' | 'timestamp'>) => void;
  dismissAlert: (alertId: string, reason: string) => Promise<void>;
}

const RATE_LIMIT_WINDOW_MS = 5000;

export const useWsStore = create<WsState>((set, get) => ({
  isConnected: false,
  activeJobs: {},
  criticalAlerts: [],
  lastAlertTimestamp: 0,

  connect: (jobId) => {
    set({ isConnected: true });
    console.log(`Connecting local telemetry for job ${jobId}`);
  },

  disconnect: (jobId) => {
    set({ isConnected: false });
    console.log(`Disconnecting local telemetry for job ${jobId}`);
  },

  addAlert: (alertData) => {
    const now = Date.now();
    const { lastAlertTimestamp } = get();

    if (now - lastAlertTimestamp < RATE_LIMIT_WINDOW_MS) {
      return;
    }

    const newAlert: CriticalAlert = {
      ...alertData,
      id: `alert-${now}-${Math.random().toString(36).substr(2, 5)}`,
      timestamp: now,
    };

    set((state) => ({
      criticalAlerts: [...state.criticalAlerts, newAlert],
      lastAlertTimestamp: now,
    }));
  },

  dismissAlert: async (alertId, reason) => {
    set((state) => ({
      criticalAlerts: state.criticalAlerts.filter((a) => a.id !== alertId),
    }));
    console.log(`Alert ${alertId} dismissed in local session: ${reason}`);
  },
}));
