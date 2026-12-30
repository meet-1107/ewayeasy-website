// Finds the text a visitor reads in the site's source (.ts / .tsx) and can put its Hindi in the same place.
// One segment is one whole sentence as the reader sees it: a sentence with a link or bold words inside is a single
// key, "Read the <1>rules</1> first", so the Hindi can use its own word order. A value from code is {1}, {2}…
import ts from 'typescript';

/** Attributes and object properties that are never read by a visitor. */
const NOT_TEXT = new Set(
  ('className class id key href src srcSet sizes style d viewBox fill stroke transform points rel type name event placement ' +
    'slug path image icon variant tone size kind mode role target htmlFor autoComplete inputMode lang hrefLang width height ' +
    'where shot category tag2 color bg cls to from as method action accept pattern dateTime datePublished updatedAt publishedAt ' +
    'fontFamily font weight subsets variable display template gsc videoId file route param storageKey unit2 enterKeyHint ' +
    'strokeLinecap strokeLinejoin aria-hidden aria-current aria-live aria-haspopup aria-controls aria-labelledby aria-describedby data-clarity-mask ' +
    'xmlns preserveAspectRatio gradientUnits loading decoding fetchPriority crossOrigin referrerPolicy allow align position ' +
    '@type @id @context inLanguage priceCurrency contentUrl embedUrl url sameAs operatingSystem applicationCategory locale changeFrequency').split(' '),
);
/** Properties of our own objects that share a name with an attribute above, but hold text: { d: 'Within 24 hours.' }. */
const OWN_TEXT = new Set('name d points action category role'.split(' '));
/** Files where those properties are data: state names, sample parties, column names of uploaded files. */
const OWN_DATA = /tools\/invoice\/states|\/model\.ts$|lib\/(returns|ewbBulk)\.ts$/;
/** Attributes and properties that always are, even when one lower-case word. */
const TEXT = new Set('title alt placeholder aria-label label text q a caption heading eyebrow cta description desc subtitle note hint error message help example answer question summary intro lead body name2 excerpt'.split(' '));
/** Calls whose arguments are names for code, not text. */
const CODE_CALLS = /^(trackEvent|normalize|trackSignInCta|trackTool\w*|require|fetch|getElementById|querySelector\w*|getItem|setItem|removeItem|addEventListener|removeEventListener|includes|startsWith|endsWith|indexOf|split|join|replace|replaceAll|match|test|localeCompare|useState2|createElement|matchMedia|append|get|set|has|signInHref|RegExp|Intl\w*|NumberFormat|DateTimeFormat|toLocale\w*|describe|it|expect|cache|readDir|changed)$/;

