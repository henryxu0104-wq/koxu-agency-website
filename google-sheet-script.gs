/**
 * KoXu Agency – website form -> Google Sheet
 *
 * Setup (one time):
 * 1. Make a new Google Sheet (sheets.new), name it "KoXu Applications".
 * 2. Extensions > Apps Script. Delete what's there, paste this whole file, Save.
 * 3. Pick "setup" in the function dropdown, click Run, and allow the permissions.
 * 4. Deploy > New deployment > type "Web app".
 *    Execute as: Me   |   Who has access: Anyone   -> Deploy.
 * 5. Copy the Web app URL (ends in /exec) and put it in CONFIG.sheetUrl in index.html.
 */

// Who gets an email for each new application. Leave blank to email the sheet owner.
const NOTIFY_EMAIL = '';

// Follower tiers: [min, max (not included), tab name]
const TIERS = [
  [0,      10000,    'Under 10K'],
  [10000,  25000,    '10K-25K'],
  [25000,  50000,    '25K-50K'],
  [50000,  75000,    '50K-75K'],
  [75000,  100000,   '75K-100K'],
  [100000, 150000,   '100K-150K'],
  [150000, 200000,   '150K-200K'],
  [200000, Infinity, '200K+'],
];

const HEADERS = ['Submitted', 'Type', 'Name', 'Email', 'Handle', 'Platform', 'Profile link',
  'Followers', 'Tier', 'Niche', 'Company', 'Budget', 'Message', 'Email consent'];

function tierFor(n) {
  for (const [min, max, name] of TIERS) if (n >= min && n < max) return name;
  return '';
}

// Creates the Applications tab plus one auto-updating tab per tier (and one for brands).
function setup() {
  const ss = SpreadsheetApp.getActive();
  const main = ss.getSheetByName('Applications') || ss.insertSheet('Applications', 0);
  main.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold');
  main.setFrozenRows(1);
  main.getRange('H:H').setNumberFormat('#,##0');
  const views = TIERS.map(t => [t[2], `where I = '${t[2]}' order by H desc`])
    .concat([['Brands', "where B = 'brand' order by A desc"]]);
  for (const [name, where] of views) {
    const sh = ss.getSheetByName(name) || ss.insertSheet(name);
    sh.clear();
    sh.getRange('A1').setFormula(`=QUERY(Applications!A:N, "select * ${where}", 1)`);
    sh.getRange('H:H').setNumberFormat('#,##0');
    sh.setFrozenRows(1);
  }
  const blank = ss.getSheetByName('Sheet1');
  if (blank && blank.getLastRow() === 0) ss.deleteSheet(blank);
}

// Stops someone typing "=..." into the form and having it run as a formula.
function clean(v) {
  v = String(v || '').slice(0, 5000);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function doPost(e) {
  const p = (e && e.parameter) || {};
  if (p._gotcha) return done(); // spam bot filled the hidden field
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const ss = SpreadsheetApp.getActive();
    if (!ss.getSheetByName('Applications')) setup();
    const isCreator = p.type === 'creator';
    const followers = isCreator ? Math.max(0, Math.round(Number(p.followers) || 0)) : '';
    ss.getSheetByName('Applications').appendRow([
      new Date(), isCreator ? 'creator' : 'brand', clean(p.name), clean(p.email),
      clean(p.handle), clean(p.platform), clean(p.link), followers,
      isCreator ? tierFor(followers) : '', clean(p.niche), clean(p.company),
      clean(p.budget), clean(p.message), p.consent ? 'Yes' : 'No',
    ]);
    const to = NOTIFY_EMAIL || Session.getEffectiveUser().getEmail();
    const body = isCreator
      ? `${p.name} (${p.handle} on ${p.platform})\n${Number(followers).toLocaleString()} followers – tier ${tierFor(followers)}\nNiche: ${p.niche}\nLink: ${p.link || '-'}\nEmail: ${p.email}\n\n${p.message || ''}`
      : `${p.name} from ${p.company}\nBudget: ${p.budget}\nEmail: ${p.email}\n\n${p.message || ''}`;
    if (to) MailApp.sendEmail(to, `New KoXu ${isCreator ? 'creator' : 'brand'} application: ${p.name}`, body + `\n\nSheet: ${ss.getUrl()}`);
  } finally {
    lock.releaseLock();
  }
  return done();
}

function done() {
  return ContentService.createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}
