import model from "./tokenizer-model.json";
export type Token = { text: string; id: string };
export type TokenStep = {
  tokens: Token[];
  pair: string[] | null;
  matching: number[];
};
export function tokenSteps(word: string): TokenStep[] {
  if (!/^[a-z]{1,24}$/.test(word)) return [];
  let tokens = [...word.split(""), "</w>"].map((text, index) => ({
    text,
    id: String(index),
  }));
  const states: TokenStep[] = [{ tokens, pair: null, matching: [] }];
  for (const [a, b] of model.merge_rules) {
    const matching: number[] = [];
    const next: Token[] = [];
    for (let i = 0; i < tokens.length; i++) {
      if (tokens[i].text === a && tokens[i + 1]?.text === b) {
        matching.push(i, i + 1);
        next.push({ text: a + b, id: tokens[i].id });
        i++;
      } else next.push(tokens[i]);
    }
    if (matching.length) {
      states[states.length - 1].pair = [a, b];
      states[states.length - 1].matching = matching;
      tokens = next;
      states.push({ tokens, pair: null, matching: [] });
    }
  }
  return states;
}
export function decodeTokens(tokens: Token[]) {
  return tokens
    .map((t) => t.text)
    .join("")
    .replace(/<\/w>/g, "");
}
