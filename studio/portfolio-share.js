const publicId = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const handlePattern = /^[A-Za-z0-9][A-Za-z0-9 _-]{0,31}$/;
const repoPattern = /^https:\/\/(?:github\.com|gitlab\.com)\/[A-Za-z0-9_-]+\/[A-Za-z0-9_-][A-Za-z0-9._-]*$/;
const secretPattern = /[\w.%+-]+@[\w.-]+\.[a-z]{2,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|gh[pousr]_[a-z0-9_]{20,}|github_pat_[a-z0-9_]{20,}|AKIA[A-Z0-9]{16}|eyJ[\w-]+\.eyJ[\w-]+\.[\w-]+/i;
const evidenceTypes = new Set(['Self-reported reading', 'Local practice attempted', 'Local fixture passed',
  'Self-reported skill', 'Learner-authored case note', 'Learner-supplied artifact']);

export function publicPortfolioSnapshot(packet, handle, repository) {
  if (typeof handle !== 'string' || !handlePattern.test(handle)) throw Error('Choose a public alias of up to 32 letters, digits, spaces, hyphens or underscores.');
  if (repository && (typeof repository !== 'string' || repository.length > 140 || !repoPattern.test(repository))) throw Error('Enter a GitHub or GitLab repository URL with no extra path or query.');
  if (!Array.isArray(packet?.entries) || !packet.entries.length || packet.entries.length > 6) throw Error('Choose one to six items for the public snapshot.');
  const entries = packet.entries.map(entry => {
    const { title, evidence, text } = entry || {};
    if (typeof title !== 'string' || !title.trim() || title.length > 180 ||
        typeof text !== 'string' || !text.trim() || text.length > 2500 || !evidenceTypes.has(evidence)) {
      throw Error('Each item needs a title and up to 2,500 characters of shareable text.');
    }
    if (secretPattern.test(title + '\n' + text)) throw Error('Remove email addresses or possible credentials from the selected work.');
    return { title, evidence, text };
  });
  const snapshot = { handle, repository, entries };
  // Leave headroom for PostgreSQL's JSONB formatting.
  if (new TextEncoder().encode(JSON.stringify(snapshot)).length > 19000) throw Error('Shorten the selected items before publishing.');
  return snapshot;
}

function shareUrl(id) {
  return '/passport/view/#' + id;
}

function request(action, args, account) {
  if (typeof SupabaseSync === 'undefined' || !SupabaseSync.CONFIGURED) return Promise.reject(Error('Publishing service unavailable'));
  return SupabaseSync.portfolioRequest(action, args, account);
}

function showSnapshot(host, snapshot) {
  host.replaceChildren();
  const add = (tag, content, parent = host) => {
    const node = document.createElement(tag);
    node.textContent = content;
    parent.append(node);
    return node;
  };
  add('h2', snapshot.handle);
  add('p', 'The learner supplied this snapshot and its evidence labels. KashSec has not independently verified or reviewed the work.');
  if (snapshot.repository) {
    const link = add('a', snapshot.repository);
    link.href = snapshot.repository;
    link.target = '_blank';
    link.rel = 'noreferrer noopener';
  }
  for (const entry of snapshot.entries) {
    const article = add('article', '');
    add('h3', entry.title, article);
    add('p', entry.evidence, article);
    add('pre', entry.text, article).className = 'ks-log';
  }
}

export function publishingControls() {
  return `<details id="ksPortfolioPublishing">
    <summary>Publish an unlisted link</summary>
    <p>Anyone with the link can read or copy the snapshot. It stays online until you revoke it. Other people may keep copies.</p>
    <p>Publishing requires your KashSec account. Your selected text and alias are shared only after you approve the public preview. To delete your cloud account, choose Open account and then Delete my cloud account. <a href="/contact.html">Contact support</a> if you can’t sign in.</p>
    <div class="ks-filters"><button type="button" data-share-check>Check publishing access</button><button type="button" data-share-auth>Open account</button></div>
    <p role="status" data-share-status></p>
    <div data-share-live hidden>
      <p><a rel="noreferrer" data-share-link>Open your public snapshot</a></p>
      <label class="ks-inline-check"><input type="checkbox" data-share-revoke-confirm> Revoke this link and remove its public snapshot</label>
      <button type="button" data-share-revoke disabled>Revoke public link</button>
    </div>
    <div data-share-create hidden>
      <label>Public alias <input type="text" maxlength="32" data-share-alias autocomplete="off"></label>
      <label>Public repository URL, optional <input type="url" maxlength="140" data-share-repository></label>
      <button type="button" data-share-preview>Preview public snapshot</button>
      <div data-share-content aria-label="Public snapshot preview"></div>
      <label class="ks-inline-check"><input type="checkbox" data-share-confirm disabled> I reviewed the public preview and want anyone with the link to see it</label>
      <button type="button" data-share-publish disabled>Publish public link</button>
    </div>
  </details>`;
}

export function wirePublishing(panel, getPacket) {
  const get = name => panel.querySelector('[data-share-' + name + ']');
  let snapshot = null;
  let active = null;
  let account = null;
  let busy = false;
  const progress = get('status');
  function reset() {
    snapshot = null;
    get('content').replaceChildren();
    get('confirm').checked = false;
    get('confirm').disabled = true;
    get('publish').disabled = true;
  }

  function showShare(result) {
    active = publicId.test(result?.id || '') ? result.id : null;
    get('live').hidden = !active;
    get('create').hidden = Boolean(active);
    get('link').hidden = !active || Boolean(result?.hidden);
    if (active) get('link').href = shareUrl(active);
    get('revoke-confirm').checked = false;
    get('revoke').disabled = true;
    reset();
  }

  async function run(action, args, done) {
    if (busy) return;
    busy = true;
    progress.textContent = 'Contacting the publishing service…';
    try {
      const result = await request(action, args, account);
      if (panel.isConnected) done(result);
    } catch (error) {
      if (!panel.isConnected) return;
      if (error.code === 'signed-out') progress.textContent = 'Sign in, then check publishing access again.';
      else if (error.code === '22023') progress.textContent = 'The service rejected the snapshot. Check its length and remove private details or credentials.';
      else if (error.code === '23505') progress.textContent = 'A link already exists. Check publishing access to manage it.';
      else progress.textContent = 'Publishing could not be confirmed. Check publishing access before trying again.';
    } finally {
      busy = false;
    }
  }

  get('auth').addEventListener('click', () => globalThis.openAuth?.());
  get('check').addEventListener('click', () => {
    if (busy) return;
    get('live').hidden = true;
    get('create').hidden = true;
    account = null;
    run('mine', {}, ({ share: result, viewer }) => {
      account = viewer;
      showShare(result);
      progress.textContent = result?.hidden ? 'A moderator hid this snapshot. You can revoke its link.' :
        active ? 'You have an active public link.' : 'No public link exists. Choose items and preview the snapshot below.';
    });
  });
  for (const field of ['alias', 'repository']) get(field).addEventListener('input', reset);
  get('preview').addEventListener('click', () => {
    reset();
    try {
      snapshot = publicPortfolioSnapshot(getPacket(), get('alias').value.trim(), get('repository').value.trim());
      showSnapshot(get('content'), snapshot);
      get('confirm').disabled = false;
      progress.textContent = 'Review every public field before confirming.';
    } catch (error) {
      progress.textContent = error.message;
    }
  });
  get('confirm').addEventListener('change', () => {
    get('publish').disabled = !get('confirm').checked;
  });
  get('publish').addEventListener('click', () => {
    if (!snapshot || !get('confirm').checked || !account) return;
    run('publish', { p_snapshot: snapshot }, id => {
      if (!publicId.test(id || '')) throw Error('Missing public link');
      showShare({ id });
      progress.textContent = 'Your unlisted public link is ready.';
      get('link').focus();
    });
  });
  get('revoke-confirm').addEventListener('change', () => {
    get('revoke').disabled = !get('revoke-confirm').checked;
  });
  get('revoke').addEventListener('click', () => {
    if (!active || !get('revoke-confirm').checked || !account) return;
    run('revoke', { p_id: active }, removed => {
      showShare(null);
      progress.textContent = removed ? 'The public link was revoked.' : 'The link is already gone or has changed. Check publishing access.';
      get('check').focus();
    });
  });
  return reset;
}

async function wirePublicView(root) {
  const id = location.hash.slice(1);
  const status = root.querySelector('[data-public-status]');
  const report = root.querySelector('form');
  root.querySelector('[data-public-content]').replaceChildren();
  report.hidden = true;
  status.textContent = 'Loading the shared snapshot…';
  if (!publicId.test(id)) {
    status.textContent = 'This portfolio link is invalid or unavailable.';
    return;
  }
  try {
    const result = await request('view', { p_id: id });
    if (location.hash.slice(1) !== id) return;
    if (!result) {
      status.textContent = 'This snapshot is unavailable. Its owner may have revoked the link.';
      return;
    }
    let safe;
    try {
      safe = publicPortfolioSnapshot({ entries: result?.entries }, result?.handle, result?.repository);
    } catch {
      status.textContent = 'This snapshot could not be shown because its content failed safety checks.';
      return;
    }
    showSnapshot(root.querySelector('[data-public-content]'), safe);
    status.textContent = '';
    report.hidden = false;
    report.onsubmit = async event => {
      event.preventDefault();
      const button = report.querySelector('button');
      button.disabled = true;
      try {
        const accepted = await request('report', { p_id: id, p_reason: report.elements.reason.value });
        if (location.hash.slice(1) === id) status.textContent = accepted ? 'Report received for review.' : 'This snapshot is unavailable.';
      } catch (error) {
        if (location.hash.slice(1) === id) status.textContent = error.code === 'signed-out' ?
          'Sign in on KashSec, then return to this link to report it.' : 'The report could not be confirmed. Try again later.';
      } finally {
        button.disabled = false;
      }
    };
  } catch {
    if (location.hash.slice(1) === id) status.textContent = 'This snapshot could not be loaded. Try again when online.';
  }
}

if (typeof document !== 'undefined') {
  const reader = document.querySelector('[data-public-portfolio]');
  if (reader) {
    addEventListener('hashchange', () => wirePublicView(reader));
    addEventListener('pageshow', event => { if (event.persisted) wirePublicView(reader); });
    wirePublicView(reader);
  }
}
