import { certWorkspaceRoute } from './model.js';
/* Calendar dates stay civil dates. Each plan day becomes one all-day event. */
const escapeText = value => String(value).replaceAll('\\', '\\\\').replace(/\r\n|\r|\n/g, '\\n')
  .replaceAll(';', '\\;').replaceAll(',', '\\,');
const encoder = new TextEncoder();

function foldLine(line) {
  let result = '';
  let bytes = 0;
  for (const char of line) {
    const width = encoder.encode(char).length;
    if (bytes + width > 75) { result += '\r\n '; bytes = 1; }
    result += char;
    bytes += width;
  }
  return result;
}

export function studyPlanCalendar(track, plan, created = new Date()) {
  const stamp = created.toISOString().replace(/[-:]|\.\d{3}/g, '');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//KashSec Academy//CertLab//EN', 'CALSCALE:GREGORIAN'];
  const calendarId = track.id.replace(':', '-');
  const planPath = track.edition ? '/' + certWorkspaceRoute(track) : `/certlab/${track.id}/`;
  const titles = new Map(track.objectives.map(item => [item.id, item.title]));
  for (const day of plan.days) {
    const date = day.date.replaceAll('-', '');
    const items = Array.isArray(day.activities)
      ? day.activities.map(item => `${titles.get(item.objectiveId) || item.objectiveId} · ${item.minutes} min${item.continuation ? ' (continued)' : ''}`)
      : day.objectiveIds.map(id => titles.get(id) || id);
    lines.push('BEGIN:VEVENT', `UID:${calendarId}-${date}@kashsec.com`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${date}`,
      'TRANSP:TRANSPARENT', `SUMMARY:${escapeText(`${track.name}${track.edition ? ' ' + track.edition.code : ''} study · ${day.minutes} min`)}`,
      `DESCRIPTION:${escapeText([...items, `Review plan: https://kashsec.com${planPath}`].join('\n'))}`,
      'END:VEVENT');
  }
  return [...lines, 'END:VCALENDAR', ''].map(foldLine).join('\r\n');
}
