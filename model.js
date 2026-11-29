export const jobs = {
  oil: 'Aceite y filtro', brakes: 'Líquido de frenos', belt: 'Distribución',
  air: 'Filtro de aire', cabin: 'Filtro de habitáculo', fuel: 'Filtro de combustible',
  tyres: 'Neumáticos', pads: 'Pastillas de freno', battery: 'Batería', coolant: 'Refrigerante',
  gearbox: 'Transmisión', suspension: 'Suspensión', electrical: 'Sistema eléctrico',
  inspection: 'Inspección general', other: 'Otros trabajos'
};

export function emptyGarage() {
  return { vehicle: null, visits: [], rules: {}, budget: [] };
}

export function ordered(visits) {
  return [...visits].sort((a, b) => b.date.localeCompare(a.date) || b.km - a.km);
}

export function reading(vehicle, visits) {
  return Math.max(vehicle.km, ...visits.map(visit => visit.km));
}

export function addMonths(date, months) {
  const [year, month, day] = date.split('-').map(Number);
  const last = new Date(Date.UTC(year, month + months, 0));
  return new Date(Date.UTC(last.getUTCFullYear(), last.getUTCMonth(), Math.min(day, last.getUTCDate()))).toISOString().slice(0, 10);
}

export function plan(job, rule, visits, currentKm, today) {
  const last = ordered(visits).find(visit => visit.jobs.includes(job));
  if (!last || !(rule.km || rule.months)) return { last, km: null, date: null, due: false };
  const km = rule.km ? last.km + rule.km : null;
  const date = rule.months ? addMonths(last.date, rule.months) : null;
  return { last, km, date, due: (km !== null && currentKm >= km) || (date !== null && today >= date) };
}

export function visitFits(visit, vehicle, visits) {
  return [vehicle, ...visits.filter(row => row.id !== visit.id)].every(row =>
    (row.date >= visit.date || row.km <= visit.km) &&
    (row.date <= visit.date || row.km >= visit.km));
}

export function budgetTotals(selected, rules) {
  return selected.reduce((out, key) => {
    const rule = rules[key];
    if (rule?.low == null || rule?.high == null) out.missing++;
    else { out.low += rule.low; out.high += rule.high; }
    return out;
  }, { low: 0, high: 0, missing: 0 });
}
