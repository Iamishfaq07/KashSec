/* Shared envelope for moving locally stored learning data. Each reader validates
   and restores only its own section. This avoids a multi-key partial restore. */
export const LEARNER_BACKUP_LIMIT = 5 * 1024 * 1024;
const FORMAT = 'kashsec-learner-backup';
const AREAS = ['course', 'studio', 'expert'];
const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);

export function encodeLearnerBackup(course, studio, expert) {
  const text = JSON.stringify({ format: FORMAT, version: 1, sections: { course, studio, expert } });
  if (new Blob([text]).size > LEARNER_BACKUP_LIMIT) throw Error('This backup is larger than 5 MB.');
  return text;
}

export function readBackupSection(text, area, sectionLimit) {
  if (typeof text !== 'string' || text.length > LEARNER_BACKUP_LIMIT) throw Error('Choose a backup under 5 MB.');
  if (!AREAS.includes(area)) throw Error('Unknown backup section.');
  let data;
  try { data = JSON.parse(text.replace(/^\uFEFF/, '')); }
  catch (error) {
    if (new Blob([text]).size > sectionLimit) throw Error('Choose a section backup under 512 KB or a valid full backup.');
    throw error;
  }
  if (data?.format !== FORMAT) {
    if (sectionLimit < LEARNER_BACKUP_LIMIT && new Blob([text]).size > sectionLimit) {
      throw Error('Choose a section backup under 512 KB or a valid full backup.');
    }
    return data;
  }
  if (data.version !== 1 || Object.keys(data).length !== 3 ||
      !isRecord(data.sections) || Object.keys(data.sections).length !== AREAS.length ||
      !AREAS.every(key => Object.hasOwn(data.sections, key))) throw Error('That full backup uses an unsupported format.');
  const section = data.sections[area];
  if (!isRecord(section)) throw Error('This backup has no saved progress for this section.');
  if (sectionLimit < LEARNER_BACKUP_LIMIT && new Blob([JSON.stringify(section)]).size > sectionLimit) {
    throw Error('This section exceeds 512 KB.');
  }
  return section;
}
