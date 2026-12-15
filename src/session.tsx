import { createContext, useContext, useState, type ReactNode } from 'react';
import { DEMO_USERS, ROLE_NAMES } from './domain/roles.ts';
import type { Actor, Role } from './domain/types.ts';

// The demo has no login. The "Acting as" picker in the top bar sets the current user.

const STORAGE_KEY = 'advisor-workstation.role';

interface Session {
  actor: Actor;
  setRole: (role: Role) => void;
  setName: (name: string) => void;
}

const SessionContext = createContext<Session | undefined>(undefined);

const NAME_KEY = 'advisor-workstation.name';

function initialRole(): Role {
  const stored = window.localStorage.getItem(STORAGE_KEY);
  return stored && stored in DEMO_USERS ? (stored as Role) : 'ADVISOR';
}

function initialName(role: Role): string {
  const stored = window.localStorage.getItem(NAME_KEY);
  return stored && (ROLE_NAMES[role] as string[]).includes(stored) ? stored : ROLE_NAMES[role][0];
}

export function ActorProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<Role>(initialRole);
  const [name, setNameState] = useState<string>(() => initialName(role));
  const setRole = (next: Role) => {
    window.localStorage.setItem(STORAGE_KEY, next);
    window.localStorage.setItem(NAME_KEY, ROLE_NAMES[next][0]);
    setRoleState(next);
    setNameState(ROLE_NAMES[next][0]);
  };
  const setName = (next: string) => {
    if (!(ROLE_NAMES[role] as string[]).includes(next)) return;
    window.localStorage.setItem(NAME_KEY, next);
    setNameState(next);
  };
  return (
    <SessionContext value={{ actor: { name, role }, setRole, setName }}>{children}</SessionContext>
  );
}

export function useSession(): Session {
  const session = useContext(SessionContext);
  if (!session) throw new Error('useSession must be used inside ActorProvider');
  return session;
}
