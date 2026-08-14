import { useRef, useState } from 'react';
import { WorkspaceKindPicker } from '../components/WorkspaceKindPicker';
import { useApp } from '../context/AppContext';
import {
  clearWorkspace,
  exportWorkspaceJson,
  importWorkspaceJson,
} from '../data/localStore';
import { resetAllLocalData, setWorkspaceName } from '../services/repository';

export function SettingsPage() {
  const { refresh, workspaceKind, workspaceName, setWorkspaceKind } = useApp();
  const fileRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(workspaceName);

  function downloadBackup() {
    const blob = new Blob([exportWorkspaceJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `soccer-trainer-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function onImportFile(file: File) {
    try {
      const text = await file.text();
      importWorkspaceJson(text);
      refresh();
      alert('Backup imported successfully.');
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Import failed');
    }
  }

  return (
    <>
      <h1>Settings</h1>
      <p className="subtitle">
        You are the admin of this Soccer Lab. Data stays in this browser until sharing is added.
      </p>

      <WorkspaceKindPicker
        value={workspaceKind}
        chosen={true}
        onChange={(kind) => setWorkspaceKind(kind, name)}
        title="Workspace type"
        hint="Tap a card. Watch the orange Selected badge, the confirmation line, and the nav label change."
      />

      <div className="card">
        <div className="field">
          <label className="label" htmlFor="wsname">
            Workspace name (optional)
          </label>
          <input
            id="wsname"
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. The Kevins, U13 Blues"
          />
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            setWorkspaceName(name);
            refresh();
          }}
        >
          Save name
        </button>
      </div>

      <div className="card">
        <strong>Privacy model (now)</strong>
        <p className="muted">
          One admin workspace on this device. Athletes are profiles inside it — not separate
          logins.
        </p>
      </div>

      <div className="card">
        <strong>Coming later (optional sharing)</strong>
        <ul className="muted" style={{ paddingLeft: 18, margin: '8px 0' }}>
          <li>Optional account sign-in</li>
          <li>Cloud backup across phones/laptops</li>
          <li>Invite family or a coach to view/share sessions</li>
        </ul>
        <p className="dim">
          The data model already has an <code>ownerUserId</code> field ready for multi-user.
        </p>
      </div>

      <div className="card">
        <strong>Backup & restore</strong>
        <p className="muted">
          Download a JSON backup, or restore one after switching browsers/computers.
        </p>
        <button type="button" className="btn btn-secondary" onClick={downloadBackup}>
          Download backup
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => fileRef.current?.click()}
        >
          Import backup
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void onImportFile(file);
            e.target.value = '';
          }}
        />
      </div>

      <div className="card">
        <strong>Danger zone</strong>
        <p className="muted">Wipe all local athletes, sessions, and times on this browser.</p>
        <button
          type="button"
          className="btn btn-danger"
          onClick={() => {
            if (!confirm('Delete ALL local training data on this browser?')) return;
            resetAllLocalData();
            clearWorkspace();
            refresh();
            alert('Local data cleared.');
          }}
        >
          Reset all local data
        </button>
      </div>
    </>
  );
}
