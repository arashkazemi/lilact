/*!
Lilact
Copyright (C) 2024-2026 Arash Kazemi <contact.arash.kazemi@gmail.com>
All rights reserved.

BSD-2-Clause

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

* Redistributions of source code must retain the above copyright
notice, this list of conditions and the following disclaimer.
* Redistributions in binary form must reproduce the above copyright
notice, this list of conditions and the following disclaimer in the
documentation and/or other materials provided with the distribution.

--------------------------------------------------------------------------------

Lilact also includes the following libraries accessible as members of 
the Lilact object:

@emotion/css:
Copyright (c) Emotion team and other contributors
MIT License

redux:
Copyright (c) 2015-present Dan Abramov
MIT License


* MIT License Notice:

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

--------------------------------------------------------------------------------

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
ARE DISCLAIMED. IN NO EVENT SHALL <COPYRIGHT HOLDER> BE LIABLE FOR ANY
DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES
(INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES;
LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND
ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
(INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF
THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
*/ globalThis.LILACT_DEBUG === undefined && (globalThis.LILACT_DEBUG = true);

var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// .tmp/src/document.js
var rules = [];
var page = {
  head: { insertBefore() {
  } },
  querySelectorAll: () => [],
  addEventListener() {
  },
  createTextNode: () => {
  },
  createElement(name) {
    if (name !== "style") return this.querySelector();
    return { setAttribute() {
    }, appendChild() {
    }, sheet: { cssRules: [], insertRule: (rule) => {
      rules.push(rule);
    } } };
  },
  querySelector() {
    throw new Error("Lilact can only draw in a page, and there is no document here. To draw on a server, use renderToString of lilact/server.");
  }
};
var { document = page } = globalThis;

// node_modules/@emotion/css/dist/emotion-css.esm.js
var emotion_css_esm_exports = {};
__export(emotion_css_esm_exports, {
  cache: () => cache,
  css: () => css,
  cx: () => cx,
  flush: () => flush,
  getRegisteredStyles: () => getRegisteredStyles2,
  hydrate: () => hydrate,
  injectGlobal: () => injectGlobal,
  keyframes: () => keyframes,
  merge: () => merge2,
  sheet: () => sheet
});

// node_modules/@emotion/sheet/dist/emotion-sheet.esm.js
var isDevelopment = false;
function sheetForTag(tag) {
  if (tag.sheet) {
    return tag.sheet;
  }
  for (var i = 0; i < document.styleSheets.length; i++) {
    if (document.styleSheets[i].ownerNode === tag) {
      return document.styleSheets[i];
    }
  }
  return void 0;
}
function createStyleElement(options) {
  var tag = document.createElement("style");
  tag.setAttribute("data-emotion", options.key);
  if (options.nonce !== void 0) {
    tag.setAttribute("nonce", options.nonce);
  }
  tag.appendChild(document.createTextNode(""));
  tag.setAttribute("data-s", "");
  return tag;
}
var StyleSheet = /* @__PURE__ */ (function() {
  function StyleSheet2(options) {
    var _this = this;
    this._insertTag = function(tag) {
      var before;
      if (_this.tags.length === 0) {
        if (_this.insertionPoint) {
          before = _this.insertionPoint.nextSibling;
        } else if (_this.prepend) {
          before = _this.container.firstChild;
        } else {
          before = _this.before;
        }
      } else {
        before = _this.tags[_this.tags.length - 1].nextSibling;
      }
      _this.container.insertBefore(tag, before);
      _this.tags.push(tag);
    };
    this.isSpeedy = options.speedy === void 0 ? !isDevelopment : options.speedy;
    this.tags = [];
    this.ctr = 0;
    this.nonce = options.nonce;
    this.key = options.key;
    this.container = options.container;
    this.prepend = options.prepend;
    this.insertionPoint = options.insertionPoint;
    this.before = null;
  }
  var _proto = StyleSheet2.prototype;
  _proto.hydrate = function hydrate2(nodes) {
    nodes.forEach(this._insertTag);
  };
  _proto.insert = function insert(rule) {
    if (this.ctr % (this.isSpeedy ? 65e3 : 1) === 0) {
      this._insertTag(createStyleElement(this));
    }
    var tag = this.tags[this.tags.length - 1];
    if (this.isSpeedy) {
      var sheet2 = sheetForTag(tag);
      try {
        sheet2.insertRule(rule, sheet2.cssRules.length);
      } catch (e) {
      }
    } else {
      tag.appendChild(document.createTextNode(rule));
    }
    this.ctr++;
  };
  _proto.flush = function flush2() {
    this.tags.forEach(function(tag) {
      var _tag$parentNode;
      return (_tag$parentNode = tag.parentNode) == null ? void 0 : _tag$parentNode.removeChild(tag);
    });
    this.tags = [];
    this.ctr = 0;
  };
  return StyleSheet2;
})();

// node_modules/stylis/src/Enum.js
var MS = "-ms-";
var MOZ = "-moz-";
var WEBKIT = "-webkit-";
var COMMENT = "comm";
var RULESET = "rule";
var DECLARATION = "decl";
var IMPORT = "@import";
var KEYFRAMES = "@keyframes";
var LAYER = "@layer";

// node_modules/stylis/src/Utility.js
var abs = Math.abs;
var from = String.fromCharCode;
var assign = Object.assign;
function hash(value, length2) {
  return charat(value, 0) ^ 45 ? (((length2 << 2 ^ charat(value, 0)) << 2 ^ charat(value, 1)) << 2 ^ charat(value, 2)) << 2 ^ charat(value, 3) : 0;
}
function trim(value) {
  return value.trim();
}
function match(value, pattern) {
  return (value = pattern.exec(value)) ? value[0] : value;
}
function replace(value, pattern, replacement) {
  return value.replace(pattern, replacement);
}
function indexof(value, search) {
  return value.indexOf(search);
}
function charat(value, index) {
  return value.charCodeAt(index) | 0;
}
function substr(value, begin, end) {
  return value.slice(begin, end);
}
function strlen(value) {
  return value.length;
}
function sizeof(value) {
  return value.length;
}
function append(value, array) {
  return array.push(value), value;
}
function combine(array, callback) {
  return array.map(callback).join("");
}

// node_modules/stylis/src/Tokenizer.js
var line = 1;
var column = 1;
var length = 0;
var position = 0;
var character = 0;
var characters = "";
function node(value, root, parent, type, props, children, length2) {
  return { value, root, parent, type, props, children, line, column, length: length2, return: "" };
}
function copy(root, props) {
  return assign(node("", null, null, "", null, null, 0), root, { length: -root.length }, props);
}
function char() {
  return character;
}
function prev() {
  character = position > 0 ? charat(characters, --position) : 0;
  if (column--, character === 10)
    column = 1, line--;
  return character;
}
function next() {
  character = position < length ? charat(characters, position++) : 0;
  if (column++, character === 10)
    column = 1, line++;
  return character;
}
function peek() {
  return charat(characters, position);
}
function caret() {
  return position;
}
function slice(begin, end) {
  return substr(characters, begin, end);
}
function token(type) {
  switch (type) {
    // \0 \t \n \r \s whitespace token
    case 0:
    case 9:
    case 10:
    case 13:
    case 32:
      return 5;
    // ! + , / > @ ~ isolate token
    case 33:
    case 43:
    case 44:
    case 47:
    case 62:
    case 64:
    case 126:
    // ; { } breakpoint token
    case 59:
    case 123:
    case 125:
      return 4;
    // : accompanied token
    case 58:
      return 3;
    // " ' ( [ opening delimit token
    case 34:
    case 39:
    case 40:
    case 91:
      return 2;
    // ) ] closing delimit token
    case 41:
    case 93:
      return 1;
  }
  return 0;
}
function alloc(value) {
  return line = column = 1, length = strlen(characters = value), position = 0, [];
}
function dealloc(value) {
  return characters = "", value;
}
function delimit(type) {
  return trim(slice(position - 1, delimiter(type === 91 ? type + 2 : type === 40 ? type + 1 : type)));
}
function whitespace(type) {
  while (character = peek())
    if (character < 33)
      next();
    else
      break;
  return token(type) > 2 || token(character) > 3 ? "" : " ";
}
function escaping(index, count) {
  while (--count && next())
    if (character < 48 || character > 102 || character > 57 && character < 65 || character > 70 && character < 97)
      break;
  return slice(index, caret() + (count < 6 && peek() == 32 && next() == 32));
}
function delimiter(type) {
  while (next())
    switch (character) {
      // ] ) " '
      case type:
        return position;
      // " '
      case 34:
      case 39:
        if (type !== 34 && type !== 39)
          delimiter(character);
        break;
      // (
      case 40:
        if (type === 41)
          delimiter(type);
        break;
      // \
      case 92:
        next();
        break;
    }
  return position;
}
function commenter(type, index) {
  while (next())
    if (type + character === 47 + 10)
      break;
    else if (type + character === 42 + 42 && peek() === 47)
      break;
  return "/*" + slice(index, position - 1) + "*" + from(type === 47 ? type : next());
}
function identifier(index) {
  while (!token(peek()))
    next();
  return slice(index, position);
}

// node_modules/stylis/src/Parser.js
function compile(value) {
  return dealloc(parse("", null, null, null, [""], value = alloc(value), 0, [0], value));
}
function parse(value, root, parent, rule, rules2, rulesets, pseudo, points, declarations) {
  var index = 0;
  var offset = 0;
  var length2 = pseudo;
  var atrule = 0;
  var property = 0;
  var previous = 0;
  var variable = 1;
  var scanning = 1;
  var ampersand = 1;
  var character2 = 0;
  var type = "";
  var props = rules2;
  var children = rulesets;
  var reference = rule;
  var characters2 = type;
  while (scanning)
    switch (previous = character2, character2 = next()) {
      // (
      case 40:
        if (previous != 108 && charat(characters2, length2 - 1) == 58) {
          if (indexof(characters2 += replace(delimit(character2), "&", "&\f"), "&\f") != -1)
            ampersand = -1;
          break;
        }
      // " ' [
      case 34:
      case 39:
      case 91:
        characters2 += delimit(character2);
        break;
      // \t \n \r \s
      case 9:
      case 10:
      case 13:
      case 32:
        characters2 += whitespace(previous);
        break;
      // \
      case 92:
        characters2 += escaping(caret() - 1, 7);
        continue;
      // /
      case 47:
        switch (peek()) {
          case 42:
          case 47:
            append(comment(commenter(next(), caret()), root, parent), declarations);
            break;
          default:
            characters2 += "/";
        }
        break;
      // {
      case 123 * variable:
        points[index++] = strlen(characters2) * ampersand;
      // } ; \0
      case 125 * variable:
      case 59:
      case 0:
        switch (character2) {
          // \0 }
          case 0:
          case 125:
            scanning = 0;
          // ;
          case 59 + offset:
            if (ampersand == -1) characters2 = replace(characters2, /\f/g, "");
            if (property > 0 && strlen(characters2) - length2)
              append(property > 32 ? declaration(characters2 + ";", rule, parent, length2 - 1) : declaration(replace(characters2, " ", "") + ";", rule, parent, length2 - 2), declarations);
            break;
          // @ ;
          case 59:
            characters2 += ";";
          // { rule/at-rule
          default:
            append(reference = ruleset(characters2, root, parent, index, offset, rules2, points, type, props = [], children = [], length2), rulesets);
            if (character2 === 123)
              if (offset === 0)
                parse(characters2, root, reference, reference, props, rulesets, length2, points, children);
              else
                switch (atrule === 99 && charat(characters2, 3) === 110 ? 100 : atrule) {
                  // d l m s
                  case 100:
                  case 108:
                  case 109:
                  case 115:
                    parse(value, reference, reference, rule && append(ruleset(value, reference, reference, 0, 0, rules2, points, type, rules2, props = [], length2), children), rules2, children, length2, points, rule ? props : children);
                    break;
                  default:
                    parse(characters2, reference, reference, reference, [""], children, 0, points, children);
                }
        }
        index = offset = property = 0, variable = ampersand = 1, type = characters2 = "", length2 = pseudo;
        break;
      // :
      case 58:
        length2 = 1 + strlen(characters2), property = previous;
      default:
        if (variable < 1) {
          if (character2 == 123)
            --variable;
          else if (character2 == 125 && variable++ == 0 && prev() == 125)
            continue;
        }
        switch (characters2 += from(character2), character2 * variable) {
          // &
          case 38:
            ampersand = offset > 0 ? 1 : (characters2 += "\f", -1);
            break;
          // ,
          case 44:
            points[index++] = (strlen(characters2) - 1) * ampersand, ampersand = 1;
            break;
          // @
          case 64:
            if (peek() === 45)
              characters2 += delimit(next());
            atrule = peek(), offset = length2 = strlen(type = characters2 += identifier(caret())), character2++;
            break;
          // -
          case 45:
            if (previous === 45 && strlen(characters2) == 2)
              variable = 0;
        }
    }
  return rulesets;
}
function ruleset(value, root, parent, index, offset, rules2, points, type, props, children, length2) {
  var post = offset - 1;
  var rule = offset === 0 ? rules2 : [""];
  var size = sizeof(rule);
  for (var i = 0, j = 0, k = 0; i < index; ++i)
    for (var x = 0, y = substr(value, post + 1, post = abs(j = points[i])), z = value; x < size; ++x)
      if (z = trim(j > 0 ? rule[x] + " " + y : replace(y, /&\f/g, rule[x])))
        props[k++] = z;
  return node(value, root, parent, offset === 0 ? RULESET : type, props, children, length2);
}
function comment(value, root, parent) {
  return node(value, root, parent, COMMENT, from(char()), substr(value, 2, -2), 0);
}
function declaration(value, root, parent, length2) {
  return node(value, root, parent, DECLARATION, substr(value, 0, length2), substr(value, length2 + 1, -1), length2);
}

// node_modules/stylis/src/Serializer.js
function serialize(children, callback) {
  var output = "";
  var length2 = sizeof(children);
  for (var i = 0; i < length2; i++)
    output += callback(children[i], i, children, callback) || "";
  return output;
}
function stringify(element2, index, children, callback) {
  switch (element2.type) {
    case LAYER:
      if (element2.children.length) break;
    case IMPORT:
    case DECLARATION:
      return element2.return = element2.return || element2.value;
    case COMMENT:
      return "";
    case KEYFRAMES:
      return element2.return = element2.value + "{" + serialize(element2.children, callback) + "}";
    case RULESET:
      element2.value = element2.props.join(",");
  }
  return strlen(children = serialize(element2.children, callback)) ? element2.return = element2.value + "{" + children + "}" : "";
}

// node_modules/stylis/src/Middleware.js
function middleware(collection) {
  var length2 = sizeof(collection);
  return function(element2, index, children, callback) {
    var output = "";
    for (var i = 0; i < length2; i++)
      output += collection[i](element2, index, children, callback) || "";
    return output;
  };
}
function rulesheet(callback) {
  return function(element2) {
    if (!element2.root) {
      if (element2 = element2.return)
        callback(element2);
    }
  };
}

// node_modules/@emotion/memoize/dist/emotion-memoize.esm.js
function memoize(fn) {
  var cache3 = /* @__PURE__ */ Object.create(null);
  return function(arg) {
    if (cache3[arg] === void 0) cache3[arg] = fn(arg);
    return cache3[arg];
  };
}

// node_modules/@emotion/cache/dist/emotion-cache.browser.esm.js
var identifierWithPointTracking = function identifierWithPointTracking2(begin, points, index) {
  var previous = 0;
  var character2 = 0;
  while (true) {
    previous = character2;
    character2 = peek();
    if (previous === 38 && character2 === 12) {
      points[index] = 1;
    }
    if (token(character2)) {
      break;
    }
    next();
  }
  return slice(begin, position);
};
var toRules = function toRules2(parsed, points) {
  var index = -1;
  var character2 = 44;
  do {
    switch (token(character2)) {
      case 0:
        if (character2 === 38 && peek() === 12) {
          points[index] = 1;
        }
        parsed[index] += identifierWithPointTracking(position - 1, points, index);
        break;
      case 2:
        parsed[index] += delimit(character2);
        break;
      case 4:
        if (character2 === 44) {
          parsed[++index] = peek() === 58 ? "&\f" : "";
          points[index] = parsed[index].length;
          break;
        }
      // fallthrough
      default:
        parsed[index] += from(character2);
    }
  } while (character2 = next());
  return parsed;
};
var getRules = function getRules2(value, points) {
  return dealloc(toRules(alloc(value), points));
};
var fixedElements = /* @__PURE__ */ new WeakMap();
var compat = function compat2(element2) {
  if (element2.type !== "rule" || !element2.parent || // positive .length indicates that this rule contains pseudo
  // negative .length indicates that this rule has been already prefixed
  element2.length < 1) {
    return;
  }
  var value = element2.value;
  var parent = element2.parent;
  var isImplicitRule = element2.column === parent.column && element2.line === parent.line;
  while (parent.type !== "rule") {
    parent = parent.parent;
    if (!parent) return;
  }
  if (element2.props.length === 1 && value.charCodeAt(0) !== 58 && !fixedElements.get(parent)) {
    return;
  }
  if (isImplicitRule) {
    return;
  }
  fixedElements.set(element2, true);
  var points = [];
  var rules2 = getRules(value, points);
  var parentRules = parent.props;
  for (var i = 0, k = 0; i < rules2.length; i++) {
    for (var j = 0; j < parentRules.length; j++, k++) {
      element2.props[k] = points[i] ? rules2[i].replace(/&\f/g, parentRules[j]) : parentRules[j] + " " + rules2[i];
    }
  }
};
var removeLabel = function removeLabel2(element2) {
  if (element2.type === "decl") {
    var value = element2.value;
    if (
      // charcode for l
      value.charCodeAt(0) === 108 && // charcode for b
      value.charCodeAt(2) === 98
    ) {
      element2["return"] = "";
      element2.value = "";
    }
  }
};
function prefix(value, length2) {
  switch (hash(value, length2)) {
    // color-adjust
    case 5103:
      return WEBKIT + "print-" + value + value;
    // animation, animation-(delay|direction|duration|fill-mode|iteration-count|name|play-state|timing-function)
    case 5737:
    case 4201:
    case 3177:
    case 3433:
    case 1641:
    case 4457:
    case 2921:
    // text-decoration, filter, clip-path, backface-visibility, column, box-decoration-break
    case 5572:
    case 6356:
    case 5844:
    case 3191:
    case 6645:
    case 3005:
    // mask, mask-image, mask-(mode|clip|size), mask-(repeat|origin), mask-position, mask-composite,
    case 6391:
    case 5879:
    case 5623:
    case 6135:
    case 4599:
    case 4855:
    // background-clip, columns, column-(count|fill|gap|rule|rule-color|rule-style|rule-width|span|width)
    case 4215:
    case 6389:
    case 5109:
    case 5365:
    case 5621:
    case 3829:
      return WEBKIT + value + value;
    // appearance, user-select, transform, hyphens, text-size-adjust
    case 5349:
    case 4246:
    case 4810:
    case 6968:
    case 2756:
      return WEBKIT + value + MOZ + value + MS + value + value;
    // flex, flex-direction
    case 6828:
    case 4268:
      return WEBKIT + value + MS + value + value;
    // order
    case 6165:
      return WEBKIT + value + MS + "flex-" + value + value;
    // align-items
    case 5187:
      return WEBKIT + value + replace(value, /(\w+).+(:[^]+)/, WEBKIT + "box-$1$2" + MS + "flex-$1$2") + value;
    // align-self
    case 5443:
      return WEBKIT + value + MS + "flex-item-" + replace(value, /flex-|-self/, "") + value;
    // align-content
    case 4675:
      return WEBKIT + value + MS + "flex-line-pack" + replace(value, /align-content|flex-|-self/, "") + value;
    // flex-shrink
    case 5548:
      return WEBKIT + value + MS + replace(value, "shrink", "negative") + value;
    // flex-basis
    case 5292:
      return WEBKIT + value + MS + replace(value, "basis", "preferred-size") + value;
    // flex-grow
    case 6060:
      return WEBKIT + "box-" + replace(value, "-grow", "") + WEBKIT + value + MS + replace(value, "grow", "positive") + value;
    // transition
    case 4554:
      return WEBKIT + replace(value, /([^-])(transform)/g, "$1" + WEBKIT + "$2") + value;
    // cursor
    case 6187:
      return replace(replace(replace(value, /(zoom-|grab)/, WEBKIT + "$1"), /(image-set)/, WEBKIT + "$1"), value, "") + value;
    // background, background-image
    case 5495:
    case 3959:
      return replace(value, /(image-set\([^]*)/, WEBKIT + "$1$`$1");
    // justify-content
    case 4968:
      return replace(replace(value, /(.+:)(flex-)?(.*)/, WEBKIT + "box-pack:$3" + MS + "flex-pack:$3"), /s.+-b[^;]+/, "justify") + WEBKIT + value + value;
    // (margin|padding)-inline-(start|end)
    case 4095:
    case 3583:
    case 4068:
    case 2532:
      return replace(value, /(.+)-inline(.+)/, WEBKIT + "$1$2") + value;
    // (min|max)?(width|height|inline-size|block-size)
    case 8116:
    case 7059:
    case 5753:
    case 5535:
    case 5445:
    case 5701:
    case 4933:
    case 4677:
    case 5533:
    case 5789:
    case 5021:
    case 4765:
      if (strlen(value) - 1 - length2 > 6) switch (charat(value, length2 + 1)) {
        // (m)ax-content, (m)in-content
        case 109:
          if (charat(value, length2 + 4) !== 45) break;
        // (f)ill-available, (f)it-content
        case 102:
          return replace(value, /(.+:)(.+)-([^]+)/, "$1" + WEBKIT + "$2-$3$1" + MOZ + (charat(value, length2 + 3) == 108 ? "$3" : "$2-$3")) + value;
        // (s)tretch
        case 115:
          return ~indexof(value, "stretch") ? prefix(replace(value, "stretch", "fill-available"), length2) + value : value;
      }
      break;
    // position: sticky
    case 4949:
      if (charat(value, length2 + 1) !== 115) break;
    // display: (flex|inline-flex)
    case 6444:
      switch (charat(value, strlen(value) - 3 - (~indexof(value, "!important") && 10))) {
        // stic(k)y
        case 107:
          return replace(value, ":", ":" + WEBKIT) + value;
        // (inline-)?fl(e)x
        case 101:
          return replace(value, /(.+:)([^;!]+)(;|!.+)?/, "$1" + WEBKIT + (charat(value, 14) === 45 ? "inline-" : "") + "box$3$1" + WEBKIT + "$2$3$1" + MS + "$2box$3") + value;
      }
      break;
    // writing-mode
    case 5936:
      switch (charat(value, length2 + 11)) {
        // vertical-l(r)
        case 114:
          return WEBKIT + value + MS + replace(value, /[svh]\w+-[tblr]{2}/, "tb") + value;
        // vertical-r(l)
        case 108:
          return WEBKIT + value + MS + replace(value, /[svh]\w+-[tblr]{2}/, "tb-rl") + value;
        // horizontal(-)tb
        case 45:
          return WEBKIT + value + MS + replace(value, /[svh]\w+-[tblr]{2}/, "lr") + value;
      }
      return WEBKIT + value + MS + value + value;
  }
  return value;
}
var prefixer = function prefixer2(element2, index, children, callback) {
  if (element2.length > -1) {
    if (!element2["return"]) switch (element2.type) {
      case DECLARATION:
        element2["return"] = prefix(element2.value, element2.length);
        break;
      case KEYFRAMES:
        return serialize([copy(element2, {
          value: replace(element2.value, "@", "@" + WEBKIT)
        })], callback);
      case RULESET:
        if (element2.length) return combine(element2.props, function(value) {
          switch (match(value, /(::plac\w+|:read-\w+)/)) {
            // :read-(only|write)
            case ":read-only":
            case ":read-write":
              return serialize([copy(element2, {
                props: [replace(value, /:(read-\w+)/, ":" + MOZ + "$1")]
              })], callback);
            // :placeholder
            case "::placeholder":
              return serialize([copy(element2, {
                props: [replace(value, /:(plac\w+)/, ":" + WEBKIT + "input-$1")]
              }), copy(element2, {
                props: [replace(value, /:(plac\w+)/, ":" + MOZ + "$1")]
              }), copy(element2, {
                props: [replace(value, /:(plac\w+)/, MS + "input-$1")]
              })], callback);
          }
          return "";
        });
    }
  }
};
var defaultStylisPlugins = [prefixer];
var createCache = function createCache2(options) {
  var key = options.key;
  if (key === "css") {
    var ssrStyles = document.querySelectorAll("style[data-emotion]:not([data-s])");
    Array.prototype.forEach.call(ssrStyles, function(node2) {
      var dataEmotionAttribute = node2.getAttribute("data-emotion");
      if (dataEmotionAttribute.indexOf(" ") === -1) {
        return;
      }
      document.head.appendChild(node2);
      node2.setAttribute("data-s", "");
    });
  }
  var stylisPlugins = options.stylisPlugins || defaultStylisPlugins;
  var inserted = {};
  var container;
  var nodesToHydrate = [];
  {
    container = options.container || document.head;
    Array.prototype.forEach.call(
      // this means we will ignore elements which don't have a space in them which
      // means that the style elements we're looking at are only Emotion 11 server-rendered style elements
      document.querySelectorAll('style[data-emotion^="' + key + ' "]'),
      function(node2) {
        var attrib = node2.getAttribute("data-emotion").split(" ");
        for (var i = 1; i < attrib.length; i++) {
          inserted[attrib[i]] = true;
        }
        nodesToHydrate.push(node2);
      }
    );
  }
  var _insert;
  var omnipresentPlugins = [compat, removeLabel];
  {
    var currentSheet;
    var finalizingPlugins = [stringify, rulesheet(function(rule) {
      currentSheet.insert(rule);
    })];
    var serializer = middleware(omnipresentPlugins.concat(stylisPlugins, finalizingPlugins));
    var stylis = function stylis2(styles) {
      return serialize(compile(styles), serializer);
    };
    _insert = function insert(selector, serialized, sheet2, shouldCache) {
      currentSheet = sheet2;
      stylis(selector ? selector + "{" + serialized.styles + "}" : serialized.styles);
      if (shouldCache) {
        cache3.inserted[serialized.name] = true;
      }
    };
  }
  var cache3 = {
    key,
    sheet: new StyleSheet({
      key,
      container,
      nonce: options.nonce,
      speedy: options.speedy,
      prepend: options.prepend,
      insertionPoint: options.insertionPoint
    }),
    nonce: options.nonce,
    inserted,
    registered: {},
    insert: _insert
  };
  cache3.sheet.hydrate(nodesToHydrate);
  return cache3;
};

// node_modules/@emotion/hash/dist/emotion-hash.esm.js
function murmur2(str) {
  var h = 0;
  var k, i = 0, len = str.length;
  for (; len >= 4; ++i, len -= 4) {
    k = str.charCodeAt(i) & 255 | (str.charCodeAt(++i) & 255) << 8 | (str.charCodeAt(++i) & 255) << 16 | (str.charCodeAt(++i) & 255) << 24;
    k = /* Math.imul(k, m): */
    (k & 65535) * 1540483477 + ((k >>> 16) * 59797 << 16);
    k ^= /* k >>> r: */
    k >>> 24;
    h = /* Math.imul(k, m): */
    (k & 65535) * 1540483477 + ((k >>> 16) * 59797 << 16) ^ /* Math.imul(h, m): */
    (h & 65535) * 1540483477 + ((h >>> 16) * 59797 << 16);
  }
  switch (len) {
    case 3:
      h ^= (str.charCodeAt(i + 2) & 255) << 16;
    case 2:
      h ^= (str.charCodeAt(i + 1) & 255) << 8;
    case 1:
      h ^= str.charCodeAt(i) & 255;
      h = /* Math.imul(h, m): */
      (h & 65535) * 1540483477 + ((h >>> 16) * 59797 << 16);
  }
  h ^= h >>> 13;
  h = /* Math.imul(h, m): */
  (h & 65535) * 1540483477 + ((h >>> 16) * 59797 << 16);
  return ((h ^ h >>> 15) >>> 0).toString(36);
}

// node_modules/@emotion/unitless/dist/emotion-unitless.esm.js
var unitlessKeys = {
  animationIterationCount: 1,
  aspectRatio: 1,
  borderImageOutset: 1,
  borderImageSlice: 1,
  borderImageWidth: 1,
  boxFlex: 1,
  boxFlexGroup: 1,
  boxOrdinalGroup: 1,
  columnCount: 1,
  columns: 1,
  flex: 1,
  flexGrow: 1,
  flexPositive: 1,
  flexShrink: 1,
  flexNegative: 1,
  flexOrder: 1,
  gridRow: 1,
  gridRowEnd: 1,
  gridRowSpan: 1,
  gridRowStart: 1,
  gridColumn: 1,
  gridColumnEnd: 1,
  gridColumnSpan: 1,
  gridColumnStart: 1,
  msGridRow: 1,
  msGridRowSpan: 1,
  msGridColumn: 1,
  msGridColumnSpan: 1,
  fontWeight: 1,
  lineHeight: 1,
  opacity: 1,
  order: 1,
  orphans: 1,
  scale: 1,
  tabSize: 1,
  widows: 1,
  zIndex: 1,
  zoom: 1,
  WebkitLineClamp: 1,
  // SVG-related properties
  fillOpacity: 1,
  floodOpacity: 1,
  stopOpacity: 1,
  strokeDasharray: 1,
  strokeDashoffset: 1,
  strokeMiterlimit: 1,
  strokeOpacity: 1,
  strokeWidth: 1
};

// node_modules/@emotion/serialize/dist/emotion-serialize.esm.js
var isDevelopment2 = false;
var hyphenateRegex = /[A-Z]|^ms/g;
var animationRegex = /_EMO_([^_]+?)_([^]*?)_EMO_/g;
var isCustomProperty = function isCustomProperty2(property) {
  return property.charCodeAt(1) === 45;
};
var isProcessableValue = function isProcessableValue2(value) {
  return value != null && typeof value !== "boolean";
};
var processStyleName = /* @__PURE__ */ memoize(function(styleName) {
  return isCustomProperty(styleName) ? styleName : styleName.replace(hyphenateRegex, "-$&").toLowerCase();
});
var processStyleValue = function processStyleValue2(key, value) {
  switch (key) {
    case "animation":
    case "animationName": {
      if (typeof value === "string") {
        return value.replace(animationRegex, function(match2, p1, p2) {
          cursor = {
            name: p1,
            styles: p2,
            next: cursor
          };
          return p1;
        });
      }
    }
  }
  if (unitlessKeys[key] !== 1 && !isCustomProperty(key) && typeof value === "number" && value !== 0) {
    return value + "px";
  }
  return value;
};
var noComponentSelectorMessage = "Component selectors can only be used in conjunction with @emotion/babel-plugin, the swc Emotion plugin, or another Emotion-aware compiler transform.";
function handleInterpolation(mergedProps, registered, interpolation) {
  if (interpolation == null) {
    return "";
  }
  var componentSelector = interpolation;
  if (componentSelector.__emotion_styles !== void 0) {
    return componentSelector;
  }
  switch (typeof interpolation) {
    case "boolean": {
      return "";
    }
    case "object": {
      var keyframes2 = interpolation;
      if (keyframes2.anim === 1) {
        cursor = {
          name: keyframes2.name,
          styles: keyframes2.styles,
          next: cursor
        };
        return keyframes2.name;
      }
      var serializedStyles = interpolation;
      if (serializedStyles.styles !== void 0) {
        var next2 = serializedStyles.next;
        if (next2 !== void 0) {
          while (next2 !== void 0) {
            cursor = {
              name: next2.name,
              styles: next2.styles,
              next: cursor
            };
            next2 = next2.next;
          }
        }
        var styles = serializedStyles.styles + ";";
        return styles;
      }
      return createStringFromObject(mergedProps, registered, interpolation);
    }
    case "function": {
      if (mergedProps !== void 0) {
        var previousCursor = cursor;
        var result = interpolation(mergedProps);
        cursor = previousCursor;
        return handleInterpolation(mergedProps, registered, result);
      }
      break;
    }
  }
  var asString = interpolation;
  if (registered == null) {
    return asString;
  }
  var cached = registered[asString];
  return cached !== void 0 ? cached : asString;
}
function createStringFromObject(mergedProps, registered, obj) {
  var string = "";
  if (Array.isArray(obj)) {
    for (var i = 0; i < obj.length; i++) {
      string += handleInterpolation(mergedProps, registered, obj[i]) + ";";
    }
  } else {
    for (var key in obj) {
      var value = obj[key];
      if (typeof value !== "object") {
        var asString = value;
        if (registered != null && registered[asString] !== void 0) {
          string += key + "{" + registered[asString] + "}";
        } else if (isProcessableValue(asString)) {
          string += processStyleName(key) + ":" + processStyleValue(key, asString) + ";";
        }
      } else {
        if (key === "NO_COMPONENT_SELECTOR" && isDevelopment2) {
          throw new Error(noComponentSelectorMessage);
        }
        if (Array.isArray(value) && typeof value[0] === "string" && (registered == null || registered[value[0]] === void 0)) {
          for (var _i = 0; _i < value.length; _i++) {
            if (isProcessableValue(value[_i])) {
              string += processStyleName(key) + ":" + processStyleValue(key, value[_i]) + ";";
            }
          }
        } else {
          var interpolated = handleInterpolation(mergedProps, registered, value);
          switch (key) {
            case "animation":
            case "animationName": {
              string += processStyleName(key) + ":" + interpolated + ";";
              break;
            }
            default: {
              string += key + "{" + interpolated + "}";
            }
          }
        }
      }
    }
  }
  return string;
}
var labelPattern = /label:\s*([^\s;{]+)\s*(;|$)/g;
var cursor;
function serializeStyles(args, registered, mergedProps) {
  if (args.length === 1 && typeof args[0] === "object" && args[0] !== null && args[0].styles !== void 0) {
    return args[0];
  }
  var stringMode = true;
  var styles = "";
  cursor = void 0;
  var strings = args[0];
  if (strings == null || strings.raw === void 0) {
    stringMode = false;
    styles += handleInterpolation(mergedProps, registered, strings);
  } else {
    var asTemplateStringsArr = strings;
    styles += asTemplateStringsArr[0];
  }
  for (var i = 1; i < args.length; i++) {
    styles += handleInterpolation(mergedProps, registered, args[i]);
    if (stringMode) {
      var templateStringsArr = strings;
      styles += templateStringsArr[i];
    }
  }
  labelPattern.lastIndex = 0;
  var identifierName = "";
  var match2;
  while ((match2 = labelPattern.exec(styles)) !== null) {
    identifierName += "-" + match2[1];
  }
  var name = murmur2(styles) + identifierName;
  return {
    name,
    styles,
    next: cursor
  };
}

// node_modules/@emotion/utils/dist/emotion-utils.browser.esm.js
var isBrowser = true;
function getRegisteredStyles(registered, registeredStyles, classNames) {
  var rawClassName = "";
  classNames.split(" ").forEach(function(className) {
    if (registered[className] !== void 0) {
      registeredStyles.push(registered[className] + ";");
    } else if (className) {
      rawClassName += className + " ";
    }
  });
  return rawClassName;
}
var registerStyles = function registerStyles2(cache3, serialized, isStringTag) {
  var className = cache3.key + "-" + serialized.name;
  if (
    // we only need to add the styles to the registered cache if the
    // class name could be used further down
    // the tree but if it's a string tag, we know it won't
    // so we don't have to add it to registered cache.
    // this improves memory usage since we can avoid storing the whole style string
    (isStringTag === false || // we need to always store it if we're in compat mode and
    // in node since emotion-server relies on whether a style is in
    // the registered cache to know whether a style is global or not
    // also, note that this check will be dead code eliminated in the browser
    isBrowser === false) && cache3.registered[className] === void 0
  ) {
    cache3.registered[className] = serialized.styles;
  }
};
var insertStyles = function insertStyles2(cache3, serialized, isStringTag) {
  registerStyles(cache3, serialized, isStringTag);
  var className = cache3.key + "-" + serialized.name;
  if (cache3.inserted[serialized.name] === void 0) {
    var current = serialized;
    do {
      cache3.insert(serialized === current ? "." + className : "", current, cache3.sheet, true);
      current = current.next;
    } while (current !== void 0);
  }
};

// node_modules/@emotion/css/create-instance/dist/emotion-css-create-instance.esm.js
function insertWithoutScoping(cache3, serialized) {
  if (cache3.inserted[serialized.name] === void 0) {
    return cache3.insert("", serialized, cache3.sheet, true);
  }
}
function merge(registered, css2, className) {
  var registeredStyles = [];
  var rawClassName = getRegisteredStyles(registered, registeredStyles, className);
  if (registeredStyles.length < 2) {
    return className;
  }
  return rawClassName + css2(registeredStyles);
}
var createEmotion = function createEmotion2(options) {
  var cache3 = createCache(options);
  cache3.sheet.speedy = function(value) {
    this.isSpeedy = value;
  };
  cache3.compat = true;
  var css2 = function css3() {
    for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) {
      args[_key] = arguments[_key];
    }
    var serialized = serializeStyles(args, cache3.registered, void 0);
    insertStyles(cache3, serialized, false);
    return cache3.key + "-" + serialized.name;
  };
  var keyframes2 = function keyframes3() {
    for (var _len2 = arguments.length, args = new Array(_len2), _key2 = 0; _key2 < _len2; _key2++) {
      args[_key2] = arguments[_key2];
    }
    var serialized = serializeStyles(args, cache3.registered);
    var animation = "animation-" + serialized.name;
    insertWithoutScoping(cache3, {
      name: serialized.name,
      styles: "@keyframes " + animation + "{" + serialized.styles + "}"
    });
    return animation;
  };
  var injectGlobal2 = function injectGlobal3() {
    for (var _len3 = arguments.length, args = new Array(_len3), _key3 = 0; _key3 < _len3; _key3++) {
      args[_key3] = arguments[_key3];
    }
    var serialized = serializeStyles(args, cache3.registered);
    insertWithoutScoping(cache3, serialized);
  };
  var cx2 = function cx3() {
    for (var _len4 = arguments.length, args = new Array(_len4), _key4 = 0; _key4 < _len4; _key4++) {
      args[_key4] = arguments[_key4];
    }
    return merge(cache3.registered, css2, classnames(args));
  };
  return {
    css: css2,
    cx: cx2,
    injectGlobal: injectGlobal2,
    keyframes: keyframes2,
    hydrate: function hydrate2(ids) {
      ids.forEach(function(key) {
        cache3.inserted[key] = true;
      });
    },
    flush: function flush2() {
      cache3.registered = {};
      cache3.inserted = {};
      cache3.sheet.flush();
    },
    sheet: cache3.sheet,
    cache: cache3,
    getRegisteredStyles: getRegisteredStyles.bind(null, cache3.registered),
    merge: merge.bind(null, cache3.registered, css2)
  };
};
var classnames = function classnames2(args) {
  var cls = "";
  for (var i = 0; i < args.length; i++) {
    var arg = args[i];
    if (arg == null) continue;
    var toAdd = void 0;
    switch (typeof arg) {
      case "boolean":
        break;
      case "object": {
        if (Array.isArray(arg)) {
          toAdd = classnames2(arg);
        } else {
          toAdd = "";
          for (var k in arg) {
            if (arg[k] && k) {
              toAdd && (toAdd += " ");
              toAdd += k;
            }
          }
        }
        break;
      }
      default: {
        toAdd = arg;
      }
    }
    if (toAdd) {
      cls && (cls += " ");
      cls += toAdd;
    }
  }
  return cls;
};

// node_modules/@emotion/css/dist/emotion-css.esm.js
var _createEmotion = createEmotion({
  key: "css"
});
var flush = _createEmotion.flush;
var hydrate = _createEmotion.hydrate;
var cx = _createEmotion.cx;
var merge2 = _createEmotion.merge;
var getRegisteredStyles2 = _createEmotion.getRegisteredStyles;
var injectGlobal = _createEmotion.injectGlobal;
var keyframes = _createEmotion.keyframes;
var css = _createEmotion.css;
var sheet = _createEmotion.sheet;
var cache = _createEmotion.cache;

// .tmp/src/typescript.js
function parseTypeScript(code, raise) {
  const PUNCTUATION = /\?\?=|\.\.\.|===|!==|\*\*=|<<=|&&=|\|\|=|=>|\?\?|\?\.(?!\d)|==|!=|<=|<<|\+\+|--|\+=|-=|\*=|\/=|%=|&=|\|=|\^=|\*\*|&&|\|\||[{}()[\];,<>=!~?:.+\-*/%&|^@#]/y;
  const SPACES = /(?:\s|\/\/.*|\/\*[^]*?\*\/)*/y;
  const NAME = /#?(?:[\w$\u0080-\uffff]|\\u\{?\w+\}?)+/y;
  const NUMBER = /0[xob][\da-f_]+n?|(?:\d[\d_]*\.?[\d_]*|\.\d[\d_]*)(?:e[+-]?[\d_]+)?n?/iy;
  const PARAMETERS = new RegExp(`${SPACES.source}[^\\s<(\\d"'\`]`, "y");
  const TYPE_PARAMETERS = new RegExp(`${SPACES.source}(?:(?:const|in|out)\\s+)*${NAME.source}${SPACES.source}(?:[,=>]|extends\\b)`, "y");
  const STRING = /"(?:[^"\\\n]|\\[^])*"|'(?:[^'\\\n]|\\[^])*'/y;
  const REGEX = /\/(?:[^\\/[\n]|\\.|\[(?:[^\]\\\n]|\\.)*\])+\/\w*/y;
  const CLOSING_ARROW = />[>=]*/y;
  const PREFIX = /^(?:[!~+-]|\+\+|--|typeof|void|delete|await)$/;
  const MODIFIER = /^(?:public|private|protected|override|abstract|readonly|declare)$/;
  const precedence = {};
  ["??", "||", "&&", "|", "^", "&", "== != === !==", "< > <= >= in instanceof as satisfies", "<< >> >>>", "+ -", "* / %", "**"].forEach((names, i) => names.split(" ").forEach((x) => {
    precedence[x] = i + 1;
  }));
  let pos = 0, start = 0, end = 0, text = "", kind = "", has_endline = false;
  const edits = [];
  const not_arrows = /* @__PURE__ */ new Set();
  const used = /* @__PURE__ */ new Set();
  const tested = /* @__PURE__ */ new Set();
  const imports2 = [], local_exports = [];
  class Mismatch {
    index = start;
    constructor(message) {
      this.message = message;
    }
  }
  const fail = (message) => {
    throw new Mismatch(message ?? (text ? `Unexpected ${text}` : "Unexpected end of the code"));
  };
  const match2 = (re) => {
    re.lastIndex = pos;
    return re.exec(code)?.[0];
  };
  function next2() {
    end = pos;
    pos += match2(SPACES).length;
    has_endline = code.slice(end, pos).includes("\n");
    start = pos;
    const c = code[pos];
    if (c === void 0) {
      text = "";
      kind = "end";
      return;
    }
    if (c === "`") {
      text = c;
      kind = "template";
      pos++;
      return;
    }
    if (c === '"' || c === "'") {
      kind = "string";
      text = match2(STRING);
    } else if (text = /[\d.]/.test(c) && match2(NUMBER)) kind = "number";
    else if (text = match2(NAME)) kind = "name";
    else {
      kind = "punctuation";
      text = match2(PUNCTUATION);
    }
    if (!text) {
      text = c;
      fail();
    }
    pos += text.length;
  }
  const is = (x) => text === x && kind !== "string";
  const isName = () => kind === "name";
  const eat = (x) => is(x) && (next2(), true);
  const need = (x) => eat(x) || fail();
  const take = () => {
    const x = text;
    next2();
    return x;
  };
  const name = () => isName() ? take() : fail();
  const save = () => [pos, start, end, text, kind, has_endline, edits.length];
  const restore = (s) => {
    [pos, start, end, text, kind, has_endline] = s;
    edits.length = s[6];
  };
  const node2 = (t, begin, props) => ({ t, begin, end, ...props });
  const peek2 = (test, skip = next2) => {
    const s = save();
    try {
      skip();
      return test();
    } finally {
      restore(s);
    }
  };
  function attempt3(parse2) {
    const s = save();
    try {
      const result = parse2();
      if (result) return result;
    } catch (e) {
      if (!(e instanceof Mismatch)) throw e;
    }
    restore(s);
  }
  const edit = (begin, end2, text2 = "") => {
    edits.push([begin, end2, text2]);
  };
  function remove(parse2, text2) {
    const begin = start, { length: length2 } = edits;
    const result = parse2();
    edits.length = length2;
    edit(begin, end, text2);
    return result;
  }
  function list(close, parse2) {
    const items = [];
    while (!is(close)) {
      items.push(parse2());
      if (!eat(",") && !is(close)) fail();
    }
    return items;
  }
  function template(parse2) {
    const parts = [];
    for (; ; ) {
      const c = code[pos++];
      if (c === void 0) fail("Unterminated string");
      if (c === "\\") pos++;
      else if (c === "`") {
        next2();
        return parts;
      } else if (c === "$" && code[pos] === "{") {
        pos++;
        next2();
        parts.push(parse2());
        if (!is("}")) fail();
      }
    }
  }
  function skipBrackets() {
    const close = { "{": "}", "[": "]", "(": ")" }[text] ?? fail();
    next2();
    while (!is(close)) {
      if (kind === "end") fail();
      if (kind === "template") template(type);
      else if (kind === "punctuation" && "{[(".includes(text)) skipBrackets();
      else next2();
    }
    next2();
  }
  function typeArguments() {
    need("<");
    const args = list(">", type);
    pos = start + 1;
    next2();
    return args;
  }
  function typeParameters() {
    if (!eat("<")) return;
    const params = list(">", () => {
      while (/^(const|in|out)$/.test(text) && peek2(isName)) next2();
      return { name: name(), extends: eat("extends") && type(), default: eat("=") && type() };
    });
    next2();
    return params;
  }
  function signature(begin = start) {
    return node2("function type", begin, { type_params: typeParameters(), params: parameters(), returns: (eat(":") || eat("=>")) && type() });
  }
  function members2() {
    const type_node = node2("object type", start, { members: [] });
    need("{");
    while (!eat("}")) {
      const begin = start;
      while (/^(readonly|get|set|static|[+-])$/.test(text) && peek2(() => isName() || kind === "string" || is("["))) next2();
      if (is("[") && peek2(() => is(":") || is("in"), () => {
        next2();
        next2();
      })) {
        next2();
        next2();
        if (eat("in")) type_node.is_open = true;
        else next2();
        type();
        if (eat("as")) type();
        need("]");
        if (is("+") || is("-")) next2();
        eat("?");
        const value = eat(":") && type();
        if (!type_node.is_open) type_node.index = value;
      } else if (is("(") || is("<")) (type_node.calls ??= []).push(signature());
      else if (is("new") && peek2(() => is("(") || is("<"))) {
        next2();
        signature();
        type_node.is_open = true;
      } else {
        if (is("[")) type_node.is_open = true;
        const key = propertyName();
        const optional = eat("?");
        type_node.members.push(node2("member", begin, { name: key, optional, type: is("(") || is("<") ? signature() : eat(":") && type() }));
      }
      if (!eat(",") && !eat(";") && !is("}") && !has_endline) fail();
    }
    type_node.end = end;
    return type_node;
  }
  function isAngle() {
    if (is("<<")) {
      text = "<";
      pos = start + 1;
    }
    return is("<");
  }
  function primaryType() {
    const begin = start;
    if (is("(")) {
      if (peek2(() => is(")") || is("...") || is("{") || is("[") || isName()) && peek2(() => is("=>"), skipBrackets)) return signature();
      next2();
      const inner = type();
      need(")");
      return inner;
    }
    if (is("<")) return signature();
    if (is("{")) return members2();
    if (is("[")) {
      next2();
      const items = list("]", () => {
        const rest = eat("...");
        if (isName() && peek2(() => is(":") || is("?") && peek2(() => is(":")))) next2();
        let optional = eat("?");
        eat(":");
        const item = type();
        optional = eat("?") || optional;
        return { type: item, optional, rest };
      });
      next2();
      return node2("tuple type", begin, { items });
    }
    if (kind === "template") {
      template(type);
      return node2("name type", begin, { name: "string" });
    }
    if (kind === "string" || kind === "number" || is("-")) {
      const sign = eat("-") ? -1 : 1;
      const value = kind === "string" ? unquote(take()) : sign * parseFloat(take().replace(/_/g, ""));
      return node2("literal type", begin, { value });
    }
    if (!isName()) fail();
    if ((is("abstract") || is("new")) && peek2(() => is("new") || is("(") || is("<"))) {
      next2();
      eat("new");
      signature();
      return node2("any type", begin);
    }
    if (/^(keyof|unique|readonly|infer|asserts)$/.test(text) && peek2(() => !has_endline && (kind !== "punctuation" || /^[{[(]$/.test(text)))) {
      const operator = take();
      const inner = suffixedType();
      if (operator === "infer" && is("extends")) attempt3(() => {
        next2();
        type(true);
        return is_in_condition || !is("?");
      });
      return operator === "readonly" ? inner : operator === "asserts" ? node2("guard type", begin, { is_void: true }) : node2(operator === "keyof" ? "keyof type" : "any type", begin, { type: inner });
    }
    if (is("typeof") || is("import")) {
      const is_import = is("import");
      next2();
      if (is_import || is("import")) {
        eat("import");
        skipBrackets();
        while (eat(".")) next2();
        if (isAngle()) typeArguments();
        return node2("any type", begin);
      }
      const path = [take()];
      while (eat(".")) path.push(take());
      if (isAngle() && !has_endline) typeArguments();
      return node2("typeof type", begin, { path });
    }
    let full = take();
    while (eat(".")) full += "." + take();
    if (is("is") && !has_endline) {
      next2();
      type();
      return node2("guard type", begin);
    }
    if (/^(true|false|null|undefined)$/.test(full)) return node2("literal type", begin, { value: { true: true, false: false, null: null }[full] });
    return node2("name type", begin, { name: full, args: isAngle() && !has_endline ? typeArguments() : [] });
  }
  function suffixedType() {
    const begin = start;
    let result = primaryType();
    while (is("[") && !has_endline) {
      next2();
      if (eat("]")) result = node2("array type", begin, { item: result });
      else {
        const index = type();
        need("]");
        result = node2("index type", begin, { object: result, index });
      }
    }
    return result;
  }
  function combinedType(operator, parse2) {
    const begin = start;
    eat(operator);
    const types2 = [parse2()];
    while (eat(operator)) types2.push(parse2());
    return types2.length === 1 ? types2[0] : node2(operator === "|" ? "union type" : "intersection type", begin, { types: types2 });
  }
  let is_in_condition = false;
  function type(is_condition) {
    const begin = start;
    const was_in_condition = is_in_condition;
    let result;
    is_in_condition = is_condition === true;
    try {
      result = combinedType("|", () => combinedType("&", suffixedType));
    } finally {
      is_in_condition = was_in_condition;
    }
    if (is_condition === true || has_endline || !eat("extends")) return result;
    type(true);
    need("?");
    type();
    need(":");
    type();
    return node2("any type", begin);
  }
  const annotation = () => is(":") ? remove(() => {
    next2();
    return type();
  }) : void 0;
  const removedTypeParameters = () => is("<") ? remove(typeParameters) : void 0;
  const removedTypeArguments = () => remove(typeArguments);
  function pattern() {
    const begin = start;
    if (eat("{")) {
      const items = list("}", () => {
        const begin2 = start;
        if (eat("...")) return { rest: true, target: pattern() };
        const is_name = isName();
        const key = propertyName();
        const target = eat(":") ? pattern() : is_name ? node2("name", begin2, { name: key }) : fail();
        return { name: key, begin: begin2, target, default: eat("=") && assignment() };
      });
      next2();
      return node2("object pattern", begin, { items });
    }
    if (eat("[")) {
      const items = [];
      while (!eat("]")) {
        if (eat(",")) {
          items.push(null);
          continue;
        }
        items.push({ rest: eat("..."), target: pattern(), default: eat("=") && assignment() });
        if (!eat(",") && !is("]")) fail();
      }
      return node2("array pattern", begin, { items });
    }
    return node2("name", begin, { name: name() });
  }
  function propertyName() {
    if (eat("[")) {
      const inner = assignment();
      need("]");
      return inner.t === "literal" ? String(inner.value) : void 0;
    }
    if (kind === "punctuation" || kind === "end" || kind === "template") fail();
    return kind === "string" ? unquote(take()) : take();
  }
  function parameters() {
    const params = [];
    need("(");
    while (!eat(")")) {
      decorators();
      if (is("this")) {
        remove(() => {
          next2();
          if (eat(":")) type();
          eat(",");
        });
        continue;
      }
      const begin = start;
      let is_property = false;
      while (MODIFIER.test(text) && peek2(() => isName() || is("{") || is("["))) {
        remove(next2);
        is_property = true;
      }
      const rest = eat("...");
      const target = pattern();
      const optional = is("?") && (remove(next2), true);
      const type_node = annotation();
      params.push(node2("param", begin, { target, rest, optional, is_property, type: type_node, default: eat("=") && assignment() }));
      if (!eat(",") && !is(")")) fail();
    }
    return params;
  }
  const functionBody = () => is("{") ? block() : assignment();
  function arrow(is_in_condition2, props) {
    if (not_arrows.has(start) || !match2(is("(") ? PARAMETERS : TYPE_PARAMETERS)) return;
    const begin = start;
    const result = attempt3(() => {
      const type_params = removedTypeParameters();
      const open = start;
      const params = parameters();
      const close = end - 1;
      const returns = annotation();
      if (!is("=>") || has_endline) return;
      if (props?.is_async && code.slice(begin, open).includes("\n")) {
        edits.find((x) => x[0] === begin)[2] = "(";
        edit(open, open + 1);
      }
      if (returns && code.slice(close, end).includes("\n")) {
        edits.pop();
        edit(close, end - 1);
        edit(end - 1, end, ")");
      }
      next2();
      const body2 = functionBody();
      return !(returns && is_in_condition2 && !is(":")) && node2("function", begin, { is_arrow: true, type_params, params, returns, body: body2, ...props });
    });
    if (!result) not_arrows.add(begin);
    return result;
  }
  function func(props) {
    const begin = start;
    need("function");
    const is_generator = eat("*");
    const name_begin = start;
    const fn_name = isName() ? take() : void 0;
    return Object.assign(method(), { begin, name: fn_name, name_begin, is_generator, has_own_this: true, ...props });
  }
  function method(has_properties) {
    const begin = start;
    const type_params = removedTypeParameters(), params = parameters(), returns = annotation();
    const properties = has_properties ? params.filter((x) => x.is_property).map((x) => x.target.name) : [];
    const body2 = is("{") ? block(properties) : void 0;
    return node2("function", begin, { type_params, params, returns, body: body2 });
  }
  function decorators() {
    while (eat("@")) {
      if (is("(")) primary();
      else operand();
    }
  }
  function expression() {
    const begin = start;
    const items = [assignment()];
    while (eat(",")) items.push(assignment());
    return items.length === 1 ? items[0] : node2("sequence", begin, { items });
  }
  function assignment(is_in_condition2) {
    const begin = start;
    if (is("yield")) {
      next2();
      eat("*");
      return node2("yield", begin, { value: has_endline || /^[)\]};,:]?$/.test(text) ? void 0 : assignment() });
    }
    if (is("async") && peek2(() => !has_endline && (is("(") || is("<") || isName() && peek2(() => is("=>"))))) {
      const result = attempt3(() => {
        next2();
        if (!isName()) return arrow(is_in_condition2, { is_async: true, begin });
        return singleArrow(begin, { is_async: true });
      });
      if (result) return result;
    }
    if (is("(") || is("<")) {
      const result = arrow(is_in_condition2);
      if (result) return result;
    }
    if (isName() && peek2(() => is("=>") && !has_endline)) return singleArrow(begin);
    const left = binary(1);
    if (eat("?")) {
      const yes = assignment(true);
      need(":");
      return node2("condition", begin, { test: left, yes, no: assignment(is_in_condition2) });
    }
    const operator = is(">") ? operatorAt() : text;
    if (kind !== "punctuation" || !/^(?:[+\-*/%&|^]|\*\*|<<|>>>?|&&|\|\||\?\?)?=$/.test(operator)) return left;
    pos = start + operator.length;
    next2();
    return node2("assignment", begin, { operator, left, right: assignment(is_in_condition2) });
  }
  function singleArrow(begin, props) {
    const params = [node2("param", start, { target: node2("name", start, { name: name() }) })];
    need("=>");
    const body2 = functionBody();
    return node2("function", begin, { is_arrow: true, params, body: body2, ...props });
  }
  const operatorAt = () => {
    CLOSING_ARROW.lastIndex = start;
    return CLOSING_ARROW.exec(code)[0];
  };
  function binary(level) {
    const begin = start;
    let left = operand();
    for (; ; ) {
      const operator = is(">") ? operatorAt() : text;
      const own = kind === "string" ? 0 : precedence[operator];
      if (!own || own < level || !Object.hasOwn(precedence, operator)) return left;
      if (operator === "as" || operator === "satisfies") {
        if (has_endline) return left;
        left = remove(() => {
          next2();
          if (eat("const")) return node2("as", begin, { value: left, is_const: true });
          const type_node = type();
          return node2("as", begin, { value: left, type: type_node, is_check: operator === "satisfies" });
        });
        continue;
      }
      pos = start + operator.length;
      next2();
      const right = binary(own + 1);
      left = node2("binary", begin, { operator, left, right });
    }
  }
  function operand() {
    const begin = start;
    if (kind !== "string" && PREFIX.test(text)) {
      const operator = take();
      const value = operand();
      return node2("unary", begin, { operator, value });
    }
    let left = primary();
    for (; ; ) {
      if (is("!") && !has_endline) {
        remove(next2);
        left = node2("nonnull", begin, { value: left });
      } else if ((is("++") || is("--")) && !has_endline) {
        next2();
        left = node2("unary", begin, { operator: "++", value: left });
      } else if (is(".") || is("?.")) {
        const is_optional = eat("?.") || !eat(".");
        if (is_optional && !isName()) {
          left.is_optional = true;
          continue;
        }
        const name_begin = start;
        const property = name();
        left = node2("member", begin, { object: left, name: property, name_begin, is_optional: is_optional || left.is_optional });
      } else if (is("[")) {
        next2();
        const index = expression();
        need("]");
        left = node2("index", begin, { object: left, index, is_optional: left.is_optional });
      } else if (is("(")) {
        const args = callArguments();
        left = node2("call", begin, { callee: left, args, is_optional: left.is_optional });
      } else if (kind === "template") {
        template(expression);
        left = node2("unknown", begin, { items: [left] });
      } else if (is("<")) {
        const type_args = attempt3(() => {
          const args2 = removedTypeArguments();
          return (is("(") || kind === "template" || kind === "end" || has_endline || kind === "punctuation" && !/^[<\-+/{[!~]/.test(text)) && args2;
        });
        if (!type_args) return left;
        if (!is("(")) continue;
        const args = callArguments();
        left = node2("call", begin, { callee: left, type_args, args });
      } else return left;
    }
  }
  function callArguments() {
    need("(");
    const args = list(")", spreadable);
    next2();
    return args;
  }
  function spreadable() {
    const begin = start;
    if (!eat("...")) return assignment();
    const value = assignment();
    return node2("spread", begin, { value });
  }
  function primary() {
    const begin = start;
    if (kind === "template") {
      const items = template(expression);
      return node2("template", begin, { items });
    }
    if (kind === "string") {
      const value = unquote(take());
      return node2("literal", begin, { value });
    }
    if (kind === "number") {
      const x = take();
      return node2("literal", begin, { value: x.endsWith("n") && !/^0x/i.test(x) ? void 0 : Number(x.replace(/_/g, "")) });
    }
    if (isName()) {
      switch (text) {
        case "function":
          return func();
        case "async":
          if (peek2(() => is("function") && !has_endline)) {
            next2();
            return func({ is_async: true, begin });
          }
          break;
        case "class":
          return classBody();
        case "new": {
          next2();
          if (eat(".")) {
            next2();
            return node2("unknown", begin, { items: [] });
          }
          let callee = primary();
          for (; ; ) {
            if (eat(".")) callee = node2("member", begin, { object: callee, name_begin: start, name: name() });
            else if (is("[")) {
              next2();
              expression();
              need("]");
              callee = node2("unknown", begin, { items: [callee] });
            } else break;
          }
          const type_args = is("<") ? removedTypeArguments() : void 0;
          const args = is("(") ? callArguments() : [];
          return node2("new", begin, { callee, type_args, args });
        }
        case "true":
        case "false":
        case "null": {
          const value2 = { true: true, false: false, null: null }[take()];
          return node2("literal", begin, { value: value2 });
        }
        case "import":
          next2();
          if (eat(".")) next2();
          return node2("unknown", begin, { items: [] });
      }
      const value = take();
      used.add(value);
      if (!is(".")) tested.add(value);
      return node2("name", begin, { name: value });
    }
    switch (text) {
      case "(": {
        next2();
        const inner = expression();
        need(")");
        return inner;
      }
      case "[": {
        next2();
        const items = [];
        while (!eat("]")) {
          if (eat(",")) {
            items.push(void 0);
            continue;
          }
          items.push(spreadable());
          if (!eat(",") && !is("]")) fail();
        }
        return node2("array", begin, { items });
      }
      case "{":
        return object();
      case "<": {
        const element2 = jsx();
        next2();
        return element2;
      }
      case "@":
        decorators();
        return classBody();
      case "/":
      case "/=":
        pos = start;
        text = match2(REGEX) ?? fail();
        pos += text.length;
        next2();
        return node2("unknown", begin, { items: [] });
    }
    fail();
  }
  function object() {
    const begin = start;
    next2();
    const items = list("}", () => {
      const begin2 = start;
      if (eat("...")) {
        const value2 = assignment();
        return node2("spread", begin2, { value: value2 });
      }
      let accessor;
      while (/^(async|get|set)$/.test(text) && peek2(() => kind !== "punctuation" || /^[[*]$/.test(text))) accessor = take();
      const is_generator = eat("*");
      const is_name = isName();
      const key = propertyName();
      let value;
      if (is("(") || is("<")) {
        value = Object.assign(method(), { is_async: accessor === "async", is_generator });
        if (accessor === "get" || accessor === "set") value = node2("unknown", begin2, { items: [value] });
      } else if (eat(":")) value = assignment();
      else if (!is_name) fail();
      else {
        value = node2("name", begin2, { name: key });
        used.add(key);
        if (eat("=")) assignment();
      }
      return node2("property", begin2, { name: key, value });
    });
    next2();
    return node2("object", begin, { items });
  }
  function jsx() {
    const begin = start;
    const close = (props2) => {
      pos = start + 1;
      end = pos;
      return node2("jsx", begin, props2);
    };
    const tagName = () => {
      const begin2 = start;
      if (isName()) next2();
      while (kind === "punctuation" && /^(\.|--?|:|-=)$/.test(text)) {
        next2();
        if (isName() || kind === "number") next2();
      }
      return node2("tag", begin2, { name: code.slice(begin2, end) });
    };
    const braces = (parse2) => {
      next2();
      const value = parse2();
      if (!is("}")) fail();
      return value;
    };
    next2();
    const tag = tagName();
    used.add(tag.name.split(".")[0]);
    const type_args = is("<") ? removedTypeArguments() : void 0;
    const attributes = [], children = [];
    while (!is(">") && !is("/")) {
      if (is("{")) {
        attributes.push(braces(spreadable));
        next2();
      } else if (isName()) {
        const attribute = tagName();
        attribute.t = "attribute";
        if (is("=")) {
          pos += match2(SPACES).length;
          const c = code[pos];
          if (c === '"' || c === "'") {
            const begin2 = pos;
            pos = code.indexOf(c, pos + 1) + 1 || fail("Unterminated string");
            next2();
            attribute.value = node2("literal", begin2, { value: code.slice(begin2 + 1, end - 1) });
          } else {
            next2();
            attribute.value = is("{") ? braces(expression) : jsx();
            next2();
          }
        }
        attributes.push(attribute);
      } else fail();
    }
    const props = { tag, type_args, attributes, children };
    if (eat("/")) return is(">") ? close(props) : fail();
    pos = start + 1;
    for (let text_begin = pos; ; ) {
      const c = code[pos];
      if (c === void 0) {
        start = begin;
        fail(`Unclosed tag <${tag.name}>`);
      }
      if (c !== "{" && c !== "<") {
        pos++;
        continue;
      }
      if (/\S/.test(code.slice(text_begin, pos))) children.push({ t: "literal", begin: text_begin, end: pos, value: "" });
      if (c === "{") {
        next2();
        const child = braces(() => is("}") ? void 0 : is("...") ? spreadable() : expression());
        if (child) children.push(child);
      } else {
        next2();
        if (peek2(() => is("/"))) {
          next2();
          next2();
          const closing = tagName();
          if (!is(">")) fail();
          if (closing.name !== tag.name) {
            start = begin;
            fail(`Unclosed tag <${tag.name}>`);
          }
          return close(props);
        }
        children.push(jsx());
      }
      text_begin = pos;
    }
  }
  function classBody() {
    const begin = start, items = [];
    need("class");
    const name_begin = start;
    const class_name = isName() && !is("extends") && !is("implements") ? take() : void 0;
    const type_params = removedTypeParameters();
    let parent, parent_args;
    if (eat("extends")) {
      parent = operand();
      if (is("<")) parent_args = removedTypeArguments();
    }
    if (is("implements")) remove(() => {
      do {
        next2();
        type();
      } while (is(","));
    });
    need("{");
    while (!eat("}")) {
      if (eat(";")) continue;
      decorators();
      const begin2 = start, { length: length2 } = edits;
      const isMember = () => kind !== "punctuation" || /^[[{*]$/.test(text);
      const modifiers = [];
      while (/^(static|async|get|set|accessor)$/.test(text) || MODIFIER.test(text)) {
        if (!peek2(isMember)) break;
        modifiers.push(text);
        if (MODIFIER.test(text)) remove(next2);
        else next2();
      }
      const has = (x) => modifiers.includes(x);
      let is_declared = has("declare") || has("abstract");
      if (is("{")) {
        items.push({ t: "field", value: block() });
        continue;
      }
      const is_generator = eat("*");
      if (is("[") && peek2(() => is(":"), () => {
        next2();
        next2();
      })) {
        next2();
        next2();
        next2();
        type();
        need("]");
        annotation();
        is_declared = true;
        items.push({ t: "index" });
      } else {
        const member = { name: propertyName(), is_static: has("static"), accessor: has("get") ? "get" : has("set") ? "set" : void 0 };
        if (is("?")) member.optional = true;
        if (is("?") || is("!")) remove(next2);
        if (is("(") || is("<")) {
          const value = Object.assign(method(member.name === "constructor"), { is_async: has("async"), is_generator });
          is_declared ||= !value.body;
          items.push(node2("method", begin2, { ...member, value }));
        } else {
          const type_node = annotation();
          items.push(node2("field", begin2, { ...member, type: type_node, value: eat("=") && assignment() }));
        }
      }
      if (is_declared) {
        eat(";");
        edits.length = length2;
        edit(begin2, end, ";");
      }
    }
    return node2("class", begin, { name: class_name, name_begin, type_params, parent, parent_args, items });
  }
  function block(properties = []) {
    const begin = start, items = [];
    need("{");
    let after = end;
    while (!is("}")) {
      const is_super = is("super");
      items.push(statement());
      if (is_super) after = end;
    }
    if (properties.length) edit(after, after, ";" + properties.map((x) => `this.${x}=${x};`).join(""));
    next2();
    return node2("block", begin, { items });
  }
  function variables() {
    const begin = start, keyword = take(), items = [];
    do {
      const begin2 = start;
      const target = pattern();
      if (is("!")) remove(next2);
      const type_node = annotation();
      const loop = (is("of") || is("in")) && take();
      items.push(node2("variable", begin2, { target, type: type_node, loop, value: loop ? expression() : eat("=") && assignment() }));
    } while (eat(","));
    return node2("variables", begin, { keyword, items });
  }
  function enumeration() {
    const begin = start, items = [];
    eat("const");
    need("enum");
    const name_begin = start, enum_name = name();
    need("{");
    const { length: length2 } = edits;
    const endlines = (a, b) => code.slice(a, b).replace(/[^\n]/g, "");
    let out = `var ${enum_name};(function(${enum_name}){let _=-1;`, last = begin;
    while (!is("}")) {
      const begin2 = start, key = propertyName(), quoted = JSON.stringify(key);
      let value, js = "_+1";
      if (eat("=")) {
        value = assignment();
        js = code.slice(value.begin, value.end);
        if (value.t !== "literal") js = js.replace(/[."'`]?[A-Za-z_$][\w$]*/g, (x) => items.some((y) => y.name === x) ? `${enum_name}.${x}` : x);
      }
      items.push(node2("enum member", begin2, { name: key, value }));
      out += `${endlines(last, begin2)}_=${enum_name}[${quoted}]=${js};if(typeof _=="number")${enum_name}[_]=${quoted};`;
      last = begin2;
      if (!eat(",") && !is("}")) fail();
    }
    next2();
    edits.length = length2;
    edit(begin, end, `${out}${endlines(last, end)}})(${enum_name}||(${enum_name}={}));`);
    return node2("enum", begin, { name: enum_name, name_begin, items });
  }
  function moduleNames() {
    need("{");
    const names = list("}", () => {
      const begin = start;
      const is_type = is("type") && peek2(() => !is(",") && !is("}") && (!is("as") || peek2(() => is("as") || isName() && peek2(() => is("as")))));
      if (is_type) next2();
      const name2 = moduleName();
      const item = { begin, name: name2, as: eat("as") ? moduleName() : name2 };
      if (is_type) item.is_type = true;
      item.end = is(",") ? pos : end;
      return item;
    });
    next2();
    return names;
  }
  const moduleName = () => kind === "string" ? unquote(take()) : take();
  function importStatement(begin) {
    next2();
    const names = [];
    const is_type = is("type") && peek2(() => is("{") || is("*") || isName() && (!is("from") || peek2(() => is("from"))));
    if (is_type) next2();
    if (isName()) {
      names.push({ begin: start, name: "default", as: take(), end: is(",") ? pos : end });
      if (is("=")) {
        edit(begin, begin + 6, "const ");
        next2();
        expression();
        eat(";");
        return node2("import", begin, { names, from: void 0 });
      }
      eat(",");
    }
    if (is("{")) names.push(...moduleNames());
    else if (eat("*")) {
      need("as");
      names.push({ begin: start, name: "*", as: take() });
    }
    if (kind !== "string") need("from");
    const from2 = unquote(take());
    if (is("with") || is("assert") && !has_endline) {
      next2();
      skipBrackets();
    }
    eat(";");
    const result = node2("import", begin, { names, from: from2 });
    if (is_type) {
      edit(begin, end, ";");
      names.forEach((x) => {
        x.is_type = true;
      });
    } else if (names.length) imports2.push(result);
    return result;
  }
  function exportStatement(begin) {
    next2();
    const is_type = is("type") && peek2(() => is("{") || is("*"));
    if (is_type) next2();
    if (is("{") || is("*")) {
      const names = is("{") ? moduleNames() : (next2(), [{ name: "*", as: eat("as") ? moduleName() : void 0 }]);
      const from2 = eat("from") ? unquote(take()) : void 0;
      eat(";");
      if (is_type) edit(begin, end, ";");
      else if (!from2) {
        names.forEach((x) => used.add(x.name));
        local_exports.push(...names);
      } else for (const x of names) if (x.is_type) edit(x.begin, x.end);
      return node2("export", begin, { names, from: from2 });
    }
    if (eat("=")) {
      edit(begin, begin + 6, "module.exports");
      const value2 = expression();
      eat(";");
      return value2;
    }
    const is_default = eat("default");
    const { length: length2 } = edits, inner = start;
    let value;
    if (is_default && !/^(interface|abstract|class|function|@)$/.test(text) && !(is("async") && peek2(() => is("function")))) {
      value = node2("default", begin, { value: assignment() });
      eat(";");
    } else value = statement();
    const last = edits.at(-1);
    if (edits.length > length2 && last[0] === inner && last[2] === ";") last[0] = begin;
    value.is_exported = true;
    value.is_default = is_default;
    return value;
  }
  function typeStatement() {
    const begin = start;
    const isBeforeName = () => peek2(() => isName() && !has_endline && !/^(in|instanceof|as|satisfies|of)$/.test(text));
    if (is("interface") && isBeforeName()) return remove(() => {
      next2();
      const name2 = take(), type_params = typeParameters(), parents = [];
      if (eat("extends")) do
        parents.push(type());
      while (eat(","));
      return node2("interface", begin, { name: name2, type_params, parents, type: members2() });
    }, ";");
    if (is("type") && isBeforeName()) return remove(() => {
      next2();
      const name2 = take(), type_params = typeParameters();
      need("=");
      const value = type();
      eat(";");
      return node2("alias", begin, { name: name2, type_params, type: value });
    }, ";");
    if ((is("namespace") || is("module")) && isBeforeName()) return remove(() => {
      const { length: length2 } = text;
      do
        next2();
      while (!is("{"));
      const { items } = block();
      if (items.some((x) => !/^(alias|interface|ambient)$/.test(x.t))) {
        start = begin;
        text = code.substr(begin, length2);
        fail("A namespace can only have types");
      }
      return node2("ambient", begin);
    }, ";");
    if (is("declare") && isBeforeName()) return remove(() => {
      next2();
      if (is("global") || is("module") || is("namespace")) {
        while (!is("{") && !eat(";")) next2();
        if (is("{")) skipBrackets();
        return node2("ambient", begin);
      }
      const value = statement(true);
      value.is_declared = true;
      return value;
    }, ";");
  }
  function group(begin, ...items) {
    return node2("block", begin, { items: items.filter(Boolean) });
  }
  function condition() {
    need("(");
    const value = expression();
    need(")");
    return value;
  }
  function statement(is_declared) {
    const begin = start;
    const declaration2 = isName() && typeStatement();
    if (declaration2) return declaration2;
    if (isName() || kind === "punctuation") switch (text) {
      case "{":
        return block();
      case ";":
        next2();
        return group(begin);
      case "@":
        decorators();
        return statement();
      case "let":
      case "using":
        if (!peek2(() => isName() && !is("in") && !is("instanceof") || is("{") || is("["))) break;
      // fallthrough
      case "var":
      case "const": {
        if (is("const") && peek2(() => is("enum"))) return enumeration();
        const result = variables();
        eat(";");
        return result;
      }
      case "enum":
        if (peek2(isName)) return enumeration();
        break;
      case "async":
        if (!peek2(() => is("function") && !has_endline)) break;
        next2();
        return functionStatement(begin, true);
      case "function":
        return functionStatement(begin);
      case "abstract":
        if (!peek2(() => is("class"))) break;
        remove(next2);
        return Object.assign(classBody(), { is_abstract: true });
      case "class":
        return classBody();
      case "if": {
        next2();
        const test = condition(), yes = statement();
        return group(begin, test, yes, eat("else") && statement());
      }
      case "while":
      case "with": {
        next2();
        const test = condition();
        return group(begin, test, statement());
      }
      case "do": {
        next2();
        const body2 = statement();
        need("while");
        const test = condition();
        eat(";");
        return group(begin, body2, test);
      }
      case "for": {
        next2();
        eat("await");
        need("(");
        const items = [];
        if (/^(var|let|const|using)$/.test(text)) items.push(variables());
        else if (!is(";")) {
          items.push(expression());
          if (eat("of")) items.push(expression());
        }
        if (eat(";")) {
          if (!is(";")) items.push(expression());
          need(";");
          if (!is(")")) items.push(expression());
        }
        need(")");
        return group(begin, ...items, statement());
      }
      case "switch": {
        next2();
        const items = [condition()];
        need("{");
        while (!eat("}")) {
          if (eat("case")) {
            items.push(expression());
            need(":");
          } else if (is("default") && peek2(() => is(":"))) {
            next2();
            next2();
          } else items.push(statement());
        }
        return group(begin, ...items);
      }
      case "try": {
        next2();
        const items = [block()];
        if (eat("catch")) {
          const param = eat("(") && node2("variables", start, { keyword: "let", items: [node2("variable", start, { target: pattern() })] });
          if (param) {
            annotation();
            need(")");
          }
          items.push(group(start, param, block()));
        }
        if (eat("finally")) items.push(block());
        return group(begin, ...items);
      }
      case "return":
      case "throw": {
        const is_return = take() === "return";
        const value2 = !has_endline && !is(";") && !is("}") && kind !== "end" ? expression() : void 0;
        eat(";");
        return is_return ? node2("return", begin, { value: value2 }) : Object.assign(group(begin, value2), { is_throw: true });
      }
      case "break":
      case "continue":
        next2();
        if (!has_endline && isName()) next2();
        eat(";");
        return group(begin);
      case "debugger":
        next2();
        eat(";");
        return group(begin);
      case "import":
        if (peek2(() => is("(") || is("."))) break;
        return importStatement(begin);
      case "export":
        return exportStatement(begin);
    }
    if (isName() && peek2(() => is(":"))) {
      next2();
      next2();
      return statement();
    }
    const value = expression();
    if (!eat(";") && !has_endline && !is("}") && kind !== "end" && !is_declared) fail();
    return value;
  }
  function functionStatement(begin, is_async) {
    const { length: length2 } = edits;
    const result = func({ is_async, is_statement: true, begin });
    if (!result.body) {
      eat(";");
      edits.length = length2;
      edit(begin, end, ";");
    }
    return result;
  }
  function applyEdits(code2, edits2) {
    let out = "", last = 0;
    for (const [begin, end2, text2] of edits2.sort((a, b) => a[0] - b[0] || b[1] - a[1])) {
      if (begin < last) continue;
      const is_code = text2.includes("\n") || text2.length > end2 - begin;
      out += code2.slice(last, begin) + text2 + (is_code ? "" : code2.slice(begin + text2.length, end2).replace(/[^\r\n\t]/g, " "));
      last = end2;
    }
    return out + code2.slice(last);
  }
  function unquote(text2) {
    return text2.slice(1, -1).replace(/\\(u\{[\da-f]+\}|u[\da-f]{4}|x[\da-f]{2}|[^])/gi, (_, x) => /^[ux]./i.test(x) ? String.fromCodePoint(parseInt(x.replace(/[^\da-f]/gi, ""), 16)) : { n: "\n", t: "	", r: "\r" }[x] ?? x);
  }
  const body = [];
  try {
    if (code.startsWith("#!")) pos = code.indexOf("\n");
    next2();
    while (kind !== "end") body.push(statement());
  } catch (e) {
    if (!(e instanceof Mismatch)) throw e;
    raise?.(e.message, e.index);
    throw Object.assign(new Error(e.message), { index: e.index });
  }
  const types = new Set(body.filter((x) => x.t === "alias" || x.t === "interface").map((x) => x.name));
  for (const x of body) if (x.t !== "alias" && x.t !== "interface") types.delete(x.name);
  for (const x of local_exports) if (x.is_type || types.has(x.name)) edit(x.begin, x.end);
  for (const { begin, end: end2, names } of imports2) {
    const removed = names.filter((x) => x.is_type || !used.has(x.as));
    if (removed.length === names.length) edit(begin, end2, ";");
    else for (const x of removed) edit(x.begin, x.end);
  }
  return { body, used, tested, js: applyEdits(code, edits) };
}

// .tmp/src/typecheck.js
var LIBRARY = `
interface Array<T>{length:number;at(i:number):T;concat(...x:any[]):T[];every(f:(x:T,i:number,all:T[])=>any):boolean;fill(x:T,a?:number,b?:number):T[];filter(f:(x:T,i:number,all:T[])=>any):T[];find(f:(x:T,i:number,all:T[])=>any):T|undefined;findIndex(f:(x:T,i:number,all:T[])=>any):number;flatMap<U>(f:(x:T,i:number,all:T[])=>U|U[]):U[];forEach(f:(x:T,i:number,all:T[])=>any):void;includes(x:T,a?:number):boolean;indexOf(x:T,a?:number):number;join(x?:string):string;map<U>(f:(x:T,i:number,all:T[])=>U):U[];pop():T|undefined;push(...x:T[]):number;reverse():T[];shift():T|undefined;slice(a?:number,b?:number):T[];some(f:(x:T,i:number,all:T[])=>any):boolean;sort(f?:(a:T,b:T)=>number):T[];unshift(...x:T[]):number}
interface String{length:number;charAt(i:number):string;charCodeAt(i:number):number;endsWith(x:string,a?:number):boolean;includes(x:string,a?:number):boolean;indexOf(x:string,a?:number):number;padEnd(n:number,x?:string):string;padStart(n:number,x?:string):string;repeat(n:number):string;slice(a?:number,b?:number):string;split(x:any,n?:number):string[];startsWith(x:string,a?:number):boolean;substring(a:number,b?:number):string;toLowerCase():string;toUpperCase():string;trim():string}
interface Number{toFixed(n?:number):string;toString(n?:number):string}
interface Promise<T>{then:any;catch:any;finally:any}
function parseInt(x:string,n?:number):number
function parseFloat(x:string):number
function isNaN(x:number):boolean
`;
var LILACT = `
interface RefObject<T>{current:T}
type FC<P={}>=(props:P)=>any
type FunctionComponent<P={}>=FC<P>
class Component<P,S>{props:P;state:S;context:any;setState(x:any,f?:()=>void):void;forceUpdate(f?:()=>void):void;constructor(props:P)}
class PureComponent<P,S> extends Component<P,S>{}
function createRef<T>():RefObject<T|null>
function use<T>(x:Promise<T>|{Provider:any,default:T}):T
function useSyncExternalStore<T>(a:any,f:()=>T,g?:any):T
function useState<T>(x:T|(()=>T)):[T,(x:T|((x:T)=>T))=>void]
function useState<T=undefined>():[T|undefined,(x:T|undefined|((x:T|undefined)=>T|undefined))=>void]
function useRef<T>(x?:T|null|undefined):RefObject<T>
function useMemo<T>(f:()=>T,d:any):T
function useCallback<T>(f:T,d:any):T
function useEffect(f:()=>any,d?:any):void
function useLayoutEffect(f:()=>any,d?:any):void
function useInsertionEffect(f:()=>any,d?:any):void
function useEffectEvent<T>(f:T):T
function useOptimistic<S>(x:S,f?:any):[S,(x:any)=>void]
function useFormStatus():{pending:boolean,data:any,method:any,action:any}
function flushSync<T>(f:()=>T):T
function useReducer<S,A>(f:(s:S,a:A)=>S,x:S,g?:any):[S,(a:A)=>void]
function useId(x?:string):string
function useDeferredValue<T>(x:T):T
function createContext<T>(x?:T):{Provider:FC<{value:T,children?:any}>,default:T,Consumer:any,displayName?:any}
function useContext<T>(x:{default:T}):T
function memo<T>(x:T,f?:(a:any,b:any)=>any):T
function forwardRef<R,P>(f:(props:P,ref:any)=>any):FC<P>
`;
var library_tree;
var lilact_tree;
var lilactTypes = () => lilact_tree ??= { ...parseTypeScript(LILACT), is_partial: true };
function findTypeErrors(path, code, tree, host2) {
  if (/^\s*\/\/\s*@ts-nocheck/m.test(code)) return [];
  const lines = code.split("\n");
  return checkTypes(path, tree, host2).map(({ index, message }) => {
    const before = code.slice(0, index).split("\n");
    return { message, lineNumber: before.length - 1, columnNumber: before.at(-1).length };
  }).filter((x) => !/@ts-(ignore|expect-error)/.test(lines[x.lineNumber - 1]));
}
function checkTypes(path, tree, host2) {
  const primitive = (name) => ({ k: "primitive", name });
  const ANY = primitive("any"), NEVER = primitive("never"), VOID = primitive("void"), OBJECT = primitive("object");
  const STRING = primitive("string"), NUMBER = primitive("number"), BOOLEAN = primitive("boolean");
  const literal = (value) => ({ k: "literal", value });
  const NULL = literal(null), UNDEFINED = literal(void 0);
  const PRIMITIVES = {
    any: ANY,
    unknown: ANY,
    never: NEVER,
    void: VOID,
    object: OBJECT,
    string: STRING,
    number: NUMBER,
    boolean: BOOLEAN,
    bigint: primitive("bigint"),
    symbol: primitive("symbol")
  };
  const PROTOTYPES = {
    string: String.prototype,
    number: Number.prototype,
    boolean: Boolean.prototype,
    bigint: BigInt.prototype,
    symbol: Symbol.prototype,
    array: [],
    tuple: [],
    function: Function.prototype
  };
  const lazy2 = (get) => ({ k: "lazy", get });
  const array = (item) => ({ k: "array", item });
  const object = (props, more) => ({ k: "object", props, ...more });
  const signature = (more) => ({ params: [], returns: ANY, ...more });
  const func = (...signatures) => ({ k: "function", signatures });
  function real(type) {
    while (type?.k === "lazy") {
      if (type.is_busy) return ANY;
      if (!type.value) {
        type.is_busy = true;
        try {
          type.value = type.get() ?? ANY;
        } finally {
          type.is_busy = false;
        }
      }
      type = type.value;
    }
    return type || ANY;
  }
  const isAny = (type) => real(type) === ANY;
  const isNothing = (type) => type === NULL || type === UNDEFINED || type === VOID;
  const membersOf2 = (type) => (type = real(type)).k === "union" ? type.types : [type];
  const withoutNothing = (type) => union(membersOf2(type).filter((x) => !isNothing(x)));
  function union(types) {
    const all = [];
    for (const x of types.flatMap(membersOf2)) {
      if (x === ANY) return ANY;
      if (x !== NEVER && !all.some((y) => y === x || x.k === y.k && (x.k === "literal" ? x.value === y.value : x.k === "primitive" && x.name === y.name))) all.push(x);
    }
    return all.length > 1 ? { k: "union", types: all } : all[0] ?? NEVER;
  }
  function widen(type) {
    type = real(type);
    if (isNothing(type)) return ANY;
    if (type.k === "literal") return type.enum ? type.enum() : { ...primitive(typeof type.value), is_loose: true };
    return type.k === "union" ? union(type.types.map(widen)) : type;
  }
  const nameOf = (type) => type.k === "literal" ? typeof type.value : type.name;
  function show(type, depth2 = 0) {
    type = real(type);
    const inner = (x) => show(x, depth2 + 1);
    const params = ({ params: params2, returns }) => `(${params2.map((x) => `${x.rest ? "..." : ""}${x.name}${x.optional ? "?" : ""}: ${inner(x.type)}`).join(", ")}) => ${inner(returns)}`;
    if (type.name && !(type.k === "object" && depth2 > 9)) return type.name;
    if (depth2 > 3) return "...";
    switch (type.k) {
      case "literal":
        return typeof type.value === "string" ? JSON.stringify(type.value) : String(type.value);
      case "union":
        return type.types.map(inner).join(" | ");
      case "array":
        return real(type.item).k === "union" ? `(${inner(type.item)})[]` : `${inner(type.item)}[]`;
      case "tuple":
        return `[${type.items.map(inner).join(", ")}]`;
      case "function":
        return params(type.signatures[0]);
      case "object": {
        if (type.of) return `Promise<${inner(type.of)}>`;
        const props = Object.entries(type.props).map(([name, x]) => `${name}${x.optional ? "?" : ""}: ${inner(x.type)};`);
        return props.length ? `{ ${props.slice(0, 5).join(" ")}${props.length > 5 ? " ..." : ""} }` : "{}";
      }
    }
    return "any";
  }
  let steps;
  const has = (object2, name) => Object.hasOwn(object2, name);
  function explain({ a, b, missing, name, reason }) {
    if (missing) return `Property '${missing}' is missing in type '${show(a)}' but required in type '${show(b)}'.`;
    return `Type '${show(a)}' is not assignable to type '${show(b)}'.${reason ? ` The types of '${name}' are incompatible: ${explain(reason)}` : ""}`;
  }
  function mismatch(a, b) {
    steps = 0;
    return compare(a, b, 0);
  }
  const required = ({ params }) => params.filter((x) => !x.optional && !x.rest && !(x.is_typed && membersOf2(x.type).some((y) => y === VOID || y === ANY || y.k === "parameter"))).length;
  function compare(a, b, depth2) {
    a = real(a);
    b = real(b);
    if (a === b || ++steps > 999 || a === ANY || b === ANY || a === NEVER || b === NEVER || a.k === "parameter" || b.k === "parameter" || depth2 > 4) return;
    const no = (more) => ({ a, b, ...more });
    if (a.k === "union") return a.types.some((x) => !compare(x, b, depth2)) ? void 0 : no();
    if (b.k === "union") {
      if (b.types.some((x) => !compare(a, x, depth2))) return;
      const types = b.types.filter((x) => !isNothing(x));
      return types.length === 1 ? compare(a, types[0], depth2) : no();
    }
    if (b === VOID) return a === UNDEFINED ? void 0 : no();
    if (isNothing(a) || isNothing(b)) return a.k === "literal" && b.k === "literal" && a.value === b.value || a === VOID && b === UNDEFINED ? void 0 : no();
    if (b.k === "literal") return a.k === "literal" ? a.value === b.value ? void 0 : no() : a.k === "primitive" && a.is_loose && a.name === typeof b.value ? void 0 : no();
    if (b === OBJECT) return PROTOTYPES[nameOf(a)] && a.k !== "object" ? no() : void 0;
    if (b.k === "primitive") return nameOf(a) === b.name && a.k !== "object" ? void 0 : no();
    if (a === OBJECT) return;
    if (b.k === "function") {
      if (a.k === "class" || a.k === "object" && (a.is_open || a.signatures)) return;
      if (a.k !== "function") return no();
      const [x, y] = [a.signatures[0], b.signatures[0]];
      if (a.signatures.length > 1 || b.signatures.length > 1 || x.type_params || y.type_params) return;
      if (!y.params.some((p) => p.rest) && required(x) > y.params.length) return no();
      if (x.params.some((p, i) => y.params[i] && !p.rest && !y.params[i].rest && compare(p.type, y.params[i].type, depth2 + 1) && compare(y.params[i].type, p.type, depth2 + 1))) return no();
      const returns = real(y.returns);
      return returns !== VOID && compare(x.returns, returns, depth2 + 1) ? no() : void 0;
    }
    const items = b.k === "array" ? () => b.item : (i) => b.items[i];
    if (b.k === "array" || b.k === "tuple") {
      if (a.k === "array") return b.k === "array" && compare(a.item, b.item, depth2 + 1) ? no() : void 0;
      if (b.is_open) return;
      if (a.k === "tuple") return b.k === "tuple" && a.items.length < b.required || a.items.some((x, i) => items(i) && compare(x, items(i), depth2 + 1)) || b.k === "tuple" && !b.is_open && a.items.length > b.items.length ? no() : void 0;
      return a.k === "object" && a.is_open ? void 0 : no();
    }
    if (b.k !== "object") return;
    if (a.k !== "object") {
      if (a.k === "function" || a.k === "class" || b.is_open) return;
      const prototype = PROTOTYPES[a.k === "primitive" || a.k === "literal" ? nameOf(a) : a.k] ?? {};
      return Object.keys(b.props).some((x) => !b.props[x].optional && !(x in prototype)) ? no() : void 0;
    }
    for (const name in b.props) {
      const { type, optional } = b.props[name];
      if (!has(a.props, name)) {
        if (optional || a.is_open || a.index) continue;
        return no({ missing: name });
      }
      const { type: own, optional: is_own_optional } = a.props[name];
      const reason = compare(own, optional || is_own_optional ? union([type, UNDEFINED]) : type, depth2 + 1);
      if (reason) return no({ name, reason });
    }
    if (b.index) {
      for (const name in a.props) if (compare(a.props[name].type, b.index, depth2 + 1)) return no();
    }
  }
  function instantiate(type, map) {
    type = real(type);
    const inner = (x) => x && lazy2(() => instantiate(x, map));
    if (type.is_closed) return type;
    switch (type.k) {
      case "parameter":
        return map.has(type) ? map.get(type) : type;
      case "union":
        return union(type.types.map((x) => instantiate(x, map)));
      case "array":
        return array(inner(type.item));
      case "tuple":
        return { ...type, items: type.items.map(inner) };
      case "function":
        return func(...type.signatures.map((x) => ({ ...x, params: x.params.map((p) => ({ ...p, type: inner(p.type) })), returns: inner(x.returns) })));
      case "object":
        if (type.is_open && !Object.keys(type.props).length) return type;
        return {
          ...type,
          name: void 0,
          index: inner(type.index),
          of: inner(type.of),
          props: Object.fromEntries(Object.entries(type.props).map(([name, x]) => [name, { ...x, type: inner(x.type) }]))
        };
    }
    return type;
  }
  function infer(type, given, map, depth2 = 0) {
    type = real(type);
    given = real(given);
    if (!depth2) steps = 0;
    if (depth2 > 4 || ++steps > 999) return;
    const go = (a, b) => infer(a, b, map, depth2 + 1);
    if (given === NEVER) return;
    if (type.k === "parameter") {
      if (!map.has(type)) return;
      const known2 = map.get(type);
      map.set(type, !known2 ? given : !mismatch(given, known2) ? known2 : union([known2, given]));
    } else if (type.k === "union") {
      const others = type.types.filter((x) => x.k !== "parameter" && x !== ANY);
      const rest = union(membersOf2(given).filter((x) => !others.some((y) => x === y || x.k === y.k && /^(function|array)$/.test(x.k))));
      for (const x of type.types) if (x.k !== "parameter") go(x, given);
      else if (rest !== NEVER) go(x, rest);
    } else if (type.k === "array") go(type.item, given.k === "tuple" ? union(given.items) : given.item ?? ANY);
    else if (type.k === "tuple" && given.k === "tuple") type.items.forEach((x, i) => given.items[i] && go(x, given.items[i]));
    else if (type.k === "function" && given.k === "function") {
      const [a, b] = [type.signatures[0], given.signatures[0]];
      a.params.forEach((x, i) => b.params[i] && !isAny(b.params[i].type) && go(x.type, b.params[i].type));
      go(a.returns, b.returns);
    } else if (type.k === "object" && given.k === "object") {
      for (const name in type.props) if (has(given.props, name)) go(type.props[name].type, given.props[name].type);
      if (type.of && given.of) go(type.of, given.of);
    } else if (given === ANY) {
      for (const x of [type.item, ...type.items ?? [], type.of]) if (x) go(x, ANY);
    }
  }
  class Scope {
    values = /* @__PURE__ */ new Map();
    types = /* @__PURE__ */ new Map();
    // home is the scope of the module, and body is the one of the function, that has the variables that are declared by var
    constructor(parent, more) {
      const { home: home2 = this, body = this, this_type } = parent?.path === "" ? {} : parent ?? {};
      Object.assign(this, { parent, home: home2, body, this_type, ...more });
    }
    find(kind, name) {
      return this[kind].get(name) ?? this.parent?.find(kind, name);
    }
  }
  const errors = [];
  const known = /* @__PURE__ */ new Map();
  const modules = /* @__PURE__ */ new Map();
  const patterns = /* @__PURE__ */ new Map();
  const pending = [];
  let depth = 0;
  let library, root;
  let home;
  const report2 = ({ begin }, message) => {
    if (home === root && !errors.some((x) => x.index === begin)) errors.push({ index: begin, message });
  };
  function within(scope, read) {
    const outer = home;
    home = scope.home;
    depth++;
    try {
      return read();
    } finally {
      home = outer;
      depth--;
    }
  }
  function moduleOf2(path2, tree2) {
    const scope = new Scope(path2 ? library : void 0, { path: path2, tree: tree2 });
    declareAll(tree2.body, scope);
    return scope;
  }
  function importedModule(from2, scope) {
    const loaded = from2 === void 0 ? void 0 : host2.load(from2, scope.home.path);
    if (!loaded?.tree) return loaded;
    if (loaded.path === root?.path) return root;
    if (!modules.has(loaded.path)) modules.set(loaded.path, Object.assign(moduleOf2(loaded.path, loaded.tree), { names: loaded.names }));
    return modules.get(loaded.path);
  }
  function exported(module, kind, name, seen = []) {
    if (!module?.tree || seen.includes(module)) return;
    const unknown = { type: ANY, make: () => ANY };
    if (module.tree.is_partial) return module[kind].get(name) ?? (module.names && !(name in module.names) ? void 0 : unknown);
    for (const x of module.tree.body) {
      if (x.t === "default" && name === "default") return kind === "values" ? { type: lazy2(() => widen(typeOf2(x.value, module))) } : x.value.t === "name" ? module.find(kind, x.value.name) : void 0;
      if (x.t === "export") for (const y of x.names) {
        if ((y.as ?? name) !== name) continue;
        if (x.from === void 0) {
          const own = module.find(kind, y.name);
          if (own) return own;
          continue;
        }
        if (y.name === "*" && y.as) return unknown;
        const source2 = importedModule(x.from, module);
        const other = source2?.tree && exported(source2, kind, y.name === "*" ? name : y.name, [...seen, module]) || y.name !== "*" && !source2?.tree && unknown;
        if (other) return other;
      }
      else if (x.is_exported) {
        if (x.is_default ? name === "default" : x.name === name) {
          const own = module[kind].get(x.name ?? "default");
          if (own) return own;
        }
        if (x.t === "variables" && !x.is_default && module[kind].has(name) && x.items.some((y) => namesOf(y.target).includes(name))) return module[kind].get(name);
      }
    }
  }
  const isComplete = (module, seen = []) => module?.tree && (seen.includes(module) || module.tree.body.every((x) => x.t !== "ambient" && !(x.t === "export" && x.from !== void 0 && x.names.some((y) => y.name === "*" && !isComplete(importedModule(x.from, module), [...seen, module])))));
  function namesOf(target) {
    return target.t === "name" ? [target.name] : target.items.flatMap((x) => x ? namesOf(x.target) : []);
  }
  function declareAll(items, scope) {
    for (const x of items) declare(x, scope, items);
  }
  function declare(x, scope, items) {
    const { name = "default" } = x;
    switch (x.t) {
      case "variables": {
        const items2 = [];
        patterns.set(x, items2);
        for (const y of x.items) {
          const type = lazy2(() => {
            if (y.type) return convert(y.type, scope);
            if (y.loop) return y.loop === "in" ? STRING : itemOf(typeOf2(y.value, scope));
            if (!y.value) return ANY;
            const given = typeOf2(y.value, scope);
            return x.keyword === "const" && !isNothing(real(given)) ? given : widen(given);
          });
          declarePattern(y.target, type, x.keyword === "var" ? scope.body : scope, items2, { is_constant: x.keyword === "const", may_be_tested: x.keyword !== "const" || !y.type && !/call|unary/.test(y.value?.t) });
        }
        break;
      }
      case "function": {
        const type = functionType(x, scope);
        const others = scope.values.get(name)?.signatures;
        if (others) {
          if (!x.body || !others.is_overloaded) others.push(type.signatures[0]);
        } else {
          const signatures = [type.signatures[0]];
          signatures.is_overloaded = !x.body;
          scope.values.set(name, { type: { k: "function", signatures }, signatures });
        }
        break;
      }
      case "class": {
        const type = lazy2(() => classType(x, scope));
        scope.values.set(name, { type });
        if (items.some((y) => y.t === "interface" && y.name === name)) x.is_merged = true;
        scope.types.set(name, { params: x.type_params, make: (args) => instanceOf(real(type), args) });
        break;
      }
      case "alias":
      case "interface": {
        const previous = scope.types.get(name);
        const make = (args) => {
          const inner = withTypeParameters(x.type_params, scope, args);
          let type = convert(x.type, inner);
          if (x.t === "interface") {
            for (const y of [...x.parents.map((y2) => convert(y2, inner)), previous?.make(args)]) if (y) type = merge3(y, type);
          }
          return args.length ? type : named(type, name, scope === scope.home && !x.type_params);
        };
        let own;
        scope.types.set(name, { params: x.type_params, make: (args) => args.length ? make(args) : own ??= lazy2(() => make(args)) });
        break;
      }
      case "enum": {
        let last = -1;
        const props = {};
        for (const y of x.items) {
          last = !y.value ? typeof last === "number" ? last + 1 : void 0 : y.value.t === "literal" ? y.value.value : void 0;
          props[y.name] = { type: last === void 0 ? ANY : { ...literal(last), name: `${name}.${y.name}`, enum: () => all } };
        }
        const all = union(Object.values(props).map((y) => y.type));
        if (!isAny(all)) all.name = name;
        scope.values.set(name, { type: object(props, { name: `typeof ${name}` }), is_constant: true });
        scope.types.set(name, { make: () => all });
        break;
      }
      case "import":
        for (const { begin, name: name2, as } of x.names) {
          const get = (kind) => {
            const module = importedModule(x.from, scope);
            if (!module) return;
            if (name2 === "*") return kind === "values" && module.tree ? { type: ANY } : void 0;
            const found = exported(module, kind, name2);
            const other = kind === "types" ? "values" : "types";
            if (!found && kind === "values" && (module.names ? tree.used.has(as) && !(name2 in module.names) : isComplete(module) && !exported(module, other, name2))) {
              if (scope === root) report2({ begin }, `Module '${JSON.stringify(x.from)}' has no exported member '${name2}'.`);
            }
            return found;
          };
          scope.values.set(as, { type: lazy2(() => get("values")?.type), is_constant: true });
          scope.types.set(as, { make: (args) => get("types")?.make(args) ?? ANY });
        }
        break;
    }
    if (x.is_default && name !== "default" && !scope.values.has("default")) {
      for (const kind of ["values", "types"]) if (scope[kind].has(name)) scope[kind].set("default", scope[kind].get(name));
    }
  }
  function named(type, name, is_closed) {
    type = real(type);
    return type.k !== "parameter" && !type.name ? { ...type, name, is_closed } : type;
  }
  function declarePattern(target, type, scope, items, more) {
    if (target.t === "name") {
      scope.values.set(target.name, { type, ...more });
      return;
    }
    target.items.forEach((x, i) => {
      if (!x) return;
      const item = lazy2(() => within(scope, () => {
        const whole = real(type);
        if (whole === ANY || x.rest) return x.rest && whole.k === "array" ? whole : ANY;
        let found = target.t === "array pattern" ? whole.k === "tuple" ? whole.items[i] : itemOf(whole) : x.name === void 0 ? ANY : property(whole, x.name, x);
        if (x.default) found = union([withoutNothing(found), widen(typeOf2(x.default, scope, found))]);
        return found;
      }));
      items.push(item);
      declarePattern(x.target, item, scope, items, more);
    });
  }
  const itemOf = (type) => {
    type = real(type);
    return type.k === "array" ? type.item : type.k === "tuple" ? union(type.items) : nameOf(type) === "string" ? STRING : ANY;
  };
  function withTypeParameters(params, scope, args) {
    if (!params?.length) return scope;
    const inner = new Scope(scope);
    inner.type_params = params.map((x, i) => {
      const type = args ? args[i] ?? (x.default ? lazy2(() => convert(x.default, inner)) : ANY) : { k: "parameter", name: x.name, default: x.default && lazy2(() => convert(x.default, inner)) };
      inner.types.set(x.name, { make: () => type });
      return type;
    });
    return inner;
  }
  function merge3(a, b) {
    a = real(a);
    b = real(b);
    if (a.k !== "object" || b.k !== "object") return a === ANY || b === ANY || a.k === "parameter" || b.k === "parameter" ? object({ ...a.props, ...b.props }, { is_open: true }) : ANY;
    const props = { ...a.props, ...b.props };
    for (const x in props) if (has(a.props, x) && has(b.props, x)) {
      const [y, z] = [a.props[x], b.props[x]];
      props[x] = { type: lazy2(() => real(y.type).k === "object" && real(z.type).k === "object" ? merge3(y.type, z.type) : z.type), optional: y.optional && z.optional };
    }
    return object(props, { is_open: a.is_open || b.is_open, index: a.index ?? b.index, signatures: a.signatures ?? b.signatures });
  }
  function convert(node2, scope) {
    const type = !node2 || depth > 200 ? ANY : within(scope, () => convertNode(node2, scope));
    return type === NEVER && node2.name !== "never" ? ANY : type;
  }
  function convertNode(node2, scope) {
    const later = (x) => x && lazy2(() => convert(x, scope));
    switch (node2.t) {
      case "literal type":
        return node2.value === null ? NULL : node2.value === void 0 ? UNDEFINED : literal(node2.value);
      case "array type":
        return array(later(node2.item));
      case "tuple type":
        return {
          k: "tuple",
          items: node2.items.filter((x) => !x.rest).map((x) => x.optional ? lazy2(() => union([convert(x.type, scope), UNDEFINED])) : later(x.type)),
          required: node2.items.filter((x) => !x.rest && !x.optional).length,
          is_open: node2.items.some((x) => x.rest)
        };
      case "union type":
        return union(node2.types.map((x) => convert(x, scope)));
      case "intersection type":
        return node2.types.map((x) => convert(x, scope)).reduce(merge3);
      case "guard type":
        return node2.is_void ? VOID : BOOLEAN;
      case "function type":
        return func(signatureOf(node2, scope));
      case "object type": {
        const props = {};
        for (const x of node2.members) {
          if (x.name === void 0) continue;
          const type = later(x.type);
          const { type: other } = has(props, x.name) ? props[x.name] : {};
          props[x.name] = { type: other ? lazy2(() => func(...real(other).signatures ?? [], ...real(type).signatures ?? [])) : type, optional: x.optional };
        }
        return node2.calls && !node2.members.length ? func(...node2.calls.map((x) => signatureOf(x, scope))) : object(props, { is_open: node2.is_open, index: later(node2.index), signatures: node2.calls });
      }
      case "keyof type": {
        const type = real(convert(node2.type, scope));
        return type.k === "object" && !type.is_open && !type.index ? union(Object.keys(type.props).map(literal)) : ANY;
      }
      case "typeof type": {
        const [first, ...rest] = node2.path;
        return rest.reduce((type, name) => property(type, name) ?? ANY, scope.find("values", first)?.type ?? ANY);
      }
      case "index type": {
        const type = real(convert(node2.object, scope)), index = real(convert(node2.index, scope));
        if (index === NUMBER) return itemOf(type);
        return type.k === "object" ? union(membersOf2(index).map((x) => x.k === "literal" && property(type, x.value) || ANY)) : ANY;
      }
      case "name type": {
        const { name } = node2;
        if (has(PRIMITIVES, name)) return PRIMITIVES[name];
        const args = node2.args.map(later);
        const [a, b] = args;
        const found = scope.find("types", name);
        if (found && !found.is_builtin && scope.find("types", name) !== library?.types.get(name)) return found.make(args);
        switch (name) {
          case "Array":
          case "ReadonlyArray":
            return array(a);
          case "Promise":
            return object({}, { is_open: true, of: a ?? ANY });
          case "Record": {
            const keys = membersOf2(a);
            return keys.every((x) => x.k === "literal") ? object(Object.fromEntries(keys.map((x) => [x.value, { type: b }]))) : object({}, { index: b });
          }
          case "Partial":
          case "Required":
          case "Readonly":
          case "Pick":
          case "Omit": {
            const type = real(a);
            if (type.k !== "object" || type.signatures) return ANY;
            const names = b && membersOf2(b).map((x) => x.value);
            if (names?.includes(void 0)) return ANY;
            const props = {};
            for (const x in type.props) if (!names || names.includes(x) === (name === "Pick")) props[x] = { ...type.props[x], optional: name === "Partial" || name !== "Required" && type.props[x].optional };
            return object(props, { is_open: type.is_open, index: type.index && (name === "Partial" ? ANY : type.index) });
          }
          case "NonNullable":
            return withoutNothing(a);
          case "Exclude":
          case "Extract":
            return membersOf2(b).includes(ANY) ? a : union(membersOf2(a).filter((x) => Boolean(mismatch(x, b)) === (name === "Exclude")));
          case "ReturnType":
            return real(a).signatures?.[0].returns ?? ANY;
        }
        return found?.make(args) ?? ANY;
      }
    }
    return ANY;
  }
  function signatureOf(node2, scope) {
    const inner = withTypeParameters(node2.type_params, scope);
    return signature({
      type_params: inner === scope ? void 0 : inner.type_params,
      params: node2.params.map((x, i) => parameter(x, i, lazy2(() => x.type ? convert(x.type, inner) : ANY))),
      returns: node2.returns ? lazy2(() => convert(node2.returns, inner)) : ANY,
      is_guard: node2.returns?.t === "guard type"
    });
  }
  const parameter = (x, i, type) => ({ name: x.target.name ?? `x${i}`, type, optional: x.optional || Boolean(x.default), rest: x.rest, is_typed: Boolean(x.type) });
  function functionType(node2, scope, expected) {
    if (known.has(node2)) return known.get(node2);
    const inner = new Scope(withTypeParameters(node2.type_params, scope));
    inner.body = inner;
    if (node2.has_own_this) inner.this_type = ANY;
    const wanted = real(expected).signatures?.[0];
    const items = [];
    const params = node2.params.map((x, i) => {
      const given = wanted?.params[i] ?? wanted?.params.findLast((y) => y.rest);
      const from2 = lazy2(() => x.type ? convert(x.type, inner) : given ? given.rest && !x.rest ? itemOf(given.type) : given.type : x.default && x.target.t === "name" ? widen(typeOf2(x.default, inner)) : x.rest ? array(ANY) : ANY);
      declarePattern(x.target, x.optional && !x.default ? lazy2(() => union([from2, UNDEFINED])) : from2, inner, items);
      return parameter(x, i, from2);
    });
    const promise = (type2) => object({}, { is_open: true, of: type2 });
    const declared = node2.returns && lazy2(() => convert(node2.returns, inner));
    const wanted_return = lazy2(() => {
      const type2 = real(declared ?? wanted?.returns);
      return node2.is_generator ? ANY : node2.is_async ? type2.of ?? ANY : type2;
    });
    let returned, is_analyzed;
    const analyze = () => returned ?? within(inner, () => {
      returned = [];
      if (!node2.body) return returned;
      items.forEach(real);
      for (const x of node2.params) if (x.default) verify(x.default, inner, x.type ? convert(x.type, inner) : void 0);
      inner.returned = returned;
      inner.wanted_return = declared ? wanted_return : void 0;
      inner.expected_return = wanted_return;
      if (node2.body.t === "block") check(node2.body.items, inner);
      else {
        returned.push(typeOf2(node2.body, inner, wanted_return));
        if (declared && !real(returned[0]).of) verify(node2.body, inner, wanted_return);
      }
      is_analyzed = true;
      return returned;
    });
    const type = func(signature({
      type_params: inner.parent === scope ? void 0 : inner.parent.type_params,
      params,
      is_guard: node2.returns?.t === "guard type",
      returns: node2.is_generator || node2.body?.items?.at(-1)?.is_throw ? ANY : declared ?? lazy2(() => {
        const types = analyze().map((x) => real(x));
        if (!is_analyzed) return ANY;
        const result = types.length ? union(types.map((x) => x.of && node2.is_async ? x.of : x)) : node2.body ? VOID : ANY;
        return node2.is_async ? promise(widenLiterals(result)) : widenLiterals(result);
      })
    }));
    known.set(node2, type);
    if (node2.body) pending.push([scope.home, analyze]);
    return type;
  }
  const widenLiterals = (type) => membersOf2(type).length > 1 || isNothing(real(type)) ? type : widen(type);
  function classType(node2, scope) {
    const type = { k: "class", name: node2.name && `typeof ${node2.name}`, node: node2, scope, statics: {} };
    type.parent = node2.parent ? lazy2(() => typeOf2(node2.parent, scope)) : void 0;
    for (const x of node2.items) if (x.is_static && x.name !== void 0) type.statics[x.name] = { type: lazy2(() => memberType(x, scope, type)) };
    return type;
  }
  function memberType(x, scope, this_type, is_generic) {
    const inner = new Scope(scope, { this_type });
    if (x.t === "method") {
      const type = is_generic ? func(signatureOf(x.value, inner)) : functionType(x.value, inner);
      return x.accessor ? x.accessor === "get" ? type.signatures[0].returns : ANY : type;
    }
    return x.type ? convert(x.type, inner) : x.value ? widen(typeOf2(x.value, inner)) : ANY;
  }
  function instanceOf(type, args = []) {
    if (type.k !== "class") return ANY;
    const { node: node2, scope } = type;
    if (!args.length && type.instance) return type.instance;
    const props = {};
    const result = object(props, { name: node2.name, is_open: node2.is_merged, is_closed: scope === scope.home && !node2.type_params });
    if (!args.length) type.instance = result;
    const inner = withTypeParameters(node2.type_params, scope, args);
    if (node2.parent) {
      const parent = real(type.parent);
      const base = real(instanceOf(parent, (node2.parent_args ?? []).map((x) => lazy2(() => convert(x, inner)))));
      Object.assign(props, base.props);
      result.is_open ||= base.k !== "object" || base.is_open;
      type.base = base;
    }
    for (const x of node2.items) {
      if (x.t === "index" || x.name === void 0 && x.t) result.is_open ||= x.t === "index" || x.value?.t !== "block";
      else if (x.name === "constructor") {
        for (const y of x.value.params) if (y.is_property) props[y.target.name] = { type: lazy2(() => convert(y.type, inner)) };
      } else if (!x.is_static && !(x.accessor === "set" && has(props, x.name))) {
        const { type: other } = has(props, x.name) ? props[x.name] : {};
        props[x.name] = { type: x.t === "field" && !x.type && !x.value && other ? other : lazy2(() => memberType(x, inner, result, args.length)), optional: x.optional };
      }
    }
    return result;
  }
  function constructorsOf(type) {
    for (let x = real(type); x.k === "class"; x = real(x.parent)) {
      const nodes = x.node.items.filter((y) => y.name === "constructor" && y.value);
      const scope = withTypeParameters(x.node.type_params, x.scope, x.node.type_params?.map(() => ANY));
      if (nodes.length) return (nodes.length > 1 ? nodes.filter((y) => !y.value.body) : nodes).map((y) => signatureOf({ ...y.value, returns: void 0 }, scope));
      if (!x.parent) return [signature()];
    }
  }
  function property(type, name, node2) {
    type = real(type);
    if (type === ANY || type.k === "parameter" || type === OBJECT) return ANY;
    if (type.k === "union") {
      const found = [];
      for (const x of type.types) if (!isNothing(x)) {
        const y = property(x, name);
        if (y) found.push(y);
      }
      if (found.length || type.types.every(isNothing)) return found.length ? union(found) : ANY;
    } else if (isNothing(type)) return ANY;
    else if (type.k === "object" || type.k === "class") {
      const props = type.props ?? type.statics;
      if (has(props, name)) return props[name].optional ? union([props[name].type, UNDEFINED]) : props[name].type;
      if (type.index) return type.index;
      if (type.props && !Object.keys(props).length) return ANY;
      if (type.is_open || type.signatures || name in {} || type.k === "class" && (type.parent || name in Function.prototype)) return ANY;
    } else {
      const kind = type.k === "literal" || type.k === "primitive" ? nameOf(type) : type.k;
      const builtin = { string: "String", number: "Number", array: "Array", tuple: "Array" }[kind];
      const declared = builtin && real(library.types.get(builtin).make(builtin === "Array" ? [itemOf(type)] : [])).props;
      if (declared && has(declared, name)) return declared[name].type;
      if (kind === "function" || !PROTOTYPES[kind] || name in PROTOTYPES[kind]) return ANY;
    }
    if (node2) {
      const names = Object.keys(type.props ?? {});
      report2({ begin: node2.name_begin ?? node2.begin }, `Property '${name}' does not exist on type '${show(type)}'.${suggest(name, names)}`);
    }
    return node2 ? ANY : void 0;
  }
  function suggest(name, names) {
    const letters = (x) => [...x.toLowerCase()].sort().join("");
    const isNear = (x) => {
      if (letters(x) === letters(name)) return true;
      const [long, short] = x.length > name.length ? [x, name] : [name, x];
      let i = 0;
      while (short[i] === long[i] && i < short.length) i++;
      return name.length > 2 && (long.slice(i + 1) === short.slice(i) || long.slice(i + 1) === short.slice(i + 1));
    };
    const found = names.find(isNear);
    return found ? ` Did you mean '${found}'?` : "";
  }
  function typeOf2(node2, scope, expected) {
    if (!node2) return UNDEFINED;
    if (known.has(node2)) return known.get(node2);
    if (depth > 200) return ANY;
    const type = within(scope, () => typeOfNode(node2, scope, expected)) ?? ANY;
    known.set(node2, type);
    return type;
  }
  function typeOfNode(node2, scope, expected) {
    const of = (x, wanted) => typeOf2(x, scope, wanted);
    switch (node2.t) {
      case "literal":
        return node2.value === null ? NULL : node2.value === void 0 ? ANY : literal(node2.value);
      case "template":
        node2.items.forEach((x) => of(x));
        return STRING;
      case "unknown":
        node2.items.forEach((x) => of(x));
        return ANY;
      case "yield":
        of(node2.value);
        return ANY;
      case "sequence":
        return node2.items.map((x) => of(x)).at(-1);
      case "spread":
        return of(node2.value);
      case "function":
        return functionType(node2, scope, expected && union(membersOf2(expected).filter((x) => x.signatures)));
      case "class": {
        const type = classType(node2, scope);
        checkClass(node2, scope, type);
        return type;
      }
      case "jsx":
        return elementType(node2, scope);
      case "nonnull":
        return withoutNothing(of(node2.value));
      case "name": {
        const { name } = node2;
        if (name === "undefined") return UNDEFINED;
        if (name === "this") return scope.this_type ?? ANY;
        const found = scope.find("values", name);
        if (!found && host2.isGlobal && scope.home === root && !/^(arguments|super)$/.test(name) && !host2.isGlobal(name)) report2(node2, `Cannot find name '${name}'.`);
        return found?.type;
      }
      case "as": {
        const type = node2.type && convert(node2.type, scope);
        if (node2.is_check) {
          verify(node2.value, scope, type);
          return of(node2.value);
        }
        if (node2.is_const) return of(node2.value, { k: "constant" });
        of(node2.value, type);
        return type;
      }
      case "object": {
        const props = {}, wanted = real(expected);
        let is_open = false;
        for (const x of node2.items) {
          if (x.t === "spread") {
            const type = real(of(x.value));
            if (type.k === "object" && !type.is_open) Object.assign(props, type.props);
            else is_open = true;
          } else {
            const known_type = x.name !== void 0 && wanted !== ANY && wanted.k !== "constant" ? union(membersOf2(wanted).map((y) => y.props && has(y.props, x.name) ? y.props[x.name].type : y.index ?? NEVER)) : wanted.k === "constant" ? wanted : void 0;
            const type = of(x.value, known_type === NEVER ? void 0 : known_type);
            if (x.name === void 0) is_open = true;
            else props[x.name] = { type: known_type && known_type !== NEVER ? type : widenLiteral(type) };
          }
        }
        return object(props, { is_open });
      }
      case "array": {
        const wanted = real(expected);
        const candidates = membersOf2(wanted);
        const tuple = wanted.k === "constant" ? wanted : candidates.find((x) => x.k === "tuple");
        const item = candidates.find((x) => x.k === "array")?.item;
        const types = node2.items.map((x, i) => {
          const type = of(x, wanted.k === "constant" ? wanted : tuple ? tuple.items[i] : item);
          return x?.t === "spread" ? itemOf(type) : tuple || item ? type : widenLiteral(type);
        });
        if (tuple && !node2.items.some((x) => x?.t === "spread")) return { k: "tuple", items: types, required: types.length };
        return array(types.length ? union(types) : ANY);
      }
      case "member": {
        const type = of(node2.object);
        if (node2.object.t === "name" && !node2.is_optional && !tree.tested?.has(node2.object.name) && !scope.find("values", node2.object.name)?.may_be_tested) {
          const nothing = membersOf2(type).find(isNothing);
          if (nothing) {
            report2(node2.object, `'${node2.object.name}' is possibly '${show(nothing)}'.`);
            return ANY;
          }
        }
        return node2.object.name === "super" ? ANY : property(type, node2.name, node2);
      }
      case "index": {
        const type = real(of(node2.object)), index = real(of(node2.index));
        if (index.k === "literal" && typeof index.value === "string") return property(type, index.value) ?? ANY;
        if (type.k === "tuple" && index.k === "literal") return type.items[index.value];
        return nameOf(index) === "number" ? itemOf(type) : type.index;
      }
      case "unary": {
        const type = of(node2.value);
        switch (node2.operator) {
          case "await":
            return union(membersOf2(type).map((x) => x.of ?? x));
          case "!":
          case "delete":
            return BOOLEAN;
          case "typeof":
            return STRING;
          case "void":
            return UNDEFINED;
          case "-":
            if (typeof node2.value.value === "number") return literal(-node2.value.value);
        }
        return NUMBER;
      }
      case "condition":
        of(node2.test);
        return union([of(node2.yes, expected), of(node2.no, expected)]);
      case "binary": {
        const { operator } = node2;
        const a = real(of(node2.left)), b = real(of(node2.right, /^(\|\||&&|\?\?)$/.test(operator) ? expected : void 0));
        if (operator === "&&") return union([...membersOf2(a).filter((x) => x !== BOOLEAN && !/^(object|function|class|array|tuple)$/.test(x.k)), b]);
        if (operator === "||" || operator === "??") return union([withoutNothing(a), b]);
        if (/^[=!]==?$/.test(operator)) {
          for (const x of [node2.left, node2.right]) if (x.t === "name") {
            const found = scope.find("values", x.name), type = real(found?.type);
            if (type.k === "primitive" && type !== ANY) found.type = { ...type, is_loose: true };
          }
          if (![...membersOf2(a), ...membersOf2(b)].some((x) => isNothing(x) || x === ANY || x === OBJECT || x.k !== "literal" && x.k !== "primitive") && mismatch(a, b) && mismatch(b, a)) {
            report2(node2, `This comparison appears to be unintentional because the types '${show(a)}' and '${show(b)}' have no overlap.`);
          }
          return BOOLEAN;
        }
        if (/^i/.test(operator)) loosen(operator === "in" ? node2.right : node2.left, scope);
        if (/^([<>]=?|in|instanceof)$/.test(operator)) return BOOLEAN;
        if (operator === "+") {
          const names = [a, b].map((x) => membersOf2(x).every((y) => nameOf(y) === "number") ? "number" : membersOf2(x).every((y) => nameOf(y) === "string") && "string");
          return names.includes("string") ? STRING : names[0] === "number" && names[1] === "number" ? NUMBER : ANY;
        }
        [a, b].forEach((x, i) => {
          if (membersOf2(x).every((y) => /^(string|boolean)$/.test(nameOf(y)) && (y.k === "literal" || y.k === "primitive"))) report2(i ? node2.right : node2.left, `The ${i ? "right" : "left"}-hand side of an arithmetic operation must be of type 'any', 'number', 'bigint' or an enum type.`);
        });
        return NUMBER;
      }
      case "assignment": {
        const { left, right, operator } = node2;
        const found = left.t === "name" ? scope.find("values", left.name) : void 0;
        if (found?.is_constant) report2(left, `Cannot assign to '${left.name}' because it is a constant.`);
        const wanted = left.t === "object" || left.t === "array" ? ANY : of(left);
        if (!/^([&|?]{2})?=$/.test(operator)) {
          of(right);
          return ANY;
        }
        if (!(left.name === "current" && isNothing(real(of(right))))) verify(right, scope, wanted);
        return of(right);
      }
      case "call":
      case "new":
        return callType(node2, scope, expected);
    }
  }
  const widenLiteral = (type) => {
    const x = real(type);
    return x.k === "literal" && !isNothing(x) ? widen(x) : type;
  };
  function callType(node2, scope, expected) {
    const is_new = node2.t === "new";
    const callee = real(typeOf2(node2.callee, scope));
    let signatures = callee.signatures;
    if (is_new) signatures = callee.k === "class" ? constructorsOf(callee) : void 0;
    else if (callee.k === "class" && node2.callee.name !== "super") report2(node2, `Value of type '${show(callee)}' is not callable. Did you mean to include 'new'?`);
    else if (callee.k === "literal" && !isNothing(callee) || callee === STRING || callee === NUMBER || callee === BOOLEAN || callee.k === "array") report2(node2, `This expression is not callable. Type '${show(callee)}' has no call signatures.`);
    const instance = () => callee.k === "class" ? instanceOf(callee, node2.type_args?.map((x) => convert(x, scope)) ?? callee.node.type_params?.map(() => ANY)) : ANY;
    if (!signatures?.length || typeof signatures[0].params?.[0] === "string") {
      node2.args.forEach((x) => typeOf2(x, scope));
      return is_new ? instance() : ANY;
    }
    const { args } = node2, has_spread = args.some((x) => x.t === "spread");
    const accepts = (x) => has_spread || args.length >= required(x) && (args.length <= x.params.length || x.params.some((p) => p.rest));
    const [chosen, ...others] = signatures.filter(accepts);
    if (others.length) {
      args.forEach((x) => typeOf2(x, scope));
      return is_new ? instance() : ANY;
    }
    if (!chosen) {
      const counts = signatures.flatMap((x) => [required(x), x.params.length]);
      const [least, most] = [Math.min(...counts), Math.max(...counts)];
      report2(args.length > most ? args[most] : node2.callee.name_begin ? { begin: node2.callee.name_begin } : node2, `Expected ${least === most ? least : `${least}-${most}`} arguments, but got ${args.length}.`);
      args.forEach((x) => typeOf2(x, scope));
      return is_new ? instance() : signatures[0].type_params ? ANY : signatures[0].returns;
    }
    const { type_params, params, returns } = chosen;
    if (chosen.is_guard) {
      for (let x = args[0]; x; x = x.object) if (x.t === "name") loosen(x, scope);
    }
    const map = /* @__PURE__ */ new Map();
    type_params?.forEach((x, i) => map.set(x, node2.type_args?.[i] && convert(node2.type_args[i], scope)));
    const is_free = type_params && !node2.type_args;
    const known_map = () => new Map([...map].filter((x) => x[1]));
    const wantedOf = (i) => {
      const param = params[i] ?? params.at(-1);
      return !param ? ANY : param.rest ? itemOf(param.type) : param.type;
    };
    if (is_free && expected && !isAny(expected)) {
      const hint = new Map(map);
      infer(returns, expected, hint);
      for (const [x, y] of hint) if (y && !isAny(y) && real(y).k !== "parameter" && real(y).k !== "constant") map.set(x, y);
    }
    const hinted = new Set(known_map().keys());
    const isFunction = (x) => x.t === "function" && x.params.some((p) => !p.type);
    for (const x of [...args.filter((x2) => !isFunction(x2)), ...args.filter(isFunction)]) {
      if (x.t === "spread") {
        typeOf2(x, scope);
        break;
      }
      const wanted = wantedOf(args.indexOf(x));
      const given = typeOf2(x, scope, type_params ? isFunction(x) ? instantiate(wanted, new Map([...map].map(([a, b]) => [a, b ? widenLiteral(widenAll(b)) : ANY]))) : instantiate(wanted, known_map()) : wanted);
      if (is_free) {
        const own = new Map([...map].map(([a, b]) => [a, hinted.has(a) ? void 0 : b]));
        infer(wanted, given, own);
        for (const [a, b] of own) if (b && !(hinted.has(a) && !mismatch(b, map.get(a)))) {
          map.set(a, b);
          hinted.delete(a);
        }
      }
    }
    for (const [x, y] of map) map.set(x, !y ? x.default || ANY : hinted.has(x) || node2.type_args ? y : isNothing(real(y)) ? ANY : widenLiteral(widenAll(y)));
    if (!has_spread) args.forEach((x, i) => {
      const wanted = wantedOf(i), type = type_params ? instantiate(wanted, map) : wanted;
      if (is_free && membersOf2(wanted).some((y) => y.k === "parameter")) return;
      verify(x, scope, params[i]?.optional && real(type) !== NEVER ? union([type, UNDEFINED]) : type, (a, b) => `Argument of type '${show(a)}' is not assignable to parameter of type '${show(b)}'.`);
    });
    return is_new ? instance() : type_params ? instantiate(returns, map) : returns;
  }
  function loosen(node2, scope) {
    const found = node2.t === "name" && scope.find("values", node2.name);
    if (found && !found.signatures) found.type = ANY;
  }
  const widenAll = (type) => {
    const x = real(type);
    return x.k === "union" ? union(x.types.map(widenLiteral)) : type;
  };
  function verify(node2, scope, expected, message) {
    const given = typeOf2(node2, scope, expected);
    if (!expected) return true;
    const wanted = real(expected), target = withoutNothing(wanted);
    if (node2.t === "condition") return [node2.yes, node2.no].every((x) => verify(x, scope, expected, message));
    if (node2.t === "object" && target.k === "object") {
      let is_right = true;
      const names = Object.keys(target.props);
      for (const x of node2.items) {
        if (x.t !== "property" || x.name === void 0) continue;
        if (has(target.props, x.name)) is_right = verify(x.value, scope, target.props[x.name].optional ? union([target.props[x.name].type, UNDEFINED]) : target.props[x.name].type) && is_right;
        else if (names.length && !target.index && !target.is_open && !target.signatures && !(x.name in {})) {
          report2(x, `Object literal may only specify known properties, and '${x.name}' does not exist in type '${show(target)}'.${suggest(x.name, names)}`);
          is_right = false;
        }
      }
      if (!is_right) return false;
    }
    if (node2.t === "array" && target.k === "array" && !node2.items.every((x) => !x || x.t === "spread" || verify(x, scope, target.item))) return false;
    if (node2.t === "function" && node2.is_arrow && node2.body.t !== "block" && !node2.returns && !node2.is_async && target.k === "function" && target.signatures.length === 1) {
      const returns = real(target.signatures[0].returns);
      if (returns !== VOID && !verify(node2.body, functionScope(node2, scope), returns)) return false;
    }
    const reason = mismatch(given, wanted);
    if (!reason) return true;
    report2(node2, !reason.missing && message?.(given, wanted) || explain(reason));
    return false;
  }
  const functionScope = (node2, scope) => {
    real(functionType(node2, scope).signatures[0].returns);
    return scope;
  };
  function elementType(node2, scope) {
    const { tag, attributes, children } = node2;
    const path2 = tag.name.split(".");
    const is_html = !tag.name || path2.length === 1 && !/^[A-Z_$]/.test(tag.name);
    const attributeType = (x) => x.value ? void 0 : literal(true);
    let props;
    if (!is_html) {
      const names = path2.slice(1).reduce((x, name) => ({ t: "member", object: x, name, begin: tag.begin }), { t: "name", name: path2[0], begin: tag.begin });
      props = propsOf2(real(typeOf2(names, scope)), node2, scope);
    }
    const target = props && real(props);
    const is_known = target?.k === "object";
    const given = {};
    let is_open = false, is_wrong = false;
    for (const x of attributes) {
      if (x.t === "spread") {
        const type2 = real(typeOf2(x.value, scope));
        if (type2.k === "object" && !type2.is_open) Object.assign(given, type2.props);
        else is_open = true;
        continue;
      }
      const name = x.name;
      if (is_known && has(target.props, name)) {
        const { type: type2, optional } = target.props[name];
        const wanted = optional ? union([type2, UNDEFINED]) : type2;
        given[name] = { type: ANY };
        if (x.value) verify(x.value, scope, wanted, (a, b) => `Type '${show(a)}' is not assignable to type '${show(b)}'.`);
        else {
          const reason = mismatch(literal(true), wanted);
          if (reason) report2(x, explain(reason));
        }
        continue;
      }
      const type = attributeType(x) ?? typeOf2(x.value, scope);
      given[name] = { type: widenLiteral(type) };
      if (is_html) {
        if (/^on[A-Z]/.test(name) && !isAny(type) && membersOf2(type).every((y) => !isNothing(y) && (y.k === "literal" ? y.value !== false : y === STRING || y === NUMBER))) report2(x, `Type '${show(type)}' is not assignable to a function.`);
      } else if (is_known && !target.is_open && !target.index && !/^(key|ref)$|-/.test(name)) {
        report2(x, `Property '${name}' does not exist on type '${show(target)}'.${suggest(name, Object.keys(target.props))}`);
        is_wrong = true;
      }
    }
    for (const x of children) typeOf2(x, scope, is_known && has(target.props, "children") ? target.props.children.type : void 0);
    if (is_known && !target.is_open) {
      if (children.length) {
        if (has(target.props, "children")) given.children = { type: ANY };
        else if (!target.index) report2(tag, `Property 'children' does not exist on type '${show(target)}'.`);
      }
      const missing = Object.keys(target.props).filter((x) => !target.props[x].optional && !has(given, x) && !membersOf2(target.props[x].type).includes(UNDEFINED));
      if (missing.length && !is_open && !is_wrong) report2(tag, missing.length === 1 ? `Property '${missing[0]}' is missing in type '${show(object(given))}' but required in type '${show(target)}'.` : `Type '${show(object(given))}' is missing the following properties from type '${show(target)}': ${missing.join(", ")}`);
    }
    return ANY;
  }
  function propsOf2(component, node2, scope) {
    if (component.k === "class") return property(instanceOf(component, node2.type_args?.map((x) => convert(x, scope)) ?? component.node.type_params?.map(() => ANY)), "props");
    if (component.k !== "function" || component.signatures.length > 1) return;
    const { params, type_params } = component.signatures[0];
    if (!params.length) return object({}, { name: "{}" });
    if (!type_params) return params[0].type;
    const map = new Map(type_params.map((x, i) => [x, node2.type_args?.[i] && convert(node2.type_args[i], scope)]));
    if (!node2.type_args) for (const x of node2.attributes) {
      const declared = real(params[0].type).props?.[x.name];
      if (declared && x.value && x.value.t !== "function") infer(declared.type, widenLiteral(typeOf2(x.value, scope)), map);
    }
    return instantiate(params[0].type, new Map([...map].map(([a, b]) => [a, b ?? ANY])));
  }
  function check(items, scope) {
    if (scope !== root) declareAll(items, scope);
    for (const x of items) checkStatement(x, scope);
  }
  function checkStatement(x, scope) {
    switch (x.t) {
      case "alias":
      case "interface":
      case "ambient":
      case "export":
        return;
      case "import":
        for (const y of x.names) if (!y.is_type) real(scope.values.get(y.as)?.type);
        return;
      case "block":
        check(x.items, new Scope(scope));
        return;
      case "function":
        functionType(x, scope);
        return;
      case "class":
        checkClass(x, scope, real(scope.values.get(x.name ?? "default").type));
        return;
      case "enum":
        x.items.forEach((y) => y.value && y.value.t !== "name" && y.value.t !== "binary" && typeOf2(y.value, scope));
        return;
      case "default":
        typeOf2(x.value, scope);
        return;
      case "return": {
        let home2 = scope;
        while (home2 && !home2.returned) home2 = home2.parent;
        if (!home2) {
          typeOf2(x.value, scope);
          return;
        }
        if (home2.wanted_return && x.value && !real(typeOf2(x.value, scope, home2.expected_return)).of) verify(x.value, scope, home2.wanted_return);
        home2.returned.push(x.value ? typeOf2(x.value, scope, home2.expected_return) : UNDEFINED);
        return;
      }
      case "variables":
        if (!x.is_declared) for (const y of x.items) {
          if (y.loop || !y.type) typeOf2(y.value, scope);
          else if (y.value) verify(y.value, scope, convert(y.type, scope));
        }
        patterns.get(x)?.forEach(real);
        return;
    }
    typeOf2(x, scope);
  }
  function checkClass(node2, scope, type) {
    const instance = instanceOf(type);
    for (const x of node2.items) {
      if (x.t === "index") continue;
      const inner = new Scope(withTypeParameters(node2.type_params, scope), { this_type: x.is_static ? type : instance });
      if (x.t === "method") functionType(x.value, inner);
      else if (x.value?.t === "block") check(x.value.items, inner);
      else if (x.value) verify(x.value, inner, x.type && convert(x.type, inner));
    }
  }
  library = moduleOf2("", library_tree ??= parseTypeScript(LIBRARY));
  home = root = moduleOf2(path, tree);
  check(tree.body, root);
  while (pending.length) {
    const [module, analyze] = pending.pop();
    if (module === root) analyze();
  }
  return errors.sort((a, b) => a.index - b.index);
}

// .tmp/src/vlq.js
var CHARACTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
function encode(...values) {
  let result = "";
  for (const x of values) result += encode_integer(x);
  return result;
}
function encode_integer(num) {
  let result = "";
  if (num < 0) {
    num = -num << 1 | 1;
  } else {
    num <<= 1;
  }
  do {
    let clamped = num & 31;
    num >>>= 5;
    if (num > 0) {
      clamped |= 32;
    }
    result += CHARACTERS[clamped];
  } while (num > 0);
  return result;
}

// .tmp/src/expscan.js
var continuing_keywords = /* @__PURE__ */ new Set(["in", "instanceof"]);
var unary_keywords = /* @__PURE__ */ new Set(["typeof", "void", "delete", "new", "await", "yield", "extends", ...continuing_keywords]);
var isIdentifier = (text) => /^[$_\p{ID_Start}][$_\u200C\u200D\p{ID_Continue}]*$/u.test(text);
var isOperator = (text) => /^[^\w$\s\]})"'`#\\\u0080-\uffff]/.test(text) && text !== "++" && text !== "--";
var hasNewline = (node2) => node2.type === "comment" || node2.text.includes("\n");
function isBlank(node2) {
  return node2.type === "comment" || node2.type === "token" && node2.text.trim() === "";
}
function expressionEnd(nodes, index, is_statement) {
  let brackets = 0, conditions = 0, last, newline = -1;
  for (let i = index; i < nodes.length; i++) {
    const node2 = nodes[i];
    if (isBlank(node2)) {
      if (hasNewline(node2) && newline === -1) newline = i;
      continue;
    }
    if (node2.type === "code") return i;
    const text = node2.type === "token" ? node2.text : "";
    if (is_statement && newline !== -1 && !brackets && last) {
      const is_open = last.type === "token" && (isOperator(last.text) || unary_keywords.has(last.text));
      const is_continued = text ? isOperator(text) && text !== "!" && text !== "~" || continuing_keywords.has(text) : node2.type === "parenthesis" || node2.is_template;
      if (!is_open && !is_continued) return newline;
    }
    newline = -1;
    if (text === "[") brackets++;
    else if (text === "]" && --brackets < 0) return i;
    else if (!brackets) {
      if (text === "," || text === ";" || text === "}") return i;
      if (text === "?" || text === "?." && /^\d/.test(nodes[i + 1]?.text)) conditions++;
      else if (text === ":" && --conditions < 0) return i;
    }
    last = node2;
  }
  return nodes.length;
}
function processImportExports(nodes, jsx, meta, appendix, raiseError2) {
  meta.imports ??= {};
  meta.imported_names ??= /* @__PURE__ */ new Set();
  meta.import_places ??= {};
  const out = [];
  const next2 = (i, step = 1) => {
    do
      i += step;
    while (nodes[i] && isBlank(nodes[i]));
    return i;
  };
  const is = (i, text) => nodes[i]?.type === "token" && nodes[i].text === text;
  const isName = (i) => nodes[i]?.type === "token" && isIdentifier(nodes[i].text);
  const isString = (i) => nodes[i]?.type === "string";
  const source2 = (i) => jsx.substring(nodes[i].begin, nodes[i].end);
  const parseNames = (block, what) => {
    const names = [];
    const items = (block.out ?? []).filter((x) => !isBlank(x)).slice(1, -1);
    for (let i = 0; i < items.length; i++) {
      const name = items[i].text;
      let alias = name;
      if (items[i + 1]?.text === "as") alias = items[i += 2]?.text;
      if (!isIdentifier(name ?? "") || !isIdentifier(alias ?? "") || ++i < items.length && items[i].text !== ",") {
        raiseError2(`Incorrect ${what} properties definition`, block.begin);
      }
      names.push([name, alias]);
    }
    return names;
  };
  const setPlaces = (src, names, index) => {
    const places2 = meta.import_places[src.slice(1, -1)] ??= {};
    for (const x of names) places2[x] ??= nodes[index].begin;
  };
  const processImport = (begin) => {
    const defaults = [], stars = [], names = [];
    let i = next2(begin);
    if (!isString(i)) {
      while (true) {
        if (is(i, "*") && is(next2(i), "as") && isName(next2(next2(i)))) {
          i = next2(next2(i));
          stars.push(nodes[i].text);
        } else if (nodes[i]?.type === "js") names.push(...parseNames(nodes[i], "import"));
        else if (isName(i)) defaults.push(nodes[i].text);
        else return;
        i = next2(i);
        if (!is(i, ",")) break;
        i = next2(i);
      }
      if (!is(i, "from")) return;
      i = next2(i);
      if (!isString(i)) return;
    }
    const src = source2(i);
    const code = [
      ...stars.map((x) => `const ${x} = require(${src},{requirer:module});`),
      ...defaults.map((x) => `const ${x} = require(${src},{requirer:module, checkExport: ['default']}).default;`)
    ];
    if (names.length) {
      code.push(`const {${names.map(([a, b]) => a === b ? a : `${a}:${b}`)}} = require(${src}, {checkExport: [${names.map(([a]) => `'${a}'`)}],requirer:module});`);
    } else if (!code.length) code.push(`require(${src},{requirer:module});`);
    setPlaces(src, [...names.map((x) => x[0]), ...defaults.length ? ["default"] : []], begin);
    const imports2 = meta.imports[src.slice(1, -1)] ??= { import_stars: [], import_defaults: [], named_imports: {} };
    imports2.import_stars.push(...stars);
    imports2.import_defaults.push(...defaults);
    for (const [name, alias] of names) imports2.named_imports[alias] = name;
    if (!stars.length && !defaults.length && !names.length) imports2.named_imports[""] = src;
    for (const x of [...stars, ...defaults, ...names.map((x2) => x2[1])]) meta.imported_names.add(x);
    out.push({ type: "code", text: code.join(" "), begin: nodes[begin].begin });
    return i + 1;
  };
  const processExport = (begin) => {
    const position2 = nodes[begin].begin;
    const code = (text) => ({ type: "code", text, begin: position2 });
    const exportLater = (name, alias = name) => appendix.push(code(`module.exports.${alias} = ${name};`));
    let i = next2(begin);
    if (is(i, "*")) {
      let name;
      if (is(next2(i), "as")) {
        i = next2(next2(i));
        name = nodes[i]?.text;
      }
      if (!is(next2(i), "from")) return;
      i = next2(next2(i));
      if (!isString(i)) return;
      const call = `require(${source2(i)},{requirer:module})`;
      out.push(code(name ? `module.exports.${name} = ${call};` : `Object.assign(module.exports, ${call});`));
      return i + 1;
    }
    if (nodes[i]?.type === "js") {
      const names = parseNames(nodes[i], "export");
      if (is(next2(i), "from") && isString(next2(next2(i)))) {
        i = next2(next2(i));
        setPlaces(source2(i), names.map((x) => x[0]), begin);
        out.push(code(`{ const from = require(${source2(i)},{checkExport: [${names.map(([a]) => `'${a}'`)}],requirer:module}); ${names.map(([a, b]) => `module.exports.${b} = from.${a};`).join(" ")} }`));
      } else for (const [name, alias] of names) exportLater(name, alias);
      return i + 1;
    }
    if (["const", "let", "var"].some((x) => is(i, x))) {
      out.push({ ...nodes[i] });
      i++;
      while (true) {
        const first = i;
        i = nodes[i] && isBlank(nodes[i]) ? next2(i) : i;
        out.push(...nodes.slice(first, i));
        if (nodes[i]?.type === "js" || is(i, "[")) {
          const pattern_end = nodes[i].type === "js" ? i + 1 : closingBracket(nodes, i) + 1;
          for (const name of patternNames(nodes.slice(i, pattern_end))) exportLater(name);
        } else if (is(next2(i), "=")) {
          out.push(nodes[i], code(` = module.exports.${nodes[i].text} `));
          i++;
        } else if (isName(i)) exportLater(nodes[i].text);
        const end = expressionEnd(nodes, i, true);
        while (i < end) out.push(nodes[i++]);
        if (!is(i, ",")) return i;
        out.push(nodes[i++]);
      }
    }
    const is_default = is(i, "default");
    if (is_default) i = next2(i);
    let j = is(i, "async") && is(next2(i), "function") ? next2(i) : i;
    if (is(j, "function") || is(j, "class")) {
      const is_class = is(j, "class");
      j = next2(j);
      if (is(j, "*")) j = next2(j);
      if (isName(j) && !is(j, "extends")) {
        if (is_default && !is_class) out.push(code(`module.exports.default = ${nodes[j].text};`));
        else exportLater(nodes[j].text, is_default ? "default" : void 0);
        return i;
      }
    }
    if (is_default) out.push(code("module.exports.default = "));
    else if (isName(i)) out.push(code(`module.exports.${nodes[i].text} = `));
    else return;
    return i;
  };
  nodes.forEach((node2, i) => {
    if (node2.type !== "token" || nodes[next2(i)]?.type !== "parenthesis" || is(next2(i, -1), ".") || is(next2(i, -1), "function")) return;
    if (nodes[next2(next2(i))]?.type === "js") return;
    const { out: args = [] } = nodes[next2(i)];
    if (node2.text === "import") {
      node2.text = "Lilact.importModule";
      args.unshift({ type: "code", text: "module, " });
    } else if (node2.text === "require" && args.length && expressionEnd(args, 0, false) === args.length) args.push({ type: "code", text: ", {requirer:module}" });
  });
  for (let i = 0; i < nodes.length; ) {
    const node2 = nodes[i];
    let end;
    if (node2.type === "token" && !is(next2(i, -1), ".")) {
      if (node2.text === "import") end = processImport(i);
      else if (node2.text === "export") end = processExport(i);
    }
    if (end === void 0) {
      out.push(node2);
      end = i + 1;
    }
    i = end;
  }
  return out;
}
function closingBracket(nodes, i) {
  for (let depth = 0; i < nodes.length; i++) {
    if (nodes[i].text === "[") depth++;
    else if (nodes[i].text === "]" && --depth === 0) break;
  }
  return i;
}
function patternNames(nodes) {
  const names = [];
  nodes = nodes.filter((x) => !isBlank(x));
  if (nodes.length === 1 && nodes[0].type === "js") nodes = nodes[0].out.filter((x) => !isBlank(x));
  for (let i = 1; i < nodes.length - 1; ) {
    const end = expressionEnd(nodes, i, false);
    if (nodes[end]?.text !== ":") {
      const first = nodes[i].text === "..." ? i + 1 : i;
      if (nodes[first].type === "js") names.push(...patternNames([nodes[first]]));
      else if (nodes[first].text === "[") names.push(...patternNames(nodes.slice(first, closingBracket(nodes, first) + 1)));
      else if (isIdentifier(nodes[first].text ?? "")) names.push(nodes[first].text);
    }
    i = end + 1;
  }
  return names;
}

// .tmp/src/entities.browser.js
var element;
function decodeEntities(text) {
  element ??= document.createElement("textarea");
  return text.replace(/&(?:#\w+|\w+);/g, (entity) => {
    element.innerHTML = entity;
    return element.value;
  });
}

// .tmp/src/jsx.js
var transpilerConfig = {
  setBlockLabels: true,
  enableLabelStack: false,
  // todo: alt+shift+7 on apple abc extended layout is better i think,
  // but my current editor doesn't support syntax highlighting with it.
  preprocessorDelimiter: "\u0294"
  // alt+shift+. on apple abc extended layout
};
var raiseError;
var open_tags = [];
var unclosed;
var TOKENIZE_RE = /(\{|\}|\[|\]|\(|\)|\.\.\.|=>|\?\?=|\?\?|\?\.|===|!==|>>>|<<=|>>=|>>>=|\*\*=|\*\*|&&=|\|\|=|<=|>=|==|!=|<<|>>|\+\+|--|\+=|-=|\*=|\/=|%=|&=|\^=|\|=|=|\+|-|\*|\/|%|&|\^|\||!|~|\?|:|<|>|=|\.|,|;|\n+|[\s^\n]+)/g;
function lookAhead(f, code, index, ...args) {
  const b = f(code, index, ...args);
  if (b) {
    return [b.end, b];
  }
  return [index];
}
function lookBehind(code, index, container) {
  let comment2 = container?.children.length - 1;
  let has_endline = false;
  while (--index >= 0) {
    const { type, begin, end } = container?.children[comment2] ?? {};
    if (type === "comment" && end === index + 1) {
      has_endline ||= code.slice(begin, end).includes("\n");
      index = begin;
      comment2--;
    } else if (code[index] === "\n") has_endline = true;
    else if (" 	\r".indexOf(code[index]) === -1) break;
  }
  return [index, has_endline];
}
function parseRegex(code, index, container) {
  const [i, has_endline] = lookBehind(code, index, container);
  const dels = `;=,([{}!^~&|:?*%-+/<>${transpilerConfig.preprocessorDelimiter}` + (has_endline ? ")]" : "");
  if (i >= 0 && dels.indexOf(code[i]) === -1 && !/(^|[^\w$.])(return|typeof|case|in|of|do|else|void|delete|throw|new|yield|await|instanceof)$/.test(code.slice(Math.max(0, i - 12), i + 1))) return;
  const b = {
    type: "regex",
    begin: index++
  };
  while (index < code.length) {
    const ch = code[index];
    switch (ch) {
      case "\n":
        return;
      case "/":
        try {
          new RegExp(code.slice(b.begin + 1, index));
          b.end = index + 1;
          if (container) container.children.push(b);
          return b;
        } catch (e) {
        }
      default:
        index++;
    }
  }
}
function parseComment(code, index, container) {
  const b = {
    type: "comment",
    begin: index++
  };
  if (code[index] !== "*" && code[index] !== "/") {
    return parseRegex(code, index - 1, container);
  }
  const is_multiline = code[index] === "*";
  index++;
  while (index < code.length) {
    const ch = code[index];
    switch (ch) {
      case "*":
        if (is_multiline && code[index + 1] === "/") {
          b.end = index + 2;
          if (container) container.children.push(b);
          return b;
        }
        break;
      case "\n":
        if (!is_multiline) {
          b.end = index + 1;
          if (container) container.children.push(b);
          return b;
        }
        break;
    }
    index++;
  }
  raiseError(`Unterminated comment`, b.begin);
}
function parseDirective(code, index, container) {
  let i = index + 1;
  while (code[i] && (code[i] !== "\n" && code[i] !== transpilerConfig.preprocessorDelimiter) || code[i - 1] === "\\") {
    i++;
  }
  const is_exp = code[i] === transpilerConfig.preprocessorDelimiter;
  if (is_exp) {
    const b = {
      type: "directive",
      begin: index,
      cbegin: index,
      end: i + 1,
      expression: code.slice(index + 1, i).replace(/\\(.)/gs, "$1"),
      value: ""
    };
    if (container) container.children.push(b);
    return b;
  } else {
    let j = index;
    while (j-- >= 0 && (code[j] === " " || code[j] === "	")) ;
    const is_first = j === -1 || code[j] === "\n";
    if (is_first) {
      const b = {
        type: "directive",
        begin: index,
        cbegin: index,
        end: i + 1,
        pragma: code.slice(index + 1, i + 1).replace(/\\(.)/gs, "$1"),
        value: ""
      };
      if (container) container.children.push(b);
      return b;
    }
  }
  raiseError("Error in preprocessor statement", index);
}
var isLeaf = (node2) => typeof node2 !== "object" || !node2.children && !node2.attributes && node2.type !== "directive";
var cloneNode = (node2) => isLeaf(node2) ? node2 : { ...node2, children: void 0, attributes: {} };
function copyNodes(node2, copy2) {
  if (copy2 === node2) node2.out = [];
  for (const attr in node2.attributes) {
    copy2.attributes[attr] = cloneNode(node2.attributes[attr]);
    if (!isLeaf(node2.attributes[attr])) copyNodes(node2.attributes[attr], copy2.attributes[attr]);
  }
  for (const child of node2.children ?? []) {
    const child_copy = cloneNode(child);
    (copy2.out ??= []).push(child_copy);
    if (!isLeaf(child)) copyNodes(child, child_copy);
  }
}
function preprocessPragmas(node2, context) {
  const all_nodes = [];
  var segments = [];
  var scope_stack = [];
  var last_block = null;
  const clone_node = (node3) => node3.children || node3.attributes || node3.type === "directive" ? { ...node3, children: void 0, attributes: {} } : node3;
  const clone_block = (i, val) => {
    last_block = clone_node(all_nodes[i]);
    if (last_block.type === "directive") {
      last_block.value = val;
    }
    scope_stack[0].out ??= [];
    scope_stack[0].out.push(last_block);
    return last_block;
  };
  const clone_attr = (i, name) => {
    last_block = typeof all_nodes[i] === "object" ? clone_node(all_nodes[i]) : all_nodes[i];
    scope_stack[0].attributes[name] = last_block;
    return last_block;
  };
  const push_scope = () => {
    scope_stack = [last_block, scope_stack];
  };
  const pop_scope = () => {
    scope_stack = scope_stack[1];
  };
  const vine_traverse = (nd) => {
    if (!nd.children && !nd.attributes) return segments;
    segments.push(`push_scope();`);
    if (nd.attributes) {
      for (const attr in nd.attributes) {
        const ch = nd.attributes[attr];
        all_nodes.push(ch);
        segments.push(`clone_attr(${all_nodes.length - 1}, "${attr}");`);
        vine_traverse(ch);
      }
    }
    if (nd.children) {
      for (const ch of nd.children) {
        all_nodes.push(ch);
        if (ch.type === "directive" && ch.expression === void 0) {
          segments.push(ch.pragma);
        } else {
          if (ch.expression)
            segments.push(`clone_block(${all_nodes.length - 1}, ${ch.expression});`);
          else
            segments.push(`clone_block(${all_nodes.length - 1});`);
          vine_traverse(ch);
        }
      }
    }
    segments.push(`pop_scope();`);
    return segments;
  };
  node2.out = [];
  last_block = node2;
  push_scope();
  vine_traverse(node2);
  const cmd = segments.join("\n");
  new Function("push_scope", "pop_scope", "clone_block", "clone_attr", `"use strict";${cmd}`)(push_scope, pop_scope, clone_block, clone_attr);
  return segments;
}
function parseString(code, index, q, container) {
  const b = {
    type: "string",
    is_template: q === "`",
    begin: index++,
    cbegin: index
  };
  while (index < code.length) {
    const ch = code[index];
    switch (ch) {
      case q:
        b.cend = index;
        b.end = index + 1;
        if (container) container.children.push(b);
        return b;
      case "\n":
        if (q !== "`") raiseError(`Unterminated string`, b.begin);
        break;
      case "$":
        if (q === "`") {
          if (code[index + 1] === "{") {
            [index] = lookAhead(parseJS, code, index + 1, true);
            index--;
          }
        }
        break;
      case "\\":
        index++;
        break;
    }
    index++;
  }
  raiseError(`Unterminated string`, b.begin);
}
function parseXMLContent(code, index, container, eols) {
  let i = index;
  let cur = index;
  while (i < code.length) {
    switch (code[i]) {
      case "<":
        if (code[i + 1] === "/") {
          i += 2;
          let j = i;
          while (j < code.length && code[j] !== ">") {
            j++;
          }
          if (j === code.length) {
            unclosed ??= container;
            return null;
          }
          const tag = code.substring(i, j).trim();
          if (container.tag !== tag) {
            if (open_tags.some((x) => x !== container && x.tag === tag)) raiseUnclosed(container);
            raiseError(`Ill-formed xml (<${container.tag}> is closed by </${tag}>)`, i - 2);
          }
          container.end = j + 1;
          container.cbegin = index + 1;
          container.cend = i - 2;
          return j;
        } else {
          [i] = lookAhead(parseXML, code, i, container);
          if (i > cur) {
            cur = i;
            i--;
          } else cur++;
        }
        break;
      case "{":
        [i] = lookAhead(parseJS, code, i, true, container);
        i--;
        break;
    }
    i++;
  }
  unclosed ??= container;
  return cur;
}
function parseXMLString(code, index) {
  const end = code.indexOf(code[index], index + 1);
  if (end === -1) raiseError(`Unterminated string`, index);
  const text = decodeEntities(code.substring(index + 1, end).replace(/\s*\n\s*/g, " "));
  return { type: "text", text: JSON.stringify(text), begin: index, end: end + 1 };
}
function raiseUnclosed(block) {
  unclosed = void 0;
  raiseError(`Ill-formed xml (<${block.tag}> is not closed)`, block.begin);
}
function parseXML(code, index, container, look_behind = false) {
  if (look_behind) {
    const [i2] = lookBehind(code, index, container);
    const is_statement = code[i2] === "}" && /^[\w$>]/.test(code[index + 1] ?? "") && code.slice(i2, index).includes("\n");
    if (i2 >= 0 && !is_statement && "=,(&|?:{[;".indexOf(code[i2]) === -1 && code.slice(i2 - 1, i2 + 1) !== "=>" && !/(^|[^\w$.])(return|yield|throw|default|case|else|do|in|void|typeof)$/.test(code.slice(Math.max(0, i2 - 7), i2 + 1))) return;
  }
  const delims = [
    " ",
    "	",
    "\n",
    "\r",
    "/",
    "&",
    "^",
    "%",
    "|",
    "!",
    "~",
    "+",
    "*",
    "?",
    "<",
    ">",
    ";",
    ",",
    "=",
    "{",
    "}",
    "(",
    ")",
    "[",
    "]",
    "'",
    '"',
    "`",
    "\\",
    "",
    void 0
  ];
  const skip_spaces = () => {
    while (code[index] === " " || code[index] === "	" || code[index] === "\n" || code[index] === "\r") index++;
  };
  const b = {
    // block
    type: "xml",
    begin: index++,
    children: [],
    attributes: {},
    // the keys of the spread ones begin with ...
    self_closing: false
  };
  skip_spaces();
  let i = index;
  while (i < code.length && delims.indexOf(code[i]) === -1) i++;
  if (i === code.length) return;
  b.tag = code.substring(index, i);
  index = i;
  let last_attr = void 0;
  while (index < code.length) {
    i = index;
    while (i < code.length && delims.indexOf(code[i]) === -1) {
      i++;
    }
    if (i === code.length) return;
    const tok = code.substring(index, i);
    if (tok.length) {
      last_attr = tok;
      delete b.attributes[tok];
      b.attributes[tok] = true;
    }
    index = i;
    switch (code[index]) {
      case "=":
        if (last_attr) {
          index++;
          skip_spaces();
          while (code[index] === "/") {
            const res2 = lookAhead(parseComment, code, index);
            if (res2[0] > index) index = res2[0];
            else index++;
            skip_spaces();
          }
          let av;
          switch (code[index]) {
            case "'":
            case '"':
              [index, av] = lookAhead(parseXMLString, code, index);
              b.attributes[last_attr] = av;
              last_attr = void 0;
              break;
            case "{":
              [index, av] = lookAhead(parseJS, code, index, true);
              b.attributes[last_attr] = av;
              last_attr = void 0;
              break;
            default:
              i = index;
              while (i < code.length && delims.indexOf(code[i]) === -1) {
                i++;
              }
              if (i === code.length) {
                return;
              }
              const tok2 = code.substring(index, i);
              index = i;
              b.attributes[last_attr] = tok2;
              last_attr = void 0;
          }
        } else {
          return;
        }
        break;
      case "{":
        let jsc;
        [index, jsc] = lookAhead(parseJS, code, index, true);
        b.attributes["..." + jsc.begin] = jsc;
        break;
      case "/":
        if (code[index + 1] === ">") {
          b.end = index + 2;
          b.cbegin = b.begin;
          b.cend = b.end;
          b.self_closing = true;
          if (container) container.children.push(b);
          return b;
        }
        const res = lookAhead(parseComment, code, index);
        if (res[0] > index) index = res[0];
        else index++;
        break;
      case ">":
        open_tags.push(b);
        const j = parseXMLContent(code, index, b);
        open_tags.pop();
        if (j === null) return;
        if (j > index) index = j;
        else index++;
        if (b.end) {
          if (container) container.children.push(b);
          return b;
        } else {
          index++;
        }
        break;
      case " ":
      case "	":
      case "\n":
      case "\r":
        skip_spaces();
        break;
      default:
        return;
    }
  }
}
function parseParenthesis(code, index, container) {
  const b = {
    // block
    type: "parenthesis",
    begin: index,
    cbegin: ++index,
    children: [],
    self_closing: false
  };
  while (index < code.length) {
    const ch = code[index];
    switch (ch) {
      case "<": {
        let [i2] = lookAhead(parseXML, code, index, b, true);
        if (i2 > index) index = i2;
        else index++;
        break;
      }
      case '"':
      case "'":
      case "`":
        [index] = lookAhead(parseString, code, index, ch, b);
        break;
      case "{":
        [index] = lookAhead(parseJS, code, index, true, b);
        break;
      case "(":
        [index] = lookAhead(parseParenthesis, code, index, b);
        break;
      case "}":
        raiseError(`Unmatched curly bracket`, index);
        break;
      case ")":
        b.end = index + 1;
        b.cend = index;
        if (container) container.children.push(b);
        return b;
      case "/":
        const [i] = lookAhead(parseComment, code, index, b);
        if (i > index) index = i;
        else index++;
        break;
      case "\\":
        index++;
      default:
        index++;
        break;
    }
  }
  raiseError(`Unterminated parenthesis block`, b.begin);
}
function parseJS(code, index = 0, is_block = false, container) {
  const b = {
    // block
    type: "js",
    begin: index,
    cbegin: index += is_block ? 1 : 0,
    children: []
  };
  while (index < code.length) {
    const ch = code[index];
    switch (ch) {
      case "<": {
        let [i] = lookAhead(parseXML, code, index, b, true);
        if (i > index) index = i;
        else index++;
        break;
      }
      case '"':
      case "'":
      case "`":
        [index] = lookAhead(parseString, code, index, ch, b);
        break;
      case "{": {
        [index] = lookAhead(parseJS, code, index, true, b);
        break;
      }
      case "(":
        [index] = lookAhead(parseParenthesis, code, index, b);
        break;
      case ")":
        raiseError(`Unmatched parenthesis`, index);
        break;
      case "}":
        if (is_block) {
          b.end = index + 1;
          b.cend = index;
          if (container) container.children.push(b);
          return b;
        }
        raiseError(`Unmatched curly bracket`, index);
        break;
      case "/": {
        let [i] = lookAhead(parseComment, code, index, b);
        if (i > index) index = i;
        else index++;
        break;
      }
      case transpilerConfig.preprocessorDelimiter: {
        let [i] = lookAhead(parseDirective, code, index, b);
        if (i > index) index = i;
        else index++;
        break;
      }
      case "\\":
        index++;
      default:
        index++;
    }
  }
  if (is_block) raiseError(`Unterminated JS block`, b.begin);
  b.end = index;
  b.cend = index;
  if (container) container.children.push(b);
  return b;
}
var control_keywords = /* @__PURE__ */ new Set(["if", "for", "while", "switch", "catch", "with"]);
function labelFunctions(node2, is_expression, eols, blocksInfo2) {
  const nodes = node2.children;
  const next2 = (i, step = 1) => {
    do
      i += step;
    while (nodes[i] && isBlank(nodes[i]));
    return i;
  };
  const wrap = (list, begin, end, label, position2, is_return) => {
    const id = ++blocksInfo2.counter;
    list.splice(end, 0, { type: "code", text: `}catch(e){throw globalThis.Lilact.traceBlock(e,${id})}${is_return ? "}" : ""}` });
    list.splice(begin, 0, {
      type: "code",
      text: `${is_return ? "{" : ""}/*LILACTBLOCK${id}:${getRowCol(eols, position2)}:${label.replaceAll("*", "") || "<FUNCTION>"}*/try{${is_return ? "return " : ""}`
    });
  };
  for (let i = 0; i < nodes.length; i++) {
    const ch = nodes[i];
    if (ch.type === "parenthesis") {
      const body = nodes[next2(i)];
      const name = nodes[next2(i, -1)];
      if (body?.type !== "js" || name?.type !== "token" || control_keywords.has(name.text)) continue;
      let j = next2(i, -1);
      while (nodes[next2(j, -1)]?.text === ".") j = next2(next2(j, -1), -1);
      if (nodes[next2(j, -1)]?.text === "extends") continue;
      wrap(body.children, 1, body.children.length - 1, name.text, ch.begin);
    } else if (ch.text === "=>") {
      const begin = next2(i);
      const body = nodes[begin];
      const position2 = nodes[next2(i, -1)]?.begin ?? ch.begin;
      if (body?.type === "js") {
        wrap(body.children, 1, body.children.length - 1, "<ARROW>", position2);
      } else if (body) {
        wrap(nodes, begin, expressionEnd(nodes, begin, !is_expression), "<ARROW>", position2, true);
      }
    }
  }
}
function scanEOLs(code) {
  const endlines = [];
  for (let i = code.indexOf("\n"); i !== -1; i = code.indexOf("\n", i + 1)) endlines.push(i);
  return endlines;
}
function getRowCol(eols, i, near = 0) {
  const isIn = (row) => (row === 0 || eols[row - 1] < i) && (row === eols.length || eols[row] >= i);
  let low = isIn(near) ? near : near < eols.length && isIn(near + 1) ? near + 1 : 0;
  let high = low ? low : eols.length;
  while (low < high) {
    const mid = low + high >> 1;
    if (eols[mid] < i) low = mid + 1;
    else high = mid;
  }
  return [low, low ? i - eols[low - 1] - 1 : i];
}
function tokenize(code, begin, end) {
  const tokens = [];
  for (const text of code.substring(begin, end).split(TOKENIZE_RE)) {
    if (text) tokens.push({ type: "token", text, begin, end: begin += text.length });
  }
  return tokens;
}
function parseText(code, begin, end) {
  const lines = code.substring(begin, end).split(/\r\n|\n|\r/);
  const text = lines.map((line2, i) => {
    line2 = line2.replaceAll("	", " ");
    if (i > 0) line2 = line2.replace(/^ +/, "");
    if (i < lines.length - 1) line2 = line2.replace(/ +$/, "");
    return line2;
  }).filter(Boolean).join(" ");
  if (!text) return [];
  begin += code.substring(begin, end).search(/\S|$/);
  return [{ type: "text", text: JSON.stringify(decodeEntities(text)), begin, end }];
}
function joinPieces(pieces, eols, mappings) {
  const chunks = [];
  let line2 = 0, column2 = 0, row = 0;
  const write = (piece) => {
    if (Array.isArray(piece)) {
      for (const x of piece) write(x);
      return;
    }
    const { text, begin, exact = false } = piece;
    chunks.push(text);
    for (let i = 0; i < text.length; ) {
      const eol = text.indexOf("\n", i);
      const place = getRowCol(eols, exact ? begin + i : begin, row);
      row = place[0];
      mappings.push([line2, column2, row, place[1], exact]);
      if (eol === -1) {
        column2 += text.length - i;
        break;
      }
      line2++;
      column2 = 0;
      i = eol + 1;
    }
  };
  write(pieces);
  return chunks.join("");
}
var MAPPING = ["source", "MappingURL"].join("");
function generateSourceMap(path, source_url, mappings) {
  let out = "";
  let line2 = 0, last = [0, 0, 0];
  for (const [l, c, sl, sc] of mappings) {
    if (l > line2) {
      out += ";".repeat(l - line2);
      line2 = l;
      last[0] = 0;
    } else if (out) out += ",";
    out += encode(c - last[0], 0, sl - last[1], sc - last[2]);
    last = [c, sl, sc];
  }
  const json = JSON.stringify({
    "version": 3,
    "file": path,
    "sourceRoot": "",
    "sources": [path],
    "names": [],
    "mappings": out
  }).replace(/[^\x00-\x7f]/g, (x) => "\\u" + x.charCodeAt(0).toString(16).padStart(4, "0"));
  return `

//# ${MAPPING}=data:application/json;charset=utf-8;base64,${btoa(json)}
//# sourceURL=eval:/${encodeURI(source_url)}`;
}
function transpileJSX(jsx, {
  factory = "createComponent",
  fragment = "Fragment",
  path = "anonymous",
  sourceURL = path,
  appendSourcemap = true,
  injectTraceLabels = false,
  discardComments = false,
  produceCJS = false,
  logErrors = false,
  addLocationProp = false,
  // lilact internal
  mappings = [],
  meta = {},
  blocksInfo: blocksInfo2 = {
    labels: {},
    counter: 0
  }
} = {}) {
  transpilerConfig.preprocessorDelimiter ??= "\u0294";
  injectTraceLabels = transpilerConfig.injectTraceLabels ?? injectTraceLabels;
  const eols = scanEOLs(jsx + "\n");
  open_tags = [];
  unclosed = void 0;
  raiseError = (msg, index) => {
    if (unclosed) raiseUnclosed(unclosed);
    const rc = getRowCol(eols, index);
    const er = new Error(msg);
    if (logErrors) console.error(`JSXParserError: ${msg} [file ${path} at line ${rc[0] + 1}]`);
    [er.lineNumber, er.columnNumber] = rc;
    er.name = "JSXParserError";
    er.fileName = path;
    er.lilact_trace = "parse";
    throw er;
  };
  if (/\.tsx?$/.test(path)) {
    const { js, ...tree } = parseTypeScript(jsx, raiseError);
    meta.tree = tree;
    jsx = js;
  }
  jsx += "\n";
  const json = parseJS(jsx);
  if (unclosed) {
    const block = unclosed;
    meta.raiseUnclosed = () => raiseUnclosed(block);
  }
  const prepare = (node2, is_expression = false) => {
    for (const attr in node2.attributes) {
      if (typeof node2.attributes[attr] === "object") prepare(node2.attributes[attr], true);
    }
    if (!node2.children || node2.self_closing) return;
    const is_xml = node2.type === "xml";
    const split = is_xml ? parseText : tokenize;
    const children = [];
    let i = node2.type === "js" ? node2.begin : node2.cbegin;
    for (const ch of node2.children) {
      if (ch.begin > i) children.push(...split(jsx, i, ch.begin));
      children.push(ch);
      prepare(ch, is_xml);
      i = ch.end;
    }
    const end = node2.type === "js" ? node2.end : node2.cend;
    if (i < end) children.push(...split(jsx, i, end));
    node2.children = children;
    if (transpilerConfig.setBlockLabels && injectTraceLabels && !is_xml) {
      labelFunctions(node2, is_expression || node2.type === "parenthesis", eols, blocksInfo2);
    }
  };
  prepare(json);
  if (jsx.includes(transpilerConfig.preprocessorDelimiter)) preprocessPragmas(json);
  else copyNodes(json, json);
  const appendix = [];
  const codify = (node2, is_embedded = false, is_xml = false) => {
    const { begin, end } = node2;
    const copy2 = () => ({ text: jsx.substring(begin, end), begin, exact: true });
    switch (node2.type) {
      case "token":
        return { text: node2.text, begin, exact: true };
      case "text":
      case "code":
        return node2;
      case "string":
      case "regex":
        return copy2();
      case "comment":
        return discardComments || is_embedded ? [] : copy2();
      case "directive":
        return { text: String(node2.value ?? ""), begin };
    }
    if (node2.type === "xml") {
      const code = (text) => ({ text, begin });
      const tag = node2.tag.length === 0 ? fragment : node2.tag.includes(".") || node2.tag[0] === node2.tag[0].toUpperCase() ? node2.tag : `"${node2.tag}"`;
      const props = [];
      for (const a in node2.attributes) {
        const value = node2.attributes[a];
        if (a.startsWith("...")) props.push(codify(value, true));
        else props.push([code(`"${a}": `), typeof value === "object" ? codify(value, true) : code(String(value))]);
      }
      if (addLocationProp) {
        const [row, col] = getRowCol(eols, begin);
        props.push(code(`[Lilact.LOCATION]:[${JSON.stringify(typeof addLocationProp === "string" ? addLocationProp : path)}, ${row},${col}]`));
      }
      return [
        code(` ${factory}( ${tag}, { `),
        props.map((x, i) => i ? [code(", "), x] : x),
        code(" }"),
        (node2.out ?? []).map((ch) => codify(ch, true, true)).filter(hasCode).map((x) => [code(", "), x]),
        code(" )")
      ];
    }
    let nodes = node2.out ?? [];
    if (produceCJS) nodes = processImportExports(nodes, jsx, meta, appendix, raiseError);
    if (is_embedded) nodes = nodes.slice(1, -1);
    if (is_xml) nodes = nodes.filter((ch) => ch.type !== "comment");
    let position2 = end;
    const out2 = [...nodes].reverse().map((ch) => {
      const piece = codify(ch.type === "code" && ch.begin === void 0 ? { ...ch, begin: position2 } : ch);
      position2 = ch.begin ?? position2;
      return piece;
    }).reverse();
    return node2.type === "parenthesis" ? [{ text: "(", begin, exact: true }, out2, { text: ")", begin: end - 1, exact: true }] : out2;
  };
  const pieces = [codify(json)];
  pieces.push(appendix);
  if (injectTraceLabels) {
    const id = ++blocksInfo2.counter;
    pieces.unshift({ text: `/*LILACTBLOCK${id}:0,0:<EXEC>*/try{`, begin: 0 });
    pieces.push({ text: `}catch(e){throw globalThis.Lilact.traceBlock(e,${id})}`, begin: jsx.length - 1 });
  }
  const out = joinPieces(pieces, eols, mappings);
  return appendSourcemap ? out + generateSourceMap(path, sourceURL, mappings) : out;
}
function hasCode(piece) {
  return Array.isArray(piece) ? piece.some(hasCode) : piece.text.trim().length > 0;
}

// node_modules/redux/dist/redux.mjs
var redux_exports = {};
__export(redux_exports, {
  __DO_NOT_USE__ActionTypes: () => actionTypes_default,
  applyMiddleware: () => applyMiddleware,
  bindActionCreators: () => bindActionCreators,
  combineReducers: () => combineReducers,
  compose: () => compose,
  createStore: () => createStore,
  isAction: () => isAction,
  isPlainObject: () => isPlainObject,
  legacy_createStore: () => legacy_createStore
});
var $$observable = /* @__PURE__ */ (() => typeof Symbol === "function" && Symbol.observable || "@@observable")();
var symbol_observable_default = $$observable;
var randomString = () => Math.random().toString(36).substring(7).split("").join(".");
var ActionTypes = {
  INIT: `@@redux/INIT${/* @__PURE__ */ randomString()}`,
  REPLACE: `@@redux/REPLACE${/* @__PURE__ */ randomString()}`,
  PROBE_UNKNOWN_ACTION: () => `@@redux/PROBE_UNKNOWN_ACTION${randomString()}`
};
var actionTypes_default = ActionTypes;
function isPlainObject(obj) {
  if (typeof obj !== "object" || obj === null)
    return false;
  let proto = obj;
  while (Object.getPrototypeOf(proto) !== null) {
    proto = Object.getPrototypeOf(proto);
  }
  return Object.getPrototypeOf(obj) === proto || Object.getPrototypeOf(obj) === null;
}
function miniKindOf(val) {
  if (val === void 0)
    return "undefined";
  if (val === null)
    return "null";
  const type = typeof val;
  switch (type) {
    case "boolean":
    case "string":
    case "number":
    case "symbol":
    case "function": {
      return type;
    }
  }
  if (Array.isArray(val))
    return "array";
  if (isDate(val))
    return "date";
  if (isError(val))
    return "error";
  const constructorName = ctorName(val);
  switch (constructorName) {
    case "Symbol":
    case "Promise":
    case "WeakMap":
    case "WeakSet":
    case "Map":
    case "Set":
      return constructorName;
  }
  return Object.prototype.toString.call(val).slice(8, -1).toLowerCase().replace(/\s/g, "");
}
function ctorName(val) {
  return typeof val.constructor === "function" ? val.constructor.name : null;
}
function isError(val) {
  return val instanceof Error || typeof val.message === "string" && val.constructor && typeof val.constructor.stackTraceLimit === "number";
}
function isDate(val) {
  if (val instanceof Date)
    return true;
  return typeof val.toDateString === "function" && typeof val.getDate === "function" && typeof val.setDate === "function";
}
function kindOf(val) {
  let typeOfVal = typeof val;
  if (true) {
    typeOfVal = miniKindOf(val);
  }
  return typeOfVal;
}
function createStore(reducer, preloadedState, enhancer) {
  if (typeof reducer !== "function") {
    throw new Error(false ? formatProdErrorMessage(2) : `Expected the root reducer to be a function. Instead, received: '${kindOf(reducer)}'`);
  }
  if (typeof preloadedState === "function" && typeof enhancer === "function" || typeof enhancer === "function" && typeof arguments[3] === "function") {
    throw new Error(false ? formatProdErrorMessage(0) : "It looks like you are passing several store enhancers to createStore(). This is not supported. Instead, compose them together to a single function. See https://redux.js.org/tutorials/fundamentals/part-4-store#creating-a-store-with-enhancers for an example.");
  }
  if (typeof preloadedState === "function" && typeof enhancer === "undefined") {
    enhancer = preloadedState;
    preloadedState = void 0;
  }
  if (typeof enhancer !== "undefined") {
    if (typeof enhancer !== "function") {
      throw new Error(false ? formatProdErrorMessage(1) : `Expected the enhancer to be a function. Instead, received: '${kindOf(enhancer)}'`);
    }
    return enhancer(createStore)(reducer, preloadedState);
  }
  let currentReducer = reducer;
  let currentState = preloadedState;
  let currentListeners = /* @__PURE__ */ new Map();
  let nextListeners = currentListeners;
  let listenerIdCounter = 0;
  let isDispatching = false;
  function ensureCanMutateNextListeners() {
    if (nextListeners === currentListeners) {
      nextListeners = /* @__PURE__ */ new Map();
      currentListeners.forEach((listener, key) => {
        nextListeners.set(key, listener);
      });
    }
  }
  function getState() {
    if (isDispatching) {
      throw new Error(false ? formatProdErrorMessage(3) : "You may not call store.getState() while the reducer is executing. The reducer has already received the state as an argument. Pass it down from the top reducer instead of reading it from the store.");
    }
    return currentState;
  }
  function subscribe(listener) {
    if (typeof listener !== "function") {
      throw new Error(false ? formatProdErrorMessage(4) : `Expected the listener to be a function. Instead, received: '${kindOf(listener)}'`);
    }
    if (isDispatching) {
      throw new Error(false ? formatProdErrorMessage(5) : "You may not call store.subscribe() while the reducer is executing. If you would like to be notified after the store has been updated, subscribe from a component and invoke store.getState() in the callback to access the latest state. See https://redux.js.org/api/store#subscribelistener for more details.");
    }
    let isSubscribed = true;
    ensureCanMutateNextListeners();
    const listenerId = listenerIdCounter++;
    nextListeners.set(listenerId, listener);
    return function unsubscribe() {
      if (!isSubscribed) {
        return;
      }
      if (isDispatching) {
        throw new Error(false ? formatProdErrorMessage(6) : "You may not unsubscribe from a store listener while the reducer is executing. See https://redux.js.org/api/store#subscribelistener for more details.");
      }
      isSubscribed = false;
      ensureCanMutateNextListeners();
      nextListeners.delete(listenerId);
      currentListeners = null;
    };
  }
  function dispatch(action) {
    if (!isPlainObject(action)) {
      throw new Error(false ? formatProdErrorMessage(7) : `Actions must be plain objects. Instead, the actual type was: '${kindOf(action)}'. You may need to add middleware to your store setup to handle dispatching other values, such as 'redux-thunk' to handle dispatching functions. See https://redux.js.org/tutorials/fundamentals/part-4-store#middleware and https://redux.js.org/tutorials/fundamentals/part-6-async-logic#using-the-redux-thunk-middleware for examples.`);
    }
    if (typeof action.type === "undefined") {
      throw new Error(false ? formatProdErrorMessage(8) : 'Actions may not have an undefined "type" property. You may have misspelled an action type string constant.');
    }
    if (typeof action.type !== "string") {
      throw new Error(false ? formatProdErrorMessage(17) : `Action "type" property must be a string. Instead, the actual type was: '${kindOf(action.type)}'. Value was: '${action.type}' (stringified)`);
    }
    if (isDispatching) {
      throw new Error(false ? formatProdErrorMessage(9) : "Reducers may not dispatch actions.");
    }
    try {
      isDispatching = true;
      currentState = currentReducer(currentState, action);
    } finally {
      isDispatching = false;
    }
    const listeners = currentListeners = nextListeners;
    listeners.forEach((listener) => {
      listener();
    });
    return action;
  }
  function replaceReducer(nextReducer) {
    if (typeof nextReducer !== "function") {
      throw new Error(false ? formatProdErrorMessage(10) : `Expected the nextReducer to be a function. Instead, received: '${kindOf(nextReducer)}`);
    }
    currentReducer = nextReducer;
    dispatch({
      type: actionTypes_default.REPLACE
    });
  }
  function observable() {
    const outerSubscribe = subscribe;
    return {
      /**
       * The minimal observable subscription method.
       * @param observer Any object that can be used as an observer.
       * The observer object should have a `next` method.
       * @returns An object with an `unsubscribe` method that can
       * be used to unsubscribe the observable from the store, and prevent further
       * emission of values from the observable.
       */
      subscribe(observer) {
        if (typeof observer !== "object" || observer === null) {
          throw new Error(false ? formatProdErrorMessage(11) : `Expected the observer to be an object. Instead, received: '${kindOf(observer)}'`);
        }
        function observeState() {
          const observerAsObserver = observer;
          if (observerAsObserver.next) {
            observerAsObserver.next(getState());
          }
        }
        observeState();
        const unsubscribe = outerSubscribe(observeState);
        return {
          unsubscribe
        };
      },
      [symbol_observable_default]() {
        return this;
      }
    };
  }
  dispatch({
    type: actionTypes_default.INIT
  });
  const store = {
    dispatch,
    subscribe,
    getState,
    replaceReducer,
    [symbol_observable_default]: observable
  };
  return store;
}
function legacy_createStore(reducer, preloadedState, enhancer) {
  return createStore(reducer, preloadedState, enhancer);
}
function warning(message) {
  if (typeof console !== "undefined" && typeof console.error === "function") {
    console.error(message);
  }
  try {
    throw new Error(message);
  } catch (e) {
  }
}
function getUnexpectedStateShapeWarningMessage(inputState, reducers, action, unexpectedKeyCache) {
  const reducerKeys = Object.keys(reducers);
  const argumentName = action && action.type === actionTypes_default.INIT ? "preloadedState argument passed to createStore" : "previous state received by the reducer";
  if (reducerKeys.length === 0) {
    return "Store does not have a valid reducer. Make sure the argument passed to combineReducers is an object whose values are reducers.";
  }
  if (!isPlainObject(inputState)) {
    return `The ${argumentName} has unexpected type of "${kindOf(inputState)}". Expected argument to be an object with the following keys: "${reducerKeys.join('", "')}"`;
  }
  const unexpectedKeys = Object.keys(inputState).filter((key) => !reducers.hasOwnProperty(key) && !unexpectedKeyCache[key]);
  unexpectedKeys.forEach((key) => {
    unexpectedKeyCache[key] = true;
  });
  if (action && action.type === actionTypes_default.REPLACE)
    return;
  if (unexpectedKeys.length > 0) {
    return `Unexpected ${unexpectedKeys.length > 1 ? "keys" : "key"} "${unexpectedKeys.join('", "')}" found in ${argumentName}. Expected to find one of the known reducer keys instead: "${reducerKeys.join('", "')}". Unexpected keys will be ignored.`;
  }
}
function assertReducerShape(reducers) {
  Object.keys(reducers).forEach((key) => {
    const reducer = reducers[key];
    const initialState = reducer(void 0, {
      type: actionTypes_default.INIT
    });
    if (typeof initialState === "undefined") {
      throw new Error(false ? formatProdErrorMessage(12) : `The slice reducer for key "${key}" returned undefined during initialization. If the state passed to the reducer is undefined, you must explicitly return the initial state. The initial state may not be undefined. If you don't want to set a value for this reducer, you can use null instead of undefined.`);
    }
    if (typeof reducer(void 0, {
      type: actionTypes_default.PROBE_UNKNOWN_ACTION()
    }) === "undefined") {
      throw new Error(false ? formatProdErrorMessage(13) : `The slice reducer for key "${key}" returned undefined when probed with a random type. Don't try to handle '${actionTypes_default.INIT}' or other actions in "redux/*" namespace. They are considered private. Instead, you must return the current state for any unknown actions, unless it is undefined, in which case you must return the initial state, regardless of the action type. The initial state may not be undefined, but can be null.`);
    }
  });
}
function combineReducers(reducers) {
  const reducerKeys = Object.keys(reducers);
  const finalReducers = {};
  for (let i = 0; i < reducerKeys.length; i++) {
    const key = reducerKeys[i];
    if (true) {
      if (typeof reducers[key] === "undefined") {
        warning(`No reducer provided for key "${key}"`);
      }
    }
    if (typeof reducers[key] === "function") {
      finalReducers[key] = reducers[key];
    }
  }
  const finalReducerKeys = Object.keys(finalReducers);
  let unexpectedKeyCache;
  if (true) {
    unexpectedKeyCache = {};
  }
  let shapeAssertionError;
  try {
    assertReducerShape(finalReducers);
  } catch (e) {
    shapeAssertionError = e;
  }
  return function combination(state = {}, action) {
    if (shapeAssertionError) {
      throw shapeAssertionError;
    }
    if (true) {
      const warningMessage = getUnexpectedStateShapeWarningMessage(state, finalReducers, action, unexpectedKeyCache);
      if (warningMessage) {
        warning(warningMessage);
      }
    }
    let hasChanged = false;
    const nextState = {};
    for (let i = 0; i < finalReducerKeys.length; i++) {
      const key = finalReducerKeys[i];
      const reducer = finalReducers[key];
      const previousStateForKey = state[key];
      const nextStateForKey = reducer(previousStateForKey, action);
      if (typeof nextStateForKey === "undefined") {
        const actionType = action && action.type;
        throw new Error(false ? formatProdErrorMessage(14) : `When called with an action of type ${actionType ? `"${String(actionType)}"` : "(unknown type)"}, the slice reducer for key "${key}" returned undefined. To ignore an action, you must explicitly return the previous state. If you want this reducer to hold no value, you can return null instead of undefined.`);
      }
      nextState[key] = nextStateForKey;
      hasChanged = hasChanged || nextStateForKey !== previousStateForKey;
    }
    hasChanged = hasChanged || finalReducerKeys.length !== Object.keys(state).length;
    return hasChanged ? nextState : state;
  };
}
function bindActionCreator(actionCreator, dispatch) {
  return function(...args) {
    return dispatch(actionCreator.apply(this, args));
  };
}
function bindActionCreators(actionCreators, dispatch) {
  if (typeof actionCreators === "function") {
    return bindActionCreator(actionCreators, dispatch);
  }
  if (typeof actionCreators !== "object" || actionCreators === null) {
    throw new Error(false ? formatProdErrorMessage(16) : `bindActionCreators expected an object or a function, but instead received: '${kindOf(actionCreators)}'. Did you write "import ActionCreators from" instead of "import * as ActionCreators from"?`);
  }
  const boundActionCreators = {};
  for (const key in actionCreators) {
    const actionCreator = actionCreators[key];
    if (typeof actionCreator === "function") {
      boundActionCreators[key] = bindActionCreator(actionCreator, dispatch);
    }
  }
  return boundActionCreators;
}
function compose(...funcs) {
  if (funcs.length === 0) {
    return (arg) => arg;
  }
  if (funcs.length === 1) {
    return funcs[0];
  }
  return funcs.reduce((a, b) => (...args) => a(b(...args)));
}
function applyMiddleware(...middlewares) {
  return (createStore2) => (reducer, preloadedState) => {
    const store = createStore2(reducer, preloadedState);
    let dispatch = () => {
      throw new Error(false ? formatProdErrorMessage(15) : "Dispatching while constructing your middleware is not allowed. Other middleware would not be applied to this dispatch.");
    };
    const middlewareAPI = {
      getState: store.getState,
      dispatch: (action, ...args) => dispatch(action, ...args)
    };
    const chain = middlewares.map((middleware2) => middleware2(middlewareAPI));
    dispatch = compose(...chain)(store.dispatch);
    return {
      ...store,
      dispatch
    };
  };
}
function isAction(action) {
  return isPlainObject(action) && "type" in action && typeof action.type === "string";
}

// .tmp/src/symbols.jsx
var symbols_exports = {};
__export(symbols_exports, {
  ARGS: () => ARGS,
  CALLBACK: () => CALLBACK,
  CHILD_CLASS_ADDENDUM: () => CHILD_CLASS_ADDENDUM,
  CLEARED: () => CLEARED,
  CLONED_STYLE: () => CLONED_STYLE,
  COMPONENT: () => COMPONENT,
  CORE: () => CORE,
  DUE: () => DUE,
  IDX: () => IDX,
  INTERVAL: () => INTERVAL,
  LAZY: () => LAZY,
  LOCATION: () => LOCATION,
  MEMOIZED: () => MEMOIZED,
  REPEAT: () => REPEAT,
  TEXT: () => TEXT
});
var [
  LOCATION,
  CORE,
  COMPONENT,
  TEXT,
  IDX,
  CHILD_CLASS_ADDENDUM,
  MEMOIZED,
  LAZY,
  CLONED_STYLE,
  DUE,
  REPEAT,
  CLEARED,
  INTERVAL,
  CALLBACK,
  ARGS
] = [
  "LOCATION",
  "CORE",
  "COMPONENT",
  "TEXT",
  "IDX",
  "CHILD_CLASS_ADDENDUM",
  "MEMOIZED",
  "LAZY",
  "CLONED_STYLE",
  "TIMERS:DUE",
  "TIMERS:REPEAT",
  "TIMERS:CLEARED",
  "TIMERS:INTERVAL",
  "TIMERS:CALLBACK",
  "TIMERS:ARGS"
].map((x) => /* @__PURE__ */ Symbol.for(`LILACT:${x}`));

// .tmp/src/cache.jsx
function getComponentEntity(entity) {
  return entity?.[MEMOIZED] ? entity.component : entity;
}
var hotEntityTokens = /* @__PURE__ */ new WeakMap();
function getHotEntityToken(entity) {
  entity = getComponentEntity(entity);
  if (typeof entity !== "function") return entity;
  let token2 = hotEntityTokens.get(entity);
  if (!token2) hotEntityTokens.set(entity, token2 = { latest: void 0 });
  return token2;
}
function resolveHotEntity(entity) {
  if (typeof entity === "string") return entity;
  entity = getComponentEntity(entity);
  return typeof entity === "function" ? hotEntityTokens.get(entity)?.latest ?? entity : entity;
}
var mounted_roots = /* @__PURE__ */ new Set();
function findInstances(entities) {
  const instances = new Map([...entities].map((entity) => [entity, []]));
  const visit = (cores) => {
    for (const core of cores) {
      instances.get(getComponentEntity(core.entity))?.push(core);
      if (core.outlet) visit(core.outlet);
    }
  };
  visit(mounted_roots);
  return instances;
}
function shareToken(oldEntity, newEntity, is_replaced = false) {
  const token2 = hotEntityTokens.get(oldEntity) ?? getHotEntityToken(newEntity);
  hotEntityTokens.set(oldEntity, token2);
  hotEntityTokens.set(newEntity, token2);
  if (is_replaced || token2.latest) token2.latest = newEntity;
}
function replaceComponentEntity(componentCore, nextEntity) {
  if (!componentCore || typeof nextEntity !== "function") {
    return false;
  }
  const oldEntity = getComponentEntity(componentCore.entity);
  const newEntity = resolveHotEntity(nextEntity);
  shareToken(oldEntity, newEntity);
  if (oldEntity === newEntity) {
    return true;
  }
  const component = componentCore.component;
  if (!component) {
    return false;
  }
  if (typeof oldEntity !== "function" || typeof newEntity !== "function" || isClass(oldEntity) !== isClass(newEntity)) {
    return false;
  }
  if (isClass(newEntity)) {
    Object.setPrototypeOf(component, newEntity.prototype);
  }
  componentCore.entity = newEntity;
  componentCore.must_render = true;
  componentCore.is_refreshing = true;
  return true;
}
function replaceAllComponentInstances(replacements) {
  const updated = /* @__PURE__ */ new Set();
  const instances = findInstances([...replacements].map(([oldEntity]) => getComponentEntity(oldEntity)));
  let count = 0;
  for (let [oldEntity, newEntity] of replacements) {
    oldEntity = getComponentEntity(oldEntity);
    newEntity = resolveHotEntity(newEntity);
    if (typeof oldEntity !== "function" || typeof newEntity !== "function" || oldEntity === newEntity) {
      continue;
    }
    shareToken(oldEntity, newEntity, true);
    for (const core of instances.get(oldEntity)) {
      updated.add(core.container || core);
      if (replaceComponentEntity(core, newEntity)) count++;
    }
  }
  const errors = renderCores(updated, true);
  if (errors.length) throwAll(errors);
  return count;
}
function isCompatible(oldEntity, newEntity, is_reloading2) {
  if (oldEntity === newEntity) return true;
  return typeof oldEntity === "function" && typeof newEntity === "function" && isClass(oldEntity) === isClass(newEntity) && (is_reloading2 && oldEntity.name === newEntity.name || resolveHotEntity(oldEntity) === newEntity);
}
var round_num = 0;
var NOTHING = [];
var CorePicker = class {
  owner;
  cores;
  // the ones of the previous render, in their order
  count;
  // how many of them are picked in the same order, from the first one
  picked = [];
  // all the ones of this render, if they are not the same as before. It is used again, so it doesn't have to grow every time.
  picked_count;
  round;
  position;
  // the one that is expected next, when the order isn't changed
  places;
  // where the ones with the same key are. it is only made when the order is changed.
  has_twins;
  // whether some of them have the same key, by mistake
  begin(owner, cores) {
    this.owner = owner;
    this.cores = cores;
    this.round = ++round_num;
    this.count = this.position = this.picked_count = 0;
    this.places = this.has_twins = void 0;
    return this;
  }
  /**
   * Gives the core that was in the same place in the previous render, or makes a new one.
   *
   * @param {any} key - The key of the element, or its type if it has no key.
   * @param {boolean} is_keyed - Whether the key is given by the user. Otherwise, the element is matched by its place.
   * @param {string} list - The place of the list that it is in.
   * @param {number} index - Its place in the list.
   * @param {any} entity - The type of the element.
   * @param {boolean} is_reloading - Whether the code is reloaded. The elements without a key are matched by their order then.
   * @param {Function} make - Makes the new one. It receives the element, and the owner of the cache.
   * @param {Object} element
   */
  pick(key, is_keyed, list, index, entity, is_reloading2, make, element2) {
    const { cores, round, position: position2 } = this;
    const is_ordered = is_keyed || is_reloading2;
    entity = resolveHotEntity(entity);
    let core = cores[position2];
    const is_expected = core && core.round !== round && core.item_key === key && core.item_list === list && (is_ordered || core.item_index === index);
    if (is_expected && core.entity === entity && !is_reloading2 && !this.has_twins && core.is_keyed === is_keyed) {
      core.round = round;
      if (core.item_index !== index) core.item_index = index;
      this.position++;
      this.add(core);
      return core;
    }
    if (cores.length && (!is_expected || is_reloading2 || this.has_twins)) {
      const place = this.placeOf(key, is_keyed, list, is_ordered ? void 0 : index);
      core = cores[place];
      if (core) this.position = place;
    }
    if (core && (core.entity === entity || isCompatible(getComponentEntity(core.entity), entity, is_reloading2))) {
      this.position++;
      if (entity && core.entity !== entity) replaceComponentEntity(core, entity);
    } else {
      this.position = position2;
      core = make(element2, this.owner);
    }
    core.item_key = key;
    core.item_list = list;
    core.item_index = index;
    core.is_keyed = is_keyed;
    core.round = round;
    core.parent ??= this.owner;
    this.add(core);
    return core;
  }
  add(core) {
    const { cores, count, picked } = this;
    if (!this.picked_count) {
      if (core === cores[count]) return void this.count++;
      for (let i = 0; i < count; i++) picked[i] = cores[i];
      this.picked_count = count;
    }
    picked[this.picked_count++] = core;
  }
  /** The cores of this render, in their order. It is the same list if nothing is changed. */
  end() {
    const { cores, count, picked, picked_count } = this;
    this.owner = this.cores = this.places = void 0;
    free_pickers.push(this);
    if (!picked_count) return count === cores.length ? cores : cores.slice(0, count);
    const list = picked.slice(0, picked_count);
    if (picked_count > 100) this.picked = [];
    else for (let i = 0; i < picked_count; i++) picked[i] = void 0;
    return list;
  }
  // The index is only given if the place in the list matters
  placeOf(key, is_keyed, list, index) {
    return this.placesOf(key, is_keyed, list).find((i) => {
      const core = this.cores[i];
      return core.round !== this.round && (index === void 0 || core.item_index === index && core.item_list === list);
    });
  }
  placesOf(key, is_keyed, list) {
    if (!this.places) {
      this.places = /* @__PURE__ */ new Map();
      this.cores.forEach((core, i) => {
        if (core.round === this.round) return;
        const id = placeKey(core.item_key, core.is_keyed, core.item_list);
        const places3 = this.places.get(id);
        if (places3 !== void 0 && core.is_keyed) this.has_twins = true;
        if (places3 === void 0) this.places.set(id, i);
        else if (typeof places3 === "number") this.places.set(id, [places3, i]);
        else places3.push(i);
      });
    }
    const places2 = this.places.get(placeKey(key, is_keyed, list)) ?? NOTHING;
    return typeof places2 === "number" ? [places2] : places2;
  }
};
function placeKey(key, is_keyed, list) {
  return is_keyed && list && typeof key !== "object" ? `${list}/${String(key)}` : key;
}
var free_pickers = [];
var takePicker = (owner, cores) => (free_pickers.pop() ?? new CorePicker()).begin(owner, cores);

// .tmp/src/misc.jsx
var misc_exports = {};
__export(misc_exports, {
  Activity: () => Activity,
  Children: () => Children,
  Fragment: () => Fragment2,
  Portal: () => Portal,
  Profiler: () => Profiler,
  StrictMode: () => StrictMode,
  createRef: () => createRef,
  deepEqual: () => deepEqual,
  eval_num: () => eval_num,
  findDOMNode: () => findDOMNode,
  forwardRef: () => forwardRef,
  getComponentUnderPointer: () => getComponentUnderPointer,
  id_num: () => id_num,
  isAsync: () => isAsync,
  isClass: () => isClass,
  isEmpty: () => isEmpty,
  isError: () => isError2,
  isKeyed: () => isKeyed,
  isSameProps: () => isSameProps,
  isThenable: () => isThenable,
  isValidComponent: () => isValidComponent,
  isValidElement: () => isValidElement,
  keyOf: () => keyOf,
  shallowEqual: () => shallowEqual,
  toBool: () => toBool
});

// .tmp/src/effects.jsx
var is_hiding_used = false;
var are_gates_used = false;
var isHidingUsed = () => is_hiding_used;
var passive_removals = [];
function scheduleEffects() {
  lilact_default.effect_timeout ??= NATIVE_TIMERS.setTimeout(lilact_default.processEffects, 0);
}
var ScheduledEffect = class {
  constructor(core, hk, effects, effect) {
    this.core = core;
    this.hk = hk;
    this.effects = effects;
    this.effect = effect;
    this.kind = effects === lilact_default.layout_effects ? "layout" : effects === lilact_default.passive_effects ? "passive" : void 0;
    this.previous_deps = hk.deps;
    this.previous_ref = hk.ref;
  }
  add() {
    this.effects.add(this);
  }
  undo() {
    this.cancel();
  }
  cancel() {
    this.hk.deps = this.previous_deps;
    this.hk.ref = this.previous_ref;
    this.effects.delete(this);
  }
  cleanup() {
    const { cleanup } = this.hk;
    this.hk.cleanup = void 0;
    if (typeof cleanup === "function") attempt(this.core, cleanup);
  }
  run() {
    const { core, hk } = this;
    if (core.is_unmounted || hk.is_dropped) return;
    if (this.kind && are_gates_used) {
      hk.scheduled = this;
      if (hk.is_off = isOff(core, this.kind)) return;
    }
    if (hk.cleanup) this.cleanup();
    attempt(core, this.effect, (result) => {
      hk.cleanup = result;
      if (core.is_unmounted || hk.is_dropped) this.cleanup();
    });
  }
};
function attempt(core, func, callback) {
  const fail = (e) => {
    if (!catchLateError(core, e)) Promise.reject(e);
  };
  try {
    const result = func();
    if (isThenable(result)) result.then(callback).then(void 0, fail);
    else callback?.(result);
  } catch (e) {
    fail(e);
  }
}
function setHidden(core, is_hidden, suspense) {
  const { is_hidden_outlet } = core;
  if (Boolean(is_hidden_outlet) !== is_hidden) {
    onRollBack(() => {
      core.is_hidden_outlet = is_hidden_outlet;
    });
    core.is_hidden_outlet = is_hidden;
    is_hiding_used = true;
    core.change(() => forElements(core.outlet, updateVisibility));
  }
  core.gate ??= { layout: false, passive: false, was_closed: false };
  are_gates_used = true;
  core.change(() => {
    const { gate } = core;
    const layout = !is_hidden && (gate.layout || !suspense?._pending.size);
    setGate(core, "layout", layout);
    setGate(core, "passive", layout || Boolean(suspense) && gate.passive);
  });
}
function setGate(core, kind, is_open) {
  const { gate } = core;
  if (gate[kind] === is_open) gate.was_closed ||= !is_open;
  else if (!is_open) {
    gate[kind] = false;
    gate.was_closed = true;
    if (kind === "layout") disconnect(core, kind);
    else schedule(core, kind, { cleanup: () => disconnect(core, kind) });
  } else if (!gate.was_closed) gate[kind] = true;
  else schedule(core, kind, {
    run() {
      if (core.is_unmounted || core.is_hidden_outlet) return;
      gate[kind] = true;
      if (!isOff(core, kind)) connect(core, kind);
    }
  });
}
function schedule(core, kind, { cleanup = () => {
}, run: run2 = () => {
} }) {
  lilact_default[`${kind}_effects`].add({ core, cleanup, run: run2 });
  scheduleEffects();
}
function isOff(core, kind) {
  if (are_gates_used) {
    while (core = core.parent) if (core.gate && !core.gate[kind]) return true;
  }
  return false;
}
function forChildren(core, kind, func) {
  for (const child of core.outlet ?? []) {
    if (child instanceof ComponentCore && (!child.gate || child.gate[kind])) func(child);
  }
}
function forHooks(core, kind, func) {
  core.hooks?.forEach((hk) => {
    if (hk.scheduled?.kind === kind) func(hk);
  });
}
function disconnect(core, kind) {
  forChildren(core, kind, (child) => {
    if (kind === "layout" && !child.is_off) {
      child.is_off = true;
      if (child.applied_ref) attempt(child, () => child.updateRef(null));
      if (child.component.componentWillUnmount) attempt(child, () => child.component.componentWillUnmount());
    }
    forHooks(child, kind, (hk) => {
      if (!hk.is_off) hk.scheduled.cleanup();
      hk.is_off = true;
    });
    disconnect(child, kind);
  });
}
function connect(core, kind) {
  forChildren(core, kind, (child) => {
    connect(child, kind);
    forHooks(child, kind, (hk) => {
      if (hk.is_off) hk.scheduled.run();
    });
    if (kind === "layout" && child.is_off) {
      child.is_off = false;
      if (child.component.componentDidMount) attempt(child, () => child.component.componentDidMount());
      attempt(child, () => child.attachRef());
    }
  });
}
function updateVisibility(core) {
  const { element: element2, props, was_hidden } = core;
  let parent = core.parent;
  while (parent && !parent.is_hidden_outlet && (!parent.element || parent.portal)) parent = parent.parent;
  const is_hidden = Boolean(parent?.is_hidden_outlet);
  if (!is_hidden && !was_hidden) return;
  core.was_hidden = is_hidden;
  if (core[TEXT] !== void 0) element2.textContent = is_hidden ? "" : core[TEXT];
  else if (is_hidden) element2.style.setProperty("display", "none", "important");
  else if (typeof props.style === "string") element2.style = props.style;
  else {
    element2.style.removeProperty("display");
    if (props.style?.display) element2.style.display = props.style.display;
  }
}

// .tmp/src/misc.jsx
var typeOf = (input) => {
  if (Array.isArray(input)) return "array";
  if (isPlain(input)) return "object";
  return Object.prototype.toString.call(input).slice(8, -1).toLowerCase();
};
var isPlain = (x) => typeof x === "object" && x !== null && Object.getPrototypeOf(x) === Object.prototype && !(Symbol.toStringTag in x);
var isValidComponent = (value) => {
  return Boolean(
    value && value[CORE] !== void 0
  );
};
var isValidElement = isValidComponent;
var findDOMNode = (component) => {
  const first = (cores) => {
    for (const x of cores ?? []) {
      const element2 = x.portal ? null : x.element ?? first(x.outlet);
      if (element2) return element2;
    }
    return null;
  };
  const core = component?.[CORE];
  if (component?.nodeType) return component;
  if (!core?.outlet || core.is_unmounted) throw new Error("findDOMNode only works on mounted components.");
  return first([core]);
};
function Fragment2({ children }) {
  return children;
}
Fragment2.displayName = "Fragment";
function StrictMode({ children }) {
  return children;
}
function Profiler({ children }) {
  return children;
}
function Activity({ children, mode, suspense }) {
  setHidden(this[CORE], mode === "hidden", suspense);
  return children;
}
function createRef() {
  return { current: null };
}
function Portal({ children, view }) {
  this[CORE].portal = view;
  return children;
}
Portal.displayName = "Portal";
var Children = {
  /**
   * @param {any} x
   * @returns {boolean}
   */
  _isNil(x) {
    return x === null || x === void 0 || typeof x === "boolean";
  },
  /**
   * Recursively flattens nested arrays into `out`, omitting what draws nothing.
   * @param {Array<any>} out
   * @param {any} input
   */
  _flattenInto(out, input) {
    if (this._isNil(input)) return;
    if (typeof input !== "string" && input[Symbol.iterator]) {
      for (const v of input) this._flattenInto(out, v);
      return;
    }
    out.push(input);
  },
  /**
   * Converts an iterable children collection into a flat array,
   * omitting what draws nothing.
   *
   * @param {Iterable<any>} children
   * @returns {Array<any>}
   */
  toArray(children) {
    const out = [];
    this._flattenInto(out, children);
    return out;
  },
  /**
   * Returns the number of the children that draw something (after flattening).
   * @param {Iterable<any>} children
   * @returns {number}
   */
  count(children) {
    return this.toArray(children).length;
  },
  /**
   * Returns the single child from a children collection (after flattening & omitting nil),
   * or throws if the remaining count is not exactly 1.
   *
   * @param {Iterable<any>} children
   * @returns {any}
   */
  only(children) {
    const arr = this.toArray(children);
    if (arr.length !== 1) {
      throw new Error(
        arr.length === 0 ? "Expected exactly one child, but received none." : "Expected exactly one child, but received more than one."
      );
    }
    return arr[0];
  },
  /**
   * Maps over children (after flattening & omitting nil).
   *
   * @param {Iterable<any>} children
   * @param {(child:any, index:number)=>any} fn
   * @returns {Array<any>}
   */
  map(children, fn) {
    const arr = this.toArray(children);
    const out = [];
    for (let i = 0; i < arr.length; i++) out.push(fn(arr[i], i));
    return out;
  },
  /**
   * Iterates over children (after flattening & omitting nil).
   * @param {Iterable<any>} children
   * @param {(child:any, index:number)=>void} fn
   */
  forEach(children, fn) {
    const arr = this.toArray(children);
    for (let i = 0; i < arr.length; i++) fn(arr[i], i);
  },
  /**
   * Finds the first child for which predicate returns true.
   *
   * @param {Iterable<any>} children
   * @param {(child:any, index:number)=>boolean} predicate
   * @returns {any|undefined}
   */
  find(children, predicate) {
    const arr = this.toArray(children);
    for (let i = 0; i < arr.length; i++) {
      if (predicate(arr[i], i)) return arr[i];
    }
    return void 0;
  },
  /**
   * Finds exactly one matching child.
   * Throws if matched count is not exactly 1.
   *
   * @param {Iterable<any>} children
   * @param {(child:any, index:number)=>boolean} predicate
   * @returns {any}
   */
  pickOne(children, predicate) {
    const arr = this.toArray(children);
    let found;
    let matches = 0;
    for (let i = 0; i < arr.length; i++) {
      if (predicate(arr[i], i)) {
        matches++;
        found = arr[i];
        if (matches > 1) break;
      }
    }
    if (matches !== 1) {
      throw new Error(
        matches === 0 ? "pickOne expected exactly one matching child, but matched none." : "pickOne expected exactly one matching child, but matched multiple."
      );
    }
    return found;
  },
  /**
   * Returns the first non-nil child (after flattening), or undefined.
   * @param {Iterable<any>} children
   * @returns {any|undefined}
   */
  first(children) {
    const arr = this.toArray(children);
    return arr[0];
  },
  /**
   * Returns the last non-nil child (after flattening), or undefined.
   * @param {Iterable<any>} children
   * @returns {any|undefined}
   */
  last(children) {
    const arr = this.toArray(children);
    return arr.length ? arr[arr.length - 1] : void 0;
  }
};
var forwardRef = (render2) => {
  const forwarded = ({ ref = null, ...props }) => render2(props, ref);
  forwarded.render = render2;
  forwarded.displayName = "Forwarded " + (render2.displayName || render2.name || "Component");
  Object.defineProperty(forwarded, "name", { value: render2.name });
  return forwarded;
};
function getComponentUnderPointer() {
  let resolve_func;
  const pr = new Promise((res, rej) => {
    resolve_func = res;
  });
  const overlay = document.createElement("div");
  overlay.style.cssText = "position:fixed;inset:0;z-index:2147483647;cursor:crosshair;background:transparent;";
  function click_handler(event) {
    event.stopImmediatePropagation();
    window.removeEventListener("click", click_handler, true);
    overlay.style.display = "none";
    let t = document.elementFromPoint(event.clientX, event.clientY);
    overlay.remove();
    while (!t[COMPONENT] && t.parentNode) {
      t = t.parentNode;
    }
    resolve_func(t[COMPONENT]?.[CORE].component);
    return false;
  }
  setTimeout(() => {
    document.body.appendChild(overlay);
    window.addEventListener("click", click_handler, true);
  }, 50);
  return pr;
}
function isEmpty(value) {
  for (let i in value) return false;
  return true;
}
var isSameProps = (props, next_props) => shallowEqual(props, next_props, "children") && isSameChildren(props?.children, next_props?.children);
var isSameChildren = (list, next_list) => Array.isArray(list) && Array.isArray(next_list) ? list.length === next_list.length && list.every((x, i) => Object.is(x, next_list[i])) : Object.is(list, next_list);
var shallowEqual = (source2, target, ignore) => {
  if (Object.is(source2, target)) {
    return true;
  }
  const type = typeOf(source2);
  if (type !== typeOf(target)) {
    return false;
  }
  if (type === "array") {
    if (source2.length !== target.length) {
      return false;
    }
    return source2.every(
      (value, index) => index === ignore || Object.is(value, target[index])
    );
  }
  if (type === "object") {
    let count = 0;
    for (const key of Object.keys(source2)) {
      if (key === ignore) continue;
      if (!Object.is(source2[key], target[key]) || !Object.hasOwn(target, key)) return false;
      count++;
    }
    for (const key of Object.keys(target)) if (key !== ignore) count--;
    return count === 0;
  }
  if (type === "date") {
    return source2.getTime() === target.getTime();
  }
  return Object.is(source2, target);
};
function deepEqual(source2, target) {
  const type = typeOf(source2);
  if (type !== typeOf(target)) {
    return false;
  }
  if (type === "array") {
    return source2.length === target.length && source2.every((entry, index) => deepEqual(entry, target[index]));
  }
  if (type === "object") {
    const keys = Object.keys(source2);
    return keys.length === Object.keys(target).length && keys.every((key) => deepEqual(source2[key], target[key]));
  }
  if (type === "date") {
    return source2.getTime() === target.getTime();
  }
  return source2 === target;
}
function isClass(value) {
  if (!(value && value.constructor === Function) || value.prototype === void 0)
    return false;
  if (Function.prototype !== Object.getPrototypeOf(value))
    return true;
  return Object.getOwnPropertyNames(value.prototype).length > 1;
}
function isAsync(value) {
  return typeof value === "function" && value.constructor && value.constructor.name === "AsyncFunction";
}
function isThenable(value) {
  return value && (typeof value === "object" || typeof value === "function") && typeof value.then === "function";
}
function isError2(value) {
  return value instanceof Error || Object.prototype.toString.call(value) === "[object Error]";
}
function toBool(value) {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value !== 0;
  if (typeof value === "string") {
    value = value.trim().toLowerCase();
    if (value === "true") return true;
    if (value === "false") return false;
  }
  return Boolean(value);
}
var keyOf = (element2) => element2?.$$typeof ? element2.key : element2?.props?.key;
function isKeyed(element2) {
  const key = keyOf(element2);
  return key !== void 0 && key !== null && !String(key).startsWith("::");
}
var id_num = Math.floor(Math.random() * 1e4);
var eval_num = 0;

// .tmp/src/hooks.jsx
var hooks_exports = {};
__export(hooks_exports, {
  HOOKS_CHANGED: () => HOOKS_CHANGED,
  createContext: () => createContext,
  findContext: () => findContext,
  readContext: () => readContext,
  runTransition: () => runTransition,
  startTransition: () => startTransition,
  use: () => use,
  useActionState: () => useActionState,
  useCallback: () => useCallback,
  useContext: () => useContext,
  useDebugValue: () => useDebugValue,
  useDeferredValue: () => useDeferredValue,
  useEffect: () => useEffect,
  useEffectEvent: () => useEffectEvent,
  useFormStatus: () => useFormStatus,
  useHook: () => useHook,
  useId: () => useId,
  useImperativeHandle: () => useImperativeHandle,
  useInsertionEffect: () => useInsertionEffect,
  useLayoutEffect: () => useLayoutEffect,
  useLocalStorage: () => useLocalStorage,
  useMemo: () => useMemo,
  useOptimistic: () => useOptimistic,
  useReducer: () => useReducer,
  useRef: () => useRef,
  useState: () => useState,
  useSyncExternalStore: () => useSyncExternalStore,
  useTransition: () => useTransition
});
var HOOKS_CHANGED = new Error("The hooks are changed.");
function currentCore() {
  const core = current_core;
  if (!core) throw new Error("A hook can only be called while a function component is rendered, not in its events and effects.");
  return core;
}
function useHook(kind) {
  const core = currentCore();
  const index = core.hook_index++;
  const is_new = core.hooks[index] === void 0;
  if (core.must_match_hooks && (is_new || core.hook_kinds[index] !== kind)) throw HOOKS_CHANGED;
  if (is_new) {
    if (core.hooks === NO_HOOKS) {
      core.hooks = [{}];
      core.hook_kinds = [kind];
    } else {
      core.hooks.push({});
      core.hook_kinds.push(kind);
    }
  }
  return core.hooks[index];
}
function requestRender(core) {
  if (current_core === core) core.must_repeat = true;
  else {
    core.component.scheduleUpdate();
    core.has_new_state = true;
  }
}
var isKept = (deps, hk) => deps && hk.deps && !current_core.is_refreshing && shallowEqual(deps, hk.deps);
function keepRendered(hk) {
  onRollBack(new SavedValue(hk, "rendered", hk.rendered));
  hk.rendered = hk.value;
}
function useState(initialValue) {
  const hk = useHook("useState");
  if (!hk.set_func) {
    if (typeof initialValue === "function") hk.value = initialValue();
    else hk.value = initialValue;
    hk.set_func = function(core, hk2, value) {
      if (typeof value === "function") value = value(hk2.value);
      if (Object.is(value, hk2.value) && !core.is_crashed) return;
      hk2.value = value;
      requestRender(core);
    }.bind(void 0, current_core, hk);
  }
  if (!Object.is(hk.rendered, hk.value)) keepRendered(hk);
  return [hk.value, hk.set_func];
}
function useCallback(callback, deps) {
  if (deps !== void 0 && !Array.isArray(deps) && deps !== null && typeof deps !== "object") {
    throw new Error("Callback dependencies must be an array, object  or omitted.");
  }
  const hk = useHook("useCallback");
  if (isKept(deps, hk)) return hk.callback;
  if (hk?.cleanup) {
    hk.cleanup();
  }
  hk.deps = deps;
  hk.callback = callback;
  return hk.callback;
}
function createContext(defaultValue) {
  const prov = function({ value, children }) {
    const core = this[CORE];
    for (const [consumer, seen] of core.consumers ?? []) {
      if (Object.is(seen, value)) continue;
      markPath(consumer.parent, core);
      consumer.must_render = true;
    }
    return children;
  };
  const context = {
    default: defaultValue,
    own_provider: prov,
    // some libraries replace Provider with their own component
    Provider: prov,
    Consumer({ children }) {
      const draw = [children].flat().find((x) => typeof x === "function");
      if (!draw) throw new Error("The child of a Consumer should be a function that receives the value.");
      return draw(useContext(context));
    }
  };
  context.Provider.displayName = "Context.Provider";
  context.Consumer.displayName = "Context.Consumer";
  return context;
}
function useContext(context) {
  return readContext(context, currentCore());
}
function readContext(context, consumer) {
  const provider = providerOf(context, consumer?.parent);
  if (provider) {
    (provider.consumers ??= /* @__PURE__ */ new Map()).set(consumer, provider.props.value);
    if (!consumer.providers) consumer.providers = [provider];
    else if (!consumer.providers.includes(provider)) consumer.providers.push(provider);
  }
  return valueOf(context, provider);
}
var findContext = (context, core) => valueOf(context, providerOf(context, core));
function providerOf(context, core) {
  while (core && core.entity !== context.own_provider) core = core.parent;
  return core;
}
var valueOf = (context, provider) => provider ? provider.props.value : context.default;
function use(resource) {
  if (resource?.Provider) return useContext(resource);
  if (!isThenable(resource)) throw new Error("use only accepts a promise or a context.");
  if (resource.status === "fulfilled") return resource.value;
  if (resource.status === "rejected") throw resource.reason;
  if (resource.status === void 0) {
    resource.status = "pending";
    resource.then(
      (value) => {
        resource.status = "fulfilled";
        resource.value = value;
      },
      (reason) => {
        resource.status = "rejected";
        resource.reason = reason;
      }
    );
  }
  throw resource;
}
function useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot = getSnapshot) {
  const latest = useRef();
  const { component } = current_core;
  const value = (isRepeated() ? getServerSnapshot : getSnapshot)();
  useInsertionEffect(() => {
    latest.current = { value, getSnapshot };
  });
  useEffect(() => {
    const check = () => {
      const { value: value2, getSnapshot: getSnapshot2 } = latest.current;
      let is_same = false;
      try {
        is_same = Object.is(value2, getSnapshot2());
      } catch (e) {
      }
      if (!is_same) component.forceUpdate();
    };
    check();
    return subscribe(check);
  }, [subscribe]);
  return value;
}
function placeOf(core) {
  let place = `${core.hook_index}`;
  for (; core.parent; core = core.parent) place += `/${core.is_keyed ? `${core.item_key}:` : ""}${core.item_list}.${core.item_index}`;
  return `_${core.root_options?.identifierPrefix ?? ""}${murmur2(place)}${murmur2(`${place}/`)}`;
}
function useId(prefix2 = "N") {
  const hk = useHook("useId");
  if (isEmpty(hk)) {
    hk.id = prefix2 + (isRepeated() ? placeOf(current_core) : lilact_default.id_num++);
  }
  return hk.id;
}
function useTransition() {
  const hk = useHook("useTransition");
  if (isEmpty(hk)) {
    hk.count = 0;
    hk.func = (async function(core, hk2, fn) {
      if (hk2.count === 0) {
        core.component.forceUpdate();
      }
      hk2.count++;
      try {
        return await runTransition(fn);
      } catch (e) {
        if (!catchLateError(core, e)) throw e;
      } finally {
        hk2.count--;
        if (hk2.count === 0) {
          core.component.forceUpdate();
        }
      }
    }).bind(void 0, current_core, hk);
  }
  return [hk.count != 0, hk.func];
}
function useLocalStorage(key, initialValue) {
  if (Array.isArray(key)) key = key.join(":");
  const hk = useHook("useLocalStorage");
  const core = current_core;
  if (isRepeated()) {
    hk.value = typeof initialValue === "function" ? initialValue() : initialValue;
    core.change(() => core.component.forceUpdate());
  } else if (hk.key !== key) {
    let value;
    try {
      value = JSON.parse(localStorage[key]);
    } catch (e) {
    }
    if (value === void 0) {
      value = typeof initialValue === "function" ? initialValue() : initialValue;
      localStorage[key] = JSON.stringify(value);
    }
    hk.key = key;
    hk.value = value;
  }
  hk.set_func ??= (value) => {
    if (typeof value === "function") value = value(hk.value);
    if (value === hk.value) return;
    localStorage[hk.key] = JSON.stringify(value);
    hk.value = value;
    core.component.forceUpdate();
  };
  return [hk.value, hk.set_func];
}
function useRef(initialValue) {
  const hk = useHook("useRef");
  if (isEmpty(hk)) {
    hk.current = initialValue;
  }
  return hk;
}
function checkDeps(name, deps) {
  if (deps !== void 0 && !Array.isArray(deps) && deps !== null && typeof deps !== "object") {
    throw new Error(`${name} dependencies must be an array, object or omitted.`);
  }
}
function scheduleEffect(name, effects, effect, deps, ref) {
  checkDeps(name, deps);
  const hk = useHook(name);
  const core = current_core;
  if (isKept(deps, hk) && hk.ref === ref) return;
  const scheduled = new ScheduledEffect(core, hk, effects, effect);
  hk.deps = deps;
  if (ref !== void 0) hk.ref = ref;
  onRollBack(scheduled);
  if (core.scheduled_effects) core.scheduled_effects.push(scheduled);
  else core.scheduled_effects = [scheduled];
  scheduleEffects();
}
function useLayoutEffect(effect, deps) {
  scheduleEffect("Layout effect", lilact_default.layout_effects, effect, deps);
}
function useEffect(effect, deps) {
  scheduleEffect("Effect", lilact_default.passive_effects, effect, deps);
}
function useInsertionEffect(effect, deps) {
  scheduleEffect("Insertion effect", lilact_default.insertion_effects, effect, deps);
}
function useMemo(factory, deps) {
  if (deps !== void 0 && !Array.isArray(deps) && deps !== null && typeof deps !== "object") {
    throw new Error("Memo dependencies must be an array or omitted.");
  }
  const hk = useHook("useMemo");
  if (!isEmpty(hk)) {
    if (isKept(deps, hk)) {
      return hk.value;
    }
  }
  hk.deps = deps;
  hk.value = factory();
  return hk.value;
}
function useActionState(action, initialState) {
  const [state, setState] = useState(() => initialState);
  const [is_pending, start] = useTransition();
  const { current } = useRef({ state: initialState, queue: void 0 });
  useInsertionEffect(() => {
    current.action = action;
  });
  const dispatch = useCallback((payload) => {
    const keep = (state2) => {
      current.state = state2;
      setState(() => state2);
    };
    const call = () => {
      const result = current.action(current.state, payload);
      return isThenable(result) ? Promise.resolve(result).then(keep) : keep(result);
    };
    start(() => {
      const result = current.queue ? current.queue.then(call, call) : call();
      if (!result) return;
      const end = () => {
        if (current.queue === result) current.queue = void 0;
      };
      current.queue = result;
      result.then(end, end);
      return result;
    });
  }, []);
  return [state, dispatch, is_pending];
}
function useReducer(reducer, initialArg, init) {
  const hk = useHook("useReducer");
  if (isEmpty(hk)) {
    hk.value = init ? init(initialArg) : initialArg;
    hk.dispatch = function(core, hk2, action) {
      const { reducer: reducer2, queue: queue2 } = hk2;
      const last = queue2?.at(-1);
      const item = { action };
      if (!queue2 || last.reducer) {
        try {
          item.value = reducer2(last ? last.value : hk2.value, action);
          item.reducer = reducer2;
        } catch (e) {
        }
      }
      if (!queue2 && item.reducer && lilact_default.defaultIsEqual(item.value, hk2.value) && !core.is_crashed) return;
      hk2.queue = [...queue2 ?? [], item];
      requestRender(core);
    }.bind(void 0, current_core, hk);
  }
  const { queue } = hk;
  if (queue) {
    const { value } = hk;
    hk.queue = void 0;
    let is_known = true;
    for (const item of queue) {
      is_known &&= item.reducer === reducer;
      hk.value = is_known ? item.value : reducer(hk.value, item.action);
    }
    onRollBack(() => {
      Object.assign(hk, { value, queue });
    });
  }
  hk.reducer = reducer;
  return [hk.value, hk.dispatch];
}
function useDeferredValue(value, initialValue) {
  const [deferred, setDeferred] = useState(() => initialValue === void 0 ? value : initialValue);
  useEffect(() => {
    setDeferred(() => value);
  }, [value]);
  return deferred;
}
function useImperativeHandle(ref, factory, deps) {
  scheduleEffect("Imperative handle", lilact_default.layout_effects, () => {
    if (!ref) return;
    const value = factory();
    if (typeof ref === "function") {
      const cleanup = ref(value);
      return typeof cleanup === "function" ? cleanup : () => ref(null);
    } else {
      ref.current = value;
      return () => {
        if (ref.current === value) ref.current = null;
      };
    }
  }, deps, ref);
}
function useDebugValue(val, formatter = (x) => x) {
  if (lilact_default.debug) {
    console.log(formatter(val));
  }
}
function startTransition(transition) {
  runTransition(transition);
}
var transition_ends = null;
function runTransition(callback) {
  const outer = transition_ends;
  const own = transition_ends = /* @__PURE__ */ new Set(), inner = own.inner = [];
  const end = () => {
    for (const x of own) x();
  };
  let result;
  try {
    result = callback();
    if (inner.length) result = Promise.all([result, ...inner]).then(([value]) => value);
  } finally {
    transition_ends = outer;
    if (!isThenable(result)) end();
  }
  if (!isThenable(result)) return result;
  outer?.inner.push(result.then(() => {
  }, () => {
  }));
  return result.then((value) => {
    end();
    return value;
  }, (error2) => {
    end();
    throw error2;
  });
}
function useOptimistic(state, update = (state2, value) => typeof value === "function" ? value(state2) : value) {
  const [values, setValues] = useState([]);
  const add = useCallback((value) => {
    const item = { value };
    setValues((values2) => [...values2, item]);
    const end = () => setValues((values2) => values2.filter((x) => x !== item));
    if (transition_ends) transition_ends.add(end);
    else end();
  }, []);
  return [values.reduce((state2, { value }) => update(state2, value), state), add];
}
var NO_FORM_STATUS = { pending: false, data: null, method: null, action: null };
function useFormStatus() {
  const reader = current_core;
  let form = reader.parent;
  while (form && form.entity !== "form") form = form.parent;
  if (!form) return NO_FORM_STATUS;
  (form.status_readers ??= /* @__PURE__ */ new Set()).add(reader);
  return form.form_status ?? NO_FORM_STATUS;
}
function useEffectEvent(callback) {
  const latest = useRef(callback);
  useInsertionEffect(() => {
    latest.current = callback;
  });
  return useCallback((...args) => latest.current(...args), []);
}

// .tmp/src/errors.jsx
var errors_exports = {};
__export(errors_exports, {
  asError: () => asError,
  blocksInfo: () => blocksInfo,
  error: () => error,
  escapeHtml: () => escapeHtml,
  forgetScript: () => forgetScript,
  globalErrorHandler: () => globalErrorHandler,
  isTracedByBlock: () => isTracedByBlock,
  locateSyntaxError: () => locateSyntaxError,
  registerScript: () => registerScript,
  scanBlockLabels: () => scanBlockLabels,
  showDialog: () => showDialog,
  traceBlock: () => traceBlock,
  traceError: () => traceError
});

// .tmp/src/run.jsx
var run_exports = {};
__export(run_exports, {
  importModule: () => importModule,
  joinPaths: () => joinPaths,
  lazy: () => lazy,
  openInspector: () => openInspector,
  reopenInspector: () => reopenInspector,
  require: () => require2,
  required_scripts: () => required_scripts,
  run: () => run,
  runScripts: () => runScripts,
  sourceOf: () => sourceOf,
  toggleInspector: () => toggleInspector
});

// .tmp/src/evaluate.js
var evaluate = (module, code) => makeEvaluator()(module, code);
var evaluator;
function makeEvaluator() {
  try {
    return evaluator ??= globalThis.eval(`(function(module) { "use strict"; return eval(arguments[1]); })`);
  } catch (cause) {
    throw new Error(`The Content-Security-Policy of this page doesn't let Lilact run JSX in the browser. Add 'unsafe-eval' to its script-src, or bundle the code with lilact-bundler, that doesn't need it.`, { cause });
  }
}

// .tmp/src/types.jsx
var type_modules = {};
var timer;
var dialog;
var last_report = "";
function moduleOf(path) {
  const module = required_scripts[path];
  if (module?.meta.tree) return { path, tree: module.meta.tree };
  if (module?.loaded) return { path, names: module.exports };
  if (!/\.tsx?$/.test(path)) return;
  if (!(path in type_modules)) {
    type_modules[path] = void 0;
    try {
      type_modules[path] = { path, tree: parseTypeScript(sourceOf(path)) };
    } catch (e) {
    }
  }
  return type_modules[path];
}
var host = {
  isGlobal: (name) => name in globalThis,
  load(from2, path) {
    const object = lilact_default.importObjectPaths[from2];
    if (object) return { path: from2, names: object, tree: object === lilact_default ? lilactTypes() : void 0 };
    return moduleOf(joinPaths(path, from2));
  }
};
function checkTypes2(path) {
  const paths = path === void 0 ? Object.keys(required_scripts) : [path];
  return paths.flatMap((fileName) => {
    const { code, meta } = required_scripts[fileName] ?? {};
    if (!meta?.tree) return [];
    return findTypeErrors(fileName, code, meta.tree, host).map((x) => ({ name: "TypeError", ...x, fileName, lilact_source: { path: fileName, code } }));
  });
}
function scheduleTypeCheck(path) {
  delete type_modules[path];
  if (!lilact_default.debug || timer) return;
  timer = NATIVE_TIMERS.setTimeout(() => {
    timer = void 0;
    const errors = checkTypes2();
    const report2 = errors.map((x) => [x.fileName, x.lineNumber, x.message].join()).join();
    if (report2 === last_report) return;
    last_report = report2;
    lilact_default.typeErrorHandler(errors);
  }, 0);
}
function typeErrorHandler(errors) {
  dialog?.remove();
  dialog = void 0;
  if (!errors.length) return;
  const placeOf2 = ({ fileName, lineNumber }) => `At ${fileName}: Line ${lineNumber + 1}`;
  for (const x of errors) console.error(`${placeOf2(x)}: ${x.message}`);
  dialog = showDialog(`<h3><red>${errors.length > 1 ? `${errors.length} type errors` : "Type error"}</red></h3>` + errors.slice(0, 20).map((x) => `
		<b>${escapeHtml(placeOf2(x))}</b><br>
		<span>${escapeHtml(x.message)}</span>
		<code><pre>${escapeHtml(x.lilact_source.code.split("\n")[x.lineNumber])}</pre></code><br>`).join(""));
}

// .tmp/src/run.jsx
function joinPaths(basePath, relativePath) {
  if (/^(\w[\w+.-]*:|\/\/)/.test(relativePath)) return relativePath;
  if (/^\w[\w+.-]*:\/\//.test(basePath)) return new URL(relativePath, basePath).href;
  if (basePath.startsWith("//")) return new URL(relativePath, `https:${basePath}`).href.slice(6);
  const base = relativePath.startsWith("/") ? "/" : basePath;
  const absolute = base.startsWith("/");
  const parts = base.split("/").filter(Boolean);
  if (!base.endsWith("/")) {
    parts.pop();
  }
  for (const part of relativePath.split("/")) {
    if (!part || part === ".") continue;
    if (part === ".." && (absolute || parts.length && parts.at(-1) !== "..")) {
      parts.pop();
    } else {
      parts.push(part);
    }
  }
  return `${absolute ? "/" : ""}${parts.join("/")}`;
}
function report(value, path) {
  return traceError(value, path);
}
var required_scripts = {};
function createModule(path, {
  code = ""
} = {}) {
  const module = {
    path,
    code: String(code),
    mappings: [],
    meta: {},
    exports: {},
    loaded: false,
    request: void 0,
    error: void 0
  };
  required_scripts[path] = module;
  return module;
}
function loadModule(path, options = {}) {
  const object = lilact_default.importObjectPaths?.[path];
  if (object) {
    return object === lilact_default.emotion ? emotionOf(options.requirer) : object;
  }
  const name = path;
  if (options.requirer?.path) {
    path = joinPaths(options.requirer.path, path);
  }
  const loadAsync = Boolean(lilact_default[LAZY]) || Boolean(options.isLazy);
  const module = getOrCreateModule(path, {});
  const isImported = true;
  addImport(module, options.requirer);
  if (options.requirer) module.is_in_react = options.requirer.is_react;
  if (module.is_running || module.loaded && !options.forceReload) {
    return module.exports;
  }
  if (path.startsWith("#")) {
    const element2 = document.getElementById(path.slice(1));
    if (!element2) {
      throw report(
        new Error(`Required element not found (${path})`),
        path
      );
    }
    return run(
      element2.textContent || "",
      path,
      { forceReload: options.forceReload, isImported }
    );
  }
  if (loadAsync) {
    lilact_default[LAZY] = false;
    const request = !options.forceReload && module.request || loadAsyncResource(path, module, package_errors.get(name), options);
    return options.isWhole ? request : request.then((result) => result?.default ?? result);
  }
  const isResolved = lilact_default.resolver?.(path) != null;
  return run(
    sourceOf(path, package_errors.get(name)),
    path,
    { forceReload: options.forceReload || !isResolved, isImported }
  );
}
function sourceOf(path, packageError) {
  const resolved = lilact_default.resolver?.(path);
  if (resolved != null) return String(resolved);
  if (sources.has(path)) return takeSource(path);
  const request = new XMLHttpRequest();
  try {
    request.open("GET", path, false);
    request.send(null);
  } catch (value) {
    throw report(value, path);
  }
  if (request.status >= 200 && request.status < 300) return request.responseText;
  throw report(notLoaded(path, request.status || 0, packageError), path);
}
var notLoaded = (path, status, packageError) => new Error(`Unable to load ${path}: HTTP ${status}${packageError ? `. It can't be imported as a package either: ${packageError.message}` : ""}`);
var sources = /* @__PURE__ */ new Map();
function takeSource(path) {
  const source2 = sources.get(path);
  sources.delete(path);
  return source2;
}
var imports = /(?:^|;)[ \t]*(?:import\s*(?!type\s+[\w{*])(?:[^"'`;()]*?\sfrom\s*)?|export\s[^"'`;()]*?\sfrom\s*)["']([^"'\n]+)["']/gm;
var importsOf = (code) => Array.from(code.matchAll(imports), (x) => x[1]);
function isPackage(name) {
  if (!/^(?:https?:)?\/\//.test(name)) return !/^(?:[./#]|\w[\w+.-]*:)/.test(name);
  return new URL(name, location.href).origin !== location.origin && !/\.(?:jsx|tsx?|css)(?:[?#]|$)/.test(name);
}
var packages = /* @__PURE__ */ new Set();
var package_errors = /* @__PURE__ */ new Map();
var importFile = (name) => import(
  /* webpackIgnore: true */
  /* @vite-ignore */
  name
);
async function loadPackage(name) {
  try {
    const module = await importFile(name);
    lilact_default.importObjectPaths[name] ??= module;
    packages.add(name);
  } catch (error2) {
    package_errors.set(name, error2);
    return false;
  }
  if (name === "react" && !lilact_default.foreign.createElement) {
    console.warn(`The "react" of the import map should be lilact.react.min.js, and its "lilact" should have the same address as the script of the page.`);
  }
  return true;
}
async function loadAhead(code, path, known) {
  await Promise.all(importsOf(code).map(async (name) => {
    if (lilact_default.importObjectPaths?.[name]) return;
    const file = name.startsWith("#") ? name : joinPaths(path, name);
    if (isPackage(name) && lilact_default.resolver?.(file) == null && await loadPackage(name)) return;
    await loadFileAhead(file, known);
  }));
}
async function loadFileAhead(path, known) {
  if (known.has(path) || required_scripts[path]) return;
  known.add(path);
  let code = path.startsWith("#") ? document.getElementById(path.slice(1))?.textContent : lilact_default.resolver?.(path);
  if (code == null) {
    if (!/\.\w+$/.test(path)) return;
    const response = await fetch(path).catch(() => {
    });
    if (!response?.ok) return;
    code = await response.text();
    sources.set(path, code);
  }
  if (!isStylesheet(path)) await loadAhead(String(code), path, known);
}
var forgetSources = (known) => known.forEach((path) => sources.delete(path));
function needsReactElements(code) {
  const { createElement: createElement2 } = lilact_default.foreign;
  if (!createElement2) return false;
  const names = importsOf(code);
  return names.includes("react") && lilact_default.importObjectPaths.react?.createElement === createElement2 || !names.includes("lilact") && names.some((name) => packages.has(name));
}
function require2(path, options) {
  if (!options || typeof options !== "object") options = {};
  const exports = loadModule(path, options);
  if (options.checkExport && !isThenable(exports)) checkExports(path, exports, options);
  return exports ?? (options.checkExport && {});
}
async function importModule(requirer, name) {
  name = String(name);
  if (!lilact_default.importObjectPaths?.[name] && isPackage(name) && lilact_default.resolver?.(joinPaths(requirer.path, name)) == null) await loadPackage(name);
  return await loadModule(name, { requirer, isLazy: true, isWhole: true }) ?? {};
}
function checkExports(path, exports, { checkExport, requirer }) {
  const names = exports && /^(object|function)$/.test(typeof exports) ? exports : {};
  const file = required_scripts[joinPaths(requirer?.path ?? "", path)];
  const isType = (x) => /\.tsx?$/.test(file?.path) && RegExp(`\\b(type|interface)\\s+${x}\\b`).test(file.code);
  const missing = checkExport.find((x) => !(x in names) && !isType(x));
  if (missing === void 0) return;
  const all = Object.keys(names);
  const is_circular = file?.is_running;
  const error2 = new Error(is_circular ? `"${path}" and this file import each other, so its "${missing}" isn't ready yet.` : `"${path}" doesn't export "${missing}".${all.length ? ` It exports ${all.slice(0, 10).join(", ")}${all.length > 10 ? ", ..." : ""}.` : ""}`);
  const begin = requirer?.meta.import_places?.[path]?.[missing];
  if (begin !== void 0) {
    const lines = requirer.code.slice(0, begin).split("\n");
    error2.lilact_position = { path: requirer.path, line: lines.length - 1, column: lines.at(-1).length, code: requirer.code };
  }
  throw error2;
}
function exportEntries(value) {
  return value && typeof value === "object" ? value : { default: value };
}
function isComponentEntity(value) {
  return typeof value === "function" || Boolean(value?.[MEMOIZED]);
}
function replaceReloadedExports(previousExports, nextExports) {
  if (!previousExports) return;
  const oldExports = exportEntries(previousExports);
  const newExports = exportEntries(nextExports);
  const replacements = [];
  for (const name of Object.keys(oldExports)) {
    if (isComponentEntity(oldExports[name]) && isComponentEntity(newExports[name])) {
      replacements.push([oldExports[name], newExports[name]]);
    }
  }
  replaceAllComponentInstances(replacements);
}
function run(jsx, path = `InlineJSX-${++lilact_default.eval_num}`, options = {}) {
  let module = required_scripts[path];
  if (isStylesheet(path)) {
    module ??= createModule(path);
    if (!options.isImported) addImport(module);
    setStylesheet(module, jsx);
    return void 0;
  }
  if (!module) {
    module = createModule(path, {
      code: jsx
    });
  } else {
    module.path = path;
    module.code = String(jsx);
    module.mappings = [];
    module.exports = {};
    module.loaded = false;
    module.error = void 0;
    module.meta = {};
  }
  if (!options.isImported) addImport(module);
  module.is_react = needsReactElements(module.code) || module.is_in_react && !importsOf(module.code).includes("lilact");
  const script = registerScript({
    path,
    code: module.code,
    mappings: module.mappings
  });
  let processed;
  try {
    makeEvaluator();
    processed = lilact_default.transpileJSX(module.code, {
      path,
      sourceURL: script.name,
      mappings: module.mappings,
      meta: module.meta,
      factory: module.is_react ? "Lilact.foreign.createElement" : "createComponent",
      appendSourcemap: true,
      injectTraceLabels: true,
      produceCJS: true,
      addLocationProp: true,
      blocksInfo: lilact_default.blocksInfo
    });
  } catch (value) {
    forgetScript(script);
    throw transpileError(value, module);
  }
  scanBlockLabels(processed, path, script);
  beginModule(module);
  let isSuccessful = false;
  module.is_running = true;
  try {
    globalThis.Lilact = lilact_default;
    globalThis.createComponent = lilact_default.createComponent;
    globalThis.Fragment = lilact_default.Fragment;
    const result = evaluate(module, processed);
    module.loaded = true;
    endEvaluation(module);
    const nextExports = isEmpty(module.exports) ? result : module.exports;
    const previousExports = module.last_exports;
    if (!isEmpty(module.exports)) module.last_exports = module.exports;
    replaceReloadedExports(previousExports, nextExports);
    isSuccessful = true;
    if (module.meta.tree) scheduleTypeCheck(path);
    return nextExports;
  } catch (value) {
    if (value instanceof SyntaxError && !isTracedByBlock(value)) {
      forgetScript(script);
      try {
        module.meta.raiseUnclosed?.();
      } catch (error3) {
        throw transpileError(error3, module);
      }
      value.lilact_position = locateSyntaxError(processed, script);
    }
    const error2 = report(value, path);
    error2.sourcePhase ??= "runtime";
    module.error = error2;
    throw error2;
  } finally {
    module.is_running = false;
    endModule(module, isSuccessful);
  }
}
function transpileError(value, module) {
  const error2 = asError(value);
  if (error2.lilact_trace !== "parse") {
    error2.fileName = module.path;
    error2.lineNumber = error2.columnNumber = void 0;
  }
  error2.lilact_source ??= { path: module.path, code: module.code };
  error2.sourcePhase = "transpile";
  module.error = error2;
  lilact_default.error = error2;
  return error2;
}
function getOrCreateModule(path, options = {}) {
  return required_scripts[path] || createModule(path, options);
}
function loadAsyncResource(path, module, packageError, options) {
  let source2;
  try {
    const resolved = lilact_default.resolver?.(path);
    if (resolved == null) {
      if (module.code && !module.loaded) {
        source2 = Promise.resolve(module.code);
      } else {
        source2 = fetch(path).then((response) => {
          if (!response.ok) {
            throw report(notLoaded(path, response.status, packageError), path);
          }
          return response.text();
        });
      }
    } else {
      source2 = Promise.resolve(resolved);
    }
  } catch (value) {
    source2 = Promise.reject(report(value, path));
  }
  let request;
  request = Promise.resolve(source2).then(async (sourceText) => {
    module.code = String(sourceText);
    const known = /* @__PURE__ */ new Set([path]);
    await loadAhead(module.code, path, known);
    try {
      return run(module.code, path, { ...options, isImported: true });
    } finally {
      forgetSources(known);
    }
  }).catch((error2) => {
    module.error = report(error2, path);
    throw module.error;
  }).finally(() => {
    if (module.request === request) {
      module.request = void 0;
    }
  });
  module.request = request;
  return request;
}
function lazy(factory) {
  let status = "pending";
  let result;
  lilact_default[LAZY] = true;
  try {
    result = factory();
  } catch (error2) {
    status = "error";
    result = error2;
  } finally {
    lilact_default[LAZY] = false;
  }
  if (lilact_default.isThenable(result)) {
    result.then(
      (value) => {
        status = "success";
        result = value;
      },
      (error2) => {
        status = "error";
        result = error2;
      }
    );
  } else if (status !== "error") {
    status = "success";
  }
  function LazyComponent(props) {
    if (status === "pending" || status === "error") {
      throw result;
    }
    const Component2 = result?.default ?? result;
    return createComponent(Component2, { ...props });
  }
  return LazyComponent;
}
function scriptTags() {
  return Array.from(
    document.querySelectorAll('script[type="text/jsx"], script[type="text/tsx"]')
  ).map((element2) => ({
    isTyped: element2.type === "text/tsx",
    src: element2.getAttribute("src"),
    content: element2.textContent || ""
  }));
}
async function runScripts() {
  const known = /* @__PURE__ */ new Set();
  const scripts2 = scriptTags().map((script) => ({ ...script, isReady: script.src ? loadFileAhead(script.src, known) : loadAhead(script.content, "", known) }));
  try {
    for (const script of scripts2) {
      await script.isReady;
      if (script.src) {
        await require2(script.src);
      } else if (script.content) {
        run(script.content, script.isTyped ? `InlineTSX-${++lilact_default.eval_num}.tsx` : void 0);
      }
    }
  } finally {
    forgetSources(known);
  }
}
async function loadInspector() {
  if (globalThis.LILACT_INSPECTOR) return globalThis.LILACT_INSPECTOR;
  const address = import.meta.url.replace(/[?#].*$/, "").replace(/[^/]*$/, "lilact.inspector.min.js");
  try {
    await importFile(address);
  } catch {
    throw new Error(`The inspector of Lilact isn't at ${address}. Add import "lilact/inspector" to the code of the page instead.`);
  }
  return globalThis.LILACT_INSPECTOR;
}
async function openInspector(options) {
  return (await loadInspector()).open(options);
}
async function toggleInspector() {
  (await loadInspector()).toggle();
}
function reopenInspector() {
  try {
    if (sessionStorage[`lilact-inspector:${location.pathname}`]) openInspector().catch(() => {
    });
  } catch {
  }
}

// .tmp/src/errors.jsx
function number(value) {
  const result = value == null ? NaN : Number(value);
  return Number.isFinite(result) ? result : null;
}
function isObject(value) {
  return Object(value) === value;
}
function asError(value) {
  if (value instanceof Error) return value;
  if (value?.error instanceof Error) return value.error;
  const error2 = new Error(
    value?.message == null ? String(value) : String(value.message)
  );
  if (isObject(value)) {
    if (value.name) error2.name = value.name;
    if (value.stack) error2.stack = value.stack;
    for (const key of Object.keys(value)) {
      if (!(key in error2)) error2[key] = value[key];
    }
  }
  return error2;
}
var MAX_VERSIONS = 10;
var scripts = /* @__PURE__ */ new Map();
function registerScript(script) {
  const versions = [...scripts.values()].filter((x) => x.path === script.path);
  const version = (versions.at(-1)?.version ?? 0) + 1;
  if (versions.length > MAX_VERSIONS) forgetScript(versions[0]);
  script.version = version;
  script.name = version === 1 ? script.path : `${script.path}?version=${version}`;
  scripts.set(script.name, script);
  return script;
}
function forgetScript(script) {
  const { labels } = lilact_default.blocksInfo;
  scripts.delete(script.name);
  for (const id of Object.keys(labels)) {
    if (labels[id].script === script) delete labels[id];
  }
}
function scanBlockLabels(code, path, script) {
  for (const match2 of String(code).matchAll(
    /LILACTBLOCK(\d+):(\d+),(\d+):([^*]+)\*\//gm
  )) {
    lilact_default.blocksInfo.labels[match2[1]] = {
      path,
      line: Number(match2[2]),
      column: Number(match2[3]),
      desc: match2[4],
      script
    };
  }
}
var blocksInfo = {
  counter: 0,
  labels: {}
};
var traces = /* @__PURE__ */ new WeakMap();
var thrown_primitive = null;
function traceBlock(value, id) {
  if (!isObject(value)) {
    if (!thrown_primitive || thrown_primitive.value !== value) {
      thrown_primitive = { value, id };
      NATIVE_TIMERS.setTimeout(() => {
        thrown_primitive = null;
      }, 0);
    }
    return value;
  }
  if (!traces.has(value)) traces.set(value, id);
  if (Object.isExtensible(value)) {
    value.lilact_trace = lilact_default.transpilerConfig.enableLabelStack ? [id, value.lilact_trace] : traces.get(value);
  }
  return value;
}
function isTracedByBlock(value) {
  return isObject(value) ? traces.has(value) : thrown_primitive?.value === value;
}
function blockOf(value) {
  const id = isObject(value) ? traces.get(value) : thrown_primitive?.value === value ? thrown_primitive.id : void 0;
  return lilact_default.blocksInfo.labels[id];
}
function mapLocation(script, line2, column2) {
  const { mappings, path, code } = script;
  let low = 0;
  let high = mappings.length;
  while (low < high) {
    const mid = low + high >> 1;
    const [l, c] = mappings[mid];
    if (l < line2 || l === line2 && c <= column2) low = mid + 1;
    else high = mid;
  }
  const mapping = mappings[Math.max(0, low - 1)];
  if (!mapping) return { path, line: line2, column: column2, code };
  const [generatedLine, generatedColumn, sourceLine, sourceColumn, exact] = mapping;
  return {
    path,
    line: sourceLine,
    column: exact && line2 === generatedLine ? sourceColumn + Math.max(0, column2 - generatedColumn) : sourceColumn,
    code
  };
}
function stackLocation(stack) {
  for (const text of String(stack ?? "").split(/\r?\n/)) {
    const match2 = text.match(/eval:\/(.*):(\d+):(\d+)\)?$/);
    if (!match2) continue;
    let name = match2[1];
    try {
      name = decodeURI(name);
    } catch {
    }
    const script = scripts.get(name) ?? { path: name.replace(/\?version=\d+$/, ""), mappings: [] };
    return mapLocation(script, match2[2] - 1, match2[3] - 1);
  }
  return null;
}
function anonymousLocation(error2, block) {
  const frame = String(error2.stack ?? "").split("\n").find((text) => !text.endsWith("[native code]"));
  const line2 = number(error2.line ?? error2.lineNumber);
  if (line2 === null || !/^[^@]*@(.* > (eval|Function).*)?$/.test(frame ?? "")) return null;
  const position2 = [line2 - 1, Math.max(0, (number(error2.column ?? error2.columnNumber) ?? 1) - 1)];
  return block?.script ? mapLocation(block.script, ...position2) : { path: null, line: position2[0], column: position2[1] };
}
function findLocation(value, error2, runPath, elementLocation) {
  const { fileName, lineNumber, columnNumber, lilact_source, lilact_position } = error2;
  if (error2.name === "JSXParserError") {
    return { path: fileName, line: lineNumber, column: columnNumber, code: lilact_source?.code };
  }
  if (lilact_position) return lilact_position;
  const block = blockOf(value);
  return stackLocation(error2.stack) ?? anonymousLocation(error2, block) ?? (block && { ...block, code: block.script?.code }) ?? (elementLocation && {
    path: elementLocation[0],
    line: elementLocation[1],
    column: elementLocation[2],
    code: required_scripts[elementLocation[0]]?.code
  }) ?? { path: lilact_source?.path ?? runPath };
}
function locateSyntaxError(code, script) {
  const prefix2 = "function _(){";
  const frame = document.createElement("iframe");
  let location2 = null;
  const lines = code.split("\n");
  const locate = (line2, column2 = -1) => {
    const text = lines[line2] ?? "";
    location2 = mapLocation(script, line2, column2 >= 0 && column2 <= text.length ? column2 : text.search(/\S|$/));
  };
  const listener = (event) => {
    event.preventDefault();
    event.stopImmediatePropagation();
    const line2 = event.lineno - 1;
    if (line2 >= 0) locate(line2, event.colno - 1 - (line2 === 0 ? prefix2.length : 0));
  };
  frame.hidden = true;
  document.documentElement.append(frame);
  for (const target of frame.contentDocument ? [frame.contentWindow, window] : [window]) {
    if (location2) break;
    const element2 = target.document.createElement("script");
    element2.textContent = `${prefix2}${code}
}`;
    target.addEventListener("error", listener, true);
    target.document.documentElement.append(element2);
    target.removeEventListener("error", listener, true);
    element2.remove();
  }
  frame.remove();
  if (!location2) {
    const messageOf = (count) => {
      try {
        new Function(prefix2 + lines.slice(0, count).join("\n"));
      } catch (error2) {
        return error2.message;
      }
    };
    const message = messageOf(lines.length);
    let low = message === messageOf(0) ? lines.length : 0, high = lines.length;
    while (high - low > 1) {
      const middle = low + high >> 1;
      if (messageOf(middle) === message) high = middle;
      else low = middle;
    }
    locate(high - 1);
  }
  return location2;
}
var traced_errors = /* @__PURE__ */ new WeakMap();
function traceError(value, runPath, elementLocation) {
  if (value?.isTraced) return value;
  const error2 = asError(value);
  if (traced_errors.has(error2)) {
    return lilact_default.error = traced_errors.get(error2);
  }
  const { path, line: line2, column: column2, code, desc } = findLocation(value, error2, runPath, elementLocation);
  const result = {
    fileName: path || null,
    lineNumber: line2 ?? null,
    columnNumber: column2 ?? null,
    message: error2.message == null ? String(error2) : String(error2.message),
    name: error2.name || "Error",
    stack: error2.stack || null,
    lilact_source: path ? { path, code } : null,
    _error: error2,
    isTraced: true
  };
  if (desc) result.label = desc;
  traced_errors.set(error2, result);
  return lilact_default.error = result;
}
function escapeHtml(value) {
  return String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function sourceExcerpt(code, line2) {
  if (code == null || !Number.isFinite(line2)) return null;
  const lines = String(code).split(/\r?\n/);
  return {
    before: lines[line2 - 1] ?? "",
    current: lines[line2] ?? "",
    after: lines[line2 + 1] ?? ""
  };
}
function showDialog(html) {
  const dialog2 = document.createElement("dialog");
  dialog2.innerHTML = html;
  dialog2.className = css(`
		background: #fff;
		text-shadow: 0 0 3px #fff;
		-backdrop-filter: blur(20px);
		border: 1px solid rgba(255,255,255,.25);
		border-radius: 5px;
		box-shadow: 0 10px 30px rgba(0,0,0,.35);
		overflow: auto;
		min-width: min(400px, 90vw);
		max-height: 90vh;
		width: 66%;

		red {
			color: #d00;
		}

		code {
			background: #0001;
			overflow: auto;
			padding: 10px;
			display: block;
			border-radius: 3px;
		}
	`);
  document.body.appendChild(dialog2);
  if (typeof dialog2.showModal === "function") {
    dialog2.showModal();
  } else {
    dialog2.setAttribute("open", "");
  }
  return dialog2;
}
function globalErrorHandler(eventOrError) {
  let value = eventOrError;
  if (value instanceof PromiseRejectionEvent) value = value.reason;
  else if (value instanceof ErrorEvent && (value.error != null || isTracedByBlock(value.error))) value = value.error;
  const error2 = traceError(
    value,
    eventOrError?.fileName || eventOrError?.filename || null
  );
  const excerpt = sourceExcerpt(
    error2.lilact_source?.code ?? required_scripts[error2.fileName]?.code,
    error2.lineNumber
  );
  const location2 = error2.fileName ? `At ${escapeHtml(error2.fileName)}` : "";
  const line2 = Number.isFinite(error2.lineNumber) ? `: Line ${error2.lineNumber + 1}` : "";
  const componentStack = error2.componentStackLog || error2._error?.componentStackLog || "";
  const dialog2 = showDialog(`
		<h3><red>Error!</red></h3>
		<b>${location2}${line2}</b><br><br>
		<b>${escapeHtml(error2.name)}</b>:
		<span>${escapeHtml(error2.message)}</span>
		<br><br>

		${excerpt ? "<code><pre></pre><red><pre></pre></red><pre></pre></code>" : ""}

		${componentStack ? `
					<br>
					Component Stack:
					<br>
					<code><pre>${escapeHtml(componentStack)}</pre></code>
				` : ""}
	`);
  if (excerpt) {
    const pre = dialog2.querySelectorAll("pre");
    pre[0].innerText = excerpt.before;
    pre[1].innerText = excerpt.current;
    pre[2].innerText = excerpt.after;
  }
  return error2;
}
var error = null;

// .tmp/src/events.jsx
var events_exports = {};
__export(events_exports, {
  SyntheticEvent: () => SyntheticEvent,
  addUrgentEvents: () => addUrgentEvents,
  addWrappedEventListener: () => addWrappedEventListener,
  changeListener: () => changeListener,
  createSyntheticEvent: () => createSyntheticEvent,
  endChange: () => endChange,
  isBeforeChange: () => isBeforeChange,
  releaseSyntheticEvent: () => releaseSyntheticEvent,
  wrapListener: () => wrapListener
});

// .tmp/src/components.jsx
var components_exports = {};
__export(components_exports, {
  Component: () => Component,
  HTMLComponent: () => HTMLComponent,
  PureComponent: () => PureComponent,
  RootComponent: () => RootComponent,
  act: () => act,
  cloneComponent: () => cloneComponent,
  cloneElement: () => cloneElement,
  createComponent: () => createComponent2,
  createCore: () => createCore,
  createElement: () => createElement,
  createPortal: () => createPortal,
  createRoot: () => createRoot,
  current_component: () => current_component,
  effect_timeout: () => effect_timeout,
  flushSync: () => flushSync,
  flushUpdates: () => flushUpdates,
  foreign: () => foreign,
  hydrateRoot: () => hydrateRoot,
  insertion_effects: () => insertion_effects,
  layout_effects: () => layout_effects,
  memo: () => memo,
  passive_effects: () => passive_effects,
  pauseUpdates: () => pauseUpdates,
  processEffects: () => processEffects,
  render: () => render,
  resumeUpdates: () => resumeUpdates,
  roots: () => roots,
  runPassiveEffects: () => runPassiveEffects,
  update_cbs: () => update_cbs,
  update_interval_margin: () => update_interval_margin,
  update_set: () => update_set,
  update_timeout: () => update_timeout
});

// .tmp/src/hydrate.jsx
var isComment = (node2) => node2?.nodeType === 8;
var isBorder = (node2) => isComment(node2) && /^(?:\$!?|\/\$)$/.test(node2.data);
var isSpace = (node2) => node2.nodeType === 3 && !node2.data.trim();
var isShared = ({ nodeType, localName }) => nodeType === 9 || ["html", "head", "body"].includes(localName);
var removeNode = (core, node2) => {
  if (!node2[COMPONENT]) node2.remove();
};
var unify = (text) => text.replace(/\r\n?/g, "\n");
var Part = class _Part {
  constructor(element2, core, begin, end, outer) {
    this.element = element2;
    this.core = core;
    this.begin = begin;
    this.end = end;
    this.outer = outer;
    this.is_kept = this.is_repeated = begin?.data !== "$!";
  }
  // Draws what is in the core with the nodes of this part, or leaves them as they are if something isn't ready
  draw(core, outlet) {
    const { element: element2, begin } = this;
    const forget = savePass();
    const first = begin ? begin.nextSibling : element2.firstChild;
    const attempt3 = () => {
      this.next = /* @__PURE__ */ new Map();
      this.claimed = [];
      this.promises = /* @__PURE__ */ new Set();
      if (this.is_kept) this.next.set(element2, first);
      return drawFrom(this, () => core.renderOutlet(outlet));
    };
    core.server_part = void 0;
    let result, is_done = false;
    try {
      result = attempt3();
      if (this.is_failed) {
        this.giveBack(forget);
        this.is_kept = false;
        result = attempt3();
      }
      is_done = !this.promises.size;
    } finally {
      if (!is_done) {
        this.giveBack();
        core.server_part = this;
      }
    }
    if (!is_done) {
      forget();
      this.is_dropped = false;
      if (!core.outlet) onRollBack(() => {
        this.is_dropped = true;
      });
      Promise.allSettled(this.promises).then(() => {
        if (!this.is_dropped && core.server_part === this) core.component.forceUpdate();
      });
      return core.outlet ?? [];
    }
    onRollBack(() => {
      this.giveBack();
      core.server_part = this;
    });
    this.endNodes(core, element2, this.is_kept ? this.next.get(element2) : first);
    return result;
  }
  giveBack(forget) {
    for (const x of this.claimed) x[COMPONENT] = void 0;
    forget?.();
    this.is_failed = false;
  }
  // The root waits for what has no Suspense above it
  wait(core, promise) {
    return Boolean(this.begin) && Boolean(this.promises.add(promise));
  }
  takeElement(core, { dangerouslySetInnerHTML }) {
    const { entity, container: { element: element2 } } = core;
    if (core.is_hoisted) return this.takeHoisted(core);
    if (!this.next.has(element2)) return;
    const first = this.next.get(element2);
    let node2 = first;
    while (node2 && !isBorder(node2) && node2.localName !== entity && node2.localName?.toLowerCase() !== entity.toLowerCase()) node2 = node2.nextSibling;
    if (!node2 || isBorder(node2)) return void this.tell(core, `<${entity}> in <${element2.localName}> isn't in the page of the server`);
    for (let x = first; x !== node2; x = x.nextSibling) this.drop(core, element2, x);
    this.next.set(element2, node2.nextSibling);
    if (!dangerouslySetInnerHTML && entity !== "textarea" && entity !== "noscript") this.next.set(node2, node2.firstChild);
    core.placed_in = element2;
    return this.claim(core, node2);
  }
  claim(core, node2) {
    core.is_claimed = true;
    this.claimed.push(node2);
    return node2;
  }
  // What is in the head of the page, or at the beginning of what the server has drawn
  takeHoisted(core) {
    const { entity, props } = core;
    const names = { title: [], meta: ["name", "property", "httpEquiv", "charSet"], link: ["rel", "href"] }[entity];
    const node2 = [...document.querySelectorAll(entity)].find((x) => !x[COMPONENT] && x.namespaceURI === document.documentElement.namespaceURI && names.every((a) => (x.getAttribute(a === "httpEquiv" ? "http-equiv" : a) ?? void 0) === (props[a] === void 0 ? void 0 : String(props[a]))));
    if (!node2) return;
    this.next.set(node2, node2.firstChild);
    return this.claim(core, node2);
  }
  takeText(core, element2, text) {
    if (text === "" || !this.next.has(element2)) return;
    text = String(text);
    let node2 = this.next.get(element2);
    while (isComment(node2) && !isBorder(node2)) node2 = node2.nextSibling;
    if (node2?.nodeType !== 3) return void this.tell(core.parent, `the text "${text}" in <${element2.localName}> isn't in the page of the server`);
    this.next.set(element2, node2.nextSibling);
    core.placed_in = element2;
    if (node2.data !== text && node2.data !== unify(text)) {
      this.tell(core.parent, `the text "${text}" in <${element2.localName}> is "${node2.data}" in the page of the server`);
      core.parent.change(() => writeNode(core, text));
    }
    return node2;
  }
  // Whether a text is the only thing in an element
  hasText(core, text) {
    const { element: element2 } = core;
    if (!this.next.has(element2)) return false;
    const node2 = element2.firstChild;
    const is_same = text === "" ? !node2 : node2?.nodeType === 3 && !node2.nextSibling && (node2.data === text || node2.data === unify(text) || /<\/?s(?:cript|tyle)/i.test(text));
    if (!is_same) this.tell(core, `the text "${text}" in <${element2.localName}> is "${element2.textContent}" in the page of the server`);
    this.next.set(element2, null);
    return is_same;
  }
  partOf(core) {
    const { element: element2 } = core.container;
    let begin = this.next.get(element2);
    while (begin && !isBorder(begin) && (isComment(begin) || isSpace(begin))) begin = begin.nextSibling;
    if (!isBorder(begin) || begin.data === "/$") return;
    let end = begin, depth = 0;
    do {
      if (isBorder(end)) depth += end.data === "/$" ? -1 : 1;
      if (depth) end = end.nextSibling;
    } while (end && depth);
    if (!end) return;
    this.next.set(element2, end.nextSibling);
    return new _Part(element2, core, begin, end, this);
  }
  endElement(core) {
    const { element: element2 } = core;
    if (element2 && this.next.has(element2)) this.endNodes(core, element2, this.next.get(element2));
  }
  // Removes what nothing has taken
  endNodes(core, element2, node2) {
    for (; node2 && node2 !== this.end; node2 = node2.nextSibling) this.drop(core, element2, node2);
  }
  drop(core, element2, node2) {
    if (isShared(element2) || node2.dataset?.emotion) return;
    if (this.is_kept && !isComment(node2) && !isSpace(node2) && !node2[COMPONENT] && !["title", "meta", "link", "style"].includes(node2.localName)) {
      this.tell(core, `${node2.localName ? `<${node2.localName}>` : `the text "${node2.data}"`} in <${element2.localName}> is only in the page of the server`);
    }
    core.change(removeNode, node2);
  }
  // It is removed before it is taken over
  remove() {
    const { begin, end } = this;
    if (!begin) return;
    while (begin.nextSibling && begin.nextSibling !== end) begin.nextSibling.remove();
    begin.remove();
    end.remove();
  }
  // Only the first difference is told, as the others usually come from it
  tell(core, text) {
    if (this.is_failed) return;
    let root = this;
    while (root.outer) root = root.outer;
    if (root.is_told) return;
    root.is_told = true;
    const onRecoverableError = root.core.root_options?.onRecoverableError;
    if (!onRecoverableError && !Lilact2.debug) return;
    const error2 = describeError(core, new Error(`The server and the browser have drawn different pages: ${text}. It is corrected.`));
    if (onRecoverableError) onRecoverableError(error2, { componentStack: reactStack(error2) });
    else console.warn(`${error2.message}
${error2.componentStackLog}`);
  }
};
function hydrateRoot(element2, children, options) {
  const root = createRoot(element2, options);
  const core = root.render(children)[CORE];
  core.is_claimed = true;
  core.server_part = new Part(core.element, core);
  return root;
}

// .tmp/src/components.jsx
var MAX_NESTED = 50;
var nested_count = 0;
var is_updating = false;
var is_nested = false;
var is_requested = false;
function countNested() {
  if (!is_updating) is_requested = true;
  else if (nested_count < MAX_NESTED) is_nested = true;
  else {
    nested_count = 0;
    throw new Error("Too many updates. An effect or componentDidUpdate changes the state every time that it is called.");
  }
}
function doUpdates() {
  runPassiveEffects();
  const _update_set = lilact_default.update_set;
  const _update_cbs = lilact_default.update_cbs;
  lilact_default.update_set = /* @__PURE__ */ new Set();
  lilact_default.update_cbs = /* @__PURE__ */ new Set();
  nested_count = is_nested && !is_requested ? nested_count + 1 : 0;
  is_nested = is_requested = false;
  const was_updating = is_updating;
  is_updating = true;
  const errors = renderCores(_update_set);
  for (const callback of _update_cbs) lilact_default.layout_effects.add(callback);
  const is_separate = _update_set.size > 1 || _update_cbs.size > 0;
  _update_set.clear();
  _update_cbs.clear();
  try {
    processEffects(is_separate);
  } finally {
    is_updating = was_updating;
  }
  throwAll(errors);
}
function stopUpdateTimer() {
  NATIVE_TIMERS.clearTimeout(lilact_default.update_timeout);
  lilact_default.update_timeout = void 0;
}
function runUpdates() {
  do {
    stopUpdateTimer();
    doUpdates();
  } while (is_nested && lilact_default.update_set.size);
}
function flushUpdates() {
  for (let i = 0; i < 25 && lilact_default.update_set.size; i++) {
    stopUpdateTimer();
    doUpdates();
  }
}
function processEffects(is_separate = false) {
  if (lilact_default.effect_timeout !== void 0) NATIVE_TIMERS.clearTimeout(lilact_default.effect_timeout);
  lilact_default.effect_timeout = void 0;
  const lists = [lilact_default.insertion_effects, lilact_default.layout_effects, [...passive_removals.splice(0), ...lilact_default.passive_effects]];
  lilact_default.passive_effects.clear();
  const [_insertion_effects, _layout_effects, _passive_effects] = lists.map((x) => {
    const effects = [...x];
    x.clear?.();
    return is_separate && effects.length > 1 ? inTreeOrder(effects) : effects;
  });
  lilact_default.insertion_effects = /* @__PURE__ */ new Set();
  lilact_default.layout_effects = /* @__PURE__ */ new Set();
  lilact_default.passive_effects = /* @__PURE__ */ new Set();
  runEffects(_insertion_effects);
  runEffects(_layout_effects);
  if (_passive_effects.length) {
    waiting_effects.push(_passive_effects);
    NATIVE_TIMERS.clearTimeout(passive_timeout);
    passive_timeout = NATIVE_TIMERS.setTimeout(runPassiveEffects, 0);
  }
}
function flushSync(callback) {
  const result = callback?.();
  flushUpdates();
  return result;
}
var act_depth = 0;
function act(callback) {
  let result;
  act_depth++;
  try {
    result = callback();
  } finally {
    act_depth--;
  }
  const is_async = isThenable(result);
  if (!is_async && !act_depth) flushAll();
  return (async () => {
    const value = await result;
    flushAll();
    if (is_async) {
      await new Promise((resolve) => NATIVE_TIMERS.setTimeout(resolve, 0));
      flushAll();
    }
    return value;
  })();
}
function flushAll() {
  for (let i = 0; i < 25 && (lilact_default.update_set.size || waiting_effects.length); i++) {
    flushUpdates();
    runPassiveEffects();
  }
}
var waiting_effects = [];
var passive_timeout;
function runPassiveEffects() {
  NATIVE_TIMERS.clearTimeout(passive_timeout);
  for (const effects of waiting_effects.splice(0)) runEffects(effects);
}
function runEffects(effects) {
  for (const effect of effects) effect.cleanup();
  for (const effect of effects) effect.run();
}
var tag_keys = /* @__PURE__ */ new Map();
var function_keys = /* @__PURE__ */ new Map();
function generateComponentKey(entity) {
  const is_tag = typeof entity === "string";
  const name = is_tag ? entity : (entity?.[MEMOIZED] ? entity.component : entity)?.name ?? "";
  const keys = is_tag ? tag_keys : function_keys;
  let key = keys.get(name);
  if (key === void 0) keys.set(name, key = `${is_tag ? "::" : ":::"}${name}`);
  return key;
}
var Component = class {
  /**
  * Component state used to drive rendering.
  * Update it with `setState()` to trigger a re-render.
  * @type {object}
  */
  get state() {
    return this[CORE].state;
  }
  set state(v) {
    if (this[CORE].state === void 0) {
      this[CORE].state = v;
    } else {
      throw new Error("Assigning component state this way is not allowed.");
    }
  }
  /**
  * Component context.
  * @type {any}
  * @protected
  */
  get context() {
    return this[CORE].context;
  }
  set context(v) {
    throw new Error("Assigning component context this way is not allowed.");
  }
  /**
  * What the component is made of: the HTML tag, the function, or the class.
  * @type {string|Function}
  */
  get type() {
    return this[CORE].entity;
  }
  set type(v) {
    throw new Error("Component type is immutable.");
  }
  /**
  * Props passed into the component instance.
  * Use it as read-only input when rendering.
  * @type {any}
  */
  get props() {
    return this[CORE].props;
  }
  set props(v) {
    throw new Error("Assigning component props this way is not allowed.");
  }
  /**
  * A unique identifier for the component instance.
  * The key is immutable and can only be set when the component is declared.
  * @type {string|number}
  */
  get key() {
    return this[CORE].props.key;
  }
  set key(v) {
    throw new Error("Component key is immutable.");
  }
  /**
  * The displayed name for the component. It is overridable.
  * It can also be set for function components.
  * @type {string}
  */
  get displayName() {
    const entity = this[CORE].entity;
    if (entity?.displayName) {
      return entity.displayName;
    }
    if (typeof entity === "string") {
      return entity;
    }
    if (typeof entity === "function") {
      return entity.name || "Component";
    }
    return "Component";
  }
  constructor(props) {
    this[CORE] = new OwnCore(this, props);
  }
  /**
  * Renders the component again, even if its state and props are not changed. `shouldComponentUpdate` is not asked.
  * @param {Function} [callback] - It is called after the update.
  * @returns {void}
  */
  forceUpdate(callback) {
    this.scheduleUpdate(callback);
    this[CORE].must_render = true;
  }
  /** @ignore */
  scheduleUpdate(callback, is_changed = true) {
    const core = this[CORE];
    if (core.is_unmounted) return;
    if (is_changed) countNested();
    if (is_changed) {
      core.is_updated = true;
      if (core.container) markPath(core.parent, core.container);
      lilact_default.update_set.add(core.container || core);
    }
    if (callback) lilact_default.update_cbs.add({ core, cleanup() {
    }, run: () => attempt(core, () => callback.call(this)) });
    lilact_default.update_timeout ??= NATIVE_TIMERS.setTimeout(runUpdates, lilact_default.update_interval_margin);
  }
  /**
  * Changes the state and schedules a render. It can be called several times before the render.
  * @param {object|Function} next_state - The members of the state that are changed, or a function that receives the latest
  * state and the props, and returns them.
  * @param {Function} [callback] - It is called after the update.
  * @returns {void}
  */
  setState(next_state, callback) {
    const core = this[CORE];
    if (typeof next_state === "function") next_state = next_state({ ...core.state, ...core.next_state }, core.props);
    if (next_state !== void 0 && typeof next_state !== "object") {
      throw new Error("Component.setState only accepts objects or functions as new state.");
    }
    if (next_state) core.next_state = { ...core.next_state, ...next_state };
    if (next_state || callback) this.scheduleUpdate(callback, Boolean(next_state));
  }
  /* User Functions
  
  	static defaultProps
  
  	render							 () {}
  
  	componentWillReceiveProps		 (next_props)
  	componentWillUpdate				 (next_props, next_state)
  	componentDidCatch				 (error, info) 	{}
  	componentDidMount				 () 			{}
  	componentDidUpdate				 (prevProps, prevState, last_snapshot) {}
  	componentWillUnmount			 () {}
  	getSnapshotBeforeUpdate			 (prevProps, prevState) {}
  	shouldComponentUpdate			 (nextProps, nextState) {}
  	getChildContext					 ()
  
  	static getDerivedStateFromError	 (error) {}
  	static getDerivedStateFromProps	 (props, state) {}
  	static contextType
  	*/
};
var PureComponent = class extends Component {
  shouldComponentUpdate(next_props, next_state) {
    return !isSameProps(this.props, next_props) || !shallowEqual(this.state, next_state);
  }
};
var HTMLComponent = class extends Component {
  constructor(entity, props, core = entity === ROOT_ENTITY ? void 0 : new ElementCore(props)) {
    super(props);
    if (core) {
      core.own_component = this;
      this[CORE] = core;
    }
    this[CORE].entity = entity;
  }
  render() {
    return this[CORE].props.children;
  }
};
var RootComponent = class extends HTMLComponent {
  displayName = "Root";
  constructor(element2, props) {
    super(ROOT_ENTITY, props);
    if (typeof element2 === "string") {
      element2 = document.querySelector(element2);
    }
    this[CORE].element = element2;
  }
};
function entityOf(type) {
  const entity = typeof type === "symbol" ? foreign.types[type.description] : type;
  if (entity?.own_provider) return entity.own_provider;
  if (typeof entity === "string" || typeof entity === "function" || entity?.[MEMOIZED]) return entity;
  throw new Error(`An element can't be of the type ${String(entity)}. Its component may not be exported, or be imported by a wrong name.`);
}
function createComponent2(entity, props, ...children) {
  const type = entity;
  if (typeof entity !== "string") entity = entityOf(entity);
  props = { ...props };
  const key = props.key ?? null;
  props.key ??= generateComponentKey(entity);
  if (children.length) props.children = children.length === 1 ? children[0] : children;
  return { entity, type, key, props, [CORE]: null };
}
function createRoot(element2, options) {
  let root;
  return {
    render(component) {
      const props = { children: component };
      if (!root) {
        root = new RootComponent(element2, props);
        root[CORE].root_options = options;
        lilact_default.roots.add(root[CORE]);
      } else {
        root[CORE].next_props = props;
      }
      root.forceUpdate();
      return root;
    },
    unmount() {
      if (root) {
        lilact_default.roots.delete(root[CORE]);
        root[CORE].cleanup();
        root[CORE].element.innerHTML = "";
        root = void 0;
      }
    },
    getCore() {
      return root[CORE];
    }
  };
}
function drawAsText(children) {
  const { is_text } = foreign;
  foreign.is_text = true;
  const lists = ["update_set", "update_cbs", "insertion_effects", "layout_effects", "passive_effects"];
  const kept = lists.map((x) => lilact_default[x]);
  for (const x of lists) lilact_default[x] = /* @__PURE__ */ new Set();
  const core = new RootComponent(document.createElement("div"), { children })[CORE];
  try {
    throwAll(drawFrom(null, () => renderCores([core])));
    return core.element.innerHTML;
  } finally {
    foreign.is_text = is_text;
    core.cleanup();
    lists.forEach((x, i) => {
      lilact_default[x] = kept[i];
    });
  }
}
function createPortal(children, element2) {
  return createComponent2(lilact_default.Portal, { "view": element2 }, children);
}
function cloneComponent(component, propsPatch, ...children) {
  if (!component?.entity) throw new Error("Only an element can be cloned.");
  const props = { ...component.props, ...propsPatch };
  if (props.ref === void 0) props.ref = component.props.ref;
  if (children.length) props.children = children.length === 1 ? children[0] : children;
  return { ...component, props, key: propsPatch?.key ?? component.key, [CORE]: null };
}
var cloneElement = cloneComponent;
function render(component, element2) {
  if (component[CORE] && (component[CORE].container || component[CORE].parent)) {
    throw new Error("Component is already in use");
  }
  return createRoot(element2).render(component);
}
function coreOf(target) {
  target = target?.current ?? target;
  for (let node2 = target; node2?.nodeType; node2 = node2.parentNode) {
    const core = node2[COMPONENT]?.[CORE] ?? rootOf(node2);
    if (core) return core;
  }
  if (target?.[CORE]) return target[CORE];
  throw new Error("The target should be a component or an element that is drawn by Lilact.");
}
function pauseUpdates(target) {
  const core = coreOf(target);
  core.pause();
  return () => resumeUpdates(core.component);
}
function resumeUpdates(target) {
  const held = coreOf(target).resume();
  const errors = [];
  for (const is_reload of [true, false]) {
    errors.push(...renderCores(held.filter((x) => Boolean(x[1]) === is_reload).map((x) => x[0]), is_reload));
  }
  processEffects(held.length > 1);
  throwAll(errors);
}
function memo(component, isEqual) {
  if (component?.[MEMOIZED]) {
    if (!isEqual) return component;
    component = component.component;
  }
  return { component, isEqual, [MEMOIZED]: true, [CORE]: null };
}
var foreign = { types: {}, adopt: void 0, createElement: void 0, rootOf: (element2) => rootOf(element2), drawAsText, drawFrom, renderDetached, markPath, rules };
var createCore = (component, props) => new OwnCore(component, props);
var createElement = createComponent2;
var current_component = [];
var update_set = /* @__PURE__ */ new Set();
var update_cbs = /* @__PURE__ */ new Set();
var roots = /* @__PURE__ */ new Set();
var layout_effects = /* @__PURE__ */ new Set();
var insertion_effects = /* @__PURE__ */ new Set();
var passive_effects = /* @__PURE__ */ new Set();
var update_timeout = void 0;
var effect_timeout = void 0;
var update_interval_margin = 0;

// .tmp/src/listeners.jsx
var current_event;
var older_listeners = /* @__PURE__ */ new WeakMap();
var returning_events = /* @__PURE__ */ new WeakSet();
function handle(event, callback) {
  const outer_event = current_event;
  current_event = event;
  try {
    return callback();
  } finally {
    current_event = outer_event;
  }
}
var change_events = ["input", "change"];
var event_types = {};
var mouse_events = /* @__PURE__ */ new Set(["click", "dblclick", "mousedown", "mousemove", "mouseup", "mouseenter"]);
var isDisabled = ({ type, currentTarget }) => currentTarget.disabled && mouse_events.has(type) && currentTarget.matches("button,input,select,textarea");
var target_events = new Set(`load error invalid cancel close toggle beforetoggle abort canplay canplaythrough durationchange emptied encrypted ended loadeddata
	loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting`.split(/\s+/));
var waiting_listeners = /* @__PURE__ */ new WeakMap();
function callAfterTarget(event, listener) {
  const waiting = waiting_listeners.get(event);
  if (waiting) return waiting.push(listener);
  const list = [listener];
  waiting_listeners.set(event, list);
  event.target.addEventListener(event.type, () => {
    while (list.length && !event.cancelBubble) list.pop()();
  }, { once: true });
}
var form_actions = /* @__PURE__ */ new WeakMap();
var watched_pages = /* @__PURE__ */ new WeakSet();
function endSubmit(event) {
  const callback = form_actions.get(event);
  form_actions.delete(event);
  if (!event.defaultPrevented) callback?.();
}
function callAfterSubmit(event, callback) {
  form_actions.set(event, callback);
  if (event.cancelBubble) return endSubmit(event);
  const page2 = event.target.getRootNode();
  if (!watched_pages.has(page2)) page2.addEventListener("submit", endSubmit);
  watched_pages.add(page2);
}
var ElementListener = class {
  constructor(element2, name, types, is_capture, listener, next2) {
    this.name = name;
    this.next = next2;
    this.types = types;
    this.is_capture = is_capture;
    this.replace(listener);
    this.is_of_target = !is_capture && target_events.has(types[0]);
    for (const type of types) element2.addEventListener(type, this, is_capture || this.is_of_target);
  }
  replace(listener) {
    if (current_event) {
      const older = older_listeners.get(current_event) ?? /* @__PURE__ */ new Map();
      older_listeners.set(current_event, older);
      if (!older.has(this)) older.set(this, this.listener);
    }
    this.listener = listener;
  }
  handleEvent(event) {
    if (isDisabled(event) || event.is_sent_by_react) return;
    const { currentTarget } = event;
    const call = () => this.send(currentTarget, event);
    if (this.is_of_target) callAfterTarget(event, call);
    else call();
    if (this.is_capture && event.cancelBubble) event.stopImmediatePropagation();
  }
  send(element2, event) {
    if (!this.is_capture && !returning_events.has(event)) {
      returning_events.add(event);
      older_listeners.delete(event);
    }
    const older = older_listeners.get(event);
    const listener = older?.has(this) ? older.get(this) : this.listener;
    try {
      if (listener) wrapListener(listener).call(element2, event);
    } finally {
      if (event.cancelBubble) endSubmit(event);
    }
  }
  removeFrom(element2) {
    for (const type of this.types) element2.removeEventListener(type, this, this.is_capture || this.is_of_target);
  }
};

// .tmp/src/events.jsx
var SyntheticEvent = class {
  constructor(nativeEvent, currentTarget) {
    this.nativeEvent = nativeEvent;
    this.type = nativeEvent.type;
    this.target = nativeEvent.target || nativeEvent.srcElement || null;
    this.currentTarget = currentTarget || nativeEvent.currentTarget || null;
    this.timeStamp = nativeEvent.timeStamp ?? Date.now();
    this.defaultPrevented = !!nativeEvent.defaultPrevented;
    let propagationStopped = false;
    this.isDefaultPrevented = () => this.defaultPrevented;
    this.isPropagationStopped = () => propagationStopped;
    this.preventDefault = () => {
      nativeEvent.preventDefault?.();
      this.defaultPrevented = true;
    };
    this.stopPropagation = () => {
      nativeEvent.stopPropagation?.();
      propagationStopped = true;
    };
    this.persist = () => {
    };
    this.isPersistent = () => true;
    const add = (member, key) => {
      if (!(key in this)) Object.defineProperty(this, key, member);
    };
    for (const key of Object.getOwnPropertyNames(nativeEvent)) add(memberOf(key), key);
    membersOf(Object.getPrototypeOf(nativeEvent)).forEach(add);
  }
};
var members = /* @__PURE__ */ new Map();
function membersOf(prototype) {
  if (!prototype || prototype === Object.prototype) return /* @__PURE__ */ new Map();
  if (!members.has(prototype)) {
    members.set(prototype, new Map([
      ...membersOf(Object.getPrototypeOf(prototype)),
      ...Object.getOwnPropertyNames(prototype).filter((key) => key !== "constructor").map((key) => [key, memberOf(key)])
    ]));
  }
  return members.get(prototype);
}
var memberOf = (key) => ({
  configurable: true,
  enumerable: true,
  get() {
    const value = this.nativeEvent[key];
    return typeof value === "function" ? value.bind(this.nativeEvent) : value;
  }
});
function createSyntheticEvent(nativeEvent, currentTarget) {
  return new SyntheticEvent(nativeEvent, currentTarget);
}
function releaseSyntheticEvent(event) {
  if (event) event.currentTarget = null;
}
var urgent_events = /* @__PURE__ */ new Map();
function addUrgentEvents(types, update) {
  for (const type of types) {
    urgent_events.set(type, update);
    globalThis.window?.addEventListener(type, update);
  }
}
function isBeforeChange({ type, target, defaultPrevented }) {
  if (defaultPrevented || !["click", "input"].includes(type) || target.tagName !== "INPUT" || !["checkbox", "radio"].includes(target.type)) return false;
  const { checked } = target[COMPONENT]?.[CORE].applied_props ?? {};
  return checked == null ? target.type === "checkbox" : target.checked !== Boolean(checked);
}
function endChange(event) {
  if (isBeforeChange(event)) return;
  flushUpdates();
  const field = event.composedPath()[0];
  if (isChange(event.type, field)) field?.[COMPONENT]?.[CORE].restoreField();
}
addUrgentEvents(["input", "change"], endChange);
function wrapListener(fn, opts = {}) {
  const { stopPropagationOnTrueReturn = false } = opts;
  return function handler(nativeEvent) {
    const event = createSyntheticEvent(
      nativeEvent,
      this || nativeEvent.currentTarget || null
    );
    try {
      const result = handle(nativeEvent, () => fn(event));
      if (stopPropagationOnTrueReturn && result === true) {
        event.stopPropagation();
      }
    } finally {
      releaseSyntheticEvent(event);
    }
    if (nativeEvent.cancelBubble) urgent_events.get(nativeEvent.type)?.(nativeEvent);
  };
}
function isTypedField(element2) {
  return element2?.tagName === "TEXTAREA" || element2?.tagName === "INPUT" && !["checkbox", "radio", "file"].includes(element2.type);
}
var isChange = (type, field) => type === "input" === isTypedField(field);
var changeListener = (fn) => (event) => {
  if (!isChange(event.nativeEvent.type, event.target)) return;
  event.type = "change";
  return fn(event);
};
function addWrappedEventListener(target, type, fn, options = {}) {
  const handler = wrapListener(fn, options);
  target.addEventListener(type, handler, options);
  return () => target.removeEventListener(type, handler, options);
}

// .tmp/src/proptypes.jsx
var isMissing = (x) => x === null || x === void 0;
var isObject2 = (x) => typeof x === "object" && x !== null && !Array.isArray(x);
var isFailed = (x) => x instanceof Error;
var typeName = (x) => x === null ? "null" : Array.isArray(x) ? "array" : typeof x;
function isNode(x) {
  if (isMissing(x) || ["string", "number", "bigint", "boolean"].includes(typeof x)) return true;
  if (typeof x !== "object") return false;
  return isElement(x) || typeof x[Symbol.iterator] === "function" && [...x].every(isNode);
}
var isElement = (x) => !x[MEMOIZED] && isValidComponent(x);
function createChecker(findError) {
  const check = (is_required) => (props, propName, componentName, location2 = "prop", propFullName) => {
    const value = props[propName];
    const component = `\`${componentName || "<<anonymous>>"}\``;
    const place = `${location2} \`${propFullName || propName}\``;
    if (isMissing(value)) {
      return is_required ? new Error(`The ${place} is marked as required in ${component}, but its value is \`${value}\`.`) : null;
    }
    return findError(value, place, component, componentName, location2, propFullName || propName, props, propName) ?? null;
  };
  return Object.assign(check(false), { isRequired: check(true) });
}
var createTypeChecker = (expected, isValid, findInside) => createChecker((value, place, component, ...rest) => {
  if (!isValid(value)) return new Error(`Invalid ${place} of type \`${typeName(value)}\` supplied to ${component}, expected ${expected}.`);
  return findInside?.(value, place, component, ...rest);
});
var createShapeChecker = (types, is_exact) => createTypeChecker("`object`", isObject2, (value, place, component, ...rest) => {
  const extra = is_exact && Object.keys(value).find((key) => !Object.hasOwn(types, key));
  if (extra) {
    return new Error(`Invalid ${place} key \`${extra}\` supplied to ${component}. Valid keys: ${JSON.stringify(Object.keys(types))}`);
  }
  return checkMembers(value, Object.keys(types), (key) => types[key], (key) => `.${key}`, ...rest);
});
function checkMembers(value, keys, checkerOf, pathOf, componentName, location2, propFullName) {
  for (const key of keys) {
    const error2 = checkerOf(key)?.(value, key, componentName, location2, propFullName + pathOf(key));
    if (isFailed(error2)) return error2;
  }
}
function createPropTypes() {
  const warnings = /* @__PURE__ */ new Set();
  return {
    any: createChecker(() => null),
    array: createTypeChecker("`array`", Array.isArray),
    bool: createTypeChecker("`boolean`", (x) => typeof x === "boolean"),
    func: createTypeChecker("`function`", (x) => typeof x === "function"),
    number: createTypeChecker("`number`", (x) => typeof x === "number"),
    object: createTypeChecker("`object`", isObject2),
    string: createTypeChecker("`string`", (x) => typeof x === "string"),
    symbol: createTypeChecker("`symbol`", (x) => typeof x === "symbol"),
    component: createTypeChecker("a component", isElement),
    element: createTypeChecker("a single element", isElement),
    elementType: createTypeChecker("a single element type", (x) => typeof x === "function" || typeof x === "string" || Boolean(x[MEMOIZED])),
    node: createTypeChecker("something that can be drawn", isNode),
    instanceOf: (expected) => createChecker((value, place, component) => {
      if (value instanceof expected) return;
      const name = value.constructor?.name || "<<anonymous>>";
      return new Error(`Invalid ${place} of type \`${name}\` supplied to ${component}, expected instance of \`${expected.displayName || expected.name || "<<anonymous>>"}\`.`);
    }),
    oneOf: (values) => createChecker((value, place, component) => {
      if (values.some((x) => Object.is(x, value))) return;
      return new Error(`Invalid ${place} of value \`${String(value)}\` supplied to ${component}, expected one of [${values.map(String).join(", ")}].`);
    }),
    oneOfType: (checkers) => createChecker((value, place, component, componentName, location2, propFullName, props, propName) => {
      if (checkers.some((check) => !isFailed(check(props, propName, componentName, location2, propFullName)))) return;
      return new Error(`Invalid ${place} supplied to ${component}, none of the allowed types matched.`);
    }),
    arrayOf: (checker) => createTypeChecker("an array", Array.isArray, (value, place, component, ...rest) => checkMembers(value, value.keys(), () => checker, (i) => `[${i}]`, ...rest)),
    objectOf: (checker) => createTypeChecker("an object", isObject2, (value, place, component, ...rest) => checkMembers(value, Object.keys(value), () => checker, (key) => `.${key}`, ...rest)),
    shape: (types) => createShapeChecker(types, false),
    exact: (types) => createShapeChecker(types, true),
    /** Checks the props if Lilact.debug is on. Every message is shown only once. */
    checkPropTypes(types, values, location2 = "prop", componentName) {
      if (!lilact_default.debug) return;
      for (const name of Object.keys(types ?? {})) {
        if (typeof types[name] !== "function") continue;
        let error2;
        try {
          error2 = types[name](values ?? {}, name, componentName || "<<anonymous>>", location2, name);
        } catch (e) {
          error2 = e;
        }
        const message = isFailed(error2) && `Warning: Failed ${location2} type: ${error2.message}`;
        if (!message || warnings.has(message)) continue;
        warnings.add(message);
        console.error(message);
      }
    }
  };
}
var PropTypes = createPropTypes();

// .tmp/src/core.jsx
var namespaces = { svg: "http://www.w3.org/2000/svg", math: "http://www.w3.org/1998/Math/MathML" };
var XLINK_NS = "http://www.w3.org/1999/xlink";
var ROOT_ENTITY = ":root:";
var root_cores = /* @__PURE__ */ new WeakMap();
var rootOf = (element2) => root_cores.get(element2);
var pass = null;
var committing = null;
var is_reloading = false;
var next_node = null;
var own_nodes = null;
var unmoved = null;
var has_legacy_contexts = false;
var is_moving = false;
var source = null;
function drawFrom(next2, func) {
  const outer = source;
  source = next2;
  try {
    return func();
  } finally {
    source = outer;
  }
}
var isRepeated = () => Boolean(source?.is_repeated);
var NO_LIST = { length: 0, push() {
} };
function renderDetached(core) {
  const outer = pass;
  pass = { ...beginPass(), snapshots: NO_LIST, removals: NO_LIST, changes: NO_LIST };
  try {
    core.apply();
  } finally {
    pass = outer;
  }
}
function savePass() {
  const { undos, removals, changes, snapshots } = pass;
  const lengths = [undos.length, removals.length, changes.length, snapshots.length];
  return () => rollBack(...lengths);
}
var inspection = { roots: mounted_roots, watcher: void 0, kindsOf: (core) => core.hook_kinds ?? [] };
var current_core;
var pass_num = 0;
var beginPass = () => ({
  id: ++pass_num,
  undos: [],
  // what restores the cores: functions, and objects that have undo()
  // In each of these, every three items are a core, a function, and what is given to it after the core
  snapshots: [],
  // the calls that should be made before the changes
  removals: [],
  // changes of the document that should be made before the others
  changes: []
  // the other ones, and the calls that should be made after them
});
function rollBack(undos, removals, changes, snapshots) {
  while (pass.undos.length > undos) {
    const last = pass.undos.pop();
    if (typeof last === "function") last();
    else last.undo();
  }
  pass.removals.length = removals;
  pass.changes.length = changes;
  pass.snapshots.length = snapshots;
}
function isRendering() {
  return pass !== null;
}
function onRollBack(undo2) {
  pass?.undos.push(undo2);
}
function commitPass(current) {
  const errors = [];
  const outer = committing;
  committing = current;
  for (const list of [current.snapshots, current.removals, current.changes]) {
    for (let i = 0; i < list.length; i += 3) {
      try {
        list[i + 1](list[i], list[i + 2]);
      } catch (e) {
        if (!catchLateError(list[i], e)) errors.push(e);
      }
    }
  }
  committing = outer;
  return errors;
}
function markPath(core, end) {
  for (; core && core !== end; core = core.parent) core.must_pass = true;
}
function outerOnes(cores) {
  const set = new Set(cores);
  if (paused_count) return [...set];
  return [...set].filter((core) => {
    let outer = core.parent;
    while (outer && !set.has(outer)) outer = outer.parent;
    if (outer) markPath(core, outer);
    return !outer;
  });
}
var paused_count = 0;
function holderOf(core) {
  if (!paused_count) return;
  while (core && !core.held_updates) core = core.parent;
  return core;
}
var isHeld = (core) => Boolean(holderOf(core));
function holdUpdate(core, is_reload) {
  const holder = holderOf(core);
  if (!holder) return false;
  holder.held_updates.set(core, is_reload || holder.held_updates.get(core));
  return true;
}
function renderCores(cores, is_reload = false) {
  const errors = [];
  const was_reloading = is_reloading;
  const done = /* @__PURE__ */ new Set();
  const outer_pass = pass;
  for (const core of cores.size === 1 ? cores : inTreeOrder(outerOnes(cores), true)) {
    if (core.is_unmounted || done.has(core.pass_id) || holdUpdate(core, is_reload)) continue;
    const current = pass = beginPass();
    is_reloading = is_reload;
    try {
      core.apply();
      if (core.container?.must_arrange) core.container.change(arrange);
      pass = null;
      errors.push(...commitPass(current));
      done.add(current.id);
    } catch (e) {
      if (isThenable(e)) {
        rollBack(0, 0, 0, 0);
        renderAfter(e, core);
      } else if (!giveToRoot(core, describeError(core, e), e)) errors.push(e);
    } finally {
      pass = outer_pass;
      is_reloading = was_reloading;
    }
  }
  return errors;
}
var hasNewState = (core) => core.hooks.some(({ queue, reducer, value, rendered, set_func }) => {
  const last = queue?.at(-1);
  return last ? last.reducer !== reducer || !Object.is(last.value, value) : set_func && !Object.is(value, rendered);
});
function inTreeOrder(items, are_cores = false) {
  const paths = /* @__PURE__ */ new Map(), places2 = /* @__PURE__ */ new Map();
  const pathOf = (core) => {
    let path = paths.get(core);
    if (path) return path;
    const { parent } = core;
    if (!parent) path = [paths.size];
    else {
      let place = places2.get(parent);
      if (!place) places2.set(parent, place = new Map(parent.outlet?.map((x, i) => [x, i])));
      path = [...pathOf(parent), place.get(core) ?? -1];
    }
    paths.set(core, path);
    return path;
  };
  const compare = (x, y) => {
    if (!are_cores) [x, y] = [x.core, y.core];
    if (x === y) return 0;
    const [a, b] = [pathOf(x), pathOf(y)];
    for (let i = 0; i < a.length && i < b.length; i++) if (a[i] !== b[i]) return a[i] - b[i];
    return are_cores ? a.length - b.length : b.length - a.length;
  };
  return items.sort(compare);
}
function throwAll(errors) {
  for (const e of errors.slice(1)) {
    NATIVE_TIMERS.setTimeout(() => {
      throw e;
    }, 0);
  }
  if (errors.length) throw errors[0];
}
function describeError(core, e) {
  const stack = [];
  for (let c = core; c; c = c.parent) stack.push(c);
  const error2 = isThenable(e) ? e : traceError(e, null, stack.find((c) => c.location)?.location);
  if (error2.componentStack === void 0 || isThenable(e)) {
    error2.componentStack = stack;
    error2.componentStackLog = stack.filter((x) => x.component).map(({ component: { displayName } }) => `in  ${typeof displayName === "function" ? displayName() : displayName}`).join("\n");
  }
  return error2;
}
function catchLateError(core, e) {
  const error2 = describeError(core, e);
  return catchError(core.parent, error2, e) || giveToRoot(core, error2, e);
}
var optionsOf = (core) => {
  while (core.parent) core = core.parent;
  return core.root_options;
};
var reactStack = (error2) => `
${error2.componentStackLog}`;
function giveToRoot(core, error2, e) {
  const onUncaughtError = optionsOf(core)?.onUncaughtError;
  if (!onUncaughtError || isThenable(e)) return false;
  onUncaughtError(e, { componentStack: reactStack(error2) });
  return true;
}
function renderAfter(promise, core) {
  const render2 = () => {
    core.must_render = true;
    core.component.scheduleUpdate();
  };
  promise.then(render2, render2);
}
function catchError(core, error2, e) {
  for (; core; core = core.parent) {
    if (core.handleError(error2, e)) return true;
  }
  return false;
}
var SavedValue = class {
  constructor(target, name, value) {
    this.target = target;
    this.name = name;
    this.value = value;
  }
  undo() {
    this.target[this.name] = this.value;
  }
};
var undo = function() {
  const { core, ...values } = this;
  Object.assign(core, values);
};
var SavedElement = class {
  constructor(core, is_updated, must_render, must_pass, outlet) {
    this.core = core;
    this.is_updated = is_updated;
    this.must_render = must_render;
    this.must_pass = must_pass;
    this.props = core.props;
    this.outlet = outlet;
  }
};
var SavedCore = class {
  constructor(core, is_updated, must_render, must_pass, props, state, outlet) {
    this.core = core;
    this.is_updated = is_updated;
    this.must_render = must_render;
    this.must_pass = must_pass;
    this.props = props;
    this.outlet = outlet;
    this.element_props = core.element_props;
    this.is_refreshing = core.is_refreshing;
    this.rendered_entity = core.rendered_entity;
    this.state = state;
    this.element = core.element;
    this.rendered = core.rendered;
  }
};
SavedElement.prototype.undo = SavedCore.prototype.undo = undo;
var ComponentCore = class _ComponentCore {
  // These are used by all of them. They are declared, as adding them one by one to thousands of cores is slow. The
  // others are only added when they are needed, like context, portal and namespace, and the ones after the class.
  props;
  entity;
  element;
  parent;
  container;
  // the one whose element contains it
  outlet;
  // the cores of what is in it
  // See CorePicker.pick
  item_key;
  item_list;
  item_index;
  is_keyed;
  round;
  pass_id;
  // See renderCores
  is_react;
  is_unmounted;
  constructor(props) {
    this.props = props || {};
  }
  // Adds a function that is called when the changes are made to the document. It receives the core and the value.
  change(func, value) {
    (pass ?? committing).changes.push(this, func, value);
  }
  pause() {
    if (this.held_updates || this.is_unmounted) return;
    this.held_updates = /* @__PURE__ */ new Map();
    paused_count++;
  }
  // Returns the updates that are held, as pairs of a core and whether its code is replaced.
  resume() {
    const { held_updates } = this;
    if (!held_updates) return [];
    delete this.held_updates;
    paused_count--;
    return [...held_updates];
  }
  apply(next_props = this.next_props ?? this.props, is_same = false, element_props = this.element_props) {
    if (!pass || this.held_updates && this.outlet) return this.applyLater(next_props);
    if (this.has_new_state) {
      if (this.is_updated && !this.must_render && !this.is_crashed && !hasNewState(this)) this.is_updated = false;
      this.has_new_state = false;
    }
    if (this.outlet && !this.is_updated && !this.must_render && !this.must_pass && !this.next_state && (is_same || this.isMemoized(next_props))) {
      this.element_props = element_props;
      return;
    }
    const undos = pass.undos.length, removals = pass.removals.length, changes = pass.changes.length, snapshots = pass.snapshots.length;
    const { is_updated, must_render, must_pass, is_recovering, props, state, outlet } = this;
    if (outlet) pass.undos.push(new SavedCore(this, is_updated, must_render, must_pass, props, state, outlet));
    if (is_updated) this.is_updated = false;
    if (must_render) this.must_render = false;
    if (must_pass) this.must_pass = false;
    if (is_recovering) this.is_recovering = false;
    this.element_props = element_props;
    const { next_state: state_patch } = this;
    if (this.next_props) this.next_props = void 0;
    if (state_patch) this.next_state = void 0;
    let next_state = state_patch ? { ...this.state, ...state_patch } : this.state;
    try {
      if (this.outlet && !is_updated && !must_render) {
        if (is_same || this.isMemoized(next_props)) return must_pass && this.passOn();
      }
      const { entity, component } = this;
      if (is_same) next_props = this.is_react && component.constructor.defaultProps ? { ...props } : props;
      this.passContext();
      if (lilact_default.debug) this.checkPropTypes(next_props);
      if (!is_same) next_props = withDefaults(next_props, entity.defaultProps || component.constructor.defaultProps);
      const is_class = !this.hooks;
      const has_snapshot = component.getSnapshotBeforeUpdate;
      const has_older = is_class && !has_snapshot && !entity.getDerivedStateFromProps;
      if (has_older && outlet && !is_same && next_props !== props) {
        this.call("componentWillReceiveProps", next_props);
        if (this.next_state) {
          next_state = { ...next_state, ...this.next_state };
          this.next_state = void 0;
          this.is_updated = false;
        }
      }
      if (entity.contextType) this.setContext(readContext(entity.contextType, this));
      if (entity.getDerivedStateFromProps) {
        const derived_state = entity.getDerivedStateFromProps(next_props, next_state ?? {});
        if (derived_state) next_state = { ...next_state, ...derived_state };
      }
      if (component.shouldComponentUpdate && outlet && !must_render && !component.shouldComponentUpdate(next_props, next_state, this.context)) {
        this.props = next_props;
        this.keepState(next_state);
        return must_pass && this.passOn();
      }
      this.pass_id = pass.id;
      if (entity === ROOT_ENTITY && root_cores.get(this.element) !== this) this.change(takeElement);
      if (is_class && outlet && has_snapshot) {
        pass.snapshots.push(this, takeSnapshot, [props, state]);
      } else if (!has_older) {
      } else if (outlet) this.call("componentWillUpdate", next_props, next_state);
      else this.call("componentWillMount");
      this.props = next_props;
      this.keepState(next_state);
      const { watcher } = inspection;
      const seen = watcher && { previous: outlet && props, updated: is_updated, forced: must_render, reloaded: this.is_refreshing, time: performance.now() };
      this.outlet = this.renderChildren(next_props);
      if (this.is_crashed) this.is_crashed = false;
      if (this.is_refreshing) this.is_refreshing = false;
      if (this.hooks) this.rendered_entity = entity;
      if (seen) {
        seen.time = performance.now() - seen.time;
        watcher(this, seen);
      }
      if (this.scheduled_effects) {
        this.scheduled_effects.forEach((x) => x.add());
        this.scheduled_effects = void 0;
      }
      if (this.element && (this.outlet.length || this.portal)) this.arrangeLater();
      const has_method = outlet ? component.componentDidUpdate : component.componentDidMount || this.element && next_props.autoFocus;
      if (has_method || this.ownRef() || this.applied_ref) this.addLifecycle(outlet && { props, state });
    } catch (e) {
      if (!this.isStopped(e, undos, removals, changes, snapshots) && (is_recovering || !this.handleError(describeError(this, e), e))) throw e;
    }
  }
  // It isn't inside a render, or it is paused and its parent is rendered
  applyLater(next_props) {
    this.next_props = next_props;
    if (!pass) throwAll(renderCores([this]));
    else holdUpdate(this, is_reloading);
  }
  // Gives the legacy context of its parents to it
  passContext() {
    if (!has_legacy_contexts) return;
    const { parent } = this;
    if (parent && (parent.context || parent.component.getChildContext)) this.setContext({ ...parent.context, ...parent.component.getChildContext?.() });
  }
  setContext(context) {
    pass.undos.push(new SavedValue(this, "context", this.context));
    this.context = context;
  }
  // Undoes a render that has failed. Returns true if it is because something is loading, and a Suspense waits for it.
  isStopped(e, ...lengths) {
    const error2 = describeError(this, e);
    this.dropEffects();
    if (isThenable(e)) {
      if (!source?.wait(this, e) && !catchError(this, error2, e)) throw e;
      let end = this;
      while (end && !end.entity?.catchesPromises) end = end.parent;
      markPath(this.parent, end);
      this.must_render = true;
      return true;
    }
    rollBack(...lengths);
    if (source) source.is_failed = true;
    this.is_crashed = true;
    return false;
  }
  checkPropTypes(props) {
    const { propTypes, name, contextTypes } = this.entity;
    if (propTypes) PropTypes.checkPropTypes(propTypes, props, "prop", name);
    if (contextTypes && this.context) PropTypes.checkPropTypes(contextTypes, this.context, "context", name);
  }
  keepState(state) {
    if (state !== this.state) this.state = state;
  }
  isMemoized(next_props) {
    const memoized = this[MEMOIZED];
    if (!memoized || this.props.ref !== next_props.ref) return false;
    if (this.is_react && (this.given_ref ?? null) !== (this.applied_ref ?? null)) return false;
    return (memoized.isEqual ?? isSameProps)(this.props, next_props);
  }
  // It isn't rendered, but something in it is.
  passOn() {
    this.outlet = this.renderOutlet(this.rendered);
    if (this.element) this.arrangeLater();
  }
  arrangeLater() {
    if (this.must_arrange || this.portal || isHidingUsed() || always_arranged.has(this.entity)) this.change(arrange);
  }
  // Calls one of the older methods of the class components.
  call(name, ...args) {
    (this.component[name] ?? this.component[`UNSAFE_${name}`])?.apply(this.component, args);
  }
  // Renders the component and what is in it, and returns the cores of its children.
  renderChildren(props) {
    const ref = this.is_react ? void 0 : props.ref ?? null;
    let outlet;
    if (this.hooks !== void 0) {
      outlet = this.is_refreshing ? this.renderWithNewCode(props, ref) : this.renderWithHooks(props, ref);
    } else {
      outlet = this.component.render();
    }
    this.rendered = outlet;
    return this.renderOutlet(outlet);
  }
  renderWithHooks(props, ref) {
    const outer = current_core;
    for (let i = 0; i < 25; i++) {
      this.hook_index = 0;
      this.must_repeat = false;
      current_core = this;
      let outlet;
      try {
        outlet = this.entity.call(this.component, props, ref);
      } finally {
        current_core = outer;
      }
      if (!this.must_repeat) {
        if (!this.outlet && this.hook_index) this.trimHooks();
        return outlet;
      }
      this.dropEffects();
    }
    throw new Error("Too many renders. The component changes its state every time that it is rendered.");
  }
  // The lists that grow keep some empty space, and the hooks are never more than in the first render.
  trimHooks() {
    this.hooks = this.hooks.slice();
    this.hook_kinds = this.hook_kinds.slice();
  }
  // Drops what is scheduled by a render that is not going to be used.
  dropEffects() {
    this.scheduled_effects?.forEach((x) => x.cancel());
    this.scheduled_effects = void 0;
  }
  // The first render after a hot reload. The hooks may be changed in the component itself, or in the ones that it uses.
  renderWithNewCode(props, ref) {
    if (hookSignature(this.rendered_entity) === hookSignature(this.entity)) {
      this.must_match_hooks = true;
      try {
        const outlet = this.renderWithHooks(props, ref);
        if (this.hook_index === this.hooks.length) return outlet;
      } catch (e) {
        if (e !== HOOKS_CHANGED) throw e;
      } finally {
        this.must_match_hooks = false;
      }
    }
    this.dropHooks();
    return this.renderWithHooks(props, ref);
  }
  // The component starts over with new hooks, when they are changed by a hot reload.
  dropHooks() {
    const { hooks, hook_kinds } = this;
    onRollBack(() => Object.assign(this, { hooks, hook_kinds }));
    this.hooks = [];
    this.hook_kinds = [];
    this.dropEffects();
    for (const hk of hooks) this.change(() => {
      hk.is_dropped = true;
      if (typeof hk.cleanup === "function") hk.cleanup();
    });
  }
  // Writes what is in an element, if it is only a text. Returns true if it is.
  renderOnlyText(outlet) {
    const next2 = this.outlet?.length ? void 0 : textOf(outlet);
    if (this.text !== next2) {
      pass.undos.push(new SavedValue(this, "text", this.text));
      this.text = next2;
      if (next2 === void 0) pass.removals.push(this, writeText, "");
      else if (!source?.hasText(this, next2)) this.change(writeText, next2);
    }
    return next2 !== void 0;
  }
  renderOutlet(outlet) {
    const part = this.server_part ?? (source && !this.outlet && this.entity?.catchesPromises ? source.partOf(this) : void 0);
    if (part) return part.draw(this, outlet);
    if (this.portal) this.element = this.portal;
    if (typeof this.entity === "string" && this.entity !== ROOT_ENTITY && this.renderOnlyText(outlet)) return NOTHING2;
    const cores = this.outlet ?? NOTHING2;
    const picker = takePicker(this, cores);
    outlet = withoutFragment(outlet);
    this.renderItem(picker, outlet, "", Array.isArray(outlet) ? -1 : 0);
    const next2 = picker.end();
    if (next2 === cores) return cores;
    for (const core of cores) if (core.round !== picker.round) pass.removals.push(this, dropCore, core);
    (this.element ? this : this.container).must_arrange = true;
    return next2;
  }
  // Renders what is in the component. The picker finds the cores that it already has. The place of an item is its index in a list, and the place of that list. As in react,
  // the empty ones have a place too. The index is -1 for what is returned by the component itself.
  renderItem(picker, item, list, index) {
    if (item === void 0 || item === null || typeof item === "boolean") return;
    if (item.entity && CORE in item) {
      const core = pickCore(picker, item, list, index);
      core.container = this.element ? this : this.container;
      const is_same = isUnchanged(core, item);
      if (!is_same || core.must_pass || core.is_updated || core.must_render) core.apply(propsOf(item, core), is_same, item.props);
    } else if (typeof item === "function") {
      this.renderItem(picker, this.childFunctionHandler(item), list, index);
    } else if (typeof item !== "object") this.renderText(picker, item, list, index);
    else if (item[Symbol.iterator]) {
      const items = Array.isArray(item) ? item : [...item];
      const place = placeIn(list, index);
      for (let i = 0; i < items.length; i++) this.renderItem(picker, items[i], place, i);
    } else if (isThenable(item)) this.renderItem(picker, use(item), list, index);
    else {
      const element2 = lilact_default.foreign.adopt?.(item);
      if (element2?.entity) this.renderItem(picker, element2, list, index);
      else throw new Error(`Only elements, texts and lists of them can be drawn, but this is ${describe(item)}.`);
    }
  }
  renderText(picker, text, list, index) {
    const core = picker.pick("::text", false, list, index, void 0, is_reloading, makeText, text);
    if (!core.element) {
      const container = this.element ? this : this.container;
      core.element = source?.takeText(core, container.element, text) ?? documentOf(container).createTextNode(text);
    } else if (core[TEXT] !== text) {
      pass.undos.push(new SavedValue(core, TEXT, core[TEXT]));
      core[TEXT] = text;
      pass.changes.push(core, writeNode, text);
    }
  }
  // Returns true if the component catches the error of its children.
  handleError(error2, e) {
    const { component, entity } = this;
    if (this.is_unmounted || !component.componentDidCatch && !entity?.getDerivedStateFromError) return false;
    if (source?.giveUp?.(this, e)) return true;
    if (isThenable(e) && !entity.catchesPromises) return false;
    const { is_updated } = this;
    const { componentStackLog } = error2;
    const stack = reactStack(error2), componentStack = this.is_react ? stack : error2.componentStack;
    this.is_updated = false;
    if (this.is_react) error2 = e;
    if (entity?.getDerivedStateFromError) {
      let state;
      try {
        state = entity.getDerivedStateFromError.call(this, error2);
      } catch (x) {
        if (x === error2 || x === e) return false;
        throw x;
      }
      if (state) component.setState(state);
    }
    if (!isThenable(e)) optionsOf(this)?.onCaughtError?.(e, { componentStack: stack, errorBoundary: component });
    component.componentDidCatch?.(error2, this.is_react ? { componentStack } : { componentStack, componentStackLog });
    this.is_recovering = this.is_updated;
    this.is_updated ||= is_updated;
    return true;
  }
  // A root clears its element when it has something to put in it, if that isn't drawn by the server.
  takeElement() {
    root_cores.get(this.element)?.cleanup();
    root_cores.set(this.element, this);
    mounted_roots.add(this);
    if (!this.is_claimed) this.element.innerHTML = "";
  }
  // Removes the component and everything in it. If something in it returns a promise, it waits for that too.
  // is_passive_later: as in React, its passive effects are cleaned up together with the other ones.
  cleanup(is_passive_later = false) {
    if (this.is_unmounted) return;
    const work = { promises: [], errors: [], passive_effects: [] };
    this.unmount(false, work);
    if (!is_passive_later) for (const h of work.passive_effects) attempt2(work, () => h.cleanup?.());
    else if (work.passive_effects.length) {
      passive_removals.push({
        core: this,
        cleanup: () => {
          for (const h of work.passive_effects) if (h.cleanup) attempt(this, h.cleanup);
        },
        run() {
        }
      });
      scheduleEffects();
    }
    if (work.promises.length || work.errors.length) return finishCleanup(work);
  }
  /*
  		As in React, a component is cleaned before what is in it, and the passive effects after everything else.
  
  		is_inside: an element that contains it is going to be removed.
  	*/
  unmount(is_inside, work) {
    if (this.is_unmounted) return;
    this.is_unmounted = true;
    if (this.held_updates) this.resume();
    if (this.entity === ROOT_ENTITY) {
      mounted_roots.delete(this);
      if (rootOf(this.element) === this) root_cores.delete(this.element);
      inspection.watcher?.();
    }
    if (!is_inside) this.server_part?.remove();
    this.providers?.forEach((x) => x.consumers.delete(this));
    if (this.applied_ref) attempt2(work, dropRef, this);
    this.stop(work);
    const is_removed = this.element && !this.portal && this.entity !== ROOT_ENTITY;
    if (this.outlet) {
      const is_child_inside = is_removed || is_inside && !this.portal;
      for (const core of this.outlet) {
        if (core instanceof _ComponentCore) core.unmount(is_child_inside, work);
        else if (!is_child_inside && core.element) removeElement(core.element);
      }
    }
    const children = this.props?.children;
    if (Array.isArray(children)) {
      for (const c of children) if (c?.cleanup) attempt2(work, callCleanup, c);
    } else if (children?.cleanup) attempt2(work, callCleanup, children);
    if (is_removed && (!is_inside || this.is_hoisted)) removeElement(this.element);
  }
  // Calls what the component has left to be called in the end.
  stop(work) {
    const { component, hooks, hook_kinds } = this;
    if (component.componentWillUnmount && !this.is_off) attempt2(work, () => component.componentWillUnmount());
    if (hooks) for (let i = 0; i < hooks.length; i++) {
      if (typeof hooks[i].cleanup !== "function") continue;
      if (hook_kinds[i] === "Effect") work.passive_effects.push(hooks[i]);
      else attempt2(work, callCleanup, hooks[i]);
    }
  }
  // The ref of a function component is one of its props, as in React 19. The one of a class receives its instance.
  ownRef() {
    if (!this.hooks) return this.is_react ? this.given_ref : this.props.ref;
  }
  attachRef() {
    const ref = this.ownRef();
    if (ref || this.applied_ref) this.updateRef(ref);
  }
  updateRef(ref) {
    const value = this.element || this.component;
    const { applied_ref } = this;
    if (ref !== applied_ref) {
      this.applied_ref = ref;
      if (typeof applied_ref === "function") {
        if (this.ref_cleanup) this.ref_cleanup();
        else applied_ref(null);
        this.ref_cleanup = void 0;
      } else if (applied_ref?.current === value) applied_ref.current = null;
      if (typeof ref === "function") {
        const cleanup = ref(value);
        if (typeof cleanup === "function") this.ref_cleanup = cleanup;
      }
    }
    if (ref && typeof ref === "object") ref.current = value;
  }
  updateElementProps(patch) {
    const element2 = this.element;
    const previous = this.applied_props;
    if (this.entity === "input") {
      if (patch.type && patch.type !== element2.type) element2.type = patch.type;
      if (this.is_react && previous) {
        for (const x of ["type", "name"]) if (!isGiven(patch[x])) element2.removeAttribute(x);
      }
    }
    const { defaultIsEqual } = lilact_default;
    for (const a in previous) {
      if (!(a in patch)) this.updateElementProp(a, lowerCase(a), void 0, previous[a]);
    }
    for (const a in patch) {
      const value = patch[a], previous_value = previous?.[a];
      if (!defaultIsEqual(value, previous_value)) this.updateElementProp(a, lowerCase(a), value, previous_value);
    }
    if (this.entity === "input" || this.entity === "textarea") this.writeField(patch, previous);
    if (this.entity === "form") this.listenToSubmit();
    this.updateElementClass(patch);
    this.applied_props = patch;
  }
  listenToSubmit() {
    this.element.onsubmit ??= (event) => {
      const { submitter } = event;
      const own = submitter?.[COMPONENT]?.[CORE].applied_props?.formAction ?? submitter?.getAttribute("formaction");
      const action = own ?? this.applied_props.action;
      if (typeof action === "function") callAfterSubmit(event, () => this.submit(event, action, own ? void 0 : submitter));
    };
  }
  // Writes the value of a field, after its other attributes. As in React, what is written the last is also its default value, that
  // is what the field shows after its form is reset.
  writeField({ value, defaultValue, checked, defaultChecked, maxLength }, previous) {
    const { element: element2 } = this;
    const given = value ?? defaultValue;
    const is_new = !previous;
    if (is_new && this.is_claimed && isTouched(element2)) return isGiven(value ?? checked) && tellChange(element2);
    if (is_new && this.entity === "textarea" && given && !this.is_claimed) element2.value = element2.defaultValue = String(given).slice(0, maxLength);
    this.writeValue({ value: is_new ? given : value, maxLength });
    if (isGiven(given)) {
      const is_same = element2.type === "number" && isGiven(value) && Number(element2.value) === Number(value);
      const text = is_same && element2.value ? element2.value : String(given).slice(0, maxLength);
      if (is_new && !this.is_claimed || element2.defaultValue !== text) element2.defaultValue = text;
    } else if (isGiven(previous?.value ?? previous?.defaultValue)) {
      element2.defaultValue = "";
      element2.removeAttribute("value");
    }
    const is_checked = checked ?? defaultChecked;
    if (isGiven(is_checked)) {
      if (is_new || isGiven(checked)) element2.checked = toBool(is_checked);
      if (is_new || !isGiven(checked)) element2.defaultChecked = toBool(is_checked);
    }
  }
  writeValue({ value, maxLength }) {
    const { element: element2 } = this;
    if (!isGiven(value)) return;
    const text = String(value).slice(0, maxLength);
    if (element2.type === "number" && text !== "" && element2.value !== "" && Number(text) === Number(element2.value)) return;
    if (text !== element2.value) element2.value = text;
  }
  // Selects the options of a select. It is called when they are all in it. The default value is used only once.
  writeSelect() {
    const { value, defaultValue } = this.applied_props;
    const is_default = !isGiven(value);
    if (this.is_claimed && !this.has_default && isTouched(this.element)) {
      if (!is_default) tellChange(this.element);
    } else if (!is_default || isGiven(defaultValue) && !this.has_default) selectOptions(this.element, value ?? defaultValue, is_default);
    this.has_default = true;
  }
  // After the user changes a field, it shows what is given to it again. So it only changes if the component accepts it.
  restoreField() {
    const { element: element2, entity, applied_props = {} } = this;
    const { value } = applied_props;
    if (isHeld(this)) return;
    if (entity === "select") {
      if (isGiven(value)) selectOptions(element2, value);
    } else if (["checkbox", "radio"].includes(element2.type)) {
      const fields = element2.type === "radio" && element2.name ? element2.getRootNode().querySelectorAll("input[type=radio]") : [element2];
      for (const x of fields) {
        const checked = x[COMPONENT]?.[CORE].applied_props?.checked;
        if (checked !== void 0 && checked !== null && x.name === element2.name && x.form === element2.form) x.checked = toBool(checked);
      }
    } else this.writeValue(applied_props);
  }
  // Gives the data of a form to the function in its action, and resets the form after that.
  async submit(event, action, submitter) {
    event.preventDefault();
    const { target } = event;
    const data = new FormData(target, submitter);
    try {
      const result = runTransition(() => action(data));
      if (isThenable(result)) {
        this.setFormStatus({ pending: true, data, method: target.method, action });
        try {
          await result;
        } finally {
          this.setFormStatus(void 0);
        }
      }
      target.reset();
    } catch (e) {
      if (!catchLateError(this, e)) throw e;
    }
  }
  // See useFormStatus.
  setFormStatus(status) {
    this.form_status = status;
    for (const core of this.status_readers ?? []) if (!core.is_unmounted) core.component.forceUpdate();
  }
  // As in React, a custom element receives the values as they are, and can have its own events. Returns false for the attributes.
  updateCustomProp(a, al, value) {
    const { element: element2, custom_listeners } = this;
    if (al.startsWith("on") && (typeof value === "function" || custom_listeners?.[a])) {
      const is_capture = al.endsWith("capture");
      const type = a.slice(2, is_capture ? -7 : void 0);
      element2.removeEventListener(type, custom_listeners?.[a], is_capture);
      (this.custom_listeners ??= {})[a] = value;
      element2.addEventListener(type, value, is_capture);
    } else if (a in element2 && globalThis.HTMLElement && element2 instanceof HTMLElement && !(a in HTMLElement.prototype)) element2[a] = value;
    else return false;
    return true;
  }
  updateElementProp(a, al, value, previous) {
    if (special_attributes.has(al)) return;
    const element2 = this.element;
    if (al === "ondoubleclick") al = "ondblclick";
    const bubbling = typeof value === "function" && bubbling_events[al];
    if (bubbling) {
      const [handler, type] = [value, al.slice(2).replace("capture", "")];
      value = (event2) => {
        if (is_moving) return;
        event2.type = type;
        return handler(event2);
      };
    }
    const event = events_set.has(al) ? al : capture_events_set[al];
    const is_empty = value === void 0 || value === null || typeof value === "function";
    if (event) {
      const current = this.listenerOf(al);
      if (typeof value === "function") {
        const listener = event === "onchange" ? changeListener(value) : value;
        if (current) current.replace(listener);
        else {
          const types = event === "onchange" ? change_events : this.is_react && event === "onselect" ? [] : event_types[bubbling || event] ??= [(bubbling || event).slice(2)];
          this.listeners = new ElementListener(element2, al, types, event !== al, listener, this.listeners);
        }
      } else if (current) {
        current.removeFrom(element2);
        this.removeListener(current);
      }
    } else if (this.entity.includes("-") && this.updateCustomProp(a, al, value)) {
    } else if (a === "dangerouslySetInnerHTML") {
      if (value?.__html !== previous?.__html && (previous || !this.is_claimed)) element2.innerHTML = value?.__html ?? "";
    } else if (a === "style") {
      if (is_empty) {
        element2.removeAttribute("style");
      } else if (typeof value === "string") {
        element2.style = value;
      } else {
        if (typeof previous === "string") element2.style = "";
        this.updateElementStyle(value, previous && typeof previous === "object" ? previous : {});
      }
    } else if (boolean_html_attributes_set.has(a) && a in element2) {
      const v = toBool(value);
      if (v !== element2[a] && !(a === "checked" && this.is_claimed && !previous)) element2[a] = v;
    } else if (a === "autoFocus") {
      if (!this.is_react) element2["autofocus"] = toBool(value);
    } else if (al !== "value" || ["input", "textarea", "select"].indexOf(this.entity) === -1) {
      if (al.startsWith("on") && !this.entity.includes("-")) return;
      const name = attribute_names[a] ?? a;
      const is_flag = typeof value === "boolean" && !a.startsWith("data-") && !a.startsWith("aria-") && !true_or_false_attributes.has(al);
      if (is_flag && value && (empty_attributes.has(al) || this.is_react && this.entity.includes("-"))) {
        element2.setAttribute(name, "");
      } else if (is_empty || is_flag && (!value || this.is_react || boolean_html_attributes_set.has(a))) {
        element2.removeAttribute(name);
      } else if (!this.is_claimed || element2.getAttribute(name) !== String(value)) {
        if (name.startsWith("xlink:")) element2.setAttributeNS(XLINK_NS, name, value);
        else element2.setAttribute(name, value);
      }
    }
  }
  // The listeners are a chain, as most of the elements have none or only one.
  listenerOf(name) {
    let listener = this.listeners;
    while (listener && listener.name !== name) listener = listener.next;
    return listener;
  }
  removeListener(listener) {
    if (this.listeners === listener) this.listeners = listener.next;
    else {
      let previous = this.listeners;
      while (previous.next !== listener) previous = previous.next;
      previous.next = listener.next;
    }
  }
  updateElementStyle(patch, previous) {
    const { style } = this.element;
    for (const x in previous) if (!(x in patch)) writeStyle(style, x, "");
    for (const x in patch) if (!(x in previous) || !Object.is(patch[x], previous[x])) writeStyle(style, x, patch[x] ?? "");
  }
  updateElementClass(patch = this.props) {
    const added = addedClasses(this.parent);
    const own = ownClass(patch);
    const text = added ? [...new Set(`${own ?? ""} ${added}`.trim().split(/\s+/))].join(" ") : own;
    if (text === this.applied_class) return;
    this.applied_class = text;
    if (text === void 0) this.element.removeAttribute("class");
    else this.element.setAttribute("class", text);
  }
  appendElement(core) {
    if (core.portal) return;
    if (core.is_hoisted) {
      if (core.element.parentNode) return;
      const { head } = document;
      head.insertBefore(core.element, core.entity === "title" ? head.querySelector("title") : null);
      return;
    }
    const parentNode = core.placed_in ? core.element.parentNode : null;
    const is_new = parentNode === null;
    if (!is_new && parentNode !== this.element && core.placed_in === this.element) return;
    core.placed_in = this.element;
    if (core.element !== next_node) {
      this.findNext(core.element);
      if (!is_new && !unmoved && core.element !== next_node) {
        unmoved = this.findUnmoved();
        this.findNext(core.element);
      }
    }
    if (core.element === next_node) next_node = core.element.nextSibling;
    else if (is_new) this.element.insertBefore(core.element, next_node);
    else moveElement(this.element, core.element, next_node);
    if (isHidingUsed()) updateVisibility(core);
  }
  // The componentDidMount or componentDidUpdate of the component, and its ref. They run in one order with the layout effects.
  addLifecycle(previous) {
    const effects = lilact_default.layout_effects;
    const item = {
      core: this,
      cleanup() {
      },
      run: () => {
        if (this.is_unmounted) return;
        if (this.is_off = isOff(this, "layout")) return;
        attempt(this, () => {
          if (!previous) return this.didMount();
          const { last_snapshot } = this;
          this.last_snapshot = void 0;
          this.component.componentDidUpdate?.(previous.props, previous.state, last_snapshot);
        });
        attempt(this, () => this.attachRef());
      }
    };
    effects.add(item);
    onRollBack(() => effects.delete(item));
    scheduleEffects();
  }
  didMount() {
    if (this.element && this.props?.autoFocus && !this.is_claimed) this.element.focus();
    this.component.componentDidMount?.();
  }
  arrangeOutlet() {
    next_node = this.element.firstChild;
    this.arrangeCores(this.outlet);
    next_node = own_nodes = unmoved = null;
  }
  // Passes the nodes that are not a place for the element. They are the ones that are going to be moved, and the ones that are not
  // drawn by it: they can be added by a library or by a portal, and stay where they are. As in React, the new ones are put after them.
  findNext(element2) {
    while (next_node && next_node !== element2 && !(unmoved ? unmoved.has(next_node) : this.isOwn(next_node))) next_node = next_node.nextSibling;
  }
  isOwn(node2) {
    if (node2.nodeType !== Node.TEXT_NODE) return node2[COMPONENT]?.[CORE].container === this;
    return (own_nodes ??= new Set(nodesOf(this.outlet))).has(node2);
  }
  // From the next node on, the ones that already are in the right order, and are not moved.
  findUnmoved() {
    const places2 = /* @__PURE__ */ new Map();
    for (let node2 = next_node, i = 0; node2; node2 = node2.nextSibling) places2.set(node2, i++);
    const nodes = nodesOf(this.outlet).filter((x) => places2.has(x));
    return new Set(longestIncreasing(nodes.map((x) => places2.get(x))).map((i) => nodes[i]));
  }
  arrangeCores(cores) {
    for (const core of cores) {
      if (core.element) {
        core.container = this;
        this.appendElement(core);
      } else if (core.outlet) this.arrangeCores(core.outlet);
    }
  }
  // note: override this to tailor function children like <Transition>{(state)=>{...}}</Transition>
  childFunctionHandler(func) {
    return func(this.state);
  }
};
Object.assign(ComponentCore.prototype, {
  state: void 0,
  is_updated: false,
  // its own state is changed
  has_new_state: false,
  // the same, but by a hook that may be set back to what it was. See hasNewState.
  must_render: false,
  // its code or the state of a component in it is changed, so it can't refuse to render
  must_pass: false,
  // the same, but only what is in it should be rendered. See markPath.
  must_arrange: false,
  // something in its element is added, removed or moved
  is_recovering: false,
  // it is rendering what replaces its crashed children
  is_refreshing: false,
  // its code is replaced
  is_crashed: false,
  is_hoisted: false,
  // its element is in the head of the page
  is_claimed: false,
  // its element is made by the server. See hydrate.jsx.
  server_part: void 0,
  // what the server has drawn in it, until it is taken over
  text: void 0
  // if there is only a text in its element. See textOf.
});
var OwnCore = class extends ComponentCore {
  // All of them that a usual component needs are declared, as the ones that are added later are slower, and need more memory.
  component;
  rendered;
  // what the cores in its outlet are made from
  element_props;
  // what is given to it in its last element, without the defaults
  state;
  next_state;
  is_updated = false;
  must_render = false;
  must_pass = false;
  has_new_state = false;
  hooks;
  // and these are only for the function components
  hook_kinds;
  hook_index;
  must_repeat;
  rendered_entity;
  scheduled_effects;
  constructor(component, props) {
    super(props);
    this.component = component;
  }
};
var ElementCore = class extends ComponentCore {
  applied_props;
  // what is written in the element
  applied_class;
  listeners;
  // the first one, see listenerOf
  must_arrange;
  placed_in;
  // the element that it was put into
  text;
  // It is its own component in the page, see COMPONENT. The others receive one that is only made when it is needed.
  get [CORE]() {
    return this;
  }
  get component() {
    return this.own_component ?? new HTMLComponent(this.entity, this.props, this);
  }
  // the scripts are on, as this is one of them
  get rendered() {
    return this.entity === "noscript" && !lilact_default.foreign.is_text ? void 0 : this.props.children;
  }
  // Without this, the element and its core keep each other until the browser looks through the whole memory
  stop() {
    if (this.element) this.element[COMPONENT] = void 0;
  }
  handleError() {
    return false;
  }
  // The same as the one of the components, without what they don't have
  apply(next_props = this.next_props ?? this.props, is_same = false) {
    const { outlet, is_updated, must_render, must_pass } = this;
    if (!pass || this.held_updates && outlet) return this.applyLater(next_props);
    const is_rendered = !(is_same && outlet && !is_updated && !must_render);
    if (!is_rendered && !must_pass) return;
    const undos = pass.undos.length, removals = pass.removals.length, changes = pass.changes.length, snapshots = pass.snapshots.length;
    if (outlet) {
      pass.undos.push(new SavedElement(this, is_updated, must_render, must_pass, outlet));
      if (is_updated) this.is_updated = false;
      if (must_render) this.must_render = false;
      if (must_pass) this.must_pass = false;
      if (this.next_props) this.next_props = void 0;
    }
    try {
      if (!is_rendered) return this.passOn();
      if (is_same) next_props = this.props;
      this.passContext();
      this.pass_id = pass.id;
      checkInnerHTML(next_props);
      if (!this.element) this.createElement(next_props);
      const { style } = next_props;
      if (style && typeof style === "object" && !style[CLONED_STYLE]) next_props.style = { ...style, [CLONED_STYLE]: true };
      this.change(updateProps, next_props);
      this.props = next_props;
      this.outlet = this.renderOutlet(this.rendered);
      source?.endElement(this);
      if (this.is_crashed) this.is_crashed = false;
      if (this.outlet.length) this.arrangeLater();
      if (this.ownRef() || this.applied_ref || !outlet && next_props.autoFocus) this.addLifecycle(outlet && {});
    } catch (e) {
      if (!this.isStopped(e, undos, removals, changes, snapshots)) throw e;
    }
  }
  ownRef() {
    return this.is_react ? this.given_ref : this.props.ref;
  }
  createElement(props) {
    const { entity, container } = this;
    const namespace = namespaceIn(container) ?? namespaces[entity];
    const document2 = documentOf(container);
    if (!namespace && isHoisted(entity, props)) this.is_hoisted = true;
    this.element = source?.takeElement(this, props) ?? (namespace ? document2.createElementNS(namespace, entity) : entity === "script" && this.is_react && !(props.async && props.src) ? createIdleScript(document2) : document2.createElement(entity));
    if (namespace && entity !== "foreignObject") this.namespace = namespace;
    this.element[COMPONENT] = this;
  }
};
function createIdleScript(document2) {
  const parent = document2.createElement("div");
  parent.innerHTML = "<script><\/script>";
  return parent.firstChild;
}
function hookSignature(entity) {
  if (!entity) return;
  const code = String(entity.render ?? entity).replace(/\/\*LILACTBLOCK.*?\*\/|traceBlock\(e,\d+\)|\[Lilact\.LOCATION\]:\[[^\]]*\]/g, "").replace(/\s+/g, " ");
  return [...code.matchAll(/(?:(\[[^\]=]*\]|\{[^}=]*\}|[\w$]+) ?= ?)?\b(?:[\w$]+\.)*(use[A-Z]\w*) ?\(/g)].map(({ 0: text, 1: target, 2: name, index }) => {
    const args = name === "useState" ? 0 : name === "useReducer" ? 1 : Infinity;
    return [target, name, ...argumentsAt(code, index + text.length).slice(args)].join();
  }).join(";");
}
function argumentsAt(code, begin) {
  const list = [];
  const tokens = /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|[()[\]{},]/g;
  let depth = 0, start = tokens.lastIndex = begin;
  for (let x; x = tokens.exec(code); ) {
    const is_end = /[)\]}]/.test(x[0]) && x[0].length === 1;
    if (!depth && (is_end || x[0] === ",")) {
      list.push(code.slice(start, x.index).trim());
      start = tokens.lastIndex;
      if (is_end) break;
    }
    if (is_end) depth--;
    else if (/^[([{]$/.test(x[0])) depth++;
  }
  return list;
}
function propsOf(element2, core) {
  if (!element2.$$typeof || typeof core.entity === "function" && !isClass(core.entity)) return element2.props;
  const { ref, ...props } = element2.props;
  core.given_ref = ref;
  return props;
}
function isUnchanged(core, element2) {
  if (typeof core.entity !== "function" || core.element_props !== element2.props || !core.outlet || is_reloading) return false;
  const { parent } = core;
  return !has_legacy_contexts || !parent.component?.context && !parent.component?.getChildContext;
}
var bubbling_events = { onfocus: "onfocusin", onfocuscapture: "onfocusin", onblur: "onfocusout", onblurcapture: "onfocusout" };
var isGiven = (x) => x !== void 0 && x !== null;
function selectOptions(select, value, is_default) {
  const values = new Set((Array.isArray(value) ? value : [value]).map(String));
  const options = [...select.options];
  if (select.multiple) {
    for (const x of options) if (x.selected !== values.has(x.value)) x.selected = !x.selected;
  } else {
    const option = options.find((x) => values.has(x.value)) ?? options.find((x) => !x.disabled);
    if (option) option.selected = true;
  }
  if (is_default) {
    for (const x of options) if (x.selected && values.has(x.value)) x.defaultSelected = true;
  }
}
function isTouched({ localName, type, value, defaultValue, checked, defaultChecked, multiple, options }) {
  if (localName === "select") {
    const defaults = [...options].filter((x) => x.defaultSelected);
    const first = defaults.length || multiple ? defaults : [...options].filter((x) => !x.disabled).slice(0, 1);
    return [...options].some((x) => x.selected !== first.includes(x));
  }
  if (type === "checkbox" || type === "radio") return checked !== defaultChecked;
  return value !== defaultValue && !(defaultValue === "" && ["color", "range"].includes(type));
}
function tellChange(element2) {
  const { value, checked, options } = element2;
  const selected = options && Array.from(options, (x) => x.selected);
  NATIVE_TIMERS.setTimeout(() => {
    if (selected) selected.forEach((x, i) => {
      if (options[i]) options[i].selected = x;
    });
    else {
      if (element2.checked !== checked) element2.checked = checked;
      if (element2.value !== value) element2.value = value;
    }
    for (const x of ["input", "change"]) element2.dispatchEvent(new Event(x, { bubbles: true }));
  }, 0);
}
var lower_cases = /* @__PURE__ */ new Map();
function lowerCase(name) {
  let result = lower_cases.get(name);
  if (result === void 0) lower_cases.set(name, result = name.toLowerCase());
  return result;
}
var are_classes_added = false;
function addClasses(core, classes) {
  core[CHILD_CLASS_ADDENDUM] = classes;
  are_classes_added = true;
}
function addedClasses(core) {
  if (!are_classes_added) return "";
  while (core && !core.element && core[CHILD_CLASS_ADDENDUM] === void 0) core = core.parent;
  return core?.[CHILD_CLASS_ADDENDUM] ?? "";
}
function forElements(cores, func) {
  for (const core of cores ?? []) {
    if (core.is_hoisted) continue;
    if (core.element && !core.portal) func(core);
    else forElements(core.outlet, func);
  }
}
function withDefaults(props, defaults) {
  if (!defaults) return props;
  props = { ...props };
  for (const x in defaults) if (props[x] === void 0) props[x] = defaults[x];
  return props;
}
var documentOf = (container) => container.element.ownerDocument ?? document;
function namespaceIn({ entity, namespace, element: element2 }) {
  if (typeof entity === "string" && entity !== ROOT_ENTITY) return namespace;
  if (element2.localName !== "foreignObject" && Object.values(namespaces).includes(element2.namespaceURI)) return element2.namespaceURI;
}
function isHoisted(entity, { itemProp, rel, href, onLoad, onError }) {
  if (isGiven(itemProp)) return false;
  return entity === "title" || entity === "meta" || entity === "link" && Boolean(rel && href) && rel !== "stylesheet" && !onLoad && !onError;
}
var withoutFragment = (outlet) => outlet?.entity === Fragment2 && outlet.key === null ? outlet.props.children : outlet;
var NOTHING2 = [];
var NO_HOOKS = [];
var places = [];
function placeIn(list, index) {
  if (index === -1) return "";
  return list === "" ? places[index] ??= `.${index}` : `${list}.${index}`;
}
function textOf(outlet) {
  if (Array.isArray(outlet)) {
    if (outlet.length !== 1) return;
    outlet = outlet[0];
  }
  const type = typeof outlet;
  if (type === "string" || type === "number" || type === "bigint") return String(outlet);
}
function writeText({ element: element2 }, text) {
  const node2 = element2.firstChild;
  if (node2?.nodeType === Node.TEXT_NODE && node2 === element2.lastChild) node2.data = text;
  else element2.textContent = text;
}
var updateProps = (core, props) => core.updateElementProps(props);
var writeNode = (core, text) => {
  core.element.data = text;
};
var takeElement = (core) => core.takeElement();
var takeSnapshot = (core, [props, state]) => {
  core.last_snapshot = core.component.getSnapshotBeforeUpdate(props, state);
};
var dropRef = (core) => core.updateRef(null);
var callCleanup = (x) => x.cleanup();
function nodesOf(cores, nodes = []) {
  for (const { element: element2, outlet } of cores) {
    if (element2) nodes.push(element2);
    else if (outlet) nodesOf(outlet, nodes);
  }
  return nodes;
}
function longestIncreasing(list) {
  const ends = [];
  const previous = [];
  list.forEach((x, i) => {
    let from2 = 0, to = ends.length;
    while (from2 < to) {
      const middle = from2 + to >> 1;
      if (list[ends[middle]] < x) from2 = middle + 1;
      else to = middle;
    }
    previous[i] = ends[from2 - 1];
    ends[from2] = i;
  });
  const result = [];
  for (let i = ends.at(-1); i !== void 0; i = previous[i]) result.push(i);
  return result;
}
var always_arranged = /* @__PURE__ */ new Set([ROOT_ENTITY, "select", "optgroup"]);
var arrange = (core) => {
  core.must_arrange = false;
  core.arrangeOutlet();
  if (core.entity === "select") core.writeSelect();
  else if (core.entity === "optgroup" && core.container.entity === "select" && isGiven(core.container.applied_props?.value)) core.container.writeSelect();
};
var dropCore = (parent, core) => {
  if (core instanceof ComponentCore) core.cleanup(true);
  else if (core.element) removeElement(core.element);
};
function attempt2({ promises, errors }, func, value) {
  try {
    const result = func(value);
    if (isThenable(result)) promises.push(result);
  } catch (e) {
    errors.push(e);
  }
}
async function finishCleanup({ promises, errors }) {
  for (const { status, reason } of await Promise.allSettled(promises)) if (status === "rejected") errors.push(reason);
  throwAll(errors);
}
function removeElement(element2) {
  is_moving = true;
  element2.parentNode?.removeChild(element2);
  is_moving = false;
}
function moveElement(parent, element2, next2) {
  const focused = document.activeElement;
  if (!element2.contains?.(focused)) return parent.insertBefore(element2, next2);
  const { selectionStart, selectionEnd, selectionDirection } = focused;
  is_moving = true;
  parent.insertBefore(element2, next2);
  focused.focus({ preventScroll: true });
  if (isGiven(selectionStart)) focused.setSelectionRange(selectionStart, selectionEnd, selectionDirection);
  is_moving = false;
}
function checkInnerHTML({ dangerouslySetInnerHTML: value, children }) {
  if (value === void 0 || value === null) return;
  if (typeof value !== "object" || !("__html" in value)) {
    throw new Error("dangerouslySetInnerHTML should be in the form of {__html: ...}.");
  }
  if ([children].flat(Infinity).some((x) => isGiven(x) && typeof x !== "boolean")) {
    throw new Error("dangerouslySetInnerHTML can not be used on an element that has children.");
  }
}
var TextCore = class {
  element;
  placed_in;
  parent;
  item_key;
  item_list;
  item_index;
  is_keyed;
  round;
  constructor(text) {
    this[TEXT] = text;
  }
};
var makeText = (text) => new TextCore(text);
var makeCore = (element2, parent) => element2 instanceof ComponentCore ? element2 : constructFunc(element2, parent);
function pickCore(picker, element2, list, index) {
  const { entity, key } = element2;
  const is_keyed = key !== void 0 && key !== null;
  const own_key = is_keyed ? key : (element2.$$typeof ? void 0 : element2.props?.key) ?? (typeof entity === "string" ? entity : getHotEntityToken(entity));
  const core = picker.pick(own_key, is_keyed, list, index, entity, is_reloading, makeCore, element2);
  if (!core.outlet || core.location) core.location = element2.props?.[LOCATION] ?? core.location;
  core.is_react = Boolean(element2.$$typeof);
  if (typeof entity === "object" && entity[MEMOIZED]) core[MEMOIZED] = entity;
  return core;
}
function describe(value) {
  if (value.$$typeof) return `an element of the type ${String(value.type)}. Its component may not be exported, or be imported by a wrong name`;
  const name = Object.getPrototypeOf(value)?.constructor?.name;
  return name && name !== "Object" ? `a ${name}` : `an object with these members: ${Object.keys(value).join(", ") || "none"}`;
}
function constructFunc(element2, parent) {
  const { props } = element2;
  const memoized = element2.entity?.[MEMOIZED] ? element2.entity : void 0;
  const entity = resolveHotEntity(element2.entity);
  let comp;
  if (typeof entity === "string") {
    const core2 = new ElementCore(props);
    core2.entity = entity;
    core2.parent = parent;
    return core2;
  }
  if (isClass(entity)) {
    const given = [withDefaults(propsOf(element2, { entity }), entity.defaultProps), entity.contextType && findContext(entity.contextType, parent)];
    comp = new entity(...given);
    if (!comp[CORE]) lilact_default.foreign.adoptComponent?.(comp, ...given);
    if (comp.getChildContext) has_legacy_contexts = true;
    const own = Object.getOwnPropertyDescriptor(comp, "state");
    if (own && !own.get && !own.set) {
      comp[CORE].state = comp.state;
      Object.defineProperty(comp, "state", {
        get() {
          return this[CORE].state;
        },
        set(value) {
          if (this[CORE].state !== void 0 && !this[CORE].is_react) {
            throw new Error("Assigning component state this way is not allowed.");
          }
          this[CORE].state = value;
        }
      });
    }
  } else if (typeof entity === "function") {
    comp = new Component(withDefaults(props, entity.defaultProps));
    comp[CORE].hooks = comp[CORE].hook_kinds = NO_HOOKS;
  } else {
    throw new Error(`Only elements, texts and lists of them can be drawn, but this is ${describe(element2)}.`);
  }
  const core = comp[CORE];
  core.entity = entity;
  core.parent = parent;
  if (memoized) core[MEMOIZED] = memoized;
  return core;
}
var wordsOf = (text) => text.trim().split(/\s+/);
var special_attributes = new Set(wordsOf(`
	classname ref lilact_jsx_loc children key defaultvalue defaultchecked suppresshydrationwarning
	suppresscontenteditablewarning
`));
var events_set = new Set([...target_events, ...wordsOf(`
	afterprint beforeprint beforeunload hashchange message offline online pagehide pageshow popstate storage unload blur
	change contextmenu focus input reset search select submit keydown keypress keyup click dblclick mousedown mousemove
	mouseout mouseover mouseup mousewheel wheel drag dragend dragenter dragleave dragover dragstart drop scroll copy cut
	paste cuechange pointerdown pointerup pointermove pointercancel pointerover pointerout pointerenter pointerleave
	gotpointercapture lostpointercapture mouseenter mouseleave auxclick touchstart touchmove touchend touchcancel
	animationstart animationiteration animationend animationcancel transitionrun transitionstart transitionend
	transitioncancel beforeinput compositionstart compositionupdate compositionend focusin focusout scrollend formdata
`)].map((x) => `on${x}`));
var capture_events_set = { ondoubleclickcapture: "ondblclick" };
for (const x of events_set) {
  capture_events_set[x + "capture"] = x;
}
var length_css_attributes_set = new Set(wordsOf(`
	width height minWidth minHeight maxWidth maxHeight top right bottom left margin marginTop marginRight marginBottom
	marginLeft padding paddingTop paddingRight paddingBottom paddingLeft borderWidth borderTopWidth borderRightWidth
	borderBottomWidth borderLeftWidth outlineWidth fontSize letterSpacing wordSpacing textIndent borderRadius
	borderTopLeftRadius borderTopRightRadius borderBottomLeftRadius borderBottomRightRadius columnGap rowGap gap
`));
var unitless_css_attributes = { ...unitlessKeys, gridArea: 1, lineClamp: 1 };
function ownClass(props) {
  const given = props?.className ?? props?.class;
  return isGiven(given) && typeof given !== "boolean" ? String(given) : void 0;
}
function writeStyle(style, name, value) {
  if (name.startsWith("--")) style.setProperty(name, value);
  else style[name] = isLength(name, value) ? value + "px" : value;
}
function isLength(name, value) {
  if (value === "" || !isFinite(value)) return false;
  if (length_css_attributes_set.has(name)) return true;
  return typeof value === "number" && !(name.replace(/^(Webkit|Moz|ms)(.)/, (_, prefix2, x) => x.toLowerCase()) in unitless_css_attributes);
}
var boolean_html_attributes_set = /* @__PURE__ */ new Set([
  "disabled",
  "readOnly",
  "required",
  "checked",
  "multiple",
  "selected",
  "hidden",
  "open",
  "loop",
  "muted",
  "controls",
  "playsInline"
]);
var true_or_false_attributes = new Set(wordsOf("contenteditable draggable spellcheck autoreverse externalresourcesrequired focusable preservealpha"));
var empty_attributes = new Set(wordsOf(`
	allowfullscreen async autoplay capture default defer disablepictureinpicture disableremoteplayback download
	formnovalidate inert itemscope nomodule novalidate reversed disabled readonly required hidden open loop controls
	playsinline
`));
var attribute_names = { htmlFor: "for", tabIndex: "tabindex", crossOrigin: "crossorigin" };
for (const name of wordsOf(`
	accept-charset http-equiv xlink:href xlink:title xml:lang xml:space xmlns:xlink accent-height alignment-baseline
	arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile
	color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family
	font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal
	glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end
	marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent
	shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray
	stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor
	text-decoration text-rendering transform-origin underline-position underline-thickness unicode-bidi unicode-range
	units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y
	word-spacing writing-mode x-height
`)) {
  attribute_names[name.replace(/[-:](.)/g, (_, x) => x.toUpperCase())] = name;
}

// .tmp/src/styles.jsx
var STAGES = ["evaluate", "render", "later"];
var evaluating = [];
var { cache: cache2 } = emotion_css_esm_exports;
function stageOf(module) {
  return evaluating.includes(module) ? "evaluate" : isRendering() ? "render" : "later";
}
function createGroup(replaced) {
  const sheet2 = new cache2.sheet.constructor({
    key: `${cache2.key}-global`,
    nonce: cache2.sheet.nonce,
    container: cache2.sheet.container,
    speedy: cache2.sheet.isSpeedy
  });
  sheet2.before = replaced?.sheet.tags[replaced.sheet.tags.length - 1]?.nextSibling ?? null;
  return { sheet: sheet2, inserted: {}, imports: /* @__PURE__ */ new Set() };
}
function currentGroup(module) {
  const groups = module.groups ??= {};
  const stage = stageOf(module);
  const previous = module.previous_groups?.[stage];
  if (!groups[stage] || groups[stage].is_old) {
    const old = groups[stage] ?? previous;
    groups[stage] = createGroup(old);
    if (old && !module.previous_groups) old.sheet.flush();
  }
  return groups[stage];
}
function addStyles(module, args) {
  const { sheet: sheet2, inserted } = currentGroup(module);
  const { sheet: main_sheet, inserted: main_inserted } = cache2;
  if (!sheet2.before?.isConnected) sheet2.before = main_sheet.tags[0] ?? null;
  cache2.sheet = sheet2;
  cache2.inserted = inserted;
  try {
    injectGlobal(...args);
  } finally {
    cache2.sheet = main_sheet;
    cache2.inserted = main_inserted;
  }
  setActive(module, !module.is_inactive);
}
function setActive(module, is_active) {
  module.is_inactive = !is_active;
  for (const stage of STAGES) {
    for (const tag of module.groups?.[stage]?.sheet.tags ?? []) {
      if (tag.sheet) tag.sheet.disabled = !is_active;
    }
  }
}
function refresh() {
  if (evaluating.length) return;
  const used = /* @__PURE__ */ new Set();
  const visit = (module) => {
    if (used.has(module)) return;
    used.add(module);
    for (const stage of STAGES) module.groups?.[stage]?.imports.forEach(visit);
  };
  const modules = Object.values(required_scripts);
  for (const module of modules) if (module.is_root) visit(module);
  for (const module of modules) {
    if (used.has(module) === Boolean(module.is_inactive)) setActive(module, used.has(module));
  }
}
function addImport(module, importer) {
  if (importer) {
    currentGroup(importer).imports.add(module);
  } else if (!module.is_root) {
    module.is_root = !Object.values(required_scripts).some((x) => STAGES.some((stage) => x.groups?.[stage]?.imports.has(module)));
  }
  refresh();
}
function beginModule(module) {
  module.previous_groups = module.groups ?? {};
  module.groups = {};
  evaluating.push(module);
}
function endEvaluation(module) {
  const index = evaluating.lastIndexOf(module);
  if (index !== -1) evaluating.splice(index, 1);
}
function endModule(module, is_successful) {
  endEvaluation(module);
  const { groups, previous_groups } = module;
  const removed = is_successful ? previous_groups : groups;
  module.previous_groups = void 0;
  if (!is_successful) module.groups = previous_groups;
  for (const stage of STAGES) {
    if (!removed[stage]) continue;
    if (is_successful && stage !== "evaluate" && !groups[stage]) {
      groups[stage] = previous_groups[stage];
      groups[stage].is_old = true;
    } else {
      removed[stage].sheet.flush();
    }
  }
  refresh();
}
function setStylesheet(module, css2) {
  module.code = String(css2);
  module.loaded = true;
  beginModule(module);
  addStyles(module, [module.code]);
  endModule(module, true);
}
function isStylesheet(path) {
  return /\.css(\?.*)?$/.test(path);
}
var emotions = /* @__PURE__ */ new WeakMap();
function emotionOf(module) {
  if (!module) return emotion;
  if (!emotions.has(module)) {
    const scoped = { ...emotion, injectGlobal: (...args) => addStyles(module, args) };
    scoped.default = scoped;
    emotions.set(module, scoped);
  }
  return emotions.get(module);
}
var emotion = {
  ...emotion_css_esm_exports,
  injectGlobal(...args) {
    const module = evaluating[evaluating.length - 1];
    if (module) addStyles(module, args);
    else injectGlobal(...args);
  },
  flush() {
    flush();
    for (const module of Object.values(required_scripts)) {
      for (const stage of STAGES) {
        const group = module.groups?.[stage];
        group?.sheet.flush();
        if (group) group.inserted = {};
      }
    }
  }
};
emotion.default = emotion;

// .tmp/src/transition.jsx
var transition_exports = {};
__export(transition_exports, {
  CSSTransition: () => CSSTransition,
  SwitchTransition: () => SwitchTransition,
  Transition: () => Transition,
  TransitionGroup: () => TransitionGroup
});
var UNMOUNTED = "unmounted";
var EXITED = "exited";
var ENTERING = "entering";
var ENTERED = "entered";
var EXITING = "exiting";
function Transition({
  in: inProp,
  timeout = lilact_default.defaultTransitionTimeout,
  mountOnEnter = false,
  unmountOnExit = false,
  appear = false,
  onEnter,
  onEntering,
  onEntered,
  onExit,
  onExiting,
  onExited,
  children,
  // this is underscored to prevent accidental setting by the user.
  // i added it to the Transition itself to simplify the implementation,
  // but the user should use CSSTransition itself.
  _classNames: classNames
}) {
  const core = this[CORE];
  const { enter = 0, exit = 0, appear: first = enter } = typeof timeout === "object" ? timeout ?? {} : { enter: timeout, exit: timeout };
  core.childFunctionHandler = (func) => func(core.mount_state);
  core.events = { onEnter, onEntering, onEntered, onExit, onExiting, onExited };
  if (!core.mount_state) {
    core.is_appearing = Boolean(inProp && appear);
    if (inProp) core.mount_state = appear ? EXITED : ENTERED;
    else core.mount_state = mountOnEnter || unmountOnExit ? UNMOUNTED : EXITED;
  }
  if (inProp && core.mount_state === UNMOUNTED) core.mount_state = EXITED;
  if (classNames) addClasses(core, classesOf(core, classNames));
  useEffect(() => () => clearTimeout(core.timer), []);
  useEffect(() => {
    const { mount_state: state } = core;
    const set = (state2, callback) => {
      core.mount_state = state2;
      if (classNames && state2 !== UNMOUNTED) setClasses(core, classesOf(core, classNames));
      this.forceUpdate(callback);
    };
    const start = (state2, last_state, name, first_class, duration, finish) => {
      const { is_appearing } = core;
      const call = (suffix) => core.events[name + suffix]?.(is_appearing);
      clearTimeout(core.timer);
      call("");
      if (classNames) setClasses(core, `${core[CHILD_CLASS_ADDENDUM] ?? ""} ${first_class ?? ""}`);
      forElements(core.outlet, (x) => x.element.scrollTop);
      set(state2, () => {
        call("ing");
        clearTimeout(core.timer);
        core.timer = setTimeout(() => set(last_state, () => {
          call("ed");
          finish?.();
        }), duration);
      });
    };
    if (inProp) {
      if (state === ENTERING || state === ENTERED) return;
      const { is_appearing } = core;
      start(ENTERING, ENTERED, "onEnter", is_appearing && classNames?.appear || classNames?.enter, is_appearing ? first : enter);
    } else {
      if (state === UNMOUNTED || state === EXITING || state === EXITED) return;
      core.is_appearing = false;
      start(EXITING, EXITED, "onExit", classNames?.exit, exit, () => {
        if (unmountOnExit && core.mount_state === EXITED) set(UNMOUNTED);
      });
    }
  }, [inProp, enter, exit]);
  return core.mount_state === UNMOUNTED ? null : children;
}
function classesOf({ mount_state: state, is_appearing }, names) {
  const type = state === ENTERING || state === ENTERED ? "enter" : "exit";
  const parts = state === ENTERING || state === EXITING ? ["", "Active"] : ["Done"];
  return parts.map((part) => type === "enter" && is_appearing && names[`appear${part}`] || names[type + part]).filter(Boolean).join(" ");
}
function setClasses(core, classes) {
  addClasses(core, classes);
  forElements(core.outlet, (x) => x.updateElementClass?.(x.applied_props));
}
function CSSTransition({
  in: inProp,
  timeout = lilact_default.defaultTransitionTimeout,
  classNames = "fade",
  mountOnEnter = false,
  unmountOnExit = false,
  appear = false,
  children,
  onEnter,
  onEntering,
  onEntered,
  onExit,
  onExiting,
  onExited
}) {
  if (typeof classNames === "string") {
    const prefix2 = classNames;
    classNames = {};
    for (const part of ["", "Active", "Done"]) {
      const nameOf = (type) => `${prefix2}-${type}${part && "-"}${part.toLowerCase()}`;
      classNames[`enter${part}`] = nameOf("enter");
      classNames[`exit${part}`] = nameOf("exit");
      classNames[`appear${part}`] = `${nameOf("enter")} ${nameOf("appear")}`;
    }
  }
  return createComponent(Transition, { "in": inProp, "timeout": timeout, "mountOnEnter": mountOnEnter, "unmountOnExit": unmountOnExit, "appear": appear, "onEnter": onEnter, "onEntering": onEntering, "onEntered": onEntered, "onExit": onExit, "onExiting": onExiting, "onExited": onExited, "_classNames": classNames }, children);
}
function SwitchTransition({
  children,
  activeKey,
  mode = "out-in",
  // "out-in" | "in-out"
  timeout = lilact_default.defaultTransitionTimeout,
  classNames = "switch",
  mountOnEnter = false,
  unmountOnExit = false,
  appear = false,
  // callbacks (optional)
  onExited,
  onEnter,
  onExiting,
  onEntered,
  ...csstProps
}) {
  const childArray = useMemo(() => Children.toArray(children), [children]);
  const [incomingKey, setIncomingKey] = useState(activeKey);
  const [exitingKey, setExitingKey] = useState(null);
  const [exitStarted, setExitStarted] = useState(false);
  const [enterAllowed, setEnterAllowed] = useState(true);
  if (incomingKey !== activeKey) {
    const isReturning = activeKey === exitingKey;
    setIncomingKey(activeKey);
    if (mode === "out-in") {
      if (isReturning) setExitingKey(null);
      else if (enterAllowed) setExitingKey(incomingKey);
      setEnterAllowed(isReturning);
      setExitStarted(!isReturning);
    } else {
      setExitingKey(incomingKey);
      setExitStarted(isReturning && !exitStarted);
    }
  }
  const handleExited = (key) => (...args) => {
    onExited?.(...args);
    if (key !== exitingKey) return;
    setExitingKey(null);
    setExitStarted(false);
    setEnterAllowed(true);
  };
  const handleEntered = (key) => (...args) => {
    onEntered?.(...args);
    if (mode === "in-out" && key === activeKey && exitingKey !== null) setExitStarted(true);
  };
  return createComponent("div", { "style": { position: "relative" } }, childArray.map((child, index) => {
    const key = isKeyed(child) ? keyOf(child) : index;
    const isIncoming = key === activeKey;
    const isOutgoing = key === exitingKey;
    const inProp = isIncoming ? enterAllowed : isOutgoing ? !exitStarted : false;
    return createComponent(CSSTransition, { "key": key, "in": inProp, "timeout": timeout, "classNames": classNames, "mountOnEnter": mountOnEnter, "unmountOnExit": unmountOnExit, "appear": appear, "onEnter": onEnter, "onExiting": onExiting, "onEntered": handleEntered(key), "onExited": handleExited(key), ...csstProps }, createComponent("div", { "style": { position: "absolute", inset: 0 } }, child));
  }));
}
function TransitionGroup({ children }) {
  return children;
}

// .tmp/src/redux.jsx
var redux_exports2 = {};
__export(redux_exports2, {
  Provider: () => Provider,
  combineReducers: () => combineReducers2,
  connect: () => connect2,
  useDispatch: () => useDispatch,
  useSelector: () => useSelector,
  useStore: () => useStore
});
var ReduxContext;
function Provider({ store, children }) {
  ReduxContext ??= createContext(null);
  return createComponent(ReduxContext.Provider, { "value": store }, children);
}
function useStore() {
  const store = useContext(ReduxContext);
  if (!store) {
    throw new Error("Could not find Redux store in context. <Provider> is missing.");
  }
  return store;
}
function useDispatch() {
  const store = useStore();
  return store.dispatch;
}
function useSelector(selector, equalityFn = (a, b) => a === b) {
  const store = useStore();
  const latest = useRef();
  const subscribe = useCallback((update) => store.subscribe(update), [store]);
  return useSyncExternalStore(subscribe, () => {
    const state = store.getState();
    const { current } = latest;
    if (current?.state === state && current.selector === selector) return current.value;
    let value = selector(state);
    if (current && equalityFn(current.value, value)) value = current.value;
    latest.current = { state, selector, value };
    return value;
  });
}
function connect2(mapStateToProps, mapDispatchToProps) {
  return function wrapWithConnect(WrappedComponent) {
    function ConnectedComponent(props) {
      const store = useStore();
      const { dispatch } = store;
      const needs_props = typeof mapDispatchToProps === "function" && mapDispatchToProps.length !== 1;
      const dispatchProps = useMemo(() => {
        if (typeof mapDispatchToProps === "function") return mapDispatchToProps(dispatch, props);
        if (!mapDispatchToProps) return { dispatch };
        return Object.fromEntries(Object.entries(mapDispatchToProps).map(([key, action]) => [key, (...args) => dispatch(action(...args))]));
      }, [dispatch, needs_props ? props : null]);
      const stateProps = mapStateToProps ? useSelector((state) => mapStateToProps(state, props), shallowEqual) : void 0;
      const drawn = useRef();
      const mergedProps = { ...props, ...stateProps, ...dispatchProps };
      if (!drawn.current || !isSameProps(drawn.current.props, mergedProps)) {
        drawn.current = { props: mergedProps, element: createComponent(WrappedComponent, { ...mergedProps }) };
      }
      return drawn.current.element;
    }
    return ConnectedComponent;
  };
}
function combineReducers2(reducers) {
  const reducerKeys = Object.keys(reducers);
  for (const key of reducerKeys) {
    if (typeof reducers[key] !== "function") {
      throw new Error(`combineReducers: reducer for key "${key}" is not a function`);
    }
  }
  return function rootReducer(state = {}, action) {
    let hasChanged = false;
    const nextState = {};
    for (const key of reducerKeys) {
      const reducer = reducers[key];
      const prevSlice = state[key];
      const nextSlice = reducer(prevSlice, action);
      nextState[key] = nextSlice;
      hasChanged = hasChanged || nextSlice !== prevSlice;
    }
    return hasChanged ? nextState : state;
  };
}

// .tmp/src/timers.jsx
var timers_exports = {};
__export(timers_exports, {
  animationFramePromise: () => animationFramePromise,
  clearInterval: () => clearInterval,
  clearTimeout: () => clearTimeout2,
  grabTimers: () => grabTimers,
  pauseTimers: () => pauseTimers,
  releaseTimers: () => releaseTimers,
  resetTimers: () => resetTimers,
  resumeTimers: () => resumeTimers,
  setInterval: () => setInterval,
  setTimeout: () => setTimeout2,
  timeoutPromise: () => timeoutPromise
});
var timer_pause_time;
var timer_list = [];
var timer_timeout;
var timer_timeout_due;
var FIRST_IDX = 2 ** 30;
var current_timer_idx = FIRST_IDX;
var time_now = () => timer_pause_time ?? Date.now();
function stop_native_timer() {
  NATIVE_TIMERS.clearTimeout(timer_timeout);
  timer_timeout = timer_timeout_due = void 0;
}
globalThis.NATIVE_TIMERS ??= {};
NATIVE_TIMERS.setTimeout ??= globalThis.setTimeout.bind(globalThis);
NATIVE_TIMERS.setInterval ??= globalThis.setInterval.bind(globalThis);
NATIVE_TIMERS.clearTimeout ??= globalThis.clearTimeout.bind(globalThis);
NATIVE_TIMERS.clearInterval ??= globalThis.clearInterval.bind(globalThis);
var all_timers = /* @__PURE__ */ new Map();
function get_bucket(target) {
  let left = 0;
  let right = timer_list.length - 1;
  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    const mid_value = timer_list[mid][DUE];
    if (mid_value === target) {
      return [mid, timer_list[mid]];
    }
    if (mid_value < target) {
      left = mid + 1;
    } else {
      right = mid - 1;
    }
  }
  const bucket = [];
  bucket[DUE] = target;
  timer_list.splice(left, 0, bucket);
  return [left, bucket];
}
function schedule_next_timer() {
  if (timer_pause_time !== void 0 || timer_list.length === 0) {
    return;
  }
  const due = timer_list[0][DUE];
  if (timer_timeout_due <= due) return;
  stop_native_timer();
  timer_timeout = NATIVE_TIMERS.setTimeout(run_timer, Math.max(0, due - Date.now()));
  timer_timeout_due = due;
}
function add_timer(timer2, is_repeat = false) {
  const [bucket_index, bucket] = get_bucket(timer2[DUE]);
  if (!is_repeat) {
    current_timer_idx += 1;
    timer2[IDX] = current_timer_idx;
    all_timers.set(timer2[IDX], timer2);
  }
  bucket.push(timer2);
  timer2.bucket = bucket;
  if (bucket_index === 0 && timer_pause_time === void 0) {
    schedule_next_timer();
  }
  return timer2[IDX];
}
function clear_timer(id, clear_native) {
  const timer2 = all_timers.get(id);
  if (timer2 === void 0) {
    if (!(id >= FIRST_IDX)) clear_native(id);
    return;
  }
  timer2[CLEARED] = true;
  all_timers.delete(id);
  const { bucket } = timer2;
  const place = bucket.indexOf(timer2);
  if (place !== -1) bucket.splice(place, 1);
  if (bucket.length === 0 && timer_list.includes(bucket)) timer_list.splice(timer_list.indexOf(bucket), 1);
}
function run_timer() {
  timer_timeout = timer_timeout_due = void 0;
  const now = Date.now();
  const due_buckets = [];
  while (timer_list.length > 0 && timer_list[0][DUE] - now <= 0) {
    due_buckets.push(timer_list.shift());
  }
  const due_timers = [];
  for (const bucket of due_buckets) {
    for (const timer2 of bucket) {
      due_timers.push(timer2);
    }
  }
  const errors = [];
  for (const timer2 of due_timers) {
    if (timer2[CLEARED] || all_timers.get(timer2[IDX]) !== timer2) {
      continue;
    }
    try {
      timer2[CALLBACK](...timer2[ARGS]);
    } catch (error2) {
      errors.push(error2);
    }
    if (timer2[CLEARED]) {
      continue;
    }
    if (all_timers.get(timer2[IDX]) !== timer2) {
      continue;
    }
    if (timer2[REPEAT]) {
      timer2[DUE] = Date.now() + timer2[INTERVAL];
      add_timer(timer2, true);
    } else {
      all_timers.delete(timer2[IDX]);
    }
  }
  schedule_next_timer();
  for (const error2 of errors) {
    NATIVE_TIMERS.setTimeout(() => {
      throw error2;
    }, 0);
  }
}
function resetTimers() {
  stop_native_timer();
  for (const timer2 of all_timers.values()) {
    timer2[CLEARED] = true;
  }
  timer_pause_time = void 0;
  timer_list = [];
  all_timers = /* @__PURE__ */ new Map();
}
function pauseTimers() {
  if (timer_pause_time !== void 0) {
    return;
  }
  stop_native_timer();
  timer_pause_time = Date.now();
}
function resumeTimers() {
  if (timer_pause_time === void 0) {
    return;
  }
  const elapsed = Date.now() - timer_pause_time;
  for (const bucket of timer_list) {
    bucket[DUE] += elapsed;
  }
  timer_pause_time = void 0;
  schedule_next_timer();
}
function setTimeout2(callback, delay = 0, ...args) {
  const milliseconds = Math.max(0, Number(delay) || 0);
  return add_timer({
    [CALLBACK]: callback,
    [INTERVAL]: milliseconds,
    [DUE]: time_now() + milliseconds,
    [REPEAT]: false,
    [CLEARED]: false,
    [ARGS]: args
  });
}
function setInterval(callback, interval = 0, ...args) {
  const milliseconds = Math.max(0, Number(interval) || 0);
  return add_timer({
    [CALLBACK]: callback,
    [INTERVAL]: milliseconds,
    [DUE]: time_now() + milliseconds,
    [REPEAT]: true,
    [CLEARED]: false,
    [ARGS]: args
  });
}
function clearTimeout2(id) {
  clear_timer(id, NATIVE_TIMERS.clearTimeout);
}
function clearInterval(id) {
  clear_timer(id, NATIVE_TIMERS.clearInterval);
}
function grabTimers() {
  globalThis.setTimeout = Lilact.setTimeout;
  globalThis.setInterval = Lilact.setInterval;
  globalThis.clearTimeout = Lilact.clearTimeout;
  globalThis.clearInterval = Lilact.clearInterval;
}
function releaseTimers() {
  globalThis.setTimeout = NATIVE_TIMERS.setTimeout;
  globalThis.setInterval = NATIVE_TIMERS.setInterval;
  globalThis.clearTimeout = NATIVE_TIMERS.clearTimeout;
  globalThis.clearInterval = NATIVE_TIMERS.clearInterval;
}
function timeoutPromise(duration = 0, timerSource = Lilact) {
  let id;
  let resolve_promise;
  let reject_promise;
  const promise = new Promise((resolve, reject) => {
    resolve_promise = resolve;
    reject_promise = reject;
    id = timerSource.setTimeout(() => {
      resolve();
    }, duration);
  });
  promise.proceed = () => {
    timerSource.clearTimeout(id);
    resolve_promise();
  };
  promise.cancel = () => {
    timerSource.clearTimeout(id);
    reject_promise();
  };
  return promise;
}
function animationFramePromise() {
  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      resolve();
    });
  });
}

// .tmp/src/router.jsx
var router_exports = {};
__export(router_exports, {
  HashRouter: () => HashRouter,
  Link: () => Link,
  NavLink: () => NavLink,
  Navigate: () => Navigate,
  Outlet: () => Outlet,
  Route: () => Route,
  Routes: () => Routes,
  useLocation: () => useLocation,
  useMatch: () => useMatch,
  useNavigate: () => useNavigate,
  useParams: () => useParams,
  useSearchParams: () => useSearchParams
});
var RouterContext = createContext(null);
var RouteContext = createContext({ params: {}, outlet: null, bases: [], pathname: "" });
var withSign = (sign, text) => text && text !== sign ? text.startsWith(sign) ? text : sign + text : "";
var createURL = (to) => typeof to === "string" ? to : (to.pathname || "") + withSign("?", to.search) + withSign("#", to.hash);
function resolveTo(to, { bases, pathname }, location2) {
  const url = createURL(to);
  const [, path, rest] = /^([^?#]*)([^]*)$/.exec(url);
  if (!path && rest && location2) return location2.pathname + rest;
  if (!path || path.startsWith("/")) return url;
  const parts = path.split("/");
  let level = bases.length - 1;
  while (parts[0] === "..") {
    parts.shift();
    level--;
  }
  const result = (level === bases.length - 1 ? pathname : bases[level] ?? "").split("/").filter(Boolean);
  for (const part of parts) {
    if (part === "..") result.pop();
    else if (part && part !== ".") result.push(part);
  }
  return "/" + result.join("/") + rest;
}
var escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function HashRouter({ children, basename = "" }) {
  const readLocation = () => {
    const raw = globalThis.window?.location.hash || "#/";
    const full = raw.slice(1);
    const baseRe = new RegExp("^" + escapeRegExp(basename) + "(?=[/?#]|$)");
    const withoutBase = full.replace(baseRe, "") || "/";
    const [pathAndSearch, hashPart] = withoutBase.split("#");
    const [path, search = ""] = pathAndSearch.split("?");
    return {
      pathname: path || "/",
      search: search ? "?" + search : "",
      hash: hashPart ? "#" + hashPart : "",
      state: globalThis.history?.state?.__state
    };
  };
  const [location2, setLocation] = useState(readLocation);
  useEffect(() => {
    const onChange = () => setLocation(readLocation());
    window.addEventListener("hashchange", onChange);
    window.addEventListener("popstate", onChange);
    onChange();
    return () => {
      window.removeEventListener("hashchange", onChange);
      window.removeEventListener("popstate", onChange);
    };
  }, [basename]);
  const navigate = useCallback((to, { replace: replace2 = false, state } = {}) => {
    if (typeof to === "number") {
      return new Promise((resolve) => {
        let done = false;
        const cleanup = (fn) => {
          if (done) return;
          done = true;
          window.removeEventListener("popstate", onPop);
          window.removeEventListener("hashchange", onHash);
          fn?.();
          resolve();
        };
        const onPop = () => cleanup(() => setLocation(readLocation()));
        const onHash = () => cleanup(() => setLocation(readLocation()));
        window.addEventListener("popstate", onPop, { once: true });
        window.addEventListener("hashchange", onHash, { once: true });
        setTimeout(() => cleanup(() => setLocation(readLocation())), 0);
        history.go(to);
      });
    }
    const url = createURL(to);
    const href = "#" + (basename + url);
    if (replace2) {
      history.replaceState({ __state: state }, "", href);
    } else {
      history.pushState({ __state: state }, "", href);
    }
    setLocation(readLocation());
  }, [basename]);
  return createComponent(RouterContext.Provider, { "value": { location: location2, navigate, basename } }, children);
}
function useLocation() {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error("useLocation must be used inside a Router");
  return ctx.location;
}
function useNavigate() {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error("useNavigate must be used inside a Router");
  const { navigate } = ctx;
  const latest = useRef();
  latest.current = [useContext(RouteContext), ctx.location];
  return useCallback((to, options) => navigate(typeof to === "number" ? to : resolveTo(to, ...latest.current), options), [navigate]);
}
function Navigate({ to, replace: replace2, state }) {
  const navigate = useNavigate();
  const url = createURL(to);
  useEffect(() => {
    navigate(url, { replace: replace2, state });
  }, [navigate, url, replace2, state]);
  return null;
}
function useSearchParams(initial) {
  const { search } = useLocation();
  const navigate = useNavigate();
  const { current } = useRef({ initial, isSet: false });
  const params = useMemo(() => {
    const params2 = createSearchParams(search);
    if (!current.isSet) {
      const defaults = createSearchParams(current.initial);
      for (const name of new Set(defaults.keys())) if (!params2.has(name)) for (const value of defaults.getAll(name)) params2.append(name, value);
    }
    return params2;
  }, [search]);
  current.params = params;
  const setParams = useCallback((next2, options) => {
    current.isSet = true;
    navigate("?" + createSearchParams(typeof next2 === "function" ? next2(new URLSearchParams(current.params)) : next2), options);
  }, [navigate]);
  return [params, setParams];
}
function createSearchParams(init = "") {
  const is_object = typeof init === "object" && !(init instanceof URLSearchParams) && !Array.isArray(init);
  return new URLSearchParams(is_object ? Object.entries(init).flatMap(([name, value]) => [value].flat().map((x) => [name, x])) : init);
}
function useMatch(pattern) {
  const { path, end = true } = typeof pattern === "string" ? { path: pattern } : pattern;
  return findMatch(path, useLocation().pathname, end);
}
function useParams() {
  const ctx = useContext(RouteContext);
  return ctx.params || {};
}
function Link({ to, replace: replace2 = false, state, onClick, target, download, className, style, children, ...rest }) {
  const navigate = useNavigate();
  const href = useHref(to);
  function handleClick(e) {
    if (onClick) onClick(e);
    if (e.defaultPrevented || e.button !== 0 || target && target !== "_self" || e.metaKey || e.altKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    navigate(to, { replace: replace2, state });
  }
  return createComponent("a", { "href": href, "onClick": handleClick, "target": target, "download": download, "className": className, "style": style, ...rest }, children);
}
function useHref(to) {
  const { basename = "", location: location2 } = useContext(RouterContext) ?? {};
  return "#" + basename + resolveTo(to, useContext(RouteContext), location2);
}
function normalizePath(p) {
  if (!p) return "/";
  return p.replace(/\/+$/, "") || "/";
}
function NavLink({
  to,
  end = false,
  activeClassName = "active",
  className,
  activeStyle,
  style,
  target,
  download,
  replace: replace2 = false,
  state,
  children,
  onClick,
  ...rest
}) {
  const navigate = useNavigate();
  const location2 = useLocation();
  const targetPath = resolveTo(to, useContext(RouteContext), location2).split(/[?#]/)[0];
  const currentPath = location2.pathname || "/";
  const [current, own] = [currentPath, targetPath].map(normalizePath);
  const isActive = current === own || !end && (current + "/").startsWith(own.replace(/\/$/, "") + "/");
  const resolvedClassName = typeof className === "function" ? className({ isActive }) : className;
  const finalClassName = [resolvedClassName, isActive ? activeClassName : null].filter(Boolean).join(" ") || void 0;
  const resolvedStyle = typeof style === "function" ? style({ isActive }) : style;
  const mergedStyle = isActive ? { ...resolvedStyle || {}, ...activeStyle || {} } : resolvedStyle;
  const href = useHref(to);
  function handleClick(e) {
    if (onClick) onClick(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.altKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    navigate(to, { replace: replace2, state });
  }
  return createComponent("a", { "href": href, "onClick": handleClick, "target": target, "download": download, "className": finalClassName, "style": mergedStyle, "aria-current": isActive ? "page" : void 0, ...rest }, typeof children === "function" ? children({ isActive }) : children);
}
function compilePath(pattern, end) {
  const paramNames = [];
  const regexSource = pattern.split("/").filter(Boolean).map((part, i, parts) => {
    if (part === "*" && i === parts.length - 1) return "(?:/(.*))?";
    if (part.startsWith(":")) {
      paramNames.push(part.slice(1));
      return "/([^/]+)";
    }
    return "/" + escapeRegExp(part);
  }).join("");
  return { regex: new RegExp(`^${regexSource}${end ? "/?$" : "(?=/|$)"}`), paramNames };
}
function listBranches(children, parents = [], paths = []) {
  const base = (paths.at(-1) ?? "").replace(/\/?\*$/, "");
  return Children.toArray(children).flatMap((route) => {
    if (!route.props) return [];
    if (route.entity === Fragment2) return listBranches(route.props.children, parents, paths);
    const { path, index, children: inner } = route.props;
    const routes = [...parents, route];
    const full = !path ? base : path.startsWith("/") ? path : `${base}/${path}`;
    const branches = inner ? listBranches(inner, routes, [...paths, full]) : [];
    if (path || index || !inner) {
      const matches_all = !path && !index && !parents.length;
      branches.push({ routes, paths: [...paths, matches_all ? "*" : full || "/"] });
    }
    return branches;
  });
}
function decode(text = "") {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
}
var decodePath = (path) => path.split("/").map((x) => decode(x).replaceAll("/", "%2F")).join("/");
function findMatch(path, pathname, end = true) {
  const { regex, paramNames } = compilePath(path, end);
  const m = regex.exec(pathname);
  if (!m) return null;
  const params = {};
  paramNames.forEach((n, i) => params[n] = decode(m[i + 1]));
  if (m.length > paramNames.length + 1) params["*"] = decode(m[paramNames.length + 1]);
  const [matched] = m, rest = path.endsWith("*") ? (m.at(-1) ?? "").length : 0;
  const base = matched.slice(0, matched.length - rest).replace(/\/+$/, "") || "/";
  return { params, pathname: decodePath(matched) || "/", pathnameBase: decodePath(base), pattern: { path, end } };
}
function scoreOf({ routes, paths }) {
  const parts = paths.at(-1).split("/").filter(Boolean);
  const score = parts.reduce((sum, part) => sum + (part === "*" ? -2 : part.startsWith(":") ? 3 : 10), parts.length + 1);
  return score + (routes.at(-1).props.index ? 2 : 0);
}
function basesOf(routes, pathname, base) {
  const parts = pathname.split("/").filter(Boolean);
  const start = base.split("/").filter(Boolean).length;
  let size = start;
  return routes.map(({ props: { path } }) => {
    if (!path) return null;
    const own = path.split("/").filter((x) => x && x !== "*").length;
    size = path.startsWith("/") ? start + own : size + own;
    const matched = "/" + parts.slice(0, size).join("/");
    return { base: matched, pathname: path.endsWith("*") || size === parts.length ? pathname : matched };
  });
}
function Route({ path, index, element: element2, children }) {
  return null;
}
function Outlet() {
  return useContext(RouteContext).outlet;
}
function Routes({ children }) {
  const location2 = useLocation();
  const parent = useContext(RouteContext);
  const base = (parent.bases.at(-1) ?? "").replace(/\/$/, "");
  const pathname = location2.pathname.slice(base.length) || "/";
  const branches = listBranches(children);
  branches.sort((a, b) => scoreOf(b) - scoreOf(a));
  for (const { routes, paths } of branches) {
    const matches = paths.map((path) => findMatch(path, pathname)?.params);
    if (!matches.at(-1)) continue;
    const params = Object.assign({}, parent.params, ...matches);
    const own = basesOf(routes, location2.pathname, base);
    return routes.reduceRight((outlet, { props: { element: element2 } }, i) => {
      const matched = own.slice(0, i + 1).filter(Boolean);
      const bases = [...parent.bases, ...matched.map((x) => x.base)];
      return createComponent(RouteContext.Provider, { "value": { params, outlet, bases, pathname: (matched.at(-1) ?? parent).pathname } }, element2 ?? outlet);
    }, null);
  }
  return null;
}

// .tmp/src/accessories.jsx
var accessories_exports = {};
__export(accessories_exports, {
  DragHandle: () => DragHandle,
  ErrorBoundary: () => ErrorBoundary,
  Spinner: () => Spinner,
  SplitPane: () => SplitPane,
  Suspense: () => Suspense
});
function Spinner({
  size = 48,
  className,
  style,
  color = "currentColor",
  strokeWidth = 3,
  "aria-label": ariaLabel = "Loading"
}) {
  const s = Math.max(1, size) + "px";
  return createComponent("div", { "className": className, "style": {
    width: "100%",
    height: "100%",
    display: "grid",
    placeItems: "center",
    ...style
  }, "aria-label": ariaLabel, "role": "status" }, createComponent("div", { "style": {
    width: s,
    height: s,
    borderRadius: "50%",
    border: `${strokeWidth}px solid rgba(0,0,0,0.15)`,
    borderTopColor: color,
    animation: "ddSpinnerSpin 0.9s linear infinite",
    boxSizing: "border-box"
  } }), createComponent("style", {}, `
				@keyframes ddSpinnerSpin { to { transform: rotate(360deg); } }
			`));
}
var ErrorBoundary = class extends Component {
  displayName = "ErrorBoundary";
  state = { hasError: false, error: null };
  static getDerivedStateFromError(error2) {
    return { hasError: true, error: error2 };
  }
  componentDidCatch(error2, info) {
    const { onError } = this.props;
    try {
      if (onError) onError(error2, info);
    } catch (e) {
      console.error("onError threw", e);
    }
  }
  componentDidUpdate({ resetKeys }, { hasError }) {
    if (hasError && this.state.hasError && !shallowEqual(resetKeys ?? [], this.props.resetKeys ?? [])) this.reset();
  }
  reset = () => this.setState({ hasError: false, error: null });
  render() {
    const { Fallback, fallback, children } = this.props;
    if (!this.state.hasError) return children;
    if (Fallback) return createComponent(Fallback, { "error": this.state.error, "reset": this.reset });
    if (fallback === void 0) throw this.state.error;
    return fallback;
  }
};
var Suspense = class extends Component {
  displayName = "Suspense";
  /** @ignore */
  static catchesPromises = true;
  static defaultProps = { minDelay: 200, minShowTime: 300 };
  constructor(props) {
    super(props);
    this.state = { showingFallback: false };
    this._pending = /* @__PURE__ */ new Set();
    this._delayTimer = null;
    this._minShowTimer = null;
    this._fallbackShownAt = 0;
  }
  /** @ignore */
  static getDerivedStateFromError(error2) {
    if (isThenable(error2)) {
      return null;
    }
    throw error2;
  }
  /** @ignore */
  componentDidCatch(error2, info) {
    if (!isThenable(error2)) return;
    this._attachPromise(error2);
  }
  /** @ignore */
  componentWillUnmount() {
    this._clearTimers();
    this._pending.clear();
  }
  /** @ignore */
  _clearTimers() {
    if (this._delayTimer) {
      clearTimeout(this._delayTimer);
      this._delayTimer = null;
    }
    if (this._minShowTimer) {
      clearTimeout(this._minShowTimer);
      this._minShowTimer = null;
    }
  }
  /** @ignore */
  _attachPromise(promise) {
    if (this._pending.has(promise)) return;
    this._pending.add(promise);
    if (this._pending.size === 1) {
      const delay = Math.max(0, this.props.minDelay);
      const show = () => {
        this._delayTimer = null;
        this._fallbackShownAt = Date.now();
        this.setState({ showingFallback: true });
      };
      if (delay) this._delayTimer = setTimeout(show, delay);
      else {
        const own = this._delayTimer = {};
        Promise.resolve().then(() => {
        }).then(() => {
          if (this._delayTimer !== own) return;
          show();
          flushUpdates();
        });
      }
    }
    const onSettled = () => {
      if (this._pending.has(promise)) {
        this._pending.delete(promise);
      }
      if (this._pending.size === 0) {
        if (this._delayTimer) {
          clearTimeout(this._delayTimer);
          this._delayTimer = null;
          this.setState({ showingFallback: false });
          return;
        }
        const elapsed = Date.now() - (this._fallbackShownAt || 0);
        const remaining = Math.max(0, this.props.minShowTime - elapsed);
        if (remaining === 0) {
          this.setState({ showingFallback: false });
        } else {
          if (this._minShowTimer) {
            clearTimeout(this._minShowTimer);
            this._minShowTimer = null;
          }
          this._minShowTimer = setTimeout(() => {
            this._minShowTimer = null;
            this.setState({ showingFallback: false });
          }, remaining);
        }
      }
    };
    promise.then(onSettled, onSettled);
  }
  /** @ignore */
  render() {
    const { showingFallback } = this.state;
    if (this.is_given_up) return createComponent(Fragment, {}, createComponent(Fragment, {}), createComponent(Fragment, {}, this.props.fallback));
    return createComponent(Fragment, {}, createComponent(Activity, { "mode": showingFallback ? "hidden" : "visible", "suspense": this }, this.props.children), showingFallback && createComponent(Fragment, {}, this.props.fallback));
  }
};
function DragHandle({
  onDelta,
  onStart,
  onEnd,
  style,
  className,
  children,
  data
}) {
  const activePointerIdRef = useRef(null);
  const startClientXRef = useRef(0);
  const startClientYRef = useRef(0);
  const lastClientXRef = useRef(0);
  const lastClientYRef = useRef(0);
  const draggingRef = useRef(false);
  const [isDragging, setIsDragging] = useState(false);
  const resetDrag = useCallback(() => {
    activePointerIdRef.current = null;
    draggingRef.current = false;
    startClientXRef.current = 0;
    startClientYRef.current = 0;
    lastClientXRef.current = 0;
    lastClientYRef.current = 0;
    setIsDragging(false);
  }, []);
  const computeDeltaFromStart = useCallback((clientX, clientY) => {
    const dx = clientX - startClientXRef.current;
    const dy = clientY - startClientYRef.current;
    return { dx, dy };
  }, []);
  const endDrag = useCallback((reason = "up") => {
    if (!draggingRef.current) return;
    onEnd?.(reason, data);
    resetDrag();
  }, [onEnd, data, resetDrag]);
  const onPointerDown = useCallback((e) => {
    if (e.button != null && e.button !== 0) return;
    draggingRef.current = true;
    activePointerIdRef.current = e.pointerId;
    startClientXRef.current = e.clientX;
    startClientYRef.current = e.clientY;
    lastClientXRef.current = e.clientX;
    lastClientYRef.current = e.clientY;
    setIsDragging(true);
    onStart?.(data);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
    }
  }, [onStart, data]);
  const onPointerMove = useCallback((e) => {
    if (!draggingRef.current) return;
    if (activePointerIdRef.current !== e.pointerId) return;
    const { dx, dy } = computeDeltaFromStart(e.clientX, e.clientY);
    onDelta?.(dx, dy, data);
    lastClientXRef.current = e.clientX;
    lastClientYRef.current = e.clientY;
  }, [computeDeltaFromStart, onDelta, data]);
  const onPointerUp = useCallback((e) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    endDrag("up");
  }, [endDrag]);
  const onPointerCancel = useCallback((e) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    endDrag("cancel");
  }, [endDrag]);
  return createComponent("div", { "role": "button", "tabIndex": 0, "style": { ...style, touchAction: "none" }, "className": cx(className, isDragging && "dragging"), "onPointerDown": onPointerDown, "onPointerMove": onPointerMove, "onPointerUp": onPointerUp, "onPointerCancel": onPointerCancel }, children);
}
var SplitPane = forwardRef(function SplitPane2({
  mode = "horizontal",
  position: position2,
  defaultPosition = 0.5,
  min = 0.1,
  max = 0.9,
  splitterSize = 8,
  onSizeChange,
  resizePolicy = "proportional",
  style,
  className,
  firstPaneStyle,
  secondPaneStyle,
  splitterStyle,
  splitterChild,
  children
}, ref) {
  const containerRef = useRef(null);
  const sizeRef = useRef({ w: 0, h: 0 });
  const [, setDrawnSize] = useState(null);
  const [internalMode, setInternalMode] = useState(mode === "vertical" ? "vertical" : "horizontal");
  const internalModeRef = useRef(internalMode);
  const [internalPos, setInternalPos] = useState(defaultPosition);
  const internalPosRef = useRef(internalPos);
  const effectivePosRef = useRef(void 0);
  const resizePolicyRef = useRef(resizePolicy);
  useEffect(() => {
    resizePolicyRef.current = resizePolicy;
  }, [resizePolicy]);
  internalModeRef.current = internalMode;
  useEffect(() => {
    internalPosRef.current = internalPos;
  }, [internalPos]);
  useLayoutEffect(() => {
    setInternalMode(mode === "vertical" ? "vertical" : "horizontal");
  }, [mode]);
  const clampWithSize = (v, modeNow, w2, h2) => {
    const size = modeNow === "vertical" ? h2 : w2;
    return clamp(v, min, max, size, splitterSize);
  };
  const posResolved = useMemo(() => {
    const raw = position2 == null ? internalPos : position2;
    const { w: w2, h: h2 } = sizeRef.current;
    const hasSize = mode === "vertical" ? h2 > 0 : w2 > 0;
    if (!hasSize) return raw;
    return clampWithSize(raw, internalModeRef.current, w2, h2);
  }, [position2, internalPos, min, max, splitterSize, mode]);
  useEffect(() => {
    effectivePosRef.current = posResolved;
  }, [posResolved]);
  const setPosition = (next2) => {
    const modeNow = internalModeRef.current;
    const { w: w2, h: h2 } = sizeRef.current;
    if (modeNow === "vertical" ? h2 <= 0 : w2 <= 0) {
      if (position2 == null) setInternalPos(next2);
      onSizeChange?.(next2);
      return;
    }
    const clamped = clampWithSize(next2, modeNow, w2, h2);
    if (position2 == null) setInternalPos(clamped);
    effectivePosRef.current = clamped;
    onSizeChange?.(clamped);
  };
  useImperativeHandle(ref, () => ({
    setPosition,
    setMode: (nextMode) => setInternalMode(nextMode === "vertical" ? "vertical" : "horizontal"),
    getPosition: () => effectivePosRef.current ?? posResolved,
    getMode: () => internalModeRef.current
  }));
  const didInitRef = useRef(false);
  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const rect = el.getBoundingClientRect();
      const prev2 = sizeRef.current;
      const nextSize = { w: rect.width, h: rect.height };
      sizeRef.current = nextSize;
      if (resizePolicyRef.current !== "proportional" && (prev2.w !== nextSize.w || prev2.h !== nextSize.h)) setDrawnSize(nextSize);
      const modeNow = internalModeRef.current;
      const hadSize = modeNow === "vertical" ? prev2.h > 0 : prev2.w > 0;
      const hasSizeNow = modeNow === "vertical" ? nextSize.h > 0 : nextSize.w > 0;
      if (!didInitRef.current && hasSizeNow) {
        didInitRef.current = true;
        const raw = position2 == null ? internalPosRef.current : position2;
        const clamped = clampWithSize(raw, modeNow, nextSize.w, nextSize.h);
        if (position2 == null) setInternalPos(clamped);
        effectivePosRef.current = clamped;
        onSizeChange?.(clamped);
        return;
      }
      if (!hadSize || !hasSizeNow) return;
      const p2 = effectivePosRef.current ?? posResolved;
      const rp = resizePolicyRef.current;
      const s = splitterSize;
      if (rp === "fixFirst") {
        if (modeNow === "vertical") {
          const availOld = prev2.h - s;
          const availNew = nextSize.h - s;
          if (availOld > 0 && availNew > 0) {
            const firstPx = p2 * availOld;
            const nextP = firstPx / availNew;
            if (Math.abs(nextP - p2) > EPS) setPosition(nextP);
          }
        } else {
          const availOld = prev2.w - s;
          const availNew = nextSize.w - s;
          if (availOld > 0 && availNew > 0) {
            const firstPx = p2 * availOld;
            const nextP = firstPx / availNew;
            if (Math.abs(nextP - p2) > EPS) setPosition(nextP);
          }
        }
      } else if (rp === "fixSecond") {
        if (modeNow === "vertical") {
          const availOld = prev2.h - s;
          const availNew = nextSize.h - s;
          if (availOld > 0 && availNew > 0) {
            const secondPx = (1 - p2) * availOld;
            const nextP = 1 - secondPx / availNew;
            if (Math.abs(nextP - p2) > EPS) setPosition(nextP);
          }
        } else {
          const availOld = prev2.w - s;
          const availNew = nextSize.w - s;
          if (availOld > 0 && availNew > 0) {
            const secondPx = (1 - p2) * availOld;
            const nextP = 1 - secondPx / availNew;
            if (Math.abs(nextP - p2) > EPS) setPosition(nextP);
          }
        }
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [min, max, splitterSize, onSizeChange, position2]);
  const startPosRef = useRef(posResolved);
  const [dragging, setDragging] = useState(false);
  useEffect(() => {
    if (!dragging) startPosRef.current = posResolved;
  }, [posResolved, dragging]);
  const handleStart = () => {
    setDragging(true);
    startPosRef.current = effectivePosRef.current ?? posResolved;
  };
  const handleDelta = (x, y) => {
    const modeNow = internalModeRef.current;
    const { w: w2, h: h2 } = sizeRef.current;
    if (modeNow === "horizontal") {
      const denom = w2 > 0 ? w2 : 1;
      setPosition(startPosRef.current + x / denom);
    } else {
      const denom = h2 > 0 ? h2 : 1;
      setPosition(startPosRef.current + y / denom);
    }
  };
  const handleEnd = () => setDragging(false);
  const arr = Children.toArray(children);
  const firstChild = arr[0];
  const secondChild = arr[1];
  const p = posResolved;
  const { w, h } = sizeRef.current;
  const drawnPolicy = (internalMode === "vertical" ? h : w) > 0 ? resizePolicy : "proportional";
  const computedPane1Style = {
    position: "absolute",
    top: 0,
    left: 0,
    overflow: "auto",
    ...firstPaneStyle || {}
  };
  const computedPane2Style = {
    position: "absolute",
    bottom: 0,
    right: 0,
    overflow: "auto",
    ...secondPaneStyle || {}
  };
  const computedSplitterStyle = {
    background: "rgba(127,127,127,0.3)",
    // on light and dark pages
    boxShadow: "inset 0 0 2px rgba(127,127,127,0.6)",
    zIndex: 1e6,
    position: "absolute",
    cursor: internalMode === "horizontal" ? "col-resize" : "row-resize",
    touchAction: "none",
    pointerEvents: "auto",
    ...splitterStyle || {}
  };
  if (internalMode === "horizontal") {
    computedPane1Style.bottom = 0;
    computedPane2Style.top = 0;
    if (drawnPolicy === "fixFirst") {
      const ww = w - splitterSize;
      const pane1W = ww > 0 ? p * ww : 0;
      computedPane1Style.width = pane1W;
      computedPane2Style.left = pane1W + splitterSize;
      Object.assign(computedSplitterStyle, {
        top: 0,
        bottom: 0,
        left: pane1W,
        width: splitterSize
      });
    } else if (drawnPolicy === "fixSecond") {
      const ww = w - splitterSize;
      const pane2W = ww > 0 ? (1 - p) * ww : 0;
      computedPane2Style.width = pane2W;
      computedPane1Style.right = pane2W + splitterSize;
      Object.assign(computedSplitterStyle, {
        top: 0,
        bottom: 0,
        right: pane2W,
        width: splitterSize
      });
    } else {
      computedPane1Style.width = `calc(${p} * (100% - ${splitterSize}px))`;
      computedPane2Style.left = `calc(${p} * (100% - ${splitterSize}px) + ${splitterSize}px)`;
      Object.assign(computedSplitterStyle, {
        top: 0,
        bottom: 0,
        left: `calc(${p} * (100% - ${splitterSize}px))`,
        width: splitterSize
      });
    }
  } else {
    computedPane1Style.right = 0;
    computedPane2Style.left = 0;
    if (drawnPolicy === "fixFirst") {
      const hh = h - splitterSize;
      const pane1H = hh > 0 ? p * hh : 0;
      computedPane1Style.height = pane1H;
      computedPane2Style.top = pane1H + splitterSize;
      Object.assign(computedSplitterStyle, {
        left: 0,
        right: 0,
        top: pane1H,
        height: splitterSize
      });
    } else if (drawnPolicy === "fixSecond") {
      const hh = h - splitterSize;
      const pane2H = hh > 0 ? (1 - p) * hh : 0;
      computedPane2Style.height = pane2H;
      computedPane1Style.bottom = pane2H + splitterSize;
      Object.assign(computedSplitterStyle, {
        left: 0,
        right: 0,
        bottom: pane2H,
        height: splitterSize
      });
    } else {
      computedPane1Style.height = `calc(${p} * (100% - ${splitterSize}px))`;
      computedPane2Style.top = `calc(${p} * (100% - ${splitterSize}px) + ${splitterSize}px)`;
      Object.assign(computedSplitterStyle, {
        left: 0,
        right: 0,
        top: computedPane1Style.height,
        height: splitterSize
      });
    }
  }
  return createComponent("div", { "ref": containerRef, "className": cx(className, dragging && "dragging"), "style": {
    position: "relative",
    width: "100%",
    height: "100%",
    overflow: "hidden",
    ...style || {}
  } }, createComponent("div", { "style": computedPane1Style }, firstChild), createComponent("div", { "style": computedPane2Style }, secondChild), createComponent(DragHandle, { "key": internalMode, "onStart": handleStart, "onDelta": handleDelta, "onEnd": handleEnd, "style": computedSplitterStyle, "className": "splitter" }, splitterChild));
});
var EPS = 1e-6;
var clamp = function(v, min, max, size, splitterSize) {
  let _min = min;
  let _max = max;
  if (typeof _min === "function") {
    if (size > 0) _min = _min(size, splitterSize);
    else _min = 0;
  }
  if (typeof _max === "function") {
    if (size > 0) _max = _max(size, splitterSize);
    else _max = 1;
  }
  _min = Math.max(0, Math.min(_min, 1));
  _max = Math.max(0, Math.min(_max, 1));
  return Math.max(_min, Math.min(_max, v));
};

// .tmp/src/lilact.jsx
var Lilact2 = {
  VERSION: "1.7.1",
  // it is replaced by the one of package.json, see build.mjs
  // Configuration
  // Shows the errors that are not caught in a dialog, and checks the PropTypes and the types of TypeScript. It can be changed at any time. It is on
  // from the beginning if the script is loaded like lilact.min.js?debug, or globalThis.LILACT_DEBUG is set before it.
  debug: Boolean(globalThis.LILACT_DEBUG ?? /[?&]debug(=true|=1)?(&|#|$)/.test(import.meta.url)),
  // These can be set before anything is rendered, and can be changed later too.
  defaultTransitionTimeout: 300,
  defaultIsEqual: Object.is,
  // Units
  ...misc_exports,
  ...run_exports,
  ...components_exports,
  ...hooks_exports,
  ...transition_exports,
  ...redux_exports2,
  ...timers_exports,
  ...events_exports,
  ...errors_exports,
  ...symbols_exports,
  ...router_exports,
  ...accessories_exports,
  transpileJSX,
  transpilerConfig,
  checkTypes: checkTypes2,
  typeErrorHandler,
  inspection,
  // Dependencies
  PropTypes,
  redux: redux_exports,
  emotion
};
for (const [name, value] of Object.entries({ ...misc_exports, ...router_exports, ...accessories_exports, ...transition_exports, ...redux_exports2 })) {
  if (typeof value === "function" && /^[A-Z]/.test(name)) value.displayName = name;
}
Lilact2.default = Lilact2;
Object.defineProperty(Lilact2, "current_component", { enumerable: true, get: () => current_core ? [current_core] : [] });
var lilact_default = Lilact2;
Lilact2.importObjectPaths = {
  "lilact": Lilact2,
  "@emotion/css": Lilact2.emotion,
  "redux": { ...redux_exports, default: redux_exports }
};
globalThis.Lilact = Lilact2;
globalThis.window?.addEventListener("keydown", (event) => {
  if (!Lilact2.debug || event.code !== "KeyL" || !event.ctrlKey || !event.shiftKey || event.altKey || event.metaKey) return;
  event.preventDefault();
  toggleInspector().catch((error2) => console.warn(error2.message));
});
if (Lilact2.debug) reopenInspector();
globalThis.createComponent = Lilact2.createComponent;
globalThis.Fragment = Lilact2.Fragment;
globalThis.require = Lilact2.require;
document.addEventListener("DOMContentLoaded", () => {
  Lilact2.grabTimers();
  if (Lilact2.debug) {
    console.info(`Lilact (Version: ${Lilact2.VERSION}) - Debug Mode`);
    console.info(`Copyright(C) 2024-2026 Arash Kazemi <contact.arash.kazemi@gmail.com>`);
    console.info("Ctrl+Shift+L opens the inspector: the components, what they have, and why they were drawn.");
  }
  Lilact2.runScripts().catch((error2) => {
    if (!Lilact2.debug) throw error2;
    Lilact2.globalErrorHandler(error2);
  });
});
for (const type of ["error", "unhandledrejection"]) {
  globalThis.window?.addEventListener(type, (e) => {
    if (Lilact2.debug) Lilact2.globalErrorHandler(e);
  });
}
export {
  ARGS,
  Activity,
  CALLBACK,
  CHILD_CLASS_ADDENDUM,
  CLEARED,
  CLONED_STYLE,
  COMPONENT,
  CORE,
  CSSTransition,
  Children,
  Component,
  DUE,
  DragHandle,
  ErrorBoundary,
  Fragment2 as Fragment,
  HOOKS_CHANGED,
  HTMLComponent,
  HashRouter,
  IDX,
  INTERVAL,
  LAZY,
  LOCATION,
  Lilact2 as Lilact,
  Link,
  MEMOIZED,
  NavLink,
  Navigate,
  Outlet,
  Portal,
  Profiler,
  PropTypes,
  Provider,
  PureComponent,
  REPEAT,
  RootComponent,
  Route,
  Routes,
  Spinner,
  SplitPane,
  StrictMode,
  Suspense,
  SwitchTransition,
  SyntheticEvent,
  TEXT,
  Transition,
  TransitionGroup,
  act,
  addUrgentEvents,
  addWrappedEventListener,
  animationFramePromise,
  asError,
  blocksInfo,
  changeListener,
  checkTypes2 as checkTypes,
  clearInterval,
  clearTimeout2 as clearTimeout,
  cloneComponent,
  cloneElement,
  combineReducers2 as combineReducers,
  connect2 as connect,
  createComponent2 as createComponent,
  createContext,
  createCore,
  createElement,
  createPortal,
  createRef,
  createRoot,
  createSyntheticEvent,
  current_component,
  deepEqual,
  lilact_default as default,
  effect_timeout,
  emotion,
  endChange,
  error,
  escapeHtml,
  eval_num,
  findContext,
  findDOMNode,
  flushSync,
  flushUpdates,
  foreign,
  forgetScript,
  forwardRef,
  getComponentUnderPointer,
  globalErrorHandler,
  grabTimers,
  hydrateRoot,
  id_num,
  importModule,
  insertion_effects,
  isAsync,
  isBeforeChange,
  isClass,
  isEmpty,
  isError2 as isError,
  isKeyed,
  isSameProps,
  isThenable,
  isTracedByBlock,
  isValidComponent,
  isValidElement,
  joinPaths,
  keyOf,
  layout_effects,
  lazy,
  locateSyntaxError,
  memo,
  openInspector,
  passive_effects,
  pauseTimers,
  pauseUpdates,
  processEffects,
  readContext,
  redux_exports as redux,
  registerScript,
  releaseSyntheticEvent,
  releaseTimers,
  render,
  reopenInspector,
  require2 as require,
  required_scripts,
  resetTimers,
  resumeTimers,
  resumeUpdates,
  roots,
  run,
  runPassiveEffects,
  runScripts,
  runTransition,
  scanBlockLabels,
  setInterval,
  setTimeout2 as setTimeout,
  shallowEqual,
  showDialog,
  sourceOf,
  startTransition,
  timeoutPromise,
  toBool,
  toggleInspector,
  traceBlock,
  traceError,
  transpileJSX,
  transpilerConfig,
  typeErrorHandler,
  update_cbs,
  update_interval_margin,
  update_set,
  update_timeout,
  use,
  useActionState,
  useCallback,
  useContext,
  useDebugValue,
  useDeferredValue,
  useDispatch,
  useEffect,
  useEffectEvent,
  useFormStatus,
  useHook,
  useId,
  useImperativeHandle,
  useInsertionEffect,
  useLayoutEffect,
  useLocalStorage,
  useLocation,
  useMatch,
  useMemo,
  useNavigate,
  useOptimistic,
  useParams,
  useReducer,
  useRef,
  useSearchParams,
  useSelector,
  useState,
  useStore,
  useSyncExternalStore,
  useTransition,
  wrapListener
};
//# sourceMappingURL=lilact.js.map
