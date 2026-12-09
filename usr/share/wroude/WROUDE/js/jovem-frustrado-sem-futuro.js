// =========================================================================
// wroude-jfsf.js: Web Component <wroude-jfsf> (sem Shadow DOM)
// Atributos: ww (largura em vw), hh (altura em vh), wt (0/1 wrap), tt (texto a abrir)
// =========================================================================

// =========================================================================
// [WC] CSS (todas as regras prefixadas; injetado uma só vez no <head>)
// =========================================================================
const CSS_JFSF = `
wroude-jfsf { display: block; --altura-linha: 4vh; }

wroude-jfsf #editor {
  box-sizing: border-box;
  width: 148vw;
  height: 88.7vh;
  font-family: monospace;
  color: #f8fafc;
  background-color: #191A1C;
  border-radius: 12px;
  padding: 2.3vh 0;
  box-shadow: inset 0 2px 4px rgba(255, 255, 255, 0.1),  /* Topo */
        inset 2px 0 4px rgba(255, 255, 255, 0.1),   /* Lateral esquerda */
        inset -2px 0 4px rgba(255, 255, 255, 0.1),
        0 20px 30px -10px rgba(0, 0, 0, 0.25),
        0 4px 8px -2px rgba(0, 0, 0, 0.15),
        0px 2px 4px 0px rgba(0, 0, 0, 0.3765);  /* Lateral direita */
  overflow-y: auto;
  overflow-x: auto;
  overflow-anchor: none;
}
wroude-jfsf #editor * { box-sizing: border-box; }

wroude-jfsf .section { display: contents; }

wroude-jfsf .linha {
  display: flex;
  align-items: center;
  flex-direction: row;
  min-height: 2.1vh;
}
wroude-jfsf .linha.jfsf-busca-alvo { background: rgba(255, 255, 255, 0.13); outline: 1px solid rgba(255, 255, 255, 0.55); }

wroude-jfsf #editor.virtual .linha {
  height: var(--altura-linha);
  min-height: 0;
}

wroude-jfsf .numero-linha {
  width: 4vh;
  text-align: center;
  color: #808080;
  user-select: none;
  font-weight: bold;
  font-size: 1.80vh;
  margin-right: 3.3vh;
  margin-left: 1.2vh;
}

wroude-jfsf .numero-linha::selection,
wroude-jfsf .numero-linha *::selection {
  background: transparent;
}

wroude-jfsf .conteudo-linha {
  display: flex;
  gap: 0.5vh;
  flex: 1;
}

wroude-jfsf span {
  min-width: 2vh;
  outline: none;
  padding: 0.67vh;
  border-radius: 0.63vh;
  white-space: pre-wrap;
  font-size: 1.80vh;
}

wroude-jfsf span span {
  border: none;
  padding: 0;
  min-width: 0;
  border-radius: 0;
}

wroude-jfsf span:focus {
  border-color:  transparent;
  background-color: transparent;
}

/* ADICIONAR ESTA LINHA PARA O WEBKIT/EPIPHANY */
wroude-jfsf span:empty::before {
  content: "\u200b";
}

wroude-jfsf #editor.sel-tudo span {
  background-color: #1e293b !important;
  color: #38bdf8 !important;
}

wroude-jfsf .color-swatch {
  display: inline-block;
  width: 10px;
  height: 10px;
  margin-left: 6px;
  vertical-align: middle;
  border-radius: 2px;
  border: 1px solid rgba(255, 255, 255, 0.4);
}

html {
    scrollbar-width: thin;
    scrollbar-color: #ffffff9a transparent;
}

wroude-jfsf .token-declaration { color: #c086c5; font-weight: bold; }
wroude-jfsf .token-control     { color: #fc3ae3; font-weight: bold; }
wroude-jfsf .token-string      { color: #97ec56; }
wroude-jfsf .token-import      { color: #FF9E64; font-weight: bold; }
wroude-jfsf .token-modifier    { color: #fd5c77; font-style: italic; }
wroude-jfsf .token-annotation  { color: #6bffbf; font-style: italic; }

wroude-jfsf .token-function    { color: #e0ff82; }
wroude-jfsf .token-boolean     { color: #569cd6; font-weight: bold; }
wroude-jfsf .token-variable    { color: #62b0f4; }
wroude-jfsf .token-text        { color: #D4D4D4; }
wroude-jfsf .token-property    { color: #89DDFF; }
wroude-jfsf .token-css-value   { color: #F78C6C; }

wroude-jfsf .token-type        { color: #4EC9B0; }
wroude-jfsf .token-tag         { color: #ff7716; }
wroude-jfsf .token-number      { color: #a1d166; }
wroude-jfsf .token-comment     { color: #808080; font-style: italic; }
wroude-jfsf .token-selector    { color: #F07178; }
wroude-jfsf .token-punctuation { color: #E5C07B; }
wroude-jfsf .token-attribute   { color: #82AAFF; }
`;

function injetarCssJfsf() {
  if (document.getElementById("jfsf-css")) return;
  const style = document.createElement("style");
  style.id = "jfsf-css";
  style.textContent = CSS_JFSF;
  document.head.appendChild(style);
}

// [WC] só aceita números positivos; "" e null dão null (Number("") seria 0)
function numeroValido(v) {
  if (v === null || v.trim() === "") return null;
  const n = Number(v);
  return (isFinite(n) && n > 0) ? n : null;
}

