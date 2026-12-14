/* eslint-disable -- generated code */
const ACTORS = {
  ADVISOR: { name: 'Alex Morgan', role: 'ADVISOR' },
  SUPERVISING_PRINCIPAL: { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' },
  OPERATIONS: { name: 'Sam Rivera', role: 'OPERATIONS' },
  TAX_OPERATIONS: { name: 'Tara Nguyen', role: 'TAX_OPERATIONS' },
};
const LABELS = {
  ADVISOR: 'Advisor',
  SUPERVISING_PRINCIPAL: 'Supervising Principal',
  OPERATIONS: 'Operations',
  TAX_OPERATIONS: 'Tax Operations',
};
const NEW_STATE = { 'C-1001': 'TX', 'C-1002': 'NY', 'C-1003': 'OR', 'C-1004': 'NV' };
const NAMES = {
  'C-1001': 'Jordan Lee',
  'C-1002': 'Maria Gonzalez',
  'C-1003': 'Daniel Kim',
  'C-1004': 'Aisha Patel',
};

async function call(ctx, path, body) {
  const res = await ctx.page.request.post(ctx.baseUrl + path, { data: body });
  const json = await res.json().catch(() => null);
  ctx.last = { status: res.status(), body: json };
  return ctx.last;
}
async function getView(ctx, clientId) {
  const res = await ctx.page.request.get(ctx.baseUrl + '/api/clients/' + clientId);
  return await res.json();
}
async function propose(ctx, clientId, sameState) {
  const view = await getView(ctx, clientId);
  const cur = view.client.effectiveAddress;
  const proposedAddress = sameState
    ? { line1: '99 Same State Way', city: cur.city, state: cur.state, postalCode: '12345' }
    : {
        line1: '1 Move Street',
        city: 'Moveville',
        state: NEW_STATE[clientId],
        postalCode: '54321',
      };
  const r = await call(ctx, `/api/clients/${clientId}/address-changes`, {
    actor: ACTORS.ADVISOR,
    proposedAddress,
  });
  ctx.clientId = clientId;
  ctx.proposed = proposedAddress;
  ctx.previous = cur;
  if (r.status === 201) ctx.changeId = r.body.addressChanges[0].id;
  return r;
}
const approve = (ctx, role, id) =>
  call(ctx, `/api/address-changes/${id || ctx.changeId}/approve`, { actor: ACTORS[role] });
const refuse = (ctx, role, reason, id) =>
  call(ctx, `/api/address-changes/${id || ctx.changeId}/refuse`, { actor: ACTORS[role], reason });
async function change(ctx) {
  const view = await getView(ctx, ctx.clientId);
  return view.addressChanges.find((c) => c.id === ctx.changeId);
}
async function waitingTax(ctx, clientId = 'C-1001') {
  await propose(ctx, clientId);
  await approve(ctx, 'SUPERVISING_PRINCIPAL');
}
async function refused(ctx, clientId = 'C-1001') {
  await waitingTax(ctx, clientId);
  await refuse(ctx, 'TAX_OPERATIONS', 'Tax documents are incomplete');
  ctx.reason = 'Tax documents are incomplete';
}
async function openAs(ctx, role, path) {
  await ctx.page.goto(ctx.baseUrl + '/');
  await ctx.page.evaluate((r) => window.localStorage.setItem('advisor-workstation.role', r), role);
  await ctx.page.goto(ctx.baseUrl + path);
}
const openClient = (ctx, role) => openAs(ctx, role, '/clients/' + ctx.clientId);
const card = (ctx) =>
  ctx.page.getByRole('article', { name: `Address change ${ctx.changeId}`, exact: true });
async function waitCard(ctx) {
  await card(ctx).waitFor();
}
const history = (c) => c.history.map((h) => h.action);

export default [
  {
    patterns: ['the app is open on any page'],
    run: async (ctx) => {
      await ctx.page.goto(ctx.baseUrl + '/clients');
      await ctx.page.getByLabel('Acting as', { exact: true }).waitFor();
    },
  },
  {
    patterns: ['a user looks at the Acting as picker in the top bar'],
    run: async (ctx) => {
      ctx.picker = ctx.page.getByLabel('Acting as', { exact: true });
      await ctx.picker.waitFor();
    },
  },
  {
    patterns: [
      'the picker offers Tax Operations next to Advisor, Supervising Principal and Operations',
    ],
    run: async (ctx) => {
      const texts = (await ctx.picker.locator('option').allInnerTexts()).map((t) => t.trim());
      for (const l of Object.values(LABELS))
        ctx.assert(texts.includes(l), `Picker lacks ${l}: ${texts.join(', ')}`);
    },
  },
  {
    patterns: ['a user picks Tax Operations in the Acting as picker'],
    run: async (ctx) => {
      await ctx.page
        .getByLabel('Acting as', { exact: true })
        .selectOption({ label: 'Tax Operations' });
    },
  },
  {
    patterns: ['the app switches to Tax Operations at once'],
    run: async (ctx) => {
      const sel = ctx.page.getByLabel('Acting as', { exact: true });
      const text = await sel.evaluate((s) => s.options[s.selectedIndex].text);
      ctx.assert(text.trim() === 'Tax Operations', 'Picker shows ' + text);
      await ctx.page.locator('.user-chip').getByText('Tara Nguyen').waitFor({ timeout: 2000 });
    },
  },
  {
    patterns: [
      'a move to another state is waiting for Tax Operations',
      'a client has a move to another state waiting for Tax Operations',
    ],
    run: async (ctx) => waitingTax(ctx),
  },
  {
    patterns: [
      'a move to another state is waiting for the Supervising Principal',
      'a move to another state is waiting for approval',
      'a client has a move to another state waiting for the Supervising Principal',
      'a move to another state for a client is waiting for either approver',
    ],
    run: async (ctx) => {
      const r = await propose(ctx, 'C-1001');
      ctx.assert(r.status === 201, 'Could not set up change');
    },
  },
  {
    patterns: ['a Tax Operations user approves the move'],
    run: async (ctx) => {
      await approve(ctx, 'TAX_OPERATIONS');
    },
  },
  {
    patterns: ["the history records the Tax Operations demo person's own name for that approval"],
    run: async (ctx) => {
      const c = await change(ctx);
      const ev = c.history.filter((h) => h.role === 'TAX_OPERATIONS' && /approv/i.test(h.action));
      ctx.assert(
        ev.length > 0 && ev.every((h) => h.actor === 'Tara Nguyen'),
        'No Tax Operations approval by Tara Nguyen',
      );
    },
  },
  {
    patterns: ['a user in any other role sends the tax approval directly'],
    run: async (ctx) => {
      ctx.before = await change(ctx);
      ctx.results = [];
      for (const role of ['ADVISOR', 'SUPERVISING_PRINCIPAL', 'OPERATIONS']) {
        ctx.results.push(await approve(ctx, role));
      }
    },
  },
  {
    patterns: [
      'the system refuses it with a forbidden message naming Tax Operations and the tax approval action',
    ],
    run: async (ctx) => {
      for (const r of ctx.results) {
        ctx.assert(r.status === 403, 'Expected 403, got ' + r.status);
        ctx.assert(r.body.error.code === 'FORBIDDEN', 'Not FORBIDDEN');
        ctx.assert(
          /Tax Operations/.test(r.body.error.message),
          'Message lacks Tax Operations: ' + r.body.error.message,
        );
        ctx.assert(
          /approv/i.test(r.body.error.message),
          'Message lacks approval action: ' + r.body.error.message,
        );
      }
    },
  },
  {
    patterns: ['a user in any other role sends a refusal directly'],
    run: async (ctx) => {
      ctx.before = await change(ctx);
      ctx.results = [];
      for (const role of ['ADVISOR', 'SUPERVISING_PRINCIPAL', 'OPERATIONS']) {
        ctx.results.push(await refuse(ctx, role, 'No thanks'));
      }
    },
  },
  {
    patterns: [
      'the system refuses it with a forbidden message naming Tax Operations and the refusal action',
    ],
    run: async (ctx) => {
      for (const r of ctx.results) {
        ctx.assert(r.status === 403, 'Expected 403, got ' + r.status);
        ctx.assert(r.body.error.code === 'FORBIDDEN', 'Not FORBIDDEN');
        ctx.assert(
          /Tax Operations/.test(r.body.error.message),
          'Message lacks Tax Operations: ' + r.body.error.message,
        );
        ctx.assert(
          /refus/i.test(r.body.error.message),
          'Message lacks refusal action: ' + r.body.error.message,
        );
      }
    },
  },
  {
    patterns: ['nothing is saved and the change stays waiting'],
    run: async (ctx) => {
      const c = await change(ctx);
      ctx.assert(c.status === 'PENDING_TAX_APPROVAL', 'Status is ' + c.status);
      ctx.assert(JSON.stringify(c) === JSON.stringify(ctx.before), 'Change was modified');
    },
  },
  {
    patterns: ['a Supervising Principal user approves the move'],
    run: async (ctx) => {
      const r = await approve(ctx, 'SUPERVISING_PRINCIPAL');
      ctx.assert(r.status === 200, 'Approval failed: ' + r.status);
    },
  },
  {
    patterns: ['the change waits for Tax Operations and the current address stays in effect'],
    run: async (ctx) => {
      const c = await change(ctx);
      ctx.assert(c.status === 'PENDING_TAX_APPROVAL', 'Status is ' + c.status);
      const v = await getView(ctx, ctx.clientId);
      ctx.assert(
        JSON.stringify(v.client.effectiveAddress) === JSON.stringify(ctx.previous),
        'Address changed',
      );
    },
  },
  {
    patterns: ['the change is no longer shown as waiting for the Supervising Principal'],
    run: async (ctx) => {
      const c = await change(ctx);
      ctx.assert(c.status !== 'PENDING_PRINCIPAL_APPROVAL', 'Still waiting for principal');
      await openClient(ctx, 'ADVISOR');
      await waitCard(ctx);
      const text = await card(ctx).innerText();
      ctx.assert(
        !/Awaiting Supervising Principal/i.test(text),
        'Card still shows Awaiting Supervising Principal',
      );
      ctx.assert(
        !/Waiting for Supervising Principal/i.test(text),
        'Card still shows waiting for Supervising Principal',
      );
    },
  },
  {
    patterns: ['the proposed address does not become the mailing address'],
    run: async (ctx) => {
      const v = await getView(ctx, ctx.clientId);
      ctx.assert(
        JSON.stringify(v.client.effectiveAddress) !== JSON.stringify(ctx.proposed),
        'Proposed became mailing address',
      );
      await openClient(ctx, 'ADVISOR');
      const t = await ctx.page.getByTestId('effective-address').innerText();
      ctx.assert(
        !t.includes(ctx.proposed.line1),
        'Screen shows proposed address as mailing address',
      );
    },
  },
  {
    patterns: ["the proposed address becomes the client's mailing address"],
    run: async (ctx) => {
      const v = await getView(ctx, ctx.clientId);
      ctx.assert(
        JSON.stringify(v.client.effectiveAddress) === JSON.stringify(ctx.proposed),
        'Mailing address not updated',
      );
      await openClient(ctx, 'ADVISOR');
      const t = await ctx.page.getByTestId('effective-address').innerText();
      ctx.assert(t.includes(ctx.proposed.line1), 'Screen does not show the proposed address');
    },
  },
  {
    patterns: ['the change is shown as in effect and no longer waiting'],
    run: async (ctx) => {
      await openClient(ctx, 'ADVISOR');
      await waitCard(ctx);
      const text = await card(ctx).innerText();
      ctx.assert(/Effective/.test(text), 'Card does not show Effective');
      ctx.assert(!/Awaiting/i.test(text), 'Card still shows awaiting');
      ctx.assert((await change(ctx)).status === 'EFFECTIVE', 'Status not effective');
    },
  },
  {
    patterns: ['a person has already approved a move to another state'],
    run: async (ctx) => {
      await propose(ctx, 'C-1001');
      await approve(ctx, 'SUPERVISING_PRINCIPAL');
    },
  },
  {
    patterns: ['that same person approves the same change again'],
    run: async (ctx) => {
      await approve(ctx, 'SUPERVISING_PRINCIPAL');
    },
  },
  {
    patterns: ['the repeat approval is not recorded as a second approval'],
    run: async (ctx) => {
      const c = await change(ctx);
      const n = c.history.filter(
        (h) =>
          h.actor === 'Priya Shah' &&
          /approv/i.test(h.action) &&
          h.role === 'SUPERVISING_PRINCIPAL',
      ).length;
      ctx.assert(n === 1, `Approvals by the same person: ${n}`);
      ctx.assert(c.status === 'PENDING_TAX_APPROVAL', 'Status is ' + c.status);
    },
  },
  {
    patterns: ['a move to another state has been submitted by an Advisor'],
    run: async (ctx) => {
      await propose(ctx, 'C-1001');
    },
  },
  {
    patterns: ['the Supervising Principal approves it and then a Tax Operations user approves it'],
    run: async (ctx) => {
      await approve(ctx, 'SUPERVISING_PRINCIPAL');
      await approve(ctx, 'TAX_OPERATIONS');
    },
  },
  {
    patterns: [
      'the history records in order the request, the sending for approval, the Supervising Principal approval, the waiting for Tax Operations, the Tax Operations approval and the address becoming effective, each with a name, role and time',
    ],
    run: async (ctx) => {
      const c = await change(ctx);
      const h = c.history;
      ctx.assert(h.length >= 6, 'History has ' + h.length + ' entries: ' + history(c).join(' | '));
      ctx.assert(/request/i.test(h[0].action), 'First is ' + h[0].action);
      ctx.assert(/approval|sen/i.test(h[1].action + h[1].detail), 'Second is ' + h[1].action);
      ctx.assert(
        /approv/i.test(h[2].action) && h[2].role === 'SUPERVISING_PRINCIPAL',
        'Third is ' + h[2].action,
      );
      ctx.assert(/Tax Operations/i.test(h[3].action + h[3].detail), 'Fourth is ' + h[3].action);
      ctx.assert(
        /approv/i.test(h[4].action) && h[4].role === 'TAX_OPERATIONS',
        'Fifth is ' + h[4].action,
      );
      ctx.assert(/effective/i.test(h[5].action), 'Sixth is ' + h[5].action);
      for (const e of h)
        ctx.assert(e.actor && e.role && e.at, 'Entry lacks name, role or time: ' + e.action);
      await openClient(ctx, 'ADVISOR');
      await waitCard(ctx);
      const n = await card(ctx).locator('.timeline > li').count();
      ctx.assert(n === h.length, `Card shows ${n} history entries, expected ${h.length}`);
      for (let i = 0; i < n; i++) {
        const li = card(ctx).locator('.timeline > li').nth(i);
        ctx.assert((await li.locator('time').count()) === 1, 'Entry without time on screen');
        ctx.assert(
          /·/.test(await li.locator('.meta').last().innerText()),
          'Entry without name and role on screen',
        );
      }
    },
  },
  {
    patterns: ['the previous and proposed addresses stay on the change'],
    run: async (ctx) => {
      const c = await change(ctx);
      ctx.assert(
        JSON.stringify(c.previousAddress) === JSON.stringify(ctx.previous),
        'Previous address missing',
      );
      ctx.assert(
        JSON.stringify(c.proposedAddress) === JSON.stringify(ctx.proposed),
        'Proposed address missing',
      );
      await openClient(ctx, 'ADVISOR');
      await waitCard(ctx);
      const t = await card(ctx).locator('.diff').innerText();
      ctx.assert(
        t.includes(ctx.previous.line1) && t.includes(ctx.proposed.line1),
        'Card lacks the addresses',
      );
    },
  },
  {
    patterns: ['a Tax Operations user opens the client page'],
    run: async (ctx) => {
      await openClient(ctx, 'TAX_OPERATIONS');
      await waitCard(ctx);
    },
  },
  {
    patterns: ['the approve action and the refuse action are shown'],
    run: async (ctx) => {
      await card(ctx)
        .getByRole('button', { name: 'Approve address change', exact: true })
        .waitFor({ timeout: 3000 });
      await card(ctx)
        .getByRole('button', { name: 'Refuse address change', exact: true })
        .waitFor({ timeout: 3000 });
    },
  },
  {
    patterns: ['a Supervising Principal user opens the client page'],
    run: async (ctx) => {
      await openClient(ctx, 'SUPERVISING_PRINCIPAL');
      await waitCard(ctx);
    },
  },
  {
    patterns: ['no approve action and no refuse action are shown'],
    run: async (ctx) => {
      ctx.assert(
        (await card(ctx)
          .getByRole('button', { name: 'Approve address change', exact: true })
          .count()) === 0,
        'Approve shown',
      );
      ctx.assert(
        (await card(ctx)
          .getByRole('button', { name: 'Refuse address change', exact: true })
          .count()) === 0,
        'Refuse shown',
      );
    },
  },
  {
    patterns: ['the approve action is shown and no refuse action is shown'],
    run: async (ctx) => {
      await card(ctx)
        .getByRole('button', { name: 'Approve address change', exact: true })
        .waitFor({ timeout: 3000 });
      ctx.assert(
        (await card(ctx)
          .getByRole('button', { name: 'Refuse address change', exact: true })
          .count()) === 0,
        'Refuse shown',
      );
    },
  },
  {
    patterns: ['a user who is not Tax Operations opens the change card'],
    run: async (ctx) => {
      await openClient(ctx, 'ADVISOR');
      await waitCard(ctx);
    },
  },
  {
    patterns: [
      'the locked note and the approval step caption name Tax Operations as the role the change is waiting for',
    ],
    run: async (ctx) => {
      const note = await card(ctx).locator('.locked').innerText();
      ctx.assert(/Tax Operations/.test(note), 'Locked note: ' + note);
      const cap = await card(ctx).locator('.step.is-current .step-caption').innerText();
      ctx.assert(/Tax Operations/.test(cap), 'Step caption: ' + cap);
    },
  },
  {
    patterns: ['the change card shows'],
    run: async (ctx) => {
      await openClient(ctx, 'ADVISOR');
      await waitCard(ctx);
    },
  },
  {
    patterns: [
      'a second approval step named for Tax Operations follows the Supervising Principal approval step and shows the same waiting states as that step',
    ],
    run: async (ctx) => {
      const labels = await card(ctx).locator('.step .step-label').allInnerTexts();
      const p = labels.findIndex((l) => /Principal/.test(l));
      const t = labels.findIndex((l) => /Tax Operations/.test(l));
      ctx.assert(p >= 0 && t === p + 1, 'Steps: ' + labels.join(' > '));
      ctx.assert(
        await card(ctx)
          .locator('.step')
          .nth(t)
          .evaluate((e) => /is-(done|current|upcoming)/.test(e.className)),
        'Tax step has no state',
      );
    },
  },
  {
    patterns: ['the In effect step follows the Tax Operations step'],
    run: async (ctx) => {
      const labels = await card(ctx).locator('.step .step-label').allInnerTexts();
      const t = labels.findIndex((l) => /Tax Operations/.test(l));
      ctx.assert(t >= 0 && /In effect/.test(labels[t + 1] || ''), 'Steps: ' + labels.join(' > '));
    },
  },
  {
    patterns: ['a Tax Operations user refuses it with a reason'],
    run: async (ctx) => {
      ctx.reason = 'Tax documents are incomplete';
      const r = await refuse(ctx, 'TAX_OPERATIONS', ctx.reason);
      ctx.assert(r.status === 200, 'Refusal failed: ' + r.status);
    },
  },
  {
    patterns: ['the proposed address never takes effect and the current address stays in effect'],
    run: async (ctx) => {
      const v = await getView(ctx, ctx.clientId);
      ctx.assert(
        JSON.stringify(v.client.effectiveAddress) === JSON.stringify(ctx.previous),
        'Address changed',
      );
      ctx.assert((await change(ctx)).status !== 'EFFECTIVE', 'Change took effect');
    },
  },
  {
    patterns: ['the change is no longer waiting'],
    run: async (ctx) => {
      const c = await change(ctx);
      ctx.assert(
        c.status !== 'PENDING_TAX_APPROVAL' && c.status !== 'PENDING_PRINCIPAL_APPROVAL',
        'Still waiting: ' + c.status,
      );
    },
  },
  {
    patterns: ['a Tax Operations user refuses it with no reason'],
    run: async (ctx) => {
      ctx.before = await change(ctx);
      await refuse(ctx, 'TAX_OPERATIONS', '');
    },
  },
  {
    patterns: ['a Tax Operations user refuses it with a reason longer than 200 characters'],
    run: async (ctx) => {
      ctx.before = await change(ctx);
      await refuse(ctx, 'TAX_OPERATIONS', 'x'.repeat(201));
    },
  },
  {
    patterns: ['the refusal is rejected with a field error'],
    run: async (ctx) => {
      ctx.assert(ctx.last.status === 400, 'Expected 400, got ' + ctx.last.status);
      const f = ctx.last.body.error.fields;
      ctx.assert(f && Object.keys(f).length > 0, 'No field errors');
    },
  },
  {
    patterns: ['the change stays waiting and unchanged'],
    run: async (ctx) => {
      const c = await change(ctx);
      ctx.assert(c.status === 'PENDING_TAX_APPROVAL', 'Status is ' + c.status);
      ctx.assert(JSON.stringify(c) === JSON.stringify(ctx.before), 'Change was modified');
    },
  },
  {
    patterns: ['a move to another state is not waiting for approval'],
    run: async (ctx) => {
      const r = await propose(ctx, 'C-1002', true);
      ctx.assert(r.status === 201, 'Could not set up change');
    },
  },
  {
    patterns: ['a Tax Operations user refuses it'],
    run: async (ctx) => {
      ctx.before = await change(ctx);
      await refuse(ctx, 'TAX_OPERATIONS', 'Not needed');
    },
  },
  {
    patterns: ['the refusal is rejected with a conflict'],
    run: async (ctx) => {
      ctx.assert(ctx.last.status === 409, 'Expected 409, got ' + ctx.last.status);
    },
  },
  {
    patterns: ['the history does not change'],
    run: async (ctx) => {
      const c = await change(ctx);
      ctx.assert(
        JSON.stringify(c.history) === JSON.stringify(ctx.before.history),
        'History changed',
      );
    },
  },
  {
    patterns: ['a move to another state has been refused by Tax Operations with a reason'],
    run: async (ctx) => refused(ctx),
  },
  {
    patterns: [
      'a move to another state for a client has been refused',
      "a client's move to another state has been refused",
    ],
    run: async (ctx) => refused(ctx),
  },
  {
    patterns: ['the refusal reason appears on the card'],
    run: async (ctx) => {
      const t = await card(ctx).innerText();
      ctx.assert(t.includes(ctx.reason), 'Card lacks the reason');
    },
  },
  {
    patterns: [
      'the reason appears in the history with the name, role and time of the person who refused',
    ],
    run: async (ctx) => {
      const li = card(ctx).locator('.timeline > li').filter({ hasText: ctx.reason });
      ctx.assert((await li.count()) >= 1, 'History lacks the reason');
      const t = await li.first().innerText();
      ctx.assert(
        t.includes('Tara Nguyen') && t.includes('Tax Operations'),
        'History entry lacks name or role: ' + t,
      );
      ctx.assert((await li.first().locator('time').count()) === 1, 'History entry lacks time');
    },
  },
  {
    patterns: ["the refused change stays in the client's list of address changes"],
    run: async (ctx) => {
      await card(ctx).waitFor();
      const v = await getView(ctx, ctx.clientId);
      ctx.assert(
        v.addressChanges.some((c) => c.id === ctx.changeId),
        'Change missing from the list',
      );
    },
  },
  {
    patterns: ['an Advisor user submits a fresh change for that client'],
    run: async (ctx) => {
      await propose(ctx, ctx.clientId);
    },
  },
  {
    patterns: ['the fresh change is accepted because no change is waiting for that client'],
    run: async (ctx) => {
      ctx.assert(ctx.last.status === 201, 'Expected 201, got ' + ctx.last.status);
    },
  },
  {
    patterns: ['an Advisor user submits another change for that client'],
    run: async (ctx) => {
      const id = ctx.changeId;
      const r = await call(ctx, `/api/clients/${ctx.clientId}/address-changes`, {
        actor: ACTORS.ADVISOR,
        proposedAddress: {
          line1: '7 Other Road',
          city: 'Elsewhere',
          state: 'FL',
          postalCode: '33101',
        },
      });
      ctx.changeId = id;
    },
  },
  {
    patterns: ['the new change is not accepted while the other change is waiting'],
    run: async (ctx) => {
      ctx.assert(ctx.last.status === 409, 'Expected 409, got ' + ctx.last.status);
      const v = await getView(ctx, ctx.clientId);
      ctx.assert(v.addressChanges.length === 1, 'A second change was saved');
    },
  },
  {
    patterns: ['a client with an address in one state'],
    run: async (ctx) => {
      ctx.clientId = 'C-1001';
    },
  },
  {
    patterns: ['an Advisor user submits a valid address in the same state'],
    run: async (ctx) => {
      await propose(ctx, ctx.clientId, true);
    },
  },
  {
    patterns: ['the new address takes effect at once'],
    run: async (ctx) => {
      ctx.assert(ctx.last.status === 201, 'Expected 201, got ' + ctx.last.status);
      const v = await getView(ctx, ctx.clientId);
      ctx.assert(
        JSON.stringify(v.client.effectiveAddress) === JSON.stringify(ctx.proposed),
        'Address not updated',
      );
      ctx.assert((await change(ctx)).status === 'EFFECTIVE', 'Not effective');
    },
  },
  {
    patterns: ['it never waits for the Supervising Principal or Tax Operations'],
    run: async (ctx) => {
      const c = await change(ctx);
      ctx.assert(
        !c.history.some(
          (h) =>
            (/approv|waiting/i.test(h.action) && h.role !== 'SYSTEM') ||
            /Tax|Principal/i.test(h.action),
        ),
        'History shows approval steps',
      );
      ctx.assert(c.status === 'EFFECTIVE', 'Status ' + c.status);
    },
  },
  {
    patterns: [
      'an Advisor user is completing the address form on the client page for a move to another state',
    ],
    run: async (ctx) => {
      ctx.clientId = 'C-1001';
      await openClient(ctx, 'ADVISOR');
      await ctx.page.getByLabel('Street address', { exact: true }).fill('1 Move Street');
      await ctx.page.getByLabel('City', { exact: true }).fill('Moveville');
      await ctx.page.getByLabel('ZIP code', { exact: true }).fill('54321');
    },
  },
  {
    patterns: ['the hint shows'],
    run: async (ctx) => {
      await ctx.page.locator('.route-hint').waitFor();
    },
  },
  {
    patterns: [
      'the hint says the move needs Supervising Principal approval and then Tax Operations approval',
    ],
    run: async (ctx) => {
      const t = await ctx.page.locator('.route-hint').innerText();
      const a = t.indexOf('Supervising Principal');
      const b = t.indexOf('Tax Operations');
      ctx.assert(a >= 0 && b > a, 'Hint: ' + t);
    },
  },
  {
    patterns: [
      'a client has a move to another state waiting for Tax Operations and another client has one waiting for the Supervising Principal',
    ],
    run: async (ctx) => {
      await waitingTax(ctx, 'C-1001');
      await propose(ctx, 'C-1002');
      ctx.taxClient = 'C-1001';
      ctx.spClient = 'C-1002';
    },
  },
  {
    patterns: ['a user opens the client list', 'a Tax Operations user opens the client list'],
    run: async (ctx, ...args) => {
      await openAs(ctx, 'TAX_OPERATIONS', '/clients');
      await ctx.page.getByRole('table').waitFor();
    },
  },
  {
    patterns: [
      'each client is marked as needing a person and each row badge names the role the change is waiting for',
    ],
    run: async (ctx) => {
      const rows = [
        ['C-1001', 'Tax Operations'],
        ['C-1002', 'Supervising Principal'],
      ];
      for (const [id, role] of rows) {
        const row = ctx.page.getByRole('row').filter({ hasText: id });
        const cls = await row.getAttribute('class');
        ctx.assert(/needs-person/.test(cls), `${id} not marked as needing a person`);
        const t = await row.locator('.badge').innerText();
        ctx.assert(t.includes(role), `${id} badge: ${t}`);
      }
    },
  },
  {
    patterns: ['that client does not show a change as waiting'],
    run: async (ctx) => {
      const row = ctx.page.getByRole('row').filter({ hasText: ctx.clientId });
      const cls = await row.getAttribute('class');
      ctx.assert(!/needs-person/.test(cls), 'Row marked as needing a person');
      ctx.assert((await row.locator('.badge').count()) === 0, 'Row shows a badge');
      ctx.assert(!/Awaiting/.test(await row.innerText()), 'Row shows awaiting');
    },
  },
  {
    patterns: [
      'the summary note for address changes to approve names Tax Operations and reads Waiting for you',
    ],
    run: async (ctx) => {
      const stat = ctx.page.locator('.stat').filter({ hasText: 'Address changes to approve' });
      const t = await stat.locator('.stat-note').innerText();
      ctx.assert(/Waiting for you/.test(t), 'Note: ' + t);
      ctx.assert(
        /Tax Operations/.test(await stat.innerText()) || /Tax Operations/.test(t),
        'Summary does not name Tax Operations',
      );
    },
  },
  {
    patterns: ['the summary note for address changes to approve names the Supervising Principal'],
    run: async (ctx) => {
      const stat = ctx.page.locator('.stat').filter({ hasText: 'Address changes to approve' });
      const t = await stat.locator('.stat-note').innerText();
      ctx.assert(/Supervising Principal/.test(t), 'Note: ' + t);
    },
  },
  {
    patterns: ['the page subtitle names Tax Operations as the role the changes are waiting for'],
    run: async (ctx) => {
      const t = await ctx.page.locator('.subtitle').innerText();
      ctx.assert(/Tax Operations/.test(t), 'Subtitle: ' + t);
    },
  },
  {
    patterns: [
      "one client has a change waiting for Tax Operations and another client's change has been refused",
    ],
    run: async (ctx) => {
      await waitingTax(ctx, 'C-1001');
      ctx.taxClient = 'C-1001';
      await refused(ctx, 'C-1002');
      ctx.refusedClient = 'C-1002';
    },
  },
  {
    patterns: ['a user chooses To approve in the client list'],
    run: async (ctx) => {
      await openAs(ctx, 'ADVISOR', '/clients');
      await ctx.page.getByRole('table').waitFor();
      await ctx.page.getByRole('button', { name: /^To approve/ }).click();
    },
  },
  {
    patterns: [
      'the client waiting for Tax Operations is included and counted, and the refused client is not included',
    ],
    run: async (ctx) => {
      const rows = ctx.page.locator('tbody tr');
      ctx.assert(
        (await rows.filter({ hasText: NAMES[ctx.taxClient] }).count()) === 1,
        'Tax client not listed',
      );
      ctx.assert(
        (await rows.filter({ hasText: NAMES[ctx.refusedClient] }).count()) === 0,
        'Refused client listed',
      );
      const btn = await ctx.page.getByRole('button', { name: /^To approve/ }).innerText();
      ctx.assert(/\b1\b/.test(btn), 'Count is not 1: ' + btn);
    },
  },
  {
    patterns: [
      'one client has a change waiting for the Supervising Principal, one has a change waiting for Tax Operations and one has a refused change',
    ],
    run: async (ctx) => {
      await propose(ctx, 'C-1003');
      await waitingTax(ctx, 'C-1001');
      await refused(ctx, 'C-1002');
    },
  },
  {
    patterns: ['a user opens search and the results show'],
    run: async (ctx) => {
      await openAs(ctx, 'ADVISOR', '/clients');
      await ctx.page.getByRole('button', { name: /^Search/ }).click();
      await ctx.page.getByRole('dialog', { name: 'Search', exact: true }).waitFor();
      await ctx.page.getByRole('option').filter({ hasText: 'Jordan Lee' }).first().waitFor();
    },
  },
  {
    patterns: [
      'the clients waiting for either approver have the orange dot and the refused client does not',
    ],
    run: async (ctx) => {
      const opt = (n) => ctx.page.getByRole('option').filter({ hasText: n });
      for (const id of ['C-1001', 'C-1003']) {
        const o = opt(NAMES[id]);
        ctx.assert((await o.count()) >= 1, NAMES[id] + ' not in results');
        ctx.assert((await o.first().locator('i.dot').count()) === 1, NAMES[id] + ' has no dot');
      }
      const r = opt(NAMES['C-1002']);
      ctx.assert((await r.count()) >= 1, 'Refused client not in results');
      ctx.assert((await r.first().locator('i.dot').count()) === 0, 'Refused client has a dot');
    },
  },
];
