import { NavLink, Outlet } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { navAthletesLabel, workspaceKindLabel } from '../utils/workspaceCopy';
import { RewardToast } from './RewardToast';

export function Layout() {
  const { workspaceKind } = useApp();
  return (
    <div className="app-shell">
      <nav className="topnav">
        <span className="brand">
          Soccer Lab
          <span className="workspace-pill">{workspaceKindLabel(workspaceKind)}</span>
        </span>
        <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : undefined)}>
          Home
        </NavLink>
        <NavLink
          to="/athletes"
          className={({ isActive }) => (isActive ? 'active' : undefined)}
        >
          {navAthletesLabel(workspaceKind)}
        </NavLink>
        <NavLink to="/sprint" className={({ isActive }) => (isActive ? 'active' : undefined)}>
          Sprint
        </NavLink>
        <NavLink to="/agility" className={({ isActive }) => (isActive ? 'active' : undefined)}>
          Agility
        </NavLink>
        <NavLink
          to="/endurance"
          className={({ isActive }) => (isActive ? 'active' : undefined)}
        >
          Endurance
        </NavLink>
        <NavLink to="/skills" className={({ isActive }) => (isActive ? 'active' : undefined)}>
          Skills
        </NavLink>
        <NavLink
          to="/leaderboard"
          className={({ isActive }) => (isActive ? 'active' : undefined)}
        >
          Board
        </NavLink>
        <NavLink
          to="/progress"
          className={({ isActive }) => (isActive ? 'active' : undefined)}
        >
          Progress
        </NavLink>
        <NavLink
          to="/rewards"
          className={({ isActive }) => (isActive ? 'active' : undefined)}
        >
          Rewards
        </NavLink>
        <NavLink
          to="/settings"
          className={({ isActive }) => (isActive ? 'active' : undefined)}
        >
          Settings
        </NavLink>
      </nav>
      <Outlet />
      <RewardToast />
    </div>
  );
}
