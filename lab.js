(() => {
  'use strict';
  const byId = (id) => document.getElementById(id);
  const candidate = byId('candidate');
  const approved = byId('baseline').textContent;
  const results = byId('results');
  const writeup = byId('writeup');
  const status = byId('status');
  const compare = byId('compare');
  const copy = byId('copy');
  const choices = [...document.querySelectorAll('[data-case]')];
  const encoder = new TextEncoder();
  const reference = encoder.encode(approved);
  const descriptions = {
    control: ['Exact copy', 'Load the approved text into the incoming field. Compare it without making any edits.'],
    edit: ['One-bit edit', 'Change only the last digit from 0 to 1. Do not add a space or a newline.'],
    newline: ['Extra line', 'Restore the approved text. Put the cursor at the end and press Enter once.']
  };
  let active = 'control';
  let revision = 0;
  const hex = (bytes, separator = '') => Array.from(bytes, (n) => n.toString(16).padStart(2, '0')).join(separator);

  function distance(a, b) {
    if (a.length !== b.length) return null;
    let count = 0;
    for (let i = 0; i < a.length; i += 1) {
      let value = a[i] ^ b[i];
      while (value !== 0) { value &= value - 1; count += 1; }
    }
    return count;
  }

  function invalidate() {
    revision += 1;
    results.hidden = true;
    writeup.hidden = true;
    status.textContent = '';
  }

  for (const [index, choice] of choices.entries()) {
    choice.addEventListener('click', () => {
      active = choice.dataset.case;
      choices.forEach((button) => button.setAttribute('aria-pressed', String(button === choice)));
      byId('case-title').textContent = `Task ${index + 1}: ${descriptions[active][0]}`;
      byId('case-help').textContent = descriptions[active][1];
      invalidate();
    });
  }
  copy.addEventListener('click', () => {
    candidate.value = approved;
    invalidate();
    candidate.focus();
    candidate.setSelectionRange(approved.length, approved.length);
  });
  candidate.addEventListener('input', invalidate);

  compare.addEventListener('click', async () => {
    if (!candidate.value) { status.textContent = 'Enter an incoming record, or start with a copy of the approved text.'; candidate.focus(); return; }
    if (!globalThis.crypto?.subtle) { status.textContent = 'This browser requires a secure page for SHA-256. Open the hosted HTTPS lab or follow the localhost steps in the repository.'; return; }
    invalidate();
    const pending = revision;
    const incoming = encoder.encode(candidate.value);
    compare.disabled = true;
    try {
      const [left, right] = await Promise.all([reference, incoming].map(async (bytes) => new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))));
      if (pending !== revision) return;
      const inputBits = distance(reference, incoming);
      const digestBits = distance(left, right);
      byId('left-bytes').textContent = hex(reference, ' ');
      byId('right-bytes').textContent = hex(incoming, ' ');
      byId('left-hash').textContent = hex(left);
      byId('right-hash').textContent = hex(right);
      byId('input-diff').textContent = inputBits === null ? 'Different lengths' : String(inputBits);
      byId('digest-diff').textContent = `${digestBits} / 256 (${(100 * digestBits / 256).toFixed(1)}%)`;
      byId('match').textContent = digestBits === 0 ? 'Match' : 'Do not match';
      writeup.hidden = active !== 'newline';
      results.hidden = false;
      status.textContent = 'Compared the exact text shown above.';
    } catch {
      if (pending === revision) status.textContent = 'This browser could not calculate SHA-256. Try the HTTPS lab in another current browser.';
    } finally {
      compare.disabled = false;
    }
  });
})();
