import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defineLab } from '@santistebanc/app-lab';

const populated = { id: 'member-list', title: 'Member list', component: 'MemberList', state: 'ready', fixture: 'members' };
const empty = { id: 'empty-member-list', title: 'Empty member list', component: 'MemberList', state: 'empty', fixture: 'empty' };

test('task 372: the lab, a flow and a test can load the same case without sharing changes', () => {
  const fixtures = { members: [{ name: 'Sample Member' }], empty: [] };
  const lab = defineLab({ fixtures, cases: [populated, empty] });
  const flow = lab.load(populated.id);
  flow.data[0].name = 'Changed during a flow';
  fixtures.members.push({ name: 'Changed after setup' });

  assert.deepEqual(lab.load(populated.id).data, [{ name: 'Sample Member' }]);
  assert.deepEqual(lab.load(empty.id).data, []);
  assert.deepEqual(lab.cases.map(({ state }) => state), ['ready', 'empty']);
});

test('task 372: invalid setup reports the case with the duplicate name or unknown fixture', () => {
  assert.throws(() => defineLab({ fixtures: { members: [] }, cases: [populated, populated] }), /duplicate lab case: member-list/);
  assert.throws(() => defineLab({ fixtures: {}, cases: [empty] }), /Unknown fixture for empty-member-list: empty/);
});