/* eslint-disable -- generated code */
const ROLES = {
  advisor: { name: 'Alex Morgan', role: 'ADVISOR', label: 'Advisor' },
  sp: { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL', label: 'Supervising Principal' },
  ops: { name: 'Sam Rivera', role: 'OPERATIONS', label: 'Operations' },
  tax: { name: 'Taylor Brooks', role: 'TAX_OPERATIONS', label: 'Tax Operations' },
};
const NY = { line1: '10 Broadway', city: 'New York', state: 'NY', postalCode: '10004' };
const NJ2 = { line1: '5 Palmer Square', city: 'Princeton', state: 'NJ', postalCode: '08542' };
const CLIENT = 'C-1001';
const CLIENT_NAME = 'Jordan Lee';

async function call(ctx, method, path, body) {
  const res = await ctx.page.request.fetch(ctx.baseUrl + path, { method, data: body });
  let json = null;
  try {
    json = await res.json();
  } catch {
    /* no body */
  }
  return { status: res.status(), body: json };
}
async function view(ctx, clientId = ctx.clientId) {
  return (await call(ctx, 'GET', `/api/clients/${clientId}`)).body;
}
async function propose(ctx, address, clientId = CLIENT) {
  const r = await call(ctx, 'POST', `/api/clients/${clientId}/address-changes`, {
    actor: ROLES.advisor,
    proposedAddress: address,
  });
  ctx.assert(r.status === 201, 'could not submit address change: ' + JSON.stringify(r.body));
  ctx.clientId = clientId;
  ctx.changeId = r.body.addressChanges[0].id;
  return r.body;
}
async function approve(ctx, actor, changeId = ctx.changeId) {
  const r = await call(ctx, 'POST', `/api/address-changes/${changeId}/approve`, { actor });
  ctx.lastStatus = r.status;
  return r;
}
async function setup(ctx, stage, clientId = CLIENT) {
  await propose(ctx, NY, clientId);
  if (stage >= 1) {
    const r = await approve(ctx, ROLES.sp);
    ctx.assert(r.status === 200, 'first approval failed during setup');
  }
  if (stage >= 2) {
    const r = await approve(ctx, ROLES.tax);
    ctx.assert(r.status === 200, 'second approval failed during setup');
  }
  return ctx.changeId;
}
function change(v, id) {
  return v.addressChanges.find((c) => c.id === id);
}
async function selectRole(ctx, key) {
  const picker = ctx.page.getByLabel('Acting as', { exact: true });
  await picker.selectOption({ label: ROLES[key].label });
  ctx.roleKey = key;
}
async function openClient(ctx, key, clientId = ctx.clientId || CLIENT) {
  ctx.clientId = clientId;
  await ctx.page.goto(ctx.baseUrl + `/clients/${clientId}`);
  await ctx.page.getByLabel('Acting as', { exact: true }).waitFor();
  await selectRole(ctx, key);
  await ctx.page.getByRole('heading', { level: 1 }).waitFor();
}
async function openList(ctx, key) {
  await ctx.page.goto(ctx.baseUrl + '/clients');
  await ctx.page.getByLabel('Acting as', { exact: true }).waitFor();
  await selectRole(ctx, key);
  await ctx.page.getByRole('table').waitFor();
}
function card(ctx) {
  return ctx.page.getByRole('article', { name: `Address change ${ctx.changeId}`, exact: true });
}
async function fillForm(ctx, address) {
  const form = ctx.page.getByRole('region', { name: 'Change mailing address', exact: true });
  await form.getByLabel('Street address').fill(address.line1);
  await form.getByLabel('City').fill(address.city);
  await form.getByLabel('State').selectOption(address.state);
  await form.getByLabel('ZIP code').fill(address.postalCode);
  return form;
}
async function uiApprove(ctx, key) {
  await openClient(ctx, key);
  await card(ctx).getByRole('button', { name: 'Approve address change', exact: true }).click();
}
const hint = (ctx) => ctx.page.locator('.route-hint');
const row = (ctx, name) => ctx.page.getByRole('row').filter({ hasText: name });

const stepsOf = (ctx) => card(ctx).getByRole('list', { name: 'Progress', exact: true });
const stepItem = (ctx, label) => stepsOf(ctx).getByRole('listitem').filter({ hasText: label });

async function checkRefused(ctx) {
  ctx.assert(
    ctx.lastStatus >= 400 && ctx.lastStatus < 500,
    'approval was not refused, status ' + ctx.lastStatus,
  );
  const after = await view(ctx);
  ctx.assert(JSON.stringify(after) === ctx.before, 'the change was modified');
}
async function tryApprove(ctx, actor) {
  ctx.before = JSON.stringify(await view(ctx));
  await approve(ctx, actor);
}

export default [
  // ---- Givens
  {
    patterns: ['a client with a mailing address in NJ'],
    run: async (ctx) => {
      ctx.clientId = CLIENT;
      await ctx.page.goto(ctx.baseUrl + '/clients');
    },
  },
  {
    patterns: ['an Advisor opens the client page for a client with a mailing address in NJ'],
    run: async (ctx) => {
      await openClient(ctx, 'advisor', CLIENT);
    },
  },
  {
    patterns: ['an out-of-state address change for a client is waiting for the first approval'],
    run: async (ctx) => {
      await setup(ctx, 0);
    },
  },
  {
    patterns: ['a client has an out-of-state address change waiting for the first approval'],
    aliasOf: 'an out-of-state address change for a client is waiting for the first approval',
  },
  {
    patterns: ['a client has an address change waiting for the first approval'],
    aliasOf: 'an out-of-state address change for a client is waiting for the first approval',
  },
  {
    patterns: [
      "an out-of-state address change for a client has had the Supervising Principal's first approval",
    ],
    run: async (ctx) => {
      await setup(ctx, 1);
    },
  },
  {
    patterns: ['a client has an out-of-state address change waiting for the second approval'],
    aliasOf:
      "an out-of-state address change for a client has had the Supervising Principal's first approval",
  },
  {
    patterns: ['a client has an address change waiting for the second approval'],
    aliasOf:
      "an out-of-state address change for a client has had the Supervising Principal's first approval",
  },
  {
    patterns: ['an out-of-state address change for a client is already effective'],
    run: async (ctx) => {
      await setup(ctx, 2);
    },
  },
  {
    patterns: ["a client's out-of-state address change has become effective"],
    aliasOf: 'an out-of-state address change for a client is already effective',
  },
  {
    patterns: [
      'an out-of-state address change for a client has had the first approval from a person',
    ],
    run: async (ctx) => {
      await propose(ctx, NY);
      ctx.person = { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' };
      const r = await approve(ctx, ctx.person);
      ctx.assert(r.status === 200, 'first approval failed during setup');
    },
  },
  {
    patterns: ['a client has a same-state address change'],
    run: async (ctx) => {
      await propose(ctx, NJ2);
    },
  },
  {
    patterns: ['clients have address changes waiting for the first and for the second approval'],
    run: async (ctx) => {
      await propose(ctx, NY, 'C-1001');
      await setup(ctx, 1, 'C-1003');
      ctx.firstName = 'Jordan Lee';
      ctx.secondName = 'Daniel Kim';
      ctx.clientId = 'C-1001';
    },
  },
  {
    patterns: ['any page is open'],
    run: async (ctx) => {
      await ctx.page.goto(ctx.baseUrl + '/clients');
      await ctx.page.getByLabel('Acting as', { exact: true }).waitFor();
    },
  },

  // ---- Whens: API
  {
    patterns: ['an Advisor submits a valid address in NY for that client'],
    run: async (ctx) => {
      await propose(ctx, NY);
    },
  },
  {
    patterns: ['an Advisor submits a valid address in NJ that differs from the current one'],
    run: async (ctx) => {
      await propose(ctx, NJ2);
    },
  },
  {
    patterns: ['a Supervising Principal gives the first approval'],
    run: async (ctx) => {
      const r = await approve(ctx, ROLES.sp);
      ctx.assert(r.status === 200, 'approval refused: ' + JSON.stringify(r.body));
    },
  },
  {
    patterns: ['a Tax Operations user gives the second approval'],
    run: async (ctx) => {
      await approve(ctx, ROLES.tax);
    },
  },
  {
    patterns: ['an Advisor tries to give the first approval'],
    run: async (ctx) => {
      await tryApprove(ctx, ROLES.advisor);
    },
  },
  {
    patterns: ['a Supervising Principal tries to give the second approval'],
    run: async (ctx) => {
      await tryApprove(ctx, ROLES.sp);
    },
  },
  {
    patterns: ['a Tax Operations user tries to give the second approval'],
    run: async (ctx) => {
      await tryApprove(ctx, ROLES.tax);
    },
  },
  {
    patterns: ['a Tax Operations user tries to approve the change again'],
    run: async (ctx) => {
      await tryApprove(ctx, ROLES.tax);
    },
  },
  {
    patterns: ['that same person tries to give the second approval'],
    run: async (ctx) => {
      await tryApprove(ctx, { name: ctx.person.name, role: 'TAX_OPERATIONS' });
    },
  },

  // ---- Whens: UI
  {
    patterns: ['an Advisor submits a valid address in NY for that client on the client page'],
    run: async (ctx) => {
      await openClient(ctx, 'advisor', CLIENT);
      const form = await fillForm(ctx, NY);
      await form.getByRole('button', { name: 'Submit address change', exact: true }).click();
      await ctx.page.getByRole('status').filter({ hasText: 'must approve' }).waitFor();
    },
  },
  {
    patterns: ['the Advisor chooses a state different from the current state in the address form'],
    run: async (ctx) => {
      await ctx.page
        .getByRole('region', { name: 'Change mailing address', exact: true })
        .getByLabel('State')
        .selectOption('NY');
    },
  },
  {
    patterns: ['the Advisor chooses the current state in the address form'],
    run: async (ctx) => {
      await ctx.page
        .getByRole('region', { name: 'Change mailing address', exact: true })
        .getByLabel('State')
        .selectOption('NJ');
    },
  },
  {
    patterns: ['a Supervising Principal gives the first approval on the client page'],
    run: async (ctx) => {
      ctx.before = JSON.stringify(await view(ctx));
      await uiApprove(ctx, 'sp');
      await ctx.page.getByRole('status').filter({ hasText: 'Approved.' }).waitFor();
    },
  },
  {
    patterns: ['a Tax Operations user gives the second approval on the client page'],
    run: async (ctx) => {
      ctx.before = JSON.stringify(await view(ctx));
      await uiApprove(ctx, 'tax');
      await ctx.page.locator('.notice').filter({ hasText: 'Second approval' }).waitFor();
    },
  },
  {
    patterns: ['a Tax Operations user opens the client page'],
    run: async (ctx) => {
      await openClient(ctx, 'tax');
    },
  },
  {
    patterns: ['a Supervising Principal opens the client page'],
    run: async (ctx) => {
      await openClient(ctx, 'sp');
    },
  },
  {
    patterns: ['an Advisor opens the client page'],
    run: async (ctx) => {
      await openClient(ctx, 'advisor');
    },
  },
  {
    patterns: ['a user opens the client page'],
    run: async (ctx) => {
      await openClient(ctx, 'ops');
    },
  },
  {
    patterns: ['a user opens the client list'],
    run: async (ctx) => {
      await openList(ctx, 'ops');
    },
  },
  {
    patterns: ['a Supervising Principal opens the client list'],
    run: async (ctx) => {
      await openList(ctx, 'sp');
    },
  },
  {
    patterns: ['an Advisor opens the client list'],
    run: async (ctx) => {
      await openList(ctx, 'advisor');
    },
  },
  {
    patterns: ['the user looks at the top bar'],
    run: async (ctx) => {
      await ctx.page.getByLabel('Acting as', { exact: true }).waitFor();
    },
  },
  {
    patterns: ['the user chooses Tax Operations in the Acting as picker'],
    run: async (ctx) => {
      await selectRole(ctx, 'tax');
    },
  },

  // ---- Thens
  {
    patterns: [
      "the change is waiting for approval and the client's current mailing address is still the NJ address",
    ],
    run: async (ctx) => {
      const v = await view(ctx);
      const c = change(v, ctx.changeId);
      ctx.assert(/^PENDING/.test(c.status), 'change is not waiting, status ' + c.status);
      ctx.assert(v.client.effectiveAddress.state === 'NJ', 'current address is not NJ');
    },
  },
  {
    patterns: [
      "the change is still waiting for approval and the client's current mailing address is still the NJ address",
    ],
    aliasOf:
      "the change is waiting for approval and the client's current mailing address is still the NJ address",
  },
  {
    patterns: ['the two tax documents that may be affected are still flagged on the change'],
    run: async (ctx) => {
      const c = change(await view(ctx), ctx.changeId);
      ctx.assert(
        c.flaggedDocuments.length === 2,
        'expected 2 flagged documents, got ' + c.flaggedDocuments.length,
      );
      const list = card(ctx);
      void list;
    },
  },
  {
    patterns: [
      'a notice says the Supervising Principal and then Tax Operations must approve it and the current address stays in effect until then',
    ],
    run: async (ctx) => {
      const n = ctx.page.getByRole('status').filter({ hasText: 'must approve' });
      const text = await n.innerText();
      ctx.assert(
        /Supervising Principal/.test(text) &&
          /Tax Operations/.test(text) &&
          /current address stays in effect/i.test(text),
        'notice text is: ' + text,
      );
      ctx.assert(
        text.indexOf('Supervising Principal') < text.indexOf('Tax Operations'),
        'approvers not in order',
      );
    },
  },
  {
    patterns: [
      'the hint says the move takes effect only after the Supervising Principal and then Tax Operations approve it, not after the first approval alone',
    ],
    run: async (ctx) => {
      const text = await hint(ctx).innerText();
      ctx.assert(
        /Supervising Principal/.test(text) &&
          /Tax Operations/.test(text) &&
          /not after the first approval alone/i.test(text),
        'hint is: ' + text,
      );
    },
  },
  {
    patterns: ['the hint says the change takes effect as soon as the Advisor submits it'],
    run: async (ctx) => {
      const text = await hint(ctx).innerText();
      ctx.assert(
        /as soon as you submit/i.test(text) || /as soon as .*submit/i.test(text),
        'hint is: ' + text,
      );
    },
  },
  {
    patterns: ['the change is still waiting for approval and the new address is not yet effective'],
    run: async (ctx) => {
      const v = await view(ctx);
      const c = change(v, ctx.changeId);
      ctx.assert(c.status === 'PENDING_TAX_APPROVAL', 'status is ' + c.status);
      ctx.assert(v.client.effectiveAddress.state === 'NJ', 'current address changed');
      const shown = await ctx.page.getByTestId('effective-address').innerText();
      ctx.assert(!/New York/.test(shown), 'page shows the new address as current');
    },
  },
  {
    patterns: ['the page notice says it now waits for Tax Operations'],
    run: async (ctx) => {
      const n = ctx.page.getByRole('status').filter({ hasText: 'Approved.' });
      const text = await n.innerText();
      ctx.assert(/Tax Operations/.test(text), 'notice is: ' + text);
    },
  },
  {
    patterns: [
      "the change history adds the approval with the approver's name, role and time, earlier entries and the previous address are kept",
    ],
    run: async (ctx) => {
      const hist = card(ctx).getByRole('region', { name: 'History', exact: true });
      const items = hist.getByRole('listitem');
      const n = await items.count();
      const before = change(JSON.parse(ctx.before), ctx.changeId).history.length;
      ctx.assert(n === before + 1, `expected ${before + 1} history entries, got ${n}`);
      const last = items.nth(n - 1);
      const text = await last.innerText();
      ctx.assert(
        /Approved/.test(text) && /Priya Shah/.test(text) && /Supervising Principal/.test(text),
        'last entry: ' + text,
      );
      ctx.assert(
        (await last.locator('time').count()) === 1 &&
          (await last.locator('time').innerText()).trim() !== '',
        'no time',
      );
      ctx.assert(
        /Address change requested/.test(await items.first().innerText()),
        'earlier entries not kept',
      );
      const was = await card(ctx).locator('.diff-was dd').innerText();
      ctx.assert(/Princeton/.test(was), 'previous address not kept: ' + was);
    },
  },
  {
    patterns: [
      "the change becomes effective and the client's mailing address shows the new address",
    ],
    run: async (ctx) => {
      const v = await view(ctx);
      ctx.assert(change(v, ctx.changeId).status === 'EFFECTIVE', 'change not effective');
      const shown = await ctx.page.getByTestId('effective-address').innerText();
      ctx.assert(/New York/.test(shown) && /NY/.test(shown), 'mailing address shows: ' + shown);
    },
  },
  {
    patterns: ['the page shows a toast and a notice confirming the second approval'],
    run: async (ctx) => {
      const toast = ctx.page.locator('.toast');
      await toast.waitFor();
      ctx.assert(/approved/i.test(await toast.innerText()), 'toast: ' + (await toast.innerText()));
      const n = ctx.page.locator('.notice');
      ctx.assert(/second approval/i.test(await n.innerText()), 'notice: ' + (await n.innerText()));
    },
  },
  {
    patterns: [
      "the change history adds the second approval with the approver's name, role and time, followed by the effective entry",
    ],
    run: async (ctx) => {
      const hist = card(ctx).getByRole('region', { name: 'History', exact: true });
      const items = hist.getByRole('listitem');
      const n = await items.count();
      const before = change(JSON.parse(ctx.before), ctx.changeId).history.length;
      ctx.assert(n === before + 2, `expected ${before + 2} history entries, got ${n}`);
      const appr = items.nth(n - 2);
      const text = await appr.innerText();
      ctx.assert(
        /Approved/.test(text) && /Taylor Brooks/.test(text) && /Tax Operations/.test(text),
        'approval entry: ' + text,
      );
      ctx.assert((await appr.locator('time').count()) === 1, 'no time');
      ctx.assert(
        /effective/i.test(await items.nth(n - 1).innerText()),
        'last entry is not the effective entry',
      );
    },
  },
  {
    patterns: ['the app refuses the approval and the change is unchanged'],
    run: async (ctx) => {
      await checkRefused(ctx);
    },
  },
  {
    patterns: [
      'the change card shows no approve button and shows a locked note naming the Supervising Principal as the approver needed',
    ],
    run: async (ctx) => {
      const c = card(ctx);
      ctx.assert(
        (await c.getByRole('button', { name: 'Approve address change', exact: true }).count()) ===
          0,
        'approve button shown',
      );
      const t = await c.locator('.approval').innerText();
      ctx.assert(/Supervising Principal/.test(t), 'locked note: ' + t);
    },
  },
  {
    patterns: [
      'the change card shows no approve button and shows a locked note naming Tax Operations as the approver needed',
    ],
    run: async (ctx) => {
      const c = card(ctx);
      ctx.assert(
        (await c.getByRole('button', { name: 'Approve address change', exact: true }).count()) ===
          0,
        'approve button shown',
      );
      const t = await c.locator('.approval').innerText();
      ctx.assert(/Tax Operations/.test(t), 'locked note: ' + t);
    },
  },
  {
    patterns: ['the change card shows the approve button'],
    run: async (ctx) => {
      await card(ctx)
        .getByRole('button', { name: 'Approve address change', exact: true })
        .waitFor();
    },
  },
  {
    patterns: [
      'the change card shows Supervising Principal approval and then Tax Operations approval in order, with the first step as the current step captioned for the Supervising Principal and the in-effect step as upcoming',
    ],
    run: async (ctx) => {
      const texts = await stepsOf(ctx).getByRole('listitem').allInnerTexts();
      const sp = texts.findIndex((t) => /Supervising Principal approval/.test(t));
      const tax = texts.findIndex((t) => /Tax Operations approval/.test(t));
      ctx.assert(sp >= 0 && tax > sp, 'approval steps missing or out of order');
      const first = stepItem(ctx, 'Supervising Principal approval');
      ctx.assert(
        (await first.getAttribute('aria-current')) === 'step',
        'first step is not current',
      );
      ctx.assert(
        /needs you/i.test(await first.innerText()),
        'first step caption: ' + (await first.innerText()),
      );
      const eff = stepItem(ctx, 'In effect');
      ctx.assert(
        /is-upcoming/.test(await eff.getAttribute('class')),
        'in effect step is not upcoming',
      );
    },
  },
  {
    patterns: [
      'the change card shows the Tax Operations approval step as the current step captioned for the Tax Operations user and the in-effect step as upcoming',
    ],
    run: async (ctx) => {
      const step = stepItem(ctx, 'Tax Operations approval');
      ctx.assert((await step.getAttribute('aria-current')) === 'step', 'tax step is not current');
      ctx.assert(
        /needs you/i.test(await step.innerText()),
        'tax step caption: ' + (await step.innerText()),
      );
      const eff = stepItem(ctx, 'In effect');
      ctx.assert(
        /is-upcoming/.test(await eff.getAttribute('class')),
        'in effect step is not upcoming',
      );
    },
  },
  {
    patterns: ['the change card shows no approval step'],
    run: async (ctx) => {
      const t = await stepsOf(ctx).innerText();
      ctx.assert(
        !/approval/i.test(t.replace(/No approval needed/i, '')),
        'approval step shown: ' + t,
      );
    },
  },
  {
    patterns: [
      'the Acting as picker offers Advisor, Supervising Principal, Operations and Tax Operations',
    ],
    run: async (ctx) => {
      const opts = (
        await ctx.page.getByLabel('Acting as', { exact: true }).locator('option').allInnerTexts()
      ).map((s) => s.trim());
      for (const want of ['Advisor', 'Supervising Principal', 'Operations', 'Tax Operations']) {
        ctx.assert(opts.includes(want), `picker lacks ${want}: ${opts.join(', ')}`);
      }
    },
  },
  {
    patterns: ['the top bar shows the fixed demo user for Tax Operations'],
    run: async (ctx) => {
      const chip = ctx.page.locator('.topbar .user-chip');
      ctx.assert(
        /Taylor Brooks/.test(await chip.innerText()),
        'top bar shows: ' + (await chip.innerText()),
      );
    },
  },
  {
    patterns: ['the approval is accepted and the change becomes effective'],
    run: async (ctx) => {
      ctx.assert(ctx.lastStatus === 200, 'approval status ' + ctx.lastStatus);
      ctx.assert(
        change(await view(ctx), ctx.changeId).status === 'EFFECTIVE',
        'change not effective',
      );
    },
  },
  {
    patterns: [
      "the mark for a client waiting for the first approval shows the Supervising Principal's approval and the mark for a client waiting for the second approval shows Tax Operations' approval",
    ],
    run: async (ctx) => {
      const a = await row(ctx, ctx.firstName).innerText();
      const b = await row(ctx, ctx.secondName).innerText();
      ctx.assert(/Supervising Principal/.test(a), 'first row: ' + a);
      ctx.assert(/Tax Operations/.test(b), 'second row: ' + b);
    },
  },
  {
    patterns: ['that client shows no waiting mark'],
    run: async (ctx) => {
      const r = row(ctx, CLIENT_NAME);
      ctx.assert(!/Awaiting/.test(await r.innerText()), 'row still shows a waiting mark');
      ctx.assert((await r.locator('.badge-flag').count()) === 0, 'row has a flag badge');
    },
  },
  {
    patterns: ['the summary note for address changes to approve reads Waiting for you'],
    run: async (ctx) => {
      const stat = ctx.page.locator('.summary .stat').filter({ hasText: /approve|approval/i });
      const t = await stat.first().innerText();
      ctx.assert(/Waiting for you/.test(t), 'summary: ' + t);
    },
  },
  {
    patterns: ['the summary note for address changes to approve names Tax Operations'],
    run: async (ctx) => {
      const stat = ctx.page.locator('.summary .stat').filter({ hasText: /approve|approval/i });
      const t = await stat.first().innerText();
      ctx.assert(/Tax Operations/.test(t), 'summary: ' + t);
    },
  },
  {
    patterns: [
      'the pending note on the mailing address card names Tax Operations and says the current address stays in effect until then',
    ],
    run: async (ctx) => {
      const t = await ctx.page
        .getByRole('region', { name: 'Mailing address', exact: true })
        .locator('.pending-note')
        .innerText();
      ctx.assert(/Tax Operations/.test(t) && /stays in effect until then/i.test(t), 'note: ' + t);
    },
  },
  {
    patterns: [
      "the change is effective at once with no approval step and the client's mailing address shows the new address",
    ],
    run: async (ctx) => {
      const v = await view(ctx);
      const c = change(v, ctx.changeId);
      ctx.assert(c.status === 'EFFECTIVE', 'status ' + c.status);
      ctx.assert(v.client.effectiveAddress.line1 === NJ2.line1, 'address not updated');
      await ctx.page.goto(ctx.baseUrl + `/clients/${ctx.clientId}`);
      const shown = await ctx.page.getByTestId('effective-address').innerText();
      ctx.assert(shown.includes(NJ2.line1), 'page shows: ' + shown);
      const steps = await stepsOf(ctx).innerText();
      ctx.assert(
        !/(Supervising Principal|Tax Operations) approval/.test(steps),
        'approval step shown',
      );
    },
  },
];
