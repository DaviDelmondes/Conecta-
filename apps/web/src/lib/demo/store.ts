'use client';

import { useSyncExternalStore } from 'react';
import { DomainError, type Context } from './domain';
import { seed } from './seed';
import type { DemoState, User } from './model';

/**
 * Armazenamento da demonstração: dados no localStorage (compartilhados entre abas) e acesso
 * no sessionStorage (cada aba pode usar um papel). Será trocado por chamadas à API.
 */
const STATE_KEY = 'conectae-demo-v3';
const SESSION_KEY = 'conectae-demo-user';

interface Snapshot {
  ready: boolean;
  state: DemoState;
  userId: string | null;
  toast: { id: number; text: string; tone: 'success' | 'danger' } | null;
}

const serverSnapshot: Snapshot = { ready: false, state: seed, userId: null, toast: null };
let snapshot = serverSnapshot;
let toastCount = 0;
const listeners = new Set<() => void>();

function readState(): DemoState {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    return raw ? (JSON.parse(raw) as DemoState) : seed;
  } catch {
    return seed;
  }
}

function getSnapshot(): Snapshot {
  if (!snapshot.ready) {
    const userId = sessionStorage.getItem(SESSION_KEY);
    snapshot = { ready: true, state: readState(), userId, toast: null };
  }
  return snapshot;
}

function update(patch: Partial<Snapshot>) {
  snapshot = { ...getSnapshot(), ...patch };
  listeners.forEach((listener) => listener());
}

function onStorage(event: StorageEvent) {
  if (event.key === STATE_KEY || event.key === null) update({ state: readState() });
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener('storage', onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener('storage', onStorage);
  };
}

export const newId = () => Math.random().toString(36).slice(2, 10);

export function notify(text: string, tone: 'success' | 'danger' = 'success') {
  const id = ++toastCount;
  update({ toast: { id, text, tone } });
  setTimeout(() => {
    if (snapshot.toast?.id === id) update({ toast: null });
  }, 5_000);
}

/** Executa uma ação de domínio. Devolve false (e avisa na tela) se uma regra impedir. */
export function run(action: (state: DemoState, ctx: Context) => DemoState, success?: string) {
  const { state, userId } = getSnapshot();
  try {
    const next = action(state, { actorId: userId, now: new Date().toISOString(), newId });
    localStorage.setItem(STATE_KEY, JSON.stringify(next));
    update({ state: next });
    if (success) notify(success);
    return true;
  } catch (error) {
    if (!(error instanceof DomainError)) throw error;
    notify(error.message, 'danger');
    return false;
  }
}

export function signInAs(userId: string) {
  sessionStorage.setItem(SESSION_KEY, userId);
  update({ userId });
}

export function signOut() {
  sessionStorage.removeItem(SESSION_KEY);
  update({ userId: null });
}

export function resetDemo() {
  localStorage.removeItem(STATE_KEY);
  signOut();
  update({ state: seed });
  notify('Dados de exemplo restaurados');
}

export function useDemo() {
  const current = useSyncExternalStore(subscribe, getSnapshot, () => serverSnapshot);
  const user = current.state.users.find((item) => item.id === current.userId) ?? null;
  return { ...current, user };
}

/** Para telas dentro de um painel, onde o acesso já foi conferido pelo layout. */
export function usePanel(): { state: DemoState; user: User } {
  const { state, user } = useDemo();
  if (!user) throw new Error('usePanel só pode ser usado dentro de um painel.');
  return { state, user };
}

export const userName = (state: DemoState, id: string) => {
  const user = state.users.find((item) => item.id === id);
  return user?.companyName ?? user?.name ?? 'Conta removida';
};