// =========================================================================
// DICIONÁRIO EXCLUSIVO DE PALAVRAS-CHAVE
// (fora de iniciarJFSF: o dicionário aprendido é partilhado entre editores)
// =========================================================================
const PALAVRAS_CHAVE = [

  // ===== type =====
  { name: "int", type: "type" },
  { name: "char", type: "type" },
  { name: "float", type: "type" },
  { name: "double", type: "type" },
  { name: "void", type: "type" },
  { name: "long", type: "type" },
  { name: "short", type: "type" },
  { name: "bool", type: "type" },
  { name: "string", type: "type" },
  { name: "unsigned", type: "type" },
  { name: "signed", type: "type" },
  { name: "size_t", type: "type" },
  { name: "auto", type: "type" },
  { name: "byte", type: "type" },
  { name: "number", type: "type" },
  { name: "object", type: "type" },
  { name: "any", type: "type" },
  { name: "str", type: "type" },
  { name: "list", type: "type" },
  { name: "dict", type: "type" },
  { name: "tuple", type: "type" },
  { name: "set", type: "type" },
  { name: "i32", type: "type" },
  { name: "i64", type: "type" },
  { name: "u32", type: "type" },
  { name: "u64", type: "type" },
  { name: "f32", type: "type" },
  { name: "f64", type: "type" },
  { name: "usize", type: "type" },
  { name: "Int", type: "type" },
  { name: "String", type: "type" },
  { name: "Boolean", type: "type" },
  { name: "Array", type: "type" },
  { name: "Map", type: "type" },
  { name: "Promise", type: "type" },

  // ===== declaration =====
  { name: "const", type: "declaration" },
  { name: "let", type: "declaration" },
  { name: "var", type: "declaration" },
  { name: "function", type: "declaration" },
  { name: "def", type: "declaration" },
  { name: "class", type: "declaration" },
  { name: "func", type: "declaration" },
  { name: "fn", type: "declaration" },
  { name: "val", type: "declaration" },
  { name: "fun", type: "declaration" },
  { name: "mut", type: "declaration" },
  { name: "struct", type: "declaration" },
  { name: "enum", type: "declaration" },
  { name: "interface", type: "declaration" },
  { name: "typedef", type: "declaration" },
  { name: "union", type: "declaration" },
  { name: "template", type: "declaration" },
  { name: "typename", type: "declaration" },
  { name: "trait", type: "declaration" },
  { name: "impl", type: "declaration" },
  { name: "type", type: "declaration" },
  { name: "module", type: "declaration" },
  { name: "lambda", type: "declaration" },
  { name: "record", type: "declaration" },
  { name: "protocol", type: "declaration" },
  { name: "extension", type: "declaration" },
  { name: "delegate", type: "declaration" },
  { name: "sub", type: "declaration" },
  { name: "proc", type: "declaration" },
  { name: "extends", type: "declaration"},

  // ===== control =====
  { name: "if", type: "control" },
  { name: "else", type: "control" },
  { name: "elif", type: "control" },
  { name: "for", type: "control" },
  { name: "while", type: "control" },
  { name: "do", type: "control" },
  { name: "switch", type: "control" },
  { name: "case", type: "control" },
  { name: "break", type: "control" },
  { name: "continue", type: "control" },
  { name: "return", type: "control" },
  { name: "try", type: "control" },
  { name: "catch", type: "control" },
  { name: "guard", type: "control" },
  { name: "end", type: "control" },
  { name: "default", type: "control" },
  { name: "goto", type: "control" },
  { name: "throw", type: "control" },
  { name: "throws", type: "control" },
  { name: "finally", type: "control" },
  { name: "except", type: "control" },
  { name: "raise", type: "control" },
  { name: "yield", type: "control" },
  { name: "match", type: "control" },
  { name: "when", type: "control" },
  { name: "loop", type: "control" },
  { name: "foreach", type: "control" },
  { name: "in", type: "control" },
  { name: "of", type: "control" },
  { name: "pass", type: "control" },
  { name: "then", type: "control" },
  { name: "unless", type: "control" },
  { name: "until", type: "control" },
  { name: "begin", type: "control" },
  { name: "rescue", type: "control" },
  { name: "assert", type: "control" },
  { name: "with", type: "control" },
  { name: "defer", type: "control" },
  { name: "select", type: "control" },
  { name: "fi", type: "control" },
  { name: "done", type: "control" },
  { name: "esac", type: "control" },

  // ===== import =====
  { name: "import", type: "import" },
  { name: "from", type: "import" },
  { name: "include", type: "import" },
  { name: "using", type: "import" },
  { name: "namespace", type: "import" },
  { name: "package", type: "import" },
  { name: "require", type: "import" },
  { name: "export", type: "import" },
  { name: "as", type: "import" },
  { name: "use", type: "import" },
  { name: "mod", type: "import" },
  { name: "crate", type: "import" },
  { name: "extern", type: "import" },
  { name: "load", type: "import" },
  { name: "source", type: "import" },
  { name: "define", type: "import" },
  { name: "ifdef", type: "import" },
  { name: "ifndef", type: "import" },
  { name: "endif", type: "import" },
  { name: "pragma", type: "import" },

  // ===== modifier =====
  { name: "public", type: "modifier" },
  { name: "private", type: "modifier" },
  { name: "protected", type: "modifier" },
  { name: "static", type: "modifier" },
  { name: "final", type: "modifier" },
  { name: "async", type: "modifier" },
  { name: "await", type: "modifier" },
  { name: "abstract", type: "modifier" },
  { name: "virtual", type: "modifier" },
  { name: "override", type: "modifier" },
  { name: "readonly", type: "modifier" },
  { name: "volatile", type: "modifier" },
  { name: "inline", type: "modifier" },
  { name: "internal", type: "modifier" },
  { name: "open", type: "modifier" },
  { name: "sealed", type: "modifier" },
  { name: "synchronized", type: "modifier" },
  { name: "transient", type: "modifier" },
  { name: "native", type: "modifier" },
  { name: "explicit", type: "modifier" },
  { name: "register", type: "modifier" },
  { name: "mutable", type: "modifier" },
  { name: "constexpr", type: "modifier" },
  { name: "global", type: "modifier" },
  { name: "nonlocal", type: "modifier" },
  { name: "local", type: "modifier" },
  { name: "lateinit", type: "modifier" },
  { name: "suspend", type: "modifier" },
  { name: "pub", type: "modifier" },
  { name: "unsafe", type: "modifier" },
  { name: "move", type: "modifier" },
  { name: "ref", type: "modifier" },
  { name: "out", type: "modifier" },
  { name: "HTMLElement", type: "modifier" },

  // ===== function =====
  { name: "printf", type: "function" },
  { name: "cout", type: "function" },
  { name: "cin", type: "function" },
  { name: "print", type: "function" },
  { name: "echo", type: "function" },
  { name: "puts", type: "function" },
  { name: "console", type: "function" },
  { name: "scanf", type: "function" },
  { name: "malloc", type: "function" },
  { name: "free", type: "function" },
  { name: "sizeof", type: "function" },
  { name: "println", type: "function" },
  { name: "alert", type: "function" },
  { name: "prompt", type: "function" },
  { name: "input", type: "function" },
  { name: "len", type: "function" },
  { name: "range", type: "function" },
  { name: "map", type: "function" },
  { name: "filter", type: "function" },
  { name: "reduce", type: "function" },
  { name: "parseInt", type: "function" },
  { name: "parseFloat", type: "function" },
  { name: "setTimeout", type: "function" },
  { name: "setInterval", type: "function" },
  { name: "fetch", type: "function" },
  { name: "typeof", type: "function" },
  { name: "instanceof", type: "function" },
  { name: "new", type: "function" },
  { name: "delete", type: "function" },
  { name: "System", type: "function" },
  { name: "Math", type: "function" },
  { name: "JSON", type: "function" },
  { name: "document", type: "function" },
  { name: "window", type: "function" },
  { name: "main", type: "function" },
  { name: "write", type: "function" },
  { name: "writeln", type: "function" },
  { name: "readln", type: "function" },
  { name: "fmt", type: "function" },

  // ===== variable =====
  { name: "self", type: "variable" },
  { name: "this", type: "variable" },
  { name: "super", type: "variable" },
  { name: "cls", type: "variable" },
  { name: "me", type: "variable" },
  { name: "args", type: "variable" },
  { name: "argv", type: "variable" },
  { name: "argc", type: "variable" },
  { name: "arguments", type: "variable" },
  { name: "__init__", type: "variable" },
  { name: "__name__", type: "variable" },
  { name: "NULL", type: "variable" },
  { name: "nullptr", type: "variable" },
  { name: "nil", type: "variable" },
  { name: "NaN", type: "variable" },
  { name: "Infinity", type: "variable" },

  // ===== boolean =====
  { name: "true", type: "boolean" },
  { name: "false", type: "boolean" },
  { name: "null", type: "boolean" },
  { name: "undefined", type: "boolean" },
  { name: "None", type: "boolean" },
  { name: "True", type: "boolean" },
  { name: "False", type: "boolean" },
  { name: "TRUE", type: "boolean" },
  { name: "FALSE", type: "boolean" },

  // ===== property (CSS) =====
  { name: "color", type: "property" },
  { name: "background", type: "property" },
  { name: "background-color", type: "property" },
  { name: "border", type: "property" },
  { name: "border-radius", type: "property" },
  { name: "margin", type: "property" },
  { name: "padding", type: "property" },
  { name: "width", type: "property" },
  { name: "height", type: "property" },
  { name: "min-width", type: "property" },
  { name: "max-width", type: "property" },
  { name: "min-height", type: "property" },
  { name: "max-height", type: "property" },
  { name: "display", type: "property" },
  { name: "position", type: "property" },
  { name: "top", type: "property" },
  { name: "left", type: "property" },
  { name: "right", type: "property" },
  { name: "bottom", type: "property" },
  { name: "z-index", type: "property" },
  { name: "flex", type: "property" },
  { name: "flex-wrap", type: "property" },
  { name: "flex-direction", type: "property" },
  { name: "justify-content", type: "property" },
  { name: "align-items", type: "property" },
  { name: "gap", type: "property" },
  { name: "grid", type: "property" },
  { name: "grid-template-columns", type: "property" },
  { name: "font", type: "property" },
  { name: "font-family", type: "property" },
  { name: "font-size", type: "property" },
  { name: "font-weight", type: "property" },
  { name: "font-style", type: "property" },
  { name: "text-align", type: "property" },
  { name: "text-decoration", type: "property" },
  { name: "line-height", type: "property" },
  { name: "letter-spacing", type: "property" },
  { name: "white-space", type: "property" },
  { name: "overflow", type: "property" },
  { name: "opacity", type: "property" },
  { name: "cursor", type: "property" },
  { name: "outline", type: "property" },
  { name: "box-shadow", type: "property" },
  { name: "box-sizing", type: "property" },
  { name: "transform", type: "property" },
  { name: "transition", type: "property" },
  { name: "animation", type: "property" },
  { name: "visibility", type: "property" },
  { name: "user-select", type: "property" },
  { name: "margin-left", type: "property" },
  { name: "margin-bottom", type: "property" },
  { name: "margin-right", type: "property" },
  { name: "margin-top", type: "property" },
  { name: "accent-color", type: "property" },
  { name: "align-content", type: "property" },
  { name: "align-self", type: "property" },
  { name: "all", type: "property" },
  { name: "appearance", type: "property" },
  { name: "aspect-ratio", type: "property" },
  { name: "backdrop-filter", type: "property" },
  { name: "background-attachment", type: "property" },
  { name: "background-clip", type: "property" },
  { name: "background-image", type: "property" },
  { name: "background-origin", type: "property" },
  { name: "background-position", type: "property" },
  { name: "background-repeat", type: "property" },
  { name: "background-size", type: "property" },
  { name: "border-block", type: "property" },
  { name: "border-block-color", type: "property" },
  { name: "border-block-style", type: "property" },
  { name: "border-block-width", type: "property" },
  { name: "border-color", type: "property" },
  { name: "border-image", type: "property" },
  { name: "border-inline", type: "property" },
  { name: "border-inline-color", type: "property" },
  { name: "border-inline-style", type: "property" },
  { name: "border-inline-width", type: "property" },
  { name: "border-style", type: "property" },
  { name: "border-width", type: "property" },
  { name: "border-top", type: "property" },
  { name: "border-right", type: "property" },
  { name: "border-bottom", type: "property" },
  { name: "border-left", type: "property" },
  { name: "break-after", type: "property" },
  { name: "break-before", type: "property" },
  { name: "break-inside", type: "property" },
  { name: "caption-side", type: "property" },
  { name: "caret-color", type: "property" },
  { name: "clear", type: "property" },
  { name: "clip-path", type: "property" },
  { name: "column-count", type: "property" },
  { name: "column-gap", type: "property" },
  { name: "column-rule", type: "property" },
  { name: "column-span", type: "property" },
  { name: "columns", type: "property" },
  { name: "content", type: "property" },
  { name: "counter-increment", type: "property" },
  { name: "counter-reset", type: "property" },
  { name: "direction", type: "property" },
  { name: "flex-basis", type: "property" },
  { name: "flex-grow", type: "property" },
  { name: "flex-shrink", type: "property" },
  { name: "float", type: "property" },
  { name: "font-kerning", type: "property" },
  { name: "font-stretch", type: "property" },
  { name: "font-variant", type: "property" },
  { name: "font-variant-ligatures", type: "property" },
  { name: "grid-area", type: "property" },
  { name: "grid-auto-columns", type: "property" },
  { name: "grid-auto-flow", type: "property" },
  { name: "grid-auto-rows", type: "property" },
  { name: "grid-column", type: "property" },
  { name: "grid-column-end", type: "property" },
  { name: "grid-column-start", type: "property" },
  { name: "grid-row", type: "property" },
  { name: "grid-row-end", type: "property" },
  { name: "grid-row-start", type: "property" },
  { name: "grid-template-areas", type: "property" },
  { name: "grid-template-rows", type: "property" },
  { name: "hyphens", type: "property" },
  { name: "inset", type: "property" },
  { name: "inset-block", type: "property" },
  { name: "inset-inline", type: "property" },
  { name: "isolation", type: "property" },
  { name: "justify-items", type: "property" },
  { name: "justify-self", type: "property" },
  { name: "list-style", type: "property" },
  { name: "list-style-image", type: "property" },
  { name: "list-style-position", type: "property" },
  { name: "list-style-type", type: "property" },
  { name: "margin-block", type: "property" },
  { name: "margin-inline", type: "property" },
  { name: "max-block-size", type: "property" },
  { name: "max-inline-size", type: "property" },
  { name: "min-block-size", type: "property" },
  { name: "min-inline-size", type: "property" },
  { name: "object-fit", type: "property" },
  { name: "object-position", type: "property" },
  { name: "order", type: "property" },
  { name: "outline-color", type: "property" },
  { name: "outline-offset", type: "property" },
  { name: "outline-style", type: "property" },
  { name: "outline-width", type: "property" },
  { name: "overflow-block", type: "property" },
  { name: "overflow-inline", type: "property" },
  { name: "overflow-x", type: "property" },
  { name: "overflow-y", type: "property" },
  { name: "overflow-wrap", type: "property" },
  { name: "overscroll-behavior", type: "property" },
  { name: "padding-block", type: "property" },
  { name: "padding-inline", type: "property" },
  { name: "place-content", type: "property" },
  { name: "place-items", type: "property" },
  { name: "place-self", type: "property" },
  { name: "pointer-events", type: "property" },
  { name: "resize", type: "property" },
  { name: "scroll-behavior", type: "property" },
  { name: "scroll-margin", type: "property" },
  { name: "scroll-padding", type: "property" },
  { name: "scroll-snap-align", type: "property" },
  { name: "scroll-snap-type", type: "property" },
  { name: "tab-size", type: "property" },
  { name: "text-overflow", type: "property" },
  { name: "text-shadow", type: "property" },
  { name: "text-transform", type: "property" },
  { name: "text-wrap", type: "property" },
  { name: "touch-action", type: "property" },
  { name: "transform-origin", type: "property" },
  { name: "transition-delay", type: "property" },
  { name: "transition-duration", type: "property" },
  { name: "transition-property", type: "property" },
  { name: "transition-timing-function", type: "property" },
  { name: "vertical-align", type: "property" },
  { name: "word-break", type: "property" },
  { name: "word-spacing", type: "property" },
  { name: "writing-mode", type: "property" },
  { name: "animation-delay", type: "property" },
  { name: "animation-direction", type: "property" },
  { name: "animation-duration", type: "property" },
  { name: "animation-fill-mode", type: "property" },
  { name: "animation-iteration-count", type: "property" },
  { name: "animation-name", type: "property" },
  { name: "animation-play-state", type: "property" },
  { name: "animation-timing-function", type: "property" },
  { name: "box-decoration-break", type: "property" },
  { name: "container-name", type: "property" },
  { name: "container-type", type: "property" },
  { name: "filter", type: "property" },
  { name: "fill", type: "property" },
  { name: "stroke", type: "property" },

  { name: "<?php", type: "tag" },
  { name: "<<<EOT", type: "string" },
  { name: "EOT", type: "string" },

  // ===== css-value =====
  { name: "none", type: "css-value" },
  { name: "block", type: "css-value" },
  { name: "inline-block", type: "css-value" },
  { name: "absolute", type: "css-value" },
  { name: "relative", type: "css-value" },
  { name: "fixed", type: "css-value" },
  { name: "sticky", type: "css-value" },
  { name: "solid", type: "css-value" },
  { name: "dashed", type: "css-value" },
  { name: "dotted", type: "css-value" },
  { name: "center", type: "css-value" },
  { name: "wrap", type: "css-value" },
  { name: "nowrap", type: "css-value" },
  { name: "hidden", type: "css-value" },
  { name: "bold", type: "css-value" },
  { name: "italic", type: "css-value" },
  { name: "pointer", type: "css-value" },
  { name: "monospace", type: "css-value" },
  { name: "transparent", type: "css-value" },
  { name: "space-between", type: "css-value" },
  { name: "border-box", type: "css-value" },
  { name: "pre-wrap", type: "css-value" },
  { name: "initial", type: "css-value" },
  { name: "inherit", type: "css-value" },
  { name: "unset", type: "css-value" },
  { name: "revert", type: "css-value" },
  { name: "revert-layer", type: "css-value" },
  { name: "normal", type: "css-value" },
  { name: "inline-flex", type: "css-value" },
  { name: "inline-grid", type: "css-value" },
  { name: "table", type: "css-value" },
  { name: "table-row", type: "css-value" },
  { name: "table-cell", type: "css-value" },
  { name: "contents", type: "css-value" },
  { name: "flow-root", type: "css-value" },
  { name: "list-item", type: "css-value" },
  { name: "subgrid", type: "css-value" },
  { name: "row", type: "css-value" },
  { name: "row-reverse", type: "css-value" },
  { name: "column", type: "css-value" },
  { name: "column-reverse", type: "css-value" },
  { name: "flex-start", type: "css-value" },
  { name: "flex-end", type: "css-value" },
  { name: "space-around", type: "css-value" },
  { name: "space-evenly", type: "css-value" },
  { name: "start", type: "css-value" },
  { name: "end", type: "css-value" },
  { name: "stretch", type: "css-value" },
  { name: "baseline", type: "css-value" },
  { name: "min-content", type: "css-value" },
  { name: "max-content", type: "css-value" },
  { name: "fit-content", type: "css-value" },
  { name: "visible", type: "css-value" },
  { name: "scroll", type: "css-value" },
  { name: "cover", type: "css-value" },
  { name: "contain", type: "css-value" },
  { name: "currentColor", type: "css-value" },
  { name: "ease", type: "css-value" },
  { name: "ease-in", type: "css-value" },
  { name: "ease-out", type: "css-value" },
  { name: "ease-in-out", type: "css-value" },
  { name: "infinite", type: "css-value" },
  { name: "alternate", type: "css-value" },
  { name: "forwards", type: "css-value" },
  { name: "backwards", type: "css-value" },
  { name: "both", type: "css-value" },
  { name: "uppercase", type: "css-value" },
  { name: "lowercase", type: "css-value" },
  { name: "capitalize", type: "css-value" },
  { name: "ellipsis", type: "css-value" },
  { name: "break-word", type: "css-value" },
  { name: "anywhere", type: "css-value" },
  { name: "pre", type: "css-value" },
  { name: "pre-line", type: "css-value" },
  { name: "break-all", type: "css-value" },
  { name: "outset", type: "css-value" },
  { name: "ridge", type: "css-value" },
  { name: "groove", type: "css-value" },
  { name: "double", type: "css-value" },
  { name: "round", type: "css-value" },
  { name: "repeat-x", type: "css-value" },
  { name: "repeat-y", type: "css-value" },
  { name: "content-box", type: "css-value" }

];

// [ALT-DECL] palavras que anunciam uma declaração: o nome que vem a seguir entra no dicionário
const DECLARADORES = Object.create(null);
Object.assign(DECLARADORES, {
  "class": "type", "interface": "type", "struct": "type", "enum": "type", "trait": "type",
  "const": "variable", "let": "variable", "var": "variable", "val": "variable", "mut": "variable",
  "function": "function", "def": "function", "func": "function", "fn": "function",
  "fun": "function", "sub": "function", "proc": "function"
});
// tipos (int, string, void...): "auto" = decide pelo que vem a seguir ao nome
for (let i = 0; i < PALAVRAS_CHAVE.length; i++) {
  if (PALAVRAS_CHAVE[i].type === "type") DECLARADORES[PALAVRAS_CHAVE[i].name] = "auto";
}

function palavraExiste(nome) {
  for (let i = 0; i < PALAVRAS_CHAVE.length; i++) {
    if (PALAVRAS_CHAVE[i].name === nome) return true;
  }
  return false;
}

function registrarPalavra(nome, tipo) {
  if (palavraExiste(nome)) return false;     // nunca sobrepõe uma palavra que já existe
  PALAVRAS_CHAVE.push({ name: nome, type: tipo });
  return true;
}

// textoAnterior = texto do span anterior; span = o span que pode ser o nome declarado
function registrarDeclaracao(textoAnterior, span) {
  const modo = DECLARADORES[textoAnterior.trim()];
  if (!modo) return false;

  const texto = span.textContent;
  const m = /^[A-Za-z_$][A-Za-z0-9_$]*/.exec(texto);
  if (!m) return false;

  const nome = m[0];
  let tipo = modo;

  if (modo === "auto") {
    let seguinte = texto.slice(nome.length);
    if (seguinte === "" && span.nextElementSibling) seguinte = span.nextElementSibling.textContent;
    const c = seguinte.charAt(0);
    if (c === "(") tipo = "function";
    else if (c === "" || "=;,[):".includes(c)) tipo = "variable";
    else return false;
  }

  return registrarPalavra(nome, tipo);
}

// [ALT-DECL] varre um texto inteiro e regista todas as declarações (usado no paste)
function registrarDeclaracoesDoTexto(texto) {
  // tira blocos de comentário, strings e comentários de linha, para não registar lixo
  const limpo = texto
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/g, '""')
    .replace(/\/\/.*$/gm, "");

  const re = /[A-Za-z_$][A-Za-z0-9_$]*/g;
  let m;
  let ant = null;   // palavra anterior: { nome, ini, fim }

  while ((m = re.exec(limpo)) !== null) {
    const atual = { nome: m[0], ini: m.index, fim: m.index + m[0].length };

    if (ant && limpo[ant.ini - 1] !== "." && /^[ \t]+$/.test(limpo.slice(ant.fim, atual.ini))) {
      const modo = DECLARADORES[ant.nome];
      if (modo) {
        let tipo = modo;

        if (modo === "auto") {
          const c = /^[ \t]*(.?)/.exec(limpo.slice(atual.fim))[1];
          if (c === "(") tipo = "function";
          else if (c === "" || c === "\n" || "=;,[):".includes(c)) tipo = "variable";
          else tipo = null;
        }

        if (tipo) registrarPalavra(atual.nome, tipo);
      }
    }

    ant = atual;
  }
}

// =========================================================================
// [WC] COMPONENTE
// =========================================================================
class JovemFrustradoSemFuturo extends HTMLElement {
  static get observedAttributes() { return ["ww", "hh", "wt", "tt", "ee"]; }

