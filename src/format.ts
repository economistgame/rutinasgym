export const DAYS_ES = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
export const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

export const pad = (n: number) => String(n).padStart(2, '0');

export const fmtDate = (t: number) => {
  const d = new Date(t);
  return `${DAYS_ES[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3).toLowerCase()} · ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const fmtShortDate = (t: number) => {
  const d = new Date(t);
  return `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3).toLowerCase()} ${d.getFullYear()}`;
};

export const fmtLongDay = (key: string) => {
  const [y, m, d] = key.split('-').map(Number);
  return `${DAYS_ES[new Date(y, m - 1, d).getDay()]} ${d} de ${MONTHS[m - 1].toLowerCase()}`;
};

export const fmtDuration = (ms: number) => {
  const min = Math.max(1, Math.round(ms / 60000));
  return min >= 60 ? `${Math.floor(min / 60)} h ${pad(min % 60)} min` : `${min} min`;
};
