import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Mic,
  Play,
  ShieldCheck,
  Sparkles,
  Square,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  ProjectData,
  VoiceCloneProfile,
  VoiceCloneStatus,
  VoiceQualityReport,
} from '../types/studio';

interface VoiceClonePanelProps {
  project: ProjectData;
  profiles: VoiceCloneProfile[];
  status?: VoiceCloneStatus | null;
  onProfilesUpdated: (profiles: VoiceCloneProfile[]) => void;
  onSelectClonedVoice: (profile: VoiceCloneProfile) => void;
  onNotice: (msg: string) => void;
}

const CONSENT_TEXT = 'Dies ist meine eigene Stimme und ich stimme dem Klonen zu';

export const VoiceClonePanel: React.FC<VoiceClonePanelProps> = ({
  project,
  profiles,
  status,
  onProfilesUpdated,
  onSelectClonedVoice,
  onNotice,
}) => {
  const [open, setOpen] = useState(true);
  const [profileName, setProfileName] = useState('Kazi Own Voice');
  const [consentChecked, setConsentChecked] = useState(false);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [qualityReport, setQualityReport] = useState<VoiceQualityReport | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [cloneErr, setCloneErr] = useState('');

  const [isRec, setIsRec] = useState(false);
  const [recSec, setRecSec] = useState(0);
  const recRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<number | null>(null);

  const [previewLang, setPreviewLang] = useState<'english' | 'bangla'>('english');
  const [previewText, setPreviewText] = useState('');
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewAudioUrl, setPreviewAudioUrl] = useState('');
  const [previewMeta, setPreviewMeta] = useState<{
    model: string;
    attribution: string;
    fallback_used: boolean;
    fallback_reason: string;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const activeProfileId =
    typeof project.voice === 'object' && project.voice?.provider === 'local_clone'
      ? project.voice.profile_id || profiles.find((p) => p.is_default)?.profile_id || ''
      : typeof project.voice === 'string' && project.voice.startsWith('local_clone:')
        ? project.voice.split(':')[1]
        : '';

  const inspectFile = async (file: File) => {
    setPendingFile(file);
    setAnalyzing(true);
    setCloneErr('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/voice-clone/analyze', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Quality inspection failed');
      setQualityReport(data.quality as VoiceQualityReport);
    } catch (err) {
      setQualityReport(null);
      setCloneErr(String(err));
    } finally {
      setAnalyzing(false);
    }
  };

  const startRec = async () => {
    setCloneErr('');
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCloneErr('Browser-Mikrofon nicht verfügbar — bitte WAV/MP3/WebM Datei hochladen.');
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : '';
      const rec = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      recRef.current = rec;
      rec.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };
      rec.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: rec.mimeType || 'audio/webm' });
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        if (timerRef.current) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        if (blob.size > 512) {
          const file = new File([blob], `kazi-voice-sample-${Date.now()}.webm`, { type: blob.type || 'audio/webm' });
          void inspectFile(file);
        }
      };
      rec.start(250);
      setRecSec(0);
      setIsRec(true);
      timerRef.current = window.setInterval(() => setRecSec((s) => s + 1), 1000);
    } catch (err) {
      setCloneErr(`Mikrofonfehler: ${String(err)}`);
    }
  };

  const stopRec = () => {
    setIsRec(false);
    if (recRef.current && recRef.current.state !== 'inactive') recRef.current.stop();
  };

  const handleCreateProfile = async () => {
    setCloneErr('');
    if (!consentChecked) {
      setCloneErr(`Einwilligung erforderlich: Bitte "${CONSENT_TEXT}" bestätigen.`);
      return;
    }
    if (!pendingFile) {
      setCloneErr('Bitte zuerst ein sauberes Stimm-Sample aufnehmen oder hochladen (WAV/MP3/WebM).');
      return;
    }
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('file', pendingFile);
      fd.append('name', profileName.trim() || 'Kazi Own Voice');
      fd.append('consent_confirmed', 'true');
      fd.append('consent_statement', CONSENT_TEXT);
      fd.append('set_default', 'true');
      const res = await fetch('/api/voice-clone/create', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Voice profile creation failed');
      onProfilesUpdated(data.profiles || []);
      if (data.profile) {
        onSelectClonedVoice(data.profile as VoiceCloneProfile);
      }
      setPendingFile(null);
      setQualityReport(null);
      onNotice(`Lokales Stimm-Profil "${data.profile?.name}" gespeichert!`);
    } catch (err) {
      setCloneErr(String(err));
    } finally {
      setSaving(false);
    }
  };

  const handleSetDefault = async (pid: string) => {
    const res = await fetch(`/api/voice-clone/profile/${pid}/default`, { method: 'POST' });
    const data = await res.json();
    if (res.ok && data.profiles) {
      onProfilesUpdated(data.profiles);
      onNotice('Standard-Clone-Stimme aktualisiert.');
    }
  };

  const handleDelete = async (pid: string) => {
    const res = await fetch(`/api/voice-clone/profile/${pid}`, { method: 'DELETE' });
    const data = await res.json();
    if (res.ok && data.profiles) {
      onProfilesUpdated(data.profiles);
      onNotice('Stimm-Profil gelöscht.');
    }
  };

  const handlePreview = async (lang: 'english' | 'bangla') => {
    setPreviewLang(lang);
    setPreviewLoading(true);
    setCloneErr('');
    try {
      const pid = activeProfileId || profiles.find((p) => p.is_default)?.profile_id || profiles[0]?.profile_id || '';
      const res = await fetch('/api/voice-clone/preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: lang,
          text: previewText.trim(),
          profile_id: pid || undefined,
          speed: project.voice_speed || 1.0,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Voice preview failed');
      setPreviewAudioUrl(`${data.audio_url}?t=${Date.now()}`);
      setPreviewMeta({
        model: String(data.model || ''),
        attribution: String(data.attribution || ''),
        fallback_used: Boolean(data.fallback_used),
        fallback_reason: String(data.fallback_reason || ''),
      });
    } catch (err) {
      setCloneErr(String(err));
    } finally {
      setPreviewLoading(false);
    }
  };

  return (
    <div className="dl-card" style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 8, borderColor: 'rgba(168,85,247,0.34)', background: 'rgba(16,12,28,0.65)' }}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        style={{ background: 'none', border: 'none', padding: 0, color: 'inherit', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, width: '100%' }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700, color: '#e9d5ff' }}>
          <Sparkles size={13} color="#a855f7" /> My Voice Clone (Kazi Only · Local &amp; Free)
        </span>
        <span style={{ fontSize: 10.5, color: 'var(--muted)' }}>
          {profiles.length ? `${profiles.length} Profil(e)` : 'Neu einrichten'} · {open ? '▲' : '▼'}
        </span>
      </button>

      {open && (
        <>
          <div style={{ fontSize: 11, color: '#cbd5e1', lineHeight: 1.45, display: 'flex', alignItems: 'flex-start', gap: 6, padding: '6px 8px', borderRadius: 8, background: 'rgba(168,85,247,0.10)', border: '1px solid rgba(168,85,247,0.25)' }}>
            <ShieldCheck size={14} style={{ flexShrink: 0, marginTop: 2, color: '#c084fc' }} />
            <span>
              Ausschließlich für Kazis eigene Stimme (Zero Paid API). Keine fremden Stimmen erlaubt. Kennzeichnung: <strong>AI cloned voice (Kazi, mit Einwilligung)</strong>.
            </span>
          </div>

          {status && (
            <div style={{ fontSize: 10.5, color: status.local_model_available ? '#86efac' : '#fde047' }}>
              Local Engine: {status.local_model_available ? `Coqui XTTS v2 / FreeVC24 bereit (${status.detail})` : `${status.detail} — Fallback auf Edge-TTS aktiv`}
            </div>
          )}

          {/* Upload or Record Kazi Voice Sample */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            {!isRec ? (
              <button type="button" className="dl-btn dl-btn-sm" onClick={startRec}>
                <Mic size={12} color="#f87171" /> Record Kazi Sample
              </button>
            ) : (
              <button type="button" className="dl-btn dl-btn-danger dl-btn-sm" onClick={stopRec}>
                <Square size={11} /> Stop ({recSec}s)
              </button>
            )}

            <label className="dl-btn dl-btn-sm" style={{ cursor: 'pointer', justifyContent: 'center' }}>
              <Upload size={12} /> {pendingFile ? 'Replace WAV/MP3' : 'Upload WAV/MP3/WebM'}
              <input
                type="file"
                accept="audio/*,.wav,.mp3,.webm,.m4a,.ogg"
                style={{ display: 'none' }}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void inspectFile(f);
                }}
              />
            </label>
          </div>

          {analyzing && <div style={{ fontSize: 11, color: '#93c5fd' }}>Prüfe Aufnahmequalität (Dauer, Rauschen, Clipping, Sample-Rate)...</div>}

          {qualityReport && (
            <div
              style={{
                padding: '7px 9px',
                borderRadius: 8,
                fontSize: 11,
                border: `1px solid ${qualityReport.usable ? 'rgba(74,222,128,0.4)' : 'rgba(248,113,113,0.5)'}`,
                background: qualityReport.usable ? 'rgba(20,83,45,0.28)' : 'rgba(127,29,29,0.28)',
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                <span style={{ color: qualityReport.usable ? '#4ade80' : '#fca5a5' }}>
                  {qualityReport.usable ? '✔ Qualität geprüft' : '✖ Sample ungeeignet'} ({qualityReport.quality_tier})
                </span>
                <span>{qualityReport.duration_sec}s · {qualityReport.sample_rate_hz} Hz · SNR {qualityReport.snr_db} dB</span>
              </div>
              {qualityReport.errors.map((e, i) => (
                <div key={i} style={{ color: '#fca5a5' }}>• {e}</div>
              ))}
              {qualityReport.warnings.map((w, i) => (
                <div key={i} style={{ color: '#fde68a' }}>⚠ {w}</div>
              ))}
            </div>
          )}

          {/* Profile Name + Mandatory Consent Gate */}
          <input
            className="dl-input"
            placeholder="Profilname (z. B. Kazi Studio Clean)"
            value={profileName}
            onChange={(e) => setProfileName(e.target.value)}
          />

          <label style={{ display: 'flex', alignItems: 'flex-start', gap: 7, fontSize: 11.5, color: consentChecked ? '#86efac' : '#e2e8f0', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={consentChecked}
              onChange={(e) => setConsentChecked(e.target.checked)}
              style={{ marginTop: 2, accentColor: '#a855f7' }}
            />
            <span><strong>{CONSENT_TEXT}</strong></span>
          </label>

          <button
            type="button"
            className="dl-btn dl-btn-primary dl-btn-sm"
            disabled={saving || !consentChecked || !pendingFile || (qualityReport ? !qualityReport.usable : false)}
            onClick={handleCreateProfile}
          >
            <CheckCircle2 size={12} /> {saving ? 'Erstelle Stimm-Profil...' : 'Stimm-Profil speichern (Nur mit Einwilligung)'}
          </button>

          {cloneErr && (
            <div style={{ fontSize: 11, color: '#fca5a5', padding: '5px 8px', borderRadius: 7, background: 'rgba(127,29,29,0.28)' }}>
              {cloneErr}
            </div>
          )}

          {/* Saved Clone Profiles */}
          {profiles.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              <div className="dl-label" style={{ marginBottom: 0 }}>Gespeicherte Voice Profiles</div>
              {profiles.map((p) => {
                const isSelected = activeProfileId === p.profile_id;
                return (
                  <div
                    key={p.profile_id}
                    style={{
                      padding: '6px 8px',
                      borderRadius: 8,
                      border: `1px solid ${isSelected ? '#a855f7' : 'var(--border)'}`,
                      background: isSelected ? 'rgba(168,85,247,0.16)' : 'rgba(11,15,20,0.65)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 4,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                      <span style={{ fontSize: 12, fontWeight: 700, color: '#f8fafc' }}>
                        {p.name} {p.is_default && <span style={{ fontSize: 10, color: '#facc15' }}>★ Default</span>}
                      </span>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button type="button" className="dl-btn dl-btn-sm" style={{ padding: '2px 7px', fontSize: 10.5 }} onClick={() => onSelectClonedVoice(p)}>
                          {isSelected ? 'Active' : 'Use'}
                        </button>
                        {!p.is_default && (
                          <button type="button" className="dl-btn dl-btn-sm" style={{ padding: '2px 6px' }} title="Set Default" onClick={() => handleSetDefault(p.profile_id)}>
                            <Star size={10} />
                          </button>
                        )}
                        <button type="button" className="dl-btn dl-btn-sm" style={{ padding: '2px 6px', color: '#fca5a5' }} title="Delete Profile" onClick={() => handleDelete(p.profile_id)}>
                          <Trash2 size={10} />
                        </button>
                      </div>
                    </div>
                    <div style={{ fontSize: 10.5, color: p.is_test_sample ? '#fde047' : '#c084fc' }}>
                      {p.attribution} · {p.quality?.duration_sec || 0}s
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pre-Render Test Preview for EN + BN */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, paddingTop: 4, borderTop: '1px solid var(--border)' }}>
            <div className="dl-label" style={{ marginBottom: 0 }}>Vorschau testen (EN &amp; BN vor dem Rendern)</div>
            <input
              className="dl-input"
              placeholder={previewLang === 'bangla' ? 'বাংলার পরীক্ষার বাক্য লিখুন (ঐচ্ছিক)...' : 'Optional EN/BN test sentence...'}
              value={previewText}
              onChange={(e) => setPreviewText(e.target.value)}
            />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              <button type="button" className="dl-btn dl-btn-sm" disabled={previewLoading} onClick={() => handlePreview('english')}>
                <Play size={11} /> {previewLoading && previewLang === 'english' ? 'Erzeuge EN...' : 'Preview EN Clone'}
              </button>
              <button type="button" className="dl-btn dl-btn-sm" disabled={previewLoading} onClick={() => handlePreview('bangla')}>
                <Play size={11} /> {previewLoading && previewLang === 'bangla' ? 'Erzeuge BN...' : 'Preview BN Clone'}
              </button>
            </div>
            {previewAudioUrl && (
              <audio src={previewAudioUrl} controls style={{ width: '100%', height: 32 }} />
            )}
            {previewMeta && (
              <div
                style={{
                  fontSize: 11,
                  padding: '5px 8px',
                  borderRadius: 7,
                  background: previewMeta.fallback_used ? 'rgba(234,179,8,0.16)' : 'rgba(34,197,94,0.14)',
                  border: `1px solid ${previewMeta.fallback_used ? 'rgba(234,179,8,0.45)' : 'rgba(34,197,94,0.38)'}`,
                  color: previewMeta.fallback_used ? '#fde047' : '#86efac',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <AlertTriangle size={12} style={{ flexShrink: 0 }} />
                <span>
                  {previewMeta.fallback_used
                    ? previewMeta.fallback_reason
                    : `Engine: ${previewMeta.model} · ${previewMeta.attribution}`}
                </span>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