  connectedCallback() {
    // [WC] foi só movido no DOM: volta a ligar os listeners de document/window
    if (this._iniciado) {
      if (this._ligar) this._ligar();
      return;
    }
    this._iniciado = true;

    injetarCssJfsf();
    this.innerHTML = `<div id="editor" contenteditable="false" spellcheck="false" autocorrect="off" autocapitalize="off"></div>`;
    this.aplicarTamanho();
    iniciarJFSF(this);
    this.processarTexto();   // apanha um tt que chegou antes do init
  }

  disconnectedCallback() {
    if (this._desligar) this._desligar();   // [WC] remove listeners de document/window
  }

  attributeChangedCallback(nome, antigo, novo) {
    if (nome === "tt") {
      if (novo === null) return;            // foi o removeAttribute: ignora
      this._texto = novo;
      this.removeAttribute("tt");
      if (this._iniciado) this.processarTexto();
      return;
    }
    if (nome === "ee") return;              // extensão opcional, lida quando tt chega
    if (nome === "ww" || nome === "hh") this.aplicarTamanho();
    if (nome === "wt" && this._iniciado && this.aplicarWrap) this.aplicarWrap(novo === "1" ? 1 : 0);
  }

  aplicarTamanho() {
    const w = numeroValido(this.getAttribute("ww"));
    const h = numeroValido(this.getAttribute("hh"));
    const editor = this.querySelector("#editor");
    if (!editor) return;
    editor.style.width = `${w ?? 148}vw`;
    editor.style.height = `${h ?? 88.7}vh`;
  }

  processarTexto() {
    if (typeof this._texto !== "string") return;   // "" é válido
    const t = this._texto;
    this._texto = null;
    this.abrirTexto(t);
  }
}




function iniciarJFSF(host) {

// =========================================================================
// [WC] REGISTO DE LISTENERS GLOBAIS (document/window), removíveis
// =========================================================================
const ouvintes = [];
let ouvintesLigados = true;
function ouvir(alvo, tipo, fn, opt) {
  alvo.addEventListener(tipo, fn, opt);
  ouvintes.push([alvo, tipo, fn, opt]);
}

// =========================================================================
// VARIÁVEIS GLOBAIS DE ESTADO
// =========================================================================
let contadorSpan = 0;
let linhaContador = 1;
let indiceDoCursorGlobal = 0;

let linhaCriadaGlobal = null;
let spanCriadoGlobal = null;

const editor = host.querySelector("#editor");   // [WC] (era document.getElementById)

let wrapdetexto = host.getAttribute("wt") === "1" ? 1 : 0;   // [WC] vem do atributo wt

// =========================================================================
// [VIRT] ESTADO DA VIRTUALIZAÇÃO (SECTIONS)
// =========================================================================
const LINHAS_POR_SECTION = 22;
const JANELA = 10;            // sections no DOM ao mesmo tempo
const PASSO = 2;              // sections trocadas de cada vez
const GATILHO_DESCER = 5;     // índice que, com 30% visível, faz a janela descer
const LIMITE_VIRTUAL = 220;   // um paste com mais linhas do que isto liga o modo virtual
const LIMITE_WRAP = 1500;     // [WC] acima disto o wrap desliga-se para manter a fluidez

let modoVirtual = false;

// sections[i] = { texto: [[spans da linha]...] | null, el: div.section | null, estadoIni: {emTag, aspas} }
//   texto != null -> section nunca vista: só texto cru, sem elementos
//   el != null    -> section viva: o próprio elemento, com spans, cores e edições
let sections = [];

let janelaIni = 0;            // índice da primeira section que está no DOM
let janelaLinhaIni = 0;       // quantas linhas existem antes da janela
let alturaLinha = 0;
let alturaSection = 0;
let paddingTopEditor = 0;

const espacadorTopo = document.createElement("div");
const espacadorFundo = document.createElement("div");
espacadorTopo.className = "espacador";
espacadorFundo.className = "espacador";

// =========================================================================
// [VIRT2] ESTADO: SELECIONAR TUDO E DESFAZER/REFAZER
// =========================================================================
let selecionouTudo = false;   // true depois de Ctrl+A; qualquer outra ação desliga
let codigoAntigo = [""];      // estados completos anteriores; o último é o atual
let codigoNovo = [];          // estados desfeitos, para refazer (Ctrl+Y)
const MAX_UNDO = 30;          // máximo de estados guardados
let restaurando = false;      // true enquanto um estado está a ser restaurado
let timerSnap = null;

// =========================================================================
// DESTAQUE SIMPLIFICADO (Somente Palavras)
// =========================================================================
function corHexValida(texto) {
  return /^#(?:[\da-f]{3}|[\da-f]{4}|[\da-f]{6}|[\da-f]{8})$/i.test(texto.trim());
}

function aplicarSwatchHex(span, hex) {
  const swatch = document.createElement("span");
  swatch.className = "color-swatch";
  swatch.style.backgroundColor = hex;
  swatch.style.marginRight = "0.5vw";
  swatch.style.marginTop = "-0.55vh";
  span.replaceChildren(swatch, document.createTextNode(hex));
  span.className = "token-number";
  span.dataset.isColorToken = "true";
}

function atualizarSwatchHex(span) {
  const token = span.dataset.isColorToken === "true"
    ? span
    : span.querySelector('[data-is-color-token="true"]');
  if (!token) return;

  const hex = token.textContent.trim();
  if (!corHexValida(hex)) {
    delete token.dataset.isColorToken;
    token.textContent = hex;
    return;
  }

  const swatch = token.querySelector(".color-swatch");
  if (swatch) swatch.style.backgroundColor = hex;
}

const SEQUENCIAS_NAO_TAG = ["<?p", "<<", "<<<EOT", "?>"];

function ehSequenciaNaoTag(texto, indice = 0) {
  return SEQUENCIAS_NAO_TAG.some((sequencia) =>
    texto.startsWith(sequencia, indice) || (indice > 0 && texto.startsWith(sequencia, indice - 1))
  );
}

function emShellSemComentariosC() {
  const extension = String(host.getAttribute("ee") || "").trim().toLowerCase();
  const semPonto = extension.replace(/^\./, "");
  return semPonto === "sh" || semPonto.endsWith(".sh") || extension.endsWith(".sh");
}

function destacarSintaxeDoSpan(span) {
  const palavra = span.innerText.trim();

  span.className = "";

  if (palavra === "") return;

  // versão sem ":" ou ";" no final, usada só para comparar
  let limpa = palavra;
  if (limpa.endsWith(":") || limpa.endsWith(";")) {
    limpa = limpa.slice(0, -1);
  }

  // 1. STRING
  if (palavra.length > 1 && palavra.startsWith('"') && palavra.endsWith('"')) {
    span.classList.add("token-string");
    return;
  }
  if (palavra.length > 1 && palavra.startsWith("'") && palavra.endsWith("'")) {
    span.classList.add("token-string");
    return;
  }
  if (palavra.length > 1 && palavra.startsWith("`") && palavra.endsWith("`")) {
    span.classList.add("token-string");
    return;
  }


  // 2. COMENTÁRIO: //  /*  */  e # sozinho
  const emShell = emShellSemComentariosC();
  if (palavra === "#" || (!emShell && (
    palavra.startsWith("//") || palavra.startsWith("/*") || palavra.endsWith("*/")
  ))) {
    span.classList.add("token-comment");
    return;
  }

  // 3. COR HEX: #fff, #0f172a;
  if (corHexValida(limpa)) {
    span.classList.add("token-number");
    return;
  }

  const podeSerTag = palavra.startsWith("<") && !ehSequenciaNaoTag(palavra);

  // 4. TAG completa
  if (palavra.length > 2 && podeSerTag && palavra.endsWith(">")) {
    span.classList.add("token-tag");
    return;
  }

  // 5. TAG ainda aberta (<div)
  if (palavra.length > 1 && podeSerTag && !palavra.endsWith(">")) {
    span.classList.add("token-tag");
    return;
  }

  // 6. PONTUAÇÃO (símbolo sozinho)
  const simbolos = "(){}[];,.:<>=+-*/!&|";
  for (let i = 0; i < simbolos.length; i++) {
    if (palavra === simbolos[i]) {
      span.classList.add("token-punctuation");
      return;
    }
  }

  // 7. NÚMERO puro: 10, 3.14, .5
  if (limpa !== "" && !isNaN(Number(limpa))) {
    span.classList.add("token-number");
    return;
  }

  // 8. NÚMERO COM UNIDADE: 10px, 2rem, 50%;
  const unidades = ["px", "rem", "em", "vh", "vw", "%", "ms", "s", "deg"];
  for (let i = 0; i < unidades.length; i++) {
    if (limpa.endsWith(unidades[i])) {
      const numero = limpa.slice(0, -unidades[i].length);
      if (numero !== "" && !isNaN(Number(numero))) {
        span.classList.add("token-number");
        return;
      }
    }
  }

  // 9. SELETOR CSS: .linha  #editor
  if (palavra.length > 1 && (palavra.startsWith(".") || palavra.startsWith("#"))) {
    span.classList.add("token-selector");
    return;
  }

  // [ALT-DECL] PHP: palavra que começa com $ é variável
  if (limpa.length > 1 && limpa.startsWith("$")) {
    const m = /^\$[A-Za-z_][A-Za-z0-9_]*/.exec(limpa);
    if (m) {
      span.classList.add("token-variable");
      return;
    }
  }

  // [ALT] anotações: @Override, @Test, @Autowired, etc.
  if (limpa.length > 1 && limpa.startsWith("@")) {
    const m = /^@[A-Za-z_][A-Za-z0-9_.]*/.exec(limpa);
    if (m && m[0].length === limpa.length) {
      span.classList.add("token-annotation");
      return;
    }
  }

  // 10. PALAVRAS DO ARRAY
  let tipoEncontrado = "text";

  for (let i = 0; i < PALAVRAS_CHAVE.length; i++) {
    if (PALAVRAS_CHAVE[i].name === limpa) {
      tipoEncontrado = PALAVRAS_CHAVE[i].type;
      break;
    }
  }

  span.classList.add("token-" + tipoEncontrado);
}

// =========================================================================
// RE-NUMERAÇÃO DAS LINHAS
// =========================================================================
function recalcularNumeracaoDasLinhas() {
  const linhasArray = editor.querySelectorAll(".linha"); // [WC] (era document.querySelectorAll)
  let n = janelaLinhaIni + 1; // [VIRT] alteração A (era: let n = 1;)

  for (let i = 0; i < linhasArray.length; i++) {
    linhasArray[i].querySelector(".numero-linha").innerText = n;
    n = n + 1;
  }

  linhaContador = n;
}

// =========================================================================
// AUXILIAR DE TELA
// =========================================================================
function moverCursorPara(span, indiceNoArray) {
  span.focus();

  const walker = document.createTreeWalker(span, NodeFilter.SHOW_TEXT);
  let noDeTexto = walker.nextNode();
  let restante = Math.max(0, indiceNoArray);
  let ultimoNo = null;
  let posicaoSegura = 0;

  while (noDeTexto) {
    ultimoNo = noDeTexto;
    if (restante <= noDeTexto.length) {
      posicaoSegura = restante;
      break;
    }
    restante -= noDeTexto.length;
    noDeTexto = walker.nextNode();
  }

  if (!noDeTexto) {
    if (ultimoNo) {
      noDeTexto = ultimoNo;
      posicaoSegura = ultimoNo.length;
    } else {
      noDeTexto = document.createTextNode("");
      span.appendChild(noDeTexto);
    }
  }

  const sel = window.getSelection();
  const range = document.createRange();
  range.setStart(noDeTexto, posicaoSegura);
  range.collapse(true);

  sel.removeAllRanges();
  sel.addRange(range);
}

function atualizarIndiceDoCursor() {
  const sel = window.getSelection();

  if (sel.rangeCount === 0) {
    indiceDoCursorGlobal = 0;
    return;
  }

  indiceDoCursorGlobal = sel.getRangeAt(0).startOffset;
}

// =========================================================================
// CRIAÇÃO DE LINHAS
// =========================================================================
function criarNovaLinha(textoInicial) {
  const divLinha = document.createElement("div");
  divLinha.className = "linha";
  divLinha.id = "L" + linhaContador;

  const divNumero = document.createElement("div");
  divNumero.className = "numero-linha";
  divNumero.innerText = linhaContador;

  const divConteudo = document.createElement("div");
  divConteudo.className = "conteudo-linha";

  contadorSpan = contadorSpan + 1;
  const spanInicial = document.createElement("span");
  spanInicial.contentEditable = "true";
  spanInicial.id = "s" + contadorSpan;
  spanInicial.innerText = textoInicial;

  escutarSpan(spanInicial);
  destacarSintaxeDoSpan(spanInicial);

  divConteudo.appendChild(spanInicial);
  divLinha.appendChild(divNumero);
  divLinha.appendChild(divConteudo);


  linhaCriadaGlobal = divLinha;
  spanCriadoGlobal = spanInicial;
}

// =========================================================================
// PROCESSAMENTO DO ENTER
// =========================================================================
function processarEnter(span) {
  atualizarIndiceDoCursor();

  const letras = [...span.innerText];
  let esquerda = letras.slice(0, indiceDoCursorGlobal).join("").trim();

  // Se o utilizador escreveu exatamente o nosso gatilho de cores
  if (esquerda === "??hexxx???") {
    abrirSeletorDeCores((hexColor) => {
      if (!hexColor) {
        // Se cancelou, limpa o gatilho
        span.innerText = "";
        destacarSintaxeDoSpan(span);
        moverCursorPara(span, 0);
        return;
      }


      
      aplicarSwatchHex(span, hexColor);

      // Cria um novo span vazio a seguir para o utilizador continuar a escrever na mesma linha
      contadorSpan++;
      const proximoSpan = document.createElement("span");
      proximoSpan.contentEditable = "true";
      proximoSpan.id = "s" + contadorSpan;
      proximoSpan.innerText = "";
      span.after(proximoSpan);
      escutarSpan(proximoSpan);
      moverCursorPara(proximoSpan, 0);
    });
    
    return; // Interrompe o Enter normal
  }

  // --- O RESTO DO TEU ENTER NORMAL (JFSF_XC, etc.) ---
  let esquerdaOriginal = letras.slice(0, indiceDoCursorGlobal).join("");
  const direita = letras.slice(indiceDoCursorGlobal).join("");

  JFSF_XC(esquerdaOriginal);

  if (avancar === 1) {
    esquerdaOriginal = freshTag;
    avancar = 0;
  }

  span.innerText = esquerdaOriginal;
  destacarSintaxeDoSpan(span);
  dividirEmFilhos(span);

  const linhaAtual = span.closest(".linha");
  const irmaosDaDireita = [];
  let proximo = span.nextElementSibling;
  while (proximo) {
    irmaosDaDireita.push(proximo);
    proximo = proximo.nextElementSibling;
  }

  criarNovaLinha(direita);
  linhaAtual.after(linhaCriadaGlobal);

  const conteudoNovo = linhaCriadaGlobal.querySelector(".conteudo-linha");
  for (let i = 0; i < irmaosDaDireita.length; i++) {
    conteudoNovo.appendChild(irmaosDaDireita[i]);
  }

  recalcularNumeracaoDasLinhas();
  moverCursorPara(spanCriadoGlobal, 0);
  recolorirTudo();
}

/*
==========================================================================
POPUP DE SELEÇÃO DE CORES (HEX)
==========================================================================

O utilizador escreve "??hexxxx???" e pressiona Enter. O editor abre um popup com um seletor de cores nativo. Quando o utilizador escolhe uma cor e clica em OK, o editor insere o valor HEX no span atual e adiciona um swatch de cor ao lado.

*/

function abrirSeletorDeCores(callback) {
  // Cria o container do popup
  const popup = document.createElement("div");
  popup.style.cssText = `
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background: #1e293b;
    border: 2px solid #334155;
    padding: 20px;
    border-radius: 8px;
    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.7);
    z-index: 99999;
    display: flex;
    flex-direction: column;
    gap: 12px;
    font-family: monospace;
    color: #f8fafc;
  `;

  popup.innerHTML = `
    <label style="font-size: 1.8vh; font-weight: bold;">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; HEX &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</label>
    <input type="color" id="native-color-picker" value="#38bdf8" style="width: 100%; height: 5vh; cursor: pointer; background: none; border: 1px solid #334155; border-radius: 4px;">
    <div style="display: flex; justify-content: flex-end; gap: 8px; margin-top: 5px;">
      <button id="btn-cancel" style="padding: 6px 12px; background: #334155; color: #fff; border: none; border-radius: 4px; cursor: pointer; font-family: monospace;">x</button>
      <button id="btn-ok" style="padding: 6px 12px; background: #38bdf8; color: #0f172a; font-weight: bold; border: none; border-radius: 4px; cursor: pointer; font-family: monospace;">OK</button>
    </div>
  `;

  document.body.appendChild(popup);

  const inputColor = popup.querySelector("#native-color-picker");
  const btnOk = popup.querySelector("#btn-ok");
  const btnCancel = popup.querySelector("#btn-cancel");

  // Foco automático no input para agilizar
  inputColor.focus();

  btnOk.addEventListener("click", () => {
    const corEscolhida = inputColor.value;
    popup.remove();
    callback(corEscolhida); // Devolve o HEX puro diretamente ao editor!
  });

  btnCancel.addEventListener("click", () => {
    popup.remove();
    callback(null);
  });
}
// =========================================================================
// LISTENERS DO SPAN
// =========================================================================
function escutarSpan(span) {

span.addEventListener("focus", () => {
  if (!span.firstElementChild) return;   

  const sel = window.getSelection();
  let pos = span.textContent.length;

  if (sel.rangeCount && span.contains(sel.anchorNode)) {
    const r = document.createRange();
    r.selectNodeContents(span);
    r.setEnd(sel.anchorNode, sel.anchorOffset);
    pos = r.toString().length;
  }

  if (span.dataset.isColorToken === "true" || span.querySelector(".color-swatch")) {
    moverCursorPara(span, pos);
    return;
  }

  span.textContent = span.textContent;
  delete span.dataset.tag;
  recolorirTudo();
  moverCursorPara(span, pos);
});

  // [ALT] quando o cursor sai do span (clique do mouse, etc.), divide-o em cores por partes
  span.addEventListener("blur", () => {
    if (modoSelecao) return;
    if (!document.hasFocus()) return;   // trocar de janela não conta como sair do span
    if (!span.isConnected) return;      // span já removido
    dividirEmFilhos(span);
  });

  span.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      processarEnter(span);
    }
  });

  span.addEventListener("beforeinput", (e) => {
    atualizarIndiceDoCursor();

    const letras = [...span.innerText];

    // CASO 1: ENTER
    if (e.inputType === "insertLineBreak" || e.data === "\n") {
      e.preventDefault();
      processarEnter(span);
      return;
    }

    // CASO 2: ESPAÇO
    if (e.data === " ") {
      e.preventDefault();

      let esquerda = letras.slice(0, indiceDoCursorGlobal).join("");
      const direita = letras.slice(indiceDoCursorGlobal).join("");

    console.log("ANTES XC", esquerda);

JFSF_XC(esquerda);

console.log("DEPOIS XC", freshTag, avancar);
      if (avancar === 1) {
        esquerda = freshTag;
        avancar = 0;
      }

      span.innerText = esquerda;
      destacarSintaxeDoSpan(span);

      contadorSpan = contadorSpan + 1;
      const novoSpan = document.createElement("span");
      novoSpan.contentEditable = "true";
      novoSpan.id = "s" + contadorSpan;
      novoSpan.innerText = direita;

      span.after(novoSpan);
      escutarSpan(novoSpan);
      destacarSintaxeDoSpan(novoSpan);
      recolorirTudo();
      dividirEmFilhos(span);

      moverCursorPara(novoSpan, 0);
      recolorirTudo();
    }
    

          // CASO 3: BACKSPACE NO ÍNDICE 0
    if (e.inputType === "deleteContentBackward" && indiceDoCursorGlobal === 0) {
      e.preventDefault();

      const spanAnterior = span.previousElementSibling;

      if (spanAnterior && spanAnterior.tagName === "SPAN") {
        const letrasAnteriores = [...spanAnterior.innerText];
        const pontoDeJuncao = letrasAnteriores.length;

        spanAnterior.innerText = spanAnterior.innerText + span.innerText;
        delete spanAnterior.dataset.tag;   // [ALT] linha nova
        span.remove();

        moverCursorPara(spanAnterior, pontoDeJuncao);
        recolorirTudo();
        return;
      }

      if (!spanAnterior) {
        const linhaAtual = span.closest(".linha");
        const linhaAnterior = linhaVizinha(linhaAtual, -1); // [VIRT] alteração F (era: linhaAtual.previousElementSibling)

        if (linhaAnterior && linhaAnterior.classList.contains("linha")) {
          const conteudoLinhaAnterior = linhaAnterior.querySelector(".conteudo-linha");
          const conteudoLinhaAtual = linhaAtual.querySelector(".conteudo-linha");

          const ultimoSpanLinhaAnterior = conteudoLinhaAnterior.lastElementChild;
          const pontoDeJuncao = ultimoSpanLinhaAnterior.innerText.length;

          ultimoSpanLinhaAnterior.innerText = ultimoSpanLinhaAnterior.innerText + span.innerText;
          delete ultimoSpanLinhaAnterior.dataset.tag;   // [ALT] linha nova

          const spansRestantes = [...conteudoLinhaAtual.querySelectorAll("span")];
          span.remove();

          for (let i = 1; i < spansRestantes.length; i++) {
            conteudoLinhaAnterior.appendChild(spansRestantes[i]);
          }

          linhaAtual.remove();

          recalcularNumeracaoDasLinhas();

          moverCursorPara(ultimoSpanLinhaAnterior, pontoDeJuncao);
          recolorirTudo();
        }
      }
    }
  });

  span.addEventListener("input", () => {
    atualizarSwatchHex(span);
    recolorirTudo();
  });
}

