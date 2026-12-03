# Shared component lab cases

Use `@santistebanc/app-lab` to share one case list between an app's component lab, its flow runner, and its tests. The package works with data only. The app owns the components and chooses how to render them on the web or in Expo.

```js
import { defineLab } from '@santistebanc/app-lab';

export const lab = defineLab({
  fixtures: { empty: [], members: [{ name: 'Sample Member' }] },
  cases: [
    { id: 'members', title: 'Members', component: 'MemberList', state: 'ready', fixture: 'members' },
    { id: 'no-members', title: 'No members', component: 'MemberList', state: 'empty', fixture: 'empty' },
  ],
});
```

Use `lab.cases` for the lab index. Use `lab.load(id)` in the screen, flow or test. It returns the case and a new copy of its sample data. Cases have unique IDs. Fixtures contain plain JSON values and use made-up data.

Run `node --test packages/app-lab/lab.test.mjs` from the repository root. Run `npm pack --dry-run ./packages/app-lab` to inspect the package contents.