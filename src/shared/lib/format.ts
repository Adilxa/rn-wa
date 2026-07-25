import { formatDistanceToNowStrict, format } from 'date-fns';
import { ru } from 'date-fns/locale';

export function formatRelativeTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }
  return formatDistanceToNowStrict(date, { addSuffix: true, locale: ru });
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }
  return format(date, 'd MMMM, HH:mm', { locale: ru });
}

export function formatCount(value: number): string {
  return new Intl.NumberFormat('ru-RU').format(value);
}

export function formatPercent(value: number): string {
  return `${Math.round(value * 100)}%`;
}

export function pluralizeRu(count: number, forms: [string, string, string]): string {
  const abs = Math.abs(count) % 100;
  const tail = abs % 10;

  if (abs > 10 && abs < 20) return forms[2];
  if (tail > 1 && tail < 5) return forms[1];
  if (tail === 1) return forms[0];
  return forms[2];
}