/*
==========================================================
FUNCAO XC PARA DEFINICAO DE ATALHOS
===========================================================
*/


let quantidade = 1;
let repeticao = 0;
let aviso = 0;
let freshTag = "";
let newTag = null;
let alphabetIndex = 0;
let alphabetIndexA = 0;
let number = 1;
let numberEnd = quantidade;
let avancar = 0;

function JFSF_XC(codigo) {

    quantidade = 1;
    repeticao = 0;
    aviso = 0;
    freshTag = "";
    newTag = null;
    alphabetIndex = 0;
    alphabetIndexA = 0;
    number = 1;
    numberEnd = quantidade;


    let partes = codigo.split(".");

    if (partes[0] != "xc?") return;

    let ordens = [];
    avancar = 1;

    freshTag = "";


    /* =========================
       PARSER
       ========================= */

for ( let i = 1; i < partes.length; i++ ) {

    if (partes[i].startsWith("tg:")) {
           let tagName = partes[i].split(":")[1];

    ordens.push({
                type: "element",
                value: tagName
            });

            continue;
        }


        if (!isNaN(Number(partes[i]))) {

            quantidade = Number(partes[i]);

            ordens.push({
                type: "repeat",
                value: quantidade
            });

            continue;
        }


if (partes[i].startsWith("atr:")) {
let atributo = partes[i].split(":")[1];
atributo = atributo.split("-");
let nomeAtributo = atributo[0];
let valor = atributo[1];

if (valor.includes(",")) {

ordens.push({
            type: "attribute",
            name: nomeAtributo,
            value: valor.split(","),
            mode: "list"
                });

                continue;
            }


if (valor.includes("+")) {

let partesValor = valor.split("+");

ordens.push({
            type: "attribute",
            name: nomeAtributo,
            value: partesValor[0],
            generator: partesValor[1],
            mode: "generator"
                });

                continue;
            }


            ordens.push({
                type: "attribute",
                name: nomeAtributo,
                value: valor,
                mode: "normal"
            });
        }
    }


    /* =========================
       EXECUTOR
       ========================= */

    for ( let i = 0; i < ordens.length || repeticao < quantidade; i++) {

        /* =====================
           SEGUNDA FASE
           ===================== */

if (aviso == 1) {
let elemento = newTag.cloneNode(true);

for ( let n = 0; n < ordens.length; n++) {
   
if (ordens[n].mode === "list") {
    let lista = ordens[n].value;
    let currentAtrName = lista[repeticao];
    elemento.setAttribute(ordens[n].name, currentAtrName);
}

if (ordens[n].generator === "abc(grow)") {
let alphabet = "abcdefghijklmnopqrstuvwxyz";
    alphabet = alphabet.split("");


let currentAtrName = ordens[n].value + alphabet[alphabetIndex];
elemento.setAttribute(ordens[n].name, currentAtrName);
alphabetIndex++;
}

if (ordens[n].generator === "ABC(grow)") {
let alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    alphabet = alphabet.split("");


let currentAtrName = ordens[n].value + alphabet[alphabetIndexA];
elemento.setAttribute(ordens[n].name, currentAtrName);
alphabetIndexA++;
}

if (ordens[n].generator === "abc(fromEnd)") {
let alphabet = "abcdefghijklmnopqrstuvwxyz";
    alphabet = alphabet.split("").reverse();


let currentAtrName = ordens[n].value + alphabet[alphabetIndex];
elemento.setAttribute(ordens[n].name, currentAtrName);
alphabetIndex++;
}

if (ordens[n].generator === "ABC(fromEnd)") {
let alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    alphabet = alphabet.split("").reverse();


let currentAtrName = ordens[n].value + alphabet[alphabetIndexA];
elemento.setAttribute(ordens[n].name, currentAtrName);
alphabetIndexA++;
            }

if (ordens[n].generator === "num(grow)") {
let currentAtrName = ordens[n].value + number;
elemento.setAttribute(ordens[n].name, currentAtrName);
number++;
}

if (ordens[n].generator === "num(fromEnd)") {
let currentAtrName = ordens[n].value + numberEnd;
elemento.setAttribute(ordens[n].name, currentAtrName);
numberEnd--;
}
            
        }
freshTag += elemento.outerHTML;
repeticao++;

if (repeticao >= quantidade) return;
continue;
    }


        /* =====================
           PRIMEIRA FASE
           ===================== */

        


if (ordens[i].type == "element") {
    newTag = document.createElement(ordens[i].value);
    if ( ordens.length == 1 ) {
        freshTag += newTag.outerHTML;
        return;
    }
}


if (ordens[i].type == "attribute") {
if (ordens[i].mode == "normal") {
        newTag.setAttribute(ordens[i].name, ordens[i].value);
    }
   
    if (ordens[i].mode == "list") {
        newTag.setAttribute(ordens[i].name, ordens[i].value[0] || "");
    }
}

if(ordens[i].type == "repeat") {
    quantidade = ordens[i].value;
    numberEnd = quantidade;
}
if (i >= ordens.length - 1) aviso = 1;
}
}

/* ==================================================================
   FUNCAO PARA SEPARAR EM PARTES (PALAVRAS, SÍMBOLOS, STRINGS)
   ==================================================================
*/

const SEPARADORES = "()[]{};,.:=+*/!&|<>";

function separarEmPartes(texto) {
  const partes = [];
  let atual = "";
  let aspas = "";

  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];

    // dentro de uma string: junta tudo até fechar
    if (aspas !== "") {
      atual += c;
      if (c === aspas) {
        partes.push(atual);
        atual = "";
        aspas = "";
      }
      continue;
    }

    // abre string
    if (c === '"' || c === "'") {
      if (atual !== "") partes.push(atual);
      atual = c;
      aspas = c;
      continue;
    }

    if (SEPARADORES.includes(c)) {

      // ponto no começo (.linha) ou entre números (3.14) não separa
      if (c === ".") {
        const ant = texto[i - 1];
        const prox = texto[i + 1];
        const noComeco = (i === 0);
        const entreNumeros = ant !== undefined && prox !== undefined &&
                             "0123456789".includes(ant) && "0123456789".includes(prox);
        if (noComeco || entreNumeros) {
          atual += c;
          continue;
        }
      }

      if (atual !== "") partes.push(atual);
      partes.push(c);
      atual = "";
      continue;
    }

    atual += c;
  }

  if (atual !== "") partes.push(atual);
  return partes;
}

function dividirEmFilhos(span) {

  if (span.dataset.isColorToken === "true") return;
  // [ALT-DECL] o span foi "fechado": se for o nome de uma declaração, regista-o antes de dividir
  const ant = span.previousElementSibling;
  if (ant && !span.classList.contains("token-comment") &&
      registrarDeclaracao(ant.textContent, span) && !span.firstElementChild) {
    destacarSintaxeDoSpan(span);
  }

  if (span.dataset.tag === "1") return;
  if (span.classList.contains("token-string") || span.classList.contains("token-tag") ||
      span.classList.contains("token-comment")) return;   // [ALT] token-comment acrescentado

  const texto = span.textContent;

  const hex = texto.trim();
  if (corHexValida(hex)) {
    aplicarSwatchHex(span, hex);
    return;
  }

  // não divide tags (inclusive o resultado do xc?) nem comentários
  if (texto.startsWith("<")) return;
  if (temAberturaDeTag(texto)) return;   // [ALT] span com tag no meio: quem pinta é recolorirLinha
  if (!emShellSemComentariosC() && (texto.startsWith("//") || texto.startsWith("/*"))) return;

  const partes = separarEmPartes(texto);

  if (partes.length <= 1) return;   // nada para separar, mantém a cor do span

  span.className = "";              // o pai deixa de ter cor própria
  span.textContent = "";

  for (let i = 0; i < partes.length; i++) {
    const filho = document.createElement("span");
    filho.textContent = partes[i];
    if (corHexValida(partes[i])) aplicarSwatchHex(filho, partes[i]);
    else destacarSintaxeDoSpan(filho);   // mesmo filtro de cores de sempre
    span.appendChild(filho);
  }
}

