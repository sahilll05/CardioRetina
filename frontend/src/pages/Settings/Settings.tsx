import { useState } from 'react';
import { User, Bell, Palette, Save, Check, RotateCcw, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useSessionDataStore } from '@/store/sessionDataStore';
import { toast } from 'sonner';

export function Settings() {
  const {
    clinicianProfile,
    preferences,
    patients,
    visits,
    analyses,
    updateClinicianProfile,
    updatePreferences,
    resetSessionData,
    clearAllSessionData,
  } = useSessionDataStore();

  const [activeTab, setActiveTab] = useState<'profile' | 'notifications' | 'appearance'>('profile');
  const [name, setName] = useState(clinicianProfile.name);
  const [email, setEmail] = useState(clinicianProfile.email);
  const [specialization, setSpecialization] = useState(clinicianProfile.specialization);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSaveProfile = () => {
    updateClinicianProfile({
      name: name.trim() || 'Local Clinician',
      email: email.trim() || 'workstation@cardioretina.local',
      specialization: specialization.trim() || 'Cardiology / Ophthalmology',
    });
    setSaveSuccess(true);
    toast.success('Workstation profile saved to local session.');
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  const handleSavePrefs = () => {
    setSaveSuccess(true);
    toast.success('Preferences saved to local session.');
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="pb-4 border-b border-border">
        <h1 className="text-xl font-medium text-foreground tracking-tight">
          Workstation Preferences &amp; Local Session
        </h1>
        <p className="text-xs text-muted-foreground mt-0.5">
          All settings, patient records, and visits are stored strictly in your browser&apos;s local session storage.
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Navigation Sidebar Tabs */}
        <div className="w-full md:w-52 shrink-0 space-y-1">
          <button
            type="button"
            className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs whitespace-nowrap rounded transition-colors duration-150 text-left border ${
              activeTab === 'profile'
                ? 'bg-surface border-border-strong text-foreground font-medium shadow-sm'
                : 'border-transparent text-muted-foreground hover:bg-surface hover:text-foreground'
            }`}
            onClick={() => setActiveTab('profile')}
          >
            <User className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
            <span>Profile &amp; Session</span>
          </button>

          <button
            type="button"
            className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs rounded transition-colors duration-150 text-left border ${
              activeTab === 'notifications'
                ? 'bg-surface border-border-strong text-foreground font-medium shadow-sm'
                : 'border-transparent text-muted-foreground hover:bg-surface hover:text-foreground'
            }`}
            onClick={() => setActiveTab('notifications')}
          >
            <Bell className="w-3.5 h-3.5 text-muted-foreground" />
            <span>Clinical Alerts</span>
          </button>

          <button
            type="button"
            className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs rounded transition-colors duration-150 text-left border ${
              activeTab === 'appearance'
                ? 'bg-surface border-border-strong text-foreground font-medium shadow-sm'
                : 'border-transparent text-muted-foreground hover:bg-surface hover:text-foreground'
            }`}
            onClick={() => setActiveTab('appearance')}
          >
            <Palette className="w-3.5 h-3.5 text-muted-foreground" />
            <span>Display &amp; Locale</span>
          </button>
        </div>

        {/* Tab Content Panels */}
        <div className="flex-1 min-w-0">
          {activeTab === 'profile' && (
            <div className="space-y-6">
              {/* Clinician Details */}
              <div className="panel overflow-hidden">
                <div className="panel-header">
                  <h2 className="text-xs font-medium text-foreground">Session Clinician Label</h2>
                </div>
                <div className="p-5 space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs text-muted-foreground">Display name</label>
                    <input
                      className="w-full bg-surface-deep border border-border p-2 text-foreground text-xs rounded focus:border-border-strong focus:outline-none"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs text-muted-foreground">Clinical contact label</label>
                    <input
                      className="w-full bg-surface-deep border border-border p-2 text-foreground text-xs rounded focus:border-border-strong focus:outline-none"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs text-muted-foreground">Department / specialty</label>
                    <input
                      className="w-full bg-surface-deep border border-border p-2 text-foreground text-xs rounded focus:border-border-strong focus:outline-none"
                      value={specialization}
                      onChange={(e) => setSpecialization(e.target.value)}
                    />
                  </div>
                </div>

                <div className="border-t border-border p-3.5 bg-surface-deep/40 flex items-center justify-between">
                  {saveSuccess && (
                    <span className="text-xs text-ok flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" /> Saved to session
                    </span>
                  )}
                  <div className="ml-auto">
                    <Button onClick={handleSaveProfile} size="sm" className="text-xs h-8">
                      <Save className="w-3.5 h-3.5 mr-1.5" /> Save changes
                    </Button>
                  </div>
                </div>
              </div>

              {/* Local Browser Session Storage */}
              <div className="panel overflow-hidden">
                <div className="panel-header flex items-center justify-between">
                  <h2 className="text-xs font-medium text-foreground">Browser Session Storage</h2>
                  <Badge variant="ok">No External DB</Badge>
                </div>
                <div className="p-5 space-y-4 text-xs">
                  <p className="text-muted-foreground leading-relaxed">
                    Your data lives exclusively in <code className="font-mono text-foreground">sessionStorage</code> for this browser tab and is cleared automatically when the tab closes.
                  </p>
                  <div className="grid grid-cols-3 gap-3 p-3 rounded border border-border bg-surface-deep font-mono text-[11px]">
                    <div>
                      <span className="text-muted-foreground block">Patients</span>
                      <span className="text-foreground text-sm font-semibold">{patients.length}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block">Visits</span>
                      <span className="text-foreground text-sm font-semibold">{visits.length}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block">Analyses</span>
                      <span className="text-foreground text-sm font-semibold">{analyses.length}</span>
                    </div>
                  </div>
                </div>

                <div className="border-t border-border p-3.5 bg-surface-deep/40 flex flex-wrap gap-2 justify-end">
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs h-8"
                    onClick={() => {
                      resetSessionData();
                      toast.success('Restored default sample patients and visits.');
                    }}
                  >
                    <RotateCcw className="w-3.5 h-3.5 mr-1.5" /> Restore sample cohort
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    className="text-xs h-8"
                    onClick={() => {
                      clearAllSessionData();
                      toast.success('Cleared all local session records.');
                    }}
                  >
                    <Trash2 className="w-3.5 h-3.5 mr-1.5" /> Clear all records
                  </Button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="panel overflow-hidden">
              <div className="panel-header">
                <h2 className="text-xs font-medium text-foreground">Clinical Alert Routing</h2>
              </div>
              <div className="p-5 space-y-6">
                <div>
                  <h3 className="text-xs font-medium text-foreground pb-2 border-b border-border">
                    Automated Event Notifications
                  </h3>
                  <div className="mt-3 space-y-3 text-xs text-foreground">
                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        className="rounded border-border bg-surface-deep text-primary focus:ring-0"
                        checked={preferences.notifyOnComplete}
                        onChange={(e) => updatePreferences({ notifyOnComplete: e.target.checked })}
                      />
                      <span>Notify when retinal scan analysis completes</span>
                    </label>
                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        className="rounded border-border bg-surface-deep text-primary focus:ring-0"
                        checked={preferences.flagHighRisk}
                        onChange={(e) => updatePreferences({ flagHighRisk: e.target.checked })}
                      />
                      <span>Flag immediate alert on high cardiovascular risk detection</span>
                    </label>
                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        className="rounded border-border bg-surface-deep text-primary focus:ring-0"
                        checked={preferences.weeklyDigest}
                        onChange={(e) => updatePreferences({ weeklyDigest: e.target.checked })}
                      />
                      <span className="text-muted-foreground">Include summary digest flag in reports</span>
                    </label>
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-medium text-foreground pb-2 border-b border-border">
                    PACS Ingestion Feed Alerts
                  </h3>
                  <div className="mt-3 space-y-3 text-xs text-foreground">
                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        className="rounded border-border bg-surface-deep text-primary focus:ring-0"
                        checked={preferences.dicomBanner}
                        onChange={(e) => updatePreferences({ dicomBanner: e.target.checked })}
                      />
                      <span>Display banner for incoming DICOM modality transfers</span>
                    </label>
                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        className="rounded border-border bg-surface-deep text-primary focus:ring-0"
                        checked={preferences.hotFolderAlert}
                        onChange={(e) => updatePreferences({ hotFolderAlert: e.target.checked })}
                      />
                      <span>Alert when hot folder watcher detects new images</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="border-t border-border p-3.5 bg-surface-deep/40 flex justify-end">
                <Button onClick={handleSavePrefs} size="sm" className="text-xs h-8">
                  <Save className="w-3.5 h-3.5 mr-1.5" /> Save routing preferences
                </Button>
              </div>
            </div>
          )}

          {activeTab === 'appearance' && (
            <div className="panel overflow-hidden">
              <div className="panel-header">
                <h2 className="text-xs font-medium text-foreground">Interface Configuration</h2>
              </div>
              <div className="p-5 space-y-6">
                <div>
                  <label className="text-xs text-muted-foreground block mb-2">
                    Visual Clinical Theme
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md">
                    <div className="p-3.5 rounded border border-border-strong bg-surface flex items-center justify-between">
                      <div>
                        <div className="text-xs font-medium text-foreground">Graphite Console</div>
                        <div className="text-[11px] text-muted-foreground mt-0.5">
                          High-contrast clinical telemetry
                        </div>
                      </div>
                      <Badge variant="ok">Active</Badge>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-border max-w-sm space-y-1.5">
                  <label className="text-xs text-muted-foreground block">
                    Diagnostic Report Language
                  </label>
                  <select
                    className="w-full bg-surface-deep border border-border p-2 text-foreground text-xs rounded focus:border-border-strong focus:outline-none"
                    value={preferences.reportLanguage}
                    onChange={(e) => updatePreferences({ reportLanguage: e.target.value })}
                  >
                    <option>English (Clinical Standard)</option>
                    <option>Spanish (ES-LA)</option>
                    <option>French (FR)</option>
                  </select>
                </div>
              </div>

              <div className="border-t border-border p-3.5 bg-surface-deep/40 flex justify-end">
                <Button onClick={handleSavePrefs} size="sm" className="text-xs h-8">
                  <Save className="w-3.5 h-3.5 mr-1.5" /> Apply preferences
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