const letters = (s) => /[A-Za-z]{2}/.test(s.replace(/\{\d+\}|<\/?\d+\/?>/g, ''));
const classLike = (s) => {
  const words = s.trim().split(/\s+/);
  if (/[.?!,;’“”]/.test(s.replace(/\d\.\d|\[[^\]]*\]/g, '')) && words.length > 2) return false;
  return words.length > 0 && words.every((w) => /^[a-z0-9@!-][\w:/.[\]()%#,&>*=+-]*$/.test(w)) && words.some((w) => /[-:[]/.test(w) || /^(flex|grid|block|hidden|relative|absolute|underline|container|truncate|italic|section|card|chip|btn|input)$/.test(w));
};
const codeLike = (s) => /^[a-z0-9_./:#?=&%-]+$/.test(s) || /^https?:|^\/|^#|^@\/|^mailto:|^[MmLlHhVvCcZz][\d\s.,-]/.test(s) || /^[A-Z0-9_]+$/.test(s) && s.length > 24;

function jsxText(raw) {
  // The same whitespace rule as JSX: line breaks with their indent become one space, or nothing at the edges.
  const lines = raw.split(/\r?\n/);
  return lines.map((line, i) => (i > 0 ? line.replace(/^[ \t]+/, '') : line)).map((line, i) => (i < lines.length - 1 ? line.replace(/[ \t]+$/, '') : line)).filter((line) => line !== '').join(' ');
}
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', ndash: '–', mdash: '—', rarr: '→', larr: '←', times: '×', middot: '·', hellip: '…', copy: '©', bull: '•' };
const decode = (s) => s.replace(/&(#x?[0-9a-f]+|\w+);/gi, (all, code) => (code[0] === '#' ? String.fromCodePoint(code[1] === 'x' ? parseInt(code.slice(2), 16) : Number(code.slice(1))) : ENTITIES[code] ?? all));

/**
 * Every segment of a file: { key, start, end, build(hindi) }. `build` gives the source that shows the Hindi in its place.
 * Segments do not overlap, except that a value {n} may hold segments of its own: those are handled inside `render`.
 */
export function readFile(fileName, source) {
  const file = ts.createSourceFile(fileName, source, ts.ScriptTarget.Latest, true, fileName.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const found = [];
  /** Texts the code compares or uses as a name: translating them would break the page. */
  const names = new Set();

  const propName = (node) => (node && ts.isPropertyAssignment(node) ? node.name.getText(file).replace(/^['"`]|['"`]$/g, '') : undefined);
  const callName = (node) => (ts.isPropertyAccessExpression(node.expression) ? node.expression.name.text : node.expression.getText(file));

  /** Where a string literal stands: 'text' (always), 'maybe' (when it looks like a sentence), or '' (never). */
  function place(node) {
    let child = node;
    let up = node.parent;
    // errors.name = 'Please enter your name.'
    if (ts.isBinaryExpression(up) && up.operatorToken.kind === ts.SyntaxKind.EqualsToken && up.right === node) return 'maybe';
    for (;;) {
      if (ts.isParenthesizedExpression(up) || ts.isAsExpression(up) || ts.isSatisfiesExpression?.(up) || ts.isNonNullExpression(up)) { child = up; up = up.parent; continue; }
      if (ts.isConditionalExpression(up)) { if (up.condition === child) return ''; child = up; up = up.parent; continue; }
      if (ts.isBinaryExpression(up)) {
        const op = up.operatorToken.kind;
        if ([ts.SyntaxKind.EqualsEqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsEqualsToken, ts.SyntaxKind.EqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsToken, ts.SyntaxKind.InKeyword].includes(op)) return 'name';
        child = up; up = up.parent; continue;
      }
      if (ts.isArrayLiteralExpression(up) || ts.isSpreadElement(up)) { child = up; up = up.parent; if (ts.isVariableDeclaration(up) || ts.isReturnStatement(up)) return 'maybe'; continue; }
      if (ts.isJsxExpression(up)) { child = up; up = up.parent; continue; }
      break;
    }
    if (ts.isJsxAttribute(up)) { const n = up.name.getText(file); return NOT_TEXT.has(n) ? '' : TEXT.has(n) ? 'text' : 'maybe'; }
    if (ts.isJsxElement(up) || ts.isJsxFragment(up)) return 'text';
    if (ts.isPropertyAssignment(up)) { if (up.name === child) return 'name'; const n = propName(up); if (OWN_TEXT.has(n) && !OWN_DATA.test(fileName)) return 'maybe'; return NOT_TEXT.has(n) ? '' : TEXT.has(n) ? 'text' : 'maybe'; }
    if (ts.isCaseClause(up) || ts.isElementAccessExpression(up) || ts.isLiteralTypeNode(up)) return 'name';
    if (ts.isImportDeclaration(up) || ts.isExportDeclaration(up) || ts.isExternalModuleReference(up) || ts.isExpressionStatement(up)) return '';
    if (ts.isCallExpression(up) || ts.isNewExpression(up)) {
      if (up.expression === child) return 'maybe';
      const n = callName(up);
      if (/^(includes|indexOf)$/.test(n)) return 'name';
      return CODE_CALLS.test(n) || /classNames|clsx|cn$/.test(n) || /^console\./.test(up.expression.getText(file)) ? '' : 'maybe';
    }
    if (ts.isVariableDeclaration(up)) return /class|cls|style|^(item|on|off|base|input|btn|pill|card|row|cell|th|td)$/i.test(up.name.getText(file)) ? '' : 'maybe';
    return 'maybe';
  }
  const wanted = (where, key) => letters(key) && where && where !== 'name' && !codeLike(key) && (where === 'text' || (!classLike(key) && (/\s/.test(key.trim()) || /^[A-Z]/.test(key))));

  /** The children of an element as one key; `parts` keeps the source behind each number. */
  function sentence(children) {
    const parts = [];
    const walk = (nodes) => nodes.map((node) => {
      if (ts.isJsxText(node)) return decode(jsxText(node.text));
      if (ts.isJsxExpression(node)) {
        const inner = node.expression;
        if (!inner) return '';
        if (ts.isStringLiteral(inner) || ts.isNoSubstitutionTemplateLiteral(inner)) return inner.text;
        const n = parts.push({ node, value: true });
        return `{${n}}`;
      }
      const n = parts.push({ node });
      if (ts.isJsxElement(node) || ts.isJsxFragment(node)) {
        const before = parts.length;
        const text = walk([...node.children]);
        if (letters(text) && hasText([...node.children])) return `<${n}>${text}</${n}>`;
        parts.length = before;
      }
      return `<${n}/>`;
    }).join('');
    return { key: walk(children), parts };
  }
  const hasText = (children) => children.some((c) => (ts.isJsxText(c) ? /[A-Za-z]{2}/.test(decode(c.text)) : ts.isJsxExpression(c) && c.expression && ts.isStringLiteral(c.expression) ? letters(c.expression.text) : (ts.isJsxElement(c) || ts.isJsxFragment(c)) && false));

  const edits = [];
  const escapeText = (s) => (/[{}<>\\]|^\s|\s$|&/.test(s) || !s ? `{${JSON.stringify(s)}}` : s);

  function visit(node) {
    if (ts.isJsxElement(node) || ts.isJsxFragment(node)) {
      const children = [...node.children];
      if (hasText(children)) {
        const { key, parts } = sentence(children);
        const lead = key.match(/^\s*/)[0];
        const tail = key.match(/\s*$/)[0];
        const segment = { key: key.trim(), start: children[0].getFullStart(), end: children.at(-1).getEnd(), inside: [] };
        // The values and tags inside keep their own segments (attributes, conditions).
        for (const part of parts) {
          part.from = found.length;
          if (part.value) visit(part.node.expression);
          else {
            const open = ts.isJsxElement(part.node) ? part.node.openingElement : ts.isJsxSelfClosingElement(part.node) ? part.node : null;
            if (open) visit(open.attributes);
            if (ts.isJsxElement(part.node) && !hasText([...part.node.children])) part.node.children.forEach(visit);
          }
        }
        segment.build = (hindi, render) => {
          const put = (text) => {
            let out = '';
            const re = /\{(\d+)\}|<(\d+)\/>|<(\d+)>([\s\S]*?)<\/\3>/g;
            let last = 0;
            for (let m; (m = re.exec(text)); ) {
              if (m.index > last) out += escapeText(text.slice(last, m.index));
              const part = parts[Number(m[1] ?? m[2] ?? m[3]) - 1];
              if (!part) throw new Error(`${fileName}: no part ${m[0]} in "${key}"`);
              if (m[1] || m[2]) out += render(part.node.getStart(file), part.node.getEnd());
              else if (ts.isJsxFragment(part.node)) out += `<>${put(m[4])}</>`;
              else out += render(part.node.openingElement.getStart(file), part.node.openingElement.getEnd()) + put(m[4]) + part.node.closingElement.getText(file);
              last = m.index + m[0].length;
            }
            if (last < text.length) out += escapeText(text.slice(last));
            return out;
          };
          return put(lead + hindi + tail);
        };
        found.push(segment);
        if (ts.isJsxElement(node)) visit(node.openingElement.attributes);
        return;
      }
    }
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      const where = place(node);
      if (where === 'name') names.add(node.text);
      else if (wanted(where, node.text)) {
        const attribute = ts.isJsxAttribute(node.parent);
        found.push({ key: node.text.trim(), start: node.getStart(file), end: node.getEnd(), build: (hindi) => { const s = node.text.match(/^\s*/)[0] + hindi + node.text.match(/\s*$/)[0]; return attribute ? `{${JSON.stringify(s)}}` : JSON.stringify(s); } });
      }
      return;
    }
    if (ts.isTemplateExpression(node)) {
      const key = node.head.text + node.templateSpans.map((span, i) => `{${i + 1}}${span.literal.text}`).join('');
      node.templateSpans.forEach((span) => visit(span.expression));
      if (!ts.isTaggedTemplateExpression(node.parent) && wanted(place(node), key)) {
        found.push({
          key: key.trim(), start: node.getStart(file), end: node.getEnd(),
          build: (hindi, render) => {
            const s = key.match(/^\s*/)[0] + hindi + key.match(/\s*$/)[0];
            return '`' + s.split(/(\{\d+\})/).map((bit) => { const m = /^\{(\d+)\}$/.exec(bit); if (!m) return bit.replace(/[`\\]|\$\{/g, '\\$&'); const e = node.templateSpans[Number(m[1]) - 1]?.expression; if (!e) throw new Error(`${fileName}: no part ${bit} in "${key}"`); return `\${${render(e.getStart(file), e.getEnd())}}`; }).join('') + '`';
          },
        });
      }
      return;
    }
    if (ts.isTypeNode(node)) { node.forEachChild(function deep(n) { if (ts.isStringLiteral(n)) names.add(n.text); n.forEachChild(deep); }); if (ts.isLiteralTypeNode(node) && ts.isStringLiteral(node.literal)) names.add(node.literal.text); return; }
    node.forEachChild(visit);
  }
  visit(file);
  // Text between "hindi:off" and "hindi:on" comments stays as it is (code that already holds both languages).
  const off = [...source.matchAll(/hindi:off[\s\S]*?(?:hindi:on|$)/g)].map((m) => [m.index, m.index + m[0].length]);
  const segments = found.filter((s) => !off.some(([from, to]) => s.start >= from && s.start < to));
  return { segments, names, edits };
}

/** The source with each segment `lookup` knows shown in Hindi. */
export function translate(fileName, source, lookup) {
  const { segments } = readFile(fileName, source);
  const missing = [];
  const known = [];
  for (const segment of segments) {
    const hindi = lookup(segment.key);
    if (hindi === undefined) missing.push(segment.key);
    else if (hindi !== segment.key) known.push({ ...segment, hindi });
  }
  const render = (from, to) => {
    let out = '';
    let at = from;
    const here = known.filter((s) => s.start >= from && s.end <= to).sort((a, b) => a.start - b.start || b.end - a.end);
    for (const s of here) {
      if (s.start < at) continue; // inside one already written
      out += source.slice(at, s.start) + s.build(s.hindi, (a, b) => (a === s.start && b === s.end ? source.slice(a, b) : render(a, b)));
      at = s.end;
    }
    return out + source.slice(at, to);
  };
  return { source: render(0, source.length), missing };
}