/*=======================================================================
FUNÇÃO PARA PINTAR TAGS EM SPANS FILHOS, MANTENDO O ESTADO DE ASPAS E TAGS
=======================================================================*/


function adicionarPedaco(pedacos, texto, classe) {
  const ultimo = pedacos[pedacos.length - 1];
  if (ultimo && ultimo.classe === classe) {
    ultimo.texto += texto;
    return;
  }
  pedacos.push({ texto: texto, classe: classe });
}

function pintarTagEmFilhos(s, texto, emTag, aspas) {
  const pedacos = [];
  let aposAbertura = false;   // true logo depois de "<" ou "</" (nome da tag)

  for (let k = 0; k < texto.length; k++) {
    const c = texto[k];

    // dentro de um valor entre aspas
    if (aspas !== "") {
      adicionarPedaco(pedacos, c, "token-string");
      if (c === aspas) aspas = "";
      continue;
    }

    // fora de tag
    if (!emTag) {
      if (c === "<" && k + 1 < texto.length && texto[k + 1] !== "=" && texto[k + 1] !== " ") {
        emTag = true;
        aposAbertura = true;
        adicionarPedaco(pedacos, c, "token-tag");
      } else {
        adicionarPedaco(pedacos, c, "token-text");
      }
      continue;
    }

    // dentro de tag
    if (c === '"' || c === "'") {
      aspas = c;
      aposAbertura = false;
      adicionarPedaco(pedacos, c, "token-string");
      continue;
    }
    if (c === ">") {
      emTag = false;
      aposAbertura = false;
      adicionarPedaco(pedacos, c, "token-tag");
      continue;
    }
    if (c === "=") {
      aposAbertura = false;
      adicionarPedaco(pedacos, c, "token-punctuation");
      continue;
    }
    if (c === "<") {
      aposAbertura = true;
      adicionarPedaco(pedacos, c, "token-tag");
      continue;
    }
    if (c === "/") {
      adicionarPedaco(pedacos, c, "token-tag");
      continue;
    }
    if (c === " ") {
      aposAbertura = false;
      adicionarPedaco(pedacos, c, "token-tag");
      continue;
    }

    // letra: nome da tag (logo após "<") ou nome de atributo
    adicionarPedaco(pedacos, c, aposAbertura ? "token-tag" : "token-attribute");
  }

  s.className = "";
  s.textContent = "";

  for (let i = 0; i < pedacos.length; i++) {
    const filho = document.createElement("span");
    filho.textContent = pedacos[i].texto;
    filho.className = pedacos[i].classe;
    s.appendChild(filho);
  }

  s.dataset.tag = "1";   // marca que este span tem filhos de tag
}

// [ALT] true se em texto[k] abre uma tag: "<" no início do span, "</x" em qualquer sítio,
// ou "<x" depois de algo que não seja identificador (assim "i<n" e "a<b" não contam)
function abreTag(texto, k) {
  if (texto[k] !== "<" || k + 1 >= texto.length) return false;
  const p = texto[k + 1];
  if (ehSequenciaNaoTag(texto, k)) return false;
  if (k === 0) return p !== "=";
  if (p === "/") return /[A-Za-z]/.test(texto[k + 2] || "");
  return /[A-Za-z!]/.test(p) && !/[A-Za-z0-9_$)\]]/.test(texto[k - 1]);
}

function temAberturaDeTag(texto) {
  for (let k = 0; k < texto.length; k++) {
    if (abreTag(texto, k)) return true;
  }
  return false;
}

/*
=======================================================================
[ALT] SEGMENTAR UM SPAN EM PEDAÇOS: comentário / string / normal
(mesma lógica do avancarEstado, mas devolve os pedaços)
=======================================================================
*/
function segmentarComentarios(texto, e) {
  const pedacos = [];
  const emShell = emShellSemComentariosC();
  let emTag = e.emTag;
  let aspas = e.aspas;
  let bloco = emShell ? false : !!e.bloco;   // em Shell não há /* ... */
  let linhaCom = !!e.linhaCom;

  function add(t, tipo) {
    const u = pedacos[pedacos.length - 1];
    if (u && u.tipo === tipo) u.texto += t;
    else pedacos.push({ texto: t, tipo: tipo });
  }

  if (texto === "#" && aspas === "" && !bloco && !linhaCom && !emTag) {
    add("#", "comentario");
    return { pedacos: pedacos, estado: { emTag: emTag, aspas: aspas, bloco: bloco, linhaCom: true } };
  }

  for (let k = 0; k < texto.length; k++) {
    const c = texto[k];

    if (bloco) {
      if (c === "*" && texto[k + 1] === "/") { add("*/", "comentario"); k++; bloco = false; }
      else add(c, "comentario");
      continue;
    }
    if (linhaCom) { add(c, "comentario"); continue; }

    if (aspas !== "") {
      add(c, "string");
      if (c === aspas) aspas = "";
      continue;
    }

    if (c === '"' || c === "'") {
      const podeAbrir = emTag || k === 0 || "(=,[{:+".includes(texto[k - 1]);
      if (podeAbrir) { aspas = c; add(c, "string"); }
      else add(c, "normal");
      continue;
    }

    if (!emShell && !emTag && c === "/") {
      if (texto[k + 1] === "/" && texto[k - 1] !== ":") { linhaCom = true; add(c, "comentario"); continue; }
      if (texto[k + 1] === "*") { bloco = true; add("/*", "comentario"); k++; continue; }
    }

    if (abreTag(texto, k)) emTag = true;   // [ALT]
    if (c === ">") emTag = false;
    add(c, "normal");
  }

  return { pedacos: pedacos, estado: { emTag: emTag, aspas: aspas, bloco: bloco, linhaCom: linhaCom } };
}

// [ALT] pinta um span misto (ex.: miguel("sol") ou x=1;//texto) com filhos
function pintarMistoEmFilhos(s, pedacos) {
  s.className = "";
  s.textContent = "";

  for (let i = 0; i < pedacos.length; i++) {
    const p = pedacos[i];

    if (p.tipo === "comentario" || p.tipo === "string") {
      const filho = document.createElement("span");
      filho.textContent = p.texto;
      filho.className = (p.tipo === "comentario") ? "token-comment" : "token-string";
      s.appendChild(filho);
    } else {
      const partes = separarEmPartes(p.texto);
      for (let j = 0; j < partes.length; j++) {
        const filho = document.createElement("span");
        filho.textContent = partes[j];
        destacarSintaxeDoSpan(filho);
        s.appendChild(filho);
      }
    }
  }

  s.dataset.tag = "1";
}

/*
=======================================================================
FUNÇÃO PARA RECOLORIR TODA A LINHA, MANTENDO O ESTADO DE ASPAS E TAGS
=======================================================================
*/

function recolorirLinha(linha, estado) {
  const spans = linha.querySelectorAll(".conteudo-linha > span");
  let emTag = estado.emTag;
  let aspas = estado.aspas;
  let bloco = !!estado.bloco;   // [ALT] comentário /* */ vindo de linhas anteriores
  let linhaCom = false;         // [ALT] comentário de linha recomeça em cada linha

  for (let i = 0; i < spans.length; i++) {
    const s = spans[i];
    if (s.dataset.isColorToken === "true") continue;
    const texto = s.textContent;

    const estavaEmTag = emTag;
    const estavaEmString = aspas !== "";
    const aspasInicial = aspas;
    const focado = (s === document.activeElement);

    // [ALT-DECL] se o span anterior é "const", "function", "int"... regista o nome
    if (!focado && i > 0 && !linhaCom && !bloco && !estavaEmString) {
      registrarDeclaracao(spans[i - 1].textContent, s);
    }

    // [ALT] atualiza o estado e divide o texto em pedaços (comentário/string/normal)
    const seg = segmentarComentarios(texto, { emTag: emTag, aspas: aspas, bloco: bloco, linhaCom: linhaCom });
    emTag = seg.estado.emTag;
    aspas = seg.estado.aspas;
    bloco = seg.estado.bloco;
    linhaCom = seg.estado.linhaCom;

    const pedacos = seg.pedacos;
    const temComentario = pedacos.some((p) => p.tipo === "comentario");
    const temString = pedacos.some((p) => p.tipo === "string");

    // [ALT] comentário: span todo comentário, ou misto (só quando o cursor não está nele)
    if (temComentario) {
      if (pedacos.length === 1) {
        if (s.firstElementChild) s.textContent = texto;
        delete s.dataset.tag;
        s.className = "token-comment";
        continue;
      }
      if (!focado) {
        pintarMistoEmFilhos(s, pedacos);
        continue;
      }
    }

    const ehTag = estavaEmTag || (!estavaEmString && temAberturaDeTag(texto));   // [ALT]

    // tag com cores separadas (só quando o cursor não está neste span)
    if (ehTag && !focado) {
      pintarTagEmFilhos(s, texto, estavaEmTag, aspasInicial);
      continue;
    }

    // [ALT] string misturada com outro texto: miguel("sol")  ("olá mundo")  sol")
    if (!ehTag && !focado && temString && pedacos.length > 1) {
      pintarMistoEmFilhos(s, pedacos);
      continue;
    }

    // decide a classe pelo estado em que o span COMEÇOU
    let classe = "";
    if (estavaEmString) classe = "token-string";
    else if (ehTag) classe = "token-tag";
    else if (aspas !== "" && (texto.startsWith('"') || texto.startsWith("'"))) classe = "token-string";

    if (classe !== "") {
      if (s.firstElementChild) s.textContent = texto;   // achata se estava dividido
      delete s.dataset.tag;
      s.className = classe;
    }
    else {
      if (s.dataset.tag === "1") {                      // deixou de ser tag
        s.textContent = texto;
        delete s.dataset.tag;
      }
      if (!s.firstElementChild) {
        destacarSintaxeDoSpan(s);
        if (!focado) dividirEmFilhos(s);   // [ALT] span sem cursor: pinta parênteses, pontos, etc.
      }
    }
  }

  return { emTag: emTag, aspas: aspas, bloco: bloco, linhaCom: false };
}

function recolorirTudo() {
  agendarSnap(); // [VIRT2] guarda um estado para o Ctrl+Z quando o utilizador pára de escrever

  // [VIRT] alteração B: no modo virtual só se recolorem as sections da janela
  if (modoVirtual) {
    recolorirJanela();
    quebradelinhawrap();
    return;
  }

  const linhas = editor.querySelectorAll(".linha"); // [WC] (era document.querySelectorAll)
  let estado = { emTag: false, aspas: "" };

  for (let i = 0; i < linhas.length; i++) {
    estado = recolorirLinha(linhas[i], estado);
  }

  quebradelinhawrap();
}

// =========================================================================
// [VIRT] SECTIONS: ESTADO DE COR, ALTURAS E VIZINHOS
// =========================================================================

// mesma lógica de estado do recolorirLinha, mas só sobre texto (sem pintar nada)
function avancarEstado(texto, e) {
  const emShell = emShellSemComentariosC();
  let emTag = e.emTag;
  let aspas = e.aspas;
  let bloco = emShell ? false : !!e.bloco;   // em Shell não há /* ... */
  let linhaCom = !!e.linhaCom;  // dentro de // ... ou #

  if (texto === "#" && aspas === "" && !bloco && !linhaCom && !emTag) {
    return { emTag: emTag, aspas: aspas, bloco: bloco, linhaCom: true };
  }

  for (let k = 0; k < texto.length; k++) {
    const c = texto[k];

    if (bloco) {
      if (c === "*" && texto[k + 1] === "/") { bloco = false; k++; }
      continue;
    }
    if (linhaCom) break;

    if (aspas !== "") {
      if (c === aspas) aspas = "";
      continue;
    }

    if (c === '"' || c === "'") {
      const podeAbrir = emTag || k === 0 || "(=,[{:+".includes(texto[k - 1]);
      if (podeAbrir) aspas = c;
      continue;
    }

    if (!emShell && !emTag && c === "/") {
      if (texto[k + 1] === "/" && texto[k - 1] !== ":") { linhaCom = true; break; }
      if (texto[k + 1] === "*") { bloco = true; k++; continue; }
    }

    if (abreTag(texto, k)) emTag = true;   // [ALT]
    if (c === ">") emTag = false;
  }

  return { emTag: emTag, aspas: aspas, bloco: bloco, linhaCom: linhaCom };
}

// quantas linhas tem uma section (viva: conta os filhos; crua: conta o texto)
function nLinhasSec(sec) {
  return sec.el ? sec.el.children.length : sec.texto.length;
}

function somarLinhas(de, ate) {
  let t = 0;
  for (let i = de; i < ate; i++) t += nLinhasSec(sections[i]);
  return t;
}

// estado {emTag, aspas, bloco} no fim de uma section, sem tocar no DOM
function estadoFimDaSection(sec, estado) {
  if (sec.el) {
    const linhas = sec.el.children;
    for (let i = 0; i < linhas.length; i++) {
      estado = { emTag: estado.emTag, aspas: estado.aspas, bloco: estado.bloco, linhaCom: false }; // [ALT]
      const spans = linhas[i].querySelector(".conteudo-linha").children;
      for (let j = 0; j < spans.length; j++) estado = avancarEstado(spans[j].textContent, estado);
    }
  } else {
    for (let i = 0; i < sec.texto.length; i++) {
      estado = { emTag: estado.emTag, aspas: estado.aspas, bloco: estado.bloco, linhaCom: false }; // [ALT]
      for (let j = 0; j < sec.texto[i].length; j++) estado = avancarEstado(sec.texto[i][j], estado);
    }
  }
  return estado;
}

// recalcula o estadoIni de todas as sections a partir de "de"
function percorrerEstados(de) {
  let estado = (de === 0) ? { emTag: false, aspas: "" } : sections[de].estadoIni;
  for (let s = de; s < sections.length; s++) {
    sections[s].estadoIni = estado;
    estado = estadoFimDaSection(sections[s], estado);
  }
}

// atualiza o estadoIni das sections da janela e da seguinte (depois de edições)
function propagarEstados() {
  const fim = Math.min(sections.length, janelaIni + JANELA);
  let estado = sections[janelaIni].estadoIni;
  for (let s = janelaIni; s < fim; s++) {
    sections[s].estadoIni = estado;
    estado = estadoFimDaSection(sections[s], estado);
  }
  if (fim < sections.length) sections[fim].estadoIni = estado;
}

function recolorirSection(sec, estado) {
  const linhas = sec.el.children;
  for (let i = 0; i < linhas.length; i++) estado = recolorirLinha(linhas[i], estado);
  return estado;
}

