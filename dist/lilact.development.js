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
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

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
  for (let i2 = 0; i2 < reducerKeys.length; i2++) {
    const key = reducerKeys[i2];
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
    for (let i2 = 0; i2 < finalReducerKeys.length; i2++) {
      const key = finalReducerKeys[i2];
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
  return funcs.reduce((a, b2) => (...args) => a(b2(...args)));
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
  for (var i2 = 0; i2 < document.styleSheets.length; i2++) {
    if (document.styleSheets[i2].ownerNode === tag) {
      return document.styleSheets[i2];
    }
  }
  return void 0;
}
function createStyleElement(options2) {
  var tag = document.createElement("style");
  tag.setAttribute("data-emotion", options2.key);
  if (options2.nonce !== void 0) {
    tag.setAttribute("nonce", options2.nonce);
  }
  tag.appendChild(document.createTextNode(""));
  tag.setAttribute("data-s", "");
  return tag;
}
var StyleSheet = /* @__PURE__ */ (function() {
  function StyleSheet2(options2) {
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
    this.isSpeedy = options2.speedy === void 0 ? !isDevelopment : options2.speedy;
    this.tags = [];
    this.ctr = 0;
    this.nonce = options2.nonce;
    this.key = options2.key;
    this.container = options2.container;
    this.prepend = options2.prepend;
    this.insertionPoint = options2.insertionPoint;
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
function charat(value, index2) {
  return value.charCodeAt(index2) | 0;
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
function node2(value, root, parent, type, props, children, length2) {
  return { value, root, parent, type, props, children, line, column, length: length2, return: "" };
}
function copy(root, props) {
  return assign(node2("", null, null, "", null, null, 0), root, { length: -root.length }, props);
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
function escaping(index2, count) {
  while (--count && next())
    if (character < 48 || character > 102 || character > 57 && character < 65 || character > 70 && character < 97)
      break;
  return slice(index2, caret() + (count < 6 && peek() == 32 && next() == 32));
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
function commenter(type, index2) {
  while (next())
    if (type + character === 47 + 10)
      break;
    else if (type + character === 42 + 42 && peek() === 47)
      break;
  return "/*" + slice(index2, position - 1) + "*" + from(type === 47 ? type : next());
}
function identifier(index2) {
  while (!token(peek()))
    next();
  return slice(index2, position);
}

// node_modules/stylis/src/Parser.js
function compile(value) {
  return dealloc(parse("", null, null, null, [""], value = alloc(value), 0, [0], value));
}
function parse(value, root, parent, rule, rules, rulesets, pseudo, points, declarations) {
  var index2 = 0;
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
  var props = rules;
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
        points[index2++] = strlen(characters2) * ampersand;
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
            append(reference = ruleset(characters2, root, parent, index2, offset, rules, points, type, props = [], children = [], length2), rulesets);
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
                    parse(value, reference, reference, rule && append(ruleset(value, reference, reference, 0, 0, rules, points, type, rules, props = [], length2), children), rules, children, length2, points, rule ? props : children);
                    break;
                  default:
                    parse(characters2, reference, reference, reference, [""], children, 0, points, children);
                }
        }
        index2 = offset = property = 0, variable = ampersand = 1, type = characters2 = "", length2 = pseudo;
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
            points[index2++] = (strlen(characters2) - 1) * ampersand, ampersand = 1;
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
function ruleset(value, root, parent, index2, offset, rules, points, type, props, children, length2) {
  var post = offset - 1;
  var rule = offset === 0 ? rules : [""];
  var size = sizeof(rule);
  for (var i2 = 0, j = 0, k = 0; i2 < index2; ++i2)
    for (var x = 0, y = substr(value, post + 1, post = abs(j = points[i2])), z = value; x < size; ++x)
      if (z = trim(j > 0 ? rule[x] + " " + y : replace(y, /&\f/g, rule[x])))
        props[k++] = z;
  return node2(value, root, parent, offset === 0 ? RULESET : type, props, children, length2);
}
function comment(value, root, parent) {
  return node2(value, root, parent, COMMENT, from(char()), substr(value, 2, -2), 0);
}
function declaration(value, root, parent, length2) {
  return node2(value, root, parent, DECLARATION, substr(value, 0, length2), substr(value, length2 + 1, -1), length2);
}

// node_modules/stylis/src/Serializer.js
function serialize(children, callback) {
  var output = "";
  var length2 = sizeof(children);
  for (var i2 = 0; i2 < length2; i2++)
    output += callback(children[i2], i2, children, callback) || "";
  return output;
}
function stringify(element2, index2, children, callback) {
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
  return function(element2, index2, children, callback) {
    var output = "";
    for (var i2 = 0; i2 < length2; i2++)
      output += collection[i2](element2, index2, children, callback) || "";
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
var identifierWithPointTracking = function identifierWithPointTracking2(begin, points, index2) {
  var previous = 0;
  var character2 = 0;
  while (true) {
    previous = character2;
    character2 = peek();
    if (previous === 38 && character2 === 12) {
      points[index2] = 1;
    }
    if (token(character2)) {
      break;
    }
    next();
  }
  return slice(begin, position);
};
var toRules = function toRules2(parsed, points) {
  var index2 = -1;
  var character2 = 44;
  do {
    switch (token(character2)) {
      case 0:
        if (character2 === 38 && peek() === 12) {
          points[index2] = 1;
        }
        parsed[index2] += identifierWithPointTracking(position - 1, points, index2);
        break;
      case 2:
        parsed[index2] += delimit(character2);
        break;
      case 4:
        if (character2 === 44) {
          parsed[++index2] = peek() === 58 ? "&\f" : "";
          points[index2] = parsed[index2].length;
          break;
        }
      // fallthrough
      default:
        parsed[index2] += from(character2);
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
  var rules = getRules(value, points);
  var parentRules = parent.props;
  for (var i2 = 0, k = 0; i2 < rules.length; i2++) {
    for (var j = 0; j < parentRules.length; j++, k++) {
      element2.props[k] = points[i2] ? rules[i2].replace(/&\f/g, parentRules[j]) : parentRules[j] + " " + rules[i2];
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
var prefixer = function prefixer2(element2, index2, children, callback) {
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
var createCache = function createCache2(options2) {
  var key = options2.key;
  if (key === "css") {
    var ssrStyles = document.querySelectorAll("style[data-emotion]:not([data-s])");
    Array.prototype.forEach.call(ssrStyles, function(node3) {
      var dataEmotionAttribute = node3.getAttribute("data-emotion");
      if (dataEmotionAttribute.indexOf(" ") === -1) {
        return;
      }
      document.head.appendChild(node3);
      node3.setAttribute("data-s", "");
    });
  }
  var stylisPlugins = options2.stylisPlugins || defaultStylisPlugins;
  var inserted = {};
  var container2;
  var nodesToHydrate = [];
  {
    container2 = options2.container || document.head;
    Array.prototype.forEach.call(
      // this means we will ignore elements which don't have a space in them which
      // means that the style elements we're looking at are only Emotion 11 server-rendered style elements
      document.querySelectorAll('style[data-emotion^="' + key + ' "]'),
      function(node3) {
        var attrib = node3.getAttribute("data-emotion").split(" ");
        for (var i2 = 1; i2 < attrib.length; i2++) {
          inserted[attrib[i2]] = true;
        }
        nodesToHydrate.push(node3);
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
      container: container2,
      nonce: options2.nonce,
      speedy: options2.speedy,
      prepend: options2.prepend,
      insertionPoint: options2.insertionPoint
    }),
    nonce: options2.nonce,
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
  var k, i2 = 0, len = str.length;
  for (; len >= 4; ++i2, len -= 4) {
    k = str.charCodeAt(i2) & 255 | (str.charCodeAt(++i2) & 255) << 8 | (str.charCodeAt(++i2) & 255) << 16 | (str.charCodeAt(++i2) & 255) << 24;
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
      h ^= (str.charCodeAt(i2 + 2) & 255) << 16;
    case 2:
      h ^= (str.charCodeAt(i2 + 1) & 255) << 8;
    case 1:
      h ^= str.charCodeAt(i2) & 255;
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
        var result2 = interpolation(mergedProps);
        cursor = previousCursor;
        return handleInterpolation(mergedProps, registered, result2);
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
    for (var i2 = 0; i2 < obj.length; i2++) {
      string += handleInterpolation(mergedProps, registered, obj[i2]) + ";";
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
  for (var i2 = 1; i2 < args.length; i2++) {
    styles += handleInterpolation(mergedProps, registered, args[i2]);
    if (stringMode) {
      var templateStringsArr = strings;
      styles += templateStringsArr[i2];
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
var createEmotion = function createEmotion2(options2) {
  var cache3 = createCache(options2);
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
  for (var i2 = 0; i2 < args.length; i2++) {
    var arg = args[i2];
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
  FORWARDED: () => FORWARDED,
  IDX: () => IDX,
  INTERVAL: () => INTERVAL,
  LAZY: () => LAZY,
  LOCATION: () => LOCATION,
  MEMOIZED: () => MEMOIZED,
  REPEAT: () => REPEAT,
  SLOTS: () => SLOTS,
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
  SLOTS,
  FORWARDED,
  DUE,
  REPEAT,
  CLEARED,
  INTERVAL,
  CALLBACK,
  ARGS
] = [
  /* @__PURE__ */ Symbol.for("LILACT:LOCATION"),
  /* @__PURE__ */ Symbol.for("LILACT:CORE"),
  /* @__PURE__ */ Symbol.for("LILACT:COMPONENT"),
  /* @__PURE__ */ Symbol.for("LILACT:TEXT"),
  /* @__PURE__ */ Symbol.for("LILACT:IDX"),
  /* @__PURE__ */ Symbol.for("LILACT:CHILD_CLASS_ADDENDUM"),
  /* @__PURE__ */ Symbol.for("LILACT:MEMOIZED"),
  /* @__PURE__ */ Symbol.for("LILACT:LAZY"),
  /* @__PURE__ */ Symbol.for("LILACT:CLONED_STYLE"),
  /* @__PURE__ */ Symbol.for("LILACT:SLOTS"),
  /* @__PURE__ */ Symbol.for("LILACT:FORWARDED"),
  /* @__PURE__ */ Symbol.for("LILACT:TIMERS:DUE"),
  /* @__PURE__ */ Symbol.for("LILACT:TIMERS:REPEAT"),
  /* @__PURE__ */ Symbol.for("LILACT:TIMERS:CLEARED"),
  /* @__PURE__ */ Symbol.for("LILACT:TIMERS:INTERVAL"),
  /* @__PURE__ */ Symbol.for("LILACT:TIMERS:CALLBACK"),
  /* @__PURE__ */ Symbol.for("LILACT:TIMERS:ARGS")
];

// .tmp/src/cache.jsx
function getComponentEntity(entity) {
  return (entity == null ? void 0 : entity[MEMOIZED]) ? entity.component : entity;
}
var hotEntityAliases = /* @__PURE__ */ new Map();
var hotEntityCacheTokens = /* @__PURE__ */ new WeakMap();
function getHotEntityCacheToken(entity) {
  entity = getComponentEntity(entity);
  if (typeof entity !== "function") {
    return entity;
  }
  let token2 = hotEntityCacheTokens.get(entity);
  if (!token2) {
    const resolved = resolveHotEntity(entity);
    token2 = hotEntityCacheTokens.get(resolved) || {};
    hotEntityCacheTokens.set(entity, token2);
    hotEntityCacheTokens.set(resolved, token2);
  }
  return token2;
}
function resolveHotEntity(entity) {
  entity = getComponentEntity(entity);
  const visited = /* @__PURE__ */ new Set();
  while (typeof entity === "function" && hotEntityAliases.has(entity) && !visited.has(entity)) {
    visited.add(entity);
    entity = hotEntityAliases.get(entity);
  }
  return entity;
}
var componentInstances = /* @__PURE__ */ new Map();
function registerComponentCore(core) {
  const entity = getComponentEntity(core.entity);
  if (typeof entity !== "function") return;
  let instances = componentInstances.get(entity);
  if (!instances) {
    instances = /* @__PURE__ */ new Set();
    componentInstances.set(entity, instances);
  }
  instances.add(core);
  core.registered_entity = entity;
}
function unregisterComponentCore(core) {
  const entity = core.registered_entity;
  if (!entity) return;
  const instances = componentInstances.get(entity);
  if (instances) {
    instances.delete(core);
    if (instances.size === 0) {
      componentInstances.delete(entity);
    }
  }
  delete core.registered_entity;
}
function moveComponentCore(core, oldEntity, newEntity) {
  const oldInstances = componentInstances.get(oldEntity);
  if (oldInstances) {
    oldInstances.delete(core);
    if (oldInstances.size === 0) {
      componentInstances.delete(oldEntity);
    }
  }
  let newInstances = componentInstances.get(newEntity);
  if (!newInstances) {
    newInstances = /* @__PURE__ */ new Set();
    componentInstances.set(newEntity, newInstances);
  }
  newInstances.add(core);
  core.registered_entity = newEntity;
}
function replaceComponentEntity(componentCore, nextEntity) {
  if (!componentCore || typeof nextEntity !== "function") {
    return false;
  }
  const oldEntity = getComponentEntity(componentCore.entity);
  const newEntity = resolveHotEntity(nextEntity);
  const cacheToken = hotEntityCacheTokens.get(oldEntity) || hotEntityCacheTokens.get(newEntity) || {};
  hotEntityCacheTokens.set(oldEntity, cacheToken);
  hotEntityCacheTokens.set(newEntity, cacheToken);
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
  } else {
    component.render = newEntity.bind(component);
  }
  componentCore.entity = newEntity;
  componentCore.must_render = true;
  moveComponentCore(componentCore, oldEntity, newEntity);
  return true;
}
function replaceAllComponentInstances(replacements) {
  var _a7;
  const updated = /* @__PURE__ */ new Set();
  let count = 0;
  for (let [oldEntity, newEntity] of replacements) {
    oldEntity = getComponentEntity(oldEntity);
    newEntity = resolveHotEntity(newEntity);
    if (typeof oldEntity !== "function" || typeof newEntity !== "function" || oldEntity === newEntity) {
      continue;
    }
    const cacheToken = hotEntityCacheTokens.get(oldEntity) || hotEntityCacheTokens.get(newEntity) || {};
    hotEntityCacheTokens.set(oldEntity, cacheToken);
    hotEntityCacheTokens.set(newEntity, cacheToken);
    hotEntityAliases.set(oldEntity, newEntity);
    for (const core of [...(_a7 = componentInstances.get(oldEntity)) != null ? _a7 : []]) {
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
var ComponentCache = class {
  constructor(owner) {
    __publicField(this, "owner");
    __publicField(this, "current_map", /* @__PURE__ */ new Map());
    __publicField(this, "new_map", /* @__PURE__ */ new Map());
    __publicField(this, "picked", /* @__PURE__ */ new Set());
    this.owner = owner;
  }
  /** Begins a new round of picks. The previous one may not be committed, if a component has crashed. */
  begin() {
    this.new_map = /* @__PURE__ */ new Map();
    this.picked = /* @__PURE__ */ new Set();
    for (const bucket of this.current_map.values()) bucket[IDX] = 0;
  }
  /**
   * Gives the core that was in the same place in the previous round, or makes a new one.
   *
   * @param {any} key - The key of the element, or its type if it has no key.
   * @param {number|string} [slot] - The place of an element that has no key. If it is not given, the elements of
   * the same type are matched by their order.
   * @param {Function} construct_func - Makes the new one.
   * @param {any} nextEntity - The type of the element.
   * @param {boolean} [is_reloading] - Whether the code is reloaded.
   */
  pick(key, slot, construct_func, nextEntity, is_reloading2) {
    var _a7;
    const newEntity = resolveHotEntity(nextEntity);
    let bucket = this.current_map.get(key);
    let componentCore;
    if (bucket) {
      while (this.picked.has(bucket[bucket[IDX]])) bucket[IDX]++;
      let candidate = bucket[bucket[IDX]];
      if (slot !== void 0 && (candidate == null ? void 0 : candidate.slot) !== slot) {
        candidate = bucket.find((x) => x.slot === slot && !this.picked.has(x));
      }
      if (candidate && isCompatible(getComponentEntity(candidate.entity), newEntity, is_reloading2)) {
        componentCore = candidate;
        this.picked.add(candidate);
        if (newEntity) replaceComponentEntity(componentCore, newEntity);
      }
    }
    componentCore != null ? componentCore : componentCore = construct_func();
    bucket = this.new_map.get(key);
    if (bucket) {
      bucket.push(componentCore);
    } else {
      bucket = [componentCore];
      this.new_map.set(key, bucket);
      bucket[IDX] = 0;
    }
    (_a7 = componentCore.parent) != null ? _a7 : componentCore.parent = this.owner;
    return componentCore;
  }
  /** Ends the round, and returns the cores that are not picked. */
  commit() {
    const removed = [...this.current_map.values()].flatMap((bucket) => bucket.filter((x) => !this.picked.has(x)));
    this.current_map = this.new_map;
    this.new_map = /* @__PURE__ */ new Map();
    return removed;
  }
};

// .tmp/src/misc.jsx
var misc_exports = {};
__export(misc_exports, {
  Children: () => Children,
  Fragment: () => Fragment2,
  Portal: () => Portal,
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
  isThenable: () => isThenable,
  isValidComponent: () => isValidComponent,
  isValidElement: () => isValidElement,
  shallowEqual: () => shallowEqual,
  toBool: () => toBool
});
var typeOf = (input) => {
  const rawObject = Object.prototype.toString.call(input).toLowerCase();
  const typeOfRegex = /\[object (.*)]/g;
  const type = typeOfRegex.exec(rawObject)[1];
  return type;
};
var isValidComponent = (value) => {
  return Boolean(
    value && (value[CORE] !== void 0 || value[TEXT] !== void 0)
  );
};
var isValidElement = isValidComponent;
var findDOMNode = (component) => {
  var _a7, _b;
  if (!((_b = (_a7 = component[CORE]) == null ? void 0 : _a7.element) == null ? void 0 : _b.parentNode)) throw new Error("findDOMNode only works on mounted components.");
  return component[CORE].element;
};
function Fragment2({ children }) {
  return children;
}
Fragment2.displayName = "Fragment";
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
    return x === null || x === void 0;
  },
  /**
   * Recursively flattens nested arrays into `out`, omitting null/undefined.
   * @param {Array<any>} out
   * @param {any} input
   */
  _flattenInto(out, input) {
    if (this._isNil(input)) return;
    if (Array.isArray(input)) {
      for (const v of input) this._flattenInto(out, v);
      return;
    }
    out.push(input);
  },
  /**
   * Converts an iterable children collection into a flat array,
   * omitting `null`/`undefined`.
   *
   * @param {Iterable<any>} children
   * @returns {Array<any>}
   */
  toArray(children) {
    const out = [];
    if (!children) return out;
    for (const item of children) {
      this._flattenInto(out, item);
    }
    return out;
  },
  /**
   * Returns the number of non-null/undefined children (after flattening).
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
    for (let i2 = 0; i2 < arr.length; i2++) out.push(fn(arr[i2], i2));
    return out;
  },
  /**
   * Iterates over children (after flattening & omitting nil).
   * @param {Iterable<any>} children
   * @param {(child:any, index:number)=>void} fn
   */
  forEach(children, fn) {
    const arr = this.toArray(children);
    for (let i2 = 0; i2 < arr.length; i2++) fn(arr[i2], i2);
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
    for (let i2 = 0; i2 < arr.length; i2++) {
      if (predicate(arr[i2], i2)) return arr[i2];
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
    for (let i2 = 0; i2 < arr.length; i2++) {
      if (predicate(arr[i2], i2)) {
        matches++;
        found = arr[i2];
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
  const forwarded = function(props, ref) {
    return render2({ ...props, ref: void 0 }, ref);
  };
  forwarded[FORWARDED] = true;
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
    resolve_func(t[COMPONENT]);
    return false;
  }
  setTimeout(() => {
    document.body.appendChild(overlay);
    window.addEventListener("click", click_handler, true);
  }, 50);
  return pr;
}
function isEmpty(value) {
  for (let i2 in value) return false;
  return true;
}
var shallowEqual = (source, target, ignore) => {
  if (Object.is(source, target)) {
    return true;
  }
  if (typeOf(source) !== typeOf(target)) {
    return false;
  }
  if (typeOf(source) === "array") {
    if (source.length !== target.length) {
      return false;
    }
    return source.every(
      (value, index2) => index2 === ignore || Object.is(value, target[index2])
    );
  }
  if (typeOf(source) === "object") {
    const sourceKeys = Object.keys(source).filter((key) => key !== ignore);
    const targetKeys = Object.keys(target).filter((key) => key !== ignore);
    if (sourceKeys.length !== targetKeys.length) {
      return false;
    }
    return sourceKeys.every(
      (key) => Object.prototype.hasOwnProperty.call(target, key) && Object.is(source[key], target[key])
    );
  }
  if (typeOf(source) === "date") {
    return source.getTime() === target.getTime();
  }
  return Object.is(source, target);
};
function deepEqual(source, target) {
  if (typeOf(source) !== typeOf(target)) {
    return false;
  }
  if (typeOf(source) === "array") {
    if (source.length !== target.length) {
      return false;
    }
    return source.every((entry, index2) => deepEqual(entry, target[index2]));
  } else if (typeOf(source) === "object") {
    if (Object.keys(source).length !== Object.keys(target).length) {
      return false;
    }
    return Object.keys(source).every(
      (key) => deepEqual(source[key], target[key])
    );
  } else if (typeOf(source) === "date") {
    return source.getTime() === target.getTime();
  }
  return source === target;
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
function isKeyed(element2) {
  var _a7;
  const key = (_a7 = element2 == null ? void 0 : element2.props) == null ? void 0 : _a7.key;
  return key !== void 0 && key !== null && !String(key).startsWith("::");
}
var id_num = Math.floor(Math.random() * 1e4);
var eval_num = 0;

// .tmp/src/errors.jsx
var errors_exports = {};
__export(errors_exports, {
  asError: () => asError,
  blocksInfo: () => blocksInfo,
  error: () => error,
  forgetScript: () => forgetScript,
  globalErrorHandler: () => globalErrorHandler,
  isTracedByBlock: () => isTracedByBlock,
  locateSyntaxError: () => locateSyntaxError,
  registerScript: () => registerScript,
  scanBlockLabels: () => scanBlockLabels,
  traceBlock: () => traceBlock,
  traceError: () => traceError
});

// .tmp/src/run.jsx
var run_exports = {};
__export(run_exports, {
  lazy: () => lazy,
  require: () => require2,
  required_scripts: () => required_scripts,
  run: () => run,
  runScripts: () => runScripts
});
function joinPaths(basePath, relativePath) {
  const absolute = relativePath.startsWith("/");
  const parts = (absolute ? "" : basePath).split("/").filter(Boolean);
  if (!absolute && !basePath.endsWith("/")) {
    parts.pop();
  }
  for (const part of relativePath.split("/")) {
    if (!part || part === ".") continue;
    if (part === "..") {
      parts.pop();
    } else {
      parts.push(part);
    }
  }
  return `${absolute ? "/" : ""}${parts.join("/")}`;
}
function report(value, path2) {
  return traceError(value, path2);
}
var required_scripts = {};
function createModule(path2, {
  code: code2 = ""
} = {}) {
  const module2 = {
    path: path2,
    code: String(code2),
    mappings: [],
    meta: {},
    exports: {},
    loaded: false,
    request: void 0,
    error: void 0
  };
  required_scripts[path2] = module2;
  return module2;
}
function loadModule(path2, options2 = {}) {
  var _a7, _b, _c, _d;
  const object = (_a7 = lilact_default.importObjectPaths) == null ? void 0 : _a7[path2];
  if (object) {
    return object === lilact_default.emotion ? emotionOf(options2.requirer) : object;
  }
  if ((_b = options2.requirer) == null ? void 0 : _b.path) {
    path2 = joinPaths(options2.requirer.path, path2);
  }
  const loadAsync = Boolean(lilact_default[LAZY]) || Boolean(options2.isLazy);
  const module2 = getOrCreateModule(path2, {});
  const isImported = true;
  addImport(module2, options2.requirer);
  if (module2.loaded && !options2.forceReload) {
    return module2.exports;
  }
  if (path2.startsWith("#")) {
    const element2 = document.getElementById(path2.slice(1));
    if (!element2) {
      throw report(
        new Error(`Required element not found (${path2})`),
        path2
      );
    }
    return run(
      element2.textContent || "",
      path2,
      { forceReload: options2.forceReload, isImported }
    );
  }
  if (loadAsync) {
    lilact_default[LAZY] = false;
    if (module2.request && !options2.forceReload) {
      return module2.request;
    }
    return loadAsyncResource(path2, module2, options2);
  }
  const resolved = (_d = (_c = lilact_default).resolver) == null ? void 0 : _d.call(_c, path2);
  if (resolved != null) {
    return run(
      String(resolved),
      path2,
      { forceReload: options2.forceReload, isImported }
    );
  }
  const request = new XMLHttpRequest();
  try {
    request.open("GET", path2, false);
    request.send(null);
  } catch (value) {
    throw report(value, path2);
  }
  if (request.status >= 200 && request.status < 300) {
    return run(
      request.responseText,
      path2,
      { forceReload: true, isImported }
    );
  }
  throw report(
    new Error(
      `Unable to load ${path2}: HTTP ${request.status || 0}`
    ),
    path2
  );
}
function require2(path2) {
  let options2 = {};
  if (arguments.length === 2 && arguments[1] && typeof arguments[1] === "object") {
    options2 = arguments[1];
  }
  return loadModule(path2, options2);
}
function makeImportsObject(mod, options2 = {}) {
  var _a7;
  (_a7 = mod.importsObject) != null ? _a7 : mod.importsObject = {};
  for (const key of Object.keys(mod.importsObject)) {
    delete mod.importsObject[key];
  }
  for (const path2 in mod.meta.imports) {
    const imps = mod.meta.imports[path2];
    const exps = loadModule(path2, {
      requirer: mod,
      forceReload: options2.forceReload
    });
    for (const i2 in imps.named_imports) {
      if (i2 === "") continue;
      const exportedName = imps.named_imports[i2];
      if (!Object.prototype.hasOwnProperty.call(exps, exportedName)) {
        throw new Error(
          `Imported module does not export any "${i2}".`
        );
      }
      mod.importsObject[i2] = exps[exportedName];
    }
    for (const i2 of imps.import_defaults) {
      if (!Object.prototype.hasOwnProperty.call(exps, "default")) {
        throw new Error(
          "Imported module does not export a default."
        );
      }
      mod.importsObject[i2] = exps.default;
    }
    for (const i2 of imps.import_stars) {
      mod.importsObject[i2] = { ...exps };
    }
  }
  return mod.importsObject;
}
function exportEntries(value) {
  return value && typeof value === "object" ? value : { default: value };
}
function isComponentEntity(value) {
  return typeof value === "function" || Boolean(value == null ? void 0 : value[MEMOIZED]);
}
function replaceReloadedExports(previousExports2, nextExports2) {
  if (!previousExports2) return;
  const oldExports = exportEntries(previousExports2);
  const newExports = exportEntries(nextExports2);
  const replacements = [];
  for (const name of Object.keys(oldExports)) {
    if (isComponentEntity(oldExports[name]) && isComponentEntity(newExports[name])) {
      replacements.push([oldExports[name], newExports[name]]);
    }
  }
  replaceAllComponentInstances(replacements);
}
function run(jsx, path = `InlineJSX-${++lilact_default.eval_num}`, options = {}) {
  var _a7, _b, _c;
  let module = required_scripts[path];
  if (isStylesheet(path)) {
    module != null ? module : module = createModule(path);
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
  const script = registerScript({
    path,
    code: module.code,
    mappings: module.mappings
  });
  let processed;
  try {
    processed = lilact_default.transpileJSX(module.code, {
      path,
      sourceURL: script.name,
      mappings: module.mappings,
      meta: module.meta,
      factory: "createComponent",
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
  try {
    globalThis.Lilact = lilact_default;
    globalThis.createComponent = lilact_default.createComponent;
    globalThis.Fragment = lilact_default.Fragment;
    const result = eval(processed);
    module.loaded = true;
    endEvaluation(module);
    const nextExports = isEmpty(module.exports) ? result : module.exports;
    const previousExports = module.last_exports;
    if (!isEmpty(module.exports)) module.last_exports = module.exports;
    replaceReloadedExports(previousExports, nextExports);
    isSuccessful = true;
    return nextExports;
  } catch (value) {
    if (value instanceof SyntaxError && !isTracedByBlock(value)) {
      forgetScript(script);
      try {
        (_b = (_a7 = module.meta).raiseUnclosed) == null ? void 0 : _b.call(_a7);
      } catch (error3) {
        throw transpileError(error3, module);
      }
      value.lilact_position = locateSyntaxError(processed, script);
    }
    const error2 = report(value, path);
    (_c = error2.sourcePhase) != null ? _c : error2.sourcePhase = "runtime";
    module.error = error2;
    throw error2;
  } finally {
    endModule(module, isSuccessful);
  }
}
function transpileError(value, module2) {
  var _a7, _b;
  const error2 = asError(value);
  (_a7 = error2.fileName) != null ? _a7 : error2.fileName = module2.path;
  (_b = error2.lilact_source) != null ? _b : error2.lilact_source = { path: module2.path, code: module2.code };
  error2.sourcePhase = "transpile";
  module2.error = error2;
  lilact_default.error = error2;
  return error2;
}
function getOrCreateModule(path2, options2 = {}) {
  return required_scripts[path2] || createModule(path2, options2);
}
function loadAsyncResource(path2, module2, options2 = {}) {
  var _a7, _b;
  let source;
  try {
    const resolved = (_b = (_a7 = lilact_default).resolver) == null ? void 0 : _b.call(_a7, path2);
    if (resolved == null) {
      if (module2.code && !module2.loaded) {
        source = Promise.resolve(module2.code);
      } else {
        source = fetch(path2).then((response) => {
          if (!response.ok) {
            throw report(
              new Error(
                `Unable to load ${path2}: HTTP ${response.status}`
              ),
              path2
            );
          }
          return response.text();
        });
      }
    } else {
      source = Promise.resolve(resolved);
    }
  } catch (value) {
    source = Promise.reject(report(value, path2));
  }
  let request;
  request = Promise.resolve(source).then((sourceText) => {
    module2.code = String(sourceText);
    return run(module2.code, path2, { ...options2, isImported: true });
  }).then((result2) => {
    var _a8;
    return (_a8 = result2 == null ? void 0 : result2.default) != null ? _a8 : result2;
  }).catch((error2) => {
    module2.error = report(error2, path2);
    throw module2.error;
  }).finally(() => {
    if (module2.request === request) {
      module2.request = void 0;
    }
  });
  module2.request = request;
  return request;
}
function lazy(factory) {
  let status = "pending";
  let result2;
  lilact_default[LAZY] = true;
  try {
    result2 = factory();
  } catch (error2) {
    status = "error";
    result2 = error2;
  } finally {
    lilact_default[LAZY] = false;
  }
  if (lilact_default.isThenable(result2)) {
    result2.then(
      (value) => {
        status = "success";
        result2 = value;
      },
      (error2) => {
        status = "error";
        result2 = error2;
      }
    );
  } else if (status !== "error") {
    status = "success";
  }
  function LazyComponent(props) {
    var _a7;
    if (status === "pending" || status === "error") {
      throw result2;
    }
    const Component2 = (_a7 = result2 == null ? void 0 : result2.default) != null ? _a7 : result2;
    return createComponent(Component2, { ...props });
  }
  return LazyComponent;
}
function scriptTags() {
  return Array.from(
    document.querySelectorAll('script[type="text/jsx"]')
  ).map((element2) => ({
    src: element2.getAttribute("src"),
    content: element2.textContent || ""
  }));
}
async function runScripts() {
  for (const script2 of scriptTags()) {
    if (script2.src) {
      await require2(script2.src);
    } else if (script2.content) {
      run(script2.content);
    }
  }
}

// .tmp/src/errors.jsx
function number(value) {
  const result2 = value == null ? NaN : Number(value);
  return Number.isFinite(result2) ? result2 : null;
}
function isObject(value) {
  return Object(value) === value;
}
function asError(value) {
  if (value instanceof Error) return value;
  if ((value == null ? void 0 : value.error) instanceof Error) return value.error;
  const error2 = new Error(
    (value == null ? void 0 : value.message) == null ? String(value) : String(value.message)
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
function registerScript(script2) {
  var _a7, _b;
  const versions = [...scripts.values()].filter((x) => x.path === script2.path);
  const version = ((_b = (_a7 = versions.at(-1)) == null ? void 0 : _a7.version) != null ? _b : 0) + 1;
  if (versions.length > MAX_VERSIONS) forgetScript(versions[0]);
  script2.version = version;
  script2.name = version === 1 ? script2.path : `${script2.path}?version=${version}`;
  scripts.set(script2.name, script2);
  return script2;
}
function forgetScript(script2) {
  const { labels } = lilact_default.blocksInfo;
  scripts.delete(script2.name);
  for (const id of Object.keys(labels)) {
    if (labels[id].script === script2) delete labels[id];
  }
}
function scanBlockLabels(code2, path2, script2) {
  for (const match2 of String(code2).matchAll(
    /LILACTBLOCK(\d+):(\d+),(\d+):([^*]+)\*\//gm
  )) {
    lilact_default.blocksInfo.labels[match2[1]] = {
      path: path2,
      line: Number(match2[2]),
      column: Number(match2[3]),
      desc: match2[4],
      script: script2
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
  return isObject(value) ? traces.has(value) : (thrown_primitive == null ? void 0 : thrown_primitive.value) === value;
}
function blockOf(value) {
  const id = isObject(value) ? traces.get(value) : (thrown_primitive == null ? void 0 : thrown_primitive.value) === value ? thrown_primitive.id : void 0;
  return lilact_default.blocksInfo.labels[id];
}
function mapLocation(script2, line2, column2) {
  const { mappings, path: path2, code: code2 } = script2;
  let low = 0;
  let high = mappings.length;
  while (low < high) {
    const mid = low + high >> 1;
    const [l, c] = mappings[mid];
    if (l < line2 || l === line2 && c <= column2) low = mid + 1;
    else high = mid;
  }
  const mapping = mappings[Math.max(0, low - 1)];
  if (!mapping) return { path: path2, line: line2, column: column2, code: code2 };
  const [generatedLine, generatedColumn, sourceLine, sourceColumn, exact] = mapping;
  return {
    path: path2,
    line: sourceLine,
    column: exact && line2 === generatedLine ? sourceColumn + Math.max(0, column2 - generatedColumn) : sourceColumn,
    code: code2
  };
}
function stackLocation(stack) {
  var _a7;
  for (const text of String(stack != null ? stack : "").split(/\r?\n/)) {
    const match2 = text.match(/eval:\/(.*):(\d+):(\d+)\)?$/);
    if (!match2) continue;
    let name = match2[1];
    try {
      name = decodeURI(name);
    } catch (e) {
    }
    const script2 = (_a7 = scripts.get(name)) != null ? _a7 : { path: name.replace(/\?version=\d+$/, ""), mappings: [] };
    return mapLocation(script2, match2[2] - 1, match2[3] - 1);
  }
  return null;
}
function anonymousLocation(error2, block) {
  var _a7, _b, _c, _d;
  const frame = String((_a7 = error2.stack) != null ? _a7 : "").split("\n").find((text) => !text.endsWith("[native code]"));
  const line2 = number((_b = error2.line) != null ? _b : error2.lineNumber);
  if (line2 === null || !/^[^@]*@(.* > (eval|Function).*)?$/.test(frame != null ? frame : "")) return null;
  const position2 = [line2 - 1, Math.max(0, ((_d = number((_c = error2.column) != null ? _c : error2.columnNumber)) != null ? _d : 1) - 1)];
  return (block == null ? void 0 : block.script) ? mapLocation(block.script, ...position2) : { path: null, line: position2[0], column: position2[1] };
}
function findLocation(value, error2, runPath, elementLocation) {
  var _a7, _b, _c, _d, _e, _f, _g;
  const { fileName, lineNumber, columnNumber, lilact_source, lilact_position } = error2;
  if (error2.name === "JSXParserError") {
    return { path: fileName, line: lineNumber, column: columnNumber, code: lilact_source == null ? void 0 : lilact_source.code };
  }
  if (lilact_position) return lilact_position;
  const block = blockOf(value);
  return (_g = (_e = (_c = (_a7 = stackLocation(error2.stack)) != null ? _a7 : anonymousLocation(error2, block)) != null ? _c : block && { ...block, code: (_b = block.script) == null ? void 0 : _b.code }) != null ? _e : elementLocation && {
    path: elementLocation[0],
    line: elementLocation[1],
    column: elementLocation[2],
    code: (_d = required_scripts[elementLocation[0]]) == null ? void 0 : _d.code
  }) != null ? _g : { path: (_f = lilact_source == null ? void 0 : lilact_source.path) != null ? _f : runPath };
}
function locateSyntaxError(code2, script2) {
  const prefix2 = "function _(){";
  const frame = document.createElement("iframe");
  let location = null;
  const listener = (event) => {
    var _a7;
    event.preventDefault();
    event.stopImmediatePropagation();
    const line2 = event.lineno - 1;
    if (line2 < 0) return;
    const text = (_a7 = code2.split("\n")[line2]) != null ? _a7 : "";
    const column2 = event.colno - 1 - (line2 === 0 ? prefix2.length : 0);
    location = mapLocation(script2, line2, column2 >= 0 && column2 <= text.length ? column2 : text.search(/\S|$/));
  };
  frame.hidden = true;
  document.documentElement.append(frame);
  for (const target of [frame.contentWindow, window]) {
    if (location) break;
    const element2 = target.document.createElement("script");
    element2.textContent = `${prefix2}${code2}
}`;
    target.addEventListener("error", listener, true);
    target.document.documentElement.append(element2);
    target.removeEventListener("error", listener, true);
    element2.remove();
  }
  frame.remove();
  return location;
}
var traced_errors = /* @__PURE__ */ new WeakMap();
function traceError(value, runPath, elementLocation) {
  if (value == null ? void 0 : value.isTraced) return value;
  const error2 = asError(value);
  if (traced_errors.has(error2)) {
    return lilact_default.error = traced_errors.get(error2);
  }
  const { path: path2, line: line2, column: column2, code: code2, desc } = findLocation(value, error2, runPath, elementLocation);
  const result2 = {
    fileName: path2 || null,
    lineNumber: line2 != null ? line2 : null,
    columnNumber: column2 != null ? column2 : null,
    message: error2.message == null ? String(error2) : String(error2.message),
    name: error2.name || "Error",
    stack: error2.stack || null,
    lilact_source: path2 ? { path: path2, code: code2 } : null,
    _error: error2,
    isTraced: true
  };
  if (desc) result2.label = desc;
  traced_errors.set(error2, result2);
  return lilact_default.error = result2;
}
function escapeHtml(value) {
  return String(value != null ? value : "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function sourceExcerpt(code2, line2) {
  var _a7, _b, _c;
  if (code2 == null || !Number.isFinite(line2)) return null;
  const lines = String(code2).split(/\r?\n/);
  return {
    before: (_a7 = lines[line2 - 1]) != null ? _a7 : "",
    current: (_b = lines[line2]) != null ? _b : "",
    after: (_c = lines[line2 + 1]) != null ? _c : ""
  };
}
function globalErrorHandler(eventOrError) {
  var _a7, _b, _c, _d;
  let value = eventOrError;
  if (value instanceof PromiseRejectionEvent) value = value.reason;
  else if (value instanceof ErrorEvent && (value.error != null || isTracedByBlock(value.error))) value = value.error;
  const error2 = traceError(
    value,
    (eventOrError == null ? void 0 : eventOrError.fileName) || (eventOrError == null ? void 0 : eventOrError.filename) || null
  );
  const excerpt = sourceExcerpt(
    (_c = (_a7 = error2.lilact_source) == null ? void 0 : _a7.code) != null ? _c : (_b = required_scripts[error2.fileName]) == null ? void 0 : _b.code,
    error2.lineNumber
  );
  const className = css(`
		background: #fff;
		text-shadow: 0 0 3px #fff;
		-backdrop-filter: blur(20px);
		border: 1px solid rgba(255,255,255,.25);
		border-radius: 5px;
		box-shadow: 0 10px 30px rgba(0,0,0,.35);
		overflow: hidden;
		min-width: 400px;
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
  const dialog = document.createElement("dialog");
  dialog.className = className;
  const location = error2.fileName ? `At ${escapeHtml(error2.fileName)}` : "";
  const line2 = Number.isFinite(error2.lineNumber) ? `: Line ${error2.lineNumber + 1}` : "";
  const componentStack = error2.componentStackLog || ((_d = error2._error) == null ? void 0 : _d.componentStackLog) || "";
  dialog.innerHTML = `
		<h3><red>Error!</red></h3>
		<b>${location}${line2}</b><br><br>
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
	`;
  if (excerpt) {
    const pre = dialog.querySelectorAll("pre");
    pre[0].innerText = excerpt.before;
    pre[1].innerText = excerpt.current;
    pre[2].innerText = excerpt.after;
  }
  document.body.appendChild(dialog);
  if (typeof dialog.showModal === "function") {
    dialog.showModal();
  } else {
    dialog.setAttribute("open", "");
  }
  return error2;
}
var error = null;

// .tmp/src/events.jsx
var events_exports = {};
__export(events_exports, {
  SyntheticEvent: () => SyntheticEvent,
  addChangeListener: () => addChangeListener,
  addWrappedEventListener: () => addWrappedEventListener,
  createSyntheticEvent: () => createSyntheticEvent,
  releaseSyntheticEvent: () => releaseSyntheticEvent,
  wrapListener: () => wrapListener
});

// .tmp/src/components.jsx
var components_exports = {};
__export(components_exports, {
  Component: () => Component,
  HTMLComponent: () => HTMLComponent,
  RootComponent: () => RootComponent,
  cloneComponent: () => cloneComponent,
  cloneElement: () => cloneElement,
  createComponent: () => createComponent2,
  createElement: () => createElement,
  createPortal: () => createPortal,
  createRoot: () => createRoot,
  current_component: () => current_component,
  effect_timeout: () => effect_timeout,
  flushUpdates: () => flushUpdates,
  insertion_effects: () => insertion_effects,
  layout_effects: () => layout_effects,
  memo: () => memo,
  passive_effects: () => passive_effects,
  pauseUpdates: () => pauseUpdates,
  processEffects: () => processEffects,
  render: () => render,
  resumeUpdates: () => resumeUpdates,
  roots: () => roots,
  update_cbs: () => update_cbs,
  update_interval_margin: () => update_interval_margin,
  update_set: () => update_set,
  update_timeout: () => update_timeout
});
function doUpdates() {
  NATIVE_TIMERS.clearTimeout(lilact_default.effect_timeout);
  const _update_set = lilact_default.update_set;
  const _update_cbs = lilact_default.update_cbs;
  lilact_default.update_set = /* @__PURE__ */ new Set();
  lilact_default.update_cbs = /* @__PURE__ */ new Set();
  const errors = renderCores(_update_set);
  for (const cb of _update_cbs) {
    try {
      cb();
    } catch (e) {
      errors.push(e);
    }
  }
  processEffects();
  throwAll(errors);
}
function flushUpdates() {
  if (lilact_default.update_set.size === 0) return;
  NATIVE_TIMERS.clearTimeout(lilact_default.update_timeout);
  doUpdates();
}
function processEffects() {
  const _insertion_effects = lilact_default.insertion_effects;
  const _layout_effects = lilact_default.layout_effects;
  const _passive_effects = lilact_default.passive_effects;
  lilact_default.insertion_effects = /* @__PURE__ */ new Set();
  lilact_default.layout_effects = /* @__PURE__ */ new Set();
  lilact_default.passive_effects = /* @__PURE__ */ new Set();
  runEffects(_insertion_effects);
  runEffects(_layout_effects);
  if (_passive_effects.size) requestAnimationFrame(() => runEffects(_passive_effects));
}
function runEffects(effects) {
  for (const effect of effects) effect.cleanup();
  for (const effect of effects) effect.run();
}
function prepareChildren(children) {
  if (children == null ? void 0 : children[SLOTS]) return children;
  if (!Array.isArray(children)) children = children === void 0 ? [] : [children];
  const prepared = [];
  const slots = [];
  children.forEach((ch2, i2) => {
    if (ch2 === void 0 || ch2 === null || typeof ch2 === "boolean") return;
    slots.push(i2);
    prepared.push(["string", "number", "bigint"].includes(typeof ch2) ? { [TEXT]: String(ch2) } : ch2);
  });
  if (prepared.length !== children.length) prepared[SLOTS] = slots;
  return prepared;
}
function generateComponentKey(entity) {
  var _a7;
  if (entity == null ? void 0 : entity[MEMOIZED]) entity = entity.component;
  return "::" + (typeof entity === "string" ? entity : ":" + ((_a7 = entity == null ? void 0 : entity.name) != null ? _a7 : ""));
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
  * A reference associated with the component to be used with useRef.
  * Can be used to expose the component instance or an underlying DOM node.
  * @type {any}
  */
  get ref() {
    return this[CORE].ref;
  }
  set ref(v) {
    throw new Error("Component ref is immutable.");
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
    if (entity == null ? void 0 : entity.displayName) {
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
    this[CORE] = new ComponentCore(this, props);
  }
  /**
  * Renders the component again, even if its state and props are not changed. `shouldComponentUpdate` is not asked.
  * @param {Function} [callback] - It is called after the update.
  * @returns {void}
  */
  forceUpdate(callback) {
    this[CORE].must_render = true;
    this.scheduleUpdate(callback);
  }
  /** @ignore */
  scheduleUpdate(callback) {
    const core = this[CORE];
    if (core.is_unmounted) return;
    NATIVE_TIMERS.clearTimeout(lilact_default.update_timeout);
    core.is_updated = true;
    for (let c = core.parent; core.container && c && c !== core.container; c = c.parent) c.must_render = true;
    lilact_default.update_set.add(core.container || core);
    if (callback) lilact_default.update_cbs.add(callback.bind(this));
    lilact_default.update_timeout = NATIVE_TIMERS.setTimeout(doUpdates, lilact_default.update_interval_margin);
  }
  /**
  * Changes the state and schedules a render. It can be called several times before the render.
  * @param {object|Function} next_state - The members of the state that are changed, or a function that receives the latest
  * state and the props, and returns them.
  * @param {Function} [callback] - It is called after the update.
  * @returns {void}
  */
  setState(next_state, callback) {
    if (this.getSnapshotBeforeUpdate !== void 0) {
      this[CORE].last_snapshot = this.getSnapshotBeforeUpdate(this[CORE].props, this.state);
    }
    const core = this[CORE];
    if (typeof next_state === "function") next_state = next_state({ ...core.state, ...core.next_state }, core.props);
    if (next_state !== void 0 && typeof next_state !== "object") {
      throw new Error("Component.setState only accepts objects or functions as new state.");
    }
    if (next_state) core.next_state = { ...core.next_state, ...next_state };
    this.scheduleUpdate(callback);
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
var HTMLComponent = class extends Component {
  constructor(entity, props) {
    super(props);
    this[CORE].entity = entity;
    if (entity === "svg") {
      this[CORE].is_svg = true;
    }
  }
  render() {
    return this[CORE].props.children;
  }
};
var RootComponent = class extends HTMLComponent {
  constructor(element2, props) {
    super(ROOT_ENTITY, props);
    __publicField(this, "displayName", "Root");
    if (typeof element2 === "string") {
      element2 = document.querySelector(element2);
    }
    this[CORE].element = element2;
  }
};
function createComponent2(entity, props, ...children) {
  var _a7;
  if (typeof entity !== "string" && typeof entity !== "function") {
    if (typeof entity !== "object" || !entity[MEMOIZED]) {
      throw new Error("Invalid entity for createComponent.");
    }
  }
  props = { ...props };
  (_a7 = props.key) != null ? _a7 : props.key = generateComponentKey(entity);
  props.children = prepareChildren(children.length ? children : props.children);
  return { entity, props, [CORE]: null };
}
function createRoot(element2) {
  let root;
  return {
    render(component) {
      const props = { children: [component] };
      if (!root) {
        root = new RootComponent(element2, props);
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
function createPortal(children, element2) {
  return createComponent2(lilact_default.Portal, { "view": element2 }, children);
}
function cloneComponent(component, propsPatch, ...children) {
  const cc = { entity: component.entity, props: { ...component.props, ...propsPatch }, [CORE]: null };
  cc.props.children = prepareChildren(children.length ? children : cc.props.children);
  return cc;
}
var cloneElement = cloneComponent;
function render(component, element2) {
  if (component[CORE] && (component[CORE].container || component[CORE].parent)) {
    throw new Error("Component is already in use");
  }
  return createRoot(element2).render(component);
}
function coreOf(target) {
  var _a7, _b, _c;
  target = (_a7 = target == null ? void 0 : target.current) != null ? _a7 : target;
  for (let node3 = target; node3 == null ? void 0 : node3.nodeType; node3 = node3.parentNode) {
    const core = (_c = (_b = node3[COMPONENT]) == null ? void 0 : _b[CORE]) != null ? _c : rootOf(node3);
    if (core) return core;
  }
  if (target == null ? void 0 : target[CORE]) return target[CORE];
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
  processEffects();
  throwAll(errors);
}
function memo(component) {
  if (typeof component === "object") {
    component[MEMOIZED] = true;
  } else {
    component = { component, [MEMOIZED]: true, [CORE]: null };
  }
  return component;
}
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

// .tmp/src/events.jsx
var SyntheticEvent = class {
  constructor(nativeEvent, currentTarget) {
    var _a7;
    this.nativeEvent = nativeEvent;
    this.type = nativeEvent.type;
    this.target = nativeEvent.target || nativeEvent.srcElement || null;
    this.currentTarget = currentTarget || nativeEvent.currentTarget || null;
    this.timeStamp = (_a7 = nativeEvent.timeStamp) != null ? _a7 : Date.now();
    this.defaultPrevented = !!nativeEvent.defaultPrevented;
    let propagationStopped = false;
    this.isDefaultPrevented = () => this.defaultPrevented;
    this.isPropagationStopped = () => propagationStopped;
    this.preventDefault = () => {
      var _a8;
      (_a8 = nativeEvent.preventDefault) == null ? void 0 : _a8.call(nativeEvent);
      this.defaultPrevented = true;
    };
    this.stopPropagation = () => {
      var _a8;
      (_a8 = nativeEvent.stopPropagation) == null ? void 0 : _a8.call(nativeEvent);
      propagationStopped = true;
    };
    this.persist = () => {
    };
    this.isPersistent = () => true;
    for (let source = nativeEvent; source && source !== Object.prototype; source = Object.getPrototypeOf(source)) {
      for (const key of Object.getOwnPropertyNames(source)) {
        if (key === "constructor" || key in this) continue;
        Object.defineProperty(this, key, {
          configurable: true,
          enumerable: true,
          get() {
            const value = nativeEvent[key];
            return typeof value === "function" ? value.bind(nativeEvent) : value;
          }
        });
      }
    }
  }
};
function createSyntheticEvent(nativeEvent, currentTarget) {
  return new SyntheticEvent(nativeEvent, currentTarget);
}
function releaseSyntheticEvent(event) {
  if (event) event.currentTarget = null;
}
var urgent_events = /* @__PURE__ */ new Set(["input", "change"]);
for (const type of urgent_events) {
  window.addEventListener(type, () => flushUpdates());
}
function wrapListener(fn, opts = {}) {
  const { stopPropagationOnTrueReturn = false } = opts;
  return function handler(nativeEvent) {
    const event = createSyntheticEvent(
      nativeEvent,
      this || nativeEvent.currentTarget || null
    );
    try {
      const result2 = fn(event);
      if (stopPropagationOnTrueReturn && result2 === true) {
        event.stopPropagation();
      }
    } finally {
      releaseSyntheticEvent(event);
    }
    if (nativeEvent.cancelBubble && urgent_events.has(nativeEvent.type)) flushUpdates();
  };
}
function isTypedField(element2) {
  return (element2 == null ? void 0 : element2.tagName) === "TEXTAREA" || (element2 == null ? void 0 : element2.tagName) === "INPUT" && !["checkbox", "radio", "file"].includes(element2.type);
}
function addChangeListener(target, fn, options2 = {}) {
  const listener = (event) => {
    if (event.nativeEvent.type === "input" !== isTypedField(event.target)) return;
    event.type = "change";
    return fn(event);
  };
  const detachers = ["input", "change"].map((type) => addWrappedEventListener(target, type, listener, options2));
  return () => detachers.forEach((detach) => detach());
}
function addWrappedEventListener(target, type, fn, options2 = {}) {
  const handler = wrapListener(fn, options2);
  target.addEventListener(type, handler, options2);
  return () => target.removeEventListener(type, handler, options2);
}

// .tmp/src/proptypes.jsx
function isNullOrUndefined(v) {
  return v === null || v === void 0;
}
function formatComponentName(componentName) {
  return componentName || "<<anonymous>>";
}
function defaultGetDisplayName(x) {
  if (!x) return "Unknown";
  return x.displayName || x.name || "Unknown";
}
function isNode(x) {
  if (x === null || x === void 0) return true;
  if (x === false || x === true) return true;
  if (typeof x === "string" || typeof x === "number") return true;
  if (isValidComponent(x)) return true;
  if (Array.isArray(x)) return x.every(isNode);
  return false;
}
function isValidElementType(x) {
  return typeof x === "function" || typeof x === "string";
}
function createPrimitiveValidator(typeCheck) {
  const validator = function validate(props, propName, componentName, location, propFullName, secret) {
    const value = props[propName];
    if (isNullOrUndefined(value)) return null;
    if (typeCheck(value)) return null;
    const expected = typeCheck.expectedType || "the correct type";
    const actual = value === null ? "null" : typeof value;
    return new Error(
      `Invalid ${location} \`${propFullName}\` of type \`${actual}\` supplied to \`${formatComponentName(componentName)}\`, expected \`${expected}\`.`
    );
  };
  validator.isRequired = function validateRequired(props, propName, componentName, location, propFullName) {
    const value = props[propName];
    if (isNullOrUndefined(value)) {
      return new Error(
        `The ${location} \`${propFullName}\` is marked as required in \`${formatComponentName(componentName)}\`, but its value is \`${value}\`.`
      );
    }
    return validator(props, propName, componentName, location, propFullName);
  };
  return validator;
}
function createPropTypes() {
  const PropTypes2 = {};
  PropTypes2.any = (function() {
    const v = function validateAny(props, propName, componentName, location, propFullName) {
      return null;
    };
    v.isRequired = function validateAnyRequired() {
      return null;
    };
    return v;
  })();
  PropTypes2.array = createPrimitiveValidator((v) => Array.isArray(v));
  PropTypes2.array.expectedType = "array";
  PropTypes2.bool = createPrimitiveValidator((v) => typeof v === "boolean");
  PropTypes2.bool.expectedType = "boolean";
  PropTypes2.func = createPrimitiveValidator((v) => typeof v === "function");
  PropTypes2.func.expectedType = "function";
  PropTypes2.number = createPrimitiveValidator((v) => typeof v === "number" && !Number.isNaN(v));
  PropTypes2.number.expectedType = "number";
  PropTypes2.object = createPrimitiveValidator((v) => typeof v === "object" && v !== null && !Array.isArray(v));
  PropTypes2.object.expectedType = "object";
  PropTypes2.string = createPrimitiveValidator((v) => typeof v === "string");
  PropTypes2.string.expectedType = "string";
  PropTypes2.symbol = createPrimitiveValidator((v) => typeof v === "symbol");
  PropTypes2.symbol.expectedType = "symbol";
  PropTypes2.component = createPrimitiveValidator((v) => isValidComponent(v));
  PropTypes2.component.expectedType = "component";
  PropTypes2.element = createPrimitiveValidator((v) => isValidComponent(v));
  PropTypes2.element.expectedType = "element";
  PropTypes2.node = createPrimitiveValidator((v) => isNode(v));
  PropTypes2.node.expectedType = "node";
  PropTypes2.elementType = createPrimitiveValidator((v) => isValidElementType(v));
  PropTypes2.elementType.expectedType = "elementType";
  PropTypes2.oneOf = function oneOf(values) {
    const allowed = Array.isArray(values) ? values : [];
    const validator = function validateOneOf(props, propName, componentName, location, propFullName) {
      const value = props[propName];
      if (isNullOrUndefined(value)) return null;
      for (let i2 = 0; i2 < allowed.length; i2++) {
        if (value === allowed[i2]) return null;
      }
      const actual = value === null ? "null" : typeof value;
      return new Error(
        `Invalid ${location} \`${propFullName}\` of value \`${String(value)}\` supplied to \`${formatComponentName(componentName)}\`, expected one of [${allowed.map(String).join(", ")}] (received type \`${actual}\`).`
      );
    };
    validator.isRequired = function validateOneOfRequired(props, propName, componentName, location, propFullName) {
      if (isNullOrUndefined(props[propName])) {
        return new Error(
          `The ${location} \`${propFullName}\` is marked as required in \`${formatComponentName(componentName)}\`, but its value is \`${props[propName]}\`.`
        );
      }
      return validator(props, propName, componentName, location, propFullName);
    };
    return validator;
  };
  PropTypes2.oneOfType = function oneOfType(validators) {
    const vlist = validators || [];
    const validator = function validateOneOfType(props, propName, componentName, location, propFullName) {
      const value = props[propName];
      if (isNullOrUndefined(value)) return null;
      for (let i2 = 0; i2 < vlist.length; i2++) {
        const err = vlist[i2](props, propName, componentName, location, propFullName);
        if (err === null) return null;
      }
      return new Error(
        `Invalid ${location} \`${propFullName}\` supplied to \`${formatComponentName(componentName)}\` (none of the allowed types matched).`
      );
    };
    validator.isRequired = function validateOneOfTypeRequired(props, propName, componentName, location, propFullName) {
      if (isNullOrUndefined(props[propName])) {
        return new Error(
          `The ${location} \`${propFullName}\` is marked as required in \`${formatComponentName(componentName)}\`, but its value is \`${props[propName]}\`.`
        );
      }
      return validator(props, propName, componentName, location, propFullName);
    };
    return validator;
  };
  PropTypes2.arrayOf = function arrayOf(innerValidator) {
    const inner = innerValidator;
    const validator = function validateArrayOf(props, propName, componentName, location, propFullName) {
      const value = props[propName];
      if (isNullOrUndefined(value)) return null;
      if (!Array.isArray(value)) {
        return new Error(
          `Invalid ${location} \`${propFullName}\` of type \`${typeof value}\` supplied to \`${formatComponentName(componentName)}\`, expected an array.`
        );
      }
      for (let i2 = 0; i2 < value.length; i2++) {
        const itemPath = `${propFullName}[${i2}]`;
        const itemErr = inner(
          { [propName]: value[i2] },
          propName,
          componentName,
          location,
          itemPath
        );
        if (itemErr !== null) return itemErr;
      }
      return null;
    };
    validator.isRequired = function validateArrayOfRequired(props, propName, componentName, location, propFullName) {
      if (isNullOrUndefined(props[propName])) {
        return new Error(
          `The ${location} \`${propFullName}\` is marked as required in \`${formatComponentName(componentName)}\`, but its value is \`${props[propName]}\`.`
        );
      }
      return validator(props, propName, componentName, location, propFullName);
    };
    return validator;
  };
  PropTypes2.objectOf = function objectOf(innerValidator) {
    const inner = innerValidator;
    const validator = function validateObjectOf(props, propName, componentName, location, propFullName) {
      const value = props[propName];
      if (isNullOrUndefined(value)) return null;
      if (typeof value !== "object" || value === null || Array.isArray(value)) {
        return new Error(
          `Invalid ${location} \`${propFullName}\` of type \`${typeof value}\` supplied to \`${formatComponentName(componentName)}\`, expected an object.`
        );
      }
      const keys = Object.keys(value);
      for (let i2 = 0; i2 < keys.length; i2++) {
        const k = keys[i2];
        const keyPath = `${propFullName}.${k}`;
        const keyErr = inner(
          { [propName]: value[k] },
          propName,
          componentName,
          location,
          keyPath
        );
        if (keyErr !== null) return keyErr;
      }
      return null;
    };
    validator.isRequired = function validateObjectOfRequired(props, propName, componentName, location, propFullName) {
      if (isNullOrUndefined(props[propName])) {
        return new Error(
          `The ${location} \`${propFullName}\` is marked as required in \`${formatComponentName(componentName)}\`, but its value is \`${props[propName]}\`.`
        );
      }
      return validator(props, propName, componentName, location, propFullName);
    };
    return validator;
  };
  function makeShapeValidator(spec, { exact }) {
    const keys = spec ? Object.keys(spec) : [];
    const validator = function validateShapeLike(props, propName, componentName, location, propFullName) {
      const value = props[propName];
      const propIsMissing = isNullOrUndefined(value);
      if (propIsMissing) return null;
      if (typeof value !== "object" || value === null || Array.isArray(value)) {
        return new Error(
          `Invalid ${location} \`${propFullName}\` of type \`${typeof value}\` supplied to \`${formatComponentName(componentName)}\`, expected an object.`
        );
      }
      if (exact) {
        const valueKeys = Object.keys(value);
        for (let i2 = 0; i2 < valueKeys.length; i2++) {
          const k = valueKeys[i2];
          if (!Object.prototype.hasOwnProperty.call(spec, k)) {
            const keyPath = `${propFullName}.${k}`;
            return new Error(
              `Invalid ${location} \`${keyPath}\` supplied to \`${formatComponentName(componentName)}\`: extra key \`${k}\` is not allowed by exact().`
            );
          }
        }
      }
      for (let i2 = 0; i2 < keys.length; i2++) {
        const k = keys[i2];
        const specValidator = spec[k];
        const nestedVal = value[k];
        const nestedPath = `${propFullName}.${k}`;
        if (isNullOrUndefined(nestedVal)) {
          const err2 = specValidator(
            { [propName]: nestedVal },
            propName,
            componentName,
            location,
            nestedPath
          );
          if (err2 !== null) return err2;
          continue;
        }
        const err = specValidator(
          { [propName]: nestedVal },
          propName,
          componentName,
          location,
          nestedPath
        );
        if (err !== null) return err;
      }
      return null;
    };
    validator.isRequired = function validateShapeLikeRequired(props, propName, componentName, location, propFullName) {
      if (isNullOrUndefined(props[propName])) {
        return new Error(
          `The ${location} \`${propFullName}\` is marked as required in \`${formatComponentName(componentName)}\`, but its value is \`${props[propName]}\`.`
        );
      }
      return validator(props, propName, componentName, location, propFullName);
    };
    return validator;
  }
  PropTypes2.shape = function shape(spec) {
    return makeShapeValidator(spec, { exact: false });
  };
  PropTypes2.exact = function exact(spec) {
    return makeShapeValidator(spec, { exact: true });
  };
  PropTypes2.instanceOf = function instanceOf(ClassOrConstructor) {
    const validator = function validateInstanceOf(props, propName, componentName, location, propFullName) {
      const value = props[propName];
      if (isNullOrUndefined(value)) return null;
      if (value instanceof ClassOrConstructor) return null;
      return new Error(
        `Invalid ${location} \`${propFullName}\` supplied to \`${formatComponentName(componentName)}\`: expected instance of \`${defaultGetDisplayName(ClassOrConstructor)}\`.`
      );
    };
    validator.isRequired = function validateInstanceOfRequired(props, propName, componentName, location, propFullName) {
      if (isNullOrUndefined(props[propName])) {
        return new Error(
          `The ${location} \`${propFullName}\` is marked as required in \`${formatComponentName(componentName)}\`, but its value is \`${props[propName]}\`.`
        );
      }
      return validator(props, propName, componentName, location, propFullName);
    };
    return validator;
  };
  const warningCache = /* @__PURE__ */ new Set();
  PropTypes2.checkPropTypes = function checkPropTypes(typeSpecs, values, location, componentName) {
    if (!lilact_default.debug) return;
    if (!typeSpecs) return;
    const specs = typeSpecs;
    const component = formatComponentName(componentName);
    const typeSpecKeys = Object.keys(specs);
    for (let i2 = 0; i2 < typeSpecKeys.length; i2++) {
      const propKey = typeSpecKeys[i2];
      const validator = specs[propKey];
      if (typeof validator !== "function") continue;
      const fullName = propKey;
      const err = validator(values || {}, propKey, component, location, fullName);
      if (err instanceof Error) {
        const cacheKey = `${component}|${location}|${propKey}|${err.message}`;
        if (warningCache.has(cacheKey)) continue;
        warningCache.add(cacheKey);
        if (typeof console !== "undefined" && console.error) {
          console.error(
            `Warning: Failed prop type: ${err.message}`
          );
        }
      }
    }
  };
  return PropTypes2;
}
var PropTypes = createPropTypes();

// .tmp/src/core.jsx
var SVG_NS = "http://www.w3.org/2000/svg";
var XLINK_NS = "http://www.w3.org/1999/xlink";
var ROOT_ENTITY = ":root:";
var root_cores = /* @__PURE__ */ new WeakMap();
var rootOf = (element2) => root_cores.get(element2);
var pass = null;
var committing = null;
var is_reloading = false;
var beginPass = () => ({
  undos: [],
  // functions that restore the cores
  removals: [],
  // changes of the document that should be made before the others
  changes: [],
  // the other ones, and the calls that should be made after them
  rendered: /* @__PURE__ */ new Set()
  // the cores that are rendered
});
var savePoint = () => [pass.undos.length, pass.removals.length, pass.changes.length];
function rollBack([undos, removals, changes]) {
  while (pass.undos.length > undos) pass.undos.pop()();
  pass.removals.length = removals;
  pass.changes.length = changes;
}
function isRendering() {
  return pass !== null;
}
function onRollBack(undo) {
  pass == null ? void 0 : pass.undos.push(undo);
}
function commitPass(current) {
  const errors = [];
  const outer = committing;
  committing = current;
  for (const list of [current.removals, current.changes]) {
    for (const [core, change] of list) {
      try {
        change();
      } catch (e) {
        if (!catchLateError(core, e)) errors.push(e);
      }
    }
  }
  committing = outer;
  return errors;
}
function depthOf(core) {
  let depth = 0;
  while (core = core.parent) depth++;
  return depth;
}
var paused_count = 0;
function holdUpdate(core, is_reload) {
  if (!paused_count) return false;
  let holder = core;
  while (holder && !holder.held_updates) holder = holder.parent;
  if (!holder) return false;
  holder.held_updates.set(core, is_reload || holder.held_updates.get(core));
  return true;
}
function renderCores(cores, is_reload = false) {
  const errors = [];
  const was_reloading = is_reloading;
  const rendered = /* @__PURE__ */ new Set();
  const outer_pass = pass;
  for (const core of [...cores].sort((a, b2) => depthOf(a) - depthOf(b2))) {
    if (core.is_unmounted || rendered.has(core) || holdUpdate(core, is_reload)) continue;
    const current = pass = beginPass();
    is_reloading = is_reload;
    try {
      core.apply();
      pass = null;
      errors.push(...commitPass(current));
      for (const x of current.rendered) rendered.add(x);
    } catch (e) {
      errors.push(e);
    } finally {
      pass = outer_pass;
      is_reloading = was_reloading;
    }
  }
  return errors;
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
  var _a7;
  const stack = [];
  for (let c = core; c; c = c.parent) stack.push(c);
  const error2 = isThenable(e) ? e : traceError(e, null, (_a7 = stack.find((c) => c.location)) == null ? void 0 : _a7.location);
  if (error2.componentStack === void 0 || isThenable(e)) {
    error2.componentStack = stack;
    error2.componentStackLog = stack.map(({ component: { displayName } }) => `in  ${typeof displayName === "function" ? displayName() : displayName}`).join("\n");
  }
  return error2;
}
function catchLateError(core, e) {
  return catchError(core.parent, describeError(core, e), e);
}
function catchError(core, error2, e) {
  for (; core; core = core.parent) {
    if (core.handleError(error2, e)) return true;
  }
  return false;
}
var ComponentCore = class {
  constructor(comp, props) {
    /* 
    
    	// these are commented so they are not allocated by default. i just wanted to keep a list.
    
    	entity = undefined
    
    	ref = undefined;
    
    	context = undefined;
    	state = undefined;
    
    	container = null;
    	outlet = null;
    
    	depo = new ComponentCache;
    
    	element = undefined;
    	mount_state
    
    	next_node
    	loader_args
    
    	is_svg
    
    	*/
    __publicField(this, "component");
    __publicField(this, "props");
    this.component = comp;
    this.props = props || {};
  }
  // Adds a function that is called when the changes are made to the document.
  change(func) {
    (pass != null ? pass : committing).changes.push([this, func]);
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
  // TODO: should componentDidUpdate be called after arranging/appending the outlet or before?
  apply(next_props = ((_a7) => (_a7 = this.next_props) != null ? _a7 : this.props)()) {
    var _a8, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k, _l, _m, _n, _o;
    if (!pass) {
      this.next_props = next_props;
      return throwAll(renderCores([this]));
    }
    if (this.held_updates && this.outlet) {
      this.next_props = next_props;
      holdUpdate(this, is_reloading);
      return;
    }
    const start = savePoint();
    const { is_updated, must_render, is_recovering, props, state, context: context2, element: element2, outlet } = this;
    if (outlet) {
      onRollBack(() => Object.assign(this, { is_updated, must_render, props, state, context: context2, element: element2, outlet }));
    }
    this.is_updated = this.must_render = this.is_recovering = false;
    const { next_state: state_patch } = this;
    delete this.next_props;
    delete this.next_state;
    let next_state = state_patch ? { ...this.state, ...state_patch } : this.state;
    try {
      if (this.outlet && this[MEMOIZED] && !is_updated && !must_render) {
        if (shallowEqual(this.props, next_props, "children") && shallowEqual((_a8 = this.props) == null ? void 0 : _a8.children, next_props == null ? void 0 : next_props.children)) return;
      }
      if (lilact_default.debug) {
        if ((_b = this.entity) == null ? void 0 : _b.propTypes) {
          PropTypes.checkPropTypes(this.entity.propTypes, next_props, "prop", this.entity.name);
        } else if ((_c = this.component) == null ? void 0 : _c.propTypes) {
          PropTypes.checkPropTypes(this.component.propTypes, next_props, "prop", this.component.name);
        }
      }
      const defaultProps = ((_d = this.entity) == null ? void 0 : _d.defaultProps) || ((_f = (_e = this.component) == null ? void 0 : _e.constructor) == null ? void 0 : _f.defaultProps);
      if (defaultProps) {
        next_props = {
          ...defaultProps,
          ...next_props || {}
        };
      }
      if ((next_props == null ? void 0 : next_props.style) && typeof next_props.style === "object" && !next_props.style[CLONED_STYLE]) {
        next_props.style = { ...next_props.style, [CLONED_STYLE]: true };
      }
      if (((_h = (_g = this == null ? void 0 : this.parent) == null ? void 0 : _g.component) == null ? void 0 : _h.context) || ((_j = (_i = this == null ? void 0 : this.parent) == null ? void 0 : _i.component) == null ? void 0 : _j.getChildContext)) {
        this.context = { ...this.parent.component.context, ...(_l = (_k = this.parent.component).getChildContext) == null ? void 0 : _l.call(_k) };
        if (lilact_default.debug && this.component.constructor.contextTypes) {
          PropTypes.checkPropTypes(this.component.constructor.contextTypes, this.context, "context", this.entity.name);
        }
      }
      if ((_m = this.entity) == null ? void 0 : _m.getDerivedStateFromProps) {
        const derived_state = this.entity.getDerivedStateFromProps(next_props, next_state != null ? next_state : {});
        if (derived_state) next_state = { ...next_state, ...derived_state };
      }
      if (this.component.shouldComponentUpdate && this.outlet && !must_render && !this.component.shouldComponentUpdate(next_props, next_state, this.context)) {
        this.props = next_props;
        this.state = next_state;
        return;
      }
      pass.rendered.add(this);
      if (this.entity === ROOT_ENTITY) {
        if (root_cores.get(this.element) !== this) this.change(() => this.takeElement());
      } else if (typeof this.entity === "string") {
        checkInnerHTML(next_props);
        if (!(this.element instanceof Element)) {
          if (this.is_svg || this.container.is_svg && this.container.entity !== "foreignObject") {
            this.is_svg = true;
            this.element = document.createElementNS(SVG_NS, this.entity);
          } else {
            this.element = document.createElement(this.entity);
          }
          if (next_props == null ? void 0 : next_props.defaultValue) this.element.value = String(next_props.defaultValue).slice(0, next_props == null ? void 0 : next_props.maxLength);
          if (next_props == null ? void 0 : next_props.defaultChecked) this.element.checked = next_props.defaultChecked;
          this.element[COMPONENT] = this.component;
        }
        this.change(() => this.updateElementProps(next_props));
      }
      if (this.component.componentWillReceiveProps) {
        this.component.componentWillReceiveProps(next_props);
      }
      if (this.component.componentWillUpdate) {
        this.component.componentWillUpdate(next_props, next_state);
      }
      this.props = next_props;
      this.state = next_state;
      this.outlet = this.renderChildren(next_props);
      (_n = this.scheduled_effects) == null ? void 0 : _n.forEach((x) => x.add());
      this.scheduled_effects = void 0;
      if (this.element) this.change(() => this.arrangeOutlet());
      if (this.handles) {
        for (const handle of this.handles) this.change(handle);
        delete this.handles;
      }
      const { ref } = next_props;
      if (ref && !this.entity[FORWARDED]) {
        this.change(() => {
          if (typeof ref === "function") ref(this.element || this.component);
          else ref.current = this.element || this.component;
        });
      }
      if (this.component.componentDidUpdate) {
        const { last_snapshot } = this;
        this.change(() => this.component.componentDidUpdate(props, state, last_snapshot));
      }
      delete this.last_snapshot;
    } catch (e) {
      const error2 = describeError(this, e);
      (_o = this.scheduled_effects) == null ? void 0 : _o.forEach((x) => x.cancel());
      this.scheduled_effects = void 0;
      if (isThenable(e)) {
        if (catchError(this, error2, e)) return;
        throw e;
      }
      rollBack(start);
      if (is_recovering || !this.handleError(error2, e)) throw e;
    }
  }
  // Renders the component and what is in it, and returns the cores of its children.
  renderChildren(props) {
    var _a7, _b;
    const ref = this.entity[FORWARDED] ? (_a7 = props.ref) != null ? _a7 : null : { current: this.element || this.component };
    let outlet;
    if (this.hooks !== void 0) {
      this.hook_index = 0;
      lilact_default.current_component = [this, lilact_default.current_component];
      try {
        outlet = this.component.render(props, ref);
      } finally {
        lilact_default.current_component = lilact_default.current_component[1];
      }
    } else {
      outlet = this.component.render(ref);
    }
    if (this.portal) this.element = this.portal;
    (_b = this.cache) == null ? void 0 : _b.begin();
    const cores = [];
    const renderItem = (item, slot) => {
      if (item === void 0 || item === null || typeof item === "boolean") return;
      if (typeof item === "function") {
        renderItem(this.childFunctionHandler(item), slot);
      } else if (item.constructor.name === "Array") {
        item.forEach((x, i2) => {
          var _a8, _b2;
          return renderItem(x, `${slot}.${(_b2 = (_a8 = item[SLOTS]) == null ? void 0 : _a8[i2]) != null ? _b2 : i2}`);
        });
      } else {
        if (typeof item !== "object") item = { [TEXT]: String(item) };
        const core = prepareCore(this, item, slot);
        cores.push(core);
        if (item[TEXT] === void 0) {
          core.container = this.element ? this : this.container;
          core.apply(item.props);
        } else if (!core.element) {
          core.element = document.createTextNode(item[TEXT]);
        } else if (core[TEXT] !== item[TEXT]) {
          const text = core[TEXT];
          onRollBack(() => {
            core[TEXT] = text;
          });
          core[TEXT] = item[TEXT];
          this.change(() => {
            core.element.textContent = item[TEXT];
          });
        }
      }
    };
    renderItem(outlet, "");
    const { cache: cache3 } = this;
    if (cache3) {
      const { current_map } = cache3;
      if (current_map.size) onRollBack(() => {
        cache3.current_map = current_map;
      });
      for (const core of cache3.commit()) {
        pass.removals.push([this, () => removeCore(core)]);
      }
    }
    return cores;
  }
  // Returns true if the component catches the error of its children.
  handleError(error2, e) {
    var _a7;
    const { component, entity } = this;
    if (this.is_unmounted || !component.componentDidCatch && !(entity == null ? void 0 : entity.getDerivedStateFromError)) return false;
    if (isThenable(e) && !entity.catchesPromises) return false;
    const { is_updated } = this;
    this.is_updated = false;
    if (entity == null ? void 0 : entity.getDerivedStateFromError) {
      let state;
      try {
        state = entity.getDerivedStateFromError.call(this, error2);
      } catch (x) {
        if (x === error2 || x === e) return false;
        throw x;
      }
      if (state) component.setState(state);
    }
    (_a7 = component.componentDidCatch) == null ? void 0 : _a7.call(component, error2, { componentStack: error2.componentStack, componentStackLog: error2.componentStackLog });
    this.is_recovering = this.is_updated;
    this.is_updated || (this.is_updated = is_updated);
    return true;
  }
  // A root clears its element when it has something to put in it.
  takeElement() {
    var _a7;
    (_a7 = root_cores.get(this.element)) == null ? void 0 : _a7.cleanup();
    root_cores.set(this.element, this);
    this.element.innerHTML = "";
  }
  async cleanup() {
    var _a7, _b, _c, _d, _e, _f, _g, _h;
    if (this.is_unmounted) return;
    this.is_unmounted = true;
    this.resume();
    unregisterComponentCore(this);
    (_a7 = this.providers) == null ? void 0 : _a7.forEach((x) => x.consumers.delete(this));
    const promises = [];
    const errors = [];
    const attempt = (func) => {
      try {
        promises.push(func());
      } catch (e) {
        errors.push(e);
      }
    };
    const ref = ((_b = this.entity) == null ? void 0 : _b[FORWARDED]) ? null : (_c = this.props) == null ? void 0 : _c.ref;
    attempt(() => {
      if (typeof ref === "function") ref(null);
      else if (ref && ref.current === (this.element || this.component)) ref.current = null;
    });
    attempt(() => {
      var _a8, _b2;
      return (_b2 = (_a8 = this.component).componentWillUnmount) == null ? void 0 : _b2.call(_a8);
    });
    if (!this.portal && this.entity !== ROOT_ENTITY) (_d = this.element) == null ? void 0 : _d.remove();
    for (const core of (_e = this.outlet) != null ? _e : []) attempt(() => removeCore(core));
    for (const c of (_g = (_f = this.props) == null ? void 0 : _f.children) != null ? _g : []) {
      if (c == null ? void 0 : c.cleanup) attempt(() => c.cleanup());
    }
    for (const h of (_h = this.hooks) != null ? _h : []) {
      if (typeof h.cleanup === "function") attempt(() => h.cleanup());
    }
    await Promise.all(promises);
    throwAll(errors);
  }
  updateElementProps(patch, force = false) {
    var _a7, _b, _c, _d, _e, _f, _g;
    const element2 = this.element;
    const previous = (_a7 = this.applied_props) != null ? _a7 : {};
    if (this.entity === "input") {
      if (!(patch == null ? void 0 : patch.type)) patch.type = "text";
      if (patch.type !== element2.type) {
        element2.type = patch.type;
      }
    } else if (this.entity === "select") {
      if (typeof patch.value === "string" && patch.value !== element2.value) {
        element2.value = patch.value;
      }
    } else if (this.entity === "option") {
      if (((_e = (_d = (_c = (_b = this.container) == null ? void 0 : _b.props) == null ? void 0 : _c.value) == null ? void 0 : _d.constructor) == null ? void 0 : _e.name) === "Array") {
        patch.selected = this.container.props.value.indexOf(patch.value) !== -1;
      } else if (typeof ((_g = (_f = this.container) == null ? void 0 : _f.props) == null ? void 0 : _g.value) === "string") {
        patch.selected = this.container.props.value === patch.value;
      }
    }
    for (const a in { ...previous, ...patch }) {
      const al = a.toLowerCase();
      if (special_attributes.has(al) || !force && lilact_default.defaultIsEqual(patch[a], previous[a])) continue;
      this.updateElementProp(a, al, patch[a], previous[a]);
    }
    if ((this.entity === "input" || this.entity === "textarea") && patch.value !== void 0 && patch.value !== null) {
      const value = String(patch.value).slice(0, patch.maxLength);
      if (value !== element2.value) element2.value = value;
    }
    if (patch == null ? void 0 : patch.action) {
      element2.onsubmit = patch.action;
    } else {
      element2.onsubmit = void 0;
    }
    this.updateElementClass(patch);
    this.applied_props = patch;
  }
  updateElementProp(a, al, value, previous) {
    var _a7, _b, _c, _d, _e;
    const element2 = this.element;
    const event = events_set.has(al) ? al : capture_events_set[al];
    const is_empty = value === void 0 || value === null;
    if (event) {
      (_a7 = this.event_detachers) != null ? _a7 : this.event_detachers = {};
      (_c = (_b = this.event_detachers)[al]) == null ? void 0 : _c.call(_b);
      delete this.event_detachers[al];
      if (typeof value === "function") {
        const options2 = event === al ? {} : { capture: true };
        this.event_detachers[al] = event === "onchange" ? addChangeListener(element2, value, options2) : lilact_default.addWrappedEventListener(element2, event.substring(2), value, options2);
      }
    } else if (a === "dangerouslySetInnerHTML") {
      if ((value == null ? void 0 : value.__html) !== (previous == null ? void 0 : previous.__html)) element2.innerHTML = (_d = value == null ? void 0 : value.__html) != null ? _d : "";
    } else if (a === "style") {
      if (is_empty) {
        element2.removeAttribute("style");
      } else if (typeof value === "string") {
        element2.style = value;
      } else {
        if (typeof previous === "string") element2.style = "";
        this.updateElementStyle(value, typeof previous === "object" ? previous : {});
      }
    } else if (boolean_html_attributes_set.has(a)) {
      const v = toBool(value);
      if (v !== element2[a]) {
        element2[a] = v;
      }
    } else if (a === "autoFocus") {
      element2["autofocus"] = toBool(value);
    } else if (al !== "value" || ["input", "textarea", "select"].indexOf(this.entity) === -1) {
      const name = (_e = attribute_names[a]) != null ? _e : a;
      if (is_empty || value === false && !a.startsWith("data-") && !a.startsWith("aria-")) {
        element2.removeAttribute(name);
      } else {
        if (name.startsWith("xlink:")) element2.setAttributeNS(XLINK_NS, name, value);
        else element2.setAttribute(name, value);
      }
    }
  }
  updateElementStyle(patch, previous) {
    var _a7;
    const { style } = this.element;
    for (const x in { ...previous, ...patch }) {
      let value = (_a7 = patch[x]) != null ? _a7 : "";
      if (value !== "" && length_css_attributes_set.has(x) && isFinite(value)) value += "px";
      if (x.startsWith("--")) style.setProperty(x, value);
      else style[x] = value;
    }
  }
  updateElementClass(patch = this.props) {
    var _a7, _b, _c, _d, _e;
    const text = `${(_b = (_a7 = patch == null ? void 0 : patch.className) != null ? _a7 : patch == null ? void 0 : patch.class) != null ? _b : ""} ${(_d = (_c = this.parent) == null ? void 0 : _c[CHILD_CLASS_ADDENDUM]) != null ? _d : ""}`.trim();
    if (text === ((_e = this.applied_class) != null ? _e : "")) return;
    this.applied_class = text;
    const names = new Set(text.split(/\s+/g).filter(Boolean));
    const { classList } = this.element;
    for (const n of Array.from(classList)) {
      if (!names.has(n)) classList.remove(n);
    }
    for (const n of names) {
      if (!classList.contains(n)) classList.add(n);
    }
  }
  appendElement(core) {
    if (core.portal) return;
    const is_new = core.element.parentNode === null;
    if (core.element === this.next_node) {
      this.next_node = core.element.nextSibling;
    } else {
      this.element.insertBefore(core.element, this.next_node);
    }
    if (is_new) this.callDidMount(core);
  }
  // it is called after all the changes are made.
  callDidMount(core) {
    var _a7;
    if ((_a7 = core.component) == null ? void 0 : _a7.componentDidMount) core.change(() => core.component.componentDidMount());
  }
  arrangeOutlet() {
    this.next_node = this.element.firstChild;
    this.arrangeCores(this.outlet);
    this.next_node = null;
  }
  arrangeCores(cores) {
    for (const core of cores) {
      if (core.element) {
        core.container = this;
        this.appendElement(core);
      } else {
        if (core.outlet) this.arrangeCores(core.outlet);
        if (!core.mounted) {
          core.mounted = true;
          this.callDidMount(core);
        }
      }
    }
  }
  // note: override this to tailor function children like <Transition>{(state)=>{...}}</Transition>
  childFunctionHandler(func) {
    return func(this.state);
  }
};
function removeCore(core) {
  var _a7;
  if (core.cleanup) return core.cleanup();
  (_a7 = core.element) == null ? void 0 : _a7.remove();
}
function checkInnerHTML({ dangerouslySetInnerHTML: value, children }) {
  if (value === void 0 || value === null) return;
  if (typeof value !== "object" || !("__html" in value)) {
    throw new Error("dangerouslySetInnerHTML should be in the form of {__html: ...}.");
  }
  if (children == null ? void 0 : children.length) {
    throw new Error("dangerouslySetInnerHTML can not be used on an element that has children.");
  }
}
function prepareCore(parent, core, slot) {
  var _a7, _b, _c;
  try {
    (_a7 = parent.cache) != null ? _a7 : parent.cache = new ComponentCache(parent);
    const isText = core[TEXT] !== void 0;
    const isExistingCore = core instanceof ComponentCore;
    const entity = isText ? void 0 : resolveHotEntity(core.entity);
    const loc = (_b = core.props) == null ? void 0 : _b[LOCATION];
    const hasExplicitKey = !isText && core.props && core.props.key !== void 0 && core.props.key !== null;
    let key;
    if (isText) {
      key = "::text";
    } else if (hasExplicitKey) {
      key = core.props.key;
    } else if (typeof entity === "function") {
      key = getHotEntityCacheToken(entity);
    } else {
      key = entity;
    }
    const isMatchedByOrder = is_reloading || isKeyed(core);
    const picked = parent.cache.pick(
      key,
      isMatchedByOrder ? void 0 : slot,
      () => isText ? { [TEXT]: core[TEXT] } : isExistingCore ? core : constructFunc(core, parent)[CORE],
      entity,
      is_reloading
    );
    picked.slot = slot;
    if (loc) picked.location = loc;
    return picked;
  } catch (e) {
    if ((_c = core == null ? void 0 : core.component) == null ? void 0 : _c.componentDidCatch) {
      core.component.componentDidCatch(e);
    } else {
      throw e;
    }
  }
}
function constructFunc(core, parent) {
  let comp = core;
  if (core[TEXT] === void 0) {
    let entity = core.entity;
    let memoized = false;
    if (typeof entity === "object") {
      if (entity[MEMOIZED]) {
        memoized = entity[MEMOIZED];
        entity = entity.component;
      } else {
        throw new Error("Invalid component.");
      }
    }
    entity = resolveHotEntity(entity);
    if (typeof entity === "string") {
      comp = new HTMLComponent(entity, core.props);
    } else if (isClass(entity)) {
      if (entity == null ? void 0 : entity.defaultProps) {
        core.props = {
          ...entity.defaultProps,
          ...core.props
        };
      }
      comp = new entity(core.props);
      const desc = Object.getOwnPropertyDescriptor(comp, "state");
      if (desc) {
        if (typeof desc.get !== "function" && typeof desc.set !== "function") {
          comp[CORE].state = comp.state;
          Object.defineProperty(comp, "state", {
            get() {
              return this[CORE].state;
            },
            set(value) {
              if (this[CORE].state === void 0) {
                this[CORE].state = value;
              } else {
                throw new Error(
                  "Assigning component state this way is not allowed."
                );
              }
            }
          });
        }
      }
    } else if (typeof entity === "function") {
      if (entity == null ? void 0 : entity.defaultProps) {
        core.props = {
          ...entity.defaultProps,
          ...core.props
        };
      }
      comp = new Component(core.props);
      comp.render = entity.bind(comp);
      comp[CORE].hooks = [];
      comp[CORE].hook_index = 0;
    } else {
      throw new Error(`Error in constructing component (${String(core.entity)}).`);
    }
    comp[CORE].entity = entity;
    registerComponentCore(comp[CORE]);
    if (typeof entity === "function") onRollBack(() => unregisterComponentCore(comp[CORE]));
    if (core.container) {
      comp[CORE].container = core.container;
    }
    if (memoized) {
      comp[CORE][MEMOIZED] = true;
    }
  }
  if (parent instanceof ComponentCore) {
    comp[CORE].parent = parent;
  }
  return comp;
}
var special_attributes = /* @__PURE__ */ new Set([
  "classname",
  "ref",
  "action",
  "lilact_jsx_loc",
  "children",
  "key",
  "defaultvalue",
  "defaultchecked"
]);
var events_set = /* @__PURE__ */ new Set([
  "onafterprint",
  "onbeforeprint",
  "onbeforeunload",
  "onerror",
  "onhashchange",
  "onload",
  "onmessage",
  "onoffline",
  "ononline",
  "onpagehide",
  "onpageshow",
  "onpopstate",
  "onresize",
  "onstorage",
  "onunload",
  "onblur",
  "onchange",
  "oncontextmenu",
  "onfocus",
  "oninput",
  "oninvalid",
  "onreset",
  "onsearch",
  "onselect",
  "onsubmit",
  "oncancel",
  "onkeydown",
  "onkeypress",
  "onkeyup",
  "onclick",
  "ondblclick",
  "onmousedown",
  "onmousemove",
  "onmouseout",
  "onmouseover",
  "onmouseup",
  "onmousewheel",
  "onwheel",
  "ondrag",
  "ondragend",
  "ondragenter",
  "ondragleave",
  "ondragover",
  "ondragstart",
  "ondrop",
  "onscroll",
  "oncopy",
  "oncut",
  "onpaste",
  "onabort",
  "oncanplay",
  "oncanplaythrough",
  "oncuechange",
  "ondurationchange",
  "onemptied",
  "onended",
  "onerror",
  "onloadeddata",
  "onloadedmetadata",
  "onloadstart",
  "onpause",
  "onplay",
  "onplaying",
  "onprogress",
  "onratechange",
  "onseeked",
  "onseeking",
  "onstalled",
  "onsuspend",
  "ontimeupdate",
  "onvolumechange",
  "onwaiting",
  "ontoggle",
  "onpointerdown",
  "onpointerup",
  "onpointermove",
  "onpointercancel",
  "onpointerover",
  "onpointerout",
  "onpointerenter",
  "onpointerleave"
]);
var capture_events_set = {};
for (const x of events_set) {
  capture_events_set[x + "capture"] = x;
}
var length_css_attributes_set = /* @__PURE__ */ new Set([
  "width",
  "height",
  "minWidth",
  "minHeight",
  "maxWidth",
  "maxHeight",
  "top",
  "right",
  "bottom",
  "left",
  "margin",
  "marginTop",
  "marginRight",
  "marginBottom",
  "marginLeft",
  "padding",
  "paddingTop",
  "paddingRight",
  "paddingBottom",
  "paddingLeft",
  "borderWidth",
  "borderTopWidth",
  "borderRightWidth",
  "borderBottomWidth",
  "borderLeftWidth",
  "outlineWidth",
  "fontSize",
  "letterSpacing",
  "wordSpacing",
  "textIndent",
  "borderRadius",
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomLeftRadius",
  "borderBottomRightRadius",
  "columnGap",
  "rowGap",
  "gap"
]);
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
  "playsInline",
  "allowFullScreen"
]);
var attribute_names = {
  htmlFor: "for",
  acceptCharset: "accept-charset",
  httpEquiv: "http-equiv",
  xlinkHref: "xlink:href",
  xlinkTitle: "xlink:title",
  xmlLang: "xml:lang",
  xmlSpace: "xml:space",
  xmlnsXlink: "xmlns:xlink"
};
for (const name of [
  "accent-height",
  "alignment-baseline",
  "arabic-form",
  "baseline-shift",
  "cap-height",
  "clip-path",
  "clip-rule",
  "color-interpolation",
  "color-interpolation-filters",
  "color-profile",
  "color-rendering",
  "dominant-baseline",
  "enable-background",
  "fill-opacity",
  "fill-rule",
  "flood-color",
  "flood-opacity",
  "font-family",
  "font-size",
  "font-size-adjust",
  "font-stretch",
  "font-style",
  "font-variant",
  "font-weight",
  "glyph-name",
  "glyph-orientation-horizontal",
  "glyph-orientation-vertical",
  "horiz-adv-x",
  "horiz-origin-x",
  "image-rendering",
  "letter-spacing",
  "lighting-color",
  "marker-end",
  "marker-mid",
  "marker-start",
  "overline-position",
  "overline-thickness",
  "paint-order",
  "panose-1",
  "pointer-events",
  "rendering-intent",
  "shape-rendering",
  "stop-color",
  "stop-opacity",
  "strikethrough-position",
  "strikethrough-thickness",
  "stroke-dasharray",
  "stroke-dashoffset",
  "stroke-linecap",
  "stroke-linejoin",
  "stroke-miterlimit",
  "stroke-opacity",
  "stroke-width",
  "text-anchor",
  "text-decoration",
  "text-rendering",
  "transform-origin",
  "underline-position",
  "underline-thickness",
  "unicode-bidi",
  "unicode-range",
  "units-per-em",
  "v-alphabetic",
  "v-hanging",
  "v-ideographic",
  "v-mathematical",
  "vector-effect",
  "vert-adv-y",
  "vert-origin-x",
  "vert-origin-y",
  "word-spacing",
  "writing-mode",
  "x-height"
]) {
  attribute_names[name.replace(/-(.)/g, (_, x) => x.toUpperCase())] = name;
}

// .tmp/src/styles.jsx
var STAGES = ["evaluate", "render", "later"];
var evaluating = [];
var { cache: cache2 } = emotion_css_esm_exports;
function stageOf(module2) {
  return evaluating.includes(module2) ? "evaluate" : isRendering() ? "render" : "later";
}
function createGroup(replaced) {
  var _a7, _b;
  const sheet2 = new cache2.sheet.constructor({
    key: `${cache2.key}-global`,
    nonce: cache2.sheet.nonce,
    container: cache2.sheet.container,
    speedy: cache2.sheet.isSpeedy
  });
  sheet2.before = (_b = (_a7 = replaced == null ? void 0 : replaced.sheet.tags[replaced.sheet.tags.length - 1]) == null ? void 0 : _a7.nextSibling) != null ? _b : null;
  return { sheet: sheet2, inserted: {}, imports: /* @__PURE__ */ new Set() };
}
function currentGroup(module2) {
  var _a7, _b, _c;
  const groups = (_a7 = module2.groups) != null ? _a7 : module2.groups = {};
  const stage = stageOf(module2);
  const previous = (_b = module2.previous_groups) == null ? void 0 : _b[stage];
  if (!groups[stage] || groups[stage].is_old) {
    const old = (_c = groups[stage]) != null ? _c : previous;
    groups[stage] = createGroup(old);
    if (old && !module2.previous_groups) old.sheet.flush();
  }
  return groups[stage];
}
function addStyles(module2, args) {
  var _a7, _b;
  const { sheet: sheet2, inserted } = currentGroup(module2);
  const { sheet: main_sheet, inserted: main_inserted } = cache2;
  if (!((_a7 = sheet2.before) == null ? void 0 : _a7.isConnected)) sheet2.before = (_b = main_sheet.tags[0]) != null ? _b : null;
  cache2.sheet = sheet2;
  cache2.inserted = inserted;
  try {
    injectGlobal(...args);
  } finally {
    cache2.sheet = main_sheet;
    cache2.inserted = main_inserted;
  }
  setActive(module2, !module2.is_inactive);
}
function setActive(module2, is_active) {
  var _a7, _b, _c;
  module2.is_inactive = !is_active;
  for (const stage of STAGES) {
    for (const tag of (_c = (_b = (_a7 = module2.groups) == null ? void 0 : _a7[stage]) == null ? void 0 : _b.sheet.tags) != null ? _c : []) {
      if (is_active) tag.removeAttribute("media");
      else tag.setAttribute("media", "not all");
    }
  }
}
function refresh() {
  if (evaluating.length) return;
  const used = /* @__PURE__ */ new Set();
  const visit = (module2) => {
    var _a7, _b;
    if (used.has(module2)) return;
    used.add(module2);
    for (const stage of STAGES) (_b = (_a7 = module2.groups) == null ? void 0 : _a7[stage]) == null ? void 0 : _b.imports.forEach(visit);
  };
  const modules = Object.values(required_scripts);
  for (const module2 of modules) if (module2.is_root) visit(module2);
  for (const module2 of modules) {
    if (used.has(module2) === Boolean(module2.is_inactive)) setActive(module2, used.has(module2));
  }
}
function addImport(module2, importer) {
  if (importer) {
    currentGroup(importer).imports.add(module2);
  } else if (!module2.is_root) {
    module2.is_root = !Object.values(required_scripts).some((x) => STAGES.some((stage) => {
      var _a7, _b;
      return (_b = (_a7 = x.groups) == null ? void 0 : _a7[stage]) == null ? void 0 : _b.imports.has(module2);
    }));
  }
  refresh();
}
function beginModule(module2) {
  var _a7;
  module2.previous_groups = (_a7 = module2.groups) != null ? _a7 : {};
  module2.groups = {};
  evaluating.push(module2);
}
function endEvaluation(module2) {
  const index2 = evaluating.lastIndexOf(module2);
  if (index2 !== -1) evaluating.splice(index2, 1);
}
function endModule(module2, is_successful) {
  endEvaluation(module2);
  const { groups, previous_groups } = module2;
  const removed = is_successful ? previous_groups : groups;
  module2.previous_groups = void 0;
  if (!is_successful) module2.groups = previous_groups;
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
function setStylesheet(module2, css2) {
  module2.code = String(css2);
  module2.loaded = true;
  beginModule(module2);
  addStyles(module2, [module2.code]);
  endModule(module2, true);
}
function isStylesheet(path2) {
  return /\.css(\?.*)?$/.test(path2);
}
var emotions = /* @__PURE__ */ new WeakMap();
function emotionOf(module2) {
  if (!module2) return emotion;
  if (!emotions.has(module2)) {
    const scoped = { ...emotion, injectGlobal: (...args) => addStyles(module2, args) };
    scoped.default = scoped;
    emotions.set(module2, scoped);
  }
  return emotions.get(module2);
}
var emotion = {
  ...emotion_css_esm_exports,
  injectGlobal(...args) {
    const module2 = evaluating[evaluating.length - 1];
    if (module2) addStyles(module2, args);
    else injectGlobal(...args);
  },
  flush() {
    var _a7;
    flush();
    for (const module2 of Object.values(required_scripts)) {
      for (const stage of STAGES) {
        const group = (_a7 = module2.groups) == null ? void 0 : _a7[stage];
        group == null ? void 0 : group.sheet.flush();
        if (group) group.inserted = {};
      }
    }
  }
};
emotion.default = emotion;

// .tmp/src/hooks.jsx
var hooks_exports = {};
__export(hooks_exports, {
  createContext: () => createContext,
  startTransition: () => startTransition,
  useActionState: () => useActionState,
  useCallback: () => useCallback,
  useContext: () => useContext,
  useDebugValue: () => useDebugValue,
  useDeferredValue: () => useDeferredValue,
  useEffect: () => useEffect,
  useHook: () => useHook,
  useId: () => useId,
  useImperativeHandle: () => useImperativeHandle,
  useInsertionEffect: () => useInsertionEffect,
  useLayoutEffect: () => useLayoutEffect,
  useLocalStorage: () => useLocalStorage,
  useMemo: () => useMemo,
  useReducer: () => useReducer,
  useRef: () => useRef,
  useState: () => useState,
  useTransition: () => useTransition
});
function useHook() {
  const core = lilact_default.current_component[0];
  if (core.hooks[core.hook_index] === void 0) {
    core.hooks.push({});
  }
  return core.hooks[core.hook_index++];
}
function useState(initialValue) {
  const hk = useHook();
  if (isEmpty(hk)) {
    if (typeof initialValue === "function") hk.value = initialValue();
    else hk.value = initialValue;
    hk.set_func = function(core, hk2, value) {
      if (typeof value === "function") hk2.value = value(hk2.value);
      else hk2.value = value;
      core.component.forceUpdate();
    }.bind(void 0, lilact_default.current_component[0], hk);
  }
  return [hk.value, hk.set_func];
}
function useCallback(callback, deps) {
  if (deps !== void 0 && !Array.isArray(deps) && deps !== null && typeof deps !== "object") {
    throw new Error("Callback dependencies must be an array, object  or omitted.");
  }
  const hk = useHook();
  if (!isEmpty(hk)) {
    if (deps !== void 0 && (hk == null ? void 0 : hk.deps) !== void 0 && shallowEqual(deps, hk.deps)) {
      return hk.callback;
    }
  }
  if (hk == null ? void 0 : hk.cleanup) {
    hk.cleanup();
  }
  hk.deps = deps;
  hk.callback = callback;
  return hk.callback;
}
function createContext(defaultValue) {
  const prov = function({ value, children }) {
    var _a7;
    const core = this[CORE];
    for (const [consumer, seen] of (_a7 = core.consumers) != null ? _a7 : []) {
      if (Object.is(seen, value)) continue;
      for (let c = consumer; c && c !== core; c = c.parent) c.must_render = true;
    }
    return children;
  };
  return {
    default: defaultValue,
    Provider: prov
  };
}
function useContext(context2) {
  var _a7, _b;
  const consumer = lilact_default.current_component[0];
  let core = consumer == null ? void 0 : consumer.parent;
  while (core && core.entity !== context2.Provider) {
    core = core.parent;
  }
  if (!core) return context2.default;
  const { value } = core.props;
  ((_a7 = core.consumers) != null ? _a7 : core.consumers = /* @__PURE__ */ new Map()).set(consumer, value);
  ((_b = consumer.providers) != null ? _b : consumer.providers = /* @__PURE__ */ new Set()).add(core);
  return value === void 0 ? context2.default : value;
}
function useId(prefix2 = "N") {
  const hk = useHook();
  if (isEmpty(hk)) {
    hk.id = prefix2 + lilact_default.id_num++;
  }
  return hk.id;
}
function useTransition() {
  const hk = useHook();
  if (isEmpty(hk)) {
    hk.count = 0;
    hk.func = (async function(core, hk2, fn) {
      if (hk2.count === 0) {
        core.component.forceUpdate();
      }
      hk2.count++;
      try {
        return await fn();
      } finally {
        hk2.count--;
        if (hk2.count === 0) {
          core.component.forceUpdate();
        }
      }
    }).bind(void 0, lilact_default.current_component[0], hk);
  }
  return [hk.count != 0, hk.func];
}
function useLocalStorage(key, initialValue) {
  if (Array.isArray(key)) key = key.join(":");
  const hk = useHook();
  let val;
  try {
    val = JSON.parse(localStorage[key]);
  } catch (e) {
  }
  if (val === void 0) {
    if (typeof initialValue === "function") initialValue = initialValue();
    val = initialValue;
    localStorage[key] = JSON.stringify(val);
  }
  if (isEmpty(hk)) {
    hk.value = val;
    hk.set_func = function(core, hk2, val2) {
      if (typeof val2 === "function") val2 = val2(hk2.value);
      if (val2 === hk2.value) return;
      localStorage[key] = JSON.stringify(val2);
      hk2.value = val2;
      core.component.forceUpdate();
    }.bind(void 0, lilact_default.current_component[0], hk);
  }
  return [hk.value, hk.set_func];
}
function useRef(initialValue = null) {
  const hk = useHook();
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
function scheduleEffect(name, effects, effect, deps) {
  var _a7;
  checkDeps(name, deps);
  const hk = useHook();
  const core = lilact_default.current_component[0];
  if (!isEmpty(hk)) {
    if (deps !== void 0 && hk.deps !== void 0 && shallowEqual(deps, hk.deps)) return;
  }
  const attempt = async (func) => {
    try {
      await func();
    } catch (e) {
      if (!catchLateError(core, e)) throw e;
    }
  };
  const cleanup = () => attempt(() => {
    const func = hk.cleanup;
    hk.cleanup = void 0;
    if (typeof func === "function") return func();
  });
  const run2 = () => attempt(async () => {
    if (core.is_unmounted) return;
    if (hk.cleanup) cleanup();
    let result2 = effect();
    if (isThenable(result2)) result2 = await result2;
    hk.cleanup = result2;
    if (core.is_unmounted) cleanup();
  });
  const scheduled = { cleanup, run: run2 };
  const previous_deps = hk.deps;
  hk.deps = deps;
  const cancel = () => {
    hk.deps = previous_deps;
    effects.delete(scheduled);
  };
  onRollBack(cancel);
  (_a7 = core.scheduled_effects) != null ? _a7 : core.scheduled_effects = [];
  core.scheduled_effects.push({ add: () => effects.add(scheduled), cancel });
  NATIVE_TIMERS.clearTimeout(lilact_default.effect_timeout);
  lilact_default.effect_timeout = NATIVE_TIMERS.setTimeout(lilact_default.processEffects, 0);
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
  const hk = useHook();
  if (!isEmpty(hk)) {
    if (deps !== void 0 && (hk == null ? void 0 : hk.deps) !== void 0 && shallowEqual(deps, hk.deps)) {
      return hk.value;
    }
  }
  hk.deps = deps;
  hk.value = factory();
  return hk.value;
}
function useActionState(action, initialState) {
  const hk = useHook();
  const [is_pending, tran_start_func] = useTransition();
  if (isEmpty(hk)) {
    hk.state = initialState;
    hk.form_action = (event) => {
      event.preventDefault();
      tran_start_func(
        async () => {
          const form_data = new FormData(event.target, event.submitter);
          hk.state = await action(hk.state, form_data);
        }
      );
      return false;
    };
  }
  return [hk.state, hk.form_action, is_pending];
}
function useReducer(reducer, initialArg, init) {
  const hk = useHook();
  if (isEmpty(hk)) {
    hk.state = init ? init(initialArg) : initialArg;
    hk.dispatch = function(core, hk2, action) {
      const newState = hk2.reducer(hk2.state, action);
      if (!lilact_default.defaultIsEqual(newState, hk2.state)) {
        hk2.state = newState;
        core.component.forceUpdate();
      }
    }.bind(void 0, lilact_default.current_component[0], hk);
  }
  hk.reducer = reducer;
  return [hk.state, hk.dispatch];
}
function useDeferredValue(value, initialValue) {
  const { useEffect: useEffect2, useRef: useRef2, useState: useState2 } = lilact_default;
  const [deferred, setDeferred] = useState2(
    typeof initialValue !== "undefined" ? initialValue : value
  );
  const lastValueRef = useRef2(value);
  const pendingRef = useRef2(null);
  useEffect2(() => {
    if (lastValueRef.current === value) return;
    lastValueRef.current = value;
    if (pendingRef.current != null) {
      pendingRef.current.cancelled = true;
      pendingRef.current = null;
    }
    const job = { cancelled: false };
    pendingRef.current = job;
    Promise.resolve().then(() => {
      if (job.cancelled) return;
      setDeferred(value);
      pendingRef.current = null;
    });
    return () => {
      if (pendingRef.current) {
        pendingRef.current.cancelled = true;
        pendingRef.current = null;
      }
    };
  }, [value]);
  return deferred;
}
function useImperativeHandle(ref, factory, deps) {
  var _a7;
  checkDeps("Imperative handle", deps);
  const hk = useHook();
  const core = lilact_default.current_component[0];
  if (hk.ref === ref && deps !== void 0 && hk.deps !== void 0 && shallowEqual(deps, hk.deps)) return;
  const set = () => {
    var _a8;
    (_a8 = hk.cleanup) == null ? void 0 : _a8.call(hk);
    hk.cleanup = void 0;
    hk.ref = ref;
    hk.deps = deps;
    if (!ref) return;
    const value = factory();
    if (typeof ref === "function") {
      ref(value);
      hk.cleanup = () => ref(null);
    } else if (!core.entity[FORWARDED]) {
      Object.assign(ref.current, value);
    } else {
      ref.current = value;
      hk.cleanup = () => {
        if (ref.current === value) ref.current = null;
      };
    }
  };
  (_a7 = core.handles) != null ? _a7 : core.handles = [];
  core.handles.push(set);
}
function useDebugValue(val, formatter = (x) => x) {
  if (lilact_default.debug) {
    console.log(formatter(val));
  }
}
function startTransition(transition) {
  transition();
}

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
  var _a7, _b, _c, _d, _e, _f;
  (_b = (_a7 = this[CORE]).is_mounted) != null ? _b : _a7.is_mounted = !mountOnEnter || inProp || appear;
  (_d = (_c = this[CORE]).is_appeared) != null ? _d : _c.is_appeared = inProp;
  (_f = (_e = this[CORE]).timer) != null ? _f : _e.timer = null;
  this[CORE].childFunctionHandler = (func) => {
    return func(this[CORE].mount_state);
  };
  if (!this[CORE].mount_state) {
    if (!this[CORE].is_mounted) this[CORE].mount_state = UNMOUNTED;
    if (inProp) {
      this[CORE].mount_state = appear && !this[CORE].is_appeared ? ENTERING : ENTERED;
    } else this[CORE].mount_state = EXITED;
  }
  useEffect(() => {
    return () => clearTimeout(this[CORE].timer);
  }, []);
  useEffect(() => {
    if (!this[CORE].is_appeared && appear && this[CORE].mount_state === ENTERING && inProp) {
      onEnter == null ? void 0 : onEnter();
      requestAnimationFrame(() => {
        onEntering == null ? void 0 : onEntering(!this[CORE].is_appeared);
        clearTimeout(this[CORE].timer);
        this[CORE].timer = setTimeout(() => {
          this[CORE].mount_state = ENTERED;
          this.forceUpdate();
          this[CORE].is_appeared = true;
          onEntered == null ? void 0 : onEntered(!this[CORE].is_appeared);
        }, timeout);
      });
    }
  }, []);
  useEffect(() => {
    if (inProp) {
      this[CORE].is_mounted = true;
      if (this[CORE].mount_state === ENTERING || this[CORE].mount_state === ENTERED) return;
      onEnter == null ? void 0 : onEnter(!this[CORE].is_appeared);
      this[CORE].mount_state = ENTERING;
      this.forceUpdate(() => {
        onEntering == null ? void 0 : onEntering(!this[CORE].is_appeared);
        clearTimeout(this[CORE].timer);
        this[CORE].timer = setTimeout(() => {
          this[CORE].mount_state = ENTERED;
          this.forceUpdate();
          this[CORE].is_appeared = true;
          onEntered == null ? void 0 : onEntered();
        }, timeout);
      });
    } else {
      if (this[CORE].mount_state === UNMOUNTED || this[CORE].mount_state === EXITING || this[CORE].mount_state === EXITED) return;
      onExit == null ? void 0 : onExit();
      this[CORE].mount_state = EXITING;
      this.forceUpdate(() => {
        onExiting == null ? void 0 : onExiting();
        clearTimeout(this[CORE].timer);
        this[CORE].timer = setTimeout(() => {
          this[CORE].mount_state = EXITED;
          this.forceUpdate();
          onExited == null ? void 0 : onExited();
          if (unmountOnExit) {
            this[CORE].is_mounted = false;
            this[CORE].mount_state = UNMOUNTED;
            this.forceUpdate();
          }
        }, timeout);
      });
    }
  }, [inProp, timeout]);
  if (!this[CORE].is_mounted) return null;
  if (classNames) {
    if (this[CORE].mount_state === ENTERING) {
      if (this[CORE].is_appeared)
        this[CORE][CHILD_CLASS_ADDENDUM] = classNames.appearActive;
      else
        this[CORE][CHILD_CLASS_ADDENDUM] = classNames.enterActive;
    } else if (this[CORE].mount_state === ENTERED) {
      if (this[CORE].is_appeared)
        this[CORE][CHILD_CLASS_ADDENDUM] = classNames.appearDone;
      else
        this[CORE][CHILD_CLASS_ADDENDUM] = classNames.enterDone;
    } else if (this[CORE].mount_state === EXITING) this[CORE][CHILD_CLASS_ADDENDUM] = classNames.exitActive;
    else if (this[CORE].mount_state === EXITED) this[CORE][CHILD_CLASS_ADDENDUM] = classNames.exitDone;
  }
  return children;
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
    classNames = {
      appear: `${classNames}-enter ${classNames}-appear`,
      appearActive: `${classNames}-enter-active ${classNames}-appear-active`,
      appearDone: `${classNames}-enter-done ${classNames}-appear-done`,
      enter: `${classNames}-enter`,
      enterActive: `${classNames}-enter-active`,
      enterDone: `${classNames}-enter-done`,
      exit: `${classNames}-exit`,
      exitActive: `${classNames}-exit-active`,
      exitDone: `${classNames}-exit-done`
    };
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
  const [exitingKey, setExitingKey] = useState(null);
  const [exitStarted, setExitStarted] = useState(false);
  const [enterAllowed, setEnterAllowed] = useState(true);
  const prevKeyRef = useRef(activeKey);
  const activeKeyRef = useRef(activeKey);
  const exitingKeyRef = useRef(exitingKey);
  useLayoutEffect(() => {
    activeKeyRef.current = activeKey;
  }, [activeKey]);
  useLayoutEffect(() => {
    exitingKeyRef.current = exitingKey;
  }, [exitingKey]);
  useLayoutEffect(() => {
    const prevKey = prevKeyRef.current;
    if (prevKey === activeKey) return;
    prevKeyRef.current = activeKey;
    setExitingKey(prevKey);
    if (mode === "out-in") {
      setEnterAllowed(false);
      setExitStarted(true);
    } else {
      setEnterAllowed(true);
      setExitStarted(false);
    }
  }, [activeKey, mode]);
  const handleExited = (key) => (node3, isAppearing) => {
    if (typeof onExited === "function") onExited(node3, isAppearing);
    if (key === exitingKeyRef.current) {
      setExitingKey(null);
      if (mode === "out-in") {
        setExitStarted(false);
        setEnterAllowed(true);
      }
      if (mode === "in-out") {
        setExitStarted(false);
      }
    }
  };
  const handleEntered = (key) => (node3, isAppearing) => {
    if (typeof onEntered === "function") onEntered(node3, isAppearing);
    if (mode === "in-out") {
      if (key === activeKeyRef.current && exitingKeyRef.current != null) {
        setExitStarted(true);
      }
    }
  };
  return createComponent("div", { "style": { position: "relative" } }, childArray.map((child, index2) => {
    const key = isKeyed(child) ? child.props.key : index2;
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
  connect: () => connect,
  useDispatch: () => useDispatch,
  useSelector: () => useSelector,
  useStore: () => useStore
});
var ReduxContext;
function Provider({ store, children }) {
  ReduxContext != null ? ReduxContext : ReduxContext = createContext(null);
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
function useSelector(selector, equalityFn = (a, b2) => a === b2) {
  const store = useStore();
  const latestSelected = useRef();
  const selectorRef = useRef(selector);
  selectorRef.current = selector;
  const [selected, setSelected] = useState(() => selector(store.getState()));
  latestSelected.current = selected;
  useEffect(() => {
    function checkForUpdates() {
      const nextSelected = selectorRef.current(store.getState());
      if (!equalityFn(latestSelected.current, nextSelected)) {
        latestSelected.current = nextSelected;
        setSelected(nextSelected);
      }
    }
    const unsubscribe = store.subscribe(checkForUpdates);
    checkForUpdates();
    return unsubscribe;
  }, [store, equalityFn]);
  return selected;
}
function connect(mapStateToProps, mapDispatchToProps) {
  const shouldSubscribe = Boolean(mapStateToProps);
  return function wrapWithConnect(WrappedComponent) {
    function ConnectedComponent(props) {
      const store = useStore();
      let dispatchProps = { dispatch: store.dispatch };
      if (typeof mapDispatchToProps === "function") {
        dispatchProps = mapDispatchToProps(store.dispatch, props);
      } else if (typeof mapDispatchToProps === "object" && mapDispatchToProps !== null) {
        dispatchProps = {};
        const dispatch = store.dispatch;
        for (const key in mapDispatchToProps) {
          const actionCreator = mapDispatchToProps[key];
          dispatchProps[key] = (...args) => dispatch(actionCreator(...args));
        }
      }
      let stateProps = {};
      if (mapStateToProps) {
        const selector = (state) => mapStateToProps(state, props);
        stateProps = useSelector(selector, shallowEqual) || {};
      }
      const mergedProps = { ...props, ...stateProps, ...dispatchProps };
      return createComponent(WrappedComponent, { ...mergedProps });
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
var current_timer_idx = 0;
var timer_list = [];
var timer_timeout = 0;
var _a;
(_a = globalThis.NATIVE_TIMERS) != null ? _a : globalThis.NATIVE_TIMERS = {};
var _a2;
(_a2 = NATIVE_TIMERS.setTimeout) != null ? _a2 : NATIVE_TIMERS.setTimeout = globalThis.setTimeout.bind(globalThis);
var _a3;
(_a3 = NATIVE_TIMERS.setInterval) != null ? _a3 : NATIVE_TIMERS.setInterval = globalThis.setInterval.bind(globalThis);
var _a4;
(_a4 = NATIVE_TIMERS.clearTimeout) != null ? _a4 : NATIVE_TIMERS.clearTimeout = globalThis.clearTimeout.bind(globalThis);
var _a5;
(_a5 = NATIVE_TIMERS.clearInterval) != null ? _a5 : NATIVE_TIMERS.clearInterval = globalThis.clearInterval.bind(globalThis);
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
  NATIVE_TIMERS.clearTimeout(timer_timeout);
  const delay = Math.max(
    0,
    timer_list[0][DUE] - Date.now()
  );
  timer_timeout = NATIVE_TIMERS.setTimeout(run_timer, delay);
}
function add_timer(timer, is_repeat = false) {
  const [bucket_index, bucket] = get_bucket(timer[DUE]);
  if (!is_repeat) {
    current_timer_idx += 1;
    timer[IDX] = current_timer_idx;
    all_timers.set(timer[IDX], timer);
  }
  bucket.push(timer);
  if (bucket_index === 0 && timer_pause_time === void 0) {
    schedule_next_timer();
  }
  return timer[IDX];
}
function run_timer() {
  timer_timeout = -1;
  const now = Date.now();
  const due_buckets = [];
  while (timer_list.length > 0 && timer_list[0][DUE] - now <= 0) {
    due_buckets.push(timer_list.shift());
  }
  const due_timers = [];
  for (const bucket of due_buckets) {
    for (const timer of bucket) {
      due_timers.push(timer);
    }
  }
  const errors = [];
  for (const timer of due_timers) {
    if (timer[CLEARED] || all_timers.get(timer[IDX]) !== timer) {
      all_timers.delete(timer[IDX]);
      continue;
    }
    try {
      timer[CALLBACK](...timer[ARGS]);
    } catch (error2) {
      errors.push(error2);
    }
    if (timer[CLEARED]) {
      all_timers.delete(timer[IDX]);
      continue;
    }
    if (all_timers.get(timer[IDX]) !== timer) {
      continue;
    }
    if (timer[REPEAT]) {
      timer[DUE] = Date.now() + timer[INTERVAL];
      add_timer(timer, true);
    } else {
      all_timers.delete(timer[IDX]);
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
  NATIVE_TIMERS.clearTimeout(timer_timeout);
  for (const timer of all_timers.values()) {
    timer[CLEARED] = true;
  }
  timer_pause_time = void 0;
  current_timer_idx = -1;
  timer_list = [];
  timer_timeout = -1;
  all_timers = /* @__PURE__ */ new Map();
}
function pauseTimers() {
  if (timer_pause_time !== void 0) {
    return;
  }
  NATIVE_TIMERS.clearTimeout(timer_timeout);
  timer_timeout = -1;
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
    [DUE]: Date.now() + milliseconds,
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
    [DUE]: Date.now() + milliseconds,
    [REPEAT]: true,
    [CLEARED]: false,
    [ARGS]: args
  });
}
function clearTimeout2(id) {
  const timer = all_timers.get(id);
  if (timer !== void 0) {
    timer[CLEARED] = true;
  } else {
    NATIVE_TIMERS.clearTimeout(id);
  }
}
function clearInterval(id) {
  const timer = all_timers.get(id);
  if (timer !== void 0) {
    timer[CLEARED] = true;
  } else {
    NATIVE_TIMERS.clearInterval(id);
  }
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
  Route: () => Route,
  Routes: () => Routes,
  useLocation: () => useLocation,
  useNavigate: () => useNavigate,
  useParams: () => useParams
});
var RouterContext = createContext(null);
var RouteContext = createContext({ params: {} });
var createURL = (to) => typeof to === "string" ? to : (to.pathname || "") + (to.search || "") + (to.hash || "");
var escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function HashRouter({ children, basename = "" }) {
  const readLocation = () => {
    var _a7;
    const raw = window.location.hash || "#/";
    const full = raw.slice(1);
    const baseRe = new RegExp("^" + escapeRegExp(basename));
    const withoutBase = full.replace(baseRe, "") || "/";
    const [pathAndSearch, hashPart] = withoutBase.split("#");
    const [path2, search = ""] = pathAndSearch.split("?");
    return {
      pathname: path2 || "/",
      search: search ? "?" + search : "",
      hash: hashPart ? "#" + hashPart : "",
      state: (_a7 = history.state) == null ? void 0 : _a7.__state
    };
  };
  const [location, setLocation] = useState(readLocation);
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
          fn == null ? void 0 : fn();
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
  return createComponent(RouterContext.Provider, { "value": { location, navigate, basename } }, children);
}
function useLocation() {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error("useLocation must be used inside a Router");
  return ctx.location;
}
function useNavigate() {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error("useNavigate must be used inside a Router");
  return ctx.navigate;
}
function useParams() {
  const ctx = useContext(RouteContext);
  return ctx.params || {};
}
function Link({ to, replace: replace2 = false, state, onClick, target, download, className, style, children, ...rest }) {
  const navigate = useNavigate();
  const href = "#" + createURL(to);
  function handleClick(e) {
    if (onClick) onClick(e);
    if (e.defaultPrevented || e.button !== 0 || target && target !== "_self" || e.metaKey || e.altKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    navigate(to, { replace: replace2, state });
  }
  return createComponent("a", { "href": href, "onClick": handleClick, "target": target, "download": download, "className": className, "style": style, ...rest }, children);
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
  const location = useLocation();
  const targetPath = typeof to === "string" ? to.split("?")[0].split("#")[0] : to.pathname || "/";
  const currentPath = location.pathname || "/";
  const isActive = end ? normalizePath(currentPath) === normalizePath(targetPath) : normalizePath(currentPath).startsWith(normalizePath(targetPath));
  const resolvedClassName = typeof className === "function" ? className({ isActive }) : className;
  const finalClassName = [resolvedClassName, isActive ? activeClassName : null].filter(Boolean).join(" ") || void 0;
  const resolvedStyle = typeof style === "function" ? style({ isActive }) : style;
  const mergedStyle = isActive ? { ...resolvedStyle || {}, ...activeStyle || {} } : resolvedStyle;
  const href = "#" + createURL(to);
  function handleClick(e) {
    if (onClick) onClick(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.altKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    navigate(to, { replace: replace2, state });
  }
  return createComponent("a", { "href": href, "onClick": handleClick, "target": target, "download": download, "className": finalClassName, "style": mergedStyle, "aria-current": isActive ? "page" : void 0, ...rest }, typeof children === "function" ? children({ isActive }) : children);
}
function compilePath(pattern) {
  const paramNames = [];
  const regexSource = pattern.split("/").filter(Boolean).map((part, i2, parts) => {
    if (part === "*" && i2 === parts.length - 1) return "(?:/(.*))?";
    if (part.startsWith(":")) {
      paramNames.push(part.slice(1));
      return "/([^/]+)";
    }
    return "/" + escapeRegExp(part);
  }).join("");
  return { regex: new RegExp(`^${regexSource}/?$`), paramNames };
}
function matchPath(pattern, pathname) {
  if (pattern == null) return { matched: true, params: {} };
  const { regex, paramNames } = compilePath(pattern);
  const m = regex.exec(pathname);
  if (!m) return { matched: false };
  const params = {};
  paramNames.forEach((n, i2) => params[n] = decodeURIComponent(m[i2 + 1] || ""));
  if (m.length > paramNames.length + 1) {
    params["*"] = m[paramNames.length + 1] ? decodeURIComponent(m[paramNames.length + 1]) : void 0;
  }
  return { matched: true, params };
}
function Route({ path: path2, element: element2 = null, children }) {
  return null;
}
function Routes({ children }) {
  var _a7;
  const location = useLocation();
  const parentParams = useParams();
  const pathname = location.pathname || "/";
  const routes = Children.toArray(children);
  for (let i2 = 0; i2 < routes.length; i2++) {
    const route = routes[i2];
    if (!route.props) continue;
    const path2 = route.props.path === void 0 ? null : route.props.path;
    const element2 = (_a7 = route.props.element) != null ? _a7 : null;
    const childRoutes = route.props.children;
    const { matched, params: ownParams } = matchPath(path2, pathname);
    if (matched) {
      const params = { ...parentParams, ...ownParams };
      if (element2) {
        return createComponent(RouteContext.Provider, { "value": { params } }, element2);
      } else if (childRoutes) {
        return createComponent(RouteContext.Provider, { "value": { params } }, createComponent(Routes, {}, childRoutes));
      } else {
        return createComponent(RouteContext.Provider, { "value": { params } }, createComponent("div", {}));
      }
    }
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
  constructor() {
    super(...arguments);
    __publicField(this, "displayName", "ErrorBoundary");
    __publicField(this, "state", { hasError: false, error: null });
    __publicField(this, "reset", () => this.setState({ hasError: false, error: null }));
  }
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
  render() {
    const { Fallback, children } = this.props;
    if (this.state.hasError) return createComponent(Fallback, { "error": this.state.error, "reset": this.reset });
    return children;
  }
};
var Suspense = class extends Component {
  constructor(props) {
    super(props);
    __publicField(this, "displayName", "Suspense");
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
      if (this._delayTimer) {
        clearTimeout(this._delayTimer);
        this._delayTimer = null;
      }
      this._delayTimer = setTimeout(() => {
        this._delayTimer = null;
        this._fallbackShownAt = Date.now();
        this.setState({ showingFallback: true });
      }, delay);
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
    if (this.state.showingFallback) {
      return createComponent(Fragment, {}, this.props.fallback);
    }
    return createComponent(Fragment, {}, this.props.children);
  }
};
/** @ignore */
__publicField(Suspense, "catchesPromises", true);
__publicField(Suspense, "defaultProps", { minDelay: 200, minShowTime: 300 });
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
    onEnd == null ? void 0 : onEnd(reason);
    resetDrag();
  }, [onEnd, resetDrag]);
  const onPointerDown = useCallback((e) => {
    if (e.button != null && e.button !== 0) return;
    draggingRef.current = true;
    activePointerIdRef.current = e.pointerId;
    startClientXRef.current = e.clientX;
    startClientYRef.current = e.clientY;
    lastClientXRef.current = e.clientX;
    lastClientYRef.current = e.clientY;
    setIsDragging(true);
    onStart == null ? void 0 : onStart(data);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch (e2) {
    }
  }, [onStart]);
  const onPointerMove = useCallback((e) => {
    if (!draggingRef.current) return;
    if (activePointerIdRef.current !== e.pointerId) return;
    const { dx, dy } = computeDeltaFromStart(e.clientX, e.clientY);
    onDelta == null ? void 0 : onDelta(dx, dy, data);
    lastClientXRef.current = e.clientX;
    lastClientYRef.current = e.clientY;
  }, [computeDeltaFromStart, onDelta]);
  const onPointerUp = useCallback((e) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    endDrag("up", data);
  }, [endDrag]);
  const onPointerCancel = useCallback((e) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    endDrag("cancel", data);
  }, [endDrag]);
  return createComponent("div", { "role": "button", "tabIndex": 0, "style": { ...style, touchAction: "none" }, "className": `${className}  ${isDragging ? "dragging" : ""}`, "onPointerDown": onPointerDown, "onPointerMove": onPointerMove, "onPointerUp": onPointerUp, "onPointerCancel": onPointerCancel }, children);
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
      onSizeChange == null ? void 0 : onSizeChange(next2);
      return;
    }
    const clamped = clampWithSize(next2, modeNow, w2, h2);
    if (position2 == null) setInternalPos(clamped);
    effectivePosRef.current = clamped;
    onSizeChange == null ? void 0 : onSizeChange(clamped);
  };
  useImperativeHandle(ref, () => ({
    setPosition,
    setMode: (nextMode) => setInternalMode(nextMode === "vertical" ? "vertical" : "horizontal"),
    getPosition: () => {
      var _a7;
      return (_a7 = effectivePosRef.current) != null ? _a7 : posResolved;
    },
    getMode: () => internalModeRef.current
  }));
  const didInitRef = useRef(false);
  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      var _a7;
      const rect = el.getBoundingClientRect();
      const prev2 = sizeRef.current;
      const nextSize = { w: rect.width, h: rect.height };
      sizeRef.current = nextSize;
      const modeNow = internalModeRef.current;
      const hadSize = modeNow === "vertical" ? prev2.h > 0 : prev2.w > 0;
      const hasSizeNow = modeNow === "vertical" ? nextSize.h > 0 : nextSize.w > 0;
      if (!didInitRef.current && hasSizeNow) {
        didInitRef.current = true;
        const raw = position2 == null ? internalPosRef.current : position2;
        const clamped = clampWithSize(raw, modeNow, nextSize.w, nextSize.h);
        if (position2 == null) setInternalPos(clamped);
        effectivePosRef.current = clamped;
        onSizeChange == null ? void 0 : onSizeChange(clamped);
        return;
      }
      if (!hadSize || !hasSizeNow) return;
      const p2 = (_a7 = effectivePosRef.current) != null ? _a7 : posResolved;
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
    var _a7;
    setDragging(true);
    startPosRef.current = (_a7 = effectivePosRef.current) != null ? _a7 : posResolved;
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
    background: "rgba(0,0,0,0.08)",
    boxShadow: "inset 0 0 2px rgba(0,0,0,0.25)",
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
    if (resizePolicy === "fixFirst") {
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
    } else if (resizePolicy === "fixSecond") {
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
    if (resizePolicy === "fixFirst") {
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
    } else if (resizePolicy === "fixSecond") {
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

// .tmp/src/vlq.js
var char_to_integer = {};
var integer_to_char = {};
"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=".split("").forEach(function(char2, i2) {
  char_to_integer[char2] = i2;
  integer_to_char[i2] = char2;
});
function encode(...value) {
  if (typeof value === "number") {
    return encode_integer(value);
  }
  let result2 = "";
  for (let i2 = 0; i2 < value.length; i2 += 1) {
    result2 += encode_integer(value[i2]);
  }
  return result2;
}
function encode_integer(num) {
  let result2 = "";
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
    result2 += integer_to_char[clamped];
  } while (num > 0);
  return result2;
}

// .tmp/src/expscan.js
var continuing_keywords = /* @__PURE__ */ new Set(["in", "instanceof"]);
var unary_keywords = /* @__PURE__ */ new Set(["typeof", "void", "delete", "new", "await", "yield", "extends", ...continuing_keywords]);
var isIdentifier = (text) => /^[$_\p{ID_Start}][$_\u200C\u200D\p{ID_Continue}]*$/u.test(text);
var isOperator = (text) => /^[^\w$\s\]})"'`#\\\u0080-\uffff]/.test(text) && text !== "++" && text !== "--";
var hasNewline = (node3) => node3.type === "comment" || node3.text.includes("\n");
function isBlank(node3) {
  return node3.type === "comment" || node3.type === "token" && node3.text.trim() === "";
}
function expressionEnd(nodes, index2, is_statement) {
  var _a7;
  let brackets = 0, conditions = 0, last, newline = -1;
  for (let i2 = index2; i2 < nodes.length; i2++) {
    const node3 = nodes[i2];
    if (isBlank(node3)) {
      if (hasNewline(node3) && newline === -1) newline = i2;
      continue;
    }
    if (node3.type === "code") return i2;
    const text = node3.type === "token" ? node3.text : "";
    if (is_statement && newline !== -1 && !brackets && last) {
      const is_open = last.type === "token" && (isOperator(last.text) || unary_keywords.has(last.text));
      const is_continued = text ? isOperator(text) && text !== "!" && text !== "~" || continuing_keywords.has(text) : node3.type === "parenthesis" || node3.is_template;
      if (!is_open && !is_continued) return newline;
    }
    newline = -1;
    if (text === "[") brackets++;
    else if (text === "]" && --brackets < 0) return i2;
    else if (!brackets) {
      if (text === "," || text === ";" || text === "}") return i2;
      if (text === "?" || text === "?." && /^\d/.test((_a7 = nodes[i2 + 1]) == null ? void 0 : _a7.text)) conditions++;
      else if (text === ":" && --conditions < 0) return i2;
    }
    last = node3;
  }
  return nodes.length;
}
function processImportExports(nodes, jsx2, meta, appendix, raiseError2) {
  var _a7, _b, _c, _d;
  (_a7 = meta.imports) != null ? _a7 : meta.imports = {};
  (_b = meta.imported_names) != null ? _b : meta.imported_names = /* @__PURE__ */ new Set();
  const out = [];
  const next2 = (i2, step = 1) => {
    do
      i2 += step;
    while (nodes[i2] && isBlank(nodes[i2]));
    return i2;
  };
  const is = (i2, text) => {
    var _a8;
    return ((_a8 = nodes[i2]) == null ? void 0 : _a8.type) === "token" && nodes[i2].text === text;
  };
  const isName = (i2) => {
    var _a8;
    return ((_a8 = nodes[i2]) == null ? void 0 : _a8.type) === "token" && isIdentifier(nodes[i2].text);
  };
  const isString = (i2) => {
    var _a8;
    return ((_a8 = nodes[i2]) == null ? void 0 : _a8.type) === "string";
  };
  const source = (i2) => jsx2.substring(nodes[i2].begin, nodes[i2].end);
  const parseNames = (block, what) => {
    var _a8, _b2, _c2;
    const names = [];
    const items = ((_a8 = block.out) != null ? _a8 : []).filter((x) => !isBlank(x)).slice(1, -1);
    for (let i2 = 0; i2 < items.length; i2++) {
      const name = items[i2].text;
      let alias = name;
      if (((_b2 = items[i2 + 1]) == null ? void 0 : _b2.text) === "as") alias = (_c2 = items[i2 += 2]) == null ? void 0 : _c2.text;
      if (!isIdentifier(name != null ? name : "") || !isIdentifier(alias != null ? alias : "") || ++i2 < items.length && items[i2].text !== ",") {
        raiseError2(`Incorrect ${what} properties definition`, block.begin);
      }
      names.push([name, alias]);
    }
    return names;
  };
  const processImport = (begin) => {
    var _a8, _b2, _c2, _d2;
    const defaults = [], stars = [], names = [];
    let i2 = next2(begin);
    if (!isString(i2)) {
      while (true) {
        if (is(i2, "*") && is(next2(i2), "as") && isName(next2(next2(i2)))) {
          i2 = next2(next2(i2));
          stars.push(nodes[i2].text);
        } else if (((_a8 = nodes[i2]) == null ? void 0 : _a8.type) === "js") names.push(...parseNames(nodes[i2], "import"));
        else if (isName(i2)) defaults.push(nodes[i2].text);
        else return;
        i2 = next2(i2);
        if (!is(i2, ",")) break;
        i2 = next2(i2);
      }
      if (!is(i2, "from")) return;
      i2 = next2(i2);
      if (!isString(i2)) return;
    }
    const src = source(i2);
    const code2 = [
      ...stars.map((x) => `const ${x} = require(${src},{requirer:module});`),
      ...defaults.map((x) => `const ${x} = require(${src},{requirer:module, checkExport: ['default']}).default;`)
    ];
    if (names.length) {
      code2.push(`const {${names.map(([a, b2]) => a === b2 ? a : `${a}:${b2}`)}} = require(${src}, {checkExport: [${names.map(([a]) => `'${a}'`)}],requirer:module});`);
    } else if (!code2.length) code2.push(`require(${src},{requirer:module});`);
    const imports = (_d2 = (_b2 = meta.imports)[_c2 = src.slice(1, -1)]) != null ? _d2 : _b2[_c2] = { import_stars: [], import_defaults: [], named_imports: {} };
    imports.import_stars.push(...stars);
    imports.import_defaults.push(...defaults);
    for (const [name, alias] of names) imports.named_imports[alias] = name;
    if (!stars.length && !defaults.length && !names.length) imports.named_imports[""] = src;
    for (const x of [...stars, ...defaults, ...names.map((x2) => x2[1])]) meta.imported_names.add(x);
    out.push({ type: "code", text: code2.join(" "), begin: nodes[begin].begin });
    return i2 + 1;
  };
  const processExport = (begin) => {
    var _a8, _b2, _c2;
    const position2 = nodes[begin].begin;
    const code2 = (text) => ({ type: "code", text, begin: position2 });
    const exportLater = (name, alias = name) => appendix.push(code2(`module.exports.${alias} = ${name};`));
    let i2 = next2(begin);
    if (is(i2, "*")) {
      let name;
      if (is(next2(i2), "as")) {
        i2 = next2(next2(i2));
        name = (_a8 = nodes[i2]) == null ? void 0 : _a8.text;
      }
      if (!is(next2(i2), "from")) return;
      i2 = next2(next2(i2));
      if (!isString(i2)) return;
      const call = `require(${source(i2)},{requirer:module})`;
      out.push(code2(name ? `module.exports.${name} = ${call};` : `Object.assign(module.exports, ${call});`));
      return i2 + 1;
    }
    if (((_b2 = nodes[i2]) == null ? void 0 : _b2.type) === "js") {
      const names = parseNames(nodes[i2], "export");
      if (is(next2(i2), "from") && isString(next2(next2(i2)))) {
        i2 = next2(next2(i2));
        out.push(code2(`{ const from = require(${source(i2)},{requirer:module}); ${names.map(([a, b2]) => `module.exports.${b2} = from.${a};`).join(" ")} }`));
      } else for (const [name, alias] of names) exportLater(name, alias);
      return i2 + 1;
    }
    if (["const", "let", "var"].some((x) => is(i2, x))) {
      out.push({ ...nodes[i2] });
      i2++;
      while (true) {
        const first = i2;
        i2 = nodes[i2] && isBlank(nodes[i2]) ? next2(i2) : i2;
        out.push(...nodes.slice(first, i2));
        if (((_c2 = nodes[i2]) == null ? void 0 : _c2.type) === "js" || is(i2, "[")) {
          const pattern_end = nodes[i2].type === "js" ? i2 + 1 : closingBracket(nodes, i2) + 1;
          for (const name of patternNames(nodes.slice(i2, pattern_end))) exportLater(name);
        } else if (is(next2(i2), "=")) {
          out.push(nodes[i2], code2(` = module.exports.${nodes[i2].text} `));
          i2++;
        } else if (isName(i2)) exportLater(nodes[i2].text);
        const end = expressionEnd(nodes, i2, true);
        while (i2 < end) out.push(nodes[i2++]);
        if (!is(i2, ",")) return i2;
        out.push(nodes[i2++]);
      }
    }
    const is_default = is(i2, "default");
    if (is_default) i2 = next2(i2);
    let j = is(i2, "async") && is(next2(i2), "function") ? next2(i2) : i2;
    if (is(j, "function") || is(j, "class")) {
      const is_class = is(j, "class");
      j = next2(j);
      if (is(j, "*")) j = next2(j);
      if (isName(j) && !is(j, "extends")) {
        if (is_default && !is_class) out.push(code2(`module.exports.default = ${nodes[j].text};`));
        else exportLater(nodes[j].text, is_default ? "default" : void 0);
        return i2;
      }
    }
    if (is_default) out.push(code2("module.exports.default = "));
    else if (isName(i2)) out.push(code2(`module.exports.${nodes[i2].text} = `));
    else return;
    return i2;
  };
  for (let i2 = 0; i2 < nodes.length; ) {
    const node3 = nodes[i2];
    let end;
    if (node3.type === "token" && !is(next2(i2, -1), ".")) {
      if (node3.text === "import") end = processImport(i2);
      else if (node3.text === "export") end = processExport(i2);
      else if (node3.text === "require" && ((_c = nodes[next2(i2)]) == null ? void 0 : _c.type) === "parenthesis" && !is(next2(i2, -1), "function")) {
        const args = (_d = nodes[next2(i2)].out) != null ? _d : [];
        if (args.length && expressionEnd(args, 0, false) === args.length) args.push({ type: "code", text: ", {requirer:module}" });
      }
    }
    if (end === void 0) {
      out.push(node3);
      end = i2 + 1;
    }
    i2 = end;
  }
  return out;
}
function closingBracket(nodes, i2) {
  for (let depth = 0; i2 < nodes.length; i2++) {
    if (nodes[i2].text === "[") depth++;
    else if (nodes[i2].text === "]" && --depth === 0) break;
  }
  return i2;
}
function patternNames(nodes) {
  var _a7, _b;
  const names = [];
  nodes = nodes.filter((x) => !isBlank(x));
  if (nodes.length === 1 && nodes[0].type === "js") nodes = nodes[0].out.filter((x) => !isBlank(x));
  for (let i2 = 1; i2 < nodes.length - 1; ) {
    const end = expressionEnd(nodes, i2, false);
    if (((_a7 = nodes[end]) == null ? void 0 : _a7.text) !== ":") {
      const first = nodes[i2].text === "..." ? i2 + 1 : i2;
      if (nodes[first].type === "js") names.push(...patternNames([nodes[first]]));
      else if (nodes[first].text === "[") names.push(...patternNames(nodes.slice(first, closingBracket(nodes, first) + 1)));
      else if (isIdentifier((_b = nodes[first].text) != null ? _b : "")) names.push(nodes[first].text);
    }
    i2 = end + 1;
  }
  return names;
}

// .tmp/src/entities.browser.js
var element;
function decodeEntities(text) {
  element != null ? element : element = document.createElement("textarea");
  return text.replace(/&(?:#\w+|\w+);/g, (entity) => {
    element.innerHTML = entity;
    return element.value;
  });
}

// .tmp/src/jsx.js
var LOCATION2 = /* @__PURE__ */ Symbol.for("LILACT:LOCATION");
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
function lookAhead(f, code2, index2, ...args) {
  const b2 = f(code2, index2, ...args);
  if (b2) {
    return [b2.end, b2];
  }
  return [index2];
}
function lookBehind(code2, index2, container2) {
  var _a7;
  let comment2 = (container2 == null ? void 0 : container2.children.length) - 1;
  let has_endline2 = false;
  while (--index2 >= 0) {
    const { type, begin, end } = (_a7 = container2 == null ? void 0 : container2.children[comment2]) != null ? _a7 : {};
    if (type === "comment" && end === index2 + 1) {
      has_endline2 || (has_endline2 = code2.slice(begin, end).includes("\n"));
      index2 = begin;
      comment2--;
    } else if (code2[index2] === "\n") has_endline2 = true;
    else if (" 	\r".indexOf(code2[index2]) === -1) break;
  }
  return [index2, has_endline2];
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
          eval("const x=" + code.slice(b.begin, index + 1));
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
function parseComment(code2, index2, container2) {
  const b2 = {
    type: "comment",
    begin: index2++
  };
  if (code2[index2] !== "*" && code2[index2] !== "/") {
    return parseRegex(code2, index2 - 1, container2);
  }
  const is_multiline = code2[index2] === "*";
  index2++;
  while (index2 < code2.length) {
    const ch2 = code2[index2];
    switch (ch2) {
      case "*":
        if (is_multiline && code2[index2 + 1] === "/") {
          b2.end = index2 + 2;
          if (container2) container2.children.push(b2);
          return b2;
        }
        break;
      case "\n":
        if (!is_multiline) {
          b2.end = index2 + 1;
          if (container2) container2.children.push(b2);
          return b2;
        }
        break;
    }
    index2++;
  }
  raiseError(`Unterminated comment`, b2.begin);
}
function parseDirective(code2, index2, container2) {
  let i2 = index2 + 1;
  while (code2[i2] && (code2[i2] !== "\n" && code2[i2] !== transpilerConfig.preprocessorDelimiter) || code2[i2 - 1] === "\\") {
    i2++;
  }
  const is_exp = code2[i2] === transpilerConfig.preprocessorDelimiter;
  if (is_exp) {
    const b2 = {
      type: "directive",
      begin: index2,
      cbegin: index2,
      end: i2 + 1,
      expression: code2.slice(index2 + 1, i2).replace(/\\(.)/gs, "$1"),
      value: ""
    };
    if (container2) container2.children.push(b2);
    return b2;
  } else {
    let j = index2;
    while (j-- >= 0 && (code2[j] === " " || code2[j] === "	")) ;
    const is_first = j === -1 || code2[j] === "\n";
    if (is_first) {
      const b2 = {
        type: "directive",
        begin: index2,
        cbegin: index2,
        end: i2 + 1,
        pragma: code2.slice(index2 + 1, i2 + 1).replace(/\\(.)/gs, "$1"),
        value: ""
      };
      if (container2) container2.children.push(b2);
      return b2;
    }
  }
  raiseError("Error in preprocessor statement", index2);
}
function preprocessPragmas(node, context) {
  const all_nodes = [];
  var segments = [];
  var scope_stack = [];
  var last_block = null;
  const clone_node = (node3) => node3.children || node3.attributes || node3.type === "directive" ? { ...node3, children: void 0, attributes: {} } : node3;
  const clone_block = (i2, val) => {
    var _a7, _b;
    last_block = clone_node(all_nodes[i2]);
    if (last_block.type === "directive") {
      last_block.value = val;
    }
    (_b = (_a7 = scope_stack[0]).out) != null ? _b : _a7.out = [];
    scope_stack[0].out.push(last_block);
    return last_block;
  };
  const clone_attr = (i2, name) => {
    last_block = typeof all_nodes[i2] === "object" ? clone_node(all_nodes[i2]) : all_nodes[i2];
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
        const ch2 = nd.attributes[attr];
        all_nodes.push(ch2);
        segments.push(`clone_attr(${all_nodes.length - 1}, "${attr}");`);
        vine_traverse(ch2);
      }
    }
    if (nd.children) {
      for (const ch2 of nd.children) {
        all_nodes.push(ch2);
        if (ch2.type === "directive" && ch2.expression === void 0) {
          segments.push(ch2.pragma);
        } else {
          if (ch2.expression)
            segments.push(`clone_block(${all_nodes.length - 1}, ${ch2.expression});`);
          else
            segments.push(`clone_block(${all_nodes.length - 1});`);
          vine_traverse(ch2);
        }
      }
    }
    segments.push(`pop_scope();`);
    return segments;
  };
  node.out = [];
  last_block = node;
  push_scope();
  vine_traverse(node);
  const cmd = segments.join("\n");
  eval(cmd);
  return segments;
}
function parseString(code2, index2, q, container2) {
  const b2 = {
    type: "string",
    is_template: q === "`",
    begin: index2++,
    cbegin: index2
  };
  while (index2 < code2.length) {
    const ch2 = code2[index2];
    switch (ch2) {
      case q:
        b2.cend = index2;
        b2.end = index2 + 1;
        if (container2) container2.children.push(b2);
        return b2;
      case "\n":
        if (q !== "`") raiseError(`Unterminated string`, b2.begin);
        break;
      case "$":
        if (q === "`") {
          if (code2[index2 + 1] === "{") {
            [index2] = lookAhead(parseJS, code2, index2 + 1, true);
            index2--;
          }
        }
        break;
      case "\\":
        index2++;
        break;
    }
    index2++;
  }
  raiseError(`Unterminated string`, b2.begin);
}
function parseXMLContent(code2, index2, container2, eols) {
  let i2 = index2;
  let cur = index2;
  while (i2 < code2.length) {
    switch (code2[i2]) {
      case "<":
        if (code2[i2 + 1] === "/") {
          i2 += 2;
          let j2 = i2;
          while (j2 < code2.length && code2[j2] !== ">") {
            j2++;
          }
          if (j2 === code2.length) {
            unclosed != null ? unclosed : unclosed = container2;
            return null;
          }
          const tag = code2.substring(i2, j2).trim();
          if (container2.tag !== tag) {
            if (open_tags.some((x) => x !== container2 && x.tag === tag)) raiseUnclosed(container2);
            raiseError(`Ill-formed xml (<${container2.tag}> is closed by </${tag}>)`, i2 - 2);
          }
          container2.end = j2 + 1;
          container2.cbegin = index2 + 1;
          container2.cend = i2 - 2;
          return j2;
        } else {
          [i2] = lookAhead(parseXML, code2, i2, container2);
          if (i2 > cur) {
            cur = i2;
            i2--;
          } else cur++;
        }
        break;
      case "{":
        const j = i2;
        [i2] = lookAhead(parseJS, code2, i2, true, container2);
        i2--;
        break;
    }
    i2++;
  }
  unclosed != null ? unclosed : unclosed = container2;
  return cur;
}
function parseXMLString(code2, index2) {
  const end = code2.indexOf(code2[index2], index2 + 1);
  if (end === -1) raiseError(`Unterminated string`, index2);
  const text = decodeEntities(code2.substring(index2 + 1, end).replace(/\s*\n\s*/g, " "));
  return { type: "text", text: JSON.stringify(text), begin: index2, end: end + 1 };
}
function raiseUnclosed(block) {
  unclosed = void 0;
  raiseError(`Ill-formed xml (<${block.tag}> is not closed)`, block.begin);
}
function parseXML(code2, index2, container2, look_behind = false) {
  if (look_behind) {
    const [i3] = lookBehind(code2, index2, container2);
    if (i3 >= 0 && "=,(&|?:{[;".indexOf(code2[i3]) === -1 && code2.slice(i3 - 1, i3 + 1) !== "=>" && !/(^|[^\w$.])(return|yield|throw|default)$/.test(code2.slice(Math.max(0, i3 - 7), i3 + 1))) return;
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
    while (code2[index2] === " " || code2[index2] === "	" || code2[index2] === "\n" || code2[index2] === "\r") index2++;
  };
  const b2 = {
    // block
    type: "xml",
    begin: index2++,
    children: [],
    attributes: {},
    // the keys of the spread ones begin with ...
    self_closing: false
  };
  skip_spaces();
  let i2 = index2;
  while (i2 < code2.length && delims.indexOf(code2[i2]) === -1) i2++;
  if (i2 === code2.length) return;
  b2.tag = code2.substring(index2, i2);
  index2 = i2;
  let last_attr = void 0;
  while (index2 < code2.length) {
    i2 = index2;
    while (i2 < code2.length && delims.indexOf(code2[i2]) === -1) {
      i2++;
    }
    if (i2 === code2.length) return;
    const tok = code2.substring(index2, i2);
    if (tok.length) {
      last_attr = tok;
      delete b2.attributes[tok];
      b2.attributes[tok] = true;
    }
    index2 = i2;
    switch (code2[index2]) {
      case "=":
        if (last_attr) {
          index2++;
          skip_spaces();
          while (code2[index2] === "/") {
            const res2 = lookAhead(parseComment, code2, index2);
            if (res2[0] > index2) index2 = res2[0];
            else index2++;
            skip_spaces();
          }
          let av;
          switch (code2[index2]) {
            case "'":
            case '"':
              [index2, av] = lookAhead(parseXMLString, code2, index2);
              b2.attributes[last_attr] = av;
              last_attr = void 0;
              break;
            case "{":
              [index2, av] = lookAhead(parseJS, code2, index2, true);
              b2.attributes[last_attr] = av;
              last_attr = void 0;
              break;
            default:
              i2 = index2;
              while (i2 < code2.length && delims.indexOf(code2[i2]) === -1) {
                i2++;
              }
              if (i2 === code2.length) {
                return;
              }
              const tok2 = code2.substring(index2, i2);
              index2 = i2;
              b2.attributes[last_attr] = tok2;
              last_attr = void 0;
          }
        } else {
          return;
        }
        break;
      case "{":
        let jsc;
        [index2, jsc] = lookAhead(parseJS, code2, index2, true);
        b2.attributes["..." + jsc.begin] = jsc;
        break;
      case "/":
        if (code2[index2 + 1] === ">") {
          b2.end = index2 + 2;
          b2.cbegin = b2.begin;
          b2.cend = b2.end;
          b2.self_closing = true;
          if (container2) container2.children.push(b2);
          return b2;
        }
        const res = lookAhead(parseComment, code2, index2);
        if (res[0] > index2) index2 = res[0];
        else index2++;
        break;
      case ">":
        open_tags.push(b2);
        const j = parseXMLContent(code2, index2, b2);
        open_tags.pop();
        if (j === null) return;
        if (j > index2) index2 = j;
        else index2++;
        if (b2.end) {
          if (container2) container2.children.push(b2);
          return b2;
        } else {
          index2++;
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
function parseParenthesis(code2, index2, container2) {
  const b2 = {
    // block
    type: "parenthesis",
    begin: index2,
    cbegin: ++index2,
    children: [],
    self_closing: false
  };
  while (index2 < code2.length) {
    const ch2 = code2[index2];
    switch (ch2) {
      case "<": {
        let [i3] = lookAhead(parseXML, code2, index2, b2, true);
        if (i3 > index2) index2 = i3;
        else index2++;
        break;
      }
      case '"':
      case "'":
      case "`":
        [index2] = lookAhead(parseString, code2, index2, ch2, b2);
        break;
      case "{":
        [index2] = lookAhead(parseJS, code2, index2, true, b2);
        break;
      case "(":
        [index2] = lookAhead(parseParenthesis, code2, index2, b2);
        break;
      case "}":
        raiseError(`Unmatched curly bracket`, index2);
        break;
      case ")":
        b2.end = index2 + 1;
        b2.cend = index2;
        if (container2) container2.children.push(b2);
        return b2;
      case "/":
        const [i2] = lookAhead(parseComment, code2, index2, b2);
        if (i2 > index2) index2 = i2;
        else index2++;
        break;
      case "\\":
        index2++;
      default:
        index2++;
        break;
    }
  }
  raiseError(`Unterminated parenthesis block`, b2.begin);
}
function parseJS(code2, index2 = 0, is_block = false, container2) {
  const b2 = {
    // block
    type: "js",
    begin: index2,
    cbegin: index2 += is_block ? 1 : 0,
    children: []
  };
  while (index2 < code2.length) {
    const ch2 = code2[index2];
    switch (ch2) {
      case "<": {
        let [i2] = lookAhead(parseXML, code2, index2, b2, true);
        if (i2 > index2) index2 = i2;
        else index2++;
        break;
      }
      case '"':
      case "'":
      case "`":
        [index2] = lookAhead(parseString, code2, index2, ch2, b2);
        break;
      case "{": {
        const i2 = index2;
        [index2] = lookAhead(parseJS, code2, index2, true, b2);
        break;
      }
      case "(":
        [index2] = lookAhead(parseParenthesis, code2, index2, b2);
        break;
      case ")":
        raiseError(`Unmatched parenthesis`, index2);
        break;
      case "}":
        if (is_block) {
          b2.end = index2 + 1;
          b2.cend = index2;
          if (container2) container2.children.push(b2);
          return b2;
        }
        raiseError(`Unmatched curly bracket`, index2);
        break;
      case "/": {
        let [i2] = lookAhead(parseComment, code2, index2, b2);
        if (i2 > index2) index2 = i2;
        else index2++;
        break;
      }
      case transpilerConfig.preprocessorDelimiter: {
        let [i2] = lookAhead(parseDirective, code2, index2, b2);
        if (i2 > index2) index2 = i2;
        else index2++;
        break;
      }
      case "\\":
        index2++;
      default:
        index2++;
    }
  }
  if (is_block) raiseError(`Unterminated JS block`, b2.begin);
  b2.end = index2;
  b2.cend = index2;
  if (container2) container2.children.push(b2);
  return b2;
}
var control_keywords = /* @__PURE__ */ new Set(["if", "for", "while", "switch", "catch", "with"]);
function labelFunctions(node3, is_expression, eols, blocksInfo2) {
  var _a7, _b, _c, _d;
  const nodes = node3.children;
  const next2 = (i2, step = 1) => {
    do
      i2 += step;
    while (nodes[i2] && isBlank(nodes[i2]));
    return i2;
  };
  const wrap = (list, begin, end, label, position2, is_return) => {
    const id = ++blocksInfo2.counter;
    list.splice(end, 0, { type: "code", text: `}catch(e){throw globalThis.Lilact.traceBlock(e,${id})}${is_return ? "}" : ""}` });
    list.splice(begin, 0, {
      type: "code",
      text: `${is_return ? "{" : ""}/*LILACTBLOCK${id}:${getRowCol(eols, position2)}:${label.replaceAll("*", "") || "<FUNCTION>"}*/try{${is_return ? "return " : ""}`
    });
  };
  for (let i2 = 0; i2 < nodes.length; i2++) {
    const ch2 = nodes[i2];
    if (ch2.type === "parenthesis") {
      const body = nodes[next2(i2)];
      const name = nodes[next2(i2, -1)];
      if ((body == null ? void 0 : body.type) !== "js" || (name == null ? void 0 : name.type) !== "token" || control_keywords.has(name.text)) continue;
      let j = next2(i2, -1);
      while (((_a7 = nodes[next2(j, -1)]) == null ? void 0 : _a7.text) === ".") j = next2(next2(j, -1), -1);
      if (((_b = nodes[next2(j, -1)]) == null ? void 0 : _b.text) === "extends") continue;
      wrap(body.children, 1, body.children.length - 1, name.text, ch2.begin);
    } else if (ch2.text === "=>") {
      const begin = next2(i2);
      const body = nodes[begin];
      const position2 = (_d = (_c = nodes[next2(i2, -1)]) == null ? void 0 : _c.begin) != null ? _d : ch2.begin;
      if ((body == null ? void 0 : body.type) === "js") {
        wrap(body.children, 1, body.children.length - 1, "<ARROW>", position2);
      } else if (body) {
        wrap(nodes, begin, expressionEnd(nodes, begin, !is_expression), "<ARROW>", position2, true);
      }
    }
  }
}
function scanEOLs(code2) {
  const endlines = [];
  for (let i2 = code2.indexOf("\n"); i2 !== -1; i2 = code2.indexOf("\n", i2 + 1)) endlines.push(i2);
  return endlines;
}
function getRowCol(eols, i2) {
  let low = 0, high = eols.length;
  while (low < high) {
    const mid = low + high >> 1;
    if (eols[mid] < i2) low = mid + 1;
    else high = mid;
  }
  return [low, low ? i2 - eols[low - 1] - 1 : i2];
}
function tokenize(code2, begin, end) {
  const tokens = [];
  for (const text of code2.substring(begin, end).split(TOKENIZE_RE)) {
    if (text) tokens.push({ type: "token", text, begin, end: begin += text.length });
  }
  return tokens;
}
function parseText(code2, begin, end) {
  const lines = code2.substring(begin, end).split(/\r\n|\n|\r/);
  const text = lines.map((line2, i2) => {
    line2 = line2.replaceAll("	", " ");
    if (i2 > 0) line2 = line2.replace(/^ +/, "");
    if (i2 < lines.length - 1) line2 = line2.replace(/ +$/, "");
    return line2;
  }).filter(Boolean).join(" ");
  if (!text) return [];
  begin += code2.substring(begin, end).search(/\S|$/);
  return [{ type: "text", text: JSON.stringify(decodeEntities(text)), begin, end }];
}
function joinPieces(pieces, eols, mappings) {
  const chunks = [];
  let line2 = 0, column2 = 0;
  const write = (piece) => {
    if (Array.isArray(piece)) {
      for (const x of piece) write(x);
      return;
    }
    const { text, begin, exact = false } = piece;
    chunks.push(text);
    for (let i2 = 0; i2 < text.length; ) {
      const eol = text.indexOf("\n", i2);
      mappings.push([line2, column2, ...getRowCol(eols, exact ? begin + i2 : begin), exact]);
      if (eol === -1) {
        column2 += text.length - i2;
        break;
      }
      line2++;
      column2 = 0;
      i2 = eol + 1;
    }
  };
  write(pieces);
  return chunks.join("");
}
function generateSourceMap(path2, source_url, mappings) {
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
    "file": path2,
    "sourceRoot": "",
    "sources": [path2],
    "names": [],
    "mappings": out
  }).replace(/[^\x00-\x7f]/g, (x) => "\\u" + x.charCodeAt(0).toString(16).padStart(4, "0"));
  return `

//# sourceMappingURL=data:application/json;charset=utf-8;base64,${btoa(json)}
//# sourceURL=eval:/${encodeURI(source_url)}`;
}
function transpileJSX(jsx2, {
  factory = "createComponent",
  fragment = "Fragment",
  path: path2 = "anonymous",
  sourceURL = path2,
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
  var _a7, _b;
  (_a7 = transpilerConfig.preprocessorDelimiter) != null ? _a7 : transpilerConfig.preprocessorDelimiter = "\u0294";
  injectTraceLabels = (_b = transpilerConfig.injectTraceLabels) != null ? _b : injectTraceLabels;
  jsx2 += "\n";
  const eols = scanEOLs(jsx2);
  open_tags = [];
  unclosed = void 0;
  raiseError = (msg, index2) => {
    if (unclosed) raiseUnclosed(unclosed);
    const rc = getRowCol(eols, index2);
    const er = new Error(msg);
    if (logErrors) console.error(`JSXParserError: ${msg} [file ${path2} at line ${rc[0] + 1}]`);
    [er.lineNumber, er.columnNumber] = rc;
    er.name = "JSXParserError";
    er.fileName = path2;
    er.lilact_trace = "parse";
    throw er;
  };
  const json = parseJS(jsx2);
  if (unclosed) {
    const block = unclosed;
    meta.raiseUnclosed = () => raiseUnclosed(block);
  }
  const prepare = (node3, is_expression = false) => {
    for (const attr in node3.attributes) {
      if (typeof node3.attributes[attr] === "object") prepare(node3.attributes[attr], true);
    }
    if (!node3.children || node3.self_closing) return;
    const is_xml = node3.type === "xml";
    const split = is_xml ? parseText : tokenize;
    const children = [];
    let i2 = node3.type === "js" ? node3.begin : node3.cbegin;
    for (const ch2 of node3.children) {
      if (ch2.begin > i2) children.push(...split(jsx2, i2, ch2.begin));
      children.push(ch2);
      prepare(ch2, is_xml);
      i2 = ch2.end;
    }
    const end = node3.type === "js" ? node3.end : node3.cend;
    if (i2 < end) children.push(...split(jsx2, i2, end));
    node3.children = children;
    if (transpilerConfig.setBlockLabels && injectTraceLabels && !is_xml) {
      labelFunctions(node3, is_expression || node3.type === "parenthesis", eols, blocksInfo2);
    }
  };
  prepare(json);
  preprocessPragmas(json);
  const appendix = [];
  const codify = (node3, is_embedded = false, is_xml = false) => {
    var _a8, _b2, _c;
    const { begin, end } = node3;
    const copy2 = () => ({ text: jsx2.substring(begin, end), begin, exact: true });
    switch (node3.type) {
      case "token":
        return { text: node3.text, begin, exact: true };
      case "text":
      case "code":
        return node3;
      case "string":
      case "regex":
        return copy2();
      case "comment":
        return discardComments || is_embedded ? [] : copy2();
      case "directive":
        return { text: String((_a8 = node3.value) != null ? _a8 : ""), begin };
    }
    if (node3.type === "xml") {
      const code2 = (text) => ({ text, begin });
      const tag = node3.tag.length === 0 ? fragment : node3.tag.includes(".") || node3.tag[0] === node3.tag[0].toUpperCase() ? node3.tag : `"${node3.tag}"`;
      const props = [];
      for (const a in node3.attributes) {
        const value = node3.attributes[a];
        if (a.startsWith("...")) props.push(codify(value, true));
        else props.push([code2(`"${a}": `), typeof value === "object" ? codify(value, true) : code2(String(value))]);
      }
      if (addLocationProp) {
        const [row, col] = getRowCol(eols, begin);
        props.push(code2(`[Lilact.LOCATION]:[${JSON.stringify(path2)}, ${row},${row ? col + 1 : col}]`));
      }
      return [
        code2(` ${factory}( ${tag}, { `),
        props.map((x, i2) => i2 ? [code2(", "), x] : x),
        code2(" }"),
        ((_b2 = node3.out) != null ? _b2 : []).map((ch2) => codify(ch2, true, true)).filter(hasCode).map((x) => [code2(", "), x]),
        code2(" )")
      ];
    }
    let nodes = (_c = node3.out) != null ? _c : [];
    if (produceCJS) nodes = processImportExports(nodes, jsx2, meta, appendix, raiseError);
    if (is_embedded) nodes = nodes.slice(1, -1);
    if (is_xml) nodes = nodes.filter((ch2) => ch2.type !== "comment");
    let position2 = end;
    const out2 = [...nodes].reverse().map((ch2) => {
      var _a9;
      const piece = codify(ch2.type === "code" && ch2.begin === void 0 ? { ...ch2, begin: position2 } : ch2);
      position2 = (_a9 = ch2.begin) != null ? _a9 : position2;
      return piece;
    }).reverse();
    return node3.type === "parenthesis" ? [{ text: "(", begin, exact: true }, out2, { text: ")", begin: end - 1, exact: true }] : out2;
  };
  const pieces = [codify(json)];
  pieces.push(appendix);
  if (injectTraceLabels) {
    const id = ++blocksInfo2.counter;
    pieces.unshift({ text: `/*LILACTBLOCK${id}:0,0:<EXEC>*/try{`, begin: 0 });
    pieces.push({ text: `}catch(e){throw globalThis.Lilact.traceBlock(e,${id})}`, begin: jsx2.length - 1 });
  }
  const out = joinPieces(pieces, eols, mappings);
  return appendSourcemap ? out + generateSourceMap(path2, sourceURL, mappings) : out;
}
function hasCode(piece) {
  return Array.isArray(piece) ? piece.some(hasCode) : piece.text.trim().length > 0;
}

// .tmp/src/lilact.jsx
var _a6;
var Lilact2 = {
  VERSION: "1.1.0",
  // Configuration
  // Shows the errors that are not caught in a dialog, and checks the PropTypes. It can be changed at any time. It is on
  // from the beginning if the script is loaded like lilact.min.js?debug, or globalThis.LILACT_DEBUG is set before it.
  debug: Boolean((_a6 = globalThis.LILACT_DEBUG) != null ? _a6 : /[?&]debug(=true|=1)?(&|#|$)/.test(import.meta.url)),
  defaultTransitionTimeout: 300,
  defaultIsEqual: Object.is,
  // user can set it in your initializer code, and can be changed later too.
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
  // Dependencies
  PropTypes,
  redux: redux_exports,
  emotion
};
for (const [name, value] of Object.entries({ ...misc_exports, ...router_exports, ...accessories_exports, ...transition_exports, ...redux_exports2 })) {
  if (typeof value === "function" && /^[A-Z]/.test(name)) value.displayName = name;
}
Lilact2.default = Lilact2;
var lilact_default = Lilact2;
Lilact2.importObjectPaths = {
  "lilact": Lilact2,
  "@emotion/css": Lilact2.emotion,
  "redux": { ...redux_exports, default: redux_exports }
};
globalThis.Lilact = Lilact2;
globalThis.createComponent = Lilact2.createComponent;
globalThis.Fragment = Lilact2.Fragment;
globalThis.require = Lilact2.require;
document.addEventListener("DOMContentLoaded", () => {
  Lilact2.grabTimers();
  if (Lilact2.debug) {
    console.info(`Lilact (Version: ${Lilact2.VERSION}) - Debug Mode`);
    console.info(`Copyright(C) 2024-2026 Arash Kazemi <contact.arash.kazemi@gmail.com>`);
  }
  Lilact2.runScripts().catch((error2) => {
    if (!Lilact2.debug) throw error2;
    Lilact2.globalErrorHandler(error2);
  });
});
for (const type of ["error", "unhandledrejection"]) {
  window.addEventListener(type, (e) => {
    if (Lilact2.debug) Lilact2.globalErrorHandler(e);
  });
}
export {
  ARGS,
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
  FORWARDED,
  Fragment2 as Fragment,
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
  Portal,
  PropTypes,
  Provider,
  REPEAT,
  RootComponent,
  Route,
  Routes,
  SLOTS,
  Spinner,
  SplitPane,
  Suspense,
  SwitchTransition,
  SyntheticEvent,
  TEXT,
  Transition,
  TransitionGroup,
  addChangeListener,
  addWrappedEventListener,
  animationFramePromise,
  asError,
  blocksInfo,
  clearInterval,
  clearTimeout2 as clearTimeout,
  cloneComponent,
  cloneElement,
  combineReducers2 as combineReducers,
  connect,
  createComponent2 as createComponent,
  createContext,
  createElement,
  createPortal,
  createRoot,
  createSyntheticEvent,
  current_component,
  deepEqual,
  lilact_default as default,
  effect_timeout,
  emotion,
  error,
  eval_num,
  findDOMNode,
  flushUpdates,
  forgetScript,
  forwardRef,
  getComponentUnderPointer,
  globalErrorHandler,
  grabTimers,
  id_num,
  insertion_effects,
  isAsync,
  isClass,
  isEmpty,
  isError2 as isError,
  isKeyed,
  isThenable,
  isTracedByBlock,
  isValidComponent,
  isValidElement,
  layout_effects,
  lazy,
  locateSyntaxError,
  memo,
  passive_effects,
  pauseTimers,
  pauseUpdates,
  processEffects,
  redux_exports as redux,
  registerScript,
  releaseSyntheticEvent,
  releaseTimers,
  render,
  require2 as require,
  required_scripts,
  resetTimers,
  resumeTimers,
  resumeUpdates,
  roots,
  run,
  runScripts,
  scanBlockLabels,
  setInterval,
  setTimeout2 as setTimeout,
  shallowEqual,
  startTransition,
  timeoutPromise,
  toBool,
  traceBlock,
  traceError,
  transpileJSX,
  transpilerConfig,
  update_cbs,
  update_interval_margin,
  update_set,
  update_timeout,
  useActionState,
  useCallback,
  useContext,
  useDebugValue,
  useDeferredValue,
  useDispatch,
  useEffect,
  useHook,
  useId,
  useImperativeHandle,
  useInsertionEffect,
  useLayoutEffect,
  useLocalStorage,
  useLocation,
  useMemo,
  useNavigate,
  useParams,
  useReducer,
  useRef,
  useSelector,
  useState,
  useStore,
  useTransition,
  wrapListener
};
//# sourceMappingURL=lilact.js.map
