/* eslint-disable -- generated code */
const ADVISOR = { name: 'Alex Morgan', role: 'ADVISOR' };
const PRINCIPAL = { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' };
const TAXOPS = { name: 'Taylor Brooks', role: 'TAX_OPERATIONS' };
const LABEL = {
  ADVISOR: 'Advisor',
  SUPERVISING_PRINCIPAL: 'Supervising Principal',
  TAX_OPERATIONS: 'Tax Operations',
};
const CLIENT_ID = 'C-1001';
const CLIENT_NAME = 'Jordan Lee';
const OUT_OF_STATE = { line1: '10 Broadway', city: 'New York', state: 'NY', postalCode: '10004' };
const SAME_STATE = {
  line1: '5 Witherspoon Street',
  city: 'Princeton',
  state: 'NJ',
  postalCode: '08542',
};

const clientUrl = (ctx) => `${ctx.baseUrl}/clients/${ctx.clientId || CLIENT_ID}`;

async function post(ctx, path, body) {
  const res = await ctx.page.request.post(ctx.baseUrl + path, { data: body });
  let json = null;
  try {
    json = await res.json();
  } catch {}
  return { status: res.status(), json };
}

async function propose(ctx, actor, address) {
  ctx.clientId = ctx.clientId || CLIENT_ID;
  const r = await post(ctx, `/api/clients/${ctx.clientId}/address-changes`, {
    actor,
    proposedAddress: address,
  });
  if (r.status === 201) ctx.changeId = r.json.addressChanges[0].id;
  return r;
}
const approve = (ctx, actor) =>
  post(ctx, `/api/address-changes/${ctx.changeId}/approve`, { actor });
const refuse = (ctx, actor, reason) =>
  post(ctx, `/api/address-changes/${ctx.changeId}/refuse`, { actor, reason });

async function setup(ctx, stage) {
  ctx.clientId = CLIENT_ID;
  const before = await ctx.page.request.get(`${ctx.baseUrl}/api/clients/${CLIENT_ID}`);
  const view = await before.json();
  ctx.originalAddress = view.client.effectiveAddress;
  const r = await propose(ctx, ADVISOR, OUT_OF_STATE);
  ctx.assert(r.status === 201, 'could not create the change');
  if (stage === 'principal') return;
  await approve(ctx, PRINCIPAL);
  if (stage === 'tax') return;
  if (stage === 'effective') await approve(ctx, TAXOPS);
  if (stage === 'refused') await refuse(ctx, TAXOPS, 'Tax documents are missing');
}

async function actAs(ctx, role, url) {
  await ctx.page.goto(url || clientUrl(ctx));
  const picker = ctx.page.getByLabel('Acting as', { exact: true });
  await picker.selectOption({ label: LABEL[role] });
}

const card = (ctx) =>
  ctx.page.getByRole('article', { name: `Address change ${ctx.changeId}`, exact: true });
const historyItems = (ctx) =>
  card(ctx).getByRole('region', { name: 'History', exact: true }).getByRole('listitem');
const effective = (ctx) => ctx.page.getByTestId('effective-address');
const fmt = (a) => `${a.line1}, ${a.city}, ${a.state} ${a.postalCode}`;

async function openClient(ctx, role) {
  await actAs(ctx, role || 'ADVISOR');
  await ctx.page.getByRole('heading', { level: 1, name: CLIENT_NAME, exact: true }).waitFor();
}

async function fillForm(ctx, a) {
  const p = ctx.page;
  await p.getByLabel('Street address', { exact: true }).fill(a.line1);
  await p.getByLabel('City', { exact: true }).fill(a.city);
  await p.getByLabel('State', { exact: true }).selectOption(a.state);
  await p.getByLabel('ZIP code', { exact: true }).fill(a.postalCode);
}

async function readOriginal(ctx) {
  ctx.originalText = (await effective(ctx).innerText()).trim();
}

async function loadList(ctx, role) {
  await actAs(ctx, role || 'ADVISOR', ctx.baseUrl + '/clients');
  await ctx.page.getByRole('heading', { level: 1, name: 'Clients', exact: true }).waitFor();
  await ctx.page.getByRole('row').filter({ hasText: CLIENT_NAME }).first().waitFor();
  ctx.mode = 'list';
}

async function openSearch(ctx) {
  await ctx.page
    .getByRole('button', { name: /Search/ })
    .first()
    .click();
  const box = ctx.page.getByRole('combobox', {
    name: 'Search clients and applications',
    exact: true,
  });
  await box.fill(CLIENT_NAME);
  await ctx.page.getByRole('option').filter({ hasText: CLIENT_NAME }).first().waitFor();
  ctx.mode = 'search';
}

async function closeSearch(ctx) {
  await ctx.page.keyboard.press('Escape');
}

async function listRow(ctx) {
  return ctx.page.getByRole('row').filter({ hasText: CLIENT_NAME });
}

export default [
  // ---- Givens / setup
  {
    patterns: ['a person is using the application'],
    run: async (ctx) => {
      await ctx.page.goto(ctx.baseUrl + '/clients');
      await ctx.page.getByLabel('Acting as', { exact: true }).waitFor();
    },
  },
  {
    patterns: ['a person is acting as Advisor'],
    run: async (ctx) => {
      await actAs(ctx, 'ADVISOR', ctx.baseUrl + '/clients');
    },
  },
  {
    patterns: ['Tax Operations has been chosen as the acting role'],
    run: async (ctx) => {
      await actAs(ctx, 'TAX_OPERATIONS', ctx.baseUrl + '/clients');
    },
  },
  {
    patterns: ['a Tax Operations user is acting'],
    run: async (ctx) => {
      await actAs(ctx, 'TAX_OPERATIONS', ctx.baseUrl + '/clients');
    },
  },

  // ---- T01
  {
    patterns: ['the person opens the Acting as picker in the top bar'],
    run: async (ctx) => {
      await ctx.page.getByLabel('Acting as', { exact: true }).focus();
    },
  },
  {
    patterns: ['Tax Operations is offered alongside Advisor, Supervising Principal and Operations'],
    run: async (ctx) => {
      const opts = (
        await ctx.page.getByLabel('Acting as', { exact: true }).locator('option').allInnerTexts()
      ).map((s) => s.trim());
      for (const name of ['Tax Operations', 'Advisor', 'Supervising Principal', 'Operations']) {
        ctx.assert(opts.includes(name), `Acting as picker does not offer ${name}`);
      }
    },
  },
  {
    patterns: ['Tax Operations has its own demo user name and initials shown in the top bar'],
    run: async (ctx) => {
      await ctx.page
        .getByLabel('Acting as', { exact: true })
        .selectOption({ label: 'Tax Operations' });
      const chip = ctx.page.locator('.topbar .user-chip');
      const name = (await chip.locator('.user-name').innerText()).trim();
      ctx.assert(
        name && !['Alex Morgan', 'Priya Shah', 'Sam Rivera'].includes(name),
        `Tax Operations user name is "${name}"`,
      );
      const initials = (await chip.locator('.avatar').innerText()).trim();
      const expected = name
        .split(/\s+/)
        .map((p) => p[0])
        .join('')
        .toUpperCase();
      ctx.assert(
        initials === expected && !['AM', 'PS', 'SR'].includes(initials),
        `initials "${initials}" do not match "${name}"`,
      );
    },
  },

  // ---- T02
  {
    patterns: ['the person chooses Tax Operations in the Acting as picker'],
    run: async (ctx) => {
      await ctx.page.evaluate(() => {
        window.__noReload = true;
      });
      await ctx.page
        .getByLabel('Acting as', { exact: true })
        .selectOption({ label: 'Tax Operations' });
    },
  },
  {
    patterns: ['Tax Operations is acting straight away without reloading the page'],
    run: async (ctx) => {
      const picked = await ctx.page
        .getByLabel('Acting as', { exact: true })
        .evaluate((el) => el.options[el.selectedIndex].text);
      ctx.assert(picked.trim() === 'Tax Operations', 'picker does not show Tax Operations');
      const marker = await ctx.page.evaluate(() => window.__noReload === true);
      ctx.assert(marker, 'the page was reloaded');
    },
  },
  {
    patterns: ['the top bar shows the Tax Operations demo user'],
    run: async (ctx) => {
      await ctx.page
        .locator('.topbar .user-chip .user-name')
        .filter({ hasText: 'Taylor Brooks' })
        .waitFor();
      const initials = (await ctx.page.locator('.topbar .user-chip .avatar').innerText()).trim();
      ctx.assert(initials === 'TB', `initials are "${initials}"`);
    },
  },

  // ---- T03
  {
    patterns: ['the person visits the application again'],
    run: async (ctx) => {
      await ctx.page.goto(ctx.baseUrl + '/clients');
      await ctx.page.getByLabel('Acting as', { exact: true }).waitFor();
    },
  },
  {
    patterns: ['Tax Operations is still the acting role'],
    run: async (ctx) => {
      const picked = await ctx.page
        .getByLabel('Acting as', { exact: true })
        .evaluate((el) => el.options[el.selectedIndex].text);
      ctx.assert(picked.trim() === 'Tax Operations', 'Tax Operations is not the acting role');
      await ctx.page
        .locator('.topbar .user-chip .user-name')
        .filter({ hasText: 'Taylor Brooks' })
        .waitFor();
    },
  },

  // ---- T04 / T05
  {
    patterns: ['the Tax Operations user opens the client list and a client page'],
    run: async (ctx) => {
      await ctx.page.goto(ctx.baseUrl + '/clients');
      await ctx.page.getByRole('heading', { level: 1, name: 'Clients', exact: true }).waitFor();
      ctx.listShown = true;
      await ctx.page.getByRole('link', { name: CLIENT_NAME, exact: true }).click();
      await ctx.page.getByRole('heading', { level: 1, name: CLIENT_NAME, exact: true }).waitFor();
    },
  },
  {
    patterns: ['the pages open as they do for the other roles'],
    run: async (ctx) => {
      ctx.assert(ctx.listShown, 'client list did not open');
      await ctx.page.getByRole('heading', { level: 1, name: CLIENT_NAME, exact: true }).waitFor();
      await effective(ctx).waitFor();
    },
  },
  {
    patterns: ['the Tax Operations user tries an action that role is not allowed to take'],
    run: async (ctx) => {
      ctx.clientId = CLIENT_ID;
      const r = await post(ctx, `/api/clients/${CLIENT_ID}/address-changes`, {
        actor: TAXOPS,
        proposedAddress: OUT_OF_STATE,
      });
      ctx.status = r.status;
    },
  },
  {
    patterns: ['the action is refused'],
    run: async (ctx) => {
      ctx.assert(ctx.status === 403, `expected 403 but got ${ctx.status}`);
    },
  },

  // ---- T06
  {
    patterns: ['an Advisor is proposing an address in another state for a client'],
    run: async (ctx) => {
      ctx.clientId = CLIENT_ID;
      await openClient(ctx, 'ADVISOR');
      await fillForm(ctx, OUT_OF_STATE);
    },
  },
  {
    patterns: ['the Advisor looks at the change form before submitting'],
    run: async (ctx) => {
      await ctx.page.getByRole('region', { name: 'Change mailing address', exact: true }).waitFor();
    },
  },
  {
    patterns: [
      'the Advisor is told two approvals are needed, first the Supervising Principal and then Tax Operations',
    ],
    run: async (ctx) => {
      const hint = (await ctx.page.locator('.route-hint').innerText()).toLowerCase();
      ctx.assert(/two approvals/.test(hint), 'hint does not mention two approvals');
      const p = hint.indexOf('supervising principal');
      const t = hint.indexOf('tax operations');
      ctx.assert(p >= 0 && t > p, 'hint does not name Supervising Principal then Tax Operations');
    },
  },

  // ---- T07
  {
    patterns: ['an Advisor proposes an address in another state for a client'],
    run: async (ctx) => {
      ctx.clientId = CLIENT_ID;
      await openClient(ctx, 'ADVISOR');
      await readOriginal(ctx);
      await fillForm(ctx, OUT_OF_STATE);
    },
  },
  {
    patterns: ['the Advisor submits the change'],
    run: async (ctx) => {
      await ctx.page.getByRole('button', { name: 'Submit address change', exact: true }).click();
      await ctx.page.getByRole('article').first().waitFor();
      ctx.changeId = (
        await ctx.page.getByRole('article').first().getAttribute('aria-label')
      ).replace('Address change ', '');
    },
  },
  {
    patterns: ['the current address stays in effect and the proposed address does not take effect'],
    run: async (ctx) => {
      const text = (await effective(ctx).innerText()).trim();
      ctx.assert(text === ctx.originalText, `address changed to "${text}"`);
      ctx.assert(!text.includes(OUT_OF_STATE.line1), 'proposed address took effect');
    },
  },
  {
    patterns: ['the two tax documents are flagged for review'],
    run: async (ctx) => {
      const items = card(ctx).locator('.doc-list li');
      ctx.assert((await items.count()) === 2, 'expected two flagged tax documents');
    },
  },

  // ---- T08
  {
    patterns: ['an Advisor has submitted an out-of-state address change for a client'],
    run: async (ctx) => {
      ctx.clientId = CLIENT_ID;
      await openClient(ctx, 'ADVISOR');
      await readOriginal(ctx);
      await fillForm(ctx, OUT_OF_STATE);
      await ctx.page.getByRole('button', { name: 'Submit address change', exact: true }).click();
      await ctx.page.getByRole('article').first().waitFor();
      ctx.changeId = (
        await ctx.page.getByRole('article').first().getAttribute('aria-label')
      ).replace('Address change ', '');
    },
  },
  {
    patterns: ['the client page updates'],
    run: async (ctx) => {
      await ctx.page
        .getByRole('status')
        .filter({ hasText: /approval/i })
        .first()
        .waitFor();
    },
  },
  {
    patterns: [
      'the Advisor is told two approvals are needed and the current address stays in effect until then',
    ],
    run: async (ctx) => {
      const notice = (
        await ctx.page
          .getByRole('status')
          .filter({ hasText: /approval/i })
          .first()
          .innerText()
      ).toLowerCase();
      ctx.assert(/two approvals/.test(notice), 'notice does not mention two approvals');
      ctx.assert(
        notice.includes('supervising principal') && notice.includes('tax operations'),
        'notice does not name both approvers',
      );
      ctx.assert(
        /current address/.test(notice),
        'notice does not say the current address stays in effect',
      );
      const text = (await effective(ctx).innerText()).trim();
      ctx.assert(text === ctx.originalText, 'current address did not stay in effect');
    },
  },

  // ---- Waiting-state givens
  {
    patterns: ['a client has an out-of-state address change waiting for the Supervising Principal'],
    run: async (ctx) => {
      await setup(ctx, 'principal');
    },
  },
  {
    patterns: ['a client has an out-of-state address change waiting for Tax Operations'],
    run: async (ctx) => {
      await setup(ctx, 'tax');
    },
  },
  {
    patterns: ['a client has an out-of-state address change'],
    run: async (ctx) => {
      await setup(ctx, 'principal');
    },
  },
  {
    patterns: [
      'an out-of-state address change is no longer waiting for approval',
      'a Tax Operations user has approved an out-of-state address change',
    ],
    run: async (ctx) => {
      await setup(ctx, 'effective');
    },
  },
  {
    patterns: ['an out-of-state address change has been refused by Tax Operations with a reason'],
    run: async (ctx) => {
      await setup(ctx, 'refused');
    },
  },
  {
    patterns: ['an out-of-state address change for a client has been refused'],
    run: async (ctx) => {
      await setup(ctx, 'refused');
    },
  },

  // ---- Page shown
  {
    patterns: ['the client page is shown'],
    run: async (ctx) => {
      await openClient(ctx, 'ADVISOR');
      await readOriginal(ctx);
    },
  },
  {
    patterns: [
      'the change progresses through Principal approval, then Tax Operations approval, then In effect',
    ],
    run: async (ctx) => {
      const labels = (await card(ctx).locator('.step-label').allInnerTexts()).map((s) => s.trim());
      const i = labels.indexOf('Principal approval');
      const j = labels.indexOf('Tax Operations approval');
      const k = labels.indexOf('In effect');
      ctx.assert(i >= 0 && j > i && k > j, `steps are: ${labels.join(', ')}`);
    },
  },
  {
    patterns: ['Tax Operations approval is the next step after Principal approval'],
    run: async (ctx) => {
      const steps = card(ctx).locator('.step');
      const labels = (await card(ctx).locator('.step-label').allInnerTexts()).map((s) => s.trim());
      const i = labels.indexOf('Principal approval');
      ctx.assert(
        i >= 0 && labels[i + 1] === 'Tax Operations approval',
        `steps are: ${labels.join(', ')}`,
      );
      const principalClass = await steps.nth(i).getAttribute('class');
      ctx.assert(/is-done/.test(principalClass), 'Principal approval is not done');
      const current = card(ctx).locator('.step[aria-current="step"]');
      await current.filter({ hasText: 'Tax Operations approval' }).waitFor();
    },
  },
  {
    patterns: [
      'the change history keeps the old address, the new address, who requested the change and when',
    ],
    run: async (ctx) => {
      const c = card(ctx);
      const was = (await c.locator('.diff-was dd').innerText()).trim();
      const next = (await c.locator('.diff-new dd').innerText()).trim();
      ctx.assert(was === fmt(ctx.originalAddress), `old address is "${was}"`);
      ctx.assert(next === fmt(OUT_OF_STATE), `new address is "${next}"`);
      const first = historyItems(ctx).first();
      const text = await first.innerText();
      ctx.assert(
        text.includes(fmt(ctx.originalAddress)) && text.includes(fmt(OUT_OF_STATE)),
        'history lacks old and new address',
      );
      ctx.assert(text.includes('Alex Morgan'), 'history lacks who requested');
      ctx.assert(await first.locator('time').getAttribute('datetime'), 'history lacks the time');
    },
  },

  // ---- T12
  {
    patterns: ['an Advisor proposes an address in the same state for a client'],
    run: async (ctx) => {
      ctx.clientId = CLIENT_ID;
      await openClient(ctx, 'ADVISOR');
      await fillForm(ctx, SAME_STATE);
    },
  },
  {
    patterns: ['the Advisor submits the change and the client page is shown'],
    run: async (ctx) => {
      await ctx.page.getByRole('button', { name: 'Submit address change', exact: true }).click();
      await ctx.page.getByRole('article').first().waitFor();
      ctx.changeId = (
        await ctx.page.getByRole('article').first().getAttribute('aria-label')
      ).replace('Address change ', '');
    },
  },
  {
    patterns: ['the new address is effective at once and no approval steps are shown'],
    run: async (ctx) => {
      const text = (await effective(ctx).innerText()).trim();
      ctx.assert(text === fmt(SAME_STATE), `address is "${text}"`);
      const labels = (await card(ctx).locator('.step-label').allInnerTexts()).map((s) => s.trim());
      ctx.assert(
        !labels.some((l) => /approval/i.test(l)),
        `approval steps shown: ${labels.join(', ')}`,
      );
      ctx.assert(
        (await card(ctx)
          .getByRole('button', { name: /Approve/ })
          .count()) === 0,
        'approve button shown',
      );
    },
  },

  // ---- T13 / T14: principal approves
  {
    patterns: ['a Supervising Principal approves the change'],
    run: async (ctx) => {
      await openClient(ctx, 'SUPERVISING_PRINCIPAL');
      await readOriginal(ctx);
      ctx.historyBefore = await historyItems(ctx).count();
      await card(ctx).getByRole('button', { name: 'Approve address change', exact: true }).click();
      await ctx.page
        .getByRole('status')
        .filter({ hasText: /Approved/ })
        .first()
        .waitFor();
    },
  },
  {
    patterns: ['the new address does not become effective'],
    run: async (ctx) => {
      const text = (await effective(ctx).innerText()).trim();
      ctx.assert(text === ctx.originalText, `address is now "${text}"`);
    },
  },
  {
    patterns: ['the change then waits for Tax Operations and the current address stays in effect'],
    run: async (ctx) => {
      const badge = (await card(ctx).locator('.badge').innerText()).toLowerCase();
      ctx.assert(badge.includes('tax operations'), `status is "${badge}"`);
      const text = (await effective(ctx).innerText()).trim();
      ctx.assert(text === ctx.originalText, 'current address did not stay in effect');
    },
  },
  {
    patterns: [
      "the history gains the principal's approval with the principal's name, the Supervising Principal role and the time, after the entries already there",
    ],
    run: async (ctx) => {
      const items = historyItems(ctx);
      ctx.assert(
        (await items.count()) === ctx.historyBefore + 1,
        'history did not gain exactly one entry',
      );
      const last = items.last();
      const text = await last.innerText();
      ctx.assert(/approved/i.test(text), 'last entry is not an approval');
      ctx.assert(text.includes('Priya Shah'), "last entry lacks the principal's name");
      ctx.assert(text.includes('Supervising Principal'), 'last entry lacks the role');
      ctx.assert(await last.locator('time').getAttribute('datetime'), 'last entry lacks the time');
    },
  },

  // ---- Lists
  {
    patterns: ['the client list is shown'],
    run: async (ctx) => {
      await loadList(ctx, 'ADVISOR');
    },
  },
  {
    patterns: ['search results are shown'],
    run: async (ctx) => {
      await actAs(ctx, 'ADVISOR', ctx.baseUrl + '/clients');
      await openSearch(ctx);
    },
  },
  {
    patterns: ['the client is shown as waiting for Tax Operations'],
    run: async (ctx) => {
      if (ctx.mode === 'search') {
        const opt = ctx.page.getByRole('option').filter({ hasText: CLIENT_NAME }).first();
        const text = (await opt.innerText()).toLowerCase();
        ctx.assert(
          text.includes('tax operations'),
          `search result does not say it waits for Tax Operations: "${text}"`,
        );
      } else {
        const badge = (await (await listRow(ctx)).locator('.badge').innerText()).toLowerCase();
        ctx.assert(badge.includes('tax operations'), `list status is "${badge}"`);
      }
    },
  },
  {
    patterns: ['the change card shows Tax Operations approval as the next step'],
    run: async (ctx) => {
      await ctx.page.goto(clientUrl(ctx));
      await card(ctx)
        .locator('.step[aria-current="step"]')
        .filter({ hasText: 'Tax Operations approval' })
        .waitFor();
    },
  },
  {
    patterns: [
      'the summary counts show the change as waiting for Tax Operations and the waiting filter includes the client',
    ],
    run: async (ctx) => {
      const stat = ctx.page
        .locator('.summary .stat')
        .filter({ hasText: 'Address changes to approve' });
      const figure = (await stat.locator('.figure').innerText()).trim();
      ctx.assert(figure === '1', `waiting count is ${figure}`);
      const note = (await ctx.page.locator('.subtitle').innerText()).toLowerCase();
      ctx.assert(
        /need approval|needs approval/.test(note),
        'list does not say a change needs approval',
      );
      await ctx.page.getByRole('button', { name: /^To approve/ }).click();
      await ctx.page.getByRole('row').filter({ hasText: CLIENT_NAME }).first().waitFor();
    },
  },

  // ---- T18
  {
    patterns: ['the change card is shown to an Advisor or a Supervising Principal'],
    run: async (ctx) => {
      ctx.views = [];
      for (const role of ['ADVISOR', 'SUPERVISING_PRINCIPAL']) {
        await openClient(ctx, role);
        const c = card(ctx);
        await c.waitFor();
        ctx.views.push({
          role,
          buttons: await c.getByRole('button', { name: /approve|refuse/i }).count(),
          locked: (await c.locator('.locked').allInnerTexts()).join(' '),
        });
      }
    },
  },
  {
    patterns: [
      'no approve or refuse button is shown and a locked note says the change waits for Tax Operations',
    ],
    run: async (ctx) => {
      for (const v of ctx.views) {
        ctx.assert(v.buttons === 0, `${v.role} sees an approve or refuse button`);
        ctx.assert(
          /tax operations/i.test(v.locked),
          `${v.role} sees no locked note about Tax Operations`,
        );
      }
    },
  },

  // ---- T19 / T20
  {
    patterns: ['an Advisor tries to submit another address change for that client'],
    run: async (ctx) => {
      const r = await post(ctx, `/api/clients/${ctx.clientId}/address-changes`, {
        actor: ADVISOR,
        proposedAddress: {
          line1: '1 Main Street',
          city: 'Austin',
          state: 'TX',
          postalCode: '73301',
        },
      });
      ctx.status = r.status;
      await openClient(ctx, 'ADVISOR');
    },
  },
  {
    patterns: ['the second change is prevented'],
    run: async (ctx) => {
      ctx.assert(ctx.status === 409, `expected 409 but got ${ctx.status}`);
      const form = ctx.page.getByRole('region', { name: 'Change mailing address', exact: true });
      ctx.assert(
        (await form.getByRole('button', { name: 'Submit address change', exact: true }).count()) ===
          0,
        'submit button is still offered',
      );
      const count = await ctx.page.getByRole('article').count();
      ctx.assert(count === 1, `expected one change but there are ${count}`);
    },
  },

  // ---- T21, T26, T27: approvals attempted
  {
    patterns: ['an approval is attempted for that change'],
    run: async (ctx) => {
      ctx.statuses = [(await approve(ctx, PRINCIPAL)).status, (await approve(ctx, TAXOPS)).status];
    },
  },
  {
    patterns: ['an Advisor or a Supervising Principal tries to approve the change'],
    run: async (ctx) => {
      ctx.statuses = [(await approve(ctx, ADVISOR)).status, (await approve(ctx, PRINCIPAL)).status];
    },
  },
  {
    patterns: ['a Tax Operations user tries to approve the change'],
    run: async (ctx) => {
      ctx.statuses = [(await approve(ctx, TAXOPS)).status];
    },
  },
  {
    patterns: ['the approval is refused'],
    run: async (ctx) => {
      ctx.assert(
        ctx.statuses.length > 0 && ctx.statuses.every((s) => s === 403 || s === 409),
        `statuses were ${ctx.statuses}`,
      );
    },
  },

  // ---- T22-24: tax ops approves
  {
    patterns: ['a Tax Operations user approves the change'],
    run: async (ctx) => {
      await openClient(ctx, 'TAX_OPERATIONS');
      ctx.historyBefore = await historyItems(ctx).count();
      await card(ctx).getByRole('button', { name: 'Approve address change', exact: true }).click();
      await ctx.page
        .getByRole('status')
        .filter({ hasText: /Approved/ })
        .first()
        .waitFor();
    },
  },
  {
    patterns: [
      "the new address becomes the client's mailing address and the change is shown as in effect",
    ],
    run: async (ctx) => {
      const text = (await effective(ctx).innerText()).trim();
      ctx.assert(text === fmt(OUT_OF_STATE), `address is "${text}"`);
      const badge = (await card(ctx).locator('.badge').innerText()).toLowerCase();
      ctx.assert(badge.includes('effective'), `status is "${badge}"`);
    },
  },
  {
    patterns: [
      "the history gains Tax Operations' approval with their name, the Tax Operations role and the time, after the principal's approval, keeping earlier entries",
    ],
    run: async (ctx) => {
      const items = historyItems(ctx);
      const n = await items.count();
      ctx.assert(n > ctx.historyBefore, 'history did not gain entries');
      const texts = await items.allInnerTexts();
      const idx = texts.findIndex(
        (t) => /approved/i.test(t) && t.includes('Taylor Brooks') && t.includes('Tax Operations'),
      );
      ctx.assert(idx >= 0, 'no Tax Operations approval entry with name and role');
      const principalIdx = texts.findIndex((t) => /approved/i.test(t) && t.includes('Priya Shah'));
      ctx.assert(
        principalIdx >= 0 && principalIdx < idx,
        "principal's approval is not before Tax Operations'",
      );
      ctx.assert(
        await items.nth(idx).locator('time').getAttribute('datetime'),
        'entry lacks the time',
      );
      ctx.assert(texts[0].includes('Address change requested'), 'earlier entries were not kept');
    },
  },
  {
    patterns: ['the client page confirms the approval and shows the new mailing address'],
    run: async (ctx) => {
      const notice = await ctx.page
        .getByRole('status')
        .filter({ hasText: /Approved/ })
        .first()
        .innerText();
      ctx.assert(/approved/i.test(notice), 'no approval confirmation');
      const text = (await effective(ctx).innerText()).trim();
      ctx.assert(text === fmt(OUT_OF_STATE), `address is "${text}"`);
    },
  },

  // ---- T25 / T34
  {
    patterns: ['the client list and search results are shown'],
    run: async (ctx) => {
      await loadList(ctx, 'ADVISOR');
      ctx.listChecks = {
        figure: (
          await ctx.page
            .locator('.summary .stat')
            .filter({ hasText: 'Address changes to approve' })
            .locator('.figure')
            .innerText()
        ).trim(),
        badge: await (await listRow(ctx)).locator('.badge').count(),
        filterCount: await ctx.page
          .getByRole('button', { name: /^To approve/ })
          .locator('.segment-count')
          .count(),
      };
      await ctx.page.getByRole('button', { name: /^To approve/ }).click();
      ctx.listChecks.filteredRows = await ctx.page
        .getByRole('row')
        .filter({ hasText: CLIENT_NAME })
        .filter({ visible: true })
        .count();
      await openSearch(ctx);
      ctx.listChecks.dot = await ctx.page
        .getByRole('option')
        .filter({ hasText: CLIENT_NAME })
        .first()
        .locator('.dot')
        .count();
      await closeSearch(ctx);
    },
  },
  {
    patterns: [
      'the change is no longer shown as pending in the list, its summary counts, its waiting filter or search results',
      'the refused change is not shown as waiting in the list, its summary counts, its waiting filter or search results',
    ],
    run: async (ctx) => {
      const l = ctx.listChecks;
      ctx.assert(l.badge === 0, 'client still has a status badge in the list');
      ctx.assert(l.figure === '0', `summary count is ${l.figure}`);
      ctx.assert(l.filterCount === 0, 'waiting filter still counts the client');
      ctx.assert(l.filteredRows === 0, 'waiting filter still includes the client');
      ctx.assert(l.dot === 0, 'search result still marks the client as waiting');
    },
  },

  // ---- T28-T31
  {
    patterns: ['a Tax Operations user tries to refuse the change without a reason'],
    run: async (ctx) => {
      await openClient(ctx, 'TAX_OPERATIONS');
      await card(ctx).getByRole('button', { name: 'Refuse address change', exact: true }).click();
    },
  },
  {
    patterns: [
      'a Tax Operations user tries to refuse the change with a reason longer than 200 characters',
    ],
    run: async (ctx) => {
      await openClient(ctx, 'TAX_OPERATIONS');
      await card(ctx).getByLabel('Refusal reason', { exact: true }).fill('x'.repeat(201));
      await card(ctx).getByRole('button', { name: 'Refuse address change', exact: true }).click();
    },
  },
  {
    patterns: ['the refusal does not go ahead'],
    run: async (ctx) => {
      await ctx.page.waitForTimeout(500);
      const badge = (await card(ctx).locator('.badge').innerText()).toLowerCase();
      ctx.assert(!badge.includes('refused'), `status is "${badge}"`);
      ctx.assert(badge.includes('tax operations'), `status is "${badge}"`);
    },
  },
  {
    patterns: ['a Tax Operations user refuses the change with a reason'],
    run: async (ctx) => {
      await openClient(ctx, 'TAX_OPERATIONS');
      await readOriginal(ctx);
      ctx.historyBefore = await historyItems(ctx).count();
      ctx.reason = 'Tax documents are missing';
      await card(ctx).getByLabel('Refusal reason', { exact: true }).fill(ctx.reason);
      await card(ctx).getByRole('button', { name: 'Refuse address change', exact: true }).click();
      await ctx.page
        .getByRole('status')
        .filter({ hasText: /Refused/ })
        .first()
        .waitFor();
    },
  },
  {
    patterns: ["the new address never takes effect and the client's address stays as it was"],
    run: async (ctx) => {
      const text = (await effective(ctx).innerText()).trim();
      ctx.assert(text === ctx.originalText, `address is now "${text}"`);
    },
  },
  {
    patterns: ['the change is shown as refused rather than waiting or in effect'],
    run: async (ctx) => {
      const badge = (await card(ctx).locator('.badge').innerText()).toLowerCase();
      ctx.assert(badge.includes('refused'), `status is "${badge}"`);
    },
  },
  {
    patterns: [
      'the history keeps the refused change with the reason, the name of the person who refused, the Tax Operations role and the time, keeping earlier entries',
    ],
    run: async (ctx) => {
      const items = historyItems(ctx);
      ctx.assert(
        (await items.count()) === ctx.historyBefore + 1,
        'history did not gain exactly one entry',
      );
      const last = items.last();
      const text = await last.innerText();
      ctx.assert(/refused/i.test(text), 'last entry is not a refusal');
      ctx.assert(text.includes(ctx.reason), 'last entry lacks the reason');
      ctx.assert(text.includes('Taylor Brooks'), 'last entry lacks the name');
      ctx.assert(text.includes('Tax Operations'), 'last entry lacks the role');
      ctx.assert(await last.locator('time').getAttribute('datetime'), 'last entry lacks the time');
      ctx.assert(
        (await items.first().innerText()).includes('Address change requested'),
        'earlier entries were not kept',
      );
    },
  },

  // ---- T32
  {
    patterns: ['an Advisor views the client page'],
    run: async (ctx) => {
      await openClient(ctx, 'ADVISOR');
    },
  },
  {
    patterns: ['the Advisor sees the refusal reason on the change card and in the history'],
    run: async (ctx) => {
      const reason = 'Tax documents are missing';
      const c = card(ctx);
      const notice = c.getByRole('alert').filter({ hasText: reason });
      ctx.assert((await notice.count()) > 0, 'refusal reason is not on the change card');
      const hist = c.getByRole('region', { name: 'History', exact: true });
      ctx.assert((await hist.innerText()).includes(reason), 'refusal reason is not in the history');
    },
  },

  // ---- T33
  {
    patterns: ['an Advisor submits a fresh address change for that client'],
    run: async (ctx) => {
      ctx.refusedId = ctx.changeId;
      await openClient(ctx, 'ADVISOR');
      await fillForm(ctx, {
        line1: '1 Main Street',
        city: 'Austin',
        state: 'TX',
        postalCode: '73301',
      });
      await ctx.page.getByRole('button', { name: 'Submit address change', exact: true }).click();
      await ctx.page
        .getByRole('status')
        .filter({ hasText: /approval/i })
        .first()
        .waitFor();
    },
  },
  {
    patterns: ['the fresh change is accepted and the refused change stays in the history'],
    run: async (ctx) => {
      ctx.assert(
        (await ctx.page.getByRole('article').count()) === 2,
        'expected two changes on the page',
      );
      const old = ctx.page.getByRole('article', {
        name: `Address change ${ctx.refusedId}`,
        exact: true,
      });
      await old.waitFor();
      ctx.assert(
        /refused/i.test(await old.locator('.badge').innerText()),
        'earlier change is no longer shown as refused',
      );
    },
  },

  // ---- T35 / T36
  {
    patterns: ['an Advisor or a Supervising Principal tries to refuse the change'],
    run: async (ctx) => {
      ctx.statuses = [
        (await refuse(ctx, ADVISOR, 'No')).status,
        (await refuse(ctx, PRINCIPAL, 'No')).status,
      ];
    },
  },
  {
    patterns: ['a Tax Operations user tries to refuse the change'],
    run: async (ctx) => {
      ctx.statuses = [(await refuse(ctx, TAXOPS, 'Not now')).status];
    },
  },
  {
    patterns: ['the refusal is refused'],
    run: async (ctx) => {
      ctx.assert(
        ctx.statuses.length > 0 && ctx.statuses.every((s) => s === 403 || s === 409),
        `statuses were ${ctx.statuses}`,
      );
    },
  },
];