function recolorirJanela() {
  if (sections.length === 0) return;
  const fim = Math.min(sections.length, janelaIni + JANELA);
  let estado = sections[janelaIni].estadoIni;
  for (let s = janelaIni; s < fim; s++) {
    sections[s].estadoIni = estado;
    estado = recolorirSection(sections[s], estado);
  }
  if (fim < sections.length) sections[fim].estadoIni = estado;
}

// vizinho de uma linha (-1 anterior, +1 seguinte), atravessando o limite entre sections
function linhaVizinha(linha, dir) {
  const v = (dir < 0) ? linha.previousElementSibling : linha.nextElementSibling;
  if (v) return v.classList.contains("linha") ? v : null;

  const sec = linha.parentElement;
  if (!sec || !sec.classList.contains("section")) return null;

  let s = (dir < 0) ? sec.previousElementSibling : sec.nextElementSibling;
  while (s && s.classList.contains("section")) {
    const f = (dir < 0) ? s.lastElementChild : s.firstElementChild;
    if (f) return f;
    s = (dir < 0) ? s.previousElementSibling : s.nextElementSibling;
  }
  return null;
}

// =========================================================================
// [VIRT2] TEXTO COMPLETO, LIMPEZA TOTAL E DESFAZER/REFAZER (codigoAntigo)
// =========================================================================

// texto de TODO o editor, lido do array sections (ou do DOM, se ainda não for virtual)
// formato igual ao do paste: spans separados por espaço, linhas por \n
function textoCompleto() {
  const linhas = [];
  const lerLinha = (l) =>
    [...l.querySelector(".conteudo-linha").children].map((s) => s.textContent).join(" ");

  if (modoVirtual) {
    for (const sec of sections) {
      if (sec.el) {
        for (const l of sec.el.children) linhas.push(lerLinha(l));
      } else {
        for (const t of sec.texto) linhas.push(t.join(" "));
      }
    }
  } else {
    for (const l of editor.querySelectorAll(".linha")) linhas.push(lerLinha(l));
  }

  return linhas.join("\n");
}

// volta ao editor vazio, como no arranque
function limparEditor() {
  sections = [];
  modoVirtual = false;
  modoSelecao = false;
  selecionouTudo = false;
  editor.classList.remove("virtual");
  janelaIni = 0;
  janelaLinhaIni = 0;
  linhaContador = 1;

  editor.textContent = "";
  editor.scrollTop = 0;
  criarNovaLinha("");
  editor.appendChild(linhaCriadaGlobal);
  recalcularNumeracaoDasLinhas();
  quebradelinhawrap();
  moverCursorPara(spanCriadoGlobal, 0);
}

// guarda o estado atual em codigoAntigo (só se mudou)
function snap() {
  if (restaurando) return;
  clearTimeout(timerSnap);

  const t = textoCompleto();
  if (codigoAntigo[codigoAntigo.length - 1] === t) return;

  codigoAntigo.push(t);
  if (codigoAntigo.length > MAX_UNDO) codigoAntigo.shift();
  codigoNovo = [];

  host.dispatchEvent(new CustomEvent("jfsf:alterado", { bubbles: true })); // [WC]
}

// guarda o estado quando o utilizador pára de escrever (600 ms)
function agendarSnap() {
  if (restaurando) return;
  clearTimeout(timerSnap);
  timerSnap = setTimeout(snap, 600);
}

function snapAntes()  { snap(); }   // fixa o que havia antes de uma ação grande
function snapDepois() { snap(); }   // fixa o resultado da ação grande

// recria o editor a partir de um texto (reutiliza o paste: normal ou virtual)
function restaurar(texto) {
  restaurando = true;
  limparEditor();
  if (texto !== "") colarTexto(spanCriadoGlobal, texto);
  restaurando = false;
}

function desfazer() {
  snap();
  if (codigoAntigo.length < 2) return;
  codigoNovo.push(codigoAntigo.pop());
  restaurar(codigoAntigo[codigoAntigo.length - 1]);
  host.dispatchEvent(new CustomEvent("jfsf:alterado", { bubbles: true }));   // [WC]
}

function refazer() {
  if (codigoNovo.length === 0) return;
  const t = codigoNovo.pop();
  codigoAntigo.push(t);
  restaurar(t);
  host.dispatchEvent(new CustomEvent("jfsf:alterado", { bubbles: true }));   // [WC]
}

// =========================================================================
// [VIRT] VIRTUALIZAÇÃO: MEDIÇÃO, CRIAÇÃO E TROCA DE SECTIONS
// =========================================================================
function medirAlturas() {
  const eraVirtual = editor.classList.contains("virtual");
  editor.classList.remove("virtual");

  // linha-sonda com texto, para medir a altura "natural" de uma linha com conteúdo
  const sonda = document.createElement("div");
  sonda.className = "linha";
  sonda.style.visibility = "hidden";
  sonda.innerHTML = '<div class="numero-linha">0</div><div class="conteudo-linha"><span>Xg</span></div>';
  editor.appendChild(sonda);
  alturaLinha = Math.ceil(sonda.getBoundingClientRect().height);
  sonda.remove();

  host.style.setProperty("--altura-linha", alturaLinha + "px"); // [WC] (era documentElement)
  alturaSection = alturaLinha * LINHAS_POR_SECTION;
  paddingTopEditor = parseFloat(getComputedStyle(editor).paddingTop) || 0;

  if (eraVirtual) editor.classList.add("virtual");

  console.log("alturaLinha:", alturaLinha, "alturaSection:", alturaSection, "editor:", editor.clientHeight);
}

function atualizarEspacadores() {
  const fim = Math.min(sections.length, janelaIni + JANELA);
  espacadorTopo.style.height = (janelaLinhaIni * alturaLinha) + "px";
  espacadorFundo.style.height = (somarLinhas(fim, sections.length) * alturaLinha) + "px";
}

function reindexarSections() {
  for (let i = 0; i < sections.length; i++) {
    if (sections[i].el) sections[i].el.dataset.i = i;
  }
}

function criarLinhaDoTexto(textos) {
  const divLinha = document.createElement("div");
  divLinha.className = "linha";

  const divNumero = document.createElement("div");
  divNumero.className = "numero-linha";

  const divConteudo = document.createElement("div");
  divConteudo.className = "conteudo-linha";

  for (let i = 0; i < textos.length; i++) {
    divConteudo.appendChild(criarSpanComTexto(textos[i]));
  }

  divLinha.appendChild(divNumero);
  divLinha.appendChild(divConteudo);
  return divLinha;
}

// transforma uma section "crua" (só texto) num elemento vivo
function garantirEl(i) {
  const sec = sections[i];
  if (sec.el) return;

  const el = document.createElement("div");
  el.className = "section";
  el.dataset.i = i;

  for (let l = 0; l < sec.texto.length; l++) {
    el.appendChild(criarLinhaDoTexto(sec.texto[l]));
  }

  sec.el = el;
  sec.texto = null;
}

// monta a janela inteira de raiz (usado em saltos grandes e depois de um paste)
function montarJanela(novoIni) {
  const maxIni = Math.max(0, sections.length - JANELA);
  novoIni = Math.max(0, Math.min(novoIni, maxIni));

  const stTop = editor.scrollTop;

  percorrerEstados(0);
  janelaIni = novoIni;

  const fim = Math.min(sections.length, janelaIni + JANELA);
  const els = [];
  for (let s = janelaIni; s < fim; s++) {
    garantirEl(s);
    els.push(sections[s].el);
  }

  janelaLinhaIni = somarLinhas(0, janelaIni);
  atualizarEspacadores();
  editor.replaceChildren(espacadorTopo, ...els, espacadorFundo);

  recolorirJanela();
  recalcularNumeracaoDasLinhas();
  quebradelinhawrap();
  editor.scrollTop = stTop;
}

// desliza a janela: remove PASSO sections de um lado e acrescenta PASSO do outro
// dir > 0: desce (remove as do topo, acrescenta no fundo); dir < 0: sobe
function deslizarJanela(dir) {
  console.time("troca");

  propagarEstados();
  const fimJanela = Math.min(sections.length, janelaIni + JANELA);

  if (dir > 0) {
    const passo = Math.min(PASSO, sections.length - fimJanela);
    if (passo <= 0) { console.timeEnd("troca"); return; }

    for (let k = 0; k < passo; k++) sections[janelaIni + k].el.remove();
    janelaIni += passo;

    let estado = sections[fimJanela].estadoIni;
    for (let k = 0; k < passo; k++) {
      const idx = fimJanela + k;
      const sec = sections[idx];
      garantirEl(idx);
      sec.estadoIni = estado;
      espacadorFundo.before(sec.el);
      estado = recolorirSection(sec, estado);
    }
    if (fimJanela + passo < sections.length) sections[fimJanela + passo].estadoIni = estado;
  }
  else {
    const passo = Math.min(PASSO, janelaIni);
    if (passo <= 0) { console.timeEnd("troca"); return; }

    for (let k = 0; k < passo; k++) sections[fimJanela - 1 - k].el.remove();
    janelaIni -= passo;

    // do mais baixo para o mais alto, cada um logo a seguir ao espaçador do topo
    for (let k = passo - 1; k >= 0; k--) {
      const idx = janelaIni + k;
      const sec = sections[idx];
      garantirEl(idx);
      espacadorTopo.after(sec.el);
      recolorirSection(sec, sec.estadoIni);
    }
  }

  janelaLinhaIni = somarLinhas(0, janelaIni);
  atualizarEspacadores();
  recalcularNumeracaoDasLinhas();
  quebradelinhawrap();

  console.timeEnd("troca");
}

// salto grande (barra de scroll, Ctrl+End): recentra a janela
function recentrar() {
  const alvo = Math.max(0, editor.scrollTop - paddingTopEditor);
  let acc = 0;
  let s = 0;

  for (; s < sections.length; s++) {
    const h = nLinhasSec(sections[s]) * alturaLinha;
    if (acc + h > alvo) break;
    acc += h;
  }

  console.time("salto");
  montarJanela(Math.min(s, sections.length - 1) - 3);
  console.timeEnd("salto");
}

function ajustarJanela() {
  if (!modoVirtual || sections.length === 0) return;

  const fim = Math.min(sections.length, janelaIni + JANELA);
  const topoE = editor.scrollTop;
  const baseE = topoE + editor.clientHeight;

  // fração (0 a 1) de cada section da janela que está visível no ecrã
  const frac = [];
  let acc = paddingTopEditor + janelaLinhaIni * alturaLinha;
  let algumaVisivel = false;

  for (let s = janelaIni; s < fim; s++) {
    const h = nLinhasSec(sections[s]) * alturaLinha;
    const ov = Math.max(0, Math.min(acc + h, baseE) - Math.max(acc, topoE));
    frac.push(h > 0 ? ov / h : 0);
    if (ov > 0) algumaVisivel = true;
    acc += h;
  }

  if (!algumaVisivel) { recentrar(); return; }

  // descer: 30% do índice GATILHO_DESCER visível (ou qualquer um depois dele, se o scroll for rápido)
  let descer = false;
  for (let k = GATILHO_DESCER; k < frac.length; k++) {
    const minimo = (k === GATILHO_DESCER) ? 0.3 : 0.0001;
    if (frac[k] >= minimo) { descer = true; break; }
  }

  if (frac[0] >= 0.3 && janelaIni > 0) deslizarJanela(-1);                 // subir: 30% do índice 0
  else if (descer && fim < sections.length) deslizarJanela(1);             // descer
}

let scrollEsperando = false;
editor.addEventListener("scroll", () => {
  if (!modoVirtual || scrollEsperando) return;
  scrollEsperando = true;
  requestAnimationFrame(() => {
    scrollEsperando = false;
    ajustarJanela();
  });
}, { passive: true });

const aoRedimensionar = () => {                    // [WC] nomeado, para poder ser removido
  medirAlturas();
  if (modoVirtual) atualizarEspacadores();
};
ouvir(window, "resize", aoRedimensionar);          // [WC]

// [WC] desliga / volta a ligar os listeners de document e window (disconnected / movido no DOM)
host._desligar = () => {
  if (!ouvintesLigados) return;
  ouvintesLigados = false;
  clearTimeout(timerSnap);
  for (const [a, t, f, o] of ouvintes) a.removeEventListener(t, f, o);
};
host._ligar = () => {
  if (ouvintesLigados) return;
  ouvintesLigados = true;
  for (const [a, t, f, o] of ouvintes) a.addEventListener(t, f, o);
};

// passa do modo normal para o modo virtual: as linhas que já existem passam a viver em sections
function entrarModoVirtual() {
  if (modoVirtual) return;

  // [WC] removidas as linhas "wrapdetexto = 0; quebradelinhawrap();" (wrap desativa o virtual, não o contrário)

  const linhas = [...editor.querySelectorAll(".linha")];
  sections = [];
  const els = [];

  for (let i = 0; i < linhas.length; i += LINHAS_POR_SECTION) {
    const el = document.createElement("div");
    el.className = "section";
    for (let j = i; j < i + LINHAS_POR_SECTION && j < linhas.length; j++) el.appendChild(linhas[j]);
    sections.push({ texto: null, el: el, estadoIni: { emTag: false, aspas: "" } });
    els.push(el);
  }

  janelaIni = 0;
  janelaLinhaIni = 0;
  modoVirtual = true;
  editor.classList.add("virtual");

  reindexarSections();
  atualizarEspacadores();
  editor.replaceChildren(espacadorTopo, ...els, espacadorFundo);
}

// [WC] muda o wrap em execução (atributo wt): wrap ligado sai do modo virtual
function aplicarWrap(valor) {
  const quer = (valor === 1);
  if (quer === !!wrapdetexto) return;

  if (quer && modoVirtual) {
    if (somarLinhas(0, sections.length) > LIMITE_WRAP) {
      console.warn("JFSF: ficheiro grande demais para wrap");
      return;
    }
    for (let i = 0; i < sections.length; i++) garantirEl(i);
    const linhas = [];
    for (const sec of sections) linhas.push(...sec.el.children);
    sections = [];
    modoVirtual = false;
    janelaIni = 0;
    janelaLinhaIni = 0;
    editor.classList.remove("virtual");
    editor.replaceChildren(...linhas);
    recalcularNumeracaoDasLinhas();
    recolorirTudo();   // [WC] as sections que nunca foram vistas ainda não têm cor
  }

  wrapdetexto = quer ? 1 : 0;
  quebradelinhawrap();

  // wrap desligado e ficheiro grande: volta a virtualizar
  if (!quer && editor.querySelectorAll(".linha").length > LIMITE_VIRTUAL) {
    entrarModoVirtual();
    montarJanela(0);
  }
}

// =========================================================================
// COLAR TEXTO (PASTE)
// =========================================================================
function criarSpanComTexto(texto) {
  contadorSpan = contadorSpan + 1;
  const novo = document.createElement("span");
  novo.contentEditable = "true";
  novo.id = "s" + contadorSpan;
  novo.innerText = texto;
  escutarSpan(novo);
  return novo;
}

