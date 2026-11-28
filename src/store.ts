import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';
import { addNotice, settleFocus } from './activity';
import { creditTaskProgress, gardenProgress } from './garden-progress';
import { dayOf, emptyData, id, restoreData, type Data, type Day } from './model';

const storageKey = 'adhs-regulator:v1';
export type WateringEvent = { id: string; day: Day; ratio: number; bloom: boolean };

export function useStore() {
  const [data, setData] = useState<Data | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [watering, setWatering] = useState<WateringEvent | null>(null);
  const [bundleAward, setBundleAward] = useState<{ id: string; count: number } | null>(null);
  const current = useRef<Data | null>(null);
  const pending = useRef(Promise.resolve());
  const generation = useRef(0);

  const load = useCallback(async () => {
    try {
      const raw = await AsyncStorage.getItem(storageKey);
      current.current = raw === null ? emptyData() : restoreData(raw);
      setData(current.current);
      setLoadError(false);
    } catch {
      setLoadError(true);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const write = useCallback((next: Data, remove = false) => {
    const request = ++generation.current;
    pending.current = pending.current.then(async () => {
      try {
        if (remove) await AsyncStorage.removeItem(storageKey);
        else await AsyncStorage.setItem(storageKey, JSON.stringify(next));
        if (request === generation.current) setSaveError(false);
      } catch {
        if (request === generation.current) setSaveError(true);
      }
    });
    return pending.current;
  }, []);

  const update = useCallback((change: (previous: Data) => Data) => {
    if (!current.current) return;
    const previous = current.current;
    const now = Date.now();
    const day = dayOf(new Date(now));
    const settled = settleFocus(previous, now);
    const changed = change(settled);
    if (changed === previous) return;
    let next = changed;
    if (changed.tasks !== previous.tasks) {
      next = creditTaskProgress(previous, changed, day);
      const bloom = next.garden.blooms.includes(day) && !previous.garden.blooms.includes(day);
      const completed = new Set(previous.tasks.filter((task) => task.done).map((task) => task.id));
      if (bloom || next.tasks.some((task) => task.kind === 'task' && task.done && !completed.has(task.id))) {
        setWatering({ id: id(), day, ratio: gardenProgress(next.tasks, day).ratio, bloom });
      }
      if (bloom) next = addNotice(next, { id: `bloom:${day}`, at: now,
        title: 'Deine Blume ist auf der Wiese', detail: 'Du hast mindestens vier Aufgaben und alles Geplante für heute geschafft.' });
    }
    const bundles = next.garden.bundles - previous.garden.bundles;
    if (bundles > 0) setBundleAward({ id: id(), count: bundles });
    current.current = next;
    setData(next);
    void write(next);
  }, [write]);

  const reset = useCallback(async () => {
    const next = emptyData();
    // Reset is queued behind all edits so a delayed write cannot restore deleted data.
    current.current = next;
    setData(next);
    setWatering(null);
    setBundleAward(null);
    await write(next, true);
  }, [write]);

  const retrySave = useCallback(() => {
    if (current.current) void write(current.current);
  }, [write]);

  const dismissWatering = useCallback(() => setWatering(null), []);
  const dismissBundleAward = useCallback(() => setBundleAward(null), []);
  return { bundleAward, dismissBundleAward, data, loadError, saveError, watering, dismissWatering, load, update, reset, retrySave };
}
