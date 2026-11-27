import type { Data } from './model';

export async function exportData(data: Data) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'adhs-regulator-export.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