// [VIRT] paste grande: as linhas novas entram no array como sections cruas (só texto),
// e só a janela à volta do fim do texto colado vira elementos
function colarVirtual(span, texto) {
  texto = texto.replace(/\r/g, "").replace(/\t/g, "  ");
  registrarDeclaracoesDoTexto(texto);   // [ALT-DECL] regista tudo antes de montar a janela
  const linhasTexto = texto.split("\n");

  // posição do cursor, lida antes de mexer em qualquer coisa
  atualizarIndiceDoCursor();
  const off = indiceDoCursorGlobal;
  const spanTxt = span.textContent;

  if (!modoVirtual) entrarModoVirtual();

  const linha = span.closest(".linha");
  const secEl = linha.parentElement;
  const sIdx = sections.findIndex((s) => s.el === secEl);

  const linhasDaSec = [...secEl.children];
  const k = linhasDaSec.indexOf(linha);
  const spansLinha = [...linha.querySelector(".conteudo-linha").children];
  const si = spansLinha.indexOf(span);

  const esq = spanTxt.slice(0, off);
  const dir = spanTxt.slice(off);
  const irmaosDireita = spansLinha.slice(si + 1).map((s) => s.textContent);

  // linhas novas (a partir da 2.ª); a última recebe o que estava à direita do cursor
  const novas = linhasTexto.slice(1).map((l) => l.split(" "));
  const ult = novas[novas.length - 1];
  const pontoSpan = ult.length - 1;
  const pontoOff = ult[pontoSpan].length;
  ult[pontoSpan] += dir;
  for (let i = 0; i < irmaosDireita.length; i++) ult.push(irmaosDireita[i]);

  // o que estava abaixo da linha atual, dentro da mesma section, passa a texto cru
  const cauda = linhasDaSec.slice(k + 1).map((l) => {
    return [...l.querySelector(".conteudo-linha").children].map((s) => s.textContent);
  });

  // linha atual: 1.ª linha do texto colado
  const palavras0 = linhasTexto[0].split(" ");
  span.innerText = esq + palavras0[0];
  for (let i = 0; i < irmaosDireita.length; i++) span.nextElementSibling.remove();

  let ultimo = span;
  for (let j = 1; j < palavras0.length; j++) {
    const novo = criarSpanComTexto(palavras0[j]);
    ultimo.after(novo);
    ultimo = novo;
  }

  for (let i = k + 1; i < linhasDaSec.length; i++) linhasDaSec[i].remove();

  // as linhas novas + a cauda viram sections cruas, logo a seguir à section atual
  const rows = novas.concat(cauda);
  const novasSecs = [];
  for (let i = 0; i < rows.length; i += LINHAS_POR_SECTION) {
    novasSecs.push({ texto: rows.slice(i, i + LINHAS_POR_SECTION), el: null, estadoIni: { emTag: false, aspas: "" } });
  }

  console.time("paste");
  sections = sections.slice(0, sIdx + 1).concat(novasSecs, sections.slice(sIdx + 1));
  reindexarSections();

  // section e linha onde acabou o texto colado
  const rAlvo = novas.length - 1;
  const secAlvo = sIdx + 1 + Math.floor(rAlvo / LINHAS_POR_SECTION);
  const linAlvo = rAlvo % LINHAS_POR_SECTION;

  montarJanela(secAlvo - 3);
  reindexarSections();
  console.timeEnd("paste");

  // põe o cursor no fim do texto colado
  const linhaEl = sections[secAlvo].el.children[linAlvo];
  if (linhaEl) {
    const spansFim = linhaEl.querySelector(".conteudo-linha").children;
    linhaEl.scrollIntoView({ block: "center" });
    moverCursorPara(spansFim[Math.min(pontoSpan, spansFim.length - 1)], pontoOff);
  }
}

function colarTexto(span, texto) {
  // [WC] regra do wrap: wrap ligado desativa o modo virtual (até LIMITE_WRAP)
  const nLinhas = (texto.match(/\n/g) || []).length + 1;
  if (wrapdetexto && nLinhas > LIMITE_WRAP) {
    console.warn("JFSF: " + nLinhas + " linhas, wrap desligado para manter a fluidez");
    wrapdetexto = 0;
    quebradelinhawrap();
    host.dispatchEvent(new CustomEvent("jfsf:wrap-desligado", { bubbles: true }));
  }
  if (!wrapdetexto && nLinhas > LIMITE_VIRTUAL) {
    colarVirtual(span, texto);
    return;
  }
  // [WC] fim

  texto = texto.replace(/\r/g, "").replace(/\t/g, "  ");
  registrarDeclaracoesDoTexto(texto);   // [ALT-DECL]
  const linhasTexto = texto.split("\n");

  atualizarIndiceDoCursor();

  const letras = [...span.innerText];
  const esquerda = letras.slice(0, indiceDoCursorGlobal).join("");
  const direita = letras.slice(indiceDoCursorGlobal).join("");

  // spans à direita do cursor, que vão para o fim da última linha
  const irmaosDaDireita = [];
  let proximo = span.nextElementSibling;
  while (proximo) {
    irmaosDaDireita.push(proximo);
    proximo = proximo.nextElementSibling;
  }

  const linhaOriginal = span.closest(".linha");
  let linhaAtual = linhaOriginal;
  let ultimoSpan = span;
  const spansCriados = [span];

  for (let i = 0; i < linhasTexto.length; i++) {
    const palavras = linhasTexto[i].split(" ");
    let inicio = 1;

    if (i === 0) {
      span.innerText = esquerda + palavras[0];
      ultimoSpan = span;
    }
    else {
      criarNovaLinha(palavras[0]);
      linhaAtual.after(linhaCriadaGlobal);
      linhaAtual = linhaCriadaGlobal;
      linhaContador = linhaContador + 1;
      ultimoSpan = spanCriadoGlobal;
      spansCriados.push(ultimoSpan);
    }

    for (let j = inicio; j < palavras.length; j++) {
      const novo = criarSpanComTexto(palavras[j]);
      ultimoSpan.after(novo);
      ultimoSpan = novo;
      spansCriados.push(novo);
    }
  }

  // o cursor fica no fim do texto colado, antes do que estava à direita
  const pontoCursor = ultimoSpan.innerText.length;
  ultimoSpan.innerText = ultimoSpan.innerText + direita;

  // se o texto ocupou mais de uma linha, os irmãos vão para a última
  if (linhaAtual !== linhaOriginal) {
    const conteudoFinal = linhaAtual.querySelector(".conteudo-linha");
    for (let i = 0; i < irmaosDaDireita.length; i++) {
      conteudoFinal.appendChild(irmaosDaDireita[i]);
    }
  }

  recalcularNumeracaoDasLinhas();

  moverCursorPara(ultimoSpan, pontoCursor);
  recolorirTudo();

  // divide em filhos todos, menos o que está com o cursor
  for (let i = 0; i < spansCriados.length; i++) {
    if (spansCriados[i] !== ultimoSpan) dividirEmFilhos(spansCriados[i]);
  }
}

editor.addEventListener("paste", (e) => {
  const span = e.target.closest ? e.target.closest(".conteudo-linha > span") : null;
  if (!span) return;

  e.preventDefault();
  const texto = e.clipboardData.getData("text/plain");
  if (texto === "") return;

  snapAntes();                 // [VIRT2] fixa o estado antes do paste
  colarTexto(span, texto);
  snapDepois();                // [VIRT2] fixa o estado depois do paste
});

editor.addEventListener("click", (e) => {
  const span = e.target.closest(".conteudo-linha > span");
  if (!span) return;

  span.contentEditable = "true";

  if (span.firstElementChild) {
    e.preventDefault();
    span.textContent = span.textContent;
    delete span.dataset.tag;

    const rectSpan = span.getBoundingClientRect();
    const xRelativo = e.clientX - rectSpan.left;

    const walker = document.createTreeWalker(span, NodeFilter.SHOW_TEXT);
    let noAtual = walker.nextNode();
    let acumulado = 0;
    let melhorIndice = 0;
    let menorDistancia = Infinity;

    while (noAtual) {
      const no = noAtual;
      for (let i = 0; i <= no.length; i++) {
        const range = document.createRange();
        range.setStart(no, i);
        range.setEnd(no, i);
        const rects = range.getClientRects();

        if (rects.length > 0) {
          const xCharRelativo = rects[0].left - rectSpan.left;
          const distancia = Math.abs(xCharRelativo - xRelativo);

          if (distancia < menorDistancia) {
            menorDistancia = distancia;
            melhorIndice = acumulado + i;
          }
        }
      }
      acumulado += no.length;
      noAtual = walker.nextNode();
    }

    span.focus();
    moverCursorPara(span, melhorIndice);
  }
});

// =========================================================================
// NAVEGAÇÃO COM AS SETAS ENTRE SPANS E LINHAS
// =========================================================================
function posicaoDoCursorNoSpan(span) {
  const sel = window.getSelection();
  if (sel.rangeCount === 0 || !span.contains(sel.anchorNode)) return 0;

  const r = document.createRange();
  r.selectNodeContents(span);
  r.setEnd(sel.anchorNode, sel.anchorOffset);
  return r.toString().length;
}

function xDoCursor(span) {
  const sel = window.getSelection();

  if (sel.rangeCount > 0 && span.contains(sel.anchorNode)) {
    const r = sel.getRangeAt(0).cloneRange();
    r.collapse(true);
    const rects = r.getClientRects();
    if (rects.length > 0) return rects[0].left;
  }

  return span.getBoundingClientRect().left;
}

// devolve o índice de caractere do span mais próximo da posição x
function offsetPorX(span, x) {
  const walker = document.createTreeWalker(span, NodeFilter.SHOW_TEXT);
  let acumulado = 0;
  let no = walker.nextNode();

  while (no) {
    for (let k = 0; k < no.length; k++) {
      const r = document.createRange();
      r.setStart(no, k);
      r.setEnd(no, k + 1);
      const rect = r.getBoundingClientRect();
      if (x < rect.left + rect.width / 2) return acumulado + k;
    }
    acumulado = acumulado + no.length;
    no = walker.nextNode();
  }

  return acumulado;
}

function irParaSpan(origem, destino, indice) {
  moverCursorPara(destino, indice);
  recolorirTudo();
  dividirEmFilhos(origem);   // o span que ficou para trás volta a ter as cores por partes
}

editor.addEventListener("keydown", (e) => {
  if (e.shiftKey || e.ctrlKey || e.altKey || e.metaKey) return;

  const teclas = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"];
  if (!teclas.includes(e.key)) return;

  const span = e.target.closest ? e.target.closest(".conteudo-linha > span") : null;
  if (!span) return;

  if (!window.getSelection().isCollapsed) return;

  const linha = span.closest(".linha");
  const pos = posicaoDoCursorNoSpan(span);
  const tamanho = span.textContent.length;

  // ESQUERDA no início do span
  if (e.key === "ArrowLeft" && pos === 0) {
    e.preventDefault();

    let destino = span.previousElementSibling;
    if (!destino) {
      const linhaAnterior = linhaVizinha(linha, -1); // [VIRT] alteração D
      if (!linhaAnterior) return;
      destino = linhaAnterior.querySelector(".conteudo-linha").lastElementChild;
    }

    irParaSpan(span, destino, destino.textContent.length);
    return;
  }

  // DIREITA no fim do span
  if (e.key === "ArrowRight" && pos === tamanho) {
    e.preventDefault();

    let destino = span.nextElementSibling;
    if (!destino) {
      const linhaSeguinte = linhaVizinha(linha, 1); // [VIRT] alteração D
      if (!linhaSeguinte) return;
      destino = linhaSeguinte.querySelector(".conteudo-linha").firstElementChild;
    }

    irParaSpan(span, destino, 0);
    return;
  }

  // CIMA / BAIXO: vai para a linha vizinha, na mesma posição horizontal
  if (e.key === "ArrowUp" || e.key === "ArrowDown") {
    e.preventDefault();

    const alvo = linhaVizinha(linha, (e.key === "ArrowUp") ? -1 : 1); // [VIRT] alteração D
    if (!alvo) return;

    const x = xDoCursor(span);
    const spansAlvo = alvo.querySelectorAll(".conteudo-linha > span");

    let escolhido = spansAlvo[spansAlvo.length - 1];
    for (let i = 0; i < spansAlvo.length; i++) {
      const rect = spansAlvo[i].getBoundingClientRect();
      if (x <= rect.right) {
        escolhido = spansAlvo[i];
        break;
      }
    }

    irParaSpan(span, escolhido, offsetPorX(escolhido, x));
  }
});

// =========================================================================
// SELEÇÃO COM O MOUSE ATRAVÉS DE SPANS E LINHAS
// =========================================================================
let modoSelecao = false;
let inicioSelecaoMouse = null;

function pontoDeCaretNoMouse(event) {
  const posicao = document.caretPositionFromPoint?.(event.clientX, event.clientY);
  if (posicao) return { no: posicao.offsetNode, offset: posicao.offset };
  const range = document.caretRangeFromPoint?.(event.clientX, event.clientY);
  return range ? { no: range.startContainer, offset: range.startOffset } : null;
}

function entrarModoSelecao() {
  const spans = editor.querySelectorAll(".conteudo-linha > span");
  for (let i = 0; i < spans.length; i++) {
    spans[i].contentEditable = "false";
  }
  modoSelecao = true;
}

function sairModoSelecao() {
  const spans = editor.querySelectorAll(".conteudo-linha > span");
  for (let i = 0; i < spans.length; i++) {
    spans[i].contentEditable = "true";
  }
  modoSelecao = false;
}

function spanDoNo(no) {
  if (!no) return null;
  const elemento = (no.nodeType === 3) ? no.parentElement : no;
  if (!elemento) return null;
  return elemento.closest(".conteudo-linha > span");
}

function offsetAbsoluto(span, no, offset) {
  const r = document.createRange();
  r.selectNodeContents(span);
  r.setEnd(no, offset);
  return r.toString().length;
}

function selecionarNoSpan(span, ini, fim) {
  if (span.firstElementChild) {          // achata para ter um único nó de texto
    span.textContent = span.textContent;
    delete span.dataset.tag;
  }

  span.focus();

  const no = span.firstChild;
  if (!no) return;

  const r = document.createRange();
  r.setStart(no, ini);
  r.setEnd(no, fim);

  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(r);
}

function colocarCursorNoPonto(no, offset) {
  const span = spanDoNo(no);
  let pos = 0;
  if (span) pos = offsetAbsoluto(span, no, offset);

  sairModoSelecao();

  if (!span) return;

  moverCursorPara(span, pos);
  recolorirTudo();
}

