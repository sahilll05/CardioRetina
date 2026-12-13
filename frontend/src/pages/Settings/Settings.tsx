import { useState } from 'react';
import { User, Bell, Palette, Save, Check, RotateCcw, Trash2, Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { PageHeader } from '@/components/instrument/PageHeader';
import { useTheme } from '@/components/theme/ThemeProvider';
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
  const { theme, setTheme } = useTheme();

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
      <PageHeader
        kicker="[ 06 // SESSION PREFERENCES ]"
        title="Workstation"
        italicWord="Settings"
        description="Configure clinician labeling, display theme (Dark Ink / Light Parchment), and local browser session storage."
      />

      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar Tabs */}
        <div className="w-full md:w-56 shrink-0 space-y-1.5">
          <button
            type="button"
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-xs whitespace-nowrap rounded-control transition-colors duration-150 text-left border ${
              activeTab === 'profile'
                ? 'bg-[var(--ui-raised)] border-[var(--ui-hairline-strong)] text-[var(--ui-text)] font-medium'
                : 'border-transparent text-[var(--ui-text-secondary)] hover:bg-[var(--ui-surface)] hover:text-[var(--ui-text)]'
            }`}
            onClick={() => setActiveTab('profile')}
          >
            <User className="w-4 h-4 text-[var(--ui-accent-text)] shrink-0" strokeWidth={1.5} />
            <span>Profile &amp; Session</span>
          </button>

          <button
            type="button"
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-xs whitespace-nowrap rounded-control transition-colors duration-150 text-left border ${
              activeTab === 'notifications'
                ? 'bg-[var(--ui-raised)] border-[var(--ui-hairline-strong)] text-[var(--ui-text)] font-medium'
                : 'border-transparent text-[var(--ui-text-secondary)] hover:bg-[var(--ui-surface)] hover:text-[var(--ui-text)]'
            }`}
            onClick={() => setActiveTab('notifications')}
          >
            <Bell className="w-4 h-4 text-[var(--ui-accent-text)] shrink-0" strokeWidth={1.5} />
            <span>Clinical Alerts</span>
          </button>

          <button
            type="button"
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-xs whitespace-nowrap rounded-control transition-colors duration-150 text-left border ${
              activeTab === 'appearance'
                ? 'bg-[var(--ui-raised)] border-[var(--ui-hairline-strong)] text-[var(--ui-text)] font-medium'
                : 'border-transparent text-[var(--ui-text-secondary)] hover:bg-[var(--ui-surface)] hover:text-[var(--ui-text)]'
            }`}
            onClick={() => setActiveTab('appearance')}
          >
            <Palette className="w-4 h-4 text-[var(--ui-accent-text)] shrink-0" strokeWidth={1.5} />
            <span>Theme &amp; Locale</span>
          </button>
        </div>

        {/* Content Panels */}
        <div className="flex-1 min-w-0">
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <Card className="overflow-hidden">
                <div className="panel-header">
                  <h2 className="font-serif text-sm font-medium text-[var(--ui-text)]">
                    Session Clinician Label
                  </h2>
                </div>
                <div className="p-5 space-y-4">
                  <div className="space-y-1.5">
                    <label htmlFor="pref-name" className="text-xs text-[var(--ui-text-muted)]">
                      Display name
                    </label>
                    <input
                      id="pref-name"
                      className="w-full bg-[var(--ui-sunken)] border border-[var(--ui-hairline)] p-2.5 text-[var(--ui-text)] text-xs rounded-control focus:border-[var(--ui-hairline-strong)] focus:outline-none"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="pref-email" className="text-xs text-[var(--ui-text-muted)]">
                      Clinical contact label
                    </label>
                    <input
                      id="pref-email"
                      className="w-full bg-[var(--ui-sunken)] border border-[var(--ui-hairline)] p-2.5 text-[var(--ui-text)] text-xs rounded-control focus:border-[var(--ui-hairline-strong)] focus:outline-none"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="pref-spec" className="text-xs text-[var(--ui-text-muted)]">
                      Department / specialty
                    </label>
                    <input
                      id="pref-spec"
                      className="w-full bg-[var(--ui-sunken)] border border-[var(--ui-hairline)] p-2.5 text-[var(--ui-text)] text-xs rounded-control focus:border-[var(--ui-hairline-strong)] focus:outline-none"
                      value={specialization}
                      onChange={(e) => setSpecialization(e.target.value)}
                    />
                  </div>
                </div>

                <div className="border-t border-[var(--ui-hairline)] p-4 bg-[var(--ui-sunken)]/50 flex items-center justify-between">
                  {saveSuccess && (
                    <span className="text-xs text-[var(--ui-verdigris)] flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5" strokeWidth={2} /> Saved to session
                    </span>
                  )}
                  <div className="ml-auto">
                    <Button onClick={handleSaveProfile} variant="vermilion" size="sm">
                      <Save className="w-3.5 h-3.5" strokeWidth={1.5} /> Save Changes
                    </Button>
                  </div>
                </div>
              </Card>

              <Card cropMarks className="overflow-hidden">
                <div className="panel-header flex items-center justify-between">
                  <h2 className="font-serif text-sm font-medium text-[var(--ui-text)]">
                    Browser Session Storage
                  </h2>
                  <Badge variant="ok">No External DB</Badge>
                </div>
                <div className="p-5 space-y-4 text-xs">
                  <p className="text-[var(--ui-text-secondary)] leading-relaxed">
                    Your data lives exclusively in{' '}
                    <code className="font-mono text-[var(--ui-text)]">sessionStorage</code> for this
                    browser tab and is automatically cleared when the tab closes.
                  </p>
                  <div className="grid grid-cols-3 gap-3 p-3.5 rounded-control border border-[var(--ui-hairline)] bg-[var(--ui-sunken)] font-mono text-[11px]">
                    <div>
                      <span className="text-[var(--ui-text-muted)] block">PATIENTS</span>
                      <span className="text-[var(--ui-text)] text-base font-medium">
                        {patients.length}
                      </span>
                    </div>
                    <div>
                      <span className="text-[var(--ui-text-muted)] block">VISITS</span>
                      <span className="text-[var(--ui-text)] text-base font-medium">
                        {visits.length}
                      </span>
                    </div>
                    <div>
                      <span className="text-[var(--ui-text-muted)] block">ANALYSES</span>
                      <span className="text-[var(--ui-text)] text-base font-medium">
                        {analyses.length}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="border-t border-[var(--ui-hairline)] p-4 bg-[var(--ui-sunken)]/50 flex flex-wrap gap-2 justify-end">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      resetSessionData();
                      toast.success('Restored default sample patients and visits.');
                    }}
                  >
                    <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} /> Restore Sample Cohort
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => {
                      clearAllSessionData();
                      toast.success('Cleared all local session records.');
                    }}
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} /> Clear All Records
                  </Button>
                </div>
              </Card>
            </div>
          )}

          {activeTab === 'notifications' && (
            <Card className="overflow-hidden">
              <div className="panel-header">
                <h2 className="font-serif text-sm font-medium text-[var(--ui-text)]">
                  Clinical Alert Routing
                </h2>
              </div>
              <div className="p-5 space-y-6">
                <div>
                  <h3 className="font-mono text-xs uppercase tracking-wider text-[var(--ui-text-muted)] pb-2 border-b border-[var(--ui-hairline)]">
                    Automated Event Notifications
                  </h3>
                  <div className="mt-3 space-y-3 text-xs text-[var(--ui-text)]">
                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        className="rounded border-[var(--ui-hairline)] accent-[var(--ui-vermilion)]"
                        checked={preferences.notifyOnComplete}
                        onChange={(e) => updatePreferences({ notifyOnComplete: e.target.checked })}
                      />
                      <span>Notify when retinal scan analysis completes</span>
                    </label>
                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        className="rounded border-[var(--ui-hairline)] accent-[var(--ui-vermilion)]"
                        checked={preferences.flagHighRisk}
                        onChange={(e) => updatePreferences({ flagHighRisk: e.target.checked })}
                      />
                      <span>Flag immediate alert on high cardiovascular risk detection</span>
                    </label>
                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        className="rounded border-[var(--ui-hairline)] accent-[var(--ui-vermilion)]"
                        checked={preferences.weeklyDigest}
                        onChange={(e) => updatePreferences({ weeklyDigest: e.target.checked })}
                      />
                      <span className="text-[var(--ui-text-secondary)]">
                        Include summary digest flag in reports
                      </span>
                    </label>
                  </div>
                </div>

                <div>
                  <h3 className="font-mono text-xs uppercase tracking-wider text-[var(--ui-text-muted)] pb-2 border-b border-[var(--ui-hairline)]">
                    PACS Ingestion Feed Alerts
                  </h3>
                  <div className="mt-3 space-y-3 text-xs text-[var(--ui-text)]">
                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        className="rounded border-[var(--ui-hairline)] accent-[var(--ui-vermilion)]"
                        checked={preferences.dicomBanner}
                        onChange={(e) => updatePreferences({ dicomBanner: e.target.checked })}
                      />
                      <span>Display banner for incoming DICOM modality transfers</span>
                    </label>
                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        className="rounded border-[var(--ui-hairline)] accent-[var(--ui-vermilion)]"
                        checked={preferences.hotFolderAlert}
                        onChange={(e) => updatePreferences({ hotFolderAlert: e.target.checked })}
                      />
                      <span>Alert when hot folder watcher detects new images</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="border-t border-[var(--ui-hairline)] p-4 bg-[var(--ui-sunken)]/50 flex justify-end">
                <Button onClick={handleSavePrefs} variant="vermilion" size="sm">
                  <Save className="w-3.5 h-3.5" strokeWidth={1.5} /> Save Routing Preferences
                </Button>
              </div>
            </Card>
          )}

          {activeTab === 'appearance' && (
            <Card className="overflow-hidden">
              <div className="panel-header">
                <h2 className="font-serif text-sm font-medium text-[var(--ui-text)]">
                  Theme &amp; Report Locale
                </h2>
              </div>
              <div className="p-5 space-y-6">
                <div>
                  <span className="text-xs text-[var(--ui-text-muted)] block mb-3">
                    Select Surface Material
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setTheme('dark')}
                      className={`p-4 rounded-card border text-left transition-colors flex items-center justify-between gap-3 ${
                        theme === 'dark'
                          ? 'border-[var(--ui-vermilion)] bg-[var(--ui-raised)]'
                          : 'border-[var(--ui-hairline)] bg-[var(--ui-sunken)] hover:border-[var(--ui-hairline-strong)]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Moon className="w-4 h-4 text-[var(--ui-saffron)]" strokeWidth={1.5} />
                        <div>
                          <div className="text-xs font-medium text-[var(--ui-text)]">Dark Monitor</div>
                          <div className="text-[11px] text-[var(--ui-text-muted)] mt-0.5">
                            Surgical obsidian ophthalmic room
                          </div>
                        </div>
                      </div>
                      {theme === 'dark' && <Badge variant="accent">Active</Badge>}
                    </button>

                    <button
                      type="button"
                      onClick={() => setTheme('light')}
                      className={`p-4 rounded-card border text-left transition-colors flex items-center justify-between gap-3 ${
                        theme === 'light'
                          ? 'border-[var(--ui-vermilion)] bg-[var(--ui-raised)]'
                          : 'border-[var(--ui-hairline)] bg-[var(--ui-sunken)] hover:border-[var(--ui-hairline-strong)]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Sun className="w-4 h-4 text-[var(--ui-accent-text)]" strokeWidth={1.5} />
                        <div>
                          <div className="text-xs font-medium text-[var(--ui-text)]">
                            Clinical Light
                          </div>
                          <div className="text-[11px] text-[var(--ui-text-muted)] mt-0.5">
                            High-contrast daylight chart
                          </div>
                        </div>
                      </div>
                      {theme === 'light' && <Badge variant="accent">Active</Badge>}
                    </button>
                  </div>
                </div>

                <div className="pt-4 border-t border-[var(--ui-hairline)] max-w-sm space-y-1.5">
                  <label htmlFor="pref-lang" className="text-xs text-[var(--ui-text-muted)] block">
                    Diagnostic Report Language
                  </label>
                  <select
                    id="pref-lang"
                    className="w-full bg-[var(--ui-sunken)] border border-[var(--ui-hairline)] p-2.5 text-[var(--ui-text)] text-xs rounded-control focus:border-[var(--ui-hairline-strong)] focus:outline-none"
                    value={preferences.reportLanguage}
                    onChange={(e) => updatePreferences({ reportLanguage: e.target.value })}
                  >
                    <option>English (Clinical Standard)</option>
                    <option>Spanish (ES-LA)</option>
                    <option>French (FR)</option>
                  </select>
                </div>
              </div>

              <div className="border-t border-[var(--ui-hairline)] p-4 bg-[var(--ui-sunken)]/50 flex justify-end">
                <Button onClick={handleSavePrefs} variant="vermilion" size="sm">
                  <Save className="w-3.5 h-3.5" strokeWidth={1.5} /> Apply Preferences
                </Button>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
