const rules = new Intl.PluralRules("en");

/** "1 card", "2 cards"; pass the plural explicitly when it isn't word + "s". */
export function plural(n: number, one: string, other = `${one}s`): string {
  return `${n} ${rules.select(n) === "one" ? one : other}`;
}