// texto da seleção: palavras separadas por espaço, linhas por \n
function textoDaSelecao(range) {
  const linhas = editor.querySelectorAll(".linha");
  const resultado = [];

  for (let i = 0; i < linhas.length; i++) {
    const spans = linhas[i].querySelectorAll(".conteudo-linha > span");
    const palavras = [];

    for (let j = 0; j < spans.length; j++) {
      const s = spans[j];
      if (!range.intersectsNode(s)) continue;

      const total = s.textContent;

      const r2 = document.createRange();
      r2.selectNodeContents(s);
      if (range.compareBoundaryPoints(Range.START_TO_START, r2) > 0) {
        r2.setStart(range.startContainer, range.startOffset);
      }
      if (range.compareBoundaryPoints(Range.END_TO_END, r2) < 0) {
        r2.setEnd(range.endContainer, range.endOffset);
      }

      const parte = r2.toString();

      if (parte === "" && total !== "") continue;
      if (parte === "" && total === "" && range.comparePoint(s, 0) !== 0) continue;

      palavras.push(parte);
    }

    if (palavras.length > 0) resultado.push(palavras.join(" "));
  }

  return resultado.join("\n");
}

// parte de um span que está dentro do range: posição inicial, final e texto
function fatiaDoSpan(s, range) {
  const r2 = document.createRange();
  r2.selectNodeContents(s);

  if (range.compareBoundaryPoints(Range.START_TO_START, r2) > 0) {
    r2.setStart(range.startContainer, range.startOffset);
  }
  if (range.compareBoundaryPoints(Range.END_TO_END, r2) < 0) {
    r2.setEnd(range.endContainer, range.endOffset);
  }

  const antes = document.createRange();
  antes.selectNodeContents(s);
  antes.setEnd(r2.startContainer, r2.startOffset);

  const ini = antes.toString().length;
  const parte = r2.toString();

  return { ini: ini, fim: ini + parte.length, parte: parte };
}

function apagarSelecao(range) {
  const todos = [...editor.querySelectorAll(".conteudo-linha > span")];

  let a = -1;
  let b = -1;
  let iniA = 0;
  let fimB = 0;

  for (let i = 0; i < todos.length; i++) {
    if (!range.intersectsNode(todos[i])) continue;

    const f = fatiaDoSpan(todos[i], range);
    if (f.parte === "") continue;

    if (a === -1) {
      a = i;
      iniA = f.ini;
    }
    b = i;
    fimB = f.fim;
  }

  if (a === -1) {
    sairModoSelecao();
    return;
  }

  const primeiro = todos[a];
  const ultimo = todos[b];

  // o que sobra: começo do primeiro span + fim do último
  const novoTexto = primeiro.textContent.slice(0, iniA) + ultimo.textContent.slice(fimB);

  const linhaA = primeiro.closest(".linha");
  const linhaB = ultimo.closest(".linha");

  const restoDaLinhaB = [];
  const linhasDoMeio = [];

  if (linhaA !== linhaB) {
    let p = ultimo.nextElementSibling;
    while (p) {
      restoDaLinhaB.push(p);
      p = p.nextElementSibling;
    }

    let l = linhaVizinha(linhaA, 1); // [VIRT] alteração G (era: linhaA.nextElementSibling)
    while (l && l !== linhaB) {
      linhasDoMeio.push(l);
      l = linhaVizinha(l, 1);        // [VIRT] alteração G (era: l.nextElementSibling)
    }
  }

  // remove os spans depois do primeiro, até o último
  for (let i = a + 1; i <= b; i++) {
    todos[i].remove();
  }

  // junta o que sobrou da última linha na primeira
  if (linhaA !== linhaB) {
    const conteudoA = linhaA.querySelector(".conteudo-linha");
    for (let i = 0; i < restoDaLinhaB.length; i++) {
      conteudoA.appendChild(restoDaLinhaB[i]);
    }
    for (let i = 0; i < linhasDoMeio.length; i++) {
      linhasDoMeio[i].remove();
    }
    linhaB.remove();
  }

  primeiro.textContent = novoTexto;
  delete primeiro.dataset.tag;

  sairModoSelecao();
  recalcularNumeracaoDasLinhas();
  moverCursorPara(primeiro, iniA);
  recolorirTudo();
}

editor.addEventListener("mousedown", (e) => {
  if (e.button !== 0) return;
  selecionouTudo = false; // [VIRT2] um clique desfaz o "selecionar tudo"

  const span = e.target.closest ? e.target.closest(".conteudo-linha > span") : null;
  if (span) {
    const ponto = pontoDeCaretNoMouse(e);
    if (!ponto || !editor.contains(ponto.no)) return;
    e.preventDefault();
    inicioSelecaoMouse = ponto;
    entrarModoSelecao();
    const range = document.createRange();
    range.setStart(ponto.no, ponto.offset);
    range.collapse(true);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    return;
  }

  entrarModoSelecao();
});

editor.addEventListener("mousemove", (e) => {
  if (!inicioSelecaoMouse || !(e.buttons & 1)) return;
  const ponto = pontoDeCaretNoMouse(e);
  if (!ponto || !editor.contains(ponto.no)) return;

  const inicio = document.createRange();
  inicio.setStart(inicioSelecaoMouse.no, inicioSelecaoMouse.offset);
  inicio.collapse(true);
  const fim = document.createRange();
  fim.setStart(ponto.no, ponto.offset);
  fim.collapse(true);

  const range = document.createRange();
  if (inicio.compareBoundaryPoints(Range.START_TO_START, fim) <= 0) {
    range.setStart(inicio.startContainer, inicio.startOffset);
    range.setEnd(fim.startContainer, fim.startOffset);
  } else {
    range.setStart(fim.startContainer, fim.startOffset);
    range.setEnd(inicio.startContainer, inicio.startOffset);
  }
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
});

// [WC] clique fora do editor desliga os modos de seleção (evita apagar/copiar o editor a partir de outro componente)
const aoClicarFora = (e) => {
  if (editor.contains(e.target)) return;
  selecionouTudo = false;
  if (modoSelecao) sairModoSelecao();
};
ouvir(document, "mousedown", aoClicarFora, true);

ouvir(document, "mouseup", () => {
  inicioSelecaoMouse = null;
  if (!modoSelecao) return;          // [WC] guarda: só reage se ESTE editor está em modo seleção

  const sel = window.getSelection();

  if (sel.rangeCount === 0) {
    sairModoSelecao();
    return;
  }

  // clique simples: volta a editar no ponto clicado
  if (sel.isCollapsed) {
    const spanClique = spanDoNo(sel.anchorNode);
    if (spanClique && spanClique.firstElementChild) {
      sairModoSelecao();
      return;
    }
    colocarCursorNoPonto(sel.anchorNode, sel.anchorOffset);
    return;
  }

  const range = sel.getRangeAt(0);
  const spanIni = spanDoNo(range.startContainer);
  const spanFim = spanDoNo(range.endContainer);

  // seleção dentro de um único span: volta a editar mantendo a seleção
  if (spanIni && spanIni === spanFim) {
    const ini = offsetAbsoluto(spanIni, range.startContainer, range.startOffset);
    const fim = offsetAbsoluto(spanIni, range.endContainer, range.endOffset);

    sairModoSelecao();
    selecionarNoSpan(spanIni, ini, fim);
    recolorirTudo();
    return;
  }

  // seleção entre vários spans/linhas: continua em modo seleção
});

ouvir(document, "keydown", (e) => {
  if (!modoSelecao) return;          // [WC] guarda
  if (e.ctrlKey || e.metaKey) return;      // deixa o Ctrl+C funcionar

  const sel = window.getSelection();
  if (sel.rangeCount === 0) {
    sairModoSelecao();
    return;
  }
  const range = sel.getRangeAt(0);

  if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
    e.preventDefault();
    colocarCursorNoPonto(range.startContainer, range.startOffset);
    return;
  }

  if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === "Escape") {
    e.preventDefault();
    colocarCursorNoPonto(range.endContainer, range.endOffset);
  }
});

ouvir(document, "copy", (e) => {
  if (!modoSelecao && !editor.contains(document.activeElement)) return;   // [WC] guarda

  // [VIRT2] depois de Ctrl+A copia o texto TODO, lido do array (não só a janela do DOM)
  if (selecionouTudo) {
    e.preventDefault();
    e.clipboardData.setData("text/plain", textoCompleto());
    return;
  }

  const sel = window.getSelection();
  if (sel.rangeCount === 0 || sel.isCollapsed) return;

  const range = sel.getRangeAt(0);
  if (!editor.contains(range.commonAncestorContainer)) return;

  e.preventDefault();
  e.clipboardData.setData("text/plain", textoDaSelecao(range));
});

ouvir(document, "keydown", (e) => {
  if (!modoSelecao && !editor.contains(document.activeElement)) return;

  const sel = window.getSelection();

  // [VIRT2] qualquer tecla que não seja Ctrl+A/C/X/Z/Y (nem só um modificador) desfaz o "selecionar tudo"
  const soModificador = ["Control", "Shift", "Alt", "Meta"].includes(e.key);
  const acaoDeTudo = (e.ctrlKey || e.metaKey) && ["a", "c", "x", "z", "y"].includes(e.key.toLowerCase());

  // [VIRT2] Ctrl+A e depois Backspace/Delete: apaga tudo
  if (selecionouTudo && (e.key === "Backspace" || e.key === "Delete")) {
    e.preventDefault();
    snapAntes();
    limparEditor();
    snapDepois();
    return;
  }

  if (!soModificador && !acaoDeTudo) selecionouTudo = false;

  // Backspace / Delete sobre uma seleção entre spans ou linhas
  if (modoSelecao && (e.key === "Backspace" || e.key === "Delete")) {
    if (sel.rangeCount === 0 || sel.isCollapsed) return;
    e.preventDefault();
    apagarSelecao(sel.getRangeAt(0).cloneRange());
    return;
  }

  if (!e.ctrlKey && !e.metaKey) return;
  const tecla = e.key.toLowerCase();

  // [VIRT2] CTRL+Z desfaz; CTRL+Y ou CTRL+SHIFT+Z refaz
  if (tecla === "z" && !e.shiftKey) {
    e.preventDefault();
    desfazer();
    return;
  }
  if (tecla === "y" || (tecla === "z" && e.shiftKey)) {
    e.preventDefault();
    refazer();
    return;
  }

  // CTRL+A: seleciona o editor inteiro
  if (tecla === "a") {
    e.preventDefault();

    const spans = editor.querySelectorAll(".conteudo-linha > span");
    if (spans.length === 0) return;


    entrarModoSelecao();

    const r = document.createRange();
    r.setStart(spans[0], 0);
    r.setEnd(spans[spans.length - 1], spans[spans.length - 1].childNodes.length);

    sel.removeAllRanges();
    sel.addRange(r);
    selecionouTudo = true; // [VIRT2]
    return;
  }

  // CTRL+X: copia (o listener "copy" monta o texto) e apaga a seleção
  if (tecla === "x") {
    // [VIRT2] cortar tudo: copia o texto completo do array e limpa o editor
    if (selecionouTudo) {
      e.preventDefault();
      snapAntes();
      document.execCommand("copy");   // o listener "copy" usa textoCompleto()
      limparEditor();
      snapDepois();
      return;
    }

    if (sel.rangeCount === 0 || sel.isCollapsed) return;
    e.preventDefault();

    const range = sel.getRangeAt(0).cloneRange();
    document.execCommand("copy");
    apagarSelecao(range);
  }
});

function quebradelinhawrap() {
  let linhas = editor.querySelectorAll(".linha");   // [WC] (era document.querySelectorAll)

  for (let i = 0; i < linhas.length; i++) {
    const conteudo = linhas[i].querySelector(".conteudo-linha");
    const spans = conteudo.querySelectorAll(":scope > span");

    if (wrapdetexto === 0) {
      linhas[i].style.width = "max-content";
      conteudo.style.flexWrap = "nowrap";
      for (let j = 0; j < spans.length; j++) {
        spans[j].style.overflowWrap = "";
      }
    }
    if (wrapdetexto === 1) {
      linhas[i].style.width = "100%";
      conteudo.style.flexWrap = "wrap";
      for (let j = 0; j < spans.length; j++) {
        spans[j].style.overflowWrap = "anywhere";
      }
    }
  }
}

// =========================================================================
// INICIALIZAÇÃO
// =========================================================================
criarNovaLinha("");                    // [WC] sem texto de exemplo e sem roubar o foco da página
editor.appendChild(linhaCriadaGlobal);
recalcularNumeracaoDasLinhas();
quebradelinhawrap();
medirAlturas();
codigoAntigo = [textoCompleto()];      // [VIRT2] estado inicial para o Ctrl+Z

// =========================================================================
// [WC] API PÚBLICA DO COMPONENTE
// =========================================================================
host.abrirTexto = (texto) => {
  if (!alturaLinha) medirAlturas();    // [WC] o componente nasceu escondido: mede agora
  clearTimeout(timerSnap);
  timerSnap = null;
  restaurando = true;
  limparEditor();
  if (texto !== "") colarTexto(spanCriadoGlobal, texto);
  if (modoVirtual) montarJanela(0);
  const primeiroSpan = editor.querySelector(".conteudo-linha > span");
  if (primeiroSpan) moverCursorPara(primeiroSpan, 0);
  editor.scrollTop = 0;
  restaurando = false;
  codigoAntigo = [textoCompleto()];    // o histórico do Ctrl+Z recomeça neste ficheiro
  codigoNovo = [];
};
host.obterTexto = () => textoCompleto();
host.aplicarWrap = aplicarWrap;
host.localizarLinha = (numeroLinha) => {
  if (!Number.isInteger(numeroLinha) || numeroLinha < 1) return false;
  if (!modoVirtual) {
    const linha = editor.querySelectorAll(".linha")[numeroLinha - 1];
    if (!linha) return false;
    editor.querySelector(".jfsf-busca-alvo")?.classList.remove("jfsf-busca-alvo");
    linha.classList.add("jfsf-busca-alvo");
    linha.scrollIntoView({ block: "center" });
    return true;
  }
  let linhaInicial = 0;
  let secAlvo = -1;
  let linAlvo = -1;
  for (let i = 0; i < sections.length; i++) {
    const quantidade = sections[i].el ? sections[i].el.children.length : sections[i].texto.length;
    if (numeroLinha <= linhaInicial + quantidade) {
      secAlvo = i;
      linAlvo = numeroLinha - linhaInicial - 1;
      break;
    }
    linhaInicial += quantidade;
  }
  if (secAlvo < 0) return false;
  montarJanela(Math.max(0, secAlvo - Math.floor(JANELA / 2)));
  const linha = sections[secAlvo].el?.children[linAlvo];
  if (!linha) return false;
  editor.querySelector(".jfsf-busca-alvo")?.classList.remove("jfsf-busca-alvo");
  linha.classList.add("jfsf-busca-alvo");
  linha.scrollIntoView({ block: "center" });
  return true;
};

}   // fim de iniciarJFSF

// [WC] registo da tag no fim do ficheiro, para tudo (CSS, dicionário, funções) já existir
customElements.define("wroude-jfsf", JovemFrustradoSemFuturo);
