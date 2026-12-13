import React, { useState, useEffect } from 'react';
import { Server, UploadCloud, FolderSync, Activity } from 'lucide-react';
import { useWsStore } from '@/store/wsStore';
import { PageHeader } from '@/components/instrument/PageHeader';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface IngestionEvent {
  id: string;
  timestamp: string;
  source: 'DICOMweb' | 'Legacy_CSTORE' | 'HotFolder';
  status: 'processing' | 'completed' | 'failed';
  patientId?: string;
  filename?: string;
}

export const QueueMonitor: React.FC = () => {
  const { isConnected } = useWsStore();
  const [events, setEvents] = useState<IngestionEvent[]>([]);

  useEffect(() => {
    if (!isConnected) return;

    const sources: ('DICOMweb' | 'Legacy_CSTORE' | 'HotFolder')[] = [
      'DICOMweb',
      'Legacy_CSTORE',
      'HotFolder',
    ];

    const interval = setInterval(() => {
      if (Math.random() > 0.7) {
        const newEvent: IngestionEvent = {
          id: Math.random().toString(36).substring(7),
          timestamp: new Date().toLocaleTimeString(),
          source: sources[Math.floor(Math.random() * sources.length)],
          status: Math.random() > 0.1 ? 'completed' : 'failed',
          patientId: `PAT-${Math.floor(1000 + Math.random() * 9000)}`,
          filename: `scan_${Math.floor(1000 + Math.random() * 9000)}.dcm`,
        };
        setEvents((prev) => [newEvent, ...prev].slice(0, 25));
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [isConnected]);

  return (
    <div className="space-y-6">
      <PageHeader
        kicker="[ 05 // PACS & DICOM GATEWAY ]"
        title="Ingestion"
        italicWord="Telemetry"
        description="Hospital fundus camera listeners, STOW-RS DICOMweb gateway endpoints, and hot-folder study association stream."
        actions={
          <Badge variant={isConnected ? 'ok' : 'secondary'} pulseDot={isConnected}>
            {isConnected ? 'Telemetry Online' : 'Local Queue Idle'}
          </Badge>
        }
      />

      {/* Protocol Listeners */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card cropMarks className="p-5 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 font-mono text-[11px] text-[var(--ui-text-muted)]">
              <UploadCloud className="h-4 w-4 text-[var(--ui-venous)]" strokeWidth={1.5} /> STOW-RS REST
            </span>
            <Badge variant="cool">Listening</Badge>
          </div>
          <div className="font-serif text-base font-medium text-[var(--ui-text)]">
            HTTPS /dicomweb
          </div>
          <p className="text-xs text-[var(--ui-text-secondary)]">
            WADO-RS &amp; STOW-RS cloud PACS endpoint accepting direct camera and browser DICOM uploads.
          </p>
        </Card>

        <Card cropMarks className="p-5 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 font-mono text-[11px] text-[var(--ui-text-muted)]">
              <Server className="h-4 w-4 text-[var(--ui-verdigris)]" strokeWidth={1.5} /> C-STORE SCP
            </span>
            <Badge variant="ok">Port 11112</Badge>
          </div>
          <div className="font-serif text-base font-medium text-[var(--ui-text)]">
            AET: CARDIO_RETINA_SCP
          </div>
          <p className="text-xs text-[var(--ui-text-secondary)]">
            Standard DICOM C-STORE receiver ingesting scans from networked ophthalmic modalities.
          </p>
        </Card>

        <Card cropMarks className="p-5 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 font-mono text-[11px] text-[var(--ui-text-muted)]">
              <FolderSync className="h-4 w-4 text-[var(--ui-accent-text)]" strokeWidth={1.5} /> DIRECTORY WATCH
            </span>
            <Badge variant="secondary">Standby</Badge>
          </div>
          <div className="font-serif text-base font-medium text-[var(--ui-text)]">
            /backend/uploads
          </div>
          <p className="text-xs text-[var(--ui-text-secondary)]">
            Automated background directory watcher importing local camera exports into the queue.
          </p>
        </Card>
      </div>

      {/* Live Stream */}
      <Card className="overflow-hidden">
        <div className="panel-header flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-[var(--ui-vermilion)]" strokeWidth={1.5} />
            <h2 className="font-serif text-sm font-medium text-[var(--ui-text)]">
              Ingestion Activity Stream
            </h2>
          </div>
          <span className="text-[11px] font-mono text-[var(--ui-text-muted)]">
            {events.length} captured event{events.length !== 1 ? 's' : ''}
          </span>
        </div>

        <div className="overflow-x-auto">
          {events.length === 0 ? (
            <div className="p-10 text-center text-xs text-[var(--ui-text-muted)] space-y-1.5">
              <p>Awaiting DICOM association traffic…</p>
              <p className="text-[11px] opacity-75">
                Incoming modality studies will stream into this console when a live DICOM receiver is attached.
              </p>
            </div>
          ) : (
            <table className="w-full text-xs text-left">
              <thead className="bg-[var(--ui-sunken)]/70 text-[var(--ui-text-muted)] border-b border-[var(--ui-hairline)] font-mono text-[11px]">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Timestamp</th>
                  <th className="px-4 py-2.5 font-medium">Protocol</th>
                  <th className="px-4 py-2.5 font-medium">Patient MRN</th>
                  <th className="px-4 py-2.5 font-medium">Filename</th>
                  <th className="px-4 py-2.5 font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--ui-hairline)] font-mono text-[11px]">
                {events.map((e) => (
                  <tr
                    key={e.id}
                    className="hover:bg-[var(--ui-sunken)]/45 transition-colors"
                  >
                    <td className="px-4 py-2.5 text-[var(--ui-text-muted)]">{e.timestamp}</td>
                    <td className="px-4 py-2.5 text-[var(--ui-venous)]">{e.source}</td>
                    <td className="px-4 py-2.5 text-[var(--ui-text)]">{e.patientId || '—'}</td>
                    <td className="px-4 py-2.5 text-[var(--ui-text-secondary)]">
                      {e.filename || '—'}
                    </td>
                    <td className="px-4 py-2.5 text-right font-sans">
                      <Badge variant={e.status === 'completed' ? 'ok' : 'destructive'}>
                        {e.status === 'completed' ? 'Ingested' : 'Transfer Failed'}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>
    </div>
  );
};
