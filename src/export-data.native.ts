import { File, Paths } from 'expo-file-system';
import { isAvailableAsync, shareAsync } from 'expo-sharing';
import type { Data } from './model';

export async function exportData(data: Data) {
  if (!(await isAvailableAsync())) throw new Error('Teilen ist auf diesem Gerät nicht verfügbar.');
  const file = new File(Paths.cache, 'adhs-regulator-export.json');
  try {
    file.create({ overwrite: true });
    file.write(JSON.stringify(data, null, 2));
    await shareAsync(file.uri, { mimeType: 'application/json', UTI: 'public.json', dialogTitle: 'Meine Daten exportieren' });
  } finally {
    if (file.exists) file.delete();
  }
}
