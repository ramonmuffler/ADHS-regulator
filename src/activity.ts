import { award, dateAt, dayOf, remainingMs, type Data, type Focus, type FocusSubject, type Notice } from './model';

export function addNotice(state: Data, notice: Omit<Notice, 'read'>): Data {
  if (state.notices.some((entry) => entry.id === notice.id)) return state;
  return { ...state, notices: [{ ...notice, read: false }, ...state.notices].slice(0, 50) };
}

export function focusSubject(focus: Focus): FocusSubject | null {
  return focus.subject ?? (focus.taskId ? { kind: 'task', id: focus.taskId } : null);
}

export const bundleIntervalMs = 5 * 60_000;

export function settleFocus(data: Data, now: number, finish = false): Data {
  const focus = data.focus;
  if (!focus || focus.finished) return data;
  const remaining = remainingMs(focus, now);
  const elapsed = Math.max(0, focus.minutes * 60_000 - remaining);
  // Pausing, switching targets and reopening use the same checkpoint.
  const credited = focus.creditedMs ?? 0;
  const delta = Math.max(0, elapsed - credited);
  const complete = remaining === 0;
  const finished = complete || finish;
  if (!delta && !finished) return data;
  const total = data.garden.focusRemainderMs + delta;
  const bundles = Math.floor(total / bundleIntervalMs);
  const target = focusSubject(focus);
  let next: Data = { ...data,
    focus: { ...focus, creditedMs: Math.max(credited, elapsed), finished },
    garden: { ...data.garden, bundles: data.garden.bundles + bundles, focusRemainderMs: total % bundleIntervalMs },
    parking: finished && elapsed >= 1000 && target?.kind === 'thought' ? data.parking.map((thought) =>
      thought.id === target.id ? { ...thought, focusedOn: dayOf(new Date(now)), focusSessions: [...(thought.focusSessions ?? (thought.focusedOn ? [dateAt(thought.focusedOn).getTime()] : [])), now] } : thought) : data.parking,
  };
  if (complete) next = addNotice(award(next, `focus-done:${focus.endsAt ?? now}`),
    { id: `focus:${focus.endsAt ?? now}`, at: now, title: 'Fokuszeit geschafft', detail: 'Dein Timer ist abgelaufen.' });
  if (bundles) return addNotice(next, { id: `bundle:${now}`, at: now,
    title: bundles === 1 ? 'Ein Rüeblibündel verdient' : `${bundles} Rüeblibündel verdient`,
    detail: 'Du kannst Ziegli das Bündel auf seiner Wiese füttern.' });
  return next;
}
