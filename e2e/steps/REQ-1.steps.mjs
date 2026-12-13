/* eslint-disable -- generated code */
const ACTORS = {
  Advisor: { name: 'Alex Morgan', role: 'ADVISOR' },
  'Supervising Principal': { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' },
  Operations: { name: 'Sam Rivera', role: 'OPERATIONS' },
  'Tax Operations': { name: 'Taylor Brooks', role: 'TAX_OPERATIONS' },
};
const CLIENTS = ['C-1001', 'C-1002', 'C-1003', 'C-1004'];

async function api(ctx, method, path, body) {
  const res = await ctx.page.request.fetch(ctx.baseUrl + path, {
    method,
    data: body,
    headers: { 'content-type': 'application/json' },
  });
  let json = null;
  try {
    json = await res.json();
  } catch {}
  return { status: res.status(), body: json };
}

async function ensureOpen(ctx) {
  if (!ctx.page.url().startsWith(ctx.baseUrl)) await ctx.page.goto(ctx.baseUrl + '/clients');
  await ctx.page.getByLabel('Acting as', { exact: true }).waitFor();
}

async function setRole(ctx, label) {
  await ensureOpen(ctx);
  await ctx.page.getByLabel('Acting as', { exact: true }).selectOption({ label });
}

async function openClient(ctx) {
  await ctx.page.goto(ctx.baseUrl + '/clients/' + ctx.clientId);
  await ctx.page.getByRole('heading', { level: 1 }).waitFor();
}

function card(ctx) {
  return ctx.page.getByRole('article', { name: `Address change ${ctx.changeId}`, exact: true });
}

async function getView(ctx) {
  return (await api(ctx, 'GET', `/api/clients/${ctx.clientId}`)).body;
}

function nextClient(ctx) {
  ctx.clientIndex = (ctx.clientIndex ?? -1) + 1;
  ctx.clientId = CLIENTS[ctx.clientIndex];
  return ctx.clientId;
}

// Creates a pending/effective change through the API as the Advisor.
async function propose(ctx, sameState = false) {
  nextClient(ctx);
  const before = (await getView(ctx)).client;
  ctx.previousAddress = before.effectiveAddress;
  const proposed = sameState
    ? { ...before.effectiveAddress, line1: '99 Same State Road' }
    : { line1: '10 Broadway', city: 'New York', state: 'NY', postalCode: '10004' };
  ctx.proposedAddress = proposed;
  const res = await api(ctx, 'POST', `/api/clients/${ctx.clientId}/address-changes`, {
    actor: ACTORS.Advisor,
    proposedAddress: proposed,
  });
  ctx.changeId = res.body.addressChanges[0].id;
}

async function apiApprove(ctx, label, actor) {
  return api(ctx, 'POST', `/api/address-changes/${ctx.changeId}/approve`, {
    actor: actor ?? ACTORS[label],
  });
}
async function apiRefuse(ctx, actor, reason) {
  return api(ctx, 'POST', `/api/address-changes/${ctx.changeId}/refuse`, { actor, reason });
}

async function uiApprove(ctx, label) {
  await setRole(ctx, label);
  await openClient(ctx);
  const btn = card(ctx).getByRole('button', { name: 'Approve address change', exact: true });
  await btn.click();
  await btn.waitFor({ state: 'detached' });
}

async function uiPropose(ctx, address) {
  await ctx.page.getByLabel('Street address', { exact: true }).fill(address.line1);
  await ctx.page.getByLabel('City', { exact: true }).fill(address.city);
  await ctx.page.getByLabel('State', { exact: true }).selectOption(address.state);
  await ctx.page.getByLabel('ZIP code', { exact: true }).fill(address.postalCode);
  await ctx.page.getByRole('button', { name: 'Submit address change', exact: true }).click();
  await ctx.page
    .getByRole('button', { name: 'Submit address change', exact: true })
    .waitFor({ state: 'detached' })
    .catch(() => {});
}

async function toTaxStage(ctx) {
  await propose(ctx);
  await apiApprove(ctx, 'Supervising Principal');
}
async function refuseViaApi(ctx) {
  await toTaxStage(ctx);
  ctx.reason = 'Documents do not support the move';
  await apiRefuse(ctx, ACTORS['Tax Operations'], ctx.reason);
}

async function viewAs(ctx, label) {
  await setRole(ctx, label);
  await openClient(ctx);
  await card(ctx).waitFor();
}

async function stepsText(ctx) {
  return card(ctx)
    .getByRole('list', { name: 'Progress', exact: true })
    .getByRole('listitem')
    .allInnerTexts();
}

function historyItem(ctx, action) {
  return card(ctx)
    .getByRole('region', { name: 'History', exact: true })
    .getByRole('listitem')
    .filter({ hasText: action });
}

async function checkHistoryEntry(ctx, action, who, roleLabel, extra) {
  const item = historyItem(ctx, action).first();
  await item.waitFor();
  const text = await item.innerText();
  ctx.assert(text.includes(who), `History entry "${action}" should name ${who}`);
  ctx.assert(text.includes(roleLabel), `History entry "${action}" should show role ${roleLabel}`);
  ctx.assert(
    (await item.locator('time').count()) > 0,
    `History entry "${action}" should show a time`,
  );
  if (extra) ctx.assert(text.includes(extra), `History entry "${action}" should include ${extra}`);
}

async function addressText(ctx) {
  return ctx.page.getByTestId('effective-address').innerText();
}

export default [
  {
    patterns: ['the application is open'],
    run: async (ctx) => {
      await ctx.page.goto(ctx.baseUrl + '/');
      await ctx.page.getByLabel('Acting as', { exact: true }).waitFor();
    },
  },
  {
    patterns: ['a user opens the Acting as picker in the top bar'],
    run: async (ctx) => {
      await ctx.page.getByLabel('Acting as', { exact: true }).click();
    },
  },
  {
    patterns: ['the choices include Advisor, Supervising Principal, Operations and Tax Operations'],
    run: async (ctx) => {
      const opts = await ctx.page
        .getByLabel('Acting as', { exact: true })
        .locator('option')
        .allTextContents();
      for (const name of ['Advisor', 'Supervising Principal', 'Operations', 'Tax Operations']) {
        ctx.assert(opts.map((o) => o.trim()).includes(name), `Picker should offer ${name}`);
      }
    },
  },
  {
    patterns: ['a user selects Tax Operations in the Acting as picker'],
    run: async (ctx) => {
      await ctx.page
        .getByLabel('Acting as', { exact: true })
        .selectOption({ label: 'Tax Operations' });
    },
  },
  {
    patterns: [
      "the top bar shows the fixed demo person for Tax Operations with that person's name and initials",
    ],
    run: async (ctx) => {
      const text = await ctx.page.getByRole('banner').innerText();
      ctx.assert(text.includes('Taylor Brooks'), 'Top bar should show the name Taylor Brooks');
      ctx.assert(/\bTB\b/.test(text), 'Top bar should show the initials TB');
    },
  },
  {
    patterns: ['a user is acting as Tax Operations and a client has no pending address change'],
    run: async (ctx) => {
      nextClient(ctx);
      await setRole(ctx, 'Tax Operations');
    },
  },
  {
    patterns: ['the user opens the client page'],
    run: async (ctx) => {
      await openClient(ctx);
    },
  },
  { patterns: ['a user opens the client page'], aliasOf: 'the user opens the client page' },
  {
    patterns: [
      'the user sees a note that an Advisor is required instead of the address-change form',
    ],
    run: async (ctx) => {
      const sec = ctx.page.getByRole('region', { name: 'Change mailing address', exact: true });
      await sec.waitFor();
      ctx.assert(/Advisor/.test(await sec.innerText()), 'Note should say an Advisor is required');
      ctx.assert(
        (await ctx.page
          .getByRole('button', { name: 'Submit address change', exact: true })
          .count()) === 0,
        'The address-change form should not be shown',
      );
    },
  },
  {
    patterns: ['a client has an out-of-state address change waiting for the first approval'],
    run: async (ctx) => {
      await propose(ctx);
    },
  },
  {
    patterns: ['an out-of-state address change is waiting for the first approval'],
    aliasOf: 'a client has an out-of-state address change waiting for the first approval',
  },
  {
    patterns: ['an out-of-state address change is waiting for approval'],
    aliasOf: 'a client has an out-of-state address change waiting for the first approval',
  },
  {
    patterns: ['a client has an out-of-state address change'],
    aliasOf: 'a client has an out-of-state address change waiting for the first approval',
  },
  {
    patterns: ['at least one address change is waiting for Tax Operations'],
    aliasOf: 'a client has an out-of-state address change waiting for the Tax Operations approval',
  },
  {
    patterns: ['a user acting as Tax Operations views the change'],
    run: async (ctx) => {
      await viewAs(ctx, 'Tax Operations');
    },
  },
  {
    patterns: ['a user acting as Advisor views the change'],
    run: async (ctx) => {
      await viewAs(ctx, 'Advisor');
    },
  },
  {
    patterns: [
      'the user sees a note naming the Supervising Principal as the required approver instead of the approval control',
    ],
    run: async (ctx) => {
      const text = await card(ctx).locator('.approval').innerText();
      ctx.assert(/Supervising Principal/.test(text), 'Note should name the Supervising Principal');
      ctx.assert(
        (await card(ctx)
          .getByRole('button', { name: 'Approve address change', exact: true })
          .count()) === 0,
        'Approval control should not be shown',
      );
    },
  },
  {
    patterns: [
      'a client has an out-of-state address change waiting for the Tax Operations approval',
    ],
    run: async (ctx) => {
      await toTaxStage(ctx);
    },
  },
  {
    patterns: ['an out-of-state address change is waiting for the Tax Operations approval'],
    aliasOf: 'a client has an out-of-state address change waiting for the Tax Operations approval',
  },
  {
    patterns: [
      "an out-of-state address change has the Supervising Principal's approval and is waiting for Tax Operations",
    ],
    aliasOf: 'a client has an out-of-state address change waiting for the Tax Operations approval',
  },
  {
    patterns: [
      'the user sees a note naming Tax Operations as the required approver instead of the approval control',
    ],
    run: async (ctx) => {
      const text = await card(ctx).locator('.approval').innerText();
      ctx.assert(/Tax Operations/.test(text), 'Note should name Tax Operations');
      ctx.assert(
        (await card(ctx)
          .getByRole('button', { name: 'Approve address change', exact: true })
          .count()) === 0,
        'Approval control should not be shown',
      );
    },
  },
  {
    patterns: ['the user sees the approval control'],
    run: async (ctx) => {
      await card(ctx)
        .getByRole('button', { name: 'Approve address change', exact: true })
        .waitFor({ timeout: 3000 });
    },
  },
  {
    patterns: [
      'an Advisor has proposed a valid address in a different state for a client with no pending change',
    ],
    run: async (ctx) => {
      await propose(ctx);
    },
  },
  {
    patterns: ['the Supervising Principal approves the change'],
    run: async (ctx) => {
      await uiApprove(ctx, 'Supervising Principal');
    },
  },
  {
    patterns: ['a Supervising Principal approves the change'],
    aliasOf: 'the Supervising Principal approves the change',
  },
  {
    patterns: ['Tax Operations approves the change'],
    run: async (ctx) => {
      await uiApprove(ctx, 'Tax Operations');
    },
  },
  {
    patterns: ['a user acting as Tax Operations approves the change'],
    aliasOf: 'Tax Operations approves the change',
  },
  {
    patterns: ['the change stays waiting for approval and the state tax documents stay flagged'],
    run: async (ctx) => {
      const c = card(ctx);
      await c.waitFor();
      const text = await c.innerText();
      ctx.assert(/waiting/i.test(text), 'Change should still be waiting for approval');
      ctx.assert(
        /Tax documents that may be affected/i.test(text),
        'Tax documents should stay flagged',
      );
      ctx.assert(
        /State tax residency certification/.test(text),
        'Flagged documents should be listed',
      );
    },
  },
  {
    patterns: ["the proposed address becomes the client's effective address"],
    run: async (ctx) => {
      const text = await addressText(ctx);
      ctx.assert(
        text.includes(ctx.proposedAddress.line1),
        'Effective address should be the proposed address',
      );
    },
  },
  {
    patterns: [
      "the approval is recorded in the change history with the approver's name, role and time",
    ],
    run: async (ctx) => {
      await checkHistoryEntry(ctx, 'Approved', 'Priya Shah', 'Supervising Principal');
    },
  },
  {
    patterns: ['the change stays waiting for Tax Operations'],
    run: async (ctx) => {
      const text = await card(ctx).locator('.approval').innerText();
      ctx.assert(/Tax Operations/.test(text), 'Change should be waiting for Tax Operations');
    },
  },
  {
    patterns: ['the new address does not become effective and the current address stays in effect'],
    run: async (ctx) => {
      const text = await addressText(ctx);
      ctx.assert(!text.includes(ctx.proposedAddress.line1), 'New address should not be effective');
      ctx.assert(text.includes(ctx.previousAddress.line1), 'Current address should stay in effect');
    },
  },
  {
    patterns: [
      "the proposed address becomes the client's effective address and the change is marked effective",
    ],
    run: async (ctx) => {
      const text = await addressText(ctx);
      ctx.assert(
        text.includes(ctx.proposedAddress.line1),
        'Effective address should be the proposed address',
      );
      const header = await card(ctx).locator('header').first().innerText();
      ctx.assert(/effective/i.test(header), 'Change should be marked effective');
    },
  },
  {
    patterns: [
      "the Tax Operations approval and the address-effective event are appended to its history with the approver's name, role and time",
    ],
    run: async (ctx) => {
      // The history also holds the earlier Supervising Principal approval; the Tax Operations one is the latest.
      const item = historyItem(ctx, 'Approved').last();
      await item.waitFor();
      const text = await item.innerText();
      ctx.assert(text.includes('Taylor Brooks'), 'Approval entry should name Taylor Brooks');
      ctx.assert(text.includes('Tax Operations'), 'Approval entry should show role Tax Operations');
      ctx.assert((await item.locator('time').count()) > 0, 'Approval entry should show a time');
      const eff = historyItem(ctx, 'Address effective');
      ctx.assert((await eff.count()) > 0, 'History should have an address-effective event');
      ctx.assert(
        (await eff.first().locator('time').count()) > 0,
        'Address-effective event should show a time',
      );
    },
  },
  {
    patterns: [
      'an actor without the role required for the current stage requests approval through the API',
    ],
    run: async (ctx) => {
      const res = await apiApprove(ctx, 'Tax Operations'); // change waits for the Supervising Principal
      ctx.apiStatus = res.status;
    },
  },
  {
    patterns: ['the API returns a forbidden error and does not apply the change'],
    run: async (ctx) => {
      ctx.assert(ctx.apiStatus === 403, `API should return 403, got ${ctx.apiStatus}`);
      const view = await getView(ctx);
      const ch = view.addressChanges.find((c) => c.id === ctx.changeId);
      ctx.assert(ch.status === 'PENDING_PRINCIPAL_APPROVAL', 'Change should still be waiting');
      ctx.assert(
        view.client.effectiveAddress.state === ctx.previousAddress.state,
        'Address should be unchanged',
      );
    },
  },
  {
    patterns: [
      'an out-of-state address change has been approved by a person acting as Supervising Principal',
    ],
    run: async (ctx) => {
      await propose(ctx);
      const res = await apiApprove(ctx, 'Supervising Principal');
      ctx.assert(res.status === 200, 'Setup: Supervising Principal approval should work');
    },
  },
  {
    patterns: ['that same person tries to give the Tax Operations approval'],
    run: async (ctx) => {
      const res = await apiApprove(ctx, null, {
        name: ACTORS['Supervising Principal'].name,
        role: 'TAX_OPERATIONS',
      });
      ctx.apiStatus = res.status;
      ctx.apiMessage = res.body?.error?.message ?? '';
    },
  },
  {
    patterns: ['the approval is not accepted and the change stays waiting'],
    run: async (ctx) => {
      ctx.assert(ctx.apiStatus >= 400, `Approval should be rejected, got ${ctx.apiStatus}`);
      const view = await getView(ctx);
      const ch = view.addressChanges.find((c) => c.id === ctx.changeId);
      ctx.assert(
        ch.status === 'PENDING_TAX_APPROVAL',
        'Change should still wait for Tax Operations',
      );
    },
  },
  {
    patterns: [
      'that person sees a short message saying the same person cannot give both approvals',
    ],
    run: async (ctx) => {
      ctx.assert(
        /same person/i.test(ctx.apiMessage) && /both/i.test(ctx.apiMessage),
        `Message should say the same person cannot give both approvals, got "${ctx.apiMessage}"`,
      );
    },
  },
  {
    patterns: [
      'the progress steps show Supervising Principal approval first and Tax Operations approval second',
    ],
    run: async (ctx) => {
      const items = await stepsText(ctx);
      const sp = items.findIndex((t) => /Supervising Principal approval/.test(t));
      const tax = items.findIndex((t) => /Tax Operations approval/.test(t));
      ctx.assert(
        sp >= 0 && tax >= 0 && sp < tax,
        'Steps should list Supervising Principal approval before Tax Operations approval',
      );
    },
  },
  {
    patterns: ['a client has a same-state address change'],
    run: async (ctx) => {
      await propose(ctx, true);
    },
  },
  {
    patterns: ['the progress steps show neither approval step'],
    run: async (ctx) => {
      const items = await stepsText(ctx);
      ctx.assert(
        !items.some((t) => /Supervising Principal approval|Tax Operations approval/.test(t)),
        'No approval steps expected',
      );
    },
  },
  {
    patterns: ['the refuse control is offered to Tax Operations'],
    run: async (ctx) => {
      await card(ctx)
        .getByRole('button', { name: 'Refuse address change', exact: true })
        .waitFor({ timeout: 3000 });
    },
  },
  {
    patterns: ['an actor with any other role requests a refusal through the API'],
    run: async (ctx) => {
      const statuses = [];
      for (const label of ['Advisor', 'Supervising Principal', 'Operations']) {
        statuses.push((await apiRefuse(ctx, ACTORS[label], 'Not allowed')).status);
      }
      ctx.apiStatuses = statuses;
    },
  },
  {
    patterns: ['the API returns a forbidden error and does not refuse the change'],
    run: async (ctx) => {
      ctx.assert(
        ctx.apiStatuses.every((s) => s === 403),
        `All should be 403, got ${ctx.apiStatuses}`,
      );
      const ch = (await getView(ctx)).addressChanges.find((c) => c.id === ctx.changeId);
      ctx.assert(ch.status === 'PENDING_TAX_APPROVAL', 'Change should not be refused');
    },
  },
  {
    patterns: [
      'a user acting as Tax Operations is refusing an out-of-state change waiting for the Tax Operations approval',
    ],
    run: async (ctx) => {
      await toTaxStage(ctx);
      await viewAs(ctx, 'Tax Operations');
    },
  },
  {
    patterns: ['the user submits an empty reason'],
    run: async (ctx) => {
      await card(ctx).getByLabel('Reason for refusal', { exact: true }).fill('');
      await card(ctx).getByRole('button', { name: 'Refuse address change', exact: true }).click();
    },
  },
  {
    patterns: ['the refusal is rejected with a message on the reason field'],
    run: async (ctx) => {
      await card(ctx).locator('.field-error').waitFor({ timeout: 3000 });
      const text = (await card(ctx).locator('.field-error').innerText()).trim();
      ctx.assert(text.length > 0, 'Reason field should show a message');
      ctx.assert(
        (await card(ctx)
          .getByLabel('Reason for refusal', { exact: true })
          .getAttribute('aria-invalid')) === 'true',
        'Reason field should be marked invalid',
      );
    },
  },
  {
    patterns: ['a user acting as Tax Operations has entered a reason longer than 200 characters'],
    run: async (ctx) => {
      ctx.longReason = 'x'.repeat(201);
      await card(ctx).getByLabel('Reason for refusal', { exact: true }).fill(ctx.longReason);
    },
  },
  {
    patterns: ['the user submits the refusal'],
    run: async (ctx) => {
      await card(ctx).getByRole('button', { name: 'Refuse address change', exact: true }).click();
    },
  },
  {
    patterns: [
      'the refusal is rejected with a message on the reason field and the entered reason stays in the field so it can be corrected',
    ],
    run: async (ctx) => {
      await card(ctx).locator('.field-error').waitFor({ timeout: 3000 });
      const value = await card(ctx).getByLabel('Reason for refusal', { exact: true }).inputValue();
      ctx.assert(value === ctx.longReason, 'Entered reason should stay in the field');
    },
  },
  {
    patterns: ['the user views the refusal form'],
    run: async (ctx) => {
      await card(ctx).getByLabel('Reason for refusal', { exact: true }).waitFor();
    },
  },
  {
    patterns: [
      'the refusal collects only the reason text and no other information about the client',
    ],
    run: async (ctx) => {
      const form = card(ctx).locator('form');
      ctx.assert((await form.count()) === 1, 'Expected one refusal form');
      const controls = await form.locator('input, select, textarea').count();
      ctx.assert(
        controls === 1,
        `Refusal form should have only the reason field, found ${controls}`,
      );
      ctx.assert(
        (await form.getByLabel('Reason for refusal', { exact: true }).count()) === 1,
        'The one field should be the reason',
      );
    },
  },
  {
    patterns: ['a user acting as Tax Operations refuses it with a reason'],
    run: async (ctx) => {
      ctx.reason = 'Documents do not support the move';
      await viewAs(ctx, 'Tax Operations');
      await card(ctx).getByLabel('Reason for refusal', { exact: true }).fill(ctx.reason);
      const btn = card(ctx).getByRole('button', { name: 'Refuse address change', exact: true });
      await btn.click();
      await btn.waitFor({ state: 'detached' });
    },
  },
  {
    patterns: [
      'the client keeps the address they have now and the proposed address is never applied',
    ],
    run: async (ctx) => {
      const text = await addressText(ctx);
      ctx.assert(text.includes(ctx.previousAddress.line1), 'Current address should stay');
      ctx.assert(
        !text.includes(ctx.proposedAddress.line1),
        'Proposed address should not be applied',
      );
    },
  },
  {
    patterns: [
      'the change is no longer waiting for approval and nothing else about the client changes',
    ],
    run: async (ctx) => {
      const view = await getView(ctx);
      const ch = view.addressChanges.find((c) => c.id === ctx.changeId);
      ctx.assert(ch.status === 'REFUSED', 'Change should be refused, not waiting');
      ctx.assert(
        JSON.stringify(view.client.effectiveAddress) === JSON.stringify(ctx.previousAddress),
        'Address should be unchanged',
      );
      const orig = CLIENTS.includes(view.client.id) && view.client;
      ctx.assert(orig.name && orig.email && orig.accountNumber, 'Client details should be intact');
      ctx.assert(
        (await ctx.page.locator('.pending-note').count()) === 0,
        'Page should not show a waiting note',
      );
    },
  },
  {
    patterns: [
      "the refusal is recorded in the change history with the reason, the refusing person's name, their role and the time",
    ],
    run: async (ctx) => {
      await checkHistoryEntry(ctx, 'Refused', 'Taylor Brooks', 'Tax Operations', ctx.reason);
    },
  },
  {
    patterns: ['a client has a refused address change'],
    run: async (ctx) => {
      await refuseViaApi(ctx);
    },
  },
  {
    patterns: ["a client's most recent address change has been refused"],
    run: async (ctx) => {
      await refuseViaApi(ctx);
    },
  },
  {
    patterns: [
      "a client's address change has been refused with a reason recorded with the refuser's name, role and time",
    ],
    run: async (ctx) => {
      await refuseViaApi(ctx);
      const ch = (await getView(ctx)).addressChanges.find((c) => c.id === ctx.changeId);
      ctx.refusedSnapshot = JSON.stringify(ch);
      ctx.refusedId = ctx.changeId;
    },
  },
  {
    patterns: ['the address-change card shows the reason and the refusal'],
    run: async (ctx) => {
      await card(ctx).waitFor();
      const text = await card(ctx).innerText();
      ctx.assert(text.includes(ctx.reason), 'Card should show the reason');
      ctx.assert(/Refused/i.test(text), 'Card should show the refusal');
    },
  },
  {
    patterns: ['an Advisor opens the client page'],
    run: async (ctx) => {
      await setRole(ctx, 'Advisor');
      await openClient(ctx);
    },
  },
  {
    patterns: ['the Advisor can propose a new address change at once'],
    run: async (ctx) => {
      await ctx.page
        .getByRole('button', { name: 'Submit address change', exact: true })
        .waitFor({ timeout: 3000 });
    },
  },
  {
    patterns: ['a client has an address change waiting for approval'],
    run: async (ctx) => {
      await propose(ctx);
    },
  },
  {
    patterns: ['an Advisor views the address-change form'],
    run: async (ctx) => {
      await setRole(ctx, 'Advisor');
      await openClient(ctx);
      await ctx.page.getByRole('region', { name: 'Change mailing address', exact: true }).waitFor();
    },
  },
  {
    patterns: ['the waiting note says another change can be requested after approval or refusal'],
    run: async (ctx) => {
      const text = await ctx.page
        .getByRole('region', { name: 'Change mailing address', exact: true })
        .innerText();
      ctx.assert(
        /another change/i.test(text) && /approval or refusal/i.test(text),
        'Note should say another change can be requested after approval or refusal',
      );
    },
  },
  {
    patterns: ['an Advisor proposes a new address change for the client'],
    run: async (ctx) => {
      await setRole(ctx, 'Advisor');
      await openClient(ctx);
      await uiPropose(ctx, {
        line1: '5 Lake Shore Dr',
        city: 'Chicago',
        state: 'IL',
        postalCode: '60601',
      });
      await ctx.page.getByRole('article').nth(1).waitFor();
    },
  },
  {
    patterns: [
      "the refused change stays in the client's history unchanged with its reason, the refuser's name, role and time",
    ],
    run: async (ctx) => {
      ctx.changeId = ctx.refusedId;
      await checkHistoryEntry(ctx, 'Refused', 'Taylor Brooks', 'Tax Operations', ctx.reason);
    },
  },
  {
    patterns: ['the refused change is not removed or edited'],
    run: async (ctx) => {
      const ch = (await getView(ctx)).addressChanges.find((c) => c.id === ctx.refusedId);
      ctx.assert(
        ch && JSON.stringify(ch) === ctx.refusedSnapshot,
        'Refused change should be unchanged',
      );
    },
  },
  {
    patterns: ['an Advisor proposes a new out-of-state address change'],
    run: async (ctx) => {
      ctx.previousAddress = (await getView(ctx)).client.effectiveAddress;
      ctx.proposedAddress = {
        line1: '5 Lake Shore Dr',
        city: 'Chicago',
        state: 'IL',
        postalCode: '60601',
      };
      await setRole(ctx, 'Advisor');
      await openClient(ctx);
      await uiPropose(ctx, ctx.proposedAddress);
      await ctx.page.getByRole('article').nth(1).waitFor();
    },
  },
  {
    patterns: ["the new change is listed as the client's newest change"],
    run: async (ctx) => {
      const view = await getView(ctx);
      const newest = view.addressChanges[0];
      ctx.assert(newest.id !== ctx.changeId, 'Newest change should be a new one');
      ctx.newId = newest.id;
      const first = await ctx.page
        .getByRole('region', { name: 'Address changes', exact: true })
        .getByRole('article')
        .first()
        .getAttribute('aria-label');
      ctx.assert(first === `Address change ${newest.id}`, 'New change should be listed first');
    },
  },
  {
    patterns: [
      'its address does not take effect until the Supervising Principal approves and then Tax Operations approves',
    ],
    run: async (ctx) => {
      const text = await addressText(ctx);
      ctx.assert(
        !text.includes(ctx.proposedAddress.line1),
        'New address should not be effective yet',
      );
      const newCard = ctx.page.getByRole('article', {
        name: `Address change ${ctx.newId}`,
        exact: true,
      });
      const items = await newCard
        .getByRole('list', { name: 'Progress', exact: true })
        .getByRole('listitem')
        .allInnerTexts();
      const sp = items.findIndex((t) => /Supervising Principal approval/.test(t));
      const tax = items.findIndex((t) => /Tax Operations approval/.test(t));
      ctx.assert(sp >= 0 && tax > sp, 'Both approvals should be required, in order');
    },
  },
  {
    patterns: ['a user acting as Tax Operations views the Clients summary'],
    run: async (ctx) => {
      await setRole(ctx, 'Tax Operations');
      await ctx.page.goto(ctx.baseUrl + '/clients');
      await ctx.page.locator('.stat').filter({ hasText: 'Address changes to approve' }).waitFor();
    },
  },
  {
    patterns: ['a user acting as Advisor views the Clients summary'],
    run: async (ctx) => {
      await setRole(ctx, 'Advisor');
      await ctx.page.goto(ctx.baseUrl + '/clients');
      await ctx.page.locator('.stat').filter({ hasText: 'Address changes to approve' }).waitFor();
    },
  },
  {
    patterns: ['the approval count describes the change as waiting for the user'],
    run: async (ctx) => {
      const text = await ctx.page
        .locator('.stat')
        .filter({ hasText: 'Address changes to approve' })
        .innerText();
      ctx.assert(
        /waiting for you/i.test(text),
        'Approval count should say it is waiting for the user',
      );
    },
  },
  {
    patterns: ['the approval count describes the change as with Tax Operations'],
    run: async (ctx) => {
      const text = await ctx.page
        .locator('.stat')
        .filter({ hasText: 'Address changes to approve' })
        .innerText();
      ctx.assert(
        /with Tax Operations/i.test(text),
        'Approval count should say it is with Tax Operations',
      );
    },
  },
];
