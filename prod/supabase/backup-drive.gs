// SheepMaster Pro: daily backup to Google Drive (Google Apps Script)
// Project Settings > Script properties, add: SB_URL, SB_KEY (anon), SB_EMAIL, SB_PASSWORD
const FOLDER = 'SheepMaster Backups';
const KEEP = 90; // number of daily files to keep (about 3 months)
const TABLES = ['animals','breeding','health','feeding','finance','inventory','employees','weights','photos','settings','debts'];

// Run this once by hand: it makes a backup now and schedules the daily one.
function setup() {
  backup();
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('backup').timeBased().everyDays(1).atHour(20).create();
}

function backup() {
  const p = PropertiesService.getScriptProperties().getProperties();
  const login = call(p.SB_URL + '/auth/v1/token?grant_type=password', {
    method: 'post', contentType: 'application/json', headers: { apikey: p.SB_KEY },
    payload: JSON.stringify({ email: p.SB_EMAIL, password: p.SB_PASSWORD })
  });
  const out = {};
  TABLES.forEach(t => out[t] = {});
  let from = 0, count = 0;
  while (true) {
    const rows = call(p.SB_URL + '/rest/v1/records?select=collection,id,data,deleted&order=collection,id&limit=1000&offset=' + from,
      { headers: { apikey: p.SB_KEY, Authorization: 'Bearer ' + login.access_token } });
    if (!rows.length) break;
    rows.forEach(r => { if (!r.deleted && out[r.collection]) { out[r.collection][r.id] = r.data; count++; } });
    from += rows.length;
  }
  // Stop here if nothing came back, so empty files never push out good ones.
  if (!count) throw new Error('No records returned. Check the backup user and its role.');

  const found = DriveApp.getFoldersByName(FOLDER);
  const folder = found.hasNext() ? found.next() : DriveApp.createFolder(FOLDER);
  const day = Utilities.formatDate(new Date(), 'Africa/Nairobi', 'yyyy-MM-dd_HHmm');
  folder.createFile('sheepmaster-' + day + '.json', JSON.stringify(out), 'application/json');

  const files = [], it = folder.getFiles();
  while (it.hasNext()) { const f = it.next(); if (/^sheepmaster-.*\.json$/.test(f.getName())) files.push(f); }
  files.sort((a, b) => b.getName().localeCompare(a.getName())).slice(KEEP).forEach(f => f.setTrashed(true));
}

function call(url, options) {
  const res = UrlFetchApp.fetch(url, Object.assign({ muteHttpExceptions: true }, options));
  if (res.getResponseCode() >= 300) throw new Error('Supabase error ' + res.getResponseCode());
  return JSON.parse(res.getContentText());
}
