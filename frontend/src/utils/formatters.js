/**
 * Utility functions for formatting scientific metrics, percentages, and labels.
 */

export function formatPercent(val, decimals = 1) {
  if (val === undefined || val === null || isNaN(val)) return 'N/A';
  return `${(val * 100).toFixed(decimals)}%`;
}

export function formatNumber(val, decimals = 4) {
  if (val === undefined || val === null || isNaN(val)) return 'N/A';
  return Number(val).toFixed(decimals);
}

export function formatSeverityBadge(severity) {
  const s = String(severity || '').toUpperCase();
  if (s.includes('LOW')) return { label: 'LOW', color: 'badge-low-warm' };
  if (s.includes('MOD') || s.includes('LEVEL 2')) return { label: 'MODERATE', color: 'badge-mod-warm' };
  if (s.includes('HIGH') || s.includes('LEVEL 3')) return { label: 'HIGH', color: 'badge-high-warm' };
  return { label: s || 'N/A', color: 'bg-[#F2E7D8] text-[#43261B] border-[#E6D5C3]' };
}
