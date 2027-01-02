// lib/xp-engine.ts — Safe recursive-descent math parser (NO eval / NO new Function) & XP/Level Engine

type Token =
  | { type: 'num'; value: number }
  | { type: 'id'; value: string }
  | { type: 'op'; value: string }
  | { type: 'lparen' }
  | { type: 'rparen' };

function tokenize(expr: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < expr.length) {
    const ch = expr[i];
    if (/\s/.test(ch)) { i++; continue; }
    if (/[0-9.]/.test(ch)) {
      let s = '';
      while (i < expr.length && /[0-9.]/.test(expr[i])) s += expr[i++];
      const n = Number(s);
      if (!Number.isFinite(n)) throw new Error(`Invalid number: ${s}`);
      tokens.push({ type: 'num', value: n });
      continue;
    }
    if (/[a-zA-Z_]/.test(ch)) {
      let s = '';
      while (i < expr.length && /[a-zA-Z0-9_]/.test(expr[i])) s += expr[i++];
      tokens.push({ type: 'id', value: s });
      continue;
    }
    if (ch === '(') { tokens.push({ type: 'lparen' }); i++; continue; }
    if (ch === ')') { tokens.push({ type: 'rparen' }); i++; continue; }
    if ('+-*/^'.includes(ch)) { tokens.push({ type: 'op', value: ch }); i++; continue; }
    throw new Error(`Unexpected character in formula: ${ch}`);
  }
  return tokens;
}

export function evalSafeFormula(expr: string, vars: Record<string, number>): number {
  const tokens = tokenize(expr);
  let pos = 0;

  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  function parseExpr(): number {
    let left = parseTerm();
    while (peek()?.type === 'op' && (peek() as any).value.match(/^[+-]$/)) {
      const op = (consume() as any).value;
      const right = parseTerm();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }

  function parseTerm(): number {
    let left = parsePower();
    while (peek()?.type === 'op' && (peek() as any).value.match(/^[*/]$/)) {
      const op = (consume() as any).value;
      const right = parsePower();
      left = op === '*' ? left * right : right === 0 ? 0 : left / right;
    }
    return left;
  }

  function parsePower(): number {
    const base = parseUnary();
    if (peek()?.type === 'op' && (peek() as any).value === '^') {
      consume();
      const exp = parsePower();
      return Math.pow(base, exp);
    }
    return base;
  }

  function parseUnary(): number {
    if (peek()?.type === 'op' && ((peek() as any).value === '+' || (peek() as any).value === '-')) {
      const op = (consume() as any).value;
      const val = parseUnary();
      return op === '-' ? -val : val;
    }
    return parsePrimary();
  }

  function parsePrimary(): number {
    const t = peek();
    if (!t) throw new Error('Unexpected end of formula');
    if (t.type === 'num') { consume(); return t.value; }
    if (t.type === 'lparen') {
      consume();
      const val = parseExpr();
      if (peek()?.type !== 'rparen') throw new Error('Missing closing parenthesis');
      consume();
      return val;
    }
    if (t.type === 'id') {
      consume();
      if (peek()?.type === 'lparen') {
        consume();
        const arg = parseExpr();
        if (peek()?.type !== 'rparen') throw new Error('Missing closing parenthesis in function call');
        consume();
        if (t.value === 'floor') return Math.floor(arg);
        if (t.value === 'round') return Math.round(arg);
        if (t.value === 'ceil') return Math.ceil(arg);
        if (t.value === 'abs') return Math.abs(arg);
        if (t.value === 'sqrt') return Math.sqrt(Math.max(0, arg));
        throw new Error(`Unsupported function: ${t.value}`);
      }
      if (!(t.value in vars)) throw new Error(`Unknown variable: ${t.value}`);
      return vars[t.value];
    }
    throw new Error('Unexpected token in formula');
  }

  const result = parseExpr();
  if (pos !== tokens.length) throw new Error('Trailing tokens in formula');
  return Number.isFinite(result) ? result : 0;
}

export function xpRequiredForNext(L: number, levelFormula = '500 + 12 * L^2'): number {
  return Math.max(1, Math.round(evalSafeFormula(levelFormula, { L })));
}

export function totalXpForLevel(N: number, levelFormula = '500 + 12 * L^2'): number {
  if (N <= 1) return 0;
  let sum = 0;
  for (let l = 1; l < N; l++) sum += xpRequiredForNext(l, levelFormula);
  return sum;
}

export function levelFromXp(xp: number, maxLevel = 100, levelFormula = '500 + 12 * L^2'): number {
  let lvl = 1;
  let acc = 0;
  while (lvl < maxLevel) {
    const req = xpRequiredForNext(lvl, levelFormula);
    if (acc + req > xp) break;
    acc += req;
    lvl++;
  }
  return lvl;
}

export function previewLevelTable(maxLevel = 100, levelFormula = '500 + 12 * L^2') {
  return [10, 25, 50, maxLevel].map(n => ({
    level: n,
    totalXp: totalXpForLevel(n, levelFormula),
    kmNoBonus: Math.round(totalXpForLevel(n, levelFormula) / 100),
  }));
}

export function computeRunXp(params: {
  distanceKm: number;
  crashed: boolean;
  coop: boolean;
  challengeBonus: number;
  dailyKmSoFar: number;
  settings: Record<string, unknown>;
}) {
  const formula = String(params.settings['xp.formula'] || 'floor(100 * d * (1 + c + f)) + B');
  const cleanBonus = Number(params.settings['xp.cleanBonus'] ?? 0.2);
  const coopBonus = Number(params.settings['xp.coopBonus'] ?? 0.15);
  const dailyFullKm = Number(params.settings['xp.dailyFullKm'] ?? 200);
  const dailyReducedKm = Number(params.settings['xp.dailyReducedKm'] ?? 400);

  const startKm = Math.max(0, params.dailyKmSoFar);
  const endKm = startKm + Math.max(0, params.distanceKm);

  const fullPortion = Math.max(0, Math.min(endKm, dailyFullKm) - startKm);
  const reducedPortion = Math.max(0, Math.min(endKm, dailyReducedKm) - Math.max(startKm, dailyFullKm));
  const effectiveKm = fullPortion + reducedPortion * 0.25;

  const c = params.crashed ? 0 : cleanBonus;
  const f = params.coop ? coopBonus : 0;
  const B = Math.max(0, params.challengeBonus || 0);

  const xp = Math.max(0, Math.floor(evalSafeFormula(formula, { d: effectiveKm, c, f, B })));
  return { xp, effectiveKm, fullPortion, reducedPortion };
}
