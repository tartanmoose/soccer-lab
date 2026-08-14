import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { buildLeaderboard } from '../services/leaderboard';
import { formatTimeMs } from '../utils/units';
import { athletesHeading } from '../utils/workspaceCopy';

export function LeaderboardPage() {
  const { activeAthlete, workspaceKind, workspaceName, athletes } = useApp();
  const rows = buildLeaderboard();

  return (
    <>
      <h1>Leaderboard</h1>
      <p className="subtitle">
        {workspaceName ? `${workspaceName} · ` : ''}
        {athletesHeading(workspaceKind)} bragging rights. Points from sprint, 5-0-5, juggling, and
        Yo-Yo metres. Faster / more metres / more balls ranks higher.
      </p>

      {athletes.length < 2 && (
        <div className="card">
          <p className="muted">
            Add at least two athletes to make this a real face-off. Solo still shows your scores.
          </p>
          <Link className="btn btn-secondary" to="/athletes/add">
            Add someone
          </Link>
        </div>
      )}

      <div className="card" style={{ overflowX: 'auto' }}>
        <table className="board-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Sprint</th>
              <th>5-0-5</th>
              <th>Balls</th>
              <th>Yo-Yo</th>
              <th>Pts</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={row.athleteId} className={row.athleteId === activeAthlete?.id ? 'me' : ''}>
                <td className={i === 0 ? 'rank-gold' : ''}>{i + 1}</td>
                <td>{row.name}</td>
                <td>{row.sprintLabel}</td>
                <td>{row.codMs != null ? formatTimeMs(row.codMs) : '—'}</td>
                <td>{row.juggleBalls || '—'}</td>
                <td>{row.enduranceM != null ? `${row.enduranceM} m` : '—'}</td>
                <td>
                  <strong>{row.points}</strong>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="dim">
        Highlighted row is the active athlete. Points = 1st gets the most in each column.
      </p>
    </>
  );
}
