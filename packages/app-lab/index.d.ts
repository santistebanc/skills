type Json = null | string | number | boolean | readonly Json[] | { readonly [key: string]: Json };

export interface LabCase<Name extends string> {
  readonly id: string;
  readonly title: string;
  readonly component: string;
  readonly state: string;
  readonly fixture: Name;
}

export function defineLab<Fixtures extends Record<string, Json>>(input: {
  fixtures: Fixtures;
  cases: readonly LabCase<Extract<keyof Fixtures, string>>[];
}): {
  cases: readonly LabCase<Extract<keyof Fixtures, string>>[];
  load(id: string): {
    entry: LabCase<Extract<keyof Fixtures, string>>;
    data: Fixtures[keyof Fixtures];
  };
};