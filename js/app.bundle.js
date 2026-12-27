/* Trampas de Apertura — build. Fuente: js/app.js */
(() => {
  var __defProp = Object.defineProperty;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

  // js/vendor/chess.js
  function rootNode(comment) {
    return comment !== null ? { comment, variations: [] } : { variations: [] };
  }
  function node(move, suffix, nag, comment, variations) {
    const node2 = { move, variations };
    if (suffix) {
      node2.suffix = suffix;
    }
    if (nag) {
      node2.nag = nag;
    }
    if (comment !== null) {
      node2.comment = comment;
    }
    return node2;
  }
  function lineToTree(...nodes) {
    const [root, ...rest] = nodes;
    let parent = root;
    for (const child of rest) {
      if (child !== null) {
        parent.variations = [child, ...child.variations];
        child.variations = [];
        parent = child;
      }
    }
    return root;
  }
  function pgn(headers, game) {
    if (game.marker && game.marker.comment) {
      let node2 = game.root;
      while (true) {
        const next = node2.variations[0];
        if (!next) {
          node2.comment = game.marker.comment;
          break;
        }
        node2 = next;
      }
    }
    return {
      headers,
      root: game.root,
      result: (game.marker && game.marker.result) ?? void 0
    };
  }
  function peg$subclass(child, parent) {
    function C() {
      this.constructor = child;
    }
    C.prototype = parent.prototype;
    child.prototype = new C();
  }
  function peg$SyntaxError(message, expected, found, location2) {
    var self = Error.call(this, message);
    if (Object.setPrototypeOf) {
      Object.setPrototypeOf(self, peg$SyntaxError.prototype);
    }
    self.expected = expected;
    self.found = found;
    self.location = location2;
    self.name = "SyntaxError";
    return self;
  }
  peg$subclass(peg$SyntaxError, Error);
  function peg$padEnd(str, targetLength, padString) {
    padString = padString || " ";
    if (str.length > targetLength) {
      return str;
    }
    targetLength -= str.length;
    padString += padString.repeat(targetLength);
    return str + padString.slice(0, targetLength);
  }
  peg$SyntaxError.prototype.format = function(sources) {
    var str = "Error: " + this.message;
    if (this.location) {
      var src = null;
      var k;
      for (k = 0; k < sources.length; k++) {
        if (sources[k].source === this.location.source) {
          src = sources[k].text.split(/\r\n|\n|\r/g);
          break;
        }
      }
      var s = this.location.start;
      var offset_s = this.location.source && typeof this.location.source.offset === "function" ? this.location.source.offset(s) : s;
      var loc = this.location.source + ":" + offset_s.line + ":" + offset_s.column;
      if (src) {
        var e = this.location.end;
        var filler = peg$padEnd("", offset_s.line.toString().length, " ");
        var line = src[s.line - 1];
        var last = s.line === e.line ? e.column : line.length + 1;
        var hatLen = last - s.column || 1;
        str += "\n --> " + loc + "\n" + filler + " |\n" + offset_s.line + " | " + line + "\n" + filler + " | " + peg$padEnd("", s.column - 1, " ") + peg$padEnd("", hatLen, "^");
      } else {
        str += "\n at " + loc;
      }
    }
    return str;
  };
  peg$SyntaxError.buildMessage = function(expected, found) {
    var DESCRIBE_EXPECTATION_FNS = {
      literal: function(expectation) {
        return '"' + literalEscape(expectation.text) + '"';
      },
      class: function(expectation) {
        var escapedParts = expectation.parts.map(function(part) {
          return Array.isArray(part) ? classEscape(part[0]) + "-" + classEscape(part[1]) : classEscape(part);
        });
        return "[" + (expectation.inverted ? "^" : "") + escapedParts.join("") + "]";
      },
      any: function() {
        return "any character";
      },
      end: function() {
        return "end of input";
      },
      other: function(expectation) {
        return expectation.description;
      }
    };
    function hex(ch) {
      return ch.charCodeAt(0).toString(16).toUpperCase();
    }
    function literalEscape(s) {
      return s.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\0/g, "\\0").replace(/\t/g, "\\t").replace(/\n/g, "\\n").replace(/\r/g, "\\r").replace(/[\x00-\x0F]/g, function(ch) {
        return "\\x0" + hex(ch);
      }).replace(/[\x10-\x1F\x7F-\x9F]/g, function(ch) {
        return "\\x" + hex(ch);
      });
    }
    function classEscape(s) {
      return s.replace(/\\/g, "\\\\").replace(/\]/g, "\\]").replace(/\^/g, "\\^").replace(/-/g, "\\-").replace(/\0/g, "\\0").replace(/\t/g, "\\t").replace(/\n/g, "\\n").replace(/\r/g, "\\r").replace(/[\x00-\x0F]/g, function(ch) {
        return "\\x0" + hex(ch);
      }).replace(/[\x10-\x1F\x7F-\x9F]/g, function(ch) {
        return "\\x" + hex(ch);
      });
    }
    function describeExpectation(expectation) {
      return DESCRIBE_EXPECTATION_FNS[expectation.type](expectation);
    }
    function describeExpected(expected2) {
      var descriptions = expected2.map(describeExpectation);
      var i, j;
      descriptions.sort();
      if (descriptions.length > 0) {
        for (i = 1, j = 1; i < descriptions.length; i++) {
          if (descriptions[i - 1] !== descriptions[i]) {
            descriptions[j] = descriptions[i];
            j++;
          }
        }
        descriptions.length = j;
      }
      switch (descriptions.length) {
        case 1:
          return descriptions[0];
        case 2:
          return descriptions[0] + " or " + descriptions[1];
        default:
          return descriptions.slice(0, -1).join(", ") + ", or " + descriptions[descriptions.length - 1];
      }
    }
    function describeFound(found2) {
      return found2 ? '"' + literalEscape(found2) + '"' : "end of input";
    }
    return "Expected " + describeExpected(expected) + " but " + describeFound(found) + " found.";
  };
  function peg$parse(input, options) {
    options = options !== void 0 ? options : {};
    var peg$FAILED = {};
    var peg$source = options.grammarSource;
    var peg$startRuleFunctions = { pgn: peg$parsepgn };
    var peg$startRuleFunction = peg$parsepgn;
    var peg$c0 = "[";
    var peg$c1 = '"';
    var peg$c2 = "]";
    var peg$c3 = ".";
    var peg$c4 = "O-O-O";
    var peg$c5 = "O-O";
    var peg$c6 = "0-0-0";
    var peg$c7 = "0-0";
    var peg$c8 = "$";
    var peg$c9 = "{";
    var peg$c10 = "}";
    var peg$c11 = ";";
    var peg$c12 = "(";
    var peg$c13 = ")";
    var peg$c14 = "1-0";
    var peg$c15 = "0-1";
    var peg$c16 = "1/2-1/2";
    var peg$c17 = "*";
    var peg$r0 = /^[a-zA-Z]/;
    var peg$r1 = /^[^"]/;
    var peg$r2 = /^[0-9]/;
    var peg$r3 = /^[.]/;
    var peg$r4 = /^[a-zA-Z1-8\-=]/;
    var peg$r5 = /^[+#]/;
    var peg$r6 = /^[!?]/;
    var peg$r7 = /^[^}]/;
    var peg$r8 = /^[^\r\n]/;
    var peg$r9 = /^[ \t\r\n]/;
    var peg$e0 = peg$otherExpectation("tag pair");
    var peg$e1 = peg$literalExpectation("[", false);
    var peg$e2 = peg$literalExpectation('"', false);
    var peg$e3 = peg$literalExpectation("]", false);
    var peg$e4 = peg$otherExpectation("tag name");
    var peg$e5 = peg$classExpectation([["a", "z"], ["A", "Z"]], false, false);
    var peg$e6 = peg$otherExpectation("tag value");
    var peg$e7 = peg$classExpectation(['"'], true, false);
    var peg$e8 = peg$otherExpectation("move number");
    var peg$e9 = peg$classExpectation([["0", "9"]], false, false);
    var peg$e10 = peg$literalExpectation(".", false);
    var peg$e11 = peg$classExpectation(["."], false, false);
    var peg$e12 = peg$otherExpectation("standard algebraic notation");
    var peg$e13 = peg$literalExpectation("O-O-O", false);
    var peg$e14 = peg$literalExpectation("O-O", false);
    var peg$e15 = peg$literalExpectation("0-0-0", false);
    var peg$e16 = peg$literalExpectation("0-0", false);
    var peg$e17 = peg$classExpectation([["a", "z"], ["A", "Z"], ["1", "8"], "-", "="], false, false);
    var peg$e18 = peg$classExpectation(["+", "#"], false, false);
    var peg$e19 = peg$otherExpectation("suffix annotation");
    var peg$e20 = peg$classExpectation(["!", "?"], false, false);
    var peg$e21 = peg$otherExpectation("NAG");
    var peg$e22 = peg$literalExpectation("$", false);
    var peg$e23 = peg$otherExpectation("brace comment");
    var peg$e24 = peg$literalExpectation("{", false);
    var peg$e25 = peg$classExpectation(["}"], true, false);
    var peg$e26 = peg$literalExpectation("}", false);
    var peg$e27 = peg$otherExpectation("rest of line comment");
    var peg$e28 = peg$literalExpectation(";", false);
    var peg$e29 = peg$classExpectation(["\r", "\n"], true, false);
    var peg$e30 = peg$otherExpectation("variation");
    var peg$e31 = peg$literalExpectation("(", false);
    var peg$e32 = peg$literalExpectation(")", false);
    var peg$e33 = peg$otherExpectation("game termination marker");
    var peg$e34 = peg$literalExpectation("1-0", false);
    var peg$e35 = peg$literalExpectation("0-1", false);
    var peg$e36 = peg$literalExpectation("1/2-1/2", false);
    var peg$e37 = peg$literalExpectation("*", false);
    var peg$e38 = peg$otherExpectation("whitespace");
    var peg$e39 = peg$classExpectation([" ", "	", "\r", "\n"], false, false);
    var peg$f0 = function(headers, game) {
      return pgn(headers, game);
    };
    var peg$f1 = function(tagPairs) {
      return Object.fromEntries(tagPairs);
    };
    var peg$f2 = function(tagName, tagValue) {
      return [tagName, tagValue];
    };
    var peg$f3 = function(root, marker) {
      return { root, marker };
    };
    var peg$f4 = function(comment, moves) {
      return lineToTree(rootNode(comment), ...moves.flat());
    };
    var peg$f5 = function(san, suffix, nag, comment, variations) {
      return node(san, suffix, nag, comment, variations);
    };
    var peg$f6 = function(nag) {
      return nag;
    };
    var peg$f7 = function(comment) {
      return comment.replace(/[\r\n]+/g, " ");
    };
    var peg$f8 = function(comment) {
      return comment.trim();
    };
    var peg$f9 = function(line) {
      return line;
    };
    var peg$f10 = function(result, comment) {
      return { result, comment };
    };
    var peg$currPos = options.peg$currPos | 0;
    var peg$posDetailsCache = [{ line: 1, column: 1 }];
    var peg$maxFailPos = peg$currPos;
    var peg$maxFailExpected = options.peg$maxFailExpected || [];
    var peg$silentFails = options.peg$silentFails | 0;
    var peg$result;
    if (options.startRule) {
      if (!(options.startRule in peg$startRuleFunctions)) {
        throw new Error(`Can't start parsing from rule "` + options.startRule + '".');
      }
      peg$startRuleFunction = peg$startRuleFunctions[options.startRule];
    }
    function peg$literalExpectation(text, ignoreCase) {
      return { type: "literal", text, ignoreCase };
    }
    function peg$classExpectation(parts, inverted, ignoreCase) {
      return { type: "class", parts, inverted, ignoreCase };
    }
    function peg$endExpectation() {
      return { type: "end" };
    }
    function peg$otherExpectation(description) {
      return { type: "other", description };
    }
    function peg$computePosDetails(pos) {
      var details = peg$posDetailsCache[pos];
      var p;
      if (details) {
        return details;
      } else {
        if (pos >= peg$posDetailsCache.length) {
          p = peg$posDetailsCache.length - 1;
        } else {
          p = pos;
          while (!peg$posDetailsCache[--p]) {
          }
        }
        details = peg$posDetailsCache[p];
        details = {
          line: details.line,
          column: details.column
        };
        while (p < pos) {
          if (input.charCodeAt(p) === 10) {
            details.line++;
            details.column = 1;
          } else {
            details.column++;
          }
          p++;
        }
        peg$posDetailsCache[pos] = details;
        return details;
      }
    }
    function peg$computeLocation(startPos, endPos, offset) {
      var startPosDetails = peg$computePosDetails(startPos);
      var endPosDetails = peg$computePosDetails(endPos);
      var res = {
        source: peg$source,
        start: {
          offset: startPos,
          line: startPosDetails.line,
          column: startPosDetails.column
        },
        end: {
          offset: endPos,
          line: endPosDetails.line,
          column: endPosDetails.column
        }
      };
      return res;
    }
    function peg$fail(expected) {
      if (peg$currPos < peg$maxFailPos) {
        return;
      }
      if (peg$currPos > peg$maxFailPos) {
        peg$maxFailPos = peg$currPos;
        peg$maxFailExpected = [];
      }
      peg$maxFailExpected.push(expected);
    }
    function peg$buildStructuredError(expected, found, location2) {
      return new peg$SyntaxError(
        peg$SyntaxError.buildMessage(expected, found),
        expected,
        found,
        location2
      );
    }
    function peg$parsepgn() {
      var s0, s1, s2;
      s0 = peg$currPos;
      s1 = peg$parsetagPairSection();
      s2 = peg$parsemoveTextSection();
      s0 = peg$f0(s1, s2);
      return s0;
    }
    function peg$parsetagPairSection() {
      var s0, s1, s2;
      s0 = peg$currPos;
      s1 = [];
      s2 = peg$parsetagPair();
      while (s2 !== peg$FAILED) {
        s1.push(s2);
        s2 = peg$parsetagPair();
      }
      s2 = peg$parse_();
      s0 = peg$f1(s1);
      return s0;
    }
    function peg$parsetagPair() {
      var s0, s2, s4, s6, s7, s8, s10;
      peg$silentFails++;
      s0 = peg$currPos;
      peg$parse_();
      if (input.charCodeAt(peg$currPos) === 91) {
        s2 = peg$c0;
        peg$currPos++;
      } else {
        s2 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e1);
        }
      }
      if (s2 !== peg$FAILED) {
        peg$parse_();
        s4 = peg$parsetagName();
        if (s4 !== peg$FAILED) {
          peg$parse_();
          if (input.charCodeAt(peg$currPos) === 34) {
            s6 = peg$c1;
            peg$currPos++;
          } else {
            s6 = peg$FAILED;
            if (peg$silentFails === 0) {
              peg$fail(peg$e2);
            }
          }
          if (s6 !== peg$FAILED) {
            s7 = peg$parsetagValue();
            if (input.charCodeAt(peg$currPos) === 34) {
              s8 = peg$c1;
              peg$currPos++;
            } else {
              s8 = peg$FAILED;
              if (peg$silentFails === 0) {
                peg$fail(peg$e2);
              }
            }
            if (s8 !== peg$FAILED) {
              peg$parse_();
              if (input.charCodeAt(peg$currPos) === 93) {
                s10 = peg$c2;
                peg$currPos++;
              } else {
                s10 = peg$FAILED;
                if (peg$silentFails === 0) {
                  peg$fail(peg$e3);
                }
              }
              if (s10 !== peg$FAILED) {
                s0 = peg$f2(s4, s7);
              } else {
                peg$currPos = s0;
                s0 = peg$FAILED;
              }
            } else {
              peg$currPos = s0;
              s0 = peg$FAILED;
            }
          } else {
            peg$currPos = s0;
            s0 = peg$FAILED;
          }
        } else {
          peg$currPos = s0;
          s0 = peg$FAILED;
        }
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
      peg$silentFails--;
      if (s0 === peg$FAILED) {
        if (peg$silentFails === 0) {
          peg$fail(peg$e0);
        }
      }
      return s0;
    }
    function peg$parsetagName() {
      var s0, s1, s2;
      peg$silentFails++;
      s0 = peg$currPos;
      s1 = [];
      s2 = input.charAt(peg$currPos);
      if (peg$r0.test(s2)) {
        peg$currPos++;
      } else {
        s2 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e5);
        }
      }
      if (s2 !== peg$FAILED) {
        while (s2 !== peg$FAILED) {
          s1.push(s2);
          s2 = input.charAt(peg$currPos);
          if (peg$r0.test(s2)) {
            peg$currPos++;
          } else {
            s2 = peg$FAILED;
            if (peg$silentFails === 0) {
              peg$fail(peg$e5);
            }
          }
        }
      } else {
        s1 = peg$FAILED;
      }
      if (s1 !== peg$FAILED) {
        s0 = input.substring(s0, peg$currPos);
      } else {
        s0 = s1;
      }
      peg$silentFails--;
      if (s0 === peg$FAILED) {
        s1 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e4);
        }
      }
      return s0;
    }
    function peg$parsetagValue() {
      var s0, s1, s2;
      peg$silentFails++;
      s0 = peg$currPos;
      s1 = [];
      s2 = input.charAt(peg$currPos);
      if (peg$r1.test(s2)) {
        peg$currPos++;
      } else {
        s2 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e7);
        }
      }
      while (s2 !== peg$FAILED) {
        s1.push(s2);
        s2 = input.charAt(peg$currPos);
        if (peg$r1.test(s2)) {
          peg$currPos++;
        } else {
          s2 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e7);
          }
        }
      }
      s0 = input.substring(s0, peg$currPos);
      peg$silentFails--;
      s1 = peg$FAILED;
      if (peg$silentFails === 0) {
        peg$fail(peg$e6);
      }
      return s0;
    }
    function peg$parsemoveTextSection() {
      var s0, s1, s3;
      s0 = peg$currPos;
      s1 = peg$parseline();
      peg$parse_();
      s3 = peg$parsegameTerminationMarker();
      if (s3 === peg$FAILED) {
        s3 = null;
      }
      peg$parse_();
      s0 = peg$f3(s1, s3);
      return s0;
    }
    function peg$parseline() {
      var s0, s1, s2, s3;
      s0 = peg$currPos;
      s1 = peg$parsecomment();
      if (s1 === peg$FAILED) {
        s1 = null;
      }
      s2 = [];
      s3 = peg$parsemove();
      while (s3 !== peg$FAILED) {
        s2.push(s3);
        s3 = peg$parsemove();
      }
      s0 = peg$f4(s1, s2);
      return s0;
    }
    function peg$parsemove() {
      var s0, s4, s5, s6, s7, s8, s9, s10;
      s0 = peg$currPos;
      peg$parse_();
      peg$parsemoveNumber();
      peg$parse_();
      s4 = peg$parsesan();
      if (s4 !== peg$FAILED) {
        s5 = peg$parsesuffixAnnotation();
        if (s5 === peg$FAILED) {
          s5 = null;
        }
        s6 = [];
        s7 = peg$parsenag();
        while (s7 !== peg$FAILED) {
          s6.push(s7);
          s7 = peg$parsenag();
        }
        s7 = peg$parse_();
        s8 = peg$parsecomment();
        if (s8 === peg$FAILED) {
          s8 = null;
        }
        s9 = [];
        s10 = peg$parsevariation();
        while (s10 !== peg$FAILED) {
          s9.push(s10);
          s10 = peg$parsevariation();
        }
        s0 = peg$f5(s4, s5, s6, s8, s9);
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
      return s0;
    }
    function peg$parsemoveNumber() {
      var s0, s1, s2, s3, s4, s5;
      peg$silentFails++;
      s0 = peg$currPos;
      s1 = [];
      s2 = input.charAt(peg$currPos);
      if (peg$r2.test(s2)) {
        peg$currPos++;
      } else {
        s2 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e9);
        }
      }
      while (s2 !== peg$FAILED) {
        s1.push(s2);
        s2 = input.charAt(peg$currPos);
        if (peg$r2.test(s2)) {
          peg$currPos++;
        } else {
          s2 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e9);
          }
        }
      }
      if (input.charCodeAt(peg$currPos) === 46) {
        s2 = peg$c3;
        peg$currPos++;
      } else {
        s2 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e10);
        }
      }
      if (s2 !== peg$FAILED) {
        s3 = peg$parse_();
        s4 = [];
        s5 = input.charAt(peg$currPos);
        if (peg$r3.test(s5)) {
          peg$currPos++;
        } else {
          s5 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e11);
          }
        }
        while (s5 !== peg$FAILED) {
          s4.push(s5);
          s5 = input.charAt(peg$currPos);
          if (peg$r3.test(s5)) {
            peg$currPos++;
          } else {
            s5 = peg$FAILED;
            if (peg$silentFails === 0) {
              peg$fail(peg$e11);
            }
          }
        }
        s1 = [s1, s2, s3, s4];
        s0 = s1;
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
      peg$silentFails--;
      if (s0 === peg$FAILED) {
        s1 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e8);
        }
      }
      return s0;
    }
    function peg$parsesan() {
      var s0, s1, s2, s3, s4, s5;
      peg$silentFails++;
      s0 = peg$currPos;
      s1 = peg$currPos;
      if (input.substr(peg$currPos, 5) === peg$c4) {
        s2 = peg$c4;
        peg$currPos += 5;
      } else {
        s2 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e13);
        }
      }
      if (s2 === peg$FAILED) {
        if (input.substr(peg$currPos, 3) === peg$c5) {
          s2 = peg$c5;
          peg$currPos += 3;
        } else {
          s2 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e14);
          }
        }
        if (s2 === peg$FAILED) {
          if (input.substr(peg$currPos, 5) === peg$c6) {
            s2 = peg$c6;
            peg$currPos += 5;
          } else {
            s2 = peg$FAILED;
            if (peg$silentFails === 0) {
              peg$fail(peg$e15);
            }
          }
          if (s2 === peg$FAILED) {
            if (input.substr(peg$currPos, 3) === peg$c7) {
              s2 = peg$c7;
              peg$currPos += 3;
            } else {
              s2 = peg$FAILED;
              if (peg$silentFails === 0) {
                peg$fail(peg$e16);
              }
            }
            if (s2 === peg$FAILED) {
              s2 = peg$currPos;
              s3 = input.charAt(peg$currPos);
              if (peg$r0.test(s3)) {
                peg$currPos++;
              } else {
                s3 = peg$FAILED;
                if (peg$silentFails === 0) {
                  peg$fail(peg$e5);
                }
              }
              if (s3 !== peg$FAILED) {
                s4 = [];
                s5 = input.charAt(peg$currPos);
                if (peg$r4.test(s5)) {
                  peg$currPos++;
                } else {
                  s5 = peg$FAILED;
                  if (peg$silentFails === 0) {
                    peg$fail(peg$e17);
                  }
                }
                if (s5 !== peg$FAILED) {
                  while (s5 !== peg$FAILED) {
                    s4.push(s5);
                    s5 = input.charAt(peg$currPos);
                    if (peg$r4.test(s5)) {
                      peg$currPos++;
                    } else {
                      s5 = peg$FAILED;
                      if (peg$silentFails === 0) {
                        peg$fail(peg$e17);
                      }
                    }
                  }
                } else {
                  s4 = peg$FAILED;
                }
                if (s4 !== peg$FAILED) {
                  s3 = [s3, s4];
                  s2 = s3;
                } else {
                  peg$currPos = s2;
                  s2 = peg$FAILED;
                }
              } else {
                peg$currPos = s2;
                s2 = peg$FAILED;
              }
            }
          }
        }
      }
      if (s2 !== peg$FAILED) {
        s3 = input.charAt(peg$currPos);
        if (peg$r5.test(s3)) {
          peg$currPos++;
        } else {
          s3 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e18);
          }
        }
        if (s3 === peg$FAILED) {
          s3 = null;
        }
        s2 = [s2, s3];
        s1 = s2;
      } else {
        peg$currPos = s1;
        s1 = peg$FAILED;
      }
      if (s1 !== peg$FAILED) {
        s0 = input.substring(s0, peg$currPos);
      } else {
        s0 = s1;
      }
      peg$silentFails--;
      if (s0 === peg$FAILED) {
        s1 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e12);
        }
      }
      return s0;
    }
    function peg$parsesuffixAnnotation() {
      var s0, s1, s2;
      peg$silentFails++;
      s0 = peg$currPos;
      s1 = [];
      s2 = input.charAt(peg$currPos);
      if (peg$r6.test(s2)) {
        peg$currPos++;
      } else {
        s2 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e20);
        }
      }
      while (s2 !== peg$FAILED) {
        s1.push(s2);
        if (s1.length >= 2) {
          s2 = peg$FAILED;
        } else {
          s2 = input.charAt(peg$currPos);
          if (peg$r6.test(s2)) {
            peg$currPos++;
          } else {
            s2 = peg$FAILED;
            if (peg$silentFails === 0) {
              peg$fail(peg$e20);
            }
          }
        }
      }
      if (s1.length < 1) {
        peg$currPos = s0;
        s0 = peg$FAILED;
      } else {
        s0 = s1;
      }
      peg$silentFails--;
      if (s0 === peg$FAILED) {
        s1 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e19);
        }
      }
      return s0;
    }
    function peg$parsenag() {
      var s0, s2, s3, s4, s5;
      peg$silentFails++;
      s0 = peg$currPos;
      peg$parse_();
      if (input.charCodeAt(peg$currPos) === 36) {
        s2 = peg$c8;
        peg$currPos++;
      } else {
        s2 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e22);
        }
      }
      if (s2 !== peg$FAILED) {
        s3 = peg$currPos;
        s4 = [];
        s5 = input.charAt(peg$currPos);
        if (peg$r2.test(s5)) {
          peg$currPos++;
        } else {
          s5 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e9);
          }
        }
        if (s5 !== peg$FAILED) {
          while (s5 !== peg$FAILED) {
            s4.push(s5);
            s5 = input.charAt(peg$currPos);
            if (peg$r2.test(s5)) {
              peg$currPos++;
            } else {
              s5 = peg$FAILED;
              if (peg$silentFails === 0) {
                peg$fail(peg$e9);
              }
            }
          }
        } else {
          s4 = peg$FAILED;
        }
        if (s4 !== peg$FAILED) {
          s3 = input.substring(s3, peg$currPos);
        } else {
          s3 = s4;
        }
        if (s3 !== peg$FAILED) {
          s0 = peg$f6(s3);
        } else {
          peg$currPos = s0;
          s0 = peg$FAILED;
        }
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
      peg$silentFails--;
      if (s0 === peg$FAILED) {
        if (peg$silentFails === 0) {
          peg$fail(peg$e21);
        }
      }
      return s0;
    }
    function peg$parsecomment() {
      var s0;
      s0 = peg$parsebraceComment();
      if (s0 === peg$FAILED) {
        s0 = peg$parserestOfLineComment();
      }
      return s0;
    }
    function peg$parsebraceComment() {
      var s0, s1, s2, s3, s4;
      peg$silentFails++;
      s0 = peg$currPos;
      if (input.charCodeAt(peg$currPos) === 123) {
        s1 = peg$c9;
        peg$currPos++;
      } else {
        s1 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e24);
        }
      }
      if (s1 !== peg$FAILED) {
        s2 = peg$currPos;
        s3 = [];
        s4 = input.charAt(peg$currPos);
        if (peg$r7.test(s4)) {
          peg$currPos++;
        } else {
          s4 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e25);
          }
        }
        while (s4 !== peg$FAILED) {
          s3.push(s4);
          s4 = input.charAt(peg$currPos);
          if (peg$r7.test(s4)) {
            peg$currPos++;
          } else {
            s4 = peg$FAILED;
            if (peg$silentFails === 0) {
              peg$fail(peg$e25);
            }
          }
        }
        s2 = input.substring(s2, peg$currPos);
        if (input.charCodeAt(peg$currPos) === 125) {
          s3 = peg$c10;
          peg$currPos++;
        } else {
          s3 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e26);
          }
        }
        if (s3 !== peg$FAILED) {
          s0 = peg$f7(s2);
        } else {
          peg$currPos = s0;
          s0 = peg$FAILED;
        }
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
      peg$silentFails--;
      if (s0 === peg$FAILED) {
        s1 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e23);
        }
      }
      return s0;
    }
    function peg$parserestOfLineComment() {
      var s0, s1, s2, s3, s4;
      peg$silentFails++;
      s0 = peg$currPos;
      if (input.charCodeAt(peg$currPos) === 59) {
        s1 = peg$c11;
        peg$currPos++;
      } else {
        s1 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e28);
        }
      }
      if (s1 !== peg$FAILED) {
        s2 = peg$currPos;
        s3 = [];
        s4 = input.charAt(peg$currPos);
        if (peg$r8.test(s4)) {
          peg$currPos++;
        } else {
          s4 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e29);
          }
        }
        while (s4 !== peg$FAILED) {
          s3.push(s4);
          s4 = input.charAt(peg$currPos);
          if (peg$r8.test(s4)) {
            peg$currPos++;
          } else {
            s4 = peg$FAILED;
            if (peg$silentFails === 0) {
              peg$fail(peg$e29);
            }
          }
        }
        s2 = input.substring(s2, peg$currPos);
        s0 = peg$f8(s2);
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
      peg$silentFails--;
      if (s0 === peg$FAILED) {
        s1 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e27);
        }
      }
      return s0;
    }
    function peg$parsevariation() {
      var s0, s2, s3, s5;
      peg$silentFails++;
      s0 = peg$currPos;
      peg$parse_();
      if (input.charCodeAt(peg$currPos) === 40) {
        s2 = peg$c12;
        peg$currPos++;
      } else {
        s2 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e31);
        }
      }
      if (s2 !== peg$FAILED) {
        s3 = peg$parseline();
        if (s3 !== peg$FAILED) {
          peg$parse_();
          if (input.charCodeAt(peg$currPos) === 41) {
            s5 = peg$c13;
            peg$currPos++;
          } else {
            s5 = peg$FAILED;
            if (peg$silentFails === 0) {
              peg$fail(peg$e32);
            }
          }
          if (s5 !== peg$FAILED) {
            s0 = peg$f9(s3);
          } else {
            peg$currPos = s0;
            s0 = peg$FAILED;
          }
        } else {
          peg$currPos = s0;
          s0 = peg$FAILED;
        }
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
      peg$silentFails--;
      if (s0 === peg$FAILED) {
        if (peg$silentFails === 0) {
          peg$fail(peg$e30);
        }
      }
      return s0;
    }
    function peg$parsegameTerminationMarker() {
      var s0, s1, s3;
      peg$silentFails++;
      s0 = peg$currPos;
      if (input.substr(peg$currPos, 3) === peg$c14) {
        s1 = peg$c14;
        peg$currPos += 3;
      } else {
        s1 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e34);
        }
      }
      if (s1 === peg$FAILED) {
        if (input.substr(peg$currPos, 3) === peg$c15) {
          s1 = peg$c15;
          peg$currPos += 3;
        } else {
          s1 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e35);
          }
        }
        if (s1 === peg$FAILED) {
          if (input.substr(peg$currPos, 7) === peg$c16) {
            s1 = peg$c16;
            peg$currPos += 7;
          } else {
            s1 = peg$FAILED;
            if (peg$silentFails === 0) {
              peg$fail(peg$e36);
            }
          }
          if (s1 === peg$FAILED) {
            if (input.charCodeAt(peg$currPos) === 42) {
              s1 = peg$c17;
              peg$currPos++;
            } else {
              s1 = peg$FAILED;
              if (peg$silentFails === 0) {
                peg$fail(peg$e37);
              }
            }
          }
        }
      }
      if (s1 !== peg$FAILED) {
        peg$parse_();
        s3 = peg$parsecomment();
        if (s3 === peg$FAILED) {
          s3 = null;
        }
        s0 = peg$f10(s1, s3);
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
      peg$silentFails--;
      if (s0 === peg$FAILED) {
        s1 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e33);
        }
      }
      return s0;
    }
    function peg$parse_() {
      var s0, s1;
      peg$silentFails++;
      s0 = [];
      s1 = input.charAt(peg$currPos);
      if (peg$r9.test(s1)) {
        peg$currPos++;
      } else {
        s1 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e39);
        }
      }
      while (s1 !== peg$FAILED) {
        s0.push(s1);
        s1 = input.charAt(peg$currPos);
        if (peg$r9.test(s1)) {
          peg$currPos++;
        } else {
          s1 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e39);
          }
        }
      }
      peg$silentFails--;
      s1 = peg$FAILED;
      if (peg$silentFails === 0) {
        peg$fail(peg$e38);
      }
      return s0;
    }
    peg$result = peg$startRuleFunction();
    if (options.peg$library) {
      return (
        /** @type {any} */
        {
          peg$result,
          peg$currPos,
          peg$FAILED,
          peg$maxFailExpected,
          peg$maxFailPos
        }
      );
    }
    if (peg$result !== peg$FAILED && peg$currPos === input.length) {
      return peg$result;
    } else {
      if (peg$result !== peg$FAILED && peg$currPos < input.length) {
        peg$fail(peg$endExpectation());
      }
      throw peg$buildStructuredError(
        peg$maxFailExpected,
        peg$maxFailPos < input.length ? input.charAt(peg$maxFailPos) : null,
        peg$maxFailPos < input.length ? peg$computeLocation(peg$maxFailPos, peg$maxFailPos + 1) : peg$computeLocation(peg$maxFailPos, peg$maxFailPos)
      );
    }
  }
  var MASK64 = 0xffffffffffffffffn;
  function rotl(x, k) {
    return (x << k | x >> 64n - k) & 0xffffffffffffffffn;
  }
  function wrappingMul(x, y) {
    return x * y & MASK64;
  }
  function xoroshiro128(state2) {
    return function() {
      let s0 = BigInt(state2 & MASK64);
      let s1 = BigInt(state2 >> 64n & MASK64);
      const result = wrappingMul(rotl(wrappingMul(s0, 5n), 7n), 9n);
      s1 ^= s0;
      s0 = (rotl(s0, 24n) ^ s1 ^ s1 << 16n) & MASK64;
      s1 = rotl(s1, 37n);
      state2 = s1 << 64n | s0;
      return result;
    };
  }
  var rand = xoroshiro128(0xa187eb39cdcaed8f31c4b365b102e01en);
  var PIECE_KEYS = Array.from({ length: 2 }, () => Array.from({ length: 6 }, () => Array.from({ length: 128 }, () => rand())));
  var EP_KEYS = Array.from({ length: 8 }, () => rand());
  var CASTLING_KEYS = Array.from({ length: 16 }, () => rand());
  var SIDE_KEY = rand();
  var WHITE = "w";
  var BLACK = "b";
  var PAWN = "p";
  var KNIGHT = "n";
  var BISHOP = "b";
  var ROOK = "r";
  var QUEEN = "q";
  var KING = "k";
  var DEFAULT_POSITION = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
  var Move = class {
    constructor(chess, internal) {
      __publicField(this, "color");
      __publicField(this, "from");
      __publicField(this, "to");
      __publicField(this, "piece");
      __publicField(this, "captured");
      __publicField(this, "promotion");
      /**
       * @deprecated This field is deprecated and will be removed in version 2.0.0.
       * Please use move descriptor functions instead: `isCapture`, `isPromotion`,
       * `isEnPassant`, `isKingsideCastle`, `isQueensideCastle`, `isCastle`, and
       * `isBigPawn`
       */
      __publicField(this, "flags");
      __publicField(this, "san");
      __publicField(this, "lan");
      __publicField(this, "before");
      __publicField(this, "after");
      const { color, piece, from, to, flags, captured, promotion } = internal;
      const fromAlgebraic = algebraic(from);
      const toAlgebraic = algebraic(to);
      this.color = color;
      this.piece = piece;
      this.from = fromAlgebraic;
      this.to = toAlgebraic;
      this.san = chess["_moveToSan"](internal, chess["_moves"]({ legal: true }));
      this.lan = fromAlgebraic + toAlgebraic;
      this.before = chess.fen();
      chess["_makeMove"](internal);
      this.after = chess.fen();
      chess["_undoMove"]();
      this.flags = "";
      for (const flag in BITS) {
        if (BITS[flag] & flags) {
          this.flags += FLAGS[flag];
        }
      }
      if (captured) {
        this.captured = captured;
      }
      if (promotion) {
        this.promotion = promotion;
        this.lan += promotion;
      }
    }
    isCapture() {
      return this.flags.indexOf(FLAGS["CAPTURE"]) > -1;
    }
    isPromotion() {
      return this.flags.indexOf(FLAGS["PROMOTION"]) > -1;
    }
    isEnPassant() {
      return this.flags.indexOf(FLAGS["EP_CAPTURE"]) > -1;
    }
    isKingsideCastle() {
      return this.flags.indexOf(FLAGS["KSIDE_CASTLE"]) > -1;
    }
    isQueensideCastle() {
      return this.flags.indexOf(FLAGS["QSIDE_CASTLE"]) > -1;
    }
    isBigPawn() {
      return this.flags.indexOf(FLAGS["BIG_PAWN"]) > -1;
    }
  };
  var EMPTY = -1;
  var FLAGS = {
    NORMAL: "n",
    CAPTURE: "c",
    BIG_PAWN: "b",
    EP_CAPTURE: "e",
    PROMOTION: "p",
    KSIDE_CASTLE: "k",
    QSIDE_CASTLE: "q",
    NULL_MOVE: "-"
  };
  var BITS = {
    NORMAL: 1,
    CAPTURE: 2,
    BIG_PAWN: 4,
    EP_CAPTURE: 8,
    PROMOTION: 16,
    KSIDE_CASTLE: 32,
    QSIDE_CASTLE: 64,
    NULL_MOVE: 128
  };
  var SEVEN_TAG_ROSTER = {
    Event: "?",
    Site: "?",
    Date: "????.??.??",
    Round: "?",
    White: "?",
    Black: "?",
    Result: "*"
  };
  var SUPLEMENTAL_TAGS = {
    WhiteTitle: null,
    BlackTitle: null,
    WhiteElo: null,
    BlackElo: null,
    WhiteUSCF: null,
    BlackUSCF: null,
    WhiteNA: null,
    BlackNA: null,
    WhiteType: null,
    BlackType: null,
    EventDate: null,
    EventSponsor: null,
    Section: null,
    Stage: null,
    Board: null,
    Opening: null,
    Variation: null,
    SubVariation: null,
    ECO: null,
    NIC: null,
    Time: null,
    UTCTime: null,
    UTCDate: null,
    TimeControl: null,
    SetUp: null,
    FEN: null,
    Termination: null,
    Annotator: null,
    Mode: null,
    PlyCount: null
  };
  var HEADER_TEMPLATE = {
    ...SEVEN_TAG_ROSTER,
    ...SUPLEMENTAL_TAGS
  };
  var Ox88 = {
    a8: 0,
    b8: 1,
    c8: 2,
    d8: 3,
    e8: 4,
    f8: 5,
    g8: 6,
    h8: 7,
    a7: 16,
    b7: 17,
    c7: 18,
    d7: 19,
    e7: 20,
    f7: 21,
    g7: 22,
    h7: 23,
    a6: 32,
    b6: 33,
    c6: 34,
    d6: 35,
    e6: 36,
    f6: 37,
    g6: 38,
    h6: 39,
    a5: 48,
    b5: 49,
    c5: 50,
    d5: 51,
    e5: 52,
    f5: 53,
    g5: 54,
    h5: 55,
    a4: 64,
    b4: 65,
    c4: 66,
    d4: 67,
    e4: 68,
    f4: 69,
    g4: 70,
    h4: 71,
    a3: 80,
    b3: 81,
    c3: 82,
    d3: 83,
    e3: 84,
    f3: 85,
    g3: 86,
    h3: 87,
    a2: 96,
    b2: 97,
    c2: 98,
    d2: 99,
    e2: 100,
    f2: 101,
    g2: 102,
    h2: 103,
    a1: 112,
    b1: 113,
    c1: 114,
    d1: 115,
    e1: 116,
    f1: 117,
    g1: 118,
    h1: 119
  };
  var PAWN_OFFSETS = {
    b: [16, 32, 17, 15],
    w: [-16, -32, -17, -15]
  };
  var PIECE_OFFSETS = {
    n: [-18, -33, -31, -14, 18, 33, 31, 14],
    b: [-17, -15, 17, 15],
    r: [-16, 1, 16, -1],
    q: [-17, -16, -15, 1, 17, 16, 15, -1],
    k: [-17, -16, -15, 1, 17, 16, 15, -1]
  };
  var ATTACKS = [
    20,
    0,
    0,
    0,
    0,
    0,
    0,
    24,
    0,
    0,
    0,
    0,
    0,
    0,
    20,
    0,
    0,
    20,
    0,
    0,
    0,
    0,
    0,
    24,
    0,
    0,
    0,
    0,
    0,
    20,
    0,
    0,
    0,
    0,
    20,
    0,
    0,
    0,
    0,
    24,
    0,
    0,
    0,
    0,
    20,
    0,
    0,
    0,
    0,
    0,
    0,
    20,
    0,
    0,
    0,
    24,
    0,
    0,
    0,
    20,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    20,
    0,
    0,
    24,
    0,
    0,
    20,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    20,
    2,
    24,
    2,
    20,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    2,
    53,
    56,
    53,
    2,
    0,
    0,
    0,
    0,
    0,
    0,
    24,
    24,
    24,
    24,
    24,
    24,
    56,
    0,
    56,
    24,
    24,
    24,
    24,
    24,
    24,
    0,
    0,
    0,
    0,
    0,
    0,
    2,
    53,
    56,
    53,
    2,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    20,
    2,
    24,
    2,
    20,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    20,
    0,
    0,
    24,
    0,
    0,
    20,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    20,
    0,
    0,
    0,
    24,
    0,
    0,
    0,
    20,
    0,
    0,
    0,
    0,
    0,
    0,
    20,
    0,
    0,
    0,
    0,
    24,
    0,
    0,
    0,
    0,
    20,
    0,
    0,
    0,
    0,
    20,
    0,
    0,
    0,
    0,
    0,
    24,
    0,
    0,
    0,
    0,
    0,
    20,
    0,
    0,
    20,
    0,
    0,
    0,
    0,
    0,
    0,
    24,
    0,
    0,
    0,
    0,
    0,
    0,
    20
  ];
  var RAYS = [
    17,
    0,
    0,
    0,
    0,
    0,
    0,
    16,
    0,
    0,
    0,
    0,
    0,
    0,
    15,
    0,
    0,
    17,
    0,
    0,
    0,
    0,
    0,
    16,
    0,
    0,
    0,
    0,
    0,
    15,
    0,
    0,
    0,
    0,
    17,
    0,
    0,
    0,
    0,
    16,
    0,
    0,
    0,
    0,
    15,
    0,
    0,
    0,
    0,
    0,
    0,
    17,
    0,
    0,
    0,
    16,
    0,
    0,
    0,
    15,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    17,
    0,
    0,
    16,
    0,
    0,
    15,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    17,
    0,
    16,
    0,
    15,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    17,
    16,
    15,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    1,
    1,
    1,
    1,
    1,
    1,
    1,
    0,
    -1,
    -1,
    -1,
    -1,
    -1,
    -1,
    -1,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    -15,
    -16,
    -17,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    -15,
    0,
    -16,
    0,
    -17,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    -15,
    0,
    0,
    -16,
    0,
    0,
    -17,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    -15,
    0,
    0,
    0,
    -16,
    0,
    0,
    0,
    -17,
    0,
    0,
    0,
    0,
    0,
    0,
    -15,
    0,
    0,
    0,
    0,
    -16,
    0,
    0,
    0,
    0,
    -17,
    0,
    0,
    0,
    0,
    -15,
    0,
    0,
    0,
    0,
    0,
    -16,
    0,
    0,
    0,
    0,
    0,
    -17,
    0,
    0,
    -15,
    0,
    0,
    0,
    0,
    0,
    0,
    -16,
    0,
    0,
    0,
    0,
    0,
    0,
    -17
  ];
  var PIECE_MASKS = { p: 1, n: 2, b: 4, r: 8, q: 16, k: 32 };
  var SYMBOLS = "pnbrqkPNBRQK";
  var PROMOTIONS = [KNIGHT, BISHOP, ROOK, QUEEN];
  var RANK_1 = 7;
  var RANK_2 = 6;
  var RANK_7 = 1;
  var RANK_8 = 0;
  var SIDES = {
    [KING]: BITS.KSIDE_CASTLE,
    [QUEEN]: BITS.QSIDE_CASTLE
  };
  var ROOKS = {
    w: [
      { square: Ox88.a1, flag: BITS.QSIDE_CASTLE },
      { square: Ox88.h1, flag: BITS.KSIDE_CASTLE }
    ],
    b: [
      { square: Ox88.a8, flag: BITS.QSIDE_CASTLE },
      { square: Ox88.h8, flag: BITS.KSIDE_CASTLE }
    ]
  };
  var SECOND_RANK = { b: RANK_7, w: RANK_2 };
  var SAN_NULLMOVE = "--";
  function rank(square) {
    return square >> 4;
  }
  function file(square) {
    return square & 15;
  }
  function isDigit(c) {
    return "0123456789".indexOf(c) !== -1;
  }
  function algebraic(square) {
    const f = file(square);
    const r = rank(square);
    return "abcdefgh".substring(f, f + 1) + "87654321".substring(r, r + 1);
  }
  function swapColor(color) {
    return color === WHITE ? BLACK : WHITE;
  }
  function validateFen(fen) {
    const tokens = fen.split(/\s+/);
    if (tokens.length !== 6) {
      return {
        ok: false,
        error: "Invalid FEN: must contain six space-delimited fields"
      };
    }
    const moveNumber = parseInt(tokens[5], 10);
    if (isNaN(moveNumber) || moveNumber <= 0) {
      return {
        ok: false,
        error: "Invalid FEN: move number must be a positive integer"
      };
    }
    const halfMoves = parseInt(tokens[4], 10);
    if (isNaN(halfMoves) || halfMoves < 0) {
      return {
        ok: false,
        error: "Invalid FEN: half move counter number must be a non-negative integer"
      };
    }
    if (!/^(-|[abcdefgh][36])$/.test(tokens[3])) {
      return { ok: false, error: "Invalid FEN: en-passant square is invalid" };
    }
    if (/[^kKqQ-]/.test(tokens[2])) {
      return { ok: false, error: "Invalid FEN: castling availability is invalid" };
    }
    if (!/^(w|b)$/.test(tokens[1])) {
      return { ok: false, error: "Invalid FEN: side-to-move is invalid" };
    }
    const rows = tokens[0].split("/");
    if (rows.length !== 8) {
      return {
        ok: false,
        error: "Invalid FEN: piece data does not contain 8 '/'-delimited rows"
      };
    }
    for (let i = 0; i < rows.length; i++) {
      let sumFields = 0;
      let previousWasNumber = false;
      for (let k = 0; k < rows[i].length; k++) {
        if (isDigit(rows[i][k])) {
          if (previousWasNumber) {
            return {
              ok: false,
              error: "Invalid FEN: piece data is invalid (consecutive number)"
            };
          }
          sumFields += parseInt(rows[i][k], 10);
          previousWasNumber = true;
        } else {
          if (!/^[prnbqkPRNBQK]$/.test(rows[i][k])) {
            return {
              ok: false,
              error: "Invalid FEN: piece data is invalid (invalid piece)"
            };
          }
          sumFields += 1;
          previousWasNumber = false;
        }
      }
      if (sumFields !== 8) {
        return {
          ok: false,
          error: "Invalid FEN: piece data is invalid (too many squares in rank)"
        };
      }
    }
    if (tokens[3][1] == "3" && tokens[1] == "w" || tokens[3][1] == "6" && tokens[1] == "b") {
      return { ok: false, error: "Invalid FEN: illegal en-passant square" };
    }
    const kings = [
      { color: "white", regex: /K/g },
      { color: "black", regex: /k/g }
    ];
    for (const { color, regex } of kings) {
      if (!regex.test(tokens[0])) {
        return { ok: false, error: `Invalid FEN: missing ${color} king` };
      }
      if ((tokens[0].match(regex) || []).length > 1) {
        return { ok: false, error: `Invalid FEN: too many ${color} kings` };
      }
    }
    if (Array.from(rows[0] + rows[7]).some((char) => char.toUpperCase() === "P")) {
      return {
        ok: false,
        error: "Invalid FEN: some pawns are on the edge rows"
      };
    }
    return { ok: true };
  }
  function getDisambiguator(move, moves) {
    const from = move.from;
    const to = move.to;
    const piece = move.piece;
    let ambiguities = 0;
    let sameRank = 0;
    let sameFile = 0;
    for (let i = 0, len = moves.length; i < len; i++) {
      const ambigFrom = moves[i].from;
      const ambigTo = moves[i].to;
      const ambigPiece = moves[i].piece;
      if (piece === ambigPiece && from !== ambigFrom && to === ambigTo) {
        ambiguities++;
        if (rank(from) === rank(ambigFrom)) {
          sameRank++;
        }
        if (file(from) === file(ambigFrom)) {
          sameFile++;
        }
      }
    }
    if (ambiguities > 0) {
      if (sameRank > 0 && sameFile > 0) {
        return algebraic(from);
      } else if (sameFile > 0) {
        return algebraic(from).charAt(1);
      } else {
        return algebraic(from).charAt(0);
      }
    }
    return "";
  }
  function addMove(moves, color, from, to, piece, captured = void 0, flags = BITS.NORMAL) {
    const r = rank(to);
    if (piece === PAWN && (r === RANK_1 || r === RANK_8)) {
      for (let i = 0; i < PROMOTIONS.length; i++) {
        const promotion = PROMOTIONS[i];
        moves.push({
          color,
          from,
          to,
          piece,
          captured,
          promotion,
          flags: flags | BITS.PROMOTION
        });
      }
    } else {
      moves.push({
        color,
        from,
        to,
        piece,
        captured,
        flags
      });
    }
  }
  function inferPieceType(san) {
    let pieceType = san.charAt(0);
    if (pieceType >= "a" && pieceType <= "h") {
      const matches = san.match(/[a-h]\d.*[a-h]\d/);
      if (matches) {
        return void 0;
      }
      return PAWN;
    }
    pieceType = pieceType.toLowerCase();
    if (pieceType === "o") {
      return KING;
    }
    return pieceType;
  }
  function strippedSan(move) {
    return move.replace(/=/, "").replace(/[+#]?[?!]*$/, "");
  }
  var Chess = class {
    constructor(fen = DEFAULT_POSITION, { skipValidation = false } = {}) {
      __publicField(this, "_board", new Array(128));
      __publicField(this, "_turn", WHITE);
      __publicField(this, "_header", {});
      __publicField(this, "_kings", { w: EMPTY, b: EMPTY });
      __publicField(this, "_epSquare", -1);
      __publicField(this, "_halfMoves", 0);
      __publicField(this, "_moveNumber", 0);
      __publicField(this, "_history", []);
      __publicField(this, "_comments", {});
      __publicField(this, "_castling", { w: 0, b: 0 });
      __publicField(this, "_hash", 0n);
      // tracks number of times a position has been seen for repetition checking
      __publicField(this, "_positionCount", /* @__PURE__ */ new Map());
      this.load(fen, { skipValidation });
    }
    clear({ preserveHeaders = false } = {}) {
      this._board = new Array(128);
      this._kings = { w: EMPTY, b: EMPTY };
      this._turn = WHITE;
      this._castling = { w: 0, b: 0 };
      this._epSquare = EMPTY;
      this._halfMoves = 0;
      this._moveNumber = 1;
      this._history = [];
      this._comments = {};
      this._header = preserveHeaders ? this._header : { ...HEADER_TEMPLATE };
      this._hash = this._computeHash();
      this._positionCount = /* @__PURE__ */ new Map();
      this._header["SetUp"] = null;
      this._header["FEN"] = null;
    }
    load(fen, { skipValidation = false, preserveHeaders = false } = {}) {
      let tokens = fen.split(/\s+/);
      if (tokens.length >= 2 && tokens.length < 6) {
        const adjustments = ["-", "-", "0", "1"];
        fen = tokens.concat(adjustments.slice(-(6 - tokens.length))).join(" ");
      }
      tokens = fen.split(/\s+/);
      if (!skipValidation) {
        const { ok, error } = validateFen(fen);
        if (!ok) {
          throw new Error(error);
        }
      }
      const position = tokens[0];
      let square = 0;
      this.clear({ preserveHeaders });
      for (let i = 0; i < position.length; i++) {
        const piece = position.charAt(i);
        if (piece === "/") {
          square += 8;
        } else if (isDigit(piece)) {
          square += parseInt(piece, 10);
        } else {
          const color = piece < "a" ? WHITE : BLACK;
          this._put({ type: piece.toLowerCase(), color }, algebraic(square));
          square++;
        }
      }
      this._turn = tokens[1];
      if (tokens[2].indexOf("K") > -1) {
        this._castling.w |= BITS.KSIDE_CASTLE;
      }
      if (tokens[2].indexOf("Q") > -1) {
        this._castling.w |= BITS.QSIDE_CASTLE;
      }
      if (tokens[2].indexOf("k") > -1) {
        this._castling.b |= BITS.KSIDE_CASTLE;
      }
      if (tokens[2].indexOf("q") > -1) {
        this._castling.b |= BITS.QSIDE_CASTLE;
      }
      this._epSquare = tokens[3] === "-" ? EMPTY : Ox88[tokens[3]];
      this._halfMoves = parseInt(tokens[4], 10);
      this._moveNumber = parseInt(tokens[5], 10);
      this._hash = this._computeHash();
      this._updateSetup(fen);
      this._incPositionCount();
    }
    fen({ forceEnpassantSquare = false } = {}) {
      let empty = 0;
      let fen = "";
      for (let i = Ox88.a8; i <= Ox88.h1; i++) {
        if (this._board[i]) {
          if (empty > 0) {
            fen += empty;
            empty = 0;
          }
          const { color, type: piece } = this._board[i];
          fen += color === WHITE ? piece.toUpperCase() : piece.toLowerCase();
        } else {
          empty++;
        }
        if (i + 1 & 136) {
          if (empty > 0) {
            fen += empty;
          }
          if (i !== Ox88.h1) {
            fen += "/";
          }
          empty = 0;
          i += 8;
        }
      }
      let castling = "";
      if (this._castling[WHITE] & BITS.KSIDE_CASTLE) {
        castling += "K";
      }
      if (this._castling[WHITE] & BITS.QSIDE_CASTLE) {
        castling += "Q";
      }
      if (this._castling[BLACK] & BITS.KSIDE_CASTLE) {
        castling += "k";
      }
      if (this._castling[BLACK] & BITS.QSIDE_CASTLE) {
        castling += "q";
      }
      castling = castling || "-";
      let epSquare = "-";
      if (this._epSquare !== EMPTY) {
        if (forceEnpassantSquare) {
          epSquare = algebraic(this._epSquare);
        } else {
          const bigPawnSquare = this._epSquare + (this._turn === WHITE ? 16 : -16);
          const squares = [bigPawnSquare + 1, bigPawnSquare - 1];
          for (const square of squares) {
            if (square & 136) {
              continue;
            }
            const color = this._turn;
            if (this._board[square]?.color === color && this._board[square]?.type === PAWN) {
              this._makeMove({
                color,
                from: square,
                to: this._epSquare,
                piece: PAWN,
                captured: PAWN,
                flags: BITS.EP_CAPTURE
              });
              const isLegal = !this._isKingAttacked(color);
              this._undoMove();
              if (isLegal) {
                epSquare = algebraic(this._epSquare);
                break;
              }
            }
          }
        }
      }
      return [
        fen,
        this._turn,
        castling,
        epSquare,
        this._halfMoves,
        this._moveNumber
      ].join(" ");
    }
    _pieceKey(i) {
      if (!this._board[i]) {
        return 0n;
      }
      const { color, type } = this._board[i];
      const colorIndex = {
        w: 0,
        b: 1
      }[color];
      const typeIndex = {
        p: 0,
        n: 1,
        b: 2,
        r: 3,
        q: 4,
        k: 5
      }[type];
      return PIECE_KEYS[colorIndex][typeIndex][i];
    }
    _epKey() {
      return this._epSquare === EMPTY ? 0n : EP_KEYS[this._epSquare & 7];
    }
    _castlingKey() {
      const index = this._castling.w >> 5 | this._castling.b >> 3;
      return CASTLING_KEYS[index];
    }
    _computeHash() {
      let hash = 0n;
      for (let i = Ox88.a8; i <= Ox88.h1; i++) {
        if (i & 136) {
          i += 7;
          continue;
        }
        if (this._board[i]) {
          hash ^= this._pieceKey(i);
        }
      }
      hash ^= this._epKey();
      hash ^= this._castlingKey();
      if (this._turn === "b") {
        hash ^= SIDE_KEY;
      }
      return hash;
    }
    /*
     * Called when the initial board setup is changed with put() or remove().
     * modifies the SetUp and FEN properties of the header object. If the FEN
     * is equal to the default position, the SetUp and FEN are deleted the setup
     * is only updated if history.length is zero, ie moves haven't been made.
     */
    _updateSetup(fen) {
      if (this._history.length > 0)
        return;
      if (fen !== DEFAULT_POSITION) {
        this._header["SetUp"] = "1";
        this._header["FEN"] = fen;
      } else {
        this._header["SetUp"] = null;
        this._header["FEN"] = null;
      }
    }
    reset() {
      this.load(DEFAULT_POSITION);
    }
    get(square) {
      return this._board[Ox88[square]];
    }
    findPiece(piece) {
      const squares = [];
      for (let i = Ox88.a8; i <= Ox88.h1; i++) {
        if (i & 136) {
          i += 7;
          continue;
        }
        if (!this._board[i] || this._board[i]?.color !== piece.color) {
          continue;
        }
        if (this._board[i].color === piece.color && this._board[i].type === piece.type) {
          squares.push(algebraic(i));
        }
      }
      return squares;
    }
    put({ type, color }, square) {
      if (this._put({ type, color }, square)) {
        this._updateCastlingRights();
        this._updateEnPassantSquare();
        this._updateSetup(this.fen());
        return true;
      }
      return false;
    }
    _set(sq, piece) {
      this._hash ^= this._pieceKey(sq);
      this._board[sq] = piece;
      this._hash ^= this._pieceKey(sq);
    }
    _put({ type, color }, square) {
      if (SYMBOLS.indexOf(type.toLowerCase()) === -1) {
        return false;
      }
      if (!(square in Ox88)) {
        return false;
      }
      const sq = Ox88[square];
      if (type == KING && !(this._kings[color] == EMPTY || this._kings[color] == sq)) {
        return false;
      }
      const currentPieceOnSquare = this._board[sq];
      if (currentPieceOnSquare && currentPieceOnSquare.type === KING) {
        this._kings[currentPieceOnSquare.color] = EMPTY;
      }
      this._set(sq, { type, color });
      if (type === KING) {
        this._kings[color] = sq;
      }
      return true;
    }
    _clear(sq) {
      this._hash ^= this._pieceKey(sq);
      delete this._board[sq];
    }
    remove(square) {
      const piece = this.get(square);
      this._clear(Ox88[square]);
      if (piece && piece.type === KING) {
        this._kings[piece.color] = EMPTY;
      }
      this._updateCastlingRights();
      this._updateEnPassantSquare();
      this._updateSetup(this.fen());
      return piece;
    }
    _updateCastlingRights() {
      this._hash ^= this._castlingKey();
      const whiteKingInPlace = this._board[Ox88.e1]?.type === KING && this._board[Ox88.e1]?.color === WHITE;
      const blackKingInPlace = this._board[Ox88.e8]?.type === KING && this._board[Ox88.e8]?.color === BLACK;
      if (!whiteKingInPlace || this._board[Ox88.a1]?.type !== ROOK || this._board[Ox88.a1]?.color !== WHITE) {
        this._castling.w &= -65;
      }
      if (!whiteKingInPlace || this._board[Ox88.h1]?.type !== ROOK || this._board[Ox88.h1]?.color !== WHITE) {
        this._castling.w &= -33;
      }
      if (!blackKingInPlace || this._board[Ox88.a8]?.type !== ROOK || this._board[Ox88.a8]?.color !== BLACK) {
        this._castling.b &= -65;
      }
      if (!blackKingInPlace || this._board[Ox88.h8]?.type !== ROOK || this._board[Ox88.h8]?.color !== BLACK) {
        this._castling.b &= -33;
      }
      this._hash ^= this._castlingKey();
    }
    _updateEnPassantSquare() {
      if (this._epSquare === EMPTY) {
        return;
      }
      const startSquare = this._epSquare + (this._turn === WHITE ? -16 : 16);
      const currentSquare = this._epSquare + (this._turn === WHITE ? 16 : -16);
      const attackers = [currentSquare + 1, currentSquare - 1];
      if (this._board[startSquare] !== null || this._board[this._epSquare] !== null || this._board[currentSquare]?.color !== swapColor(this._turn) || this._board[currentSquare]?.type !== PAWN) {
        this._hash ^= this._epKey();
        this._epSquare = EMPTY;
        return;
      }
      const canCapture = (square) => !(square & 136) && this._board[square]?.color === this._turn && this._board[square]?.type === PAWN;
      if (!attackers.some(canCapture)) {
        this._hash ^= this._epKey();
        this._epSquare = EMPTY;
      }
    }
    _attacked(color, square, verbose) {
      const attackers = [];
      for (let i = Ox88.a8; i <= Ox88.h1; i++) {
        if (i & 136) {
          i += 7;
          continue;
        }
        if (this._board[i] === void 0 || this._board[i].color !== color) {
          continue;
        }
        const piece = this._board[i];
        const difference = i - square;
        if (difference === 0) {
          continue;
        }
        const index = difference + 119;
        if (ATTACKS[index] & PIECE_MASKS[piece.type]) {
          if (piece.type === PAWN) {
            if (difference > 0 && piece.color === WHITE || difference <= 0 && piece.color === BLACK) {
              if (!verbose) {
                return true;
              } else {
                attackers.push(algebraic(i));
              }
            }
            continue;
          }
          if (piece.type === "n" || piece.type === "k") {
            if (!verbose) {
              return true;
            } else {
              attackers.push(algebraic(i));
              continue;
            }
          }
          const offset = RAYS[index];
          let j = i + offset;
          let blocked = false;
          while (j !== square) {
            if (this._board[j] != null) {
              blocked = true;
              break;
            }
            j += offset;
          }
          if (!blocked) {
            if (!verbose) {
              return true;
            } else {
              attackers.push(algebraic(i));
              continue;
            }
          }
        }
      }
      if (verbose) {
        return attackers;
      } else {
        return false;
      }
    }
    attackers(square, attackedBy) {
      if (!attackedBy) {
        return this._attacked(this._turn, Ox88[square], true);
      } else {
        return this._attacked(attackedBy, Ox88[square], true);
      }
    }
    _isKingAttacked(color) {
      const square = this._kings[color];
      return square === -1 ? false : this._attacked(swapColor(color), square);
    }
    hash() {
      return this._hash.toString(16);
    }
    isAttacked(square, attackedBy) {
      return this._attacked(attackedBy, Ox88[square]);
    }
    isCheck() {
      return this._isKingAttacked(this._turn);
    }
    inCheck() {
      return this.isCheck();
    }
    isCheckmate() {
      return this.isCheck() && this._moves().length === 0;
    }
    isStalemate() {
      return !this.isCheck() && this._moves().length === 0;
    }
    isInsufficientMaterial() {
      const pieces = {
        b: 0,
        n: 0,
        r: 0,
        q: 0,
        k: 0,
        p: 0
      };
      const bishops = [];
      let numPieces = 0;
      let squareColor = 0;
      for (let i = Ox88.a8; i <= Ox88.h1; i++) {
        squareColor = (squareColor + 1) % 2;
        if (i & 136) {
          i += 7;
          continue;
        }
        const piece = this._board[i];
        if (piece) {
          pieces[piece.type] = piece.type in pieces ? pieces[piece.type] + 1 : 1;
          if (piece.type === BISHOP) {
            bishops.push(squareColor);
          }
          numPieces++;
        }
      }
      if (numPieces === 2) {
        return true;
      } else if (
        // k vs. kn .... or .... k vs. kb
        numPieces === 3 && (pieces[BISHOP] === 1 || pieces[KNIGHT] === 1)
      ) {
        return true;
      } else if (numPieces === pieces[BISHOP] + 2) {
        let sum = 0;
        const len = bishops.length;
        for (let i = 0; i < len; i++) {
          sum += bishops[i];
        }
        if (sum === 0 || sum === len) {
          return true;
        }
      }
      return false;
    }
    isThreefoldRepetition() {
      return this._getPositionCount(this._hash) >= 3;
    }
    isDrawByFiftyMoves() {
      return this._halfMoves >= 100;
    }
    isDraw() {
      return this.isDrawByFiftyMoves() || this.isStalemate() || this.isInsufficientMaterial() || this.isThreefoldRepetition();
    }
    isGameOver() {
      return this.isCheckmate() || this.isDraw();
    }
    moves({ verbose = false, square = void 0, piece = void 0 } = {}) {
      const moves = this._moves({ square, piece });
      if (verbose) {
        return moves.map((move) => new Move(this, move));
      } else {
        return moves.map((move) => this._moveToSan(move, moves));
      }
    }
    _moves({ legal = true, piece = void 0, square = void 0 } = {}) {
      const forSquare = square ? square.toLowerCase() : void 0;
      const forPiece = piece?.toLowerCase();
      const moves = [];
      const us = this._turn;
      const them = swapColor(us);
      let firstSquare = Ox88.a8;
      let lastSquare = Ox88.h1;
      let singleSquare = false;
      if (forSquare) {
        if (!(forSquare in Ox88)) {
          return [];
        } else {
          firstSquare = lastSquare = Ox88[forSquare];
          singleSquare = true;
        }
      }
      for (let from = firstSquare; from <= lastSquare; from++) {
        if (from & 136) {
          from += 7;
          continue;
        }
        if (!this._board[from] || this._board[from].color === them) {
          continue;
        }
        const { type } = this._board[from];
        let to;
        if (type === PAWN) {
          if (forPiece && forPiece !== type)
            continue;
          to = from + PAWN_OFFSETS[us][0];
          if (!this._board[to]) {
            addMove(moves, us, from, to, PAWN);
            to = from + PAWN_OFFSETS[us][1];
            if (SECOND_RANK[us] === rank(from) && !this._board[to]) {
              addMove(moves, us, from, to, PAWN, void 0, BITS.BIG_PAWN);
            }
          }
          for (let j = 2; j < 4; j++) {
            to = from + PAWN_OFFSETS[us][j];
            if (to & 136)
              continue;
            if (this._board[to]?.color === them) {
              addMove(moves, us, from, to, PAWN, this._board[to].type, BITS.CAPTURE);
            } else if (to === this._epSquare) {
              addMove(moves, us, from, to, PAWN, PAWN, BITS.EP_CAPTURE);
            }
          }
        } else {
          if (forPiece && forPiece !== type)
            continue;
          for (let j = 0, len = PIECE_OFFSETS[type].length; j < len; j++) {
            const offset = PIECE_OFFSETS[type][j];
            to = from;
            while (true) {
              to += offset;
              if (to & 136)
                break;
              if (!this._board[to]) {
                addMove(moves, us, from, to, type);
              } else {
                if (this._board[to].color === us)
                  break;
                addMove(moves, us, from, to, type, this._board[to].type, BITS.CAPTURE);
                break;
              }
              if (type === KNIGHT || type === KING)
                break;
            }
          }
        }
      }
      if (forPiece === void 0 || forPiece === KING) {
        if (!singleSquare || lastSquare === this._kings[us]) {
          if (this._castling[us] & BITS.KSIDE_CASTLE) {
            const castlingFrom = this._kings[us];
            const castlingTo = castlingFrom + 2;
            if (!this._board[castlingFrom + 1] && !this._board[castlingTo] && !this._attacked(them, this._kings[us]) && !this._attacked(them, castlingFrom + 1) && !this._attacked(them, castlingTo)) {
              addMove(moves, us, this._kings[us], castlingTo, KING, void 0, BITS.KSIDE_CASTLE);
            }
          }
          if (this._castling[us] & BITS.QSIDE_CASTLE) {
            const castlingFrom = this._kings[us];
            const castlingTo = castlingFrom - 2;
            if (!this._board[castlingFrom - 1] && !this._board[castlingFrom - 2] && !this._board[castlingFrom - 3] && !this._attacked(them, this._kings[us]) && !this._attacked(them, castlingFrom - 1) && !this._attacked(them, castlingTo)) {
              addMove(moves, us, this._kings[us], castlingTo, KING, void 0, BITS.QSIDE_CASTLE);
            }
          }
        }
      }
      if (!legal || this._kings[us] === -1) {
        return moves;
      }
      const legalMoves = [];
      for (let i = 0, len = moves.length; i < len; i++) {
        this._makeMove(moves[i]);
        if (!this._isKingAttacked(us)) {
          legalMoves.push(moves[i]);
        }
        this._undoMove();
      }
      return legalMoves;
    }
    move(move, { strict = false } = {}) {
      let moveObj = null;
      if (typeof move === "string") {
        moveObj = this._moveFromSan(move, strict);
      } else if (move === null) {
        moveObj = this._moveFromSan(SAN_NULLMOVE, strict);
      } else if (typeof move === "object") {
        const moves = this._moves();
        for (let i = 0, len = moves.length; i < len; i++) {
          if (move.from === algebraic(moves[i].from) && move.to === algebraic(moves[i].to) && (!("promotion" in moves[i]) || move.promotion === moves[i].promotion)) {
            moveObj = moves[i];
            break;
          }
        }
      }
      if (!moveObj) {
        if (typeof move === "string") {
          throw new Error(`Invalid move: ${move}`);
        } else {
          throw new Error(`Invalid move: ${JSON.stringify(move)}`);
        }
      }
      if (this.isCheck() && moveObj.flags & BITS.NULL_MOVE) {
        throw new Error("Null move not allowed when in check");
      }
      const prettyMove = new Move(this, moveObj);
      this._makeMove(moveObj);
      this._incPositionCount();
      return prettyMove;
    }
    _push(move) {
      this._history.push({
        move,
        kings: { b: this._kings.b, w: this._kings.w },
        turn: this._turn,
        castling: { b: this._castling.b, w: this._castling.w },
        epSquare: this._epSquare,
        halfMoves: this._halfMoves,
        moveNumber: this._moveNumber
      });
    }
    _movePiece(from, to) {
      this._hash ^= this._pieceKey(from);
      this._board[to] = this._board[from];
      delete this._board[from];
      this._hash ^= this._pieceKey(to);
    }
    _makeMove(move) {
      const us = this._turn;
      const them = swapColor(us);
      this._push(move);
      if (move.flags & BITS.NULL_MOVE) {
        if (us === BLACK) {
          this._moveNumber++;
        }
        this._halfMoves++;
        this._turn = them;
        this._epSquare = EMPTY;
        return;
      }
      this._hash ^= this._epKey();
      this._hash ^= this._castlingKey();
      if (move.captured) {
        this._hash ^= this._pieceKey(move.to);
      }
      this._movePiece(move.from, move.to);
      if (move.flags & BITS.EP_CAPTURE) {
        if (this._turn === BLACK) {
          this._clear(move.to - 16);
        } else {
          this._clear(move.to + 16);
        }
      }
      if (move.promotion) {
        this._clear(move.to);
        this._set(move.to, { type: move.promotion, color: us });
      }
      if (this._board[move.to].type === KING) {
        this._kings[us] = move.to;
        if (move.flags & BITS.KSIDE_CASTLE) {
          const castlingTo = move.to - 1;
          const castlingFrom = move.to + 1;
          this._movePiece(castlingFrom, castlingTo);
        } else if (move.flags & BITS.QSIDE_CASTLE) {
          const castlingTo = move.to + 1;
          const castlingFrom = move.to - 2;
          this._movePiece(castlingFrom, castlingTo);
        }
        this._castling[us] = 0;
      }
      if (this._castling[us]) {
        for (let i = 0, len = ROOKS[us].length; i < len; i++) {
          if (move.from === ROOKS[us][i].square && this._castling[us] & ROOKS[us][i].flag) {
            this._castling[us] ^= ROOKS[us][i].flag;
            break;
          }
        }
      }
      if (this._castling[them]) {
        for (let i = 0, len = ROOKS[them].length; i < len; i++) {
          if (move.to === ROOKS[them][i].square && this._castling[them] & ROOKS[them][i].flag) {
            this._castling[them] ^= ROOKS[them][i].flag;
            break;
          }
        }
      }
      this._hash ^= this._castlingKey();
      if (move.flags & BITS.BIG_PAWN) {
        let epSquare;
        if (us === BLACK) {
          epSquare = move.to - 16;
        } else {
          epSquare = move.to + 16;
        }
        if (!(move.to - 1 & 136) && this._board[move.to - 1]?.type === PAWN && this._board[move.to - 1]?.color === them || !(move.to + 1 & 136) && this._board[move.to + 1]?.type === PAWN && this._board[move.to + 1]?.color === them) {
          this._epSquare = epSquare;
          this._hash ^= this._epKey();
        } else {
          this._epSquare = EMPTY;
        }
      } else {
        this._epSquare = EMPTY;
      }
      if (move.piece === PAWN) {
        this._halfMoves = 0;
      } else if (move.flags & (BITS.CAPTURE | BITS.EP_CAPTURE)) {
        this._halfMoves = 0;
      } else {
        this._halfMoves++;
      }
      if (us === BLACK) {
        this._moveNumber++;
      }
      this._turn = them;
      this._hash ^= SIDE_KEY;
    }
    undo() {
      const hash = this._hash;
      const move = this._undoMove();
      if (move) {
        const prettyMove = new Move(this, move);
        this._decPositionCount(hash);
        return prettyMove;
      }
      return null;
    }
    _undoMove() {
      const old = this._history.pop();
      if (old === void 0) {
        return null;
      }
      this._hash ^= this._epKey();
      this._hash ^= this._castlingKey();
      const move = old.move;
      this._kings = old.kings;
      this._turn = old.turn;
      this._castling = old.castling;
      this._epSquare = old.epSquare;
      this._halfMoves = old.halfMoves;
      this._moveNumber = old.moveNumber;
      this._hash ^= this._epKey();
      this._hash ^= this._castlingKey();
      this._hash ^= SIDE_KEY;
      const us = this._turn;
      const them = swapColor(us);
      if (move.flags & BITS.NULL_MOVE) {
        return move;
      }
      this._movePiece(move.to, move.from);
      if (move.piece) {
        this._clear(move.from);
        this._set(move.from, { type: move.piece, color: us });
      }
      if (move.captured) {
        if (move.flags & BITS.EP_CAPTURE) {
          let index;
          if (us === BLACK) {
            index = move.to - 16;
          } else {
            index = move.to + 16;
          }
          this._set(index, { type: PAWN, color: them });
        } else {
          this._set(move.to, { type: move.captured, color: them });
        }
      }
      if (move.flags & (BITS.KSIDE_CASTLE | BITS.QSIDE_CASTLE)) {
        let castlingTo, castlingFrom;
        if (move.flags & BITS.KSIDE_CASTLE) {
          castlingTo = move.to + 1;
          castlingFrom = move.to - 1;
        } else {
          castlingTo = move.to - 2;
          castlingFrom = move.to + 1;
        }
        this._movePiece(castlingFrom, castlingTo);
      }
      return move;
    }
    pgn({ newline = "\n", maxWidth = 0 } = {}) {
      const result = [];
      let headerExists = false;
      for (const i in this._header) {
        const headerTag = this._header[i];
        if (headerTag)
          result.push(`[${i} "${this._header[i]}"]` + newline);
        headerExists = true;
      }
      if (headerExists && this._history.length) {
        result.push(newline);
      }
      const appendComment = (moveString2) => {
        const comment = this._comments[this.fen()];
        if (typeof comment !== "undefined") {
          const delimiter = moveString2.length > 0 ? " " : "";
          moveString2 = `${moveString2}${delimiter}{${comment}}`;
        }
        return moveString2;
      };
      const reversedHistory = [];
      while (this._history.length > 0) {
        reversedHistory.push(this._undoMove());
      }
      const moves = [];
      let moveString = "";
      if (reversedHistory.length === 0) {
        moves.push(appendComment(""));
      }
      while (reversedHistory.length > 0) {
        moveString = appendComment(moveString);
        const move = reversedHistory.pop();
        if (!move) {
          break;
        }
        if (!this._history.length && move.color === "b") {
          const prefix = `${this._moveNumber}. ...`;
          moveString = moveString ? `${moveString} ${prefix}` : prefix;
        } else if (move.color === "w") {
          if (moveString.length) {
            moves.push(moveString);
          }
          moveString = this._moveNumber + ".";
        }
        moveString = moveString + " " + this._moveToSan(move, this._moves({ legal: true }));
        this._makeMove(move);
      }
      if (moveString.length) {
        moves.push(appendComment(moveString));
      }
      moves.push(this._header.Result || "*");
      if (maxWidth === 0) {
        return result.join("") + moves.join(" ");
      }
      const strip = function() {
        if (result.length > 0 && result[result.length - 1] === " ") {
          result.pop();
          return true;
        }
        return false;
      };
      const wrapComment = function(width, move) {
        for (const token of move.split(" ")) {
          if (!token) {
            continue;
          }
          if (width + token.length > maxWidth) {
            while (strip()) {
              width--;
            }
            result.push(newline);
            width = 0;
          }
          result.push(token);
          width += token.length;
          result.push(" ");
          width++;
        }
        if (strip()) {
          width--;
        }
        return width;
      };
      let currentWidth = 0;
      for (let i = 0; i < moves.length; i++) {
        if (currentWidth + moves[i].length > maxWidth) {
          if (moves[i].includes("{")) {
            currentWidth = wrapComment(currentWidth, moves[i]);
            continue;
          }
        }
        if (currentWidth + moves[i].length > maxWidth && i !== 0) {
          if (result[result.length - 1] === " ") {
            result.pop();
          }
          result.push(newline);
          currentWidth = 0;
        } else if (i !== 0) {
          result.push(" ");
          currentWidth++;
        }
        result.push(moves[i]);
        currentWidth += moves[i].length;
      }
      return result.join("");
    }
    /**
     * @deprecated Use `setHeader` and `getHeaders` instead. This method will return null header tags (which is not what you want)
     */
    header(...args) {
      for (let i = 0; i < args.length; i += 2) {
        if (typeof args[i] === "string" && typeof args[i + 1] === "string") {
          this._header[args[i]] = args[i + 1];
        }
      }
      return this._header;
    }
    // TODO: value validation per spec
    setHeader(key, value) {
      this._header[key] = value ?? SEVEN_TAG_ROSTER[key] ?? null;
      return this.getHeaders();
    }
    removeHeader(key) {
      if (key in this._header) {
        this._header[key] = SEVEN_TAG_ROSTER[key] || null;
        return true;
      }
      return false;
    }
    // return only non-null headers (omit placemarker nulls)
    getHeaders() {
      const nonNullHeaders = {};
      for (const [key, value] of Object.entries(this._header)) {
        if (value !== null) {
          nonNullHeaders[key] = value;
        }
      }
      return nonNullHeaders;
    }
    loadPgn(pgn2, { strict = false, newlineChar = "\r?\n" } = {}) {
      if (newlineChar !== "\r?\n") {
        pgn2 = pgn2.replace(new RegExp(newlineChar, "g"), "\n");
      }
      const parsedPgn = peg$parse(pgn2);
      this.reset();
      const headers = parsedPgn.headers;
      let fen = "";
      for (const key in headers) {
        if (key.toLowerCase() === "fen") {
          fen = headers[key];
        }
        this.header(key, headers[key]);
      }
      if (!strict) {
        if (fen) {
          this.load(fen, { preserveHeaders: true });
        }
      } else {
        if (headers["SetUp"] === "1") {
          if (!("FEN" in headers)) {
            throw new Error("Invalid PGN: FEN tag must be supplied with SetUp tag");
          }
          this.load(headers["FEN"], { preserveHeaders: true });
        }
      }
      let node2 = parsedPgn.root;
      while (node2) {
        if (node2.move) {
          const move = this._moveFromSan(node2.move, strict);
          if (move == null) {
            throw new Error(`Invalid move in PGN: ${node2.move}`);
          } else {
            this._makeMove(move);
            this._incPositionCount();
          }
        }
        if (node2.comment !== void 0) {
          this._comments[this.fen()] = node2.comment;
        }
        node2 = node2.variations[0];
      }
      const result = parsedPgn.result;
      if (result && Object.keys(this._header).length && this._header["Result"] !== result) {
        this.setHeader("Result", result);
      }
    }
    /*
     * Convert a move from 0x88 coordinates to Standard Algebraic Notation
     * (SAN)
     *
     * @param {boolean} strict Use the strict SAN parser. It will throw errors
     * on overly disambiguated moves (see below):
     *
     * r1bqkbnr/ppp2ppp/2n5/1B1pP3/4P3/8/PPPP2PP/RNBQK1NR b KQkq - 2 4
     * 4. ... Nge7 is overly disambiguated because the knight on c6 is pinned
     * 4. ... Ne7 is technically the valid SAN
     */
    _moveToSan(move, moves) {
      let output = "";
      if (move.flags & BITS.KSIDE_CASTLE) {
        output = "O-O";
      } else if (move.flags & BITS.QSIDE_CASTLE) {
        output = "O-O-O";
      } else if (move.flags & BITS.NULL_MOVE) {
        return SAN_NULLMOVE;
      } else {
        if (move.piece !== PAWN) {
          const disambiguator = getDisambiguator(move, moves);
          output += move.piece.toUpperCase() + disambiguator;
        }
        if (move.flags & (BITS.CAPTURE | BITS.EP_CAPTURE)) {
          if (move.piece === PAWN) {
            output += algebraic(move.from)[0];
          }
          output += "x";
        }
        output += algebraic(move.to);
        if (move.promotion) {
          output += "=" + move.promotion.toUpperCase();
        }
      }
      this._makeMove(move);
      if (this.isCheck()) {
        if (this.isCheckmate()) {
          output += "#";
        } else {
          output += "+";
        }
      }
      this._undoMove();
      return output;
    }
    // convert a move from Standard Algebraic Notation (SAN) to 0x88 coordinates
    _moveFromSan(move, strict = false) {
      let cleanMove = strippedSan(move);
      if (!strict) {
        if (cleanMove === "0-0") {
          cleanMove = "O-O";
        } else if (cleanMove === "0-0-0") {
          cleanMove = "O-O-O";
        }
      }
      if (cleanMove == SAN_NULLMOVE) {
        const res = {
          color: this._turn,
          from: 0,
          to: 0,
          piece: "k",
          flags: BITS.NULL_MOVE
        };
        return res;
      }
      let pieceType = inferPieceType(cleanMove);
      let moves = this._moves({ legal: true, piece: pieceType });
      for (let i = 0, len = moves.length; i < len; i++) {
        if (cleanMove === strippedSan(this._moveToSan(moves[i], moves))) {
          return moves[i];
        }
      }
      if (strict) {
        return null;
      }
      let piece = void 0;
      let matches = void 0;
      let from = void 0;
      let to = void 0;
      let promotion = void 0;
      let overlyDisambiguated = false;
      matches = cleanMove.match(/([pnbrqkPNBRQK])?([a-h][1-8])x?-?([a-h][1-8])([qrbnQRBN])?/);
      if (matches) {
        piece = matches[1];
        from = matches[2];
        to = matches[3];
        promotion = matches[4];
        if (from.length == 1) {
          overlyDisambiguated = true;
        }
      } else {
        matches = cleanMove.match(/([pnbrqkPNBRQK])?([a-h]?[1-8]?)x?-?([a-h][1-8])([qrbnQRBN])?/);
        if (matches) {
          piece = matches[1];
          from = matches[2];
          to = matches[3];
          promotion = matches[4];
          if (from.length == 1) {
            overlyDisambiguated = true;
          }
        }
      }
      pieceType = inferPieceType(cleanMove);
      moves = this._moves({
        legal: true,
        piece: piece ? piece : pieceType
      });
      if (!to) {
        return null;
      }
      for (let i = 0, len = moves.length; i < len; i++) {
        if (!from) {
          if (cleanMove === strippedSan(this._moveToSan(moves[i], moves)).replace("x", "")) {
            return moves[i];
          }
        } else if ((!piece || piece.toLowerCase() == moves[i].piece) && Ox88[from] == moves[i].from && Ox88[to] == moves[i].to && (!promotion || promotion.toLowerCase() == moves[i].promotion)) {
          return moves[i];
        } else if (overlyDisambiguated) {
          const square = algebraic(moves[i].from);
          if ((!piece || piece.toLowerCase() == moves[i].piece) && Ox88[to] == moves[i].to && (from == square[0] || from == square[1]) && (!promotion || promotion.toLowerCase() == moves[i].promotion)) {
            return moves[i];
          }
        }
      }
      return null;
    }
    ascii() {
      let s = "   +------------------------+\n";
      for (let i = Ox88.a8; i <= Ox88.h1; i++) {
        if (file(i) === 0) {
          s += " " + "87654321"[rank(i)] + " |";
        }
        if (this._board[i]) {
          const piece = this._board[i].type;
          const color = this._board[i].color;
          const symbol = color === WHITE ? piece.toUpperCase() : piece.toLowerCase();
          s += " " + symbol + " ";
        } else {
          s += " . ";
        }
        if (i + 1 & 136) {
          s += "|\n";
          i += 8;
        }
      }
      s += "   +------------------------+\n";
      s += "     a  b  c  d  e  f  g  h";
      return s;
    }
    perft(depth) {
      const moves = this._moves({ legal: false });
      let nodes = 0;
      const color = this._turn;
      for (let i = 0, len = moves.length; i < len; i++) {
        this._makeMove(moves[i]);
        if (!this._isKingAttacked(color)) {
          if (depth - 1 > 0) {
            nodes += this.perft(depth - 1);
          } else {
            nodes++;
          }
        }
        this._undoMove();
      }
      return nodes;
    }
    setTurn(color) {
      if (this._turn == color) {
        return false;
      }
      this.move("--");
      return true;
    }
    turn() {
      return this._turn;
    }
    board() {
      const output = [];
      let row = [];
      for (let i = Ox88.a8; i <= Ox88.h1; i++) {
        if (this._board[i] == null) {
          row.push(null);
        } else {
          row.push({
            square: algebraic(i),
            type: this._board[i].type,
            color: this._board[i].color
          });
        }
        if (i + 1 & 136) {
          output.push(row);
          row = [];
          i += 8;
        }
      }
      return output;
    }
    squareColor(square) {
      if (square in Ox88) {
        const sq = Ox88[square];
        return (rank(sq) + file(sq)) % 2 === 0 ? "light" : "dark";
      }
      return null;
    }
    history({ verbose = false } = {}) {
      const reversedHistory = [];
      const moveHistory = [];
      while (this._history.length > 0) {
        reversedHistory.push(this._undoMove());
      }
      while (true) {
        const move = reversedHistory.pop();
        if (!move) {
          break;
        }
        if (verbose) {
          moveHistory.push(new Move(this, move));
        } else {
          moveHistory.push(this._moveToSan(move, this._moves()));
        }
        this._makeMove(move);
      }
      return moveHistory;
    }
    /*
     * Keeps track of position occurrence counts for the purpose of repetition
     * checking. Old positions are removed from the map if their counts are reduced to 0.
     */
    _getPositionCount(hash) {
      return this._positionCount.get(hash) ?? 0;
    }
    _incPositionCount() {
      this._positionCount.set(this._hash, (this._positionCount.get(this._hash) ?? 0) + 1);
    }
    _decPositionCount(hash) {
      const currentCount = this._positionCount.get(hash) ?? 0;
      if (currentCount === 1) {
        this._positionCount.delete(hash);
      } else {
        this._positionCount.set(hash, currentCount - 1);
      }
    }
    _pruneComments() {
      const reversedHistory = [];
      const currentComments = {};
      const copyComment = (fen) => {
        if (fen in this._comments) {
          currentComments[fen] = this._comments[fen];
        }
      };
      while (this._history.length > 0) {
        reversedHistory.push(this._undoMove());
      }
      copyComment(this.fen());
      while (true) {
        const move = reversedHistory.pop();
        if (!move) {
          break;
        }
        this._makeMove(move);
        copyComment(this.fen());
      }
      this._comments = currentComments;
    }
    getComment() {
      return this._comments[this.fen()];
    }
    setComment(comment) {
      this._comments[this.fen()] = comment.replace("{", "[").replace("}", "]");
    }
    /**
     * @deprecated Renamed to `removeComment` for consistency
     */
    deleteComment() {
      return this.removeComment();
    }
    removeComment() {
      const comment = this._comments[this.fen()];
      delete this._comments[this.fen()];
      return comment;
    }
    getComments() {
      this._pruneComments();
      return Object.keys(this._comments).map((fen) => {
        return { fen, comment: this._comments[fen] };
      });
    }
    /**
     * @deprecated Renamed to `removeComments` for consistency
     */
    deleteComments() {
      return this.removeComments();
    }
    removeComments() {
      this._pruneComments();
      return Object.keys(this._comments).map((fen) => {
        const comment = this._comments[fen];
        delete this._comments[fen];
        return { fen, comment };
      });
    }
    setCastlingRights(color, rights) {
      for (const side of [KING, QUEEN]) {
        if (rights[side] !== void 0) {
          if (rights[side]) {
            this._castling[color] |= SIDES[side];
          } else {
            this._castling[color] &= ~SIDES[side];
          }
        }
      }
      this._updateCastlingRights();
      const result = this.getCastlingRights(color);
      return (rights[KING] === void 0 || rights[KING] === result[KING]) && (rights[QUEEN] === void 0 || rights[QUEEN] === result[QUEEN]);
    }
    getCastlingRights(color) {
      return {
        [KING]: (this._castling[color] & SIDES[KING]) !== 0,
        [QUEEN]: (this._castling[color] & SIDES[QUEEN]) !== 0
      };
    }
    moveNumber() {
      return this._moveNumber;
    }
  };

  // js/data.js
  var FAMILIES = [
    { id: "abiertas", name: "Abiertas", desc: "1.e4 e5" },
    { id: "semiabiertas", name: "Semiabiertas", desc: "1.e4 sin ...e5" },
    { id: "cerradas", name: "Cerradas", desc: "1.d4 y pe\xF3n de dama" },
    { id: "flancos", name: "Flancos", desc: "1.c4 y sistemas de flanco" }
  ];
  var TRAPS = [
    /* ---------------------------------------------------------- */
    {
      id: "mate-del-pastor",
      name: "Mate del Pastor",
      eco: "C20",
      family: "abiertas",
      difficulty: 1,
      side: "white",
      result: "mate",
      tagline: "El cl\xE1sico de los cl\xE1sicos: mate en cuatro jugadas.",
      intro: "Todo el mundo cae alguna vez. Aprende a darlo, a defenderte y a reconocer la se\xF1al: dama en h5 y alfil en c4 apuntando a f7.",
      keyIdea: "f7 solo lo defiende el rey. Si la dama llega a h5 y el alfil a c4, la amenaza Qxf7# es real: hay que defender f7 o golpear a la dama.",
      finishNote: "Mate en cuatro. La pareja dama + alfil contra f7 es letal si el rival se descuida.",
      moves: [
        { san: "e4", note: "Ocupa el centro y abre el alfil de f1 y la dama.", verdict: "book" },
        { san: "e5", note: "Respuesta sim\xE9trica: las negras tambi\xE9n pelean el centro.", verdict: "book" },
        { san: "Bc4", note: "El alfil apunta a f7, la casilla m\xE1s fr\xE1gil del rey negro.", verdict: "good", arrows: [["c4", "f7"]] },
        { san: "Nc6", note: "Desarrolla el caballo y defiende e5. Correcto.", verdict: "book" },
        { san: "Qh5", note: "La dama sale demasiado pronto... pero crea una amenaza inmediata: Qxf7#.", verdict: "trap", arrows: [["h5", "f7"]], circles: ["f7"] },
        { san: "Nf6", note: "Desarrolla atacando la dama, pero ignora el mate. Hab\xEDa que jugar 3...g6 o 3...Qe7.", verdict: "blunder", circles: ["f7"] },
        { san: "Qxf7#", note: "\xA1Mate! La dama captura en f7 protegida por el alfil de c4. El rey no puede comer.", verdict: "best", circles: ["f7", "e8"] }
      ],
      criticalPly: 5,
      safe: [
        { san: "g6", note: "3...g6 golpea la dama y cierra la diagonal del mate." },
        { san: "Qe7", note: "3...Qe7 defiende f7 con la dama y despeja el camino." }
      ]
    },
    /* ---------------------------------------------------------- */
    {
      id: "mate-del-loco",
      name: "Mate del Loco",
      eco: "A00",
      family: "abiertas",
      difficulty: 1,
      side: "black",
      result: "mate",
      tagline: "El mate m\xE1s r\xE1pido posible: dos jugadas.",
      intro: "No es una apertura, es un accidente. Pero conocerlo te vacuna para siempre: mover los peones de f y g sin necesidad puede ser fatal.",
      keyIdea: "Los peones de f y g son la armadura del rey. Al avanzar f3 y g4 se abren la diagonal h4-e1 y la casilla g3, y la dama negra entra sin oposici\xF3n.",
      finishNote: "Mate en dos. El rey blanco nunca tuvo escapatoria: la diagonal h4-e1 qued\xF3 abierta y sin casilla de bloqueo.",
      moves: [
        { san: "f3", note: "Debilita la diagonal e1-h4 y no desarrolla nada. Una jugada que regala la seguridad del rey.", verdict: "blunder" },
        { san: "e5", note: "Abre la dama y el alfil. Las negras aceptan el regalo.", verdict: "book" },
        { san: "g4", note: "El error definitivo: quita la casilla g3 para bloquear y abre la diagonal del mate.", verdict: "blunder", arrows: [["h4", "e1"]], circles: ["h4"] },
        { san: "Qh4#", note: "\xA1Mate! La dama llega a h4 y el rey blanco no tiene escapatoria.", verdict: "best", arrows: [["h4", "e1"]], circles: ["h4", "e1"] }
      ],
      criticalPly: 2,
      safe: [
        { san: "Nc3", note: "2.Nc3 desarrolla y deja g3 libre para bloquear un futuro jaque; el mate del loco ya no existe." }
      ]
    },
    /* ---------------------------------------------------------- */
    {
      id: "mate-de-legal",
      name: "Mate de L\xE9gal",
      eco: "C41",
      family: "abiertas",
      difficulty: 2,
      side: "white",
      result: "mate",
      tagline: "Sacrifica la dama... y da mate.",
      intro: "La celada de L\xE9gal demuestra que el material no importa cuando el rey queda atrapado. Un cl\xE1sico del siglo XVIII que sigue funcionando.",
      keyIdea: "Un caballo en e5 y un alfil en c4 apuntan a f7. Si el rival acepta la dama en d1, la red de mate se cierra sola: Bxf7+, Ke7, Nd5#.",
      finishNote: "Mate de L\xE9gal: la dama se entrega, pero el rey negro queda ahogado por sus propias piezas.",
      moves: [
        { san: "e4", note: "El pe\xF3n de rey, como siempre.", verdict: "book" },
        { san: "e5", note: "Las negras replican en el centro.", verdict: "book" },
        { san: "Nf3", note: "Desarrollo natural y control de e5.", verdict: "book" },
        { san: "d6", note: "La defensa Philidor: s\xF3lida, pero deja el alfil de c8 algo encerrado.", verdict: "book" },
        { san: "Bc4", note: "Otra vez el alfil apunta a f7.", verdict: "good" },
        { san: "Bg4", note: "Clava el caballo de f3... y entra en la trampa.", verdict: "book" },
        { san: "Nc3", note: "Desarrollo. La trampa empieza a tejerse.", verdict: "book" },
        { san: "g6", note: "Debilita las casillas oscuras y permite el golpe t\xE1ctico. Mejor 4...Nf6.", verdict: "blunder" },
        { san: "Nxe5", note: "\xA1Sacrificio! El caballo toma e5. Si las negras aceptan la dama, hay mate.", verdict: "trap", circles: ["e5"] },
        { san: "Bxd1", note: "El error fatal: capturar la dama. Hab\xEDa que jugar 5...dxe5 y conformarse con un pe\xF3n de menos.", verdict: "blunder", arrows: [["g4", "d1"]] },
        { san: "Bxf7+", note: "Jaque. El rey no puede capturar el alfil: el caballo de e5 lo protege.", verdict: "best" },
        { san: "Ke7", note: "La \xFAnica casilla: d7 est\xE1 controlada por el caballo de e5.", verdict: "only" },
        { san: "Nd5#", note: "\xA1Mate! El caballo de c3 remata y el de e5 cubre d7. La dama era un anzuelo.", verdict: "best", circles: ["e7"] }
      ],
      criticalPly: 9,
      safe: [
        { san: "dxe5", note: "5...dxe5 captura el caballo y evita el mate. Las blancas ganan un pe\xF3n, pero el rey est\xE1 a salvo." }
      ]
    },
    /* ---------------------------------------------------------- */
    {
      id: "gambito-blackburne",
      name: "Gambito Blackburne-Shilling",
      eco: "C50",
      family: "abiertas",
      difficulty: 2,
      side: "black",
      result: "mate",
      tagline: "El caballo en d4 es un anzuelo.",
      intro: "Un sacrificio de pe\xF3n que invita a comer... y termina en mate. Una de las celadas m\xE1s antiguas y eficaces contra jugadores ambiciosos.",
      keyIdea: "El caballo en d4 ofrece e5 como cebo. Si las blancas lo toman, la dama entra en g5 con doble amenaza y el rey queda atrapado por sus propias piezas.",
      finishNote: "Mate de Blackburne-Shilling: el caballo salta a f3 y la dama cubre todas las salidas. El rey est\xE1 ahogado por sus propias piezas.",
      moves: [
        { san: "e4", note: "Las blancas toman el centro.", verdict: "book" },
        { san: "e5", note: "Las negras responden con la sim\xE9trica.", verdict: "book" },
        { san: "Nf3", note: "Ataca e5 y desarrolla.", verdict: "book" },
        { san: "Nc6", note: "Defiende e5 y desarrolla.", verdict: "book" },
        { san: "Bc4", note: "El alfil entra en la diagonal del futuro mate.", verdict: "good" },
        { san: "Nd4", note: "El anzuelo: el caballo salta a d4 invitando a tomar e5. La idea es ...Qg5 si las blancas pican.", verdict: "trap", circles: ["d4", "e5"] },
        { san: "Nxe5", note: "Pica el anzuelo. Lo correcto era 4.Nxd4 exd4 o 4.d3, sin regalar el ataque.", verdict: "blunder" },
        { san: "Qg5", note: "La dama entra con doble amenaza: g2 y e5. El ataque ya es imparable.", verdict: "trap", arrows: [["g5", "g2"], ["g5", "e5"]] },
        { san: "Nxf7", note: "El caballo sigue comiendo, pero la dama negra ya manda.", verdict: "blunder" },
        { san: "Qxg2", note: "La dama toma g2 y amenaza la torre de h1. El rey blanco pierde su escudo.", verdict: "best", arrows: [["g5", "g2"]] },
        { san: "Rf1", note: "Salva la torre, pero el rey sigue atrapado en el centro.", verdict: "only" },
        { san: "Qxe4+", note: "Jaque. La dama centraliza y prepara el salto del caballo a f3.", verdict: "best" },
        { san: "Be2", note: "Bloquea el jaque... y sella su destino.", verdict: "blunder" },
        { san: "Nf3#", note: "\xA1Mate! El caballo salta a f3, la dama cubre f3 y el rey no tiene ni una casilla libre.", verdict: "best", circles: ["f3", "e1"] }
      ],
      criticalPly: 6,
      safe: [
        { san: "Nxd4", note: "4.Nxd4 exd4 cambia los caballos y desactiva la celada por completo." },
        { san: "d3", note: "4.d3 protege e4 y quita veneno al salto ...Nd4." }
      ]
    },
    /* ---------------------------------------------------------- */
    {
      id: "gambito-stafford",
      name: "Gambito Stafford",
      eco: "C42",
      family: "abiertas",
      difficulty: 2,
      side: "black",
      result: "mate",
      tagline: "El gambito que devora incautos en el ajedrez r\xE1pido.",
      intro: "Una de las celadas m\xE1s peligrosas en partidas r\xE1pidas. Un peque\xF1o descuido en f2 y el ataque se vuelve un mate de manual.",
      keyIdea: "f2 es el tal\xF3n de Aquiles antes del enroque. Con el alfil en c5 y el caballo cerca de e4, los sacrificios en f2 valen m\xE1s que cualquier dama.",
      finishNote: "Mate del Stafford: dos alfiles y un caballo contra un rey sin escapatoria. La dama blanca en d8 no sirve de nada.",
      moves: [
        { san: "e4", note: "Las blancas abren el centro.", verdict: "book" },
        { san: "e5", note: "Las negras aceptan el reto.", verdict: "book" },
        { san: "Nf3", note: "Ataca e5.", verdict: "book" },
        { san: "Nf6", note: "La defensa Petrov: contraataca e4 en lugar de defender e5.", verdict: "book" },
        { san: "Nxe5", note: "Las blancas aceptan el pe\xF3n. Es la l\xEDnea principal, no un error.", verdict: "good" },
        { san: "Nc6", note: "El gambito: las negras entregan e5 a cambio de iniciativa y desarrollo.", verdict: "trap" },
        { san: "Nxc6", note: "Cambia el caballo para evitar ...Nxe4.", verdict: "book" },
        { san: "dxc6", note: "Recaptura con el pe\xF3n de d, abriendo la columna d para la dama.", verdict: "book" },
        { san: "d3", note: "Defiende e4 y prepara el desarrollo. Pero descuida el flanco rey.", verdict: "book" },
        { san: "Bc5", note: "El alfil apunta a f2, la casilla m\xE1s sensible del campo blanco.", verdict: "trap", arrows: [["c5", "f2"]] },
        { san: "Bg5", note: "Error: clava el caballo, pero deja f2 y e4 sin defensa. Lo correcto era 6.Be2.", verdict: "blunder", circles: ["f2"] },
        { san: "Nxe4", note: "\xA1Golpe! El caballo toma e4 y ataca el alfil de g5. La celada se cierra.", verdict: "best", circles: ["e4"] },
        { san: "Bxd8", note: "La dama parece gratis, pero es el anzuelo. Las negras ya tienen la red de mate.", verdict: "blunder" },
        { san: "Bxf2+", note: "Jaque. El alfil se sacrifica y el rey debe salir al centro.", verdict: "best", arrows: [["c5", "f2"]] },
        { san: "Ke2", note: "El rey no puede tomar f2: el caballo de e4 lo protege.", verdict: "only" },
        { san: "Bg4#", note: "\xA1Mate! El otro alfil entra y el rey queda atrapado entre sus propias piezas.", verdict: "best", circles: ["e2"] }
      ],
      criticalPly: 10,
      safe: [
        { san: "Be2", note: "6.Be2 desarrolla y protege f2; el golpe ...Nxe4 ya no funciona." }
      ]
    },
    /* ---------------------------------------------------------- */
    {
      id: "trampa-de-owen",
      name: "Trampa de Owen",
      eco: "B00",
      family: "semiabiertas",
      difficulty: 2,
      side: "white",
      result: "mate",
      tagline: "El alfil en g2 que firma tu sentencia.",
      intro: "La defensa Owen puede parecer inocente hasta que las negras muerden el anzuelo de g2. Entonces la dama blanca entra con jaque y todo arde.",
      keyIdea: "La descubierta gxh7+ abre la diagonal h5-e8 de la dama y el pe\xF3n de h7 protege al alfil en g6. Una red de mate muy elegante.",
      finishNote: "Mate de Owen: la descubierta gxh7+ y el alfil en g6, protegido por el pe\xF3n, rematan la faena.",
      moves: [
        { san: "e4", note: "Las blancas toman el centro.", verdict: "book" },
        { san: "b6", note: "La defensa Owen: el alfil saldr\xE1 por la gran diagonal.", verdict: "book" },
        { san: "d4", note: "Centro s\xF3lido y espacio.", verdict: "book" },
        { san: "Bb7", note: "El alfil apunta a g2, la casilla m\xE1s d\xE9bil del enroque blanco.", verdict: "book", arrows: [["b7", "g2"]] },
        { san: "Bd3", note: "Desarrolla y prepara el ataque contra h7.", verdict: "good" },
        { san: "f5", note: "Las negras buscan contrajuego... pero debilitan e8-h5.", verdict: "trap" },
        { san: "exf5", note: "Las blancas aceptan el pe\xF3n. El alfil de b7 ya tiene la mira puesta en g2.", verdict: "good" },
        { san: "Bxg2", note: "El anzuelo: el alfil muerde g2 y ataca la torre. Pero la dama blanca ya tiene la puerta abierta.", verdict: "trap", arrows: [["b7", "g2"]] },
        { san: "Qh5+", note: "\xA1Jaque! La diagonal h5-e8 est\xE1 abierta porque el pe\xF3n de f7 se march\xF3.", verdict: "best", arrows: [["h5", "e8"]] },
        { san: "g6", note: "Bloqueo forzado... y debilita todav\xEDa m\xE1s las casillas negras.", verdict: "only" },
        { san: "fxg6", note: "El pe\xF3n amenaza g7 y deja la dama lista para la descubierta.", verdict: "best" },
        { san: "Nf6", note: "Desarrollo natural, pero permite el golpe. El caballo ataca la dama, s\xED, pero no salva al rey.", verdict: "blunder" },
        { san: "gxh7+", note: "\xA1Descubierta! El pe\xF3n abandona g6 y la dama da jaque por la diagonal h5-e8.", verdict: "best", arrows: [["h5", "e8"]] },
        { san: "Nxh5", note: "Las negras capturan la dama... pero el alfil ya tiene la casilla g6.", verdict: "only" },
        { san: "Bg6#", note: "\xA1Mate! El alfil, protegido por el pe\xF3n de h7, remata. La dama era un se\xF1uelo.", verdict: "best", circles: ["g6", "e8"] }
      ],
      criticalPly: 7,
      safe: [
        { san: "Nf6", note: "4...Nf6! desarrolla y renuncia a g2; sin el alfil en g2 no hay mate." }
      ]
    },
    /* ---------------------------------------------------------- */
    {
      id: "gambito-englund",
      name: "Gambito Englund",
      eco: "A40",
      family: "cerradas",
      difficulty: 2,
      side: "black",
      result: "mate",
      tagline: "Un pe\xF3n de regalo con mucho veneno.",
      intro: "El Gambito Englund entrega el pe\xF3n de e5 a cambio de una iniciativa feroz. Si las blancas se conf\xEDan, la dama negra acaba en c1.",
      keyIdea: "La diagonal b4-e1 es una autopista hacia el rey. Si las blancas no la bloquean con Nc3, la dama negra se cuela y el mate llega por la primera fila.",
      finishNote: "Mate del Englund: la dama entra en c1, el caballo no puede ayudar y el rey blanco no tiene una sola casilla.",
      moves: [
        { san: "d4", note: "Las blancas cierran el centro.", verdict: "book" },
        { san: "e5", note: "El gambito: las negras entregan un pe\xF3n por actividad inmediata.", verdict: "trap" },
        { san: "dxe5", note: "Las blancas aceptan. Es lo m\xE1s natural.", verdict: "book" },
        { san: "Nc6", note: "Ataca el pe\xF3n de e5 y desarrolla.", verdict: "book" },
        { san: "Nf3", note: "Defiende e5.", verdict: "book" },
        { san: "Qe7", note: "La dama apunta a b4 y e5. La celada est\xE1 montada.", verdict: "trap", arrows: [["e7", "b4"]] },
        { san: "Bf4", note: "Desarrollo natural... pero deja libre la diagonal b4-e1. Lo correcto era 4.Nc3, bloqueando esa diagonal.", verdict: "blunder", arrows: [["b4", "e1"]] },
        { san: "Qb4+", note: "Jaque. La dama entra por la autopista y desordena toda la defensa blanca.", verdict: "best", arrows: [["b4", "e1"]] },
        { san: "Bd2", note: "Bloqueo forzado. El alfil queda mal situado y la dama negra ya ha ganado un tiempo.", verdict: "only" },
        { san: "Qxb2", note: "La dama se queda con b2 y amenaza la torre de a1. El rey sigue sin enrocar.", verdict: "best" },
        { san: "Bc3", note: "Ataca la dama... pero c3 es una encerrona: el alfil tapa la defensa de su propio rey.", verdict: "blunder" },
        { san: "Bb4", note: "La clavada decisiva. El alfil ataca c3 y la dama blanca no puede defender todo.", verdict: "best" },
        { san: "Qd2", note: "Defiende el alfil, pero sobrecarga la dama y despeja la primera fila.", verdict: "blunder" },
        { san: "Bxc3", note: "Elimina al defensor. La primera fila blanca queda a merced de la dama.", verdict: "best" },
        { san: "Qxc3", note: "Recaptura obligada... y el camino a c1 queda libre.", verdict: "only" },
        { san: "Qc1#", note: "\xA1Mate! La dama entra en c1 y el rey no puede escapar ni capturar. El pe\xF3n de e5 fue un regalo envenenado.", verdict: "best", circles: ["c1", "e1"] }
      ],
      criticalPly: 6,
      safe: [
        { san: "Nc3", note: "4.Nc3! bloquea la diagonal b4-e1; el jaque ...Qb4+ ya no existe." }
      ]
    },
    /* ---------------------------------------------------------- */
    {
      id: "arca-de-noe",
      name: "El Arca de No\xE9",
      eco: "C60",
      family: "abiertas",
      difficulty: 3,
      side: "black",
      result: "material",
      tagline: "El alfil que entra... y no sale.",
      intro: "Una trampa posicional de la Ruy Lopez: no hay mate, pero el alfil de b3 desaparece del tablero. Ideal para aprender a ganar piezas con paciencia.",
      keyIdea: "Un alfil en b3 con peones en a2 y c2 puede quedarse sin casillas. ...c5-c4 y el pe\xF3n de b5 lo encierran: no siempre hace falta mate para ganar.",
      finishNote: "El Arca de No\xE9: el alfil de b3 queda atrapado. Solo puede entregarse en a4 o c4, y en ambos casos las negras ganan una pieza.",
      moves: [
        { san: "e4", note: "Las blancas toman el centro.", verdict: "book" },
        { san: "e5", note: "La respuesta cl\xE1sica.", verdict: "book" },
        { san: "Nf3", note: "Ataca e5.", verdict: "book" },
        { san: "Nc6", note: "Defiende e5.", verdict: "book" },
        { san: "Bb5", note: "La Ruy Lopez: presi\xF3n sobre el caballo de c6.", verdict: "book" },
        { san: "a6", note: "La Morphy: pregunta al alfil qu\xE9 piensa hacer.", verdict: "book" },
        { san: "Ba4", note: "El alfil se queda en la diagonal, pero empieza a quedarse sin espacio.", verdict: "book" },
        { san: "d6", note: "Consolida e5 y prepara ...b5.", verdict: "book" },
        { san: "d4", note: "Las blancas abren el centro... y caen en la trampa del Arca. Mejor 5.d3 o 5.c3, sin regalar el alfil.", verdict: "blunder" },
        { san: "b5", note: "El pe\xF3n ataca al alfil y le quita la casilla a4. La encerrona empieza.", verdict: "best", arrows: [["b5", "a4"]] },
        { san: "Bb3", note: "El alfil se retira a b3... justo donde quedar\xE1 atrapado.", verdict: "only" },
        { san: "Nxd4", note: "Golpe t\xE1ctico: el caballo toma d4 y abre la columna d.", verdict: "best" },
        { san: "Nxd4", note: "Las blancas recapturan, pero el caballo queda colgando.", verdict: "book" },
        { san: "exd4", note: "El pe\xF3n de e5 toma el caballo y despeja la casilla c5 para el golpe final.", verdict: "best" },
        { san: "Qxd4", note: "La dama recaptura el pe\xF3n. Parece natural, pero el alfil de b3 ya no tiene salvaci\xF3n.", verdict: "blunder" },
        { san: "c5", note: "\xA1El golpe del Arca! El pe\xF3n ataca la dama y abre la diagonal del alfil de c8.", verdict: "best", circles: ["c5", "b3"] },
        { san: "Qd5", note: "La dama se retira, pero el cerco al alfil contin\xFAa.", verdict: "only" },
        { san: "Be6", note: "Desarrollo con tempo: el alfil ataca la dama y controla c4.", verdict: "best" },
        { san: "Qc6+", note: "La dama busca contrajuego con jaque.", verdict: "book" },
        { san: "Bd7", note: "Bloqueo y desarrollo. La trampa sigue en pie.", verdict: "only" },
        { san: "Qd5", note: "La dama vuelve a d5, pero ya es tarde para el alfil.", verdict: "book" },
        { san: "c4", note: "\xA1Cierre! El alfil de b3 queda sin casillas: a4 est\xE1 controlada por b5 y c4 por el pe\xF3n. Pieza perdida.", verdict: "best", circles: ["b3", "c4"] }
      ],
      criticalPly: 8,
      safe: [
        { san: "d3", note: "5.d3 es la continuaci\xF3n s\xF3lida: no regala el centro ni permite ...Nxd4 con tempo." },
        { san: "c3", note: "5.c3 prepara d4 con apoyo y evita la secuencia del Arca." }
      ]
    },
    /* ---------------------------------------------------------- */
    {
      id: "trampa-reti",
      name: "Trampa R\xE9ti (Caro-Kann)",
      eco: "B15",
      family: "semiabiertas",
      difficulty: 3,
      side: "white",
      result: "mate",
      tagline: "Sacrificio de dama en d8 y mate de alfiles.",
      intro: "Puro fuego: la dama se entrega en d8 para atraer al rey y dos alfiles cierran la red. Una de las celadas m\xE1s espectaculares de la Caro-Kann.",
      keyIdea: "Una columna abierta hacia el rey vale m\xE1s que la dama. Si el rey enemigo se queda en el centro, busca sacrificios en d8 y remata con los alfiles.",
      finishNote: "Trampa R\xE9ti: la dama se sacrifica en d8, el rey sale a caminar y el alfil remata en d8. Imparable.",
      moves: [
        { san: "e4", note: "Las blancas abren con el pe\xF3n de rey.", verdict: "book" },
        { san: "c6", note: "La Caro-Kann: s\xF3lida y flexible.", verdict: "book" },
        { san: "d4", note: "Centro fuerte.", verdict: "book" },
        { san: "d5", note: "Las negras atacan e4.", verdict: "book" },
        { san: "Nc3", note: "Defiende e4 y desarrolla.", verdict: "book" },
        { san: "dxe4", note: "Las negras cambian en el centro.", verdict: "book" },
        { san: "Nxe4", note: "Recaptura natural.", verdict: "book" },
        { san: "Nf6", note: "Desarrolla atacando e4.", verdict: "book" },
        { san: "Qd3", note: "Una jugada poco ortodoxa: la dama mira d8 y prepara el sacrificio. La idea es Qd8+ si el caballo abandona f6.", verdict: "trap", arrows: [["d3", "d8"]] },
        { san: "e5", note: "Las negras contraatacan el centro... y abren la columna d.", verdict: "book" },
        { san: "dxe5", note: "Las blancas capturan al paso.", verdict: "book" },
        { san: "Qa5+", note: "Jaque molesto. Parece una buena jugada.", verdict: "book" },
        { san: "Bd2", note: "Bloqueo. La dama negra queda expuesta.", verdict: "book" },
        { san: "Qxe5", note: "Recupera el pe\xF3n, pero pierde tiempo y deja al rey en el centro.", verdict: "book" },
        { san: "O-O-O", note: "\xA1Enroque largo con amenaza! La torre de d1 presiona la columna d y la dama blanca ya est\xE1 lista.", verdict: "best", arrows: [["d1", "d8"]] },
        { san: "Nxe4", note: 'Captura "gratis"... pero abre la columna d y la diagonal del alfil. Lo correcto era 8...Be7.', verdict: "blunder", circles: ["d8"] },
        { san: "Qd8+", note: "\xA1Sacrificio de dama! Atrae al rey a d8 para que los alfiles hagan el resto.", verdict: "best", arrows: [["d3", "d8"]] },
        { san: "Kxd8", note: "Forzado: no hay otra forma de responder al jaque.", verdict: "only" },
        { san: "Bg5+", note: "Jaque doble: el alfil entra y la torre de d1, ahora con la columna abierta, tambi\xE9n ataca al rey.", verdict: "best" },
        { san: "Kc7", note: "El rey busca refugio. Si 10...Ke8, entonces 11.Rd8#.", verdict: "only" },
        { san: "Bd8#", note: "\xA1Mate! El alfil se planta en d8, protegido por la torre, y el rey no tiene escapatoria.", verdict: "best", circles: ["d8", "c7"] }
      ],
      criticalPly: 15,
      safe: [
        { san: "Be7", note: "8...Be7! desarrolla y evita el sacrificio ...Qd8+; la dama blanca no tiene entrada." }
      ]
    },
    /* ---------------------------------------------------------- */
    {
      id: "defensa-damiano",
      name: "Defensa Damiano",
      eco: "C40",
      family: "abiertas",
      difficulty: 2,
      side: "white",
      result: "mate",
      tagline: "El rey sale a pasear... y no vuelve.",
      intro: "2...f6 es un error de libro. Castigarlo es un ejercicio de ataque de manual: cada jaque empuja al rey por todo el tablero hasta la red de mate.",
      keyIdea: "f6 debilita la diagonal e8-h5 y no desarrolla nada. Cuando el rey pierde el enroque, cada jaque gana un tiempo y lo empuja hacia el mate.",
      finishNote: "Mate de Damiano: el rey negro pase\xF3 por e7, f7, g6 y h6, pero no pudo escapar. El pe\xF3n de h4 y el alfil de c1 cerraron la red.",
      moves: [
        { san: "e4", note: "El pe\xF3n de rey.", verdict: "book" },
        { san: "e5", note: "La respuesta sim\xE9trica.", verdict: "book" },
        { san: "Nf3", note: "Ataca e5.", verdict: "book" },
        { san: "f6", note: "La defensa Damiano: debilita e8-h5, no desarrolla y deja el rey sin refugio. Un error de principiante.", verdict: "blunder", arrows: [["h5", "e8"]] },
        { san: "Nxe5", note: "\xA1Sacrificio! Si las negras toman, la dama entra con jaque y el rey emprende un viaje sin retorno.", verdict: "trap" },
        { san: "fxe5", note: "Las negras aceptan... y abren la columna f y la diagonal de la dama.", verdict: "blunder" },
        { san: "Qh5+", note: "Jaque. La diagonal h5-e8 est\xE1 abierta y el rey no puede defender f7 y e5 a la vez.", verdict: "best", arrows: [["h5", "e8"]] },
        { san: "Ke7", note: "El rey pierde el enroque para siempre.", verdict: "only" },
        { san: "Qxe5+", note: "La dama recupera el pe\xF3n con jaque y obliga al rey a seguir caminando.", verdict: "best" },
        { san: "Kf7", note: "El rey busca cobijo, pero no hay ninguna casilla segura.", verdict: "only" },
        { san: "Bc4+", note: "Jaque. El alfil se suma a la cacer\xEDa y el rey debe salir al descubierto.", verdict: "best" },
        { san: "Kg6", note: "El rey se aventura por el centro. La red se estrecha.", verdict: "only" },
        { san: "Qf5+", note: "Jaque. La dama controla h5 y f7, empujando al rey hacia la esquina.", verdict: "best" },
        { san: "Kh6", note: "\xDAnica. El rey llega a la esquina, pero all\xED le espera el alfil de c1.", verdict: "only" },
        { san: "d4+", note: "\xA1Descubierta! El pe\xF3n abre la diagonal del alfil c1 hacia h6 y da jaque.", verdict: "best", arrows: [["c1", "h6"]] },
        { san: "g5", note: "El \xFAnico bloqueo posible... y el pe\xF3n queda clavado en la diagonal.", verdict: "only" },
        { san: "h4", note: "La amenaza hxg5# es imparable. El pe\xF3n de g5 no puede moverse sin abrir la diagonal.", verdict: "best", circles: ["g5", "h6"] },
        { san: "Kg7", note: "El rey escapa de la esquina, pero no del mate.", verdict: "only" },
        { san: "Qf7+", note: "Jaque. La dama se planta en f7, protegida por el alfil de c4.", verdict: "best" },
        { san: "Kh6", note: "\xDAnica. El rey vuelve a h6... justo donde el pe\xF3n de h4 lo espera.", verdict: "only" },
        { san: "hxg5#", note: "\xA1Mate! El pe\xF3n toma g5, da jaque y el alfil de c1 lo protege. El rey no tiene escapatoria.", verdict: "best", circles: ["g5", "h6"] }
      ],
      criticalPly: 3,
      safe: [
        { san: "Nc6", note: "2...Nc6 desarrolla y defiende e5; la defensa Damiano es innecesaria y peligrosa." }
      ]
    },
    /* ---------------------------------------------------------- */
    {
      id: "trampa-de-lasker",
      name: "Trampa de Lasker",
      eco: "D08",
      family: "cerradas",
      difficulty: 3,
      side: "black",
      result: "material",
      tagline: "La subpromoci\xF3n m\xE1s famosa del ajedrez.",
      intro: "En la Trampa de Lasker, un pe\xF3n corona... \xA1caballo! El jaque resultante gana la dama blanca. Una obra maestra de t\xE1ctica del Contragambito Albin.",
      keyIdea: "Cuando un pe\xF3n corona, no siempre quieres una dama. La subpromoci\xF3n a caballo da jaque, evita el cambio de damas y conserva la iniciativa. Despu\xE9s, el alfil remata con un jaque doble.",
      finishNote: "Trampa de Lasker: la subpromoci\xF3n a caballo fue la clave. El alfil entra con jaque y la dama blanca cae. Una jugada para recordar toda la vida.",
      moves: [
        { san: "d4", note: "Las blancas cierran el centro.", verdict: "book" },
        { san: "d5", note: "Las negras ocupan el centro.", verdict: "book" },
        { san: "c4", note: "El Gambito de Dama: las blancas atacan d5.", verdict: "book" },
        { san: "e5", note: "El Contragambito Albin: las negras entregan un pe\xF3n por iniciativa.", verdict: "trap" },
        { san: "dxe5", note: "Las blancas aceptan el pe\xF3n.", verdict: "book" },
        { san: "d4", note: "El pe\xF3n de d avanza y se convierte en una cu\xF1a peligrosa.", verdict: "best" },
        { san: "e3", note: "Jugada descuidada. Lo normal es 4.Nf3, desarrollando y controlando el pe\xF3n.", verdict: "blunder" },
        { san: "Bb4+", note: "Jaque. El alfil entra y obliga a bloquear con el alfil de c1.", verdict: "best" },
        { san: "Bd2", note: "Bloqueo forzado. El alfil queda clavado y la trampa sigue su curso.", verdict: "only" },
        { san: "dxe3", note: "\xA1El sacrificio de pe\xF3n! Las negras entregan el alfil a cambio de abrir la columna y acercar el pe\xF3n a la coronaci\xF3n.", verdict: "trap" },
        { san: "Bxb4", note: "El error fatal: tomar el alfil. Lo correcto era 6.fxe3, aceptar peones doblados y seguir vivo.", verdict: "blunder" },
        { san: "exf2+", note: "Jaque. El pe\xF3n sigue avanzando y el rey debe salir.", verdict: "best" },
        { san: "Ke2", note: "El rey no puede tomar f2: 7.Kxf2 Qxd1 ganar\xEDa la dama.", verdict: "only" },
        { san: "fxg1=N+", note: "\xA1La jugada estrella! Subpromoci\xF3n a caballo: da jaque, evita el cambio de damas y deja al rey blanco sin defensa.", verdict: "best", circles: ["g1"] },
        { san: "Rxg1", note: "La torre captura al caballo, pero el alfil de c8 ya tiene la diagonal libre.", verdict: "only" },
        { san: "Bg4+", note: "\xA1Jaque doble! El alfil ataca al rey en e2 y, al mismo tiempo, a la dama de d1. La dama blanca est\xE1 perdida.", verdict: "best", arrows: [["g4", "d1"], ["g4", "e2"]] }
      ],
      criticalPly: 10,
      safe: [
        { san: "fxe3", note: "6.fxe3! acepta peones doblados pero cierra la columna y evita la subpromoci\xF3n. Las blancas est\xE1n algo peor, pero vivas." }
      ]
    }
  ];
  var getTrap = (id) => TRAPS.find((t) => t.id === id);
  var sideName = (side) => side === "white" ? "blancas" : "negras";
  var opposite = (side) => side === "white" ? "black" : "white";

  // js/openings.js
  var OPENINGS = [
    /* ========================================================== */
    {
      id: "italiana",
      name: "Apertura Italiana",
      eco: "C50-C59",
      family: "abiertas",
      side: "white",
      tagline: "El laboratorio cl\xE1sico del centro: alfil a c4, pe\xF3n a d4 y ataque a f7.",
      intro: "La Italiana es la apertura ideal para aprender a jugar con el centro. Las blancas desarrollan r\xE1pido, presionan f7 y eligen entre la solidez de la Pianissimo, la tensi\xF3n del Giuoco Piano, el sacrificio del Evans o la agudeza de los Dos Caballos.",
      keyIdea: "El alfil de c4 y el caballo de f3 apuntan al punto f7; el avance d4 busca abrir el centro. Las negras responden con ...Bc5, ...Nf6 y el contragolpe ...d5.",
      plans: [
        "Desarrollar Nf3, Bc4 y enrocar antes de abrir el centro.",
        "Preparar d4 con c3 y buscar la ruptura central.",
        "Si las negras aceptan un pe\xF3n, compensar con actividad y ataque al rey."
      ],
      structure: "Peones blancos e4/d4 contra e5/d5; la tensi\xF3n en d4 y el punto f7 definen el car\xE1cter de la lucha.",
      variations: [
        {
          id: "giuoco-piano",
          name: "Giuoco Piano",
          eco: "C50",
          difficulty: 2,
          idea: 'El "juego lento" italiano: las blancas construyen el centro con c3 y d4, las negras contrarrestan con ...d5. La l\xEDnea principal cambia los alfiles oscuros y deja una posici\xF3n equilibrada con juego pieza a pieza.',
          plan: "Las blancas quieren cambiar en d5, desarrollar el caballo de b1 a d2 y presionar el centro; las negras buscan ...d5 y ...O-O para igualar.",
          finish: "Posici\xF3n cl\xE1sica del Giuoco Piano: desarrollo completo, centro sim\xE9trico y la columna d como eje de la lucha. Las blancas tienen una ligera iniciativa por el pe\xF3n de e4 m\xE1s activo.",
          line: [
            { san: "e4", note: "Las blancas ocupan el centro y abren el alfil y la dama.", key: true },
            { san: "e5", note: "La respuesta sim\xE9trica: las negras tambi\xE9n pelean el centro." },
            { san: "Nf3", note: "Desarrolla y ataca e5." },
            { san: "Nc6", note: "Defiende e5 y desarrolla el caballo." },
            { san: "Bc4", note: "El alfil apunta a f7, la casilla m\xE1s sensible del rey negro.", key: true, arrows: [["c4", "f7"]] },
            { san: "Bc5", note: "Las negras replican con el alfil sim\xE9trico: tambi\xE9n miran f2." },
            { san: "c3", note: "Prepara d4 y sostiene el centro. La jugada que define el Giuoco Piano.", key: true },
            { san: "Nf6", note: "Desarrolla y ataca e4." },
            { san: "d4", note: "La ruptura central: las blancas abren la posici\xF3n mientras est\xE1n mejor desarrolladas.", key: true, arrows: [["d4", "e5"]] },
            { san: "exd4", note: "Las negras aceptan el cambio para liberar la posici\xF3n." },
            { san: "cxd4", note: "Recaptura: el centro blanco queda amplio y m\xF3vil." },
            { san: "Bb4+", note: "Jaque que obliga a bloquear. Las negras buscan simplificar." },
            { san: "Bd2", note: "Bloqueo natural. El alfil de c1 encuentra una casilla activa." },
            { san: "Bxd2+", note: "Las negras eliminan el alfil oscuro y evitan el doble pe\xF3n." },
            { san: "Nbxd2", note: "Recaptura con el caballo de b1: desarrollo con tempo.", key: true },
            { san: "d5", note: "El contragolpe tem\xE1tico: las negras atacan el centro blanco." },
            { san: "exd5", note: "Las blancas cambian para abrir la columna e y la diagonal del alfil." },
            { san: "Nxd5", note: "El caballo centraliza y controla f4/f6." },
            { san: "O-O", note: "Enroque: el rey blanco queda seguro y la torre entra en juego." },
            { san: "O-O", note: "Las negras completan el desarrollo. Tablas posicionales de manual." }
          ]
        },
        {
          id: "pianissimo",
          name: "Giuoco Pianissimo",
          eco: "C50",
          difficulty: 1,
          idea: "La versi\xF3n tranquila y moderna de la Italiana: las blancas juegan d3, enrocan y maniobran con Re1, Nbd2 y Bb3. Es la favorita de quien prefiere la presi\xF3n lenta a las complicaciones.",
          plan: "Las blancas preparan Nf1-g3, c3 y d4 en el momento justo; las negras responden con ...d6, ...a6, ...Ba7 y buscan ...b5 o ...Ne7-g6.",
          finish: "Posici\xF3n de maniobra: ambos bandos han enrocado, el centro est\xE1 cerrado y la partida se decidir\xE1 por el plan y la colocaci\xF3n de las piezas, no por golpes t\xE1cticos inmediatos.",
          line: [
            { san: "e4", note: "Centro y desarrollo." },
            { san: "e5", note: "Simetr\xEDa." },
            { san: "Nf3", note: "Ataca e5." },
            { san: "Nc6", note: "Defiende e5." },
            { san: "Bc4", note: "El alfil apunta a f7." },
            { san: "Bc5", note: "El alfil negro busca la simetr\xEDa y f2." },
            { san: "d3", note: "La jugada clave de la Pianissimo: sostiene e4 sin abrir el centro. Menos ambiciosa, pero muy s\xF3lida.", key: true },
            { san: "Nf6", note: "Desarrolla y presiona e4." },
            { san: "O-O", note: "Enroque inmediato: el rey est\xE1 a salvo y la torre de f1 apoya el centro." },
            { san: "d6", note: "Las negras consolidan e5 y abren el alfil de c8." },
            { san: "c3", note: "Prepara d4 con calma. El centro se convierte en una fortaleza." },
            { san: "a6", note: "Prepara ...b5 y ...Ba7, el plan cl\xE1sico en el flanco de dama." },
            { san: "Re1", note: "La torre defiende e4 y prepara la maniobra Nf1-g3." },
            { san: "Ba7", note: "El alfil se retira a la diagonal larga, fuera del alcance de los peones." },
            { san: "Nbd2", note: "El caballo de b1 sale por d2 y deja el camino libre al de f1.", key: true },
            { san: "O-O", note: "Las negras completan el desarrollo con una posici\xF3n flexible y sin debilidades." }
          ]
        },
        {
          id: "gambito-evans",
          name: "Gambito Evans",
          eco: "C51",
          difficulty: 2,
          idea: "El Evans es el gambito rom\xE1ntico de la Italiana: las blancas entregan el pe\xF3n b4 para ganar tiempos, construir el centro con c3 y d4 y lanzar un ataque r\xE1pido.",
          plan: "Las blancas buscan la columna d abierta, el alfil de c4 apuntando a f7 y el enroque corto; las negras deben devolver el pe\xF3n en el momento justo o aceptar una posici\xF3n pasiva.",
          finish: "El pe\xF3n de menos se compensa con el centro m\xF3vil y las l\xEDneas abiertas. Es una posici\xF3n t\xEDpica de gambito: las blancas atacan, las negras intentan sobrevivir y cambiar piezas.",
          line: [
            { san: "e4", note: "Centro." },
            { san: "e5", note: "Simetr\xEDa." },
            { san: "Nf3", note: "Ataca e5." },
            { san: "Nc6", note: "Defiende." },
            { san: "Bc4", note: "El alfil entra en la diagonal del ataque." },
            { san: "Bc5", note: "Las negras replican." },
            { san: "b4", note: "\xA1El Evans! Las blancas ofrecen el pe\xF3n b para desviar el alfil y ganar tiempo con c3 y d4.", key: true, arrows: [["b4", "c5"]] },
            { san: "Bxb4", note: "Las negras aceptan el pe\xF3n; tambi\xE9n es posible declinar con ...Bb6." },
            { san: "c3", note: "El alfil debe moverse otra vez: las blancas han ganado dos tiempos para el centro.", key: true },
            { san: "Ba5", note: "El alfil se retira a a5, manteniendo la presi\xF3n sobre c3." },
            { san: "d4", note: "La ruptura: las blancas abren el centro con ventaja de desarrollo.", key: true, arrows: [["d4", "e5"]] },
            { san: "exd4", note: "Las negras cambian para no quedar con un centro pasivo." },
            { san: "O-O", note: "Enroque con amenaza: la torre de f1 presiona f7 y el centro." },
            { san: "Nge7", note: "El caballo de g8 sale por e7 y defiende f5/d5." },
            { san: "cxd4", note: "Recupera el centro. El pe\xF3n de menos ya no importa tanto." },
            { san: "d5", note: "Las negras devuelven la pelota: atacan e4 y buscan simplificar." }
          ]
        },
        {
          id: "dos-caballos",
          name: "Defensa de los Dos Caballos",
          eco: "C55",
          difficulty: 3,
          idea: "La respuesta m\xE1s aguda a la Italiana: las negras desarrollan el caballo a f6 y contraatacan con ...d5. El alfil de c4 y el caballo de g5 presionan f7, pero las negras tienen recursos precisos.",
          plan: "Las blancas deben conocer la diferencia entre la l\xEDnea principal ...Na5 y la tentadora ...Nxd5, que permite el famoso ataque Fried Liver. Las negras buscan el contrajuego con ...h6 y ...e4.",
          finish: "Posici\xF3n de los Dos Caballos: las negras han rechazado al caballo de g5 y tienen un centro s\xF3lido, pero el rey blanco a\xFAn puede buscar complicaciones en el flanco de rey.",
          line: [
            { san: "e4", note: "Centro." },
            { san: "e5", note: "Simetr\xEDa." },
            { san: "Nf3", note: "Ataca e5." },
            { san: "Nc6", note: "Defiende." },
            { san: "Bc4", note: "El alfil apunta a f7." },
            { san: "Nf6", note: "El caballo entra en juego y ataca e4. La defensa de los Dos Caballos.", key: true },
            { san: "Ng5", note: "El caballo salta a g5 y ataca f7 dos veces. La amenaza es inmediata.", key: true, circles: ["f7"] },
            { san: "d5", note: "La respuesta correcta: las negras contraatacan el centro y abren la diagonal del alfil de c8.", key: true },
            { san: "exd5", note: "Las blancas aceptan el pe\xF3n y mantienen la presi\xF3n sobre f7." },
            { san: "Na5", note: "La jugada precisa. Las negras no toman el pe\xF3n: si ...Nxd5, el sacrificio Nxf7 da el ataque Fried Liver.", key: true, circles: ["c4"] },
            { san: "Bb5+", note: "Jaque: el alfil busca desviar al caballo de c6 y mantener la iniciativa." },
            { san: "c6", note: "Bloqueo. Las negras ceden un pe\xF3n para completar el desarrollo." },
            { san: "dxc6", note: "Las blancas capturan y abren la columna d." },
            { san: "bxc6", note: "Recaptura natural: el pe\xF3n de b toma el relevo en el centro." },
            { san: "Be2", note: "El alfil se retira y las blancas preparan el enroque." },
            { san: "h6", note: "El pe\xF3n expulsa al caballo de g5. Las negras ganan el tiempo que necesitaban.", key: true },
            { san: "Nf3", note: "El caballo vuelve a f3 y defiende e5." },
            { san: "e4", note: "El pe\xF3n de e5 avanza y ataca al caballo: las negras toman la iniciativa central." },
            { san: "Ne5", note: "El caballo se instala en e5, una casilla fuerte." },
            { san: "Bd6", note: "Las negras desarrollan y atacan el caballo. La posici\xF3n es din\xE1mica y equilibrada." }
          ]
        }
      ]
    },
    /* ========================================================== */
    {
      id: "ruy-lopez",
      name: "Ruy Lopez (Espa\xF1ola)",
      eco: "C60-C99",
      family: "abiertas",
      side: "white",
      tagline: "La apertura m\xE1s profunda: el alfil de b5, la presi\xF3n sobre e5 y el arte de la maniobra.",
      intro: "La Espa\xF1ola es el laboratorio estrat\xE9gico del ajedrez cl\xE1sico. El alfil de b5 no busca capturar c6 de inmediato: presiona e5, obliga a las negras a definir su estructura y convierte cada partida en una lucha de planes a largo plazo.",
      keyIdea: "El alfil de b5 ejerce una presi\xF3n indirecta sobre e5. Las blancas construyen con c3 y d4, maniobran con Nbd2-f1-g3 y buscan el enroque corto; las negras eligen entre la s\xF3lida Cerrada, la Berl\xEDn, el agresivo Marshall o la Abierta.",
      plans: [
        "Jugar Re1 y c3 para preparar d4.",
        "Maniobrar Nbd2-f1-g3 y Bc2 para atacar el centro.",
        "En la Cerrada, expandirse en el flanco de dama con ...b5 y ...c5."
      ],
      structure: "Peones blancos e4/d4 contra e5/d6; las negras suelen jugar ...b5 y ...c5; el alfil de b5 y el caballo de f3 presionan e5.",
      variations: [
        {
          id: "cerrada",
          name: "Cerrada (Morphy)",
          eco: "C84",
          difficulty: 3,
          idea: "La l\xEDnea principal de la Espa\xF1ola: las negras juegan ...a6, ...b5, ...d6 y enrocan; las blancas maniobran con c3, h3, Bc2 y d4. Es una carrera de planes con un centro tenso.",
          plan: "Las blancas preparan d4 y la maniobra Nbd2-f1-g3; las negras buscan ...c5 y ...Na5, cambiando el caballo o presionando c4.",
          finish: "Posici\xF3n t\xEDpica de la Cerrada: las negras han jugado ...Na5 y ...c5, las blancas tienen que decidir cu\xE1ndo abrir el centro con d4. La partida es una lucha de maniobra a largo plazo.",
          line: [
            { san: "e4", note: "Centro." },
            { san: "e5", note: "Simetr\xEDa." },
            { san: "Nf3", note: "Ataca e5." },
            { san: "Nc6", note: "Defiende." },
            { san: "Bb5", note: "La Espa\xF1ola: presi\xF3n indirecta sobre e5.", key: true, arrows: [["b5", "c6"]] },
            { san: "a6", note: "La Morphy: pregunta al alfil qu\xE9 quiere hacer." },
            { san: "Ba4", note: "El alfil mantiene la presi\xF3n y conserva la clavada a distancia." },
            { san: "Nf6", note: "Desarrolla y ataca e4." },
            { san: "O-O", note: "Enroque: las blancas no defienden e4 de inmediato, sino que conf\xEDan en el centro." },
            { san: "Be7", note: "Las negras desarrollan y preparan el enroque." },
            { san: "Re1", note: "La torre defiende e4 y presiona la columna e." },
            { san: "b5", note: "Las negras ganan espacio y atacan el alfil. El plan cl\xE1sico." },
            { san: "Bb3", note: "El alfil se retira a la diagonal de f7." },
            { san: "d6", note: "Consolida e5 y abre el alfil de c8." },
            { san: "c3", note: "Prepara d4. La jugada central de la Espa\xF1ola cerrada.", key: true },
            { san: "O-O", note: "Las negras enrocan y ponen el rey a salvo." },
            { san: "h3", note: "Evita ...Bg4 y prepara el avance de g4 en algunas l\xEDneas." },
            { san: "Na5", note: "El caballo se rerutea hacia b7/c4: la idea Chigorin, muy t\xEDpica.", key: true, arrows: [["a5", "c4"]] },
            { san: "Bc2", note: "El alfil se retira a c2 y deja libre la diagonal para el caballo de f1." },
            { san: "c5", note: "Las negras atacan el centro y preparan ...Nc6 o ...Qc7." },
            { san: "d4", note: "La ruptura central: las blancas abren la posici\xF3n en el momento oportuno.", key: true },
            { san: "Qc7", note: "La dama se coloca en c7, conectando las torres y presionando e5." }
          ]
        },
        {
          id: "berlin",
          name: "Defensa Berl\xEDn",
          eco: "C65",
          difficulty: 3,
          idea: "La Berl\xEDn es la Espa\xF1ola sin damas: las negras aceptan un final con peones doblados y un rey activo. Es s\xF3lida, inc\xF3moda y muy popular en la \xE9lite.",
          plan: "Las negras cambian damas y buscan el final con el rey en d8; las blancas intentan aprovechar su mayor\xEDa de peones y la pareja de alfiles.",
          finish: 'El famoso "muro de Berl\xEDn": damas cambiadas, rey negro activo en d8 y un final equilibrado donde las blancas tienen una m\xEDnima iniciativa.',
          line: [
            { san: "e4", note: "Centro." },
            { san: "e5", note: "Simetr\xEDa." },
            { san: "Nf3", note: "Ataca e5." },
            { san: "Nc6", note: "Defiende." },
            { san: "Bb5", note: "La Espa\xF1ola." },
            { san: "Nf6", note: "La Berl\xEDn: las negras desarrollan sin ...a6 y aceptan las complicaciones.", key: true },
            { san: "O-O", note: "Las blancas enrocan y dejan que las negras tomen e4." },
            { san: "Nxe4", note: "El caballo toma e4: la l\xEDnea cr\xEDtica de la Berl\xEDn." },
            { san: "d4", note: "Las blancas abren el centro y atacan al caballo." },
            { san: "Nd6", note: "El caballo se retira a d6, una casilla exc\xE9ntrica pero s\xF3lida." },
            { san: "Bxc6", note: "Las blancas cambian el alfil por el caballo para da\xF1ar la estructura negra.", key: true },
            { san: "dxc6", note: "Recaptura con el pe\xF3n de d: las negras aceptan peones doblados y abren la columna d." },
            { san: "dxe5", note: "Las blancas capturan el pe\xF3n y atacan al caballo de d6." },
            { san: "Nf5", note: "El caballo escapa a f5, desde donde controla d4/e7/g7." },
            { san: "Qxd8+", note: "El cambio de damas es la esencia de la Berl\xEDn.", key: true },
            { san: "Kxd8", note: "El rey negro recaptura y se activa en el centro: la posici\xF3n entra en el final." }
          ]
        },
        {
          id: "marshall",
          name: "Ataque Marshall",
          eco: "C89",
          difficulty: 3,
          idea: "El Marshall es el contraataque m\xE1s famoso de la Espa\xF1ola: las negras entregan un pe\xF3n en d5 para lanzar un ataque directo contra el rey blanco.",
          plan: "Las negras buscan ...Bd6, ...Qh4 y el ataque por la columna e; las blancas deben devolver material o defenderse con precisi\xF3n.",
          finish: "Posici\xF3n del Marshall: las negras tienen un pe\xF3n de menos pero una iniciativa peligrosa con el alfil de c8, la dama y la torre de e8. Es una de las l\xEDneas m\xE1s afiladas de la teor\xEDa.",
          line: [
            { san: "e4", note: "Centro." },
            { san: "e5", note: "Simetr\xEDa." },
            { san: "Nf3", note: "Ataca e5." },
            { san: "Nc6", note: "Defiende." },
            { san: "Bb5", note: "La Espa\xF1ola." },
            { san: "a6", note: "La Morphy." },
            { san: "Ba4", note: "El alfil mantiene la presi\xF3n." },
            { san: "Nf6", note: "Desarrollo." },
            { san: "O-O", note: "Enroque." },
            { san: "Be7", note: "Desarrollo." },
            { san: "Re1", note: "La torre presiona e5." },
            { san: "b5", note: "Expansi\xF3n en el flanco de dama." },
            { san: "Bb3", note: "El alfil se retira." },
            { san: "O-O", note: "Las negras enrocan y preparan el golpe central." },
            { san: "c3", note: "Prepara d4." },
            { san: "d5", note: "\xA1El Marshall! Las negras entregan el pe\xF3n de d5 para abrir el centro y atacar.", key: true, arrows: [["d5", "e4"]] },
            { san: "exd5", note: "Las blancas aceptan el pe\xF3n; rechazarlo tambi\xE9n es posible." },
            { san: "Nxd5", note: "El caballo recaptura y centraliza." },
            { san: "Nxe5", note: "Las blancas toman e5 y aceptan el reto." },
            { san: "Nxe5", note: "El caballo de c6 recaptura: las negras sacrifican material por actividad." },
            { san: "Rxe5", note: "La torre toma el caballo y las blancas quedan con pieza de m\xE1s... por ahora." },
            { san: "c6", note: "La jugada clave: las negras preparan ...Bd6 y ...Qh4 con un ataque fuerte. La compensaci\xF3n es real.", key: true }
          ]
        },
        {
          id: "abierta",
          name: "Variante Abierta",
          eco: "C80",
          difficulty: 3,
          idea: "En la Abierta, las negras aceptan el pe\xF3n de e4 y abren el centro con ...Nxe4 y ...d5. La posici\xF3n se vuelve t\xE1ctica y las blancas deben demostrar que su desarrollo compensa.",
          plan: "Las blancas buscan el centro con d4 y la presi\xF3n sobre e5; las negras defienden con ...Be6, ...Bc5 y el enroque, confiando en su centro m\xF3vil.",
          finish: "Posici\xF3n de la Espa\xF1ola abierta: centro abierto, piezas activas y un equilibrio din\xE1mico. Las negras tienen un centro fuerte; las blancas, mejor desarrollo y presi\xF3n sobre e5.",
          line: [
            { san: "e4", note: "Centro." },
            { san: "e5", note: "Simetr\xEDa." },
            { san: "Nf3", note: "Ataca e5." },
            { san: "Nc6", note: "Defiende." },
            { san: "Bb5", note: "La Espa\xF1ola." },
            { san: "a6", note: "La Morphy." },
            { san: "Ba4", note: "Presi\xF3n." },
            { san: "Nf6", note: "Desarrollo." },
            { san: "O-O", note: "Enroque." },
            { san: "Nxe4", note: "La Abierta: las negras toman e4 y aceptan el centro abierto.", key: true },
            { san: "d4", note: "Las blancas abren el juego y atacan el caballo." },
            { san: "b5", note: "Las negras ganan espacio y atacan el alfil." },
            { san: "Bb3", note: "El alfil se retira a la diagonal de f7." },
            { san: "d5", note: "Las negras consolidan el centro con ...d5." },
            { san: "dxe5", note: "Las blancas capturan y abren la columna d." },
            { san: "Be6", note: "Las negras desarrollan el alfil y defienden el centro." },
            { san: "c3", note: "Las blancas preparan Nbd2 y Bc2, con presi\xF3n sobre d5." },
            { san: "Bc5", note: "El alfil entra en la diagonal de f2." },
            { san: "Nbd2", note: "El caballo de b1 se suma al ataque del centro." },
            { san: "O-O", note: "Las negras enrocan y completan el desarrollo. La lucha sigue en el centro." }
          ]
        }
      ]
    },
    /* ========================================================== */
    {
      id: "siciliana",
      name: "Defensa Siciliana",
      eco: "B20-B99",
      family: "semiabiertas",
      side: "black",
      tagline: "La respuesta m\xE1s combativa a 1.e4: desequilibrio, contrajuego y flanco de dama.",
      intro: "La Siciliana es la defensa m\xE1s popular y ambiciosa contra 1.e4. Las negras ceden el centro a cambio de la columna c, mayor\xEDa de peones en el flanco de dama y un contrajuego feroz. Cuatro sistemas cl\xE1sicos para empezar a entenderla.",
      keyIdea: "En la Siciliana no se busca la simetr\xEDa: las negras cambian en d4, juegan ...a6 y ...e5 o ...g6, y atacan en el flanco de dama mientras las blancas hacen lo propio en el flanco de rey.",
      plans: [
        "Cambiar en d4 y presionar la columna c.",
        "Desarrollar el alfil por g7 (Drag\xF3n) o e7 (Scheveningen).",
        "Expandirse con ...b5 y ...a6 en el flanco de dama."
      ],
      structure: "Pe\xF3n negro en c5 cambiado por el pe\xF3n blanco d4; mayor\xEDa blanca en el centro/rey, mayor\xEDa negra en el flanco de dama.",
      variations: [
        {
          id: "najdorf",
          name: "Variante Najdorf",
          eco: "B90",
          difficulty: 3,
          idea: "La Najdorf es la Siciliana m\xE1s famosa: ...a6 controla b5 y prepara ...e5, ...Be6 y el contraataque. La l\xEDnea del Ataque Ingl\xE9s (Be3, f3, Qd2, O-O-O) es el duelo moderno por excelencia.",
          plan: "Las negras buscan ...e5 y ...Be6, con ...Be7 y ...O-O; las blancas enrocan largo, atacan con g4/h4 y buscan la ruptura en el flanco de rey.",
          finish: "Posici\xF3n del Ataque Ingl\xE9s: las blancas han enrocado largo y preparan g4; las negras han completado el desarrollo y buscan ...b5 o ...d5. Tensi\xF3n m\xE1xima en ambos flancos.",
          line: [
            { san: "e4", note: "Centro." },
            { san: "c5", note: "La Siciliana: las negras atacan d4 desde el flanco.", key: true },
            { san: "Nf3", note: "Prepara d4." },
            { san: "d6", note: "Controla e5 y prepara ...Nf6." },
            { san: "d4", note: "Las blancas abren el centro." },
            { san: "cxd4", note: "Las negras cambian: la columna c queda semiabierta." },
            { san: "Nxd4", note: "Recaptura natural." },
            { san: "Nf6", note: "Desarrolla y ataca e4." },
            { san: "Nc3", note: "Defiende e4." },
            { san: "a6", note: "\xA1La Najdorf! Controla b5 y prepara ...e5 y ...Be6. La jugada que define la variante.", key: true, circles: ["b5"] },
            { san: "Be3", note: "El Ataque Ingl\xE9s: las blancas desarrollan el alfil y preparan Qd2 y O-O-O." },
            { san: "e5", note: "Las negras expulsan al caballo de d4 y toman el centro." },
            { san: "Nb3", note: "El caballo se retira a b3, desde donde controla a5/c5/d4." },
            { san: "Be6", note: "El alfil se desarrolla y controla d5." },
            { san: "f3", note: "Las blancas preparan g4 y el ataque al flanco de rey." },
            { san: "Be7", note: "Las negras completan el desarrollo y preparan el enroque." },
            { san: "Qd2", note: "La dama se coloca en d2, conectando las torres y apoyando el enroque largo." },
            { san: "O-O", note: "Las negras enrocan y ponen el rey a salvo." },
            { san: "O-O-O", note: "Las blancas enrocan largo: el ataque va por el flanco de rey.", key: true },
            { san: "Nbd7", note: "El caballo de b8 se desarrolla y defiende e5/c5. La carrera de ataques est\xE1 servida." }
          ]
        },
        {
          id: "dragon",
          name: "Variante Drag\xF3n",
          eco: "B70",
          difficulty: 3,
          idea: "El Drag\xF3n es la Siciliana del alfil en g7: las negras fianchettan y atacan la gran diagonal mientras las blancas lanzan el Ataque Yugoslavo con Be3, f3, Qd2, Bc4 y O-O-O.",
          plan: "Las negras buscan ...Rc8, ...Ne5 y el contraataque en la columna c; las blancas atacan con h4-h5 y la ruptura e5.",
          finish: "Posici\xF3n del Drag\xF3n Yugoslavo: enroques opuestos, alfiles apuntando a los reyes y una carrera de ataques pura. Cada tiempo cuenta.",
          line: [
            { san: "e4", note: "Centro." },
            { san: "c5", note: "La Siciliana." },
            { san: "Nf3", note: "Prepara d4." },
            { san: "d6", note: "Controla e5." },
            { san: "d4", note: "Abre el centro." },
            { san: "cxd4", note: "Cambio." },
            { san: "Nxd4", note: "Recaptura." },
            { san: "Nf6", note: "Desarrollo." },
            { san: "Nc3", note: "Defiende e4." },
            { san: "g6", note: "El Drag\xF3n: las negras preparan el fianchetto y la gran diagonal.", key: true },
            { san: "Be3", note: "El Ataque Yugoslavo: alfil a e3 y Qd2." },
            { san: "Bg7", note: "El alfil se instala en la gran diagonal, apuntando a d4 y b2." },
            { san: "f3", note: "Las blancas preparan Qd2, Bc4 y O-O-O." },
            { san: "O-O", note: "Las negras enrocan: el rey est\xE1 seguro en g8." },
            { san: "Qd2", note: "La dama se coloca en la columna d y prepara el enroque largo." },
            { san: "Nc6", note: "El caballo se desarrolla y presiona d4." },
            { san: "Bc4", note: "El alfil apunta a f7 y prepara la tormenta con h4-h5." },
            { san: "Bd7", note: "Las negras desarrollan y preparan ...Rc8." },
            { san: "O-O-O", note: "Enroques opuestos: las blancas atacan en el flanco de rey, las negras en el de dama.", key: true },
            { san: "Rc8", note: "La torre entra en la columna c: el contraataque negro ya tiene su eje." }
          ]
        },
        {
          id: "scheveningen",
          name: "Variante Scheveningen",
          eco: "B80",
          difficulty: 2,
          idea: "La Scheveningen es la Siciliana flexible: las negras juegan ...e6 y ...Be7, mantienen el centro y esperan el momento para ...b5 o ...d5. Es s\xF3lida y llena de recursos.",
          plan: "Las negras desarrollan ...Be7, ...O-O, ...Nc6 y ...Bd7, y buscan ...b5 o ...d5; las blancas atacan con f4, Be3 y Qd2.",
          finish: "Posici\xF3n Scheveningen: centro flexible, piezas negras bien colocadas y la tensi\xF3n entre el ataque blanco en el flanco de rey y el contrajuego negro en el de dama.",
          line: [
            { san: "e4", note: "Centro." },
            { san: "c5", note: "La Siciliana." },
            { san: "Nf3", note: "Prepara d4." },
            { san: "d6", note: "Controla e5." },
            { san: "d4", note: "Abre el centro." },
            { san: "cxd4", note: "Cambio." },
            { san: "Nxd4", note: "Recaptura." },
            { san: "Nf6", note: "Desarrollo." },
            { san: "Nc3", note: "Defiende e4." },
            { san: "e6", note: "La Scheveningen: las negras construyen un centro flexible y preparan ...Be7.", key: true },
            { san: "Be2", note: "Desarrollo s\xF3lido, preparando el enroque." },
            { san: "Be7", note: "El alfil se coloca en la diagonal defensiva." },
            { san: "O-O", note: "Las blancas enrocan." },
            { san: "O-O", note: "Las negras tambi\xE9n: el rey est\xE1 seguro." },
            { san: "f4", note: "Las blancas ganan espacio y preparan el ataque con e5 o f5." },
            { san: "Nc6", note: "El caballo se desarrolla y presiona d4/e5." },
            { san: "Be3", note: "El alfil se suma al control del centro." },
            { san: "Bd7", note: "Las negras desarrollan y preparan ...b5 o ...Rc8." },
            { san: "Qd2", note: "La dama se coloca en d2 y conecta las torres." },
            { san: "a6", note: "Prepara ...b5: el contrajuego negro en el flanco de dama ya tiene su primer paso." }
          ]
        },
        {
          id: "sveshnikov",
          name: "Variante Sveshnikov",
          eco: "B33",
          difficulty: 3,
          idea: "La Sveshnikov es la Siciliana moderna: las negras juegan ...e5 y aceptan un agujero en d5 a cambio de actividad y de la pareja de alfiles. La lucha es t\xE1ctica y concreta.",
          plan: "Las negras buscan ...d6, ...b5 y ...f5, con el alfil de g7 o la columna f; las blancas presionan d5 y buscan el caballo fuerte en d5.",
          finish: "Posici\xF3n Sveshnikov: las negras tienen un pe\xF3n de m\xE1s en el centro y la pareja de alfiles, pero un agujero en d5. Las blancas deben demostrar que el caballo en d5 vale m\xE1s.",
          line: [
            { san: "e4", note: "Centro." },
            { san: "c5", note: "La Siciliana." },
            { san: "Nf3", note: "Prepara d4." },
            { san: "Nc6", note: "Desarrollo y control de d4." },
            { san: "d4", note: "Las blancas abren el centro." },
            { san: "cxd4", note: "Cambio." },
            { san: "Nxd4", note: "Recaptura." },
            { san: "Nf6", note: "Desarrollo." },
            { san: "Nc3", note: "Defiende e4." },
            { san: "e5", note: "\xA1La Sveshnikov! Las negras expulsan al caballo y aceptan el agujero en d5.", key: true, circles: ["d5"] },
            { san: "Ndb5", note: "El caballo se retira a b5, desde donde presiona d6 y c7.", key: true },
            { san: "d6", note: "Las negras consolidan y atacan el caballo." },
            { san: "Bg5", note: "El alfil se desarrolla y presiona la defensa del caballo de f6." },
            { san: "a6", note: "Las negras expulsan al caballo de b5 y ganan espacio." },
            { san: "Na3", note: "El caballo se retira a a3; desde all\xED puede ir a c4 o b1." },
            { san: "b5", note: "Las negras expanden el flanco de dama." },
            { san: "Bxf6", note: "Las blancas cambian el alfil por el caballo para da\xF1ar la estructura negra." },
            { san: "gxf6", note: "Recaptura con el pe\xF3n de g: las negras aceptan peones doblados y la columna g semiabierta." },
            { san: "Nd5", note: "El caballo se instala en el agujero de d5: la casilla clave de toda la variante.", key: true },
            { san: "f5", note: "Las negras atacan e4 y abren la columna f para su ataque. La posici\xF3n es muy din\xE1mica." }
          ]
        }
      ]
    },
    /* ========================================================== */
    {
      id: "francesa",
      name: "Defensa Francesa",
      eco: "C00-C19",
      family: "semiabiertas",
      side: "black",
      tagline: "La fortaleza del centro: ...e6, ...d5 y el contraataque a la cadena de peones.",
      intro: "La Francesa es la defensa s\xF3lida y contragolpeadora por excelencia. Las negras cierran el centro con ...e6 y ...d5, atacan la base de la cadena blanca con ...c5 y eligen entre sistemas agresivos como la Winawer o posicionales como la Tarrasch.",
      keyIdea: "La cadena de peones manda: las negras presionan d4 con ...c5 y ...Nc6, y buscan cambiar el alfil malo de c8. Las blancas intentan romper con e5 o cambiar en d5.",
      plans: [
        "Presionar d4 con ...c5 y ...Nc6.",
        "Desarrollar el alfil de c8 antes de cerrarlo con ...e6.",
        "Elegir entre la Winawer agresiva, la Cl\xE1sica o la flexible Tarrasch."
      ],
      structure: "Peones negros e6/d5; pe\xF3n blanco e5 (Avance) o centro tenso con e4/d4; la casilla d4 es el objetivo negro.",
      variations: [
        {
          id: "clasica",
          name: "Variante Cl\xE1sica",
          eco: "C11",
          difficulty: 2,
          idea: "La Cl\xE1sica es la Francesa de manual: ...Nf6, e5, ...Nfd7, f4 y ...c5. Las negras atacan la cadena blanca y las blancas buscan el ataque en el flanco de rey con O-O-O.",
          plan: "Las negras cambian en d4 y presionan con ...Bc5 y ...Qc7; las blancas juegan f4, Be3 y Qd2, y enrocan largo.",
          finish: "Posici\xF3n cl\xE1sica de la Francesa: cadena blanca e5/d4 contra d5/e6, enroques opuestos y una carrera entre el ataque blanco en el flanco de rey y el contrajuego negro en el centro.",
          line: [
            { san: "e4", note: "Centro." },
            { san: "e6", note: "La Francesa: las negras cierran la diagonal del alfil de c8 y preparan ...d5.", key: true },
            { san: "d4", note: "Las blancas construyen el centro." },
            { san: "d5", note: "Las negras atacan e4 y ocupan el centro." },
            { san: "Nc3", note: "Defiende e4." },
            { san: "Nf6", note: "Desarrollo y presi\xF3n sobre e4." },
            { san: "e5", note: "La variante Steinitz: las blancas cierran el centro y ganan espacio.", key: true },
            { san: "Nfd7", note: "El caballo se retira a d7 para atacar e5 con ...c5." },
            { san: "f4", note: "Las blancas defienden e5 y preparan el ataque con Nf3 y Be3." },
            { san: "c5", note: "El golpe tem\xE1tico: las negras atacan la base d4.", key: true, arrows: [["c5", "d4"]] },
            { san: "Nf3", note: "Desarrolla y defiende d4." },
            { san: "Nc6", note: "El caballo presiona d4." },
            { san: "Be3", note: "El alfil se desarrolla y defiende d4." },
            { san: "cxd4", note: "Las negras cambian para abrir la columna c." },
            { san: "Nxd4", note: "Recaptura con el caballo." },
            { san: "Bc5", note: "El alfil se coloca en la diagonal de f2 y ataca el caballo." },
            { san: "Qd2", note: "La dama se coloca en d2 y prepara el enroque largo." },
            { san: "O-O", note: "Las negras enrocan y ponen el rey a salvo." },
            { san: "O-O-O", note: "Enroques opuestos: las blancas atacan en el flanco de rey, las negras en el centro.", key: true },
            { san: "Qc7", note: "La dama se coloca en c7, conecta las torres y presiona la columna c. La carrera de ataques est\xE1 servida." }
          ]
        },
        {
          id: "winawer",
          name: "Variante Winawer",
          eco: "C18",
          difficulty: 3,
          idea: "La Winawer es la Francesa m\xE1s agresiva: ...Bb4 clava el caballo, las negras aceptan peones doblados y buscan contrajuego con ...c5 y ...Ne7. El pe\xF3n envenenado de g7 es el tema estrella.",
          plan: "Las negras atacan el centro con ...c5, desarrollan el caballo por e7 y buscan ...Qc7 o ...Qa5; las blancas atacan con Qg4 y Qxg7.",
          finish: "Posici\xF3n Winawer: las negras tienen peones doblados en c pero una pareja de alfiles activa y contrajuego; las blancas han ganado el pe\xF3n de g7 pero el rey negro a\xFAn no est\xE1 a salvo.",
          line: [
            { san: "e4", note: "Centro." },
            { san: "e6", note: "La Francesa." },
            { san: "d4", note: "Centro." },
            { san: "d5", note: "Presi\xF3n sobre e4." },
            { san: "Nc3", note: "Defiende e4." },
            { san: "Bb4", note: "\xA1La Winawer! El alfil clava el caballo y presiona e4.", key: true },
            { san: "e5", note: "Las blancas cierran el centro y ganan espacio." },
            { san: "c5", note: "El golpe a d4: la lucha vuelve al centro." },
            { san: "a3", note: "Las blancas atacan el alfil y buscan liberar el caballo." },
            { san: "Bxc3+", note: "Las negras cambian y da\xF1an la estructura blanca: peones doblados en c." },
            { san: "bxc3", note: "Recaptura obligada." },
            { san: "Ne7", note: "El caballo se desarrolla por e7, evitando bloquear el alfil de c8." },
            { san: "Qg4", note: "La dama ataca g7: el tema del pe\xF3n envenenado.", key: true, arrows: [["g4", "g7"]] },
            { san: "Qc7", note: "Las negras defienden c3? No: la dama controla c5 y e5 y prepara ...Nbc6." },
            { san: "Qxg7", note: "Las blancas capturan el pe\xF3n y atacan h7.", key: true },
            { san: "Rg8", note: "La torre ataca la dama y defiende la columna g." },
            { san: "Qxh7", note: "La dama captura otro pe\xF3n, pero queda lejos de casa." },
            { san: "cxd4", note: "Las negras abren el centro y atacan d4/e5: el contrajuego es m\xE1s importante que el material." },
            { san: "Ne2", note: "El caballo de g1 entra en juego y defiende d4. La posici\xF3n sigue siendo muy aguda." },
            { san: "Nbc6", note: "El caballo de b8 se desarrolla y presiona d4/e5. Las negras tienen contrajuego suficiente por el material." }
          ]
        },
        {
          id: "tarrasch",
          name: "Variante Tarrasch",
          eco: "C05",
          difficulty: 2,
          idea: "La Tarrasch es la Francesa flexible: las blancas desarrollan el caballo por d2 y aceptan un centro m\xE1s modesto; las negras buscan ...c5 y el cambio en d5 sin debilidades.",
          plan: "Las blancas juegan exd5, Ngf3, Bb5 y enrocan; las negras recapturan con ...exd5, desarrollan ...Nc6, ...Bd6 y ...Ne7.",
          finish: "Posici\xF3n Tarrasch: centro sim\xE9trico, piezas activas y un equilibrio s\xF3lido. Las negras han evitado los peones doblados y las blancas tienen una posici\xF3n c\xF3moda pero sin ventaja.",
          line: [
            { san: "e4", note: "Centro." },
            { san: "e6", note: "La Francesa." },
            { san: "d4", note: "Centro." },
            { san: "d5", note: "Presi\xF3n." },
            { san: "Nd2", note: "La Tarrasch: el caballo sale por d2 para no bloquear el pe\xF3n c.", key: true },
            { san: "c5", note: "El golpe a d4." },
            { san: "exd5", note: "Las blancas cambian y abren la columna e." },
            { san: "exd5", note: "Recaptura con el pe\xF3n de e: centro sim\xE9trico." },
            { san: "Ngf3", note: "El otro caballo se desarrolla y controla e5." },
            { san: "Nc6", note: "Desarrollo y presi\xF3n sobre d4." },
            { san: "Bb5", note: "El alfil presiona c6 y el centro." },
            { san: "Bd6", note: "El alfil se desarrolla y apunta a h2." },
            { san: "dxc5", note: "Las blancas capturan y buscan simplificar." },
            { san: "Bxc5", note: "Recaptura con el alfil, que queda activo en la diagonal." },
            { san: "O-O", note: "Las blancas enrocan." },
            { san: "Ne7", note: "El caballo de g8 se desarrolla y defiende c6/d5." },
            { san: "Nb3", note: "El caballo de d2 se retira y ataca el alfil de c5." },
            { san: "Bd6", note: "El alfil se retira a d6: la posici\xF3n es equilibrada y las piezas negras est\xE1n c\xF3modas." }
          ]
        },
        {
          id: "avance",
          name: "Variante Avance",
          eco: "C02",
          difficulty: 2,
          idea: "La Avance es la Francesa de espacio: las blancas juegan e5 y construyen una cadena con d4; las negras atacan la base con ...c5, ...Qb6 y ...Nc6, y buscan el contrajuego en el flanco de dama.",
          plan: "Las negras presionan d4 con ...Qb6 y ...Nc6, desarrollan el caballo por h6-f5 y buscan ...cxd4; las blancas defienden con c3, Nf3, a3 y b4.",
          finish: "Posici\xF3n de la Avance: cadena blanca e5/d4 contra d5/e6, espacio blanco en el flanco de rey y contrajuego negro en el flanco de dama. La partida gira en torno a la base d4.",
          line: [
            { san: "e4", note: "Centro." },
            { san: "e6", note: "La Francesa." },
            { san: "d4", note: "Centro." },
            { san: "d5", note: "Presi\xF3n." },
            { san: "e5", note: "La Avance: las blancas cierran el centro y ganan espacio.", key: true },
            { san: "c5", note: "El golpe a la base d4.", key: true, arrows: [["c5", "d4"]] },
            { san: "c3", note: "Las blancas defienden d4 y preparan b4." },
            { san: "Nc6", note: "El caballo presiona d4." },
            { san: "Nf3", note: "Desarrolla y defiende d4." },
            { san: "Qb6", note: "La dama ataca d4 y b2: el tema principal de la Avance.", key: true, arrows: [["b6", "d4"]] },
            { san: "a3", note: "Las blancas preparan b4 y defienden el alfil de c1." },
            { san: "Nh6", note: "El caballo de g8 busca f5, una casilla ideal contra el centro blanco." },
            { san: "b4", note: "Las blancas expanden el flanco de dama y atacan c5." },
            { san: "cxd4", note: "Las negras cambian para abrir la columna c." },
            { san: "cxd4", note: "Recaptura: el centro blanco sigue siendo fuerte." },
            { san: "Nf5", note: "El caballo se instala en f5 y ataca d4/e3." },
            { san: "Bb2", note: "El alfil se desarrolla y presiona la gran diagonal." },
            { san: "Be7", note: "Las negras completan el desarrollo y preparan el enroque. La lucha por d4 contin\xFAa." }
          ]
        }
      ]
    },
    /* ========================================================== */
    {
      id: "caro-kann",
      name: "Defensa Caro-Kann",
      eco: "B10-B19",
      family: "semiabiertas",
      side: "black",
      tagline: "La solidez hecha defensa: ...c6, ...d5 y el alfil de c8 al ataque.",
      intro: "La Caro-Kann es la respuesta s\xF3lida y armoniosa a 1.e4. Las negras juegan ...c6 y ...d5 sin cerrar el alfil de c8, lo desarrollan a f5 y buscan un final c\xF3modo. Menos agresiva que la Siciliana, pero muy dif\xEDcil de romper.",
      keyIdea: "La Caro-Kann cambia en e4 y desarrolla el alfil de c8 antes de ...e6. Las negras aceptan un centro m\xE1s pasivo a cambio de una estructura sana y un desarrollo sin problemas.",
      plans: [
        "Desarrollar el alfil a f5 o g6 antes de ...e6.",
        "Cambiar en e4 y presionar con ...Nf6.",
        "En la Avance, atacar la base e5 con ...c5."
      ],
      structure: "Peones negros c6/d5/e6; alfil de c8 activo; las blancas con e4/e5 y mayor\xEDa central. La casilla e4 es el objetivo negro.",
      variations: [
        {
          id: "clasica",
          name: "Variante Cl\xE1sica",
          eco: "B18",
          difficulty: 2,
          idea: "La Cl\xE1sica es la Caro-Kann de desarrollo natural: ...dxe4, ...Bf5, ...Bg6 y ...e6. Las negras colocan el alfil fuera de la cadena y buscan un final s\xF3lido.",
          plan: "Las negras cambian en e4, desarrollan ...Nd7 y ...e6, y buscan ...Nf6 o ...c5; las blancas ganan espacio con h4-h5 y buscan el ataque.",
          finish: "Posici\xF3n cl\xE1sica de la Caro-Kann: el alfil negro est\xE1 activo en h7, el centro est\xE1 equilibrado y las negras tienen una estructura sana. Las blancas tienen m\xE1s espacio, pero no debilidades que atacar.",
          line: [
            { san: "e4", note: "Centro." },
            { san: "c6", note: "La Caro-Kann: las negras preparan ...d5 sin cerrar el alfil de c8.", key: true },
            { san: "d4", note: "Las blancas construyen el centro." },
            { san: "d5", note: "Las negras atacan e4." },
            { san: "Nc3", note: "Defiende e4." },
            { san: "dxe4", note: "Cambio en el centro." },
            { san: "Nxe4", note: "Recaptura con el caballo." },
            { san: "Bf5", note: "La clave de la Caro-Kann: el alfil sale antes de ...e6 y queda activo.", key: true, arrows: [["c8", "f5"]] },
            { san: "Ng3", note: "El caballo ataca el alfil." },
            { san: "Bg6", note: "El alfil se retira a g6, conservando la diagonal." },
            { san: "h4", note: "Las blancas ganan espacio y preparan h5 para expulsar al alfil." },
            { san: "h6", note: "Las negras frenan h5 y dan una casilla de retirada al alfil." },
            { san: "Nf3", note: "Desarrollo y control de e5." },
            { san: "Nd7", note: "El caballo se desarrolla y prepara ...Ngf6 o ...c5." },
            { san: "h5", note: "Las blancas ganan m\xE1s espacio." },
            { san: "Bh7", note: "El alfil se retira a h7; desde all\xED sigue defendiendo g6 y f5." },
            { san: "Bd3", note: "Las blancas desarrollan y ofrecen el cambio de alfiles." },
            { san: "Bxd3", note: "Las negras cambian el alfil activo por el alfil blanco." },
            { san: "Qxd3", note: "Recaptura con la dama, que queda activa en d3." },
            { san: "e6", note: "Las negras consolidan el centro y completan el desarrollo. Posici\xF3n s\xF3lida y equilibrada." }
          ]
        },
        {
          id: "avance",
          name: "Variante Avance",
          eco: "B12",
          difficulty: 2,
          idea: "En la Avance, las blancas cierran el centro con e5 y las negras desarrollan ...Bf5 y atacan la base con ...c5. Es la Caro-Kann m\xE1s espacial y estrat\xE9gica.",
          plan: "Las negras juegan ...Bf5, ...e6, ...c5 y ...Nc6, presionando d4/e5; las blancas defienden con Nf3, Be2 y Be3, y buscan el ataque en el flanco de rey.",
          finish: "Posici\xF3n de la Avance: cadena blanca e5/d4 contra la cadena negra d5/e6, con el alfil de f5 activo y la ruptura ...c5 como tema central.",
          line: [
            { san: "e4", note: "Centro." },
            { san: "c6", note: "La Caro-Kann." },
            { san: "d4", note: "Centro." },
            { san: "d5", note: "Presi\xF3n." },
            { san: "e5", note: "La Avance: las blancas cierran el centro y ganan espacio.", key: true },
            { san: "Bf5", note: "El alfil sale a f5: la jugada clave de la Caro-Kann Avance.", key: true },
            { san: "Nf3", note: "Desarrollo y control de e5." },
            { san: "e6", note: "Las negras consolidan d5 y abren el alfil de f8." },
            { san: "Be2", note: "Las blancas desarrollan y preparan el enroque." },
            { san: "c5", note: "El golpe tem\xE1tico: las negras atacan la base d4.", key: true, arrows: [["c5", "d4"]] },
            { san: "Be3", note: "El alfil defiende d4 y se desarrolla." },
            { san: "cxd4", note: "Cambio para abrir la columna c." },
            { san: "Nxd4", note: "Recaptura con el caballo." },
            { san: "Ne7", note: "El caballo de g8 se desarrolla y controla c6/d5/f5." },
            { san: "O-O", note: "Las blancas enrocan." },
            { san: "Nbc6", note: "El caballo de b8 entra en juego y presiona d4." },
            { san: "Nc3", note: "El caballo de b1 se desarrolla y defiende d5/e4." },
            { san: "Nxd4", note: "Las negras cambian en d4 para simplificar." },
            { san: "Bxd4", note: "Recaptura con el alfil: la posici\xF3n es equilibrada, con un centro bloqueado y piezas activas." },
            { san: "Nc6", note: "El caballo se desarrolla en c6 y presiona d4/e5: las negras buscan activar sus piezas antes de ...Be7 y ...O-O." }
          ]
        },
        {
          id: "cambio",
          name: "Variante del Cambio",
          eco: "B13",
          difficulty: 1,
          idea: "La Variante del Cambio es la m\xE1s sencilla: las blancas cambian en d5 y las negras recapturan con ...cxd5. La posici\xF3n es sim\xE9trica, pero las negras tienen un plan claro con ...Nc6, ...Nf6 y ...Bg4.",
          plan: "Las negras desarrollan ...Nc6, ...Nf6, ...Bg4 y ...e6; las blancas juegan Bd3, c3, Bf4 y Qb3, buscando activar las piezas.",
          finish: "Posici\xF3n del Cambio: estructura sim\xE9trica, centro abierto y un juego de piezas puras. Las negras no tienen problemas y pueden igualar con desarrollo natural.",
          line: [
            { san: "e4", note: "Centro." },
            { san: "c6", note: "La Caro-Kann." },
            { san: "d4", note: "Centro." },
            { san: "d5", note: "Presi\xF3n." },
            { san: "exd5", note: "El Cambio: las blancas cambian en d5." },
            { san: "cxd5", note: "Recaptura con el pe\xF3n de c: estructura sim\xE9trica." },
            { san: "Bd3", note: "El alfil se desarrolla y apunta a h7." },
            { san: "Nc6", note: "Desarrollo y control del centro." },
            { san: "c3", note: "Las blancas sostienen d4 y preparan Bf4." },
            { san: "Nf6", note: "Desarrollo y presi\xF3n sobre e4/d5." },
            { san: "Bf4", note: "El alfil se activa en la diagonal de c1." },
            { san: "Bg4", note: "Las negras desarrollan el alfil y presionan d4/f3." },
            { san: "Qb3", note: "La dama ataca b7 y presiona d5: la jugada t\xEDpica." },
            { san: "Qd7", note: "Las negras defienden b7 y conectan las piezas." },
            { san: "Nd2", note: "El caballo de b1 se desarrolla." },
            { san: "e6", note: "Las negras consolidan el centro." },
            { san: "Ngf3", note: "El otro caballo entra en juego." },
            { san: "Bd6", note: "Las negras desarrollan el alfil y buscan el cambio de alfiles. Posici\xF3n c\xF3moda." }
          ]
        },
        {
          id: "panov",
          name: "Ataque Panov",
          eco: "B13",
          difficulty: 2,
          idea: "El Panov es la Caro-Kann del pe\xF3n aislado: las blancas juegan c4 y transforman la estructura en un centro m\xF3vil. Las negras aceptan un pe\xF3n aislado a cambio de actividad.",
          plan: "Las negras cambian en d5, desarrollan ...Nf6, ...e6 y ...Be7, y presionan el pe\xF3n aislado; las blancas buscan la ruptura central y el ataque con piezas.",
          finish: "Posici\xF3n del Panov: las blancas tienen un centro m\xF3vil y m\xE1s espacio; las negras, un pe\xF3n aislado en d5 pero piezas activas y casillas fuertes. Un duelo cl\xE1sico de estructura contra actividad.",
          line: [
            { san: "e4", note: "Centro." },
            { san: "c6", note: "La Caro-Kann." },
            { san: "d4", note: "Centro." },
            { san: "d5", note: "Presi\xF3n." },
            { san: "exd5", note: "Cambio." },
            { san: "cxd5", note: "Recaptura." },
            { san: "c4", note: "\xA1El Panov! Las blancas atacan d5 y crean un centro m\xF3vil.", key: true, arrows: [["c4", "d5"]] },
            { san: "Nf6", note: "Desarrollo y control de e4." },
            { san: "Nc3", note: "Defiende e4 y presiona d5." },
            { san: "e6", note: "Las negras consolidan d5 y abren el alfil de f8." },
            { san: "Nf3", note: "Desarrollo." },
            { san: "Be7", note: "El alfil se desarrolla y prepara el enroque." },
            { san: "cxd5", note: "Las blancas cambian y dejan un pe\xF3n aislado en d5." },
            { san: "Nxd5", note: "Recaptura con el caballo; el pe\xF3n aislado se convierte en una pieza activa." },
            { san: "Bd3", note: "El alfil se desarrolla y apunta a h7." },
            { san: "Nc6", note: "El caballo de b8 se desarrolla y presiona d4." },
            { san: "O-O", note: "Las blancas enrocan." },
            { san: "O-O", note: "Las negras enrocan. La posici\xF3n es din\xE1mica y equilibrada." }
          ]
        }
      ]
    },
    /* ========================================================== */
    {
      id: "gambito-dama",
      name: "Gambito de Dama",
      eco: "D06-D69",
      family: "cerradas",
      side: "white",
      tagline: "El cl\xE1sico de 1.d4: el pe\xF3n c4, el centro y la lucha por la iniciativa.",
      intro: "El Gambito de Dama no es un gambito real: las blancas ofrecen el pe\xF3n c4 para dominar el centro y recuperarlo con e3 y Bxc4. Es la apertura cerrada m\xE1s importante y la base de casi todo el ajedrez de 1.d4.",
      keyIdea: "El control del centro con d4/c4 y el desarrollo armonioso. Las negras eligen entre mantener el pe\xF3n con ...e6/...c6 (Eslava), devolverlo (Ortodoxa) o aceptarlo (QGA).",
      plans: [
        "Recuperar c4 con Bxc4 y jugar e3/e4 con calma.",
        "Desarrollar Bg5, Nf3, Nc3 y enrocar.",
        "Presionar d5 y el flanco de dama con Rc1 y Ne5."
      ],
      structure: "Peones blancos d4/c4; negras d5/e6 o d5/c6; la tensi\xF3n en c4/d5 define el sistema.",
      variations: [
        {
          id: "ortodoxa",
          name: "Defensa Ortodoxa",
          eco: "D37",
          difficulty: 2,
          idea: "La Ortodoxa es el Gambito de Dama de manual: ...e6, ...Be7, ...O-O y ...Nbd7. Las negras sostienen d5 y las blancas desarrollan con Bg5, e3, Bd3 y Rc1.",
          plan: "Las blancas presionan d5 con Rc1 y buscan el cambio en c4/d5; las negras se liberan con ...c6, ...dxc4 y ...Nd5.",
          finish: "Posici\xF3n ortodoxa: centro sim\xE9trico, piezas desarrolladas y una lucha lenta por la columna c. Las negras han igualado sin dificultades; las blancas mantienen una peque\xF1a iniciativa.",
          line: [
            { san: "d4", note: "Las blancas ocupan el centro." },
            { san: "d5", note: "Las negras responden sim\xE9tricamente." },
            { san: "c4", note: "El Gambito de Dama: las blancas atacan d5 y ofrecen el pe\xF3n c.", key: true, arrows: [["c4", "d5"]] },
            { san: "e6", note: "Las negras sostienen d5 y abren el alfil de f8." },
            { san: "Nc3", note: "Desarrollo y presi\xF3n sobre d5." },
            { san: "Nf6", note: "Desarrollo y control de e4." },
            { san: "Bg5", note: "El alfil clava el caballo y presiona la defensa de d5." },
            { san: "Be7", note: "Las negras rompen la clavada y preparan el enroque." },
            { san: "e3", note: "Las blancas consolidan el centro y abren el alfil de f1." },
            { san: "O-O", note: "Las negras enrocan." },
            { san: "Nf3", note: "Desarrollo completo." },
            { san: "Nbd7", note: "El caballo defiende d5 y prepara ...c6 o ...Ne4." },
            { san: "Rc1", note: "La torre presiona la columna c y apoya el avance c4." },
            { san: "c6", note: "Las negras consolidan d5 y preparan ...dxc4." },
            { san: "Bd3", note: "Las blancas desarrollan y apuntan a h7." },
            { san: "dxc4", note: "Las negras cambian en c4 para liberar la posici\xF3n." },
            { san: "Bxc4", note: "Recaptura con el alfil: el centro blanco queda amplio." },
            { san: "Nd5", note: "El caballo se centraliza y busca el cambio de alfiles." },
            { san: "Bxe7", note: "Las blancas cambian el alfil oscuro." },
            { san: "Qxe7", note: "Recaptura con la dama. La posici\xF3n es equilibrada y las piezas negras est\xE1n c\xF3modas." }
          ]
        },
        {
          id: "eslava",
          name: "Defensa Eslava",
          eco: "D15",
          difficulty: 2,
          idea: "La Eslava es la respuesta m\xE1s s\xF3lida: ...c6 sostiene d5 y deja abierta la diagonal del alfil de c8. Las negras desarrollan ...Bf5 y aceptan ...dxc4 con una estructura sana.",
          plan: "Las negras juegan ...Bf5, ...e6, ...Nbd7 y ...Bb4, presionando c3/e4; las blancas recuperan c4 con Bxc4 y buscan el centro con e4.",
          finish: "Posici\xF3n eslava: las negras tienen una estructura de peones ideal y el alfil de f5 activo; las blancas han recuperado c4 y buscan la ruptura e4. Equilibrio din\xE1mico.",
          line: [
            { san: "d4", note: "Centro." },
            { san: "d5", note: "Simetr\xEDa." },
            { san: "c4", note: "El Gambito de Dama." },
            { san: "c6", note: "La Eslava: las negras sostienen d5 con el pe\xF3n de c y dejan libre el alfil de c8.", key: true },
            { san: "Nf3", note: "Desarrollo y control de e5." },
            { san: "Nf6", note: "Desarrollo." },
            { san: "Nc3", note: "Presi\xF3n sobre d5." },
            { san: "dxc4", note: "Las negras aceptan el pe\xF3n c4; es la l\xEDnea principal de la Eslava." },
            { san: "a4", note: "Las blancas impiden ...b5 y preparan recuperar c4 con el alfil.", key: true },
            { san: "Bf5", note: "El alfil sale a f5, la jugada que define la Eslava." },
            { san: "e3", note: "Las blancas abren el alfil de f1 y preparan Bxc4." },
            { san: "e6", note: "Las negras consolidan d5." },
            { san: "Bxc4", note: "Recaptura del pe\xF3n: el alfil queda activo en la diagonal." },
            { san: "Bb4", note: "El alfil presiona c3 y busca el cambio." },
            { san: "O-O", note: "Las blancas enrocan." },
            { san: "Nbd7", note: "El caballo se desarrolla y prepara ...Ne4 o ...c5." },
            { san: "Qe2", note: "La dama se coloca en e2 y conecta las torres." },
            { san: "Bg6", note: "El alfil se retira a g6, conservando la diagonal y la presi\xF3n sobre e4. Posici\xF3n s\xF3lida." }
          ]
        },
        {
          id: "semieslava",
          name: "Semieslava (Mosc\xFA)",
          eco: "D43",
          difficulty: 3,
          idea: "La Semieslava combina ...c6 y ...e6: las negras sostienen d5 con ambos peones y aceptan ...dxc4. La variante de Mosc\xFA con Bg5 y e4 es la l\xEDnea m\xE1s aguda.",
          plan: "Las negras juegan ...h6, ...dxc4 y ...g5 para expulsar el alfil, y desarrollan ...Bb7; las blancas buscan e4 y la iniciativa central.",
          finish: "Posici\xF3n de la Semieslava de Mosc\xFA: las negras han ganado espacio en el flanco de dama con ...b5 y el alfil de b7; las blancas tienen el centro y la iniciativa. Una lucha muy rica.",
          line: [
            { san: "d4", note: "Centro." },
            { san: "d5", note: "Simetr\xEDa." },
            { san: "c4", note: "El Gambito de Dama." },
            { san: "c6", note: "La Eslava." },
            { san: "Nf3", note: "Desarrollo." },
            { san: "Nf6", note: "Desarrollo." },
            { san: "Nc3", note: "Presi\xF3n sobre d5." },
            { san: "e6", note: "La Semieslava: las negras sostienen d5 con c6 y e6.", key: true },
            { san: "Bg5", note: "La variante de Mosc\xFA: el alfil presiona la defensa de d5." },
            { san: "h6", note: "Las negras atacan el alfil y preparan ...g5." },
            { san: "Bh4", note: "El alfil se retira a h4, manteniendo la clavada." },
            { san: "dxc4", note: "Las negras capturan c4 y abren la posici\xF3n." },
            { san: "e4", note: "\xA1La Mosc\xFA! Las blancas construyen un centro amplio y amenazan e5.", key: true },
            { san: "g5", note: "Las negras expulsan el alfil y ganan espacio en el flanco de rey." },
            { san: "Bg3", note: "El alfil se retira a g3, desde donde defiende e5." },
            { san: "b5", note: "Las negras expanden el flanco de dama y defienden c4." },
            { san: "Be2", note: "Las blancas desarrollan y preparan el enroque." },
            { san: "Bb7", note: "El alfil se desarrolla en la gran diagonal. La lucha por el centro y el flanco de dama est\xE1 servida." }
          ]
        },
        {
          id: "aceptado",
          name: "Gambito de Dama Aceptado",
          eco: "D20",
          difficulty: 2,
          idea: "En el Aceptado, las negras toman c4 y permiten que las blancas recuperen el pe\xF3n con Bxc4. La partida se convierte en un duelo de desarrollo y centro, normalmente con damas cambiadas.",
          plan: "Las negras juegan ...e6, ...c5 y ...a6, y buscan el cambio de damas; las blancas desarrollan con Nf3, e3, Bxc4 y O-O.",
          finish: "Posici\xF3n del Aceptado: damas cambiadas, centro sim\xE9trico y un final muy igualado. Las negras han cedido la iniciativa pero tienen una estructura sana y un juego c\xF3modo.",
          line: [
            { san: "d4", note: "Centro." },
            { san: "d5", note: "Simetr\xEDa." },
            { san: "c4", note: "El Gambito de Dama." },
            { san: "dxc4", note: "El Aceptado: las negras toman el pe\xF3n c4.", key: true },
            { san: "Nf3", note: "Desarrollo y control de e5." },
            { san: "Nf6", note: "Desarrollo." },
            { san: "e3", note: "Las blancas preparan Bxc4 y el centro." },
            { san: "e6", note: "Las negras consolidan y abren el alfil de f8." },
            { san: "Bxc4", note: "Recupera el pe\xF3n con un alfil activo." },
            { san: "c5", note: "Las negras atacan d4 y buscan el cambio de damas." },
            { san: "O-O", note: "Las blancas enrocan." },
            { san: "a6", note: "Las negras preparan ...b5 y ...Bb7." },
            { san: "dxc5", note: "Las blancas cambian en c5 para abrir la posici\xF3n." },
            { san: "Qxd1", note: "El cambio de damas: las negras buscan un final c\xF3modo.", key: true },
            { san: "Rxd1", note: "Recaptura con la torre, que queda activa en la columna d." },
            { san: "Bxc5", note: "Las negras recuperan el pe\xF3n con el alfil." },
            { san: "Nbd2", note: "El caballo se desarrolla y prepara Nb3 o e4." },
            { san: "Nbd7", note: "Las negras completan el desarrollo. El final es equilibrado y las tablas son un resultado probable." }
          ]
        }
      ]
    },
    /* ========================================================== */
    {
      id: "india-rey",
      name: "Defensa India de Rey",
      eco: "E60-E99",
      family: "cerradas",
      side: "black",
      tagline: "La hipermoderna: ceder el centro para volver a atacarlo con ...e5 y ...f5.",
      intro: "La India de Rey es la defensa hipermoderna por excelencia: las negras permiten que las blancas ocupen el centro y luego lo socavan con ...e5, ...c5 y ...f5. El alfil de g7 y el ataque al flanco de rey son sus armas.",
      keyIdea: "Las negras dejan que las blancas construyan un centro grande y luego lo atacan. El alfil de g7 presiona la gran diagonal y el avance ...f5 busca abrir la columna f contra el rey blanco.",
      plans: [
        "Jugar ...Bg7, ...d6 y ...O-O.",
        "Atacar el centro con ...e5 y ...c5.",
        "En la S\xE4misch, jugar ...e5 y ...c6 contra el centro blanco."
      ],
      structure: "Centro blanco e4/d4/c4; negras con peones d6/e5 o c5; el alfil de g7 presiona la gran diagonal.",
      variations: [
        {
          id: "clasica",
          name: "Variante Cl\xE1sica",
          eco: "E97",
          difficulty: 3,
          idea: "La Cl\xE1sica es la India de Rey de manual: ...e5, ...Nc6, d5, ...Ne7 y el plan ...f5 con ...Nd7. Las blancas buscan el ataque en el flanco de rey y las negras el contraataque central.",
          plan: "Las negras juegan ...Nd7, ...f5 y ...Rf7, y atacan con ...g5 o ...c5; las blancas cierran el centro con d5 y buscan el ataque con f3/g4.",
          finish: "Posici\xF3n cl\xE1sica de la India de Rey: centro cerrado, las blancas atacan en el flanco de rey y las negras contraatacan con ...f5 y ...c5. Una carrera de planes muy t\xEDpica.",
          line: [
            { san: "d4", note: "Centro." },
            { san: "Nf6", note: "La India de Rey: las negras controlan el centro a distancia.", key: true },
            { san: "c4", note: "Las blancas ampl\xEDan el centro." },
            { san: "g6", note: "Prepara el fianchetto del alfil." },
            { san: "Nc3", note: "Desarrollo." },
            { san: "Bg7", note: "El alfil se instala en la gran diagonal, el alma de la India de Rey.", key: true },
            { san: "e4", note: "Las blancas ocupan el centro." },
            { san: "d6", note: "Las negras preparan ...e5." },
            { san: "Nf3", note: "Desarrollo." },
            { san: "O-O", note: "Las negras enrocan." },
            { san: "Be2", note: "Desarrollo s\xF3lido." },
            { san: "e5", note: "El golpe central: las negras atacan d4 y abren la diagonal del alfil.", key: true, arrows: [["e5", "d4"]] },
            { san: "O-O", note: "Las blancas enrocan." },
            { san: "Nc6", note: "El caballo presiona d4." },
            { san: "d5", note: "Las blancas cierran el centro y ganan espacio.", key: true },
            { san: "Ne7", note: "El caballo se retira a e7 y prepara ...Nd7 y ...f5." },
            { san: "Ne1", note: "El caballo de f3 se retira a e1 y busca g3 o d3." },
            { san: "Nd7", note: "El caballo de f6 se retira a d7 y libera el avance ...f5.", key: true },
            { san: "f3", note: "Las blancas preparan g4 y el ataque." },
            { san: "f5", note: "El contraataque tem\xE1tico: las negras abren la columna f y atacan el centro blanco." }
          ]
        },
        {
          id: "samisch",
          name: "Variante S\xE4misch",
          eco: "E80",
          difficulty: 2,
          idea: "La S\xE4misch es la India de Rey agresiva: las blancas juegan f3, Be3 y Qd2, y enrocan largo. Las negras atacan el centro con ...e5 y ...c6, y buscan el contrajuego en el flanco de dama.",
          plan: "Las negras juegan ...e5, ...c6 y ...Nbd7, y atacan d5; las blancas buscan el ataque con g4/h4 y la ruptura c5.",
          finish: "Posici\xF3n S\xE4misch: centro cerrado, enroques opuestos y una carrera entre el ataque blanco con g4/h4 y el contrajuego negro con ...c6/...b5.",
          line: [
            { san: "d4", note: "Centro." },
            { san: "Nf6", note: "La India de Rey." },
            { san: "c4", note: "Centro." },
            { san: "g6", note: "Fianchetto." },
            { san: "Nc3", note: "Desarrollo." },
            { san: "Bg7", note: "El alfil en la gran diagonal." },
            { san: "e4", note: "Centro." },
            { san: "d6", note: "Prepara ...e5." },
            { san: "f3", note: "La S\xE4misch: las blancas defienden e4 y preparan Be3/Qd2, con enroque largo.", key: true },
            { san: "O-O", note: "Las negras enrocan." },
            { san: "Be3", note: "El alfil se desarrolla y controla d4." },
            { san: "e5", note: "El golpe central." },
            { san: "d5", note: "Las blancas cierran el centro y ganan espacio.", key: true },
            { san: "c6", note: "Las negras atacan d5 y buscan abrir la columna c.", key: true, arrows: [["c6", "d5"]] },
            { san: "Qd2", note: "La dama se coloca en d2 y prepara el enroque largo." },
            { san: "cxd5", note: "Las negras cambian en d5." },
            { san: "cxd5", note: "Recaptura: el centro blanco sigue siendo amplio." },
            { san: "Nbd7", note: "El caballo se desarrolla y prepara ...Nc5 o ...Ne8." },
            { san: "O-O-O", note: "Enroques opuestos: las blancas atacan en el flanco de rey, las negras en el de dama.", key: true },
            { san: "a6", note: "Las negras preparan ...b5 y el contrajuego en el flanco de dama. Cada bando ataca por su lado." }
          ]
        },
        {
          id: "cuatro-peones",
          name: "Ataque de los Cuatro Peones",
          eco: "E76",
          difficulty: 2,
          idea: "El Ataque de los Cuatro Peones es la India de Rey m\xE1s ambiciosa: las blancas juegan f4 y ocupan todo el centro. Las negras deben atacar la base con ...c5 y ...e6.",
          plan: "Las negras juegan ...c5, ...e6 y ...Re8, y presionan d5/e4; las blancas buscan e5 o f5 y el ataque en el flanco de rey.",
          finish: "Posici\xF3n de los Cuatro Peones: centro blanco enorme pero potencialmente sobrecargado; las negras atacan con ...c5 y ...exd5. La partida es una lucha directa entre espacio y estructura.",
          line: [
            { san: "d4", note: "Centro." },
            { san: "Nf6", note: "La India de Rey." },
            { san: "c4", note: "Centro." },
            { san: "g6", note: "Fianchetto." },
            { san: "Nc3", note: "Desarrollo." },
            { san: "Bg7", note: "El alfil en la gran diagonal." },
            { san: "e4", note: "Centro." },
            { san: "d6", note: "Prepara ...e5." },
            { san: "f4", note: "El Ataque de los Cuatro Peones: las blancas ocupan el centro con e4/d4/c4/f4.", key: true },
            { san: "O-O", note: "Las negras enrocan." },
            { san: "Nf3", note: "Desarrollo." },
            { san: "c5", note: "El golpe a d4: las negras atacan la base del centro blanco.", key: true, arrows: [["c5", "d4"]] },
            { san: "d5", note: "Las blancas cierran el centro y ganan espacio." },
            { san: "e6", note: "Las negras atacan d5 y abren la diagonal del alfil de f8." },
            { san: "Be2", note: "Las blancas desarrollan y preparan el enroque." },
            { san: "exd5", note: "Las negras cambian en d5." },
            { san: "exd5", note: "Recaptura: el centro blanco sigue siendo fuerte." },
            { san: "Re8", note: "La torre se activa en la columna e y presiona e4/d5." },
            { san: "O-O", note: "Las blancas enrocan. Las negras buscar\xE1n ...Bg4 o ...Nbd7 para presionar el centro." },
            { san: "Nbd7", note: "El caballo de b8 se desarrolla y presiona e5/d5. Las negras completan el plan contra el centro blanco." }
          ]
        },
        {
          id: "averbakh",
          name: "Variante Averbakh",
          eco: "E73",
          difficulty: 3,
          idea: "La Averbakh es la India de Rey con Bg5: las blancas desarrollan el alfil a g5 antes de ...e5 y buscan el control de d5 y el ataque con f3/O-O-O. Las negras responden con ...e5 y ...a5.",
          plan: "Las negras juegan ...e5, ...a5 y ...Na6, y buscan ...Nc5 o ...c6; las blancas cierran con d5 y enrocan largo.",
          finish: "Posici\xF3n Averbakh: centro cerrado, alfil blanco activo en g5 y enroques opuestos. Las negras tienen que encontrar el contrajuego con ...c6 o ...b5 antes de que el ataque blanco llegue.",
          line: [
            { san: "d4", note: "Centro." },
            { san: "Nf6", note: "La India de Rey." },
            { san: "c4", note: "Centro." },
            { san: "g6", note: "Fianchetto." },
            { san: "Nc3", note: "Desarrollo." },
            { san: "Bg7", note: "El alfil en la gran diagonal." },
            { san: "e4", note: "Centro." },
            { san: "d6", note: "Prepara ...e5." },
            { san: "Be2", note: "Desarrollo s\xF3lido." },
            { san: "O-O", note: "Las negras enrocan." },
            { san: "Bg5", note: "La Averbakh: el alfil se desarrolla antes de ...e5 y presiona d8/f6.", key: true },
            { san: "e5", note: "El golpe central." },
            { san: "d5", note: "Las blancas cierran el centro y ganan espacio." },
            { san: "a5", note: "Las negras impiden b4 y preparan ...Na6 o ...a4.", key: true },
            { san: "Qd2", note: "La dama se coloca en d2 y prepara el enroque largo." },
            { san: "Na6", note: "El caballo se desarrolla por a6 hacia c5." },
            { san: "f3", note: "Las blancas preparan g4 y el ataque." },
            { san: "Nc5", note: "El caballo se instala en c5 y presiona d3/e4." },
            { san: "O-O-O", note: "Enroques opuestos. La carrera entre el ataque blanco y el contrajuego negro es el coraz\xF3n de la variante.", key: true },
            { san: "Bd7", note: "Las negras desarrollan el alfil y preparan ...b5 o ...a4. El contrajuego en el flanco de dama ya est\xE1 en marcha." }
          ]
        }
      ]
    },
    /* ========================================================== */
    {
      id: "inglesa",
      name: "Apertura Inglesa",
      eco: "A10-A39",
      family: "flancos",
      side: "white",
      tagline: "La apertura de flanco m\xE1s flexible: 1.c4, el alfil en g2 y la presi\xF3n sobre d5.",
      intro: "La Inglesa evita las grandes teor\xEDas de 1.e4 y 1.d4 y traslada la lucha a un juego de maniobra. Las blancas presionan d5 desde el flanco con c4, Nc3 y el alfil de g2, y pueden transponer a sistemas sicilianos invertidos.",
      keyIdea: "El pe\xF3n c4 y el alfil de g2 atacan el centro desde el flanco. Las blancas buscan d4 en el momento justo; las negras eligen entre ...e5, ...c5 y ...d5.",
      plans: [
        "Fianchettar el alfil a g2 y enrocar corto.",
        "Presionar d5 con c4 y Nc3.",
        "Elegir entre d4, e3 y el juego en el flanco de dama."
      ],
      structure: "Pe\xF3n blanco c4; las negras suelen responder ...e5 o ...c5; el centro se define por los avances d4/d5 y el alfil de g2.",
      variations: [
        {
          id: "simetrica",
          name: "Sim\xE9trica (Cuatro Caballos)",
          eco: "A30",
          difficulty: 2,
          idea: "La l\xEDnea sim\xE9trica de la Inglesa: ambos bandos fianchettan, desarrollan los cuatro caballos y buscan la ruptura central con d4. Es una apertura de maniobra pura.",
          plan: "Las blancas presionan d5 con Bg2 y buscan d4; las negras responden ...cxd4 y ...d6, con un centro equilibrado y juego pieza a pieza.",
          finish: "Posici\xF3n sim\xE9trica y flexible: ambos alfiles apuntan al centro, las torres est\xE1n conectadas y la partida se decidir\xE1 por el plan en los flancos.",
          line: [
            { san: "c4", note: "Las blancas controlan d5 desde el flanco y evitan las grandes l\xEDneas de 1.e4 y 1.d4.", key: true, arrows: [["c4", "d5"]] },
            { san: "c5", note: "La sim\xE9trica: las negras replican con su propio pe\xF3n de c." },
            { san: "Nf3", note: "Desarrollo y control de d4/e5." },
            { san: "Nf6", note: "Desarrollo y control de e4/d5." },
            { san: "Nc3", note: "Presi\xF3n sobre d5 y desarrollo." },
            { san: "Nc6", note: "Las negras defienden d5 y desarrollan." },
            { san: "g3", note: "Prepara el fianchetto del alfil: la jugada que define la Inglesa.", key: true },
            { san: "g6", note: "Las negras tambi\xE9n fianchettan y copian el plan blanco." },
            { san: "Bg2", note: "El alfil controla la gran diagonal y presiona d5." },
            { san: "Bg7", note: "El alfil negro responde en la misma diagonal." },
            { san: "O-O", note: "Enroque: el rey blanco queda seguro." },
            { san: "O-O", note: "Las negras completan el desarrollo." },
            { san: "d4", note: "La ruptura central: las blancas abren la posici\xF3n en el momento justo.", key: true, arrows: [["d4", "c5"]] },
            { san: "cxd4", note: "Las negras cambian en d4 para liberar la posici\xF3n." },
            { san: "Nxd4", note: "Recaptura con el caballo, que queda activo en el centro." },
            { san: "Nxd4", note: "Las negras cambian el caballo de c6 por el de d4." },
            { san: "Qxd4", note: "La dama recupera y queda activa en el centro." },
            { san: "d6", note: "Consolida e5 y abre el alfil de c8. La posici\xF3n es equilibrada." }
          ]
        },
        {
          id: "reversa-siciliana",
          name: "Reversa Siciliana",
          eco: "A20",
          difficulty: 2,
          idea: "Las negras juegan ...e5 y convierten la Inglesa en una Siciliana con colores invertidos. La lucha gira en torno al avance ...e4 y la casilla d4.",
          plan: "Las negras ganan espacio con ...e4 y ...Re8; las blancas atacan e4 con f3 y buscan el contrajuego en el centro con d4.",
          finish: "Posici\xF3n de Siciliana invertida: las negras tienen espacio en el flanco de rey y las blancas buscan la ruptura central. Un duelo de planes muy rico.",
          line: [
            { san: "c4", note: "La Inglesa: control de d5 desde el flanco.", key: true },
            { san: "e5", note: "Las negras plantean una Siciliana invertida: ...e5 en lugar de ...c5." },
            { san: "Nc3", note: "Desarrollo y control de d5/e4." },
            { san: "Nf6", note: "Desarrollo y presi\xF3n sobre e4." },
            { san: "Nf3", note: "Desarrollo y control de e5." },
            { san: "Nc6", note: "Las negras desarrollan y presionan d4." },
            { san: "g3", note: "Fianchetto: el alfil ir\xE1 a g2.", key: true },
            { san: "Bb4", note: "El alfil sale a b4 para presionar c3/e4, como en la Nimzoindia.", arrows: [["b4", "c3"]] },
            { san: "Bg2", note: "El alfil se instala en la gran diagonal." },
            { san: "O-O", note: "Las negras enrocan y ponen el rey a salvo." },
            { san: "O-O", note: "Las blancas tambi\xE9n enrocan." },
            { san: "e4", note: "El pe\xF3n avanza y ataca el caballo de f3: las negras ganan espacio.", key: true, arrows: [["e4", "f3"]] },
            { san: "Ng5", note: "El caballo busca g5 para presionar e4 y f7.", key: true },
            { san: "Bxc3", note: "Las negras cambian el alfil por el caballo y da\xF1an la estructura blanca." },
            { san: "bxc3", note: "Recaptura: peones doblados, pero la columna b se abre." },
            { san: "Re8", note: "La torre se activa en la columna e y apoya el pe\xF3n de e4." },
            { san: "f3", note: "Las blancas atacan el pe\xF3n de e4 y buscan abrir la columna f.", key: true },
            { san: "exf3", note: "Las negras cambian y abren la posici\xF3n." },
            { san: "Nxf3", note: "Recaptura y desarrollo: el caballo vuelve a una casilla activa." },
            { san: "d5", note: "Las negras consolidan el centro y completan el plan." }
          ]
        },
        {
          id: "botvinnik",
          name: "Sistema Botvinnik",
          eco: "A26",
          difficulty: 3,
          idea: "El Sistema Botvinnik es una de las maniobras cl\xE1sicas contra la Inglesa: las negras juegan ...e4 y las blancas reagrupan el caballo con Nf3-e1, preparando d4 o f4.",
          plan: "Las blancas retiran el caballo a e1 y buscan d4; las negras cambian en c3 y juegan ...d5, con un centro s\xF3lido y el alfil de g7.",
          finish: "Posici\xF3n de maniobra: las blancas tienen peones doblados en c, pero conservan la pareja de alfiles y el control de d4. Las negras est\xE1n c\xF3modas con su centro.",
          line: [
            { san: "c4", note: "La Inglesa.", key: true },
            { san: "e5", note: "La reversa Siciliana." },
            { san: "Nc3", note: "Desarrollo." },
            { san: "Nf6", note: "Desarrollo." },
            { san: "g3", note: "Fianchetto.", key: true },
            { san: "Bb4", note: "El alfil presiona c3/e4." },
            { san: "Bg2", note: "El alfil en la gran diagonal." },
            { san: "O-O", note: "Las negras enrocan." },
            { san: "Nf3", note: "Desarrollo." },
            { san: "Re8", note: "La torre apoya el avance ...e4." },
            { san: "O-O", note: "Las blancas enrocan." },
            { san: "e4", note: "El pe\xF3n avanza y ataca el caballo de f3.", key: true },
            { san: "Ne1", note: "El caballo se retira a e1 para reagruparse: la maniobra t\xEDpica de Botvinnik.", key: true },
            { san: "Bxc3", note: "Las negras cambian en c3." },
            { san: "dxc3", note: "Recaptura con el pe\xF3n de d: las blancas aceptan peones doblados pero conservan el centro." },
            { san: "d5", note: "Las negras consolidan el centro y completan el desarrollo." }
          ]
        },
        {
          id: "inglesa-d4",
          name: "Inglesa con d4",
          eco: "A15",
          difficulty: 2,
          idea: "Las blancas transforman la Inglesa en un sistema de pe\xF3n de dama: c4, d4, Bf4 y e3. La posici\xF3n se parece a un Gambito de Dama con el alfil fuera de la cadena.",
          plan: "Las blancas desarrollan Bf4, e3, Bd3 y Nbd2, y buscan el ataque en el flanco de rey; las negras responden con ...c5 y ...Nc6.",
          finish: "Posici\xF3n de pe\xF3n de dama con el alfil activo en f4: centro s\xF3lido, desarrollo armonioso y un plan claro de ataque en el flanco de rey.",
          line: [
            { san: "c4", note: "La Inglesa.", key: true },
            { san: "Nf6", note: "Desarrollo flexible." },
            { san: "Nc3", note: "Control de d5." },
            { san: "e6", note: "Las negras preparan ...d5." },
            { san: "Nf3", note: "Desarrollo." },
            { san: "d5", note: "Las negras ocupan el centro." },
            { san: "d4", note: "Las blancas transforman la Inglesa en un sistema de pe\xF3n de dama.", key: true },
            { san: "Be7", note: "Desarrollo s\xF3lido." },
            { san: "Bf4", note: "El alfil sale a f4 antes de e3: la clave del sistema London desde la Inglesa.", key: true },
            { san: "O-O", note: "Las negras enrocan." },
            { san: "e3", note: "Consolida d4 y abre el alfil de f1." },
            { san: "c5", note: "Las negras atacan d4." },
            { san: "dxc5", note: "Las blancas cambian en c5." },
            { san: "Bxc5", note: "Recaptura con el alfil, que queda activo." },
            { san: "Bd3", note: "Desarrollo y presi\xF3n sobre h7." },
            { san: "Nc6", note: "Las negras completan el desarrollo. La posici\xF3n es equilibrada." }
          ]
        }
      ]
    },
    /* ========================================================== */
    {
      id: "nimzoindia",
      name: "Defensa Nimzoindia",
      eco: "E20-E59",
      family: "cerradas",
      side: "black",
      tagline: "El control del centro sin peones: ...Bb4, ...d5 y la lucha por e4.",
      intro: "La Nimzoindia es la defensa m\xE1s prestigiosa contra 1.d4: las negras presionan c3 con ...Bb4 y controlan e4 con ...d5. Es un duelo de estructuras, casillas y parejas de alfiles.",
      keyIdea: "El alfil de b4 clava el caballo de c3 y lucha por e4. Las negras aceptan peones doblados a cambio de la pareja de alfiles y el control del centro.",
      plans: [
        "Jugar ...Bb4, ...d5 y ...O-O.",
        "Presionar e4 y c3 con ...Bxc3 y ...c5.",
        "Elegir entre ...c5, ...b6 y el desarrollo del alfil de c8."
      ],
      structure: "Peones negros e6/d5; alfil de b4; las blancas con c4/d4 y el caballo de c3 clavado. La casilla e4 es el campo de batalla.",
      variations: [
        {
          id: "rubinstein",
          name: "Sistema Rubinstein",
          eco: "E40",
          difficulty: 2,
          idea: "La Rubinstein es la Nimzoindia cl\xE1sica: las blancas juegan e3 y Bd3, las negras ...d5 y ...c5. El alfil de b4 se cambia por el caballo de c3 y las negras buscan un final c\xF3modo.",
          plan: "Las negras cambian en c3, capturan en c4 y desarrollan con ...Nc6 y ...Qc7; las blancas recuperan c4 con el alfil y buscan el centro.",
          finish: "Posici\xF3n de Nimzoindia Rubinstein: peones doblados en c, pareja de alfiles negra y un centro equilibrado. Las negras tienen una posici\xF3n s\xF3lida y flexible.",
          line: [
            { san: "d4", note: "Centro." },
            { san: "Nf6", note: "La Nimzoindia: las negras controlan el centro con piezas." },
            { san: "c4", note: "Las blancas ampl\xEDan el centro." },
            { san: "e6", note: "Prepara ...d5 y ...Bb4." },
            { san: "Nc3", note: "Desarrollo." },
            { san: "Bb4", note: "La Nimzoindia: el alfil clava el caballo de c3 y presiona e4.", key: true, arrows: [["b4", "c3"]] },
            { san: "e3", note: "Las blancas sostienen d4 y abren el alfil de f1." },
            { san: "O-O", note: "Las negras enrocan." },
            { san: "Bd3", note: "Desarrollo y presi\xF3n sobre h7." },
            { san: "d5", note: "Las negras ocupan el centro y atacan c4." },
            { san: "Nf3", note: "Desarrollo." },
            { san: "c5", note: "El golpe a d4: las negras atacan la base del centro blanco." },
            { san: "O-O", note: "Las blancas enrocan." },
            { san: "Nc6", note: "Desarrollo y presi\xF3n sobre d4." },
            { san: "a3", note: "Las blancas preguntan al alfil y preparan b4.", key: true },
            { san: "Bxc3", note: "Las negras cambian y da\xF1an la estructura blanca." },
            { san: "bxc3", note: "Recaptura: peones doblados en c." },
            { san: "dxc4", note: "Las negras capturan c4 y abren la posici\xF3n." },
            { san: "Bxc4", note: "Recaptura con el alfil, que queda activo." },
            { san: "Qc7", note: "La dama se coloca en c7 y presiona e5/c4. Posici\xF3n c\xF3moda para las negras." }
          ]
        },
        {
          id: "samisch",
          name: "Sistema S\xE4misch",
          eco: "E24",
          difficulty: 2,
          idea: "La S\xE4misch es la Nimzoindia agresiva: las blancas juegan a3 de inmediato y aceptan peones doblados para quedarse con la pareja de alfiles y un centro amplio.",
          plan: "Las negras cambian en c3, juegan ...c5 y ...b6, y desarrollan el alfil por a6 o b7; las blancas buscan e4 y el ataque.",
          finish: "Posici\xF3n S\xE4misch: peones blancos doblados en c, pareja de alfiles blanca y un centro s\xF3lido; las negras tienen el alfil de a6 y un juego c\xF3modo en el flanco de dama.",
          line: [
            { san: "d4", note: "Centro." },
            { san: "Nf6", note: "La Nimzoindia." },
            { san: "c4", note: "Centro." },
            { san: "e6", note: "Prepara ...d5." },
            { san: "Nc3", note: "Desarrollo." },
            { san: "Bb4", note: "El alfil presiona c3/e4." },
            { san: "a3", note: "La S\xE4misch: las blancas atacan el alfil de inmediato y aceptan peones doblados.", key: true },
            { san: "Bxc3+", note: "Las negras cambian y dan jaque." },
            { san: "bxc3", note: "Recaptura obligada: peones doblados en c." },
            { san: "c5", note: "El golpe a d4." },
            { san: "e3", note: "Las blancas consolidan el centro." },
            { san: "O-O", note: "Las negras enrocan." },
            { san: "Bd3", note: "Desarrollo." },
            { san: "Nc6", note: "Desarrollo y presi\xF3n sobre d4." },
            { san: "Ne2", note: "El caballo se desarrolla por e2 y prepara f4 o d2." },
            { san: "b6", note: "Prepara el desarrollo del alfil de c8 por b7 o a6." },
            { san: "O-O", note: "Las blancas enrocan." },
            { san: "Ba6", note: "El alfil sale a a6 y presiona c4/e2. Las negras est\xE1n c\xF3modas.", key: true, arrows: [["a6", "c4"]] }
          ]
        },
        {
          id: "leningrado",
          name: "Variante Leningrado",
          eco: "E30",
          difficulty: 3,
          idea: "La Leningrado es la Nimzoindia con Bg5: las blancas desarrollan el alfil a g5 y buscan el control de d5 y el ataque con e4. Las negras responden con ...c5 y ...d6.",
          plan: "Las negras juegan ...h6, ...c5 y ...d6, y cambian en c3; las blancas cierran el centro con d5 y enrocan largo.",
          finish: "Posici\xF3n Leningrado: centro cerrado, peones doblados en c y un juego din\xE1mico con el alfil de g5 cambiado. Las negras buscan ...e5 o ...b5.",
          line: [
            { san: "d4", note: "Centro." },
            { san: "Nf6", note: "La Nimzoindia." },
            { san: "c4", note: "Centro." },
            { san: "e6", note: "Prepara ...d5." },
            { san: "Nc3", note: "Desarrollo." },
            { san: "Bb4", note: "El alfil presiona c3." },
            { san: "Bg5", note: "La Leningrado: el alfil sale a g5 y presiona la defensa del caballo de f6.", key: true },
            { san: "h6", note: "Las negras preguntan al alfil." },
            { san: "Bh4", note: "El alfil se retira manteniendo la clavada." },
            { san: "c5", note: "El golpe a d4." },
            { san: "d5", note: "Las blancas cierran el centro y ganan espacio.", key: true },
            { san: "d6", note: "Las negras consolidan y preparan ...e5." },
            { san: "e3", note: "Las blancas abren el alfil de f1." },
            { san: "Bxc3+", note: "Las negras cambian en c3 y dan jaque." },
            { san: "bxc3", note: "Recaptura: peones doblados en c." },
            { san: "e5", note: "Las negras abren el centro y buscan contrajuego con ...e4 o ...f5.", key: true, arrows: [["e5", "d4"]] }
          ]
        },
        {
          id: "qc2",
          name: "Sistema 4.Qc2",
          eco: "E32",
          difficulty: 2,
          idea: "El sistema 4.Qc2 es la Nimzoindia moderna: las blancas evitan los peones doblados y presionan e4 con la dama. Las negras desarrollan ...b6 y ...Bb7, y buscan ...d5.",
          plan: "Las negras fianchettan el alfil de c8, cambian en c3 y juegan ...d5; las blancas recuperan con la dama y buscan e4.",
          finish: "Posici\xF3n 4.Qc2: las blancas tienen la pareja de alfiles y un centro flexible; las negras, un desarrollo armonioso y la casilla e4 bajo control.",
          line: [
            { san: "d4", note: "Centro." },
            { san: "Nf6", note: "La Nimzoindia." },
            { san: "c4", note: "Centro." },
            { san: "e6", note: "Prepara ...d5." },
            { san: "Nc3", note: "Desarrollo." },
            { san: "Bb4", note: "El alfil presiona c3." },
            { san: "Qc2", note: "La dama se coloca en c2 y evita el doble pe\xF3n: la l\xEDnea principal moderna.", key: true },
            { san: "O-O", note: "Las negras enrocan." },
            { san: "a3", note: "Las blancas preguntan al alfil." },
            { san: "Bxc3+", note: "Las negras cambian y dan jaque." },
            { san: "Qxc3", note: "Recaptura con la dama: las blancas evitan los peones doblados.", key: true },
            { san: "b6", note: "Prepara el fianchetto del alfil de c8." },
            { san: "Bg5", note: "El alfil presiona la defensa del caballo." },
            { san: "Bb7", note: "El alfil se desarrolla en la gran diagonal." },
            { san: "f3", note: "Las blancas preparan e4 y el centro." },
            { san: "h6", note: "Las negras preguntan al alfil." },
            { san: "Bh4", note: "El alfil se retira." },
            { san: "d5", note: "Las negras ocupan el centro y completan el plan." }
          ]
        }
      ]
    },
    /* ========================================================== */
    {
      id: "grunfeld",
      name: "Defensa Gr\xFCnfeld",
      eco: "D80-D99",
      family: "cerradas",
      side: "black",
      tagline: "La hipermoderna del centro: ...d5, ...g6 y el alfil de g7 contra el centro blanco.",
      intro: "La Gr\xFCnfeld deja que las blancas construyan un centro grande y lo ataca con ...d5, ...c5 y el alfil de g7. Es una de las defensas m\xE1s din\xE1micas y exigentes de la teor\xEDa moderna.",
      keyIdea: "El alfil de g7 y el pe\xF3n d5 presionan el centro; las negras aceptan un centro blanco amplio para golpearlo con ...c5 y ...e6.",
      plans: [
        "Jugar ...d5, ...g6 y ...Bg7.",
        "Atacar d4 con ...c5 y ...Nc6.",
        "En el Cambio, aceptar el caballo en c3 y jugar contra el centro."
      ],
      structure: "Peones negros d5/g6; alfil de g7; las blancas con e4/d4/c4 y un centro m\xF3vil. La tensi\xF3n en d4 es el eje.",
      variations: [
        {
          id: "cambio-clasico",
          name: "Cambio cl\xE1sico",
          eco: "D86",
          difficulty: 2,
          idea: "El Cambio cl\xE1sico es la l\xEDnea principal: las blancas cambian en d5, construyen el centro con e4 y las negras atacan con ...c5 y el alfil de g7. Es un duelo de estructura contra actividad.",
          plan: "Las negras presionan d4 con ...c5 y ...Nc6, desarrollan el alfil por g7 y buscan ...Qa5 o ...e6; las blancas buscan e5 o el ataque en el flanco de rey.",
          finish: "Posici\xF3n del Cambio cl\xE1sico: centro blanco e4/d4 contra el alfil de g7 y el pe\xF3n c5; las negras tienen una presi\xF3n duradera sobre d4.",
          line: [
            { san: "d4", note: "Centro." },
            { san: "Nf6", note: "La Gr\xFCnfeld: las negras controlan el centro a distancia." },
            { san: "c4", note: "Centro." },
            { san: "g6", note: "Prepara el fianchetto." },
            { san: "Nc3", note: "Desarrollo." },
            { san: "d5", note: "La Gr\xFCnfeld: las negras atacan el centro con ...d5 y el alfil de g7.", key: true },
            { san: "cxd5", note: "El Cambio: las blancas aceptan el reto central.", key: true },
            { san: "Nxd5", note: "El caballo recaptura y centraliza." },
            { san: "e4", note: "Las blancas construyen un centro amplio.", key: true },
            { san: "Nxc3", note: "Las negras cambian el caballo para da\xF1ar la estructura." },
            { san: "bxc3", note: "Recaptura: las blancas tienen un centro fuerte pero peones doblados." },
            { san: "Bg7", note: "El alfil se instala en la gran diagonal." },
            { san: "Bc4", note: "Las blancas desarrollan y presionan f7." },
            { san: "c5", note: "El golpe tem\xE1tico: las negras atacan d4.", key: true, arrows: [["c5", "d4"]] },
            { san: "Ne2", note: "El caballo se desarrolla y defiende d4." },
            { san: "Nc6", note: "Las negras presionan d4." },
            { san: "Be3", note: "El alfil defiende d4." },
            { san: "O-O", note: "Las negras enrocan." },
            { san: "O-O", note: "Las blancas enrocan." },
            { san: "Qc7", note: "La dama se coloca en c7 y presiona e5/c4. La lucha por d4 contin\xFAa." }
          ]
        },
        {
          id: "sistema-ruso",
          name: "Sistema Ruso",
          eco: "D97",
          difficulty: 3,
          idea: "El Sistema Ruso es la Gr\xFCnfeld con Qb3: las blancas presionan d5 y b7 desde el principio. Las negras aceptan el pe\xF3n de c4 y contraatacan con ...a6, ...b5 y ...c5.",
          plan: "Las negras juegan ...dxc4, ...O-O, ...a6 y ...b5, y buscan ...c5; las blancas recuperan c4 con la dama y construyen el centro con e4.",
          finish: "Posici\xF3n del Sistema Ruso: las blancas tienen un centro amplio, las negras han ganado espacio en el flanco de dama con ...b5 y ...c5. Equilibrio din\xE1mico.",
          line: [
            { san: "d4", note: "Centro." },
            { san: "Nf6", note: "La Gr\xFCnfeld." },
            { san: "c4", note: "Centro." },
            { san: "g6", note: "Fianchetto." },
            { san: "Nc3", note: "Desarrollo." },
            { san: "d5", note: "El golpe central." },
            { san: "Nf3", note: "Desarrollo." },
            { san: "Bg7", note: "El alfil en la gran diagonal." },
            { san: "Qb3", note: "El Sistema Ruso: la dama presiona d5 y b7.", key: true, arrows: [["b3", "d5"]] },
            { san: "dxc4", note: "Las negras capturan c4 y abren la posici\xF3n." },
            { san: "Qxc4", note: "Recaptura con la dama.", key: true },
            { san: "O-O", note: "Las negras enrocan." },
            { san: "e4", note: "Las blancas construyen el centro." },
            { san: "a6", note: "Prepara ...b5 y el contrajuego en el flanco de dama." },
            { san: "Be2", note: "Desarrollo s\xF3lido." },
            { san: "b5", note: "Las negras expanden el flanco de dama." },
            { san: "Qb3", note: "La dama se retira a b3 y presiona de nuevo." },
            { san: "c5", note: "El golpe a d4: las negras buscan abrir el centro." },
            { san: "d5", note: "Las blancas cierran el centro y ganan espacio.", key: true },
            { san: "e6", note: "Las negras atacan d5 y completan el plan." }
          ]
        },
        {
          id: "cambio-oo-o",
          name: "Cambio con O-O-O",
          eco: "D85",
          difficulty: 3,
          idea: "El Cambio con enroque largo es la versi\xF3n m\xE1s aguda: las blancas enrocan largo y atacan en el flanco de rey, mientras las negras buscan ...Qa5 y el contrajuego central.",
          plan: "Las negras juegan ...c5, ...Nc6 y ...Qa5+ para activar la dama; las blancas buscan e5 y el ataque con h4/g4.",
          finish: "Posici\xF3n del Cambio con enroques opuestos: las blancas atacan en el flanco de rey, las negras contraatacan con ...Qa5 y ...cxd4. Tensi\xF3n m\xE1xima.",
          line: [
            { san: "d4", note: "Centro." },
            { san: "Nf6", note: "La Gr\xFCnfeld." },
            { san: "c4", note: "Centro." },
            { san: "g6", note: "Fianchetto." },
            { san: "Nc3", note: "Desarrollo." },
            { san: "d5", note: "El golpe central." },
            { san: "cxd5", note: "El Cambio.", key: true },
            { san: "Nxd5", note: "Recaptura." },
            { san: "e4", note: "Centro blanco.", key: true },
            { san: "Nxc3", note: "Las negras cambian en c3." },
            { san: "bxc3", note: "Recaptura." },
            { san: "Bg7", note: "El alfil en la gran diagonal." },
            { san: "Bc4", note: "Desarrollo." },
            { san: "c5", note: "El golpe a d4." },
            { san: "Ne2", note: "Desarrollo." },
            { san: "Nc6", note: "Presi\xF3n sobre d4." },
            { san: "Be3", note: "Defiende d4." },
            { san: "cxd4", note: "Las negras cambian y abren la columna c." },
            { san: "cxd4", note: "Recaptura: el centro blanco sigue siendo fuerte." },
            { san: "Qa5+", note: "La dama entra con jaque y busca el contrajuego en el flanco de dama.", key: true, arrows: [["a5", "e1"]] }
          ]
        },
        {
          id: "sistema-moderno",
          name: "Sistema moderno",
          eco: "D94",
          difficulty: 2,
          idea: "El Sistema moderno es la Gr\xFCnfeld s\xF3lida: las blancas juegan e3 y Be2, las negras ...c6 y ...Bf5. La posici\xF3n es m\xE1s tranquila, pero conserva la tensi\xF3n en el centro.",
          plan: "Las negras desarrollan ...Bg7, ...O-O, ...c6 y ...Bf5, y buscan ...Qb6 o ...e5; las blancas presionan d5 con Qb3 y buscan el centro.",
          finish: "Posici\xF3n moderna: centro sim\xE9trico, alfiles activos y un juego de maniobra. Las negras no tienen problemas para igualar.",
          line: [
            { san: "d4", note: "Centro." },
            { san: "Nf6", note: "La Gr\xFCnfeld." },
            { san: "c4", note: "Centro." },
            { san: "g6", note: "Fianchetto." },
            { san: "Nc3", note: "Desarrollo." },
            { san: "d5", note: "El golpe central." },
            { san: "Nf3", note: "Desarrollo." },
            { san: "Bg7", note: "El alfil en la gran diagonal." },
            { san: "e3", note: "Las blancas optan por un centro s\xF3lido." },
            { san: "O-O", note: "Las negras enrocan." },
            { san: "Be2", note: "Desarrollo." },
            { san: "c6", note: "Las negras consolidan d5." },
            { san: "O-O", note: "Las blancas enrocan." },
            { san: "Bf5", note: "El alfil sale a f5 antes de ...e6: el desarrollo ideal de la Gr\xFCnfeld.", key: true, arrows: [["c8", "f5"]] },
            { san: "cxd5", note: "Las blancas cambian en d5." },
            { san: "cxd5", note: "Recaptura: estructura sim\xE9trica." },
            { san: "Qb3", note: "La dama presiona b7/d5.", key: true },
            { san: "Qb6", note: "Las negras responden con la dama y equilibran la presi\xF3n." }
          ]
        }
      ]
    },
    /* ========================================================== */
    {
      id: "escandinava",
      name: "Defensa Escandinava",
      eco: "B01",
      family: "semiabiertas",
      side: "black",
      tagline: "La defensa directa: ...d5, la dama sale y el centro se abre.",
      intro: "La Escandinava cambia un pe\xF3n central en la primera jugada y busca un desarrollo r\xE1pido. La dama sale pronto y las negras deben elegir una casilla segura para ella; a cambio, obtienen una posici\xF3n sencilla y s\xF3lida.",
      keyIdea: "Las negras cambian en e4, desarrollan la dama y buscan ...Nf6, ...c6 y ...Bf5. La dama no debe quedarse expuesta a los tiempos blancos.",
      plans: [
        "Cambiar en e4 y desarrollar la dama a a5, d6 o d8.",
        "Jugar ...Nf6, ...c6 y ...Bf5.",
        "Presionar d4 con ...c5 o ...e5."
      ],
      structure: "Pe\xF3n negro d5 cambiado; centro blanco e4/d4; la dama negra en a5/d6/d8. La columna d y la casilla e4 son clave.",
      variations: [
        {
          id: "qa5",
          name: "L\xEDnea principal 3...Qa5",
          eco: "B01",
          difficulty: 1,
          idea: "La l\xEDnea principal: la dama se retira a a5, una casilla segura y activa. Las negras desarrollan ...Nf6, ...c6 y ...Bf5 y buscan un final c\xF3modo.",
          plan: "Las negras juegan ...Nf6, ...c6 y ...Bf5, y presionan d4; las blancas desarrollan con Nf3, Bc4 y Bd2, y buscan el centro.",
          finish: "Posici\xF3n de la Escandinava principal: la dama negra est\xE1 activa en a5, el desarrollo es armonioso y las negras han igualado sin problemas.",
          line: [
            { san: "e4", note: "Centro." },
            { san: "d5", note: "La Escandinava: las negras cambian un pe\xF3n central de inmediato.", key: true },
            { san: "exd5", note: "Las blancas aceptan el pe\xF3n." },
            { san: "Qxd5", note: "La dama recaptura y sale al centro." },
            { san: "Nc3", note: "Desarrollo y ataque a la dama." },
            { san: "Qa5", note: "La dama se retira a a5, una casilla segura y activa.", key: true },
            { san: "d4", note: "Las blancas construyen el centro." },
            { san: "Nf6", note: "Desarrollo y presi\xF3n sobre e4." },
            { san: "Nf3", note: "Desarrollo." },
            { san: "c6", note: "Las negras consolidan d5 y preparan ...Bf5." },
            { san: "Bc4", note: "Las blancas desarrollan y apuntan a f7." },
            { san: "Bf5", note: "El alfil sale a f5, la casilla ideal de la Escandinava.", key: true },
            { san: "Bd2", note: "Las blancas desarrollan y preparan el enroque largo." },
            { san: "e6", note: "Las negras consolidan el centro." },
            { san: "Qe2", note: "La dama se coloca en e2 y conecta las torres." },
            { san: "Bb4", note: "El alfil presiona c3/e4." },
            { san: "O-O-O", note: "Enroques opuestos: las blancas atacan en el flanco de rey.", key: true },
            { san: "Nbd7", note: "Las negras completan el desarrollo. La posici\xF3n es equilibrada." }
          ]
        },
        {
          id: "qd6",
          name: "Variante 3...Qd6",
          eco: "B01",
          difficulty: 2,
          idea: "La dama se coloca en d6, m\xE1s central y activa, pero tambi\xE9n m\xE1s expuesta. Las negras buscan ...Nf6, ...a6 y ...b5, con un desarrollo armonioso.",
          plan: "Las negras juegan ...a6 y ...b5 para expandirse, y desarrollan ...Bb7 y ...e6; las blancas buscan el centro con d4 y el ataque con g3/Bg2.",
          finish: "Posici\xF3n de la Escandinava con dama en d6: las negras tienen espacio en el flanco de dama, pero deben vigilar los tiempos sobre la dama.",
          line: [
            { san: "e4", note: "Centro." },
            { san: "d5", note: "La Escandinava.", key: true },
            { san: "exd5", note: "Cambio." },
            { san: "Qxd5", note: "Recaptura." },
            { san: "Nc3", note: "Desarrollo." },
            { san: "Qd6", note: "La dama se coloca en d6, m\xE1s central pero expuesta a los tiempos.", key: true },
            { san: "d4", note: "Centro blanco." },
            { san: "Nf6", note: "Desarrollo." },
            { san: "Nf3", note: "Desarrollo." },
            { san: "a6", note: "Prepara ...b5 y el espacio en el flanco de dama." },
            { san: "g3", note: "Las blancas fianchettan el alfil." },
            { san: "b5", note: "Las negras expanden el flanco de dama." },
            { san: "Bg2", note: "El alfil en la gran diagonal.", key: true },
            { san: "Bb7", note: "El alfil se desarrolla." },
            { san: "O-O", note: "Las blancas enrocan." },
            { san: "e6", note: "Las negras consolidan el centro." },
            { san: "a4", note: "Las blancas atacan b5 y buscan abrir la columna a." },
            { san: "c6", note: "Las negras consolidan d5 y completan el plan." }
          ]
        },
        {
          id: "qd8",
          name: "Variante 3...Qd8",
          eco: "B01",
          difficulty: 1,
          idea: "La dama vuelve a d8: la l\xEDnea m\xE1s s\xF3lida y sin riesgos. Las negras renuncian a la actividad de la dama a cambio de un desarrollo tranquilo y una estructura sana.",
          plan: "Las negras juegan ...Nf6, ...Bg4 y ...e6, y buscan un final c\xF3modo; las blancas desarrollan con d4, Nf3 y Be3.",
          finish: "Posici\xF3n s\xF3lida de la Escandinava: la dama est\xE1 a salvo en d8 y las negras tienen un desarrollo armonioso. Las blancas tienen una peque\xF1a iniciativa.",
          line: [
            { san: "e4", note: "Centro." },
            { san: "d5", note: "La Escandinava.", key: true },
            { san: "exd5", note: "Cambio." },
            { san: "Qxd5", note: "Recaptura." },
            { san: "Nc3", note: "Desarrollo." },
            { san: "Qd8", note: "La dama vuelve a casa: una l\xEDnea s\xF3lida y sin riesgos.", key: true },
            { san: "d4", note: "Centro." },
            { san: "Nf6", note: "Desarrollo." },
            { san: "Nf3", note: "Desarrollo." },
            { san: "Bg4", note: "El alfil sale a g4 y presiona d4/f3.", key: true },
            { san: "h3", note: "Las blancas preguntan al alfil." },
            { san: "Bxf3", note: "Las negras cambian y da\xF1an la estructura blanca." },
            { san: "Qxf3", note: "Recaptura con la dama." },
            { san: "c6", note: "Las negras consolidan d5." },
            { san: "Be3", note: "Las blancas desarrollan." },
            { san: "e6", note: "Las negras completan el centro." },
            { san: "O-O-O", note: "Las blancas enrocan largo.", key: true },
            { san: "Be7", note: "Las negras completan el desarrollo. Posici\xF3n equilibrada." }
          ]
        },
        {
          id: "gambito-nf6",
          name: "Gambito 2...Nf6",
          eco: "B01",
          difficulty: 2,
          idea: "Las negras renuncian a recuperar el pe\xF3n de d5 de inmediato y desarrollan el caballo. Es una l\xEDnea gambitera que busca actividad y tiempo, no material.",
          plan: "Las negras juegan ...Nxd5, ...Bg4 y ...e6, y buscan el desarrollo r\xE1pido; las blancas defienden el pe\xF3n con d4 y buscan el centro.",
          finish: "Posici\xF3n del gambito: las blancas han conservado el pe\xF3n, pero las negras tienen un desarrollo c\xF3modo y presi\xF3n sobre el centro. La compensaci\xF3n es posicional.",
          line: [
            { san: "e4", note: "Centro." },
            { san: "d5", note: "La Escandinava.", key: true },
            { san: "exd5", note: "Cambio." },
            { san: "Nf6", note: "Las negras renuncian a recuperar el pe\xF3n y desarrollan: el gambito.", key: true },
            { san: "d4", note: "Las blancas defienden el pe\xF3n y construyen el centro." },
            { san: "Nxd5", note: "El caballo recupera el pe\xF3n y centraliza." },
            { san: "Nf3", note: "Desarrollo." },
            { san: "Bg4", note: "El alfil presiona d4/f3." },
            { san: "Be2", note: "Las blancas desarrollan y preparan el enroque." },
            { san: "e6", note: "Las negras abren el alfil de f8." },
            { san: "O-O", note: "Las blancas enrocan." },
            { san: "Be7", note: "Las negras desarrollan." },
            { san: "c4", note: "Las blancas atacan el caballo de d5.", key: true },
            { san: "Nf6", note: "El caballo se retira a f6." },
            { san: "Nc3", note: "Desarrollo." },
            { san: "O-O", note: "Las negras enrocan. La posici\xF3n es din\xE1mica y equilibrada." }
          ]
        }
      ]
    },
    /* ========================================================== */
    {
      id: "london",
      name: "Apertura London",
      eco: "D02",
      family: "cerradas",
      side: "white",
      tagline: "El sistema s\xF3lido de 1.d4: Bf4, e3, Bd3 y un plan claro.",
      intro: "La London es el sistema m\xE1s popular para jugar 1.d4 sin teor\xEDa interminable: Bf4, e3, Bd3, Nbd2 y O-O. Las blancas buscan un centro s\xF3lido y el ataque en el flanco de rey.",
      keyIdea: "El alfil de f4 se desarrolla antes de e3 y evita quedar encerrado; las blancas construyen la pir\xE1mide c3/d4/e3 y buscan el ataque con Ne5, Qf3 y el avance h4.",
      plans: [
        "Desarrollar Bf4, e3, Bd3, Nbd2 y O-O.",
        "Jugar c3 y presionar e5/d6.",
        "Atacar con Ne5, Qf3 y el avance h4."
      ],
      structure: "Peones blancos d4/e3/c3; el alfil de f4; centro s\xF3lido y juego en el flanco de rey. La casilla e5 es clave.",
      variations: [
        {
          id: "clasico",
          name: "London cl\xE1sico",
          eco: "D02",
          difficulty: 1,
          idea: "La London cl\xE1sica contra ...d5 y ...Nf6: Bf4, e3, c3, Nbd2 y Bd3. Las blancas construyen una posici\xF3n s\xF3lida y buscan el ataque con Ne5.",
          plan: "Las blancas desarrollan todas las piezas, juegan c3 y buscan Ne5, Qf3 y h4; las negras responden con ...Bd6 y ...O-O.",
          finish: "Posici\xF3n cl\xE1sica de la London: centro s\xF3lido, alfil activo en f4 y un plan claro de ataque en el flanco de rey. F\xE1cil de jugar y dif\xEDcil de romper.",
          line: [
            { san: "d4", note: "Centro." },
            { san: "d5", note: "Simetr\xEDa." },
            { san: "Nf3", note: "Desarrollo." },
            { san: "Nf6", note: "Desarrollo." },
            { san: "Bf4", note: "El alfil sale antes de e3: la jugada que define la London.", key: true },
            { san: "e6", note: "Las negras abren el alfil de f8." },
            { san: "e3", note: "Las blancas consolidan d4 y abren el alfil de f1." },
            { san: "c5", note: "Las negras atacan d4." },
            { san: "c3", note: "Las blancas sostienen d4 y preparan Nbd2." },
            { san: "Nc6", note: "Desarrollo y presi\xF3n sobre d4." },
            { san: "Nbd2", note: "El caballo se desarrolla por d2 y prepara el enroque.", key: true },
            { san: "Bd6", note: "Las negras desarrollan y buscan el cambio del alfil de f4." },
            { san: "Bg3", note: "El alfil se retira a g3, conservando la diagonal." },
            { san: "O-O", note: "Las negras enrocan." },
            { san: "Bd3", note: "Las blancas desarrollan y apuntan a h7.", key: true, arrows: [["d3", "h7"]] },
            { san: "b6", note: "Las negras preparan ...Bb7 y completan el desarrollo." }
          ]
        },
        {
          id: "vs-india",
          name: "London contra la India de Rey",
          eco: "D02",
          difficulty: 2,
          idea: "Contra el fianchetto negro, la London juega Be2, O-O y c4, y busca el centro con e4 o el ataque en el flanco de dama. El alfil de f4 sigue siendo la pieza clave.",
          plan: "Las blancas juegan Be2, O-O, h3 y c4; las negras ...d6, ...Nbd7 y ...e5, con un centro cerrado y juego de maniobra.",
          finish: "Posici\xF3n de London contra la India: centro cerrado, las blancas buscan c4/e4 y las negras ...e5. Un duelo de maniobra a largo plazo.",
          line: [
            { san: "d4", note: "Centro." },
            { san: "Nf6", note: "La India de Rey." },
            { san: "Nf3", note: "Desarrollo." },
            { san: "g6", note: "Fianchetto." },
            { san: "Bf4", note: "La London: el alfil sale a f4.", key: true },
            { san: "Bg7", note: "El alfil en la gran diagonal." },
            { san: "e3", note: "Consolida d4." },
            { san: "d6", note: "Las negras preparan ...e5." },
            { san: "Be2", note: "Desarrollo s\xF3lido y preparaci\xF3n del enroque." },
            { san: "O-O", note: "Las negras enrocan." },
            { san: "O-O", note: "Las blancas enrocan." },
            { san: "Nbd7", note: "Las negras desarrollan y preparan ...e5." },
            { san: "h3", note: "Las blancas evitan ...Bg4 y preparan el avance." },
            { san: "Re8", note: "La torre apoya ...e5." },
            { san: "c4", note: "Las blancas ganan espacio en el flanco de dama.", key: true },
            { san: "e5", note: "Las negras abren el centro y buscan contrajuego." }
          ]
        },
        {
          id: "vs-c5",
          name: "London contra ...c5 temprano",
          eco: "D02",
          difficulty: 2,
          idea: "Si las negras juegan ...c5 de inmediato, la London responde con c3, e3 y Nbd2, y busca el centro s\xF3lido. La estructura es similar a la London cl\xE1sica, pero con el orden de jugadas invertido.",
          plan: "Las blancas juegan c3 y e3, desarrollan Bf4, Bd3 y Nbd2, y buscan Ne5; las negras ...Nc6, ...Bd6 y ...O-O.",
          finish: "Posici\xF3n de London con ...c5 temprano: centro s\xF3lido, alfil activo y un plan claro. Las negras tienen que evitar el avance e4.",
          line: [
            { san: "d4", note: "Centro." },
            { san: "d5", note: "Simetr\xEDa." },
            { san: "Nf3", note: "Desarrollo." },
            { san: "c5", note: "Las negras atacan d4 de inmediato." },
            { san: "Bf4", note: "La London se desarrolla antes de definir el centro.", key: true },
            { san: "Nc6", note: "Desarrollo y presi\xF3n sobre d4." },
            { san: "e3", note: "Consolida d4." },
            { san: "Nf6", note: "Desarrollo." },
            { san: "c3", note: "Las blancas sostienen d4 y preparan Nbd2." },
            { san: "e6", note: "Las negras abren el alfil de f8." },
            { san: "Nbd2", note: "Desarrollo y preparaci\xF3n del enroque.", key: true },
            { san: "Bd6", note: "Las negras buscan el cambio del alfil de f4." },
            { san: "Bg3", note: "El alfil se retira a g3." },
            { san: "O-O", note: "Las negras enrocan." },
            { san: "Bd3", note: "Las blancas desarrollan y apuntan a h7." },
            { san: "b6", note: "Las negras preparan ...Bb7. Posici\xF3n equilibrada." }
          ]
        },
        {
          id: "vs-c6-bf5",
          name: "London con ...c6 y ...Bf5",
          eco: "D02",
          difficulty: 2,
          idea: "Cuando las negras juegan ...c6 y ...Bf5, la London cambia los alfiles de casillas claras y busca el ataque con Qd3 y Nbd2. Es una de las l\xEDneas m\xE1s s\xF3lidas del sistema.",
          plan: "Las blancas juegan Bd3, cambian en d3 con la dama y desarrollan Nbd2 y O-O; las negras ...e6 y ...Be7, con una posici\xF3n compacta.",
          finish: "Posici\xF3n de London con alfiles cambiados: las blancas tienen un centro sano y la dama activa en d3; las negras, una estructura s\xF3lida y sin debilidades.",
          line: [
            { san: "d4", note: "Centro." },
            { san: "d5", note: "Simetr\xEDa." },
            { san: "Nf3", note: "Desarrollo." },
            { san: "Nf6", note: "Desarrollo." },
            { san: "Bf4", note: "La London.", key: true },
            { san: "c6", note: "Las negras consolidan d5." },
            { san: "e3", note: "Consolida d4." },
            { san: "Bf5", note: "El alfil sale a f5 antes de ...e6." },
            { san: "Bd3", note: "Las blancas ofrecen el cambio de alfiles.", key: true },
            { san: "Bxd3", note: "Las negras aceptan el cambio." },
            { san: "Qxd3", note: "Recaptura con la dama, que queda activa." },
            { san: "e6", note: "Las negras abren el alfil de f8." },
            { san: "Nbd2", note: "Desarrollo y preparaci\xF3n del enroque." },
            { san: "Nbd7", note: "Las negras desarrollan." },
            { san: "O-O", note: "Las blancas enrocan." },
            { san: "Be7", note: "Las negras completan el desarrollo. Posici\xF3n s\xF3lida y equilibrada." }
          ]
        }
      ]
    }
  ];
  var getOpening = (id) => OPENINGS.find((o) => o.id === id);
  var getVariation = (opening, id) => opening?.variations.find((v) => v.id === id);
  var openingKey = (opening, variation) => `${opening.id}/${variation.id}`;
  var totalVariations = OPENINGS.reduce((n, o) => n + o.variations.length, 0);
  var allVariations = () => OPENINGS.flatMap((o) => o.variations.map((v) => ({ opening: o, variation: v })));

  // js/board.js
  var FILES = "abcdefgh";
  var pieceSrc = (color, type) => `js/pieces/${color}${type.toUpperCase()}.svg`;
  var Board = class {
    constructor(el, { onMove, onSelect } = {}) {
      this.el = el;
      this.onMove = onMove || (() => {
      });
      this.onSelect = onSelect || (() => {
      });
      this.orientation = "white";
      this.interactive = false;
      this.movable = null;
      this.fen = null;
      this.pos = /* @__PURE__ */ new Map();
      this.legalMoves = [];
      this.selected = null;
      this.targets = [];
      this.lastMove = null;
      this.checkSq = null;
      this.annotations = { arrows: [], circles: [] };
      this.sqEls = /* @__PURE__ */ new Map();
      this.pieceEls = /* @__PURE__ */ new Map();
      this._placement = null;
      this._animate = null;
      this._drag = null;
      this._promo = null;
      this._flashTimers = /* @__PURE__ */ new Map();
      this.squaresEl = document.createElement("div");
      this.squaresEl.className = "board-squares";
      this.piecesEl = document.createElement("div");
      this.piecesEl.className = "board-pieces";
      this.svgEl = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      this.svgEl.classList.add("board-svg");
      this.svgEl.setAttribute("viewBox", "0 0 100 100");
      this.svgEl.setAttribute("aria-hidden", "true");
      this.promoEl = document.createElement("div");
      this.promoEl.className = "promo";
      this.promoEl.hidden = true;
      el.append(this.squaresEl, this.piecesEl, this.svgEl, this.promoEl);
      this._buildSquares();
      this._bind();
    }
    /* ------------------------------ geometry ------------------------------ */
    squareFR(sq) {
      const fi = sq.charCodeAt(0) - 97;
      const ri = sq.charCodeAt(1) - 49;
      if (this.orientation === "white") return { col: fi, row: 7 - ri };
      return { col: 7 - fi, row: ri };
    }
    frSquare(col, row) {
      if (this.orientation === "white") return FILES[col] + (8 - row);
      return FILES[7 - col] + (row + 1);
    }
    _squareFromEvent(e) {
      const r = this.el.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      if (x < 0 || y < 0 || x >= r.width || y >= r.height) return null;
      const col = Math.min(7, Math.floor(x / r.width * 8));
      const row = Math.min(7, Math.floor(y / r.height * 8));
      return this.frSquare(col, row);
    }
    /* ------------------------------ build ------------------------------ */
    _buildSquares() {
      this.squaresEl.innerHTML = "";
      this.sqEls.clear();
      for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
          const sq = this.frSquare(col, row);
          const fi = sq.charCodeAt(0) - 97;
          const rank2 = Number(sq[1]);
          const d = document.createElement("div");
          d.className = `sq ${(fi + rank2) % 2 === 0 ? "light" : "dark"}`;
          d.dataset.square = sq;
          if (row === 7) {
            const f = document.createElement("span");
            f.className = "coord coord-file";
            f.textContent = sq[0];
            d.append(f);
          }
          if (col === 0) {
            const r = document.createElement("span");
            r.className = "coord coord-rank";
            r.textContent = sq[1];
            d.append(r);
          }
          this.squaresEl.append(d);
          this.sqEls.set(sq, d);
        }
      }
    }
    _bind() {
      this.el.addEventListener("pointerdown", (e) => this._onDown(e));
      this.el.addEventListener("contextmenu", (e) => e.preventDefault());
    }
    /* ------------------------------ public API ------------------------------ */
    setOrientation(o) {
      if (o === this.orientation) return;
      this.orientation = o;
      this._buildSquares();
      this._renderPieces(this._placement, null);
      this._renderHighlights();
      if (this.annotations) this._renderAnnotations();
    }
    flip() {
      this.setOrientation(this.orientation === "white" ? "black" : "white");
    }
    setInteractive(on, movable = null) {
      this.interactive = !!on;
      this.movable = movable;
      this.el.classList.toggle("interactive", this.interactive);
      if (!on) this.clearSelection();
      else this._renderHighlights();
    }
    setPosition(fen, { lastMove = null, checkSq = null, animate = false } = {}) {
      this.fen = fen;
      this.lastMove = lastMove;
      this.checkSq = checkSq;
      const placement = fen.split(" ")[0];
      this.pos = parsePlacement(placement);
      if (placement !== this._placement) {
        this._placement = placement;
        this._renderPieces(placement, animate ? lastMove : null);
      }
      this.clearSelection();
      this._renderHighlights();
      if (this._promo) this._hidePromo();
    }
    setLegalMoves(moves) {
      this.legalMoves = moves || [];
    }
    setAnnotations(arrows = [], circles = []) {
      this.annotations = { arrows, circles };
      this._renderAnnotations();
    }
    clearAnnotations() {
      this.annotations = { arrows: [], circles: [] };
      this._renderAnnotations();
    }
    clearSelection() {
      this.selected = null;
      this.targets = [];
      this._renderHighlights();
    }
    select(square) {
      if (!square) return this.clearSelection();
      if (this.selected === square) return this.clearSelection();
      this.selected = square;
      this.targets = this.legalMoves.filter((m) => m.from === square).map((m) => ({ to: m.to, capture: !!m.captured, promotion: m.promotion || null }));
      this._renderHighlights();
    }
    flashSquare(square, type = "bad") {
      const el = this.sqEls.get(square);
      if (!el) return;
      el.classList.remove("flash-bad", "flash-good");
      void el.offsetWidth;
      el.classList.add(type === "bad" ? "flash-bad" : "flash-good");
      clearTimeout(this._flashTimers.get(square));
      const t = setTimeout(() => el.classList.remove("flash-bad", "flash-good"), 480);
      this._flashTimers.set(square, t);
    }
    /* ------------------------------ pieces ------------------------------ */
    _renderPieces(placement, animateMove) {
      this.piecesEl.innerHTML = "";
      this.pieceEls.clear();
      if (!placement) return;
      const rows = placement.split("/");
      for (let r = 0; r < 8; r++) {
        let file2 = 0;
        for (const ch of rows[r]) {
          if (ch >= "1" && ch <= "8") {
            file2 += Number(ch);
            continue;
          }
          const lower = ch.toLowerCase();
          const color = ch === lower ? "b" : "w";
          const sq = FILES[file2] + (8 - r);
          const { col, row } = this.squareFR(sq);
          const el = document.createElement("div");
          el.className = "piece";
          el.dataset.square = sq;
          el.style.left = `${col * 12.5}%`;
          el.style.top = `${row * 12.5}%`;
          const img = document.createElement("img");
          img.src = pieceSrc(color, lower);
          img.alt = "";
          img.draggable = false;
          el.append(img);
          if (animateMove && animateMove.to === sq) {
            const from = this.squareFR(animateMove.from);
            el.style.setProperty("--dx", from.col - col);
            el.style.setProperty("--dy", from.row - row);
            el.classList.add("slide");
          }
          if (this.movable && color === this.movable) el.classList.add("movable");
          this.piecesEl.append(el);
          this.pieceEls.set(sq, el);
          file2++;
        }
      }
    }
    /* ------------------------------ highlights ------------------------------ */
    _renderHighlights() {
      for (const [sq, el] of this.sqEls) {
        el.classList.toggle("selected", sq === this.selected);
        el.classList.toggle("last", !!this.lastMove && (this.lastMove.from === sq || this.lastMove.to === sq));
        el.classList.toggle("check", sq === this.checkSq);
        const t = this.targets.find((m) => m.to === sq);
        el.classList.toggle("legal", !!t && !t.capture);
        el.classList.toggle("legal-capture", !!t && t.capture);
      }
      for (const [sq, el] of this.pieceEls) {
        el.classList.toggle("movable", !!this.movable && this.pos.get(sq)?.color === this.movable);
      }
      this.el.classList.toggle("movable-turn", this.interactive && !!this.movable);
    }
    /* ------------------------------ annotations ------------------------------ */
    _renderAnnotations() {
      const NS = "http://www.w3.org/2000/svg";
      this.svgEl.innerHTML = "";
      const center = (sq) => {
        const { col, row } = this.squareFR(sq);
        return [(col + 0.5) * 12.5, (row + 0.5) * 12.5];
      };
      for (const [from, to] of this.annotations.arrows || []) {
        const [x1, y1] = center(from);
        const [x2, y2] = center(to);
        const dx = x2 - x1;
        const dy = y2 - y1;
        const len = Math.hypot(dx, dy) || 1;
        const ux = dx / len;
        const uy = dy / len;
        const sx = x1 + ux * 5.2;
        const sy = y1 + uy * 5.2;
        const bx = x2 - ux * 6.8;
        const by = y2 - uy * 6.8;
        const line = document.createElementNS(NS, "line");
        line.setAttribute("x1", sx);
        line.setAttribute("y1", sy);
        line.setAttribute("x2", bx);
        line.setAttribute("y2", by);
        line.setAttribute("class", "arrow-line");
        this.svgEl.append(line);
        const px = -uy;
        const py = ux;
        const tipX = x2 - ux * 1.2;
        const tipY = y2 - uy * 1.2;
        const poly = document.createElementNS(NS, "polygon");
        poly.setAttribute(
          "points",
          `${tipX},${tipY} ${bx + px * 2.7},${by + py * 2.7} ${bx - px * 2.7},${by - py * 2.7}`
        );
        poly.setAttribute("class", "arrow-head");
        this.svgEl.append(poly);
      }
      for (const sq of this.annotations.circles || []) {
        const [cx, cy] = center(sq);
        const c = document.createElementNS(NS, "circle");
        c.setAttribute("cx", cx);
        c.setAttribute("cy", cy);
        c.setAttribute("r", "5.2");
        c.setAttribute("class", "mark-circle");
        this.svgEl.append(c);
      }
    }
    /* ------------------------------ interaction ------------------------------ */
    _onDown(e) {
      if (e.button !== void 0 && e.button !== 0) return;
      if (this._promo) return;
      if (!this.interactive) return;
      const sq = this._squareFromEvent(e);
      if (!sq) return;
      if (this.selected) {
        const target = this.targets.find((m) => m.to === sq);
        if (target) {
          e.preventDefault();
          const from = this.selected;
          this._clearGhostHover();
          this.clearSelection();
          this._attemptMove(from, sq);
          return;
        }
      }
      const p = this.pos.get(sq);
      if (!p || p.color !== this.movable) {
        if (this.selected) this.clearSelection();
        return;
      }
      e.preventDefault();
      this.select(sq);
      this.onSelect(sq);
      this._startDrag(e, sq);
    }
    _startDrag(e, from) {
      this._drag = {
        from,
        startX: e.clientX,
        startY: e.clientY,
        moved: false,
        id: e.pointerId,
        ghost: null,
        color: this.pos.get(from).color,
        type: this.pos.get(from).type
      };
      const onMove = (ev) => this._onDragMove(ev);
      const onUp = (ev) => this._onDragUp(ev);
      this._drag.onMove = onMove;
      this._drag.onUp = onUp;
      window.addEventListener("pointermove", onMove, { passive: false });
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
    }
    _onDragMove(e) {
      const d = this._drag;
      if (!d) return;
      const dist = Math.hypot(e.clientX - d.startX, e.clientY - d.startY);
      if (!d.moved && dist > 5) {
        d.moved = true;
        this._createGhost(d, e);
        const el = this.pieceEls.get(d.from);
        if (el) el.classList.add("dragging");
      }
      if (!d.moved) return;
      e.preventDefault();
      if (d.ghost) {
        d.ghost.style.left = `${e.clientX}px`;
        d.ghost.style.top = `${e.clientY}px`;
      }
      const sq = this._squareFromEvent(e);
      this._clearGhostHover();
      if (sq && this.targets.some((m) => m.to === sq)) {
        this.sqEls.get(sq)?.classList.add("ghost-hover");
      }
    }
    _createGhost(d, e) {
      const r = this.el.getBoundingClientRect();
      const size = r.width / 8 * 0.92;
      const ghost = document.createElement("div");
      ghost.className = "drag-ghost";
      ghost.style.width = `${size}px`;
      ghost.style.height = `${size}px`;
      ghost.style.left = `${e.clientX}px`;
      ghost.style.top = `${e.clientY}px`;
      const img = document.createElement("img");
      img.src = pieceSrc(d.color, d.type);
      img.draggable = false;
      ghost.append(img);
      document.body.append(ghost);
      d.ghost = ghost;
    }
    _onDragUp(e) {
      const d = this._drag;
      if (!d) return;
      window.removeEventListener("pointermove", d.onMove);
      window.removeEventListener("pointerup", d.onUp);
      window.removeEventListener("pointercancel", d.onUp);
      this._drag = null;
      this._clearGhostHover();
      if (d.ghost) d.ghost.remove();
      const el = this.pieceEls.get(d.from);
      if (el) el.classList.remove("dragging");
      if (!d.moved) return;
      const sq = this._squareFromEvent(e);
      if (!sq) return;
      if (sq === d.from) return;
      const target = this.targets.find((m) => m.to === sq);
      if (target) {
        this.clearSelection();
        this._attemptMove(d.from, sq);
      } else {
        const p = this.pos.get(sq);
        if (p && p.color === this.movable) {
          this.select(sq);
          this.onSelect(sq);
        }
      }
    }
    _clearGhostHover() {
      for (const el of this.sqEls.values()) el.classList.remove("ghost-hover");
    }
    _attemptMove(from, to) {
      const promo = this.targets.find((m) => m.to === to && m.promotion);
      const isPromo = promo || this.legalMoves.some((m) => m.from === from && m.to === to && m.promotion);
      if (isPromo) {
        const color = this.pos.get(from)?.color || "w";
        this.showPromotion(color, to, (piece) => {
          if (piece) this.onMove(from, to, piece);
        });
        return;
      }
      this.onMove(from, to);
    }
    /* ------------------------------ promotion ------------------------------ */
    showPromotion(color, square, cb) {
      this._hidePromo();
      this._promo = { cb };
      const size = this.el.clientWidth;
      const s = size / 8;
      const { col, row } = this.squareFR(square);
      let left = col * s + s / 2 - 28;
      left = Math.max(4, Math.min(left, size - 60));
      this.promoEl.style.left = `${left}px`;
      this.promoEl.style.top = "";
      this.promoEl.style.bottom = "";
      if (row >= 4) this.promoEl.style.bottom = `${(8 - row) * s + 4}px`;
      else this.promoEl.style.top = `${(row + 1) * s + 4}px`;
      this.promoEl.innerHTML = "";
      for (const t of ["q", "n", "r", "b"]) {
        const b = document.createElement("button");
        b.type = "button";
        b.title = { q: "Dama", n: "Caballo", r: "Torre", b: "Alfil" }[t];
        const img = document.createElement("img");
        img.src = pieceSrc(color, t);
        img.alt = b.title;
        b.append(img);
        b.addEventListener("pointerdown", (ev) => ev.stopPropagation());
        b.addEventListener("click", (ev) => {
          ev.stopPropagation();
          this._hidePromo();
          cb(t);
        });
        this.promoEl.append(b);
      }
      this.promoEl.hidden = false;
      setTimeout(() => {
        const close = (ev) => {
          if (!this.promoEl.contains(ev.target)) {
            this._hidePromo();
            document.removeEventListener("pointerdown", close, true);
          }
        };
        document.addEventListener("pointerdown", close, true);
      }, 10);
    }
    _hidePromo() {
      this.promoEl.hidden = true;
      this.promoEl.innerHTML = "";
      this._promo = null;
    }
  };
  function parsePlacement(placement) {
    const map = /* @__PURE__ */ new Map();
    const rows = placement.split("/");
    for (let r = 0; r < 8; r++) {
      let file2 = 0;
      for (const ch of rows[r]) {
        if (ch >= "1" && ch <= "8") {
          file2 += Number(ch);
          continue;
        }
        const lower = ch.toLowerCase();
        map.set(FILES[file2] + (8 - r), { type: lower, color: ch === lower ? "b" : "w" });
        file2++;
      }
    }
    return map;
  }

  // js/sound.js
  var Sound = class {
    constructor() {
      this.enabled = true;
      this.ctx = null;
    }
    _ctx() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
      }
      if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {
      });
      return this.ctx;
    }
    _note(freq, at, dur, type = "sine", vol = 0.05) {
      const ctx = this._ctx();
      if (!ctx) return;
      const t0 = ctx.currentTime + at;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(1e-4, t0);
      gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(1e-4, t0 + dur);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    }
    play(kind) {
      if (!this.enabled) return;
      try {
        switch (kind) {
          case "move":
            this._note(300, 0, 0.07, "triangle", 0.035);
            break;
          case "capture":
            this._note(150, 0, 0.09, "square", 0.028);
            this._note(220, 0.01, 0.06, "triangle", 0.025);
            break;
          case "check":
            this._note(740, 0, 0.08, "triangle", 0.04);
            this._note(990, 0.08, 0.11, "triangle", 0.035);
            break;
          case "success":
            [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this._note(f, i * 0.09, 0.22, "sine", 0.045));
            break;
          case "error":
            this._note(170, 0, 0.13, "sawtooth", 0.03);
            this._note(120, 0.09, 0.18, "sawtooth", 0.028);
            break;
          case "fall":
            this._note(160, 0, 0.25, "sine", 0.04);
            this._note(110, 0.14, 0.4, "sine", 0.035);
            break;
          case "click":
            this._note(520, 0, 0.035, "sine", 0.02);
            break;
          default:
            break;
        }
      } catch {
      }
    }
  };

  // js/lichess.js
  var DATA = typeof window !== "undefined" && window.LICHESS_DATA || { v: 1, generatedAt: null, positions: {} };
  var LICHESS_EXPLORER_API = "https://explorer.lichess.ovh/lichess";
  var ANALYZE_BASE = "https://lichess.org/analysis/";
  var analysisUrl = (fen) => `${ANALYZE_BASE}${String(fen).replace(/ /g, "_")}`;
  var gameUrl = (id) => `https://lichess.org/${id}`;
  var puzzleUrl = "https://lichess.org/training/daily";
  var tvEmbedUrl = "https://lichess.org/tv/frame?theme=brown&bg=dark&lang=es";
  var broadcastsUrl = "https://lichess.org/broadcasts";
  var tokenCreateUrl = "https://lichess.org/account/oauth/token/create";
  var DATA_GENERATED_AT = DATA.generatedAt || null;
  var DATA_POSITION_COUNT = Object.keys(DATA.positions || {}).length;
  var LI_LEVELS = [
    { id: "masters", label: "Maestros \xB7 sin cuenta", ratings: null, token: false },
    { id: "all", label: "Lichess \xB7 todos los niveles", ratings: "", token: true },
    { id: "low", label: "Lichess \xB7 \u2264 1400", ratings: "1000,1200,1400", token: true },
    { id: "mid", label: "Lichess \xB7 1600\u20131800", ratings: "1600,1800", token: true },
    { id: "high", label: "Lichess \xB7 2000", ratings: "2000", token: true },
    { id: "top", label: "Lichess \xB7 \u2265 2200", ratings: "2200,2500", token: true }
  ];
  var levelById = (id) => LI_LEVELS.find((l) => l.id === id) || LI_LEVELS[0];
  var LichessError = class extends Error {
    constructor(code, message) {
      super(message);
      this.name = "LichessError";
      this.code = code;
    }
  };
  var sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  function lsGet(key) {
    try {
      return JSON.parse(localStorage.getItem(key) || "null");
    } catch {
      return null;
    }
  }
  function lsSet(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
    }
  }
  async function request(url, { headers = {}, timeout = 15e3, allow404 = false } = {}) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeout);
    try {
      const res = await fetch(url, { headers, signal: ctrl.signal, cache: "no-store" });
      if (res.status === 404 && allow404) return null;
      if (res.status === 429) {
        throw new LichessError("rate", "Lichess ha limitado las peticiones. Espera unos segundos e int\xE9ntalo de nuevo.");
      }
      if (!res.ok) throw new LichessError("http", `Lichess respondi\xF3 con un error (${res.status}).`);
      return await res.json();
    } catch (err) {
      if (err instanceof LichessError) throw err;
      if (err?.name === "AbortError") throw new LichessError("timeout", "Lichess tard\xF3 demasiado en responder.");
      throw new LichessError("network", "No se pudo conectar con Lichess. \xBFSin conexi\xF3n?");
    } finally {
      clearTimeout(timer);
    }
  }
  function hydrateMasters(m) {
    if (!m) return null;
    if (Array.isArray(m.mv?.[0])) {
      return {
        w: m.w,
        d: m.d,
        b: m.b,
        mv: m.mv.map((a) => ({ san: a[0], uci: a[1], w: a[2], d: a[3], b: a[4], avg: 0 })),
        tg: (m.tg || []).map((a) => ({
          id: a[0],
          winner: a[1],
          white: a[2],
          whiteRating: a[3],
          black: a[4],
          blackRating: a[5],
          year: a[6]
        }))
      };
    }
    return m;
  }
  function getNode(fen) {
    const node2 = DATA.positions?.[fen];
    if (!node2) return null;
    if (!node2._hydrated) {
      node2._hydrated = true;
      if (node2.m) node2.m = hydrateMasters(node2.m);
    }
    return node2;
  }
  function trimExplorer(raw) {
    if (!raw) return null;
    const w = raw.white || 0;
    const d = raw.draws || 0;
    const b = raw.black || 0;
    const mv = (raw.moves || []).slice(0, 6).map((m) => ({
      san: m.san,
      uci: m.uci,
      w: m.white || 0,
      d: m.draws || 0,
      b: m.black || 0,
      avg: m.averageRating || 0
    }));
    const tg = (raw.topGames || []).slice(0, 3).map((g) => ({
      id: g.id,
      winner: g.winner || "draw",
      white: g.white?.name || "?",
      whiteRating: g.white?.rating || 0,
      black: g.black?.name || "?",
      blackRating: g.black?.rating || 0,
      year: g.year || null
    }));
    return { w, d, b, mv, tg };
  }
  function statsOf(exp) {
    if (!exp) return { total: 0, w: 0, d: 0, b: 0, wPct: 0, dPct: 0, bPct: 0 };
    const total = exp.w + exp.d + exp.b;
    const pct = (n) => total ? n / total * 100 : 0;
    return { total, w: exp.w, d: exp.d, b: exp.b, wPct: pct(exp.w), dPct: pct(exp.d), bPct: pct(exp.b) };
  }
  function moveStats(exp, san) {
    const s = statsOf(exp);
    const mv = exp?.mv?.find((m) => m.san === san);
    if (!mv || !s.total) return { found: false, count: 0, pct: 0, wPct: 0, dPct: 0, bPct: 0 };
    return {
      found: true,
      count: mv.w + mv.d + mv.b,
      pct: (mv.w + mv.d + mv.b) / s.total * 100,
      wPct: s.total ? mv.w / s.total * 100 : 0,
      dPct: s.total ? mv.d / s.total * 100 : 0,
      bPct: s.total ? mv.b / s.total * 100 : 0
    };
  }
  var X_CACHE_PREFIX = "trampas-ls-x-v1:";
  var X_TTL = 12 * 60 * 60 * 1e3;
  var xMem = /* @__PURE__ */ new Map();
  var xPending = /* @__PURE__ */ new Map();
  var xChain = Promise.resolve();
  var xLastStart = 0;
  async function queryLichessExplorer({ fen, ratings = "", token }) {
    if (!token) throw new LichessError("token", "Necesitas un token personal de Lichess para usar esta base de datos.");
    const cacheKey = `${ratings || "all"}|${fen}`;
    const now = Date.now();
    const mem = xMem.get(cacheKey);
    if (mem && now - mem.at < X_TTL) return mem.value;
    const stored = lsGet(X_CACHE_PREFIX + cacheKey);
    if (stored && now - stored.at < X_TTL) {
      xMem.set(cacheKey, stored);
      return stored.value;
    }
    if (xPending.has(cacheKey)) return xPending.get(cacheKey);
    const run = async () => {
      const wait = Math.max(0, 3100 - (Date.now() - xLastStart));
      if (wait) await sleep(wait);
      xLastStart = Date.now();
      const params = new URLSearchParams({ fen, speeds: "bullet,blitz,rapid,classical", moves: "6", topGames: "3" });
      if (ratings) params.set("ratings", ratings);
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 2e4);
      try {
        const res = await fetch(`${LICHESS_EXPLORER_API}?${params}`, {
          headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
          signal: ctrl.signal,
          cache: "no-store"
        });
        if (res.status === 401 || res.status === 403) {
          throw new LichessError("token", "El token de Lichess no es v\xE1lido o ha caducado.");
        }
        if (res.status === 429) {
          throw new LichessError("rate", "L\xEDmite del explorador alcanzado (20 peticiones/minuto). Espera un momento.");
        }
        if (!res.ok) throw new LichessError("http", `El explorador de Lichess respondi\xF3 ${res.status}.`);
        const exp = trimExplorer(await res.json());
        const entry = { at: Date.now(), value: exp };
        xMem.set(cacheKey, entry);
        lsSet(X_CACHE_PREFIX + cacheKey, entry);
        return exp;
      } catch (err) {
        if (err instanceof LichessError) throw err;
        if (err?.name === "AbortError") throw new LichessError("timeout", "El explorador de Lichess tard\xF3 demasiado.");
        throw new LichessError("network", "No se pudo conectar con el explorador de Lichess.");
      } finally {
        clearTimeout(timer);
        xPending.delete(cacheKey);
      }
    };
    const p = xChain.then(run, run);
    xChain = p.catch(() => {
    });
    xPending.set(cacheKey, p);
    return p;
  }
  function evalInfo(e) {
    if (!e) return null;
    const mate = typeof e.mate === "number";
    const cp = typeof e.cp === "number" ? e.cp : null;
    let whitePct = 50;
    let text = "";
    if (mate) {
      whitePct = e.mate > 0 ? 97 : 3;
      text = `${e.mate > 0 ? "+" : "\u2212"}M${Math.abs(e.mate)}`;
    } else if (cp !== null) {
      whitePct = 50 + 50 * Math.tanh(cp / 400);
      text = `${cp > 0 ? "+" : cp < 0 ? "\u2212" : ""}${(Math.abs(cp) / 100).toFixed(2)}`;
    }
    const side = mate ? e.mate > 0 ? "white" : "black" : (cp ?? 0) > 25 ? "white" : (cp ?? 0) < -25 ? "black" : "equal";
    return { mate, cp, text, whitePct, side };
  }
  function pvToSan(fen, pvUci) {
    const game = new Chess();
    try {
      game.load(fen);
    } catch {
      return [];
    }
    const out = [];
    for (const uci of String(pvUci || "").split(" ").filter(Boolean)) {
      try {
        const mv = game.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
        if (!mv) break;
        out.push(mv.san);
      } catch {
        break;
      }
    }
    return out;
  }
  var DAILY_KEY = "trampas-ls-daily-v1";
  async function fetchDailyPuzzle() {
    const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    try {
      const raw = await request("https://lichess.org/api/puzzle/daily", { timeout: 12e3 });
      const puzzle = {
        date: today,
        id: raw.puzzle?.id || "",
        rating: raw.puzzle?.rating || 0,
        plays: raw.puzzle?.plays || 0,
        themes: raw.puzzle?.themes || [],
        fen: raw.puzzle?.fen || "",
        lastMove: raw.puzzle?.lastMove || "",
        solution: raw.puzzle?.solution || [],
        gameId: raw.game?.id || ""
      };
      lsSet(DAILY_KEY, { at: Date.now(), value: puzzle });
      return { ...puzzle, stale: false };
    } catch (err) {
      const cached = lsGet(DAILY_KEY);
      if (cached?.value) return { ...cached.value, stale: true };
      throw err;
    }
  }
  function normalizeLichessGame(g) {
    return {
      id: g.id,
      url: g.id ? gameUrl(g.id) : "",
      white: g.players?.white?.user?.name || "An\xF3nimo",
      black: g.players?.black?.user?.name || "An\xF3nimo",
      whiteRating: g.players?.white?.rating || 0,
      blackRating: g.players?.black?.rating || 0,
      result: g.winner === "white" ? "1-0" : g.winner === "black" ? "0-1" : "1/2-1/2",
      speed: g.speed || "",
      createdAt: g.createdAt || null,
      moves: typeof g.moves === "string" ? g.moves.split(" ").filter(Boolean) : [],
      source: "lichess",
      variant: g.variant || "standard"
    };
  }
  async function fetchUserGames(username, { max = 50, perf = "bullet,blitz,rapid" } = {}) {
    const user = String(username || "").trim();
    if (!/^[A-Za-z0-9_-]{2,30}$/.test(user)) {
      throw new LichessError("invalid", "Escribe un usuario v\xE1lido de Lichess (letras, n\xFAmeros, _ o -).");
    }
    const params = new URLSearchParams({
      max: String(max),
      rated: "true",
      clocks: "false",
      evals: "false",
      opening: "false"
    });
    if (perf) params.set("perfType", perf);
    const url = `https://lichess.org/api/games/user/${encodeURIComponent(user)}?${params}`;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 25e3);
    try {
      const res = await fetch(url, {
        headers: { Accept: "application/x-ndjson" },
        signal: ctrl.signal,
        cache: "no-store"
      });
      if (res.status === 404) {
        throw new LichessError("notfound", `No se encontr\xF3 el usuario \xAB${user}\xBB en Lichess, o Lichess no permiti\xF3 la consulta desde este navegador.`);
      }
      if (res.status === 429) throw new LichessError("rate", "Lichess ha limitado las peticiones. Espera unos segundos.");
      if (!res.ok) throw new LichessError("http", `Lichess respondi\xF3 con un error (${res.status}).`);
      const text = await res.text();
      const games = [];
      for (const line of text.split("\n")) {
        if (!line.trim()) continue;
        try {
          const g = JSON.parse(line);
          if (g && g.id && (!g.variant || g.variant === "standard")) games.push(normalizeLichessGame(g));
        } catch {
        }
      }
      return { games, user };
    } catch (err) {
      if (err instanceof LichessError) throw err;
      if (err?.name === "AbortError") throw new LichessError("timeout", "Lichess tard\xF3 demasiado en responder.");
      throw new LichessError("network", "No se pudo conectar con Lichess. \xBFSin conexi\xF3n?");
    } finally {
      clearTimeout(timer);
    }
  }
  async function fetchTvChannels() {
    const raw = await request("https://lichess.org/api/tv/channels", { timeout: 12e3 });
    return Object.entries(raw || {}).filter(([, v]) => v && v.gameId).map(([channel, v]) => ({
      channel,
      user: v.user?.name || "?",
      title: v.user?.title || "",
      rating: v.rating || 0,
      gameId: v.gameId,
      color: v.color || ""
    }));
  }
  async function fetchTopBroadcasts() {
    const raw = await request("https://lichess.org/api/broadcast/top?nb=4", { timeout: 12e3 });
    return (raw?.active || []).slice(0, 4).map((b) => ({
      id: b.tour?.id || "",
      name: b.tour?.name || "Retransmisi\xF3n",
      slug: b.tour?.slug || "",
      tc: b.tour?.info?.tc || "",
      url: b.tour?.id ? `https://lichess.org/broadcast/${b.tour.slug}/${b.tour.id}` : broadcastsUrl
    }));
  }
  function formatDateTime(iso) {
    if (!iso) return "\u2014";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "\u2014";
    return d.toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" });
  }
  function timeAgo(iso) {
    if (!iso) return "";
    const then = new Date(iso).getTime();
    if (Number.isNaN(then)) return "";
    const days = Math.floor((Date.now() - then) / 864e5);
    if (days <= 0) return "hoy";
    if (days === 1) return "ayer";
    if (days < 30) return `hace ${days} d\xEDas`;
    const months = Math.floor(days / 30);
    if (months < 12) return `hace ${months} ${months === 1 ? "mes" : "meses"}`;
    const years = Math.floor(days / 365);
    return `hace ${years} ${years === 1 ? "a\xF1o" : "a\xF1os"}`;
  }
  var fmtNum = (n) => n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e4 ? `${Math.round(n / 1e3)}k` : n >= 1e3 ? `${(n / 1e3).toFixed(1)}k` : String(n);
  var fmtPct = (n) => `${n >= 10 ? Math.round(n) : n >= 1 ? n.toFixed(1) : n > 0 ? "<1" : "0"}%`;
  function miniBoardHTML(fen, { lastMove = "", orientation = "white" } = {}) {
    const rows = String(fen || "").split(" ")[0].split("/");
    const board2 = [];
    for (const row of rows) {
      const line = [];
      for (const ch of row) {
        if (ch >= "1" && ch <= "8") for (let i = 0; i < Number(ch); i++) line.push(null);
        else line.push(ch);
      }
      board2.push(line);
    }
    if (board2.length !== 8) return '<div class="mini-board empty"></div>';
    const lastFrom = lastMove.slice(0, 2);
    const lastTo = lastMove.slice(2, 4);
    const files = "abcdefgh";
    let html = `<div class="mini-board" role="img" aria-label="Posici\xF3n de ajedrez">`;
    const rowOrder = orientation === "white" ? [0, 1, 2, 3, 4, 5, 6, 7] : [7, 6, 5, 4, 3, 2, 1, 0];
    const colOrder = orientation === "white" ? [0, 1, 2, 3, 4, 5, 6, 7] : [7, 6, 5, 4, 3, 2, 1, 0];
    for (const r of rowOrder) {
      for (const c of colOrder) {
        const sq = files[c] + (8 - r);
        const piece = board2[r]?.[c];
        const dark = (c + r) % 2 === 1;
        const hl = sq === lastFrom || sq === lastTo ? " last" : "";
        const img = piece ? `<img src="js/pieces/${piece === piece.toLowerCase() ? "b" : "w"}${piece.toUpperCase()}.svg" alt="" />` : "";
        html += `<span class="mb-sq ${dark ? "dark" : "light"}${hl}">${img}</span>`;
      }
    }
    return html + "</div>";
  }

  // js/radar.js
  var turnAt = (ply) => ply % 2 === 0 ? "white" : "black";
  function commonPrefix(a, b) {
    const n = Math.min(a.length, b.length);
    let k = 0;
    while (k < n && a[k] === b[k]) k++;
    return k;
  }
  function userResult(game, userColor) {
    if (!userColor) return null;
    if (game.result === "1/2-1/2" || game.result === "*") return game.result === "*" ? null : "draw";
    const winner = game.result === "1-0" ? "white" : "black";
    return winner === userColor ? "win" : "loss";
  }
  function gameRef(game, userColor, extra = {}) {
    return {
      id: game.id,
      url: game.url || "",
      white: game.white,
      black: game.black,
      whiteRating: game.whiteRating || 0,
      blackRating: game.blackRating || 0,
      result: game.result,
      speed: game.speed || "",
      createdAt: game.createdAt || null,
      userResult: userResult(game, userColor),
      userColor: userColor || null,
      ...extra
    };
  }
  function analyzeGames(games, { username = null } = {}) {
    const uname = username ? String(username).toLowerCase() : null;
    const trapMap = new Map(
      TRAPS.map((t) => [
        t.id,
        { id: t.id, name: t.name, eco: t.eco, trap: t, fallen: [], tended: [], avoided: [], opponentAvoided: [] }
      ])
    );
    const openingMap = /* @__PURE__ */ new Map();
    const enriched = [];
    let noOpening = 0;
    for (const game of games) {
      const moves = game.moves || [];
      const whiteName = String(game.white || "").toLowerCase();
      const blackName = String(game.black || "").toLowerCase();
      let userColor = null;
      if (uname) {
        if (whiteName === uname) userColor = "white";
        else if (blackName === uname) userColor = "black";
      }
      let fell = null;
      let avoided = null;
      for (const t of TRAPS) {
        const line = t.moves.map((m) => m.san);
        const need = t.criticalPly + 1;
        const k = commonPrefix(moves, line);
        if (k >= need) {
          if (!fell || t.criticalPly > fell.trap.criticalPly) fell = { trap: t, k };
        } else if (k === t.criticalPly && moves.length > t.criticalPly && t.criticalPly < line.length && t.criticalPly >= 4) {
          if (!avoided || t.criticalPly > avoided.trap.criticalPly) avoided = { trap: t, k };
        }
      }
      const ref = gameRef(game, userColor);
      let trapInfo = null;
      if (fell) {
        const t = fell.trap;
        const victimColor = turnAt(t.criticalPly);
        const attackerColor = opposite(victimColor);
        const stats = trapMap.get(t.id);
        if (userColor) {
          if (victimColor === userColor) stats.fallen.push(ref);
          else stats.tended.push(ref);
        } else {
          stats.fallen.push({ ...ref, victimColor, attackerColor });
        }
        trapInfo = { id: t.id, type: "fell", victimColor, played: moves[t.criticalPly], expected: t.moves[t.criticalPly].san };
      } else if (avoided) {
        const t = avoided.trap;
        const victimColor = turnAt(t.criticalPly);
        const attackerColor = opposite(victimColor);
        const played = moves[t.criticalPly];
        const isSafe = (t.safe || []).some((s) => s.san === played);
        if (isSafe) {
          const stats = trapMap.get(t.id);
          if (userColor) {
            if (victimColor === userColor) stats.avoided.push({ ...ref, played });
            else stats.opponentAvoided.push({ ...ref, played });
          } else {
            stats.avoided.push({ ...ref, played, victimColor, attackerColor });
          }
          trapInfo = { id: t.id, type: "avoided", victimColor, played, expected: t.moves[t.criticalPly].san };
        } else {
          trapInfo = { id: t.id, type: "deviated", victimColor, played, expected: t.moves[t.criticalPly].san };
        }
      }
      let best = null;
      for (const opening of OPENINGS) {
        for (const variation of opening.variations) {
          const line = variation.line.map((m) => m.san);
          const k = commonPrefix(moves, line);
          if (k > (best?.k || 0)) best = { opening, variation, k, line };
        }
      }
      let openingInfo = null;
      if (best && best.k >= 4) {
        openingInfo = {
          openingId: best.opening.id,
          openingName: best.opening.name,
          variationId: best.variation.id,
          variationName: best.variation.name,
          matchedPlies: best.k,
          totalPlies: best.line.length,
          divergedAt: best.k < best.line.length && moves.length > best.k ? { played: moves[best.k], expected: best.line[best.k] } : null
        };
        let entry = openingMap.get(best.opening.id);
        if (!entry) {
          entry = {
            id: best.opening.id,
            name: best.opening.name,
            eco: best.opening.eco,
            side: best.opening.side,
            count: 0,
            wins: 0,
            draws: 0,
            losses: 0,
            games: [],
            variations: /* @__PURE__ */ new Map()
          };
          openingMap.set(best.opening.id, entry);
        }
        entry.count++;
        if (ref.userResult === "win") entry.wins++;
        else if (ref.userResult === "draw") entry.draws++;
        else if (ref.userResult === "loss") entry.losses++;
        entry.games.push(ref);
        const vkey = best.variation.id;
        const v = entry.variations.get(vkey) || { id: vkey, name: best.variation.name, count: 0, maxPlies: 0 };
        v.count++;
        v.maxPlies = Math.max(v.maxPlies, best.k);
        entry.variations.set(vkey, v);
      } else {
        noOpening++;
      }
      enriched.push({ ...ref, trap: trapInfo, opening: openingInfo });
    }
    const traps = [...trapMap.values()].filter((t) => t.fallen.length || t.tended.length || t.avoided.length || t.opponentAvoided.length);
    const openings = [...openingMap.values()].map((o) => ({
      ...o,
      variations: [...o.variations.values()].sort((a, b) => b.count - a.count || b.maxPlies - a.maxPlies)
    })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "es"));
    return {
      user: username || null,
      totalGames: games.length,
      recognizedOpenings: games.length - noOpening,
      traps,
      openings,
      games: enriched,
      totals: {
        fallen: traps.reduce((n, t) => n + t.fallen.length, 0),
        tended: traps.reduce((n, t) => n + t.tended.length, 0),
        avoided: traps.reduce((n, t) => n + t.avoided.length, 0),
        trapGames: traps.reduce((n, t) => n + t.fallen.length + t.tended.length + t.avoided.length + t.opponentAvoided.length, 0)
      }
    };
  }
  var START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
  function splitPgn(text) {
    const src = String(text || "").replace(/\r\n?/g, "\n").trim();
    if (!src) return [];
    const starts = [];
    const re = /^[ \t]*\[Event[ \t]+"[^"]*"\][ \t]*$/gm;
    let m;
    while (m = re.exec(src)) starts.push(m.index);
    if (!starts.length) return [src];
    return starts.map((start, i) => src.slice(start, starts[i + 1] ?? src.length).trim()).filter(Boolean);
  }
  function parsePgnGames(text) {
    const chunks = splitPgn(text);
    const games = [];
    let skipped = 0;
    for (const chunk of chunks) {
      const chess = new Chess();
      try {
        chess.loadPgn(chunk, { strict: false });
      } catch {
        skipped++;
        continue;
      }
      const h = chess.getHeaders();
      if (h.SetUp === "1" || h.FEN && h.FEN !== START_FEN) {
        skipped++;
        continue;
      }
      if (h.Variant && !/^(standard|chess|normal)$/i.test(h.Variant.trim())) {
        skipped++;
        continue;
      }
      const moves = chess.history();
      if (!moves.length) {
        skipped++;
        continue;
      }
      let result = h.Result || "*";
      if (!["1-0", "0-1", "1/2-1/2"].includes(result)) result = "*";
      const site = h.Site || "";
      const idMatch = site.match(/lichess\.org\/([A-Za-z0-9]{8,})/);
      const dateParts = (h.Date || "").match(/^(\d{4})\.(\d{2})\.(\d{2})$/);
      const createdAt = dateParts ? Date.UTC(Number(dateParts[1]), Number(dateParts[2]) - 1, Number(dateParts[3])) : null;
      games.push({
        id: idMatch ? idMatch[1] : `pgn-${games.length + 1}`,
        url: idMatch ? `https://lichess.org/${idMatch[1]}` : "",
        white: h.White || "Blancas",
        black: h.Black || "Negras",
        whiteRating: parseInt(h.WhiteElo, 10) || 0,
        blackRating: parseInt(h.BlackElo, 10) || 0,
        result,
        speed: h.TimeControl || h.Event || "",
        createdAt,
        moves,
        source: "pgn",
        event: h.Event || ""
      });
    }
    return { games, skipped, total: chunks.length };
  }

  // js/engine.js
  function parseInfo(line) {
    if (!line.includes(" score ")) return null;
    const depthM = line.match(/ depth (\d+)/);
    const scoreM = line.match(/ score (cp|mate) (-?\d+)/);
    if (!scoreM) return null;
    const pvM = line.match(/ pv (.+?)(?: bmc |$)/);
    const info = {
      depth: depthM ? Number(depthM[1]) : 0,
      pv: pvM ? pvM[1].trim().split(/\s+/).slice(0, 8) : []
    };
    if (scoreM[1] === "mate") info.mate = Number(scoreM[2]);
    else info.cp = Number(scoreM[2]);
    return info;
  }
  var Stockfish = class {
    constructor(url = "js/engine/stockfish.js") {
      this.url = url;
      this.worker = null;
      this.readyPromise = null;
      this._readyResolve = null;
      this._ready = false;
      this._readyReject = null;
      this.onInfo = null;
      this.bestResolve = null;
      this._pendingPromise = null;
    }
    get available() {
      return typeof Worker !== "undefined";
    }
    init() {
      if (this.readyPromise) return this.readyPromise;
      this.readyPromise = new Promise((resolve, reject) => {
        let settled = false;
        this._readyResolve = () => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          resolve();
        };
        this._readyReject = (err) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          reject(err);
        };
        const timer = setTimeout(() => this._readyReject(new Error("Stockfish tard\xF3 demasiado en cargar.")), 2e4);
        try {
          if (typeof Worker === "undefined") throw new Error("sin Web Worker");
          this.worker = new Worker(this.url);
        } catch {
          this._readyReject(new Error("No se pudo iniciar el motor. Abre la web por HTTP/HTTPS."));
          return;
        }
        this.worker.onerror = () => {
          this._readyReject(new Error("No se pudo cargar Stockfish. Abre la web por HTTP/HTTPS."));
        };
        this.worker.onmessage = (e) => {
          const text = typeof e.data === "string" ? e.data : String(e.data ?? "");
          for (const raw of text.split("\n")) this._line(raw.trim());
        };
        this.post("uci");
      });
      return this.readyPromise;
    }
    post(cmd) {
      try {
        this.worker?.postMessage(cmd);
      } catch {
      }
    }
    _line(line) {
      if (!line) return;
      if (line === "uciok") {
        this.post("setoption name Move Overhead value 30");
        this.post("isready");
        return;
      }
      if (line === "readyok") {
        if (!this._ready) {
          this._ready = true;
          this._readyResolve?.();
        }
        return;
      }
      if (line.startsWith("info ") && line.includes(" score ")) {
        const info = parseInfo(line);
        if (info && this.onInfo) this.onInfo(info);
        return;
      }
      if (line.startsWith("bestmove")) {
        const token = line.split(/\s+/)[1];
        const resolve = this.bestResolve;
        this.bestResolve = null;
        if (!resolve) return;
        if (!token || token === "(none)" || token.length < 4) resolve(null);
        else resolve({ from: token.slice(0, 2), to: token.slice(2, 4), promotion: token[4] || void 0 });
      }
    }
    /** Pide la mejor jugada para un FEN. Devuelve {from,to,promotion} o null. */
    async go({ fen, skill = 20, depth = 10, onInfo = null }) {
      await this.init();
      if (this._pendingPromise) {
        this.stop();
        await this._pendingPromise;
      }
      this.onInfo = onInfo;
      this.post("setoption name Skill Level value " + Math.max(0, Math.min(20, Math.round(skill))));
      this.post("ucinewgame");
      this.post("isready");
      this.post(`position fen ${fen}`);
      this.post(`go depth ${Math.max(1, Math.round(depth))}`);
      let resolveOuter;
      let resolvePending;
      const result = new Promise((resolve) => {
        resolveOuter = resolve;
      });
      this._pendingPromise = new Promise((resolve) => {
        resolvePending = resolve;
      });
      this.bestResolve = (mv) => {
        this.bestResolve = null;
        this._pendingPromise = null;
        resolvePending(mv);
        resolveOuter(mv);
      };
      return result;
    }
    stop() {
      this.post("stop");
    }
    quit() {
      this.bestResolve = null;
      this._pendingPromise = null;
      this.onInfo = null;
      try {
        this.post("quit");
        this.worker?.terminate();
      } catch {
      }
      this.worker = null;
      this.readyPromise = null;
      this._ready = false;
      this._readyResolve = null;
      this._readyReject = null;
    }
  };

  // js/app.js
  var STORE_KEY = "trampas-apertura-v1";
  var XP = { learned: 15, executed: 30, survived: 25 };
  var OPENING_XP = { learned: 10, practiced: 20, quiz: 15 };
  var RANKS = [
    { at: 0, name: "Pe\xF3n" },
    { at: 150, name: "Caballo" },
    { at: 400, name: "Alfil" },
    { at: 750, name: "Torre" },
    { at: 1200, name: "Dama" },
    { at: 1800, name: "Rey" },
    { at: 2400, name: "Gran Maestro" }
  ];
  var VERDICT = {
    best: { sym: "!!", cls: "best", label: "Mejor jugada" },
    trap: { sym: "!?", cls: "trap", label: "Trampa" },
    blunder: { sym: "??", cls: "blunder", label: "Error" },
    only: { sym: "!", cls: "only", label: "\xDAnica" },
    good: { sym: "!", cls: "good", label: "Buena" },
    book: { sym: "", cls: "book", label: "De libro" },
    key: { sym: "\u2605", cls: "best", label: "Jugada clave" }
  };
  var PIECE_ES = { p: "pe\xF3n", n: "caballo", b: "alfil", r: "torre", q: "dama", k: "rey" };
  var MODE_LABEL = { learn: "Aprender", execute: "Atacar", survive: "Defenderte" };
  var AWARD_LABEL = { learned: "Aprender", executed: "Atacar", survived: "Defenderte", practiced: "Pr\xE1ctica", quiz: "Reto" };
  var awardLabel = (kind) => state.view === "openings" ? { learned: "Lecci\xF3n", practiced: "Pr\xE1ctica", quiz: "Reto" }[kind] || kind : AWARD_LABEL[kind];
  var $ = (s, root = document) => root.querySelector(s);
  var $$ = (s, root = document) => [...root.querySelectorAll(s)];
  var sleep2 = (ms) => new Promise((r) => setTimeout(r, ms));
  var turnAt2 = (ply) => ply % 2 === 0 ? "white" : "black";
  var colorOf = (game) => game.turn() === "w" ? "white" : "black";
  var article = (p) => p === "q" || p === "r" ? "la" : "el";
  var isMobile = () => window.matchMedia("(max-width: 860px)").matches;
  var sound = new Sound();
  var state = {
    view: "traps",
    trapId: TRAPS[0].id,
    openingId: OPENINGS[0].id,
    variationId: OPENINGS[0].variations[0].id,
    practiceSide: null,
    quizPly: null,
    quizSide: null,
    quizExpected: null,
    quizBad: null,
    quizReady: false,
    mode: "learn",
    orientation: "white",
    game: new Chess(),
    ply: 0,
    cursor: 0,
    lastMove: null,
    lastNote: null,
    animateNext: false,
    log: [],
    attempts: 0,
    hintLevel: 0,
    busy: false,
    finished: false,
    waitingDefense: false,
    outcome: null,
    outcomeText: "",
    feedback: null,
    result: null,
    autoPlay: false,
    autoToken: 0,
    run: 0,
    timer: null,
    query: "",
    family: "all",
    pendingOnly: false,
    popularOnly: false
  };
  function currentVariation() {
    const opening = getOpening(state.openingId) || OPENINGS[0];
    const variation = getVariation(opening, state.variationId) || opening.variations[0];
    return { opening, variation };
  }
  function lesson() {
    if (state.view === "openings") {
      const { opening, variation } = currentVariation();
      return {
        ...variation,
        side: opening.side,
        moves: variation.line,
        intro: variation.idea,
        keyIdea: variation.plan,
        finishNote: variation.finish,
        result: "lesson",
        isOpening: true,
        opening
      };
    }
    return getTrap(state.trapId);
  }
  function loadStore() {
    const fresh = { traps: {}, openings: {}, sound: true, welcomed: false };
    let raw = null;
    try {
      raw = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
    } catch {
      raw = null;
    }
    if (!raw || typeof raw !== "object") return fresh;
    const s = { traps: {}, openings: {}, sound: raw.sound !== false, welcomed: !!raw.welcomed };
    for (const [id, v] of Object.entries(raw.traps || {})) {
      if (!getTrap(id) || !v) continue;
      s.traps[id] = {
        learned: !!v.learned,
        executed: !!v.executed,
        survived: !!v.survived,
        fallen: !!v.fallen
      };
    }
    for (const [key, v] of Object.entries(raw.openings || {})) {
      if (!v || typeof key !== "string") continue;
      const [oid, vid] = key.split("/");
      const o = getOpening(oid);
      if (!o || !getVariation(o, vid)) continue;
      s.openings[key] = { learned: !!v.learned, practiced: !!v.practiced, quiz: !!v.quiz };
    }
    return s;
  }
  function saveStore() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(store));
    } catch {
    }
  }
  var store = loadStore();
  var LICHESS_SETTINGS_KEY = "trampas-lichess-v1";
  function loadLichessSettings() {
    const fresh = { source: "masters", token: "", liveTab: "user" };
    try {
      const raw = JSON.parse(localStorage.getItem(LICHESS_SETTINGS_KEY) || "null");
      if (!raw || typeof raw !== "object") return fresh;
      return {
        source: LI_LEVELS.some((l) => l.id === raw.source) ? raw.source : "masters",
        token: typeof raw.token === "string" ? raw.token : "",
        liveTab: raw.liveTab === "pgn" ? "pgn" : "user"
      };
    } catch {
      return fresh;
    }
  }
  function saveLichessSettings() {
    try {
      localStorage.setItem(LICHESS_SETTINGS_KEY, JSON.stringify(lsSettings));
    } catch {
    }
  }
  var lsSettings = loadLichessSettings();
  var VIEW_SETTINGS_KEY = "trampas-view-v1";
  var BOARD_THEMES = [
    { id: "verde", name: "Verde cl\xE1sico" },
    { id: "madera", name: "Madera" },
    { id: "azul", name: "Azul noche" },
    { id: "piedra", name: "Piedra" }
  ];
  function loadViewSettings() {
    const fresh = { theme: "verde", sidebarCollapsed: false };
    try {
      const raw = JSON.parse(localStorage.getItem(VIEW_SETTINGS_KEY) || "null");
      if (!raw || typeof raw !== "object") return fresh;
      return {
        theme: BOARD_THEMES.some((t) => t.id === raw.theme) ? raw.theme : "verde",
        sidebarCollapsed: !!raw.sidebarCollapsed
      };
    } catch {
      return fresh;
    }
  }
  var viewSettings = loadViewSettings();
  function saveViewSettings() {
    if (!isMobile()) viewSettings.sidebarCollapsed = document.body.classList.contains("sidebar-collapsed");
    try {
      localStorage.setItem(VIEW_SETTINGS_KEY, JSON.stringify(viewSettings));
    } catch {
    }
  }
  function applyBoardTheme(id) {
    const t = BOARD_THEMES.find((x) => x.id === id) || BOARD_THEMES[0];
    viewSettings.theme = t.id;
    document.documentElement.dataset.board = t.id;
    return t;
  }
  function cycleBoardTheme() {
    const i = BOARD_THEMES.findIndex((t) => t.id === viewSettings.theme);
    const next = BOARD_THEMES[(i + 1) % BOARD_THEMES.length];
    applyBoardTheme(next.id);
    saveViewSettings();
    renderEvalRail();
    toast(`Tema del tablero: ${next.name}`);
  }
  var record = (id = state.trapId) => store.traps[id] || {};
  var isDominated = (id) => {
    const r = record(id);
    return !!(r.learned && r.executed && r.survived);
  };
  var dominatedCount = () => TRAPS.filter((t) => isDominated(t.id)).length;
  var variationRecord = (key) => store.openings[key] || {};
  var variationDone = (key) => {
    const r = variationRecord(key);
    return !!(r.learned && r.practiced && r.quiz);
  };
  var openingDoneCount = (opening) => opening.variations.filter((v) => variationDone(openingKey(opening, v))).length;
  var openingsDone = () => OPENINGS.reduce((n, o) => n + openingDoneCount(o), 0);
  var totalXp = () => {
    let xp = 0;
    for (const r of Object.values(store.traps)) {
      xp += (r.learned ? XP.learned : 0) + (r.executed ? XP.executed : 0) + (r.survived ? XP.survived : 0);
    }
    for (const r of Object.values(store.openings)) {
      xp += (r.learned ? OPENING_XP.learned : 0) + (r.practiced ? OPENING_XP.practiced : 0) + (r.quiz ? OPENING_XP.quiz : 0);
    }
    return xp;
  };
  function rankFor(xp) {
    let index = 0;
    for (let i = 0; i < RANKS.length; i++) if (xp >= RANKS[i].at) index = i;
    const cur = RANKS[index];
    const next = RANKS[index + 1] || null;
    const pct = next ? Math.round((xp - cur.at) / (next.at - cur.at) * 100) : 100;
    return { index, name: cur.name, next, pct: Math.max(0, Math.min(100, pct)) };
  }
  function lineState(n, t = lesson()) {
    const game = new Chess();
    let last = null;
    for (let i = 0; i < n; i++) last = game.move(t.moves[i].san);
    return { game, last };
  }
  function fenAfterMoves(moves, n) {
    const game = new Chess();
    for (let i = 0; i < n; i++) game.move(moves[i].san);
    return game.fen();
  }
  var popularityCache = null;
  function popularity() {
    if (popularityCache) return popularityCache;
    const traps = {};
    for (const t of TRAPS) {
      const criticalFen = fenAfterMoves(t.moves, t.criticalPly);
      const exp = getNode(criticalFen)?.m || null;
      const st = statsOf(exp);
      const blunder = t.moves[t.criticalPly]?.san || "";
      const ms = moveStats(exp, blunder);
      const safePct = (t.safe || []).reduce((n, s) => n + moveStats(exp, s.san).pct, 0);
      traps[t.id] = { weight: st.total, fallPct: ms.pct, safePct, blunder, criticalFen, exp };
    }
    const openings = {};
    for (const o of OPENINGS) {
      let best = { weight: 0, variation: null, finalFen: "" };
      for (const v of o.variations) {
        const finalFen = fenAfterMoves(v.line, v.line.length);
        const total = statsOf(getNode(finalFen)?.m || null).total;
        if (total > best.weight) best = { weight: total, variation: v, finalFen };
      }
      openings[o.id] = best;
    }
    const median = (arr) => {
      const positive = arr.filter((n) => n > 0).sort((a, b) => a - b);
      return positive.length ? positive[Math.floor(positive.length / 2)] : Infinity;
    };
    const trapThreshold = median(Object.values(traps).map((x) => x.weight));
    const openThreshold = median(Object.values(openings).map((x) => x.weight));
    popularityCache = { traps, openings, trapThreshold, openThreshold };
    return popularityCache;
  }
  function isTrapPopular(t) {
    const p = popularity();
    return p.traps[t.id].weight > 0 && p.traps[t.id].weight >= p.trapThreshold;
  }
  function isOpeningPopular(o) {
    const p = popularity();
    return p.openings[o.id].weight > 0 && p.openings[o.id].weight >= p.openThreshold;
  }
  function kingSquare(game, color) {
    for (const row of game.board()) {
      for (const p of row) {
        if (p && p.type === "k" && p.color === color) return p.square;
      }
    }
    return null;
  }
  function resultLabel(t) {
    if (t.result === "material") return "Gana pieza";
    let idx = -1;
    t.moves.forEach((m, i) => {
      if (m.san.includes("#")) idx = i;
    });
    if (idx === -1) return "Mate";
    return `Mate en ${Math.ceil((idx + 1) / 2)}`;
  }
  var starsFor = (t) => "\u2605".repeat(t.difficulty) + "\u2606".repeat(3 - t.difficulty);
  var famName = (id) => FAMILIES.find((f) => f.id === id)?.name || "";
  function currentUserSide() {
    if (state.view === "openings") {
      const { opening } = currentVariation();
      if (state.mode === "quiz") return state.quizSide || opening.side;
      if (state.mode === "execute") {
        return state.practiceSide === "white" || state.practiceSide === "black" ? state.practiceSide : opening.side;
      }
      return opening.side;
    }
    return lesson().side;
  }
  var modeOrientation = () => {
    if (state.view === "openings") return currentUserSide();
    return state.mode === "survive" ? opposite(lesson().side) : lesson().side;
  };
  var moveLabel = (ply, san) => `${Math.floor(ply / 2) + 1}${ply % 2 === 0 ? "." : "..."} ${san}`;
  function soundFor(mv) {
    if (!mv) return;
    if (mv.san?.includes("#")) sound.play("check");
    else if (mv.san?.includes("+")) sound.play("check");
    else if (mv.captured) sound.play("capture");
    else sound.play("move");
  }
  function pushLog(mv, entry, you, ply) {
    state.log.push({ san: mv.san, note: entry?.note || "", you, ply, verdict: entry?.verdict });
  }
  var els = {
    board: $("#board"),
    boardShell: $("#boardShell"),
    boardControls: $("#boardControls"),
    statusBar: $("#statusBar"),
    statusText: $("#statusText"),
    statusDot: $("#statusDot"),
    stageEco: $("#stageEco"),
    stageFamily: $("#stageFamily"),
    stageSideBadge: $("#stageSideBadge"),
    stageResult: $("#stageResult"),
    stageStars: $("#stageStars"),
    stageTitle: $("#stageTitle"),
    stageTagline: $("#stageTagline"),
    modeTabs: $("#modeTabs"),
    panelContent: $("#panelContent"),
    panelFoot: $("#panelFoot"),
    trapList: $("#trapList"),
    resultCount: $("#resultCount"),
    familyChips: $("#familyChips"),
    searchInput: $("#searchInput"),
    pendingBtn: $("#pendingBtn"),
    popularBtn: $("#popularBtn"),
    radarBtn: $("#radarBtn"),
    liveBtn: $("#liveBtn"),
    analyzeLink: $("#analyzeLink"),
    engineBtn: $("#engineBtn"),
    themeBtn: $("#themeBtn"),
    shareBtn: $("#shareBtn"),
    sidebar: $("#sidebar"),
    scrim: $("#scrim"),
    menuBtn: $("#menuBtn"),
    closeSidebar: $("#closeSidebar"),
    soundBtn: $("#soundBtn"),
    helpBtn: $("#helpBtn"),
    helpDialog: $("#helpDialog"),
    welcomeDialog: $("#welcomeDialog"),
    resetBtn: $("#resetBtn"),
    startBtn: $("#startBtn"),
    browseBtn: $("#browseBtn"),
    flipBtn: $("#flipBtn"),
    brand: $("#brand"),
    resultLayer: $("#resultLayer"),
    hintLine: $("#hintLine"),
    toast: $("#toast"),
    rankName: $("#rankName"),
    xpText: $("#xpText"),
    xpFill: $("#xpFill"),
    xpWidget: $("#xpWidget"),
    progressRing: $("#progressRing"),
    ringLabel: $("#ringLabel"),
    sideDominated: $("#sideDominated"),
    sideProgressLabel: $("#sideProgressLabel"),
    sideFootText: $("#sideFootText"),
    viewSwitch: $("#viewSwitch"),
    openingsBtn: $("#openingsBtn")
  };
  var board = null;
  var toastTimer = null;
  function init() {
    document.body.classList.toggle("muted", !store.sound);
    sound.enabled = store.sound;
    applyBoardTheme(viewSettings.theme);
    if (viewSettings.sidebarCollapsed && !isMobile()) document.body.classList.add("sidebar-collapsed");
    if (els.menuBtn) {
      els.menuBtn.setAttribute("aria-expanded", String(isMobile() ? false : !viewSettings.sidebarCollapsed));
    }
    board = new Board(els.board, { onMove: onBoardMove });
    const totalPlies = TRAPS.reduce((n, t) => n + t.moves.length, 0) + OPENINGS.reduce((n, o) => n + o.variations.reduce((m, v) => m + v.line.length, 0), 0);
    const wt = $("#welcomeTrapCount");
    const wv = $("#welcomeVariationCount");
    const wp = $("#welcomePlies");
    if (wt) wt.textContent = TRAPS.length;
    if (wv) wv.textContent = totalVariations;
    if (wp) wp.textContent = totalPlies;
    const ho = $("#helpOpeningCount");
    const hv = $("#helpVariationCount");
    if (ho) ho.textContent = OPENINGS.length;
    if (hv) hv.textContent = totalVariations;
    renderChips();
    bindEvents();
    renderViewChrome();
    renderStats();
    selectTrap(TRAPS[0].id);
    preloadPieces();
    registerServiceWorker();
    if (!store.welcomed) {
      setTimeout(() => {
        if (!store.welcomed) showDialog("welcomeDialog");
      }, 700);
    }
  }
  function preloadPieces() {
    for (const c of ["w", "b"]) for (const t of ["k", "q", "r", "b", "n", "p"]) {
      const img = new Image();
      img.src = pieceSrc(c, t);
    }
  }
  function showDialog(id) {
    const d = document.getElementById(id);
    if (d && !d.open) d.showModal();
  }
  function bindEvents() {
    els.menuBtn.addEventListener("click", toggleSidebar);
    els.closeSidebar.addEventListener("click", () => {
      if (isMobile()) closeSidebar();
      else collapseSidebar();
    });
    els.scrim.addEventListener("click", closeSidebar);
    if (els.themeBtn) els.themeBtn.addEventListener("click", cycleBoardTheme);
    els.soundBtn.addEventListener("click", toggleSound);
    els.helpBtn.addEventListener("click", () => showDialog("helpDialog"));
    els.flipBtn.addEventListener("click", flipBoard);
    els.brand.addEventListener("click", (e) => {
      e.preventDefault();
      if (state.view === "openings") selectOpening(OPENINGS[0].id);
      else selectTrap(TRAPS[0].id);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    els.viewSwitch.addEventListener("click", (e) => {
      const b = e.target.closest("[data-view]");
      if (b) setView(b.dataset.view);
    });
    els.modeTabs.addEventListener("click", (e) => {
      const b = e.target.closest("[data-mode]");
      if (b) setMode(b.dataset.mode);
    });
    els.familyChips.addEventListener("click", (e) => {
      const b = e.target.closest("[data-family]");
      if (!b) return;
      state.family = b.dataset.family;
      renderChips();
      renderLibrary();
    });
    els.searchInput.addEventListener("input", () => {
      state.query = els.searchInput.value;
      renderLibrary();
    });
    els.pendingBtn.addEventListener("click", () => {
      state.pendingOnly = !state.pendingOnly;
      els.pendingBtn.setAttribute("aria-pressed", String(state.pendingOnly));
      renderLibrary();
    });
    els.popularBtn.addEventListener("click", () => {
      state.popularOnly = !state.popularOnly;
      els.popularBtn.setAttribute("aria-pressed", String(state.popularOnly));
      renderLibrary();
    });
    els.radarBtn.addEventListener("click", openRadar);
    els.liveBtn.addEventListener("click", openLive);
    if (els.shareBtn) els.shareBtn.addEventListener("click", openShare);
    if (els.engineBtn) els.engineBtn.addEventListener("click", openEngine);
    els.trapList.addEventListener("click", (e) => {
      const b = e.target.closest("[data-id]");
      if (!b) return;
      if (state.view === "openings") selectOpening(b.dataset.id, { scroll: true });
      else selectTrap(b.dataset.id, { scroll: true });
    });
    els.boardControls.addEventListener("click", (e) => {
      const b = e.target.closest("[data-act]");
      if (b) handleAction(b.dataset.act);
    });
    els.panelFoot.addEventListener("click", (e) => {
      const b = e.target.closest("[data-act]");
      if (b) handleAction(b.dataset.act);
    });
    els.panelContent.addEventListener("click", (e) => {
      const ps = e.target.closest("[data-practice-side]");
      if (ps) {
        setPracticeSide(ps.dataset.practiceSide);
        return;
      }
      const v = e.target.closest("[data-var]");
      if (v) {
        selectVariation(v.dataset.var, { keepMode: false });
        return;
      }
      const m = e.target.closest("[data-move]");
      if (m && state.mode === "learn") {
        stopAuto();
        learnGo(Number(m.dataset.move));
      }
    });
    els.resultLayer.addEventListener("click", (e) => {
      const b = e.target.closest("[data-act]");
      if (!b) {
        if (e.target === els.resultLayer) hideResult();
        return;
      }
      const act = b.dataset.act;
      if (act === "next") nextLesson();
      else if (act === "retry") resetCurrent();
      else if (act === "learn") gotoLearn(Number(b.dataset.ply || 0));
      else if (act === "close") hideResult();
    });
    $$("[data-close]").forEach(
      (b) => b.addEventListener("click", () => {
        const d = document.getElementById(b.dataset.close);
        if (d) d.close();
      })
    );
    els.welcomeDialog.addEventListener("close", () => {
      if (!store.welcomed) {
        store.welcomed = true;
        saveStore();
      }
    });
    els.startBtn.addEventListener("click", () => {
      store.welcomed = true;
      saveStore();
      els.welcomeDialog.close();
      setView("traps");
      selectTrap(TRAPS[0].id);
    });
    els.openingsBtn.addEventListener("click", () => {
      store.welcomed = true;
      saveStore();
      els.welcomeDialog.close();
      setView("openings");
      if (isMobile()) setTimeout(() => $("#stage").scrollIntoView({ behavior: "smooth", block: "start" }), 60);
    });
    els.browseBtn.addEventListener("click", () => {
      store.welcomed = true;
      saveStore();
      els.welcomeDialog.close();
      openSidebar();
    });
    els.resetBtn.addEventListener("click", resetProgress);
    document.addEventListener("keydown", onKeydown);
    window.addEventListener("resize", () => {
      if (!isMobile()) {
        els.sidebar.classList.remove("open");
        els.scrim.hidden = true;
        document.body.style.overflow = "";
      }
      els.menuBtn.setAttribute(
        "aria-expanded",
        String(isMobile() ? els.sidebar.classList.contains("open") : !document.body.classList.contains("sidebar-collapsed"))
      );
    });
    bindExtraEvents();
  }
  function onKeydown(e) {
    if (document.querySelector("dialog[open]")) return;
    if (e.target.matches("input, textarea, select")) return;
    if (e.key === "Escape") {
      if (els.sidebar.classList.contains("open")) closeSidebar();
      return;
    }
    if (e.key === "f" || e.key === "F") {
      flipBoard();
      return;
    }
    if (state.mode !== "learn") return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      stopAuto();
      learnGo(state.cursor - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      stopAuto();
      learnGo(state.cursor + 1);
    } else if (e.key === " ") {
      e.preventDefault();
      toggleLearnAuto();
    }
  }
  function scrollToStage() {
    if (!isMobile() || document.querySelector("dialog[open]")) return;
    setTimeout(() => $("#stage").scrollIntoView({ behavior: "smooth", block: "start" }), 40);
  }
  function renderViewChrome() {
    $$(".view-btn", els.viewSwitch).forEach((b) => {
      const on = b.dataset.view === state.view;
      b.classList.toggle("active", on);
      b.setAttribute("aria-selected", String(on));
    });
    if (els.searchInput) {
      els.searchInput.placeholder = state.view === "openings" ? "Buscar apertura, variante\u2026" : "Buscar trampa, ECO\u2026";
    }
    if (els.sideProgressLabel) {
      els.sideProgressLabel.textContent = state.view === "openings" ? "variantes completadas" : "trampas dominadas";
    }
    if (els.sideFootText) {
      els.sideFootText.textContent = state.view === "openings" ? `Las ${totalVariations} variantes cl\xE1sicas` : `Las ${TRAPS.length} celadas cl\xE1sicas`;
    }
    renderModeTabs();
  }
  function renderModeTabs() {
    const book = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 5.5v16"/><path d="M8 7h8M8 11h8"/></svg>`;
    const sword = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m14.5 4.5 5 5"/><path d="M17 2 22 7l-3 3-5-5z"/><path d="m14 6-9.5 9.5L3 21l5.5-1.5L18 10"/></svg>`;
    const shield = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.3 7.5 9.5 4.3-1.2 7.5-4.9 7.5-9.5V6z"/><path d="m9 12 2 2 4-4"/></svg>`;
    const target = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>`;
    const modes = state.view === "openings" ? [
      { id: "learn", label: "Lecci\xF3n", icon: book },
      { id: "execute", label: "Practicar", icon: sword },
      { id: "quiz", label: "Reto", icon: target }
    ] : [
      { id: "learn", label: "Aprender", icon: book },
      { id: "execute", label: "Atacar", icon: sword },
      { id: "survive", label: "Defenderte", icon: shield }
    ];
    els.modeTabs.innerHTML = modes.map(
      (m) => `<button class="mode-tab ${state.mode === m.id ? "active" : ""}" data-mode="${m.id}" role="tab" aria-selected="${state.mode === m.id}">${m.icon}${m.label}</button>`
    ).join("");
  }
  function setView(view) {
    if (!["traps", "openings"].includes(view) || state.view === view) return;
    state.view = view;
    state.mode = "learn";
    if (view === "openings") {
      const o = getOpening(state.openingId) || OPENINGS[0];
      state.openingId = o.id;
      if (!getVariation(o, state.variationId)) state.variationId = o.variations[0].id;
      state.practiceSide = o.side;
    }
    state.query = "";
    state.family = "all";
    state.pendingOnly = false;
    state.popularOnly = false;
    els.searchInput.value = "";
    els.pendingBtn.setAttribute("aria-pressed", "false");
    if (els.popularBtn) els.popularBtn.setAttribute("aria-pressed", "false");
    resetRound();
    state.orientation = modeOrientation();
    renderViewChrome();
    board.setOrientation(state.orientation);
    renderAll();
    renderLibrary();
    renderStats();
    renderChips();
    closeSidebar();
    scrollToStage();
  }
  function selectOpening(id, { scroll = false } = {}) {
    const o = getOpening(id);
    if (!o) return;
    state.view = "openings";
    state.openingId = id;
    state.variationId = o.variations[0].id;
    state.practiceSide = o.side;
    state.mode = "learn";
    resetRound();
    state.orientation = modeOrientation();
    renderViewChrome();
    board.setOrientation(state.orientation);
    renderAll();
    renderLibrary();
    renderStats();
    closeSidebar();
    if (scroll) scrollToStage();
  }
  function selectVariation(id, { keepMode = true } = {}) {
    if (state.view !== "openings") return;
    const { opening } = currentVariation();
    if (!getVariation(opening, id)) return;
    state.variationId = id;
    if (state.practiceSide !== "white" && state.practiceSide !== "black") state.practiceSide = opening.side;
    if (!keepMode) state.mode = "learn";
    resetRound();
    state.orientation = modeOrientation();
    board.setOrientation(state.orientation);
    renderAll();
    renderLibrary();
    runModeSetup();
  }
  function setPracticeSide(side) {
    if (state.view !== "openings" || state.mode !== "execute") return;
    if (!["white", "black"].includes(side) || state.practiceSide === side) return;
    state.practiceSide = side;
    resetRound();
    state.orientation = currentUserSide();
    board.setOrientation(state.orientation);
    renderAll();
    runModeSetup();
  }
  function selectTrap(id, { keepMode = false, scroll = false } = {}) {
    if (!getTrap(id)) return;
    state.view = "traps";
    state.trapId = id;
    if (!keepMode) state.mode = "learn";
    resetRound();
    state.orientation = modeOrientation();
    renderViewChrome();
    board.setOrientation(state.orientation);
    renderAll();
    renderLibrary();
    renderStats();
    runModeSetup();
    closeSidebar();
    if (scroll) scrollToStage();
  }
  function setMode(mode) {
    if (mode === state.mode) return;
    if (!["learn", "execute", "survive", "quiz"].includes(mode)) return;
    if (state.view === "openings" && mode === "survive") return;
    if (state.view === "traps" && mode === "quiz") return;
    if (state.view === "openings" && mode === "execute" && state.practiceSide !== "white" && state.practiceSide !== "black") {
      state.practiceSide = currentVariation().opening.side;
    }
    state.mode = mode;
    resetRound();
    state.orientation = modeOrientation();
    board.setOrientation(state.orientation);
    renderAll();
    runModeSetup();
  }
  function resetRound() {
    state.run++;
    if (state.timer) {
      clearTimeout(state.timer);
      state.timer = null;
    }
    state.autoToken++;
    state.autoPlay = false;
    state.game = new Chess();
    state.ply = 0;
    state.cursor = 0;
    state.lastMove = null;
    state.lastNote = null;
    state.animateNext = false;
    state.log = [];
    state.attempts = 0;
    state.hintLevel = 0;
    state.busy = false;
    state.finished = false;
    state.waitingDefense = false;
    state.outcome = null;
    state.outcomeText = "";
    state.quizPly = null;
    state.quizSide = null;
    state.quizExpected = null;
    state.quizBad = null;
    state.quizReady = false;
    state.feedback = null;
    state.result = null;
    hideResult();
    hideHint();
  }
  function resetCurrent() {
    resetRound();
    renderAll();
    runModeSetup();
  }
  function runModeSetup() {
    if (state.mode === "execute") startExecute();
    else if (state.mode === "survive") startSurvive();
    else if (state.mode === "quiz") startQuiz();
  }
  function nextTrap() {
    const i = TRAPS.findIndex((t) => t.id === state.trapId);
    const n = TRAPS[(i + 1) % TRAPS.length];
    selectTrap(n.id, { keepMode: true, scroll: true });
  }
  function nextLesson() {
    if (state.view !== "openings") {
      nextTrap();
      return;
    }
    const list = allVariations();
    const { opening, variation } = currentVariation();
    const key = openingKey(opening, variation);
    const idx = list.findIndex((x) => openingKey(x.opening, x.variation) === key);
    const next = list[(idx + 1) % list.length];
    state.view = "openings";
    state.openingId = next.opening.id;
    state.variationId = next.variation.id;
    state.mode = "learn";
    resetRound();
    state.orientation = modeOrientation();
    renderViewChrome();
    board.setOrientation(state.orientation);
    renderAll();
    renderLibrary();
    renderStats();
    runModeSetup();
    closeSidebar();
    scrollToStage();
  }
  function gotoLearn(ply) {
    hideResult();
    setMode("learn");
    if (ply > 0) learnGo(Math.min(ply, lesson().moves.length));
  }
  function flipBoard() {
    if (!board) return;
    board.flip();
    state.orientation = board.orientation;
    renderEvalRail();
  }
  function learnGo(n, { animate = true } = {}) {
    const t = lesson();
    const target = Math.max(0, Math.min(t.moves.length, n));
    const prev = state.cursor;
    const { game, last } = lineState(target, t);
    state.game = game;
    state.cursor = target;
    state.lastMove = last ? { from: last.from, to: last.to } : null;
    state.lastNote = target > 0 ? t.moves[target - 1] : null;
    state.animateNext = animate && target === prev + 1;
    if (target === 0) state.feedback = null;
    if (target > prev && last) soundFor(last);
    renderAll();
  }
  function toggleLearnAuto() {
    if (state.mode !== "learn") return;
    if (state.autoPlay) {
      stopAuto();
      return;
    }
    const t = lesson();
    if (state.cursor >= t.moves.length) learnGo(0);
    state.autoPlay = true;
    const token = ++state.autoToken;
    renderControls();
    (async () => {
      while (state.autoPlay && token === state.autoToken) {
        await sleep2(1650);
        if (!state.autoPlay || token !== state.autoToken) return;
        if (state.cursor >= lesson().moves.length) break;
        learnGo(state.cursor + 1);
      }
      if (token === state.autoToken) {
        state.autoPlay = false;
        renderControls();
      }
    })();
  }
  function stopAuto() {
    if (!state.autoPlay) return;
    state.autoPlay = false;
    state.autoToken++;
    renderControls();
  }
  function startExecute() {
    const side = currentUserSide();
    if (side === "white") {
      state.busy = false;
      state.feedback = {
        type: "gold",
        text: state.view === "openings" ? "Tu turno. Reproduce la variante." : "Tu turno. Ejecuta la primera jugada de la trampa."
      };
      renderAll();
    } else {
      state.busy = true;
      state.feedback = { type: "think", text: "El rival abre la partida\u2026" };
      renderAll();
      scheduleScripted(760);
    }
  }
  function scheduleScripted(delay) {
    const token = state.run;
    state.busy = true;
    if (!state.feedback) state.feedback = { type: "think", text: "El rival responde\u2026" };
    renderAll();
    state.timer = setTimeout(() => {
      if (token !== state.run) return;
      state.timer = null;
      playScripted();
    }, delay);
  }
  function playScripted() {
    const t = lesson();
    const entry = t.moves[state.ply];
    if (!entry) {
      state.busy = false;
      state.finished = true;
      finishExecute();
      return;
    }
    let mv;
    try {
      mv = state.game.move(entry.san);
    } catch (err) {
      console.error("Jugada de guion ilegal", entry.san, err);
      state.busy = false;
      return;
    }
    if (!mv) return;
    state.ply++;
    state.animateNext = true;
    state.lastMove = { from: mv.from, to: mv.to };
    state.lastNote = entry;
    pushLog(mv, entry, turnAt2(state.ply - 1) === currentUserSide(), state.ply - 1);
    state.busy = false;
    state.feedback = {
      type: entry.verdict === "blunder" ? "warn" : "info",
      text: `${entry.san} \xB7 ${entry.note}`
    };
    soundFor(mv);
    renderAll();
    if (state.ply >= t.moves.length) {
      finishExecute();
      return;
    }
    if (colorOf(state.game) !== currentUserSide()) scheduleScripted(540);
  }
  function handleExecuteMove(mv) {
    const t = lesson();
    const entry = t.moves[state.ply];
    if (!entry) return;
    if (mv.san !== entry.san) {
      state.attempts++;
      state.hintLevel = Math.min(3, state.hintLevel + 1);
      const expected = state.game.moves({ verbose: true }).find((m) => m.san === entry.san);
      let hint = "";
      if (state.hintLevel === 1 && expected) {
        hint = `Pista: la jugada correcta mueve ${article(expected.piece)} ${PIECE_ES[expected.piece]}.`;
      } else if (state.hintLevel === 2 && expected) {
        hint = `Pista: esa pieza sale de ${expected.from}.`;
      } else {
        hint = `La jugada es ${entry.san}. Puedes jugarla o pulsar \xABVer soluci\xF3n\xBB.`;
      }
      state.feedback = {
        type: "bad",
        text: state.attempts === 1 ? `Esa no es la jugada de ${state.view === "openings" ? "la l\xEDnea" : "la trampa"}. F\xEDjate en las piezas que a\xFAn no se han movido.` : `Esa no es. Llevas ${state.attempts} intentos fallidos.`
      };
      sound.play("error");
      renderAll();
      board.flashSquare(mv.to, "bad");
      showHint(hint);
      if (state.hintLevel >= 2 && expected) board.select(expected.from);
      return;
    }
    state.game.move(mv);
    state.ply++;
    state.animateNext = true;
    state.lastMove = { from: mv.from, to: mv.to };
    state.lastNote = entry;
    pushLog(mv, entry, true, state.ply - 1);
    state.attempts = 0;
    state.hintLevel = 0;
    hideHint();
    state.feedback = { type: "ok", text: `${mv.san} \xB7 ${entry.note}` };
    soundFor(mv);
    if (state.ply >= t.moves.length) {
      renderAll();
      finishExecute();
      return;
    }
    renderAll();
    scheduleScripted(560);
  }
  function finishExecute() {
    if (state.view === "openings") {
      finishPractice();
      return;
    }
    hideHint();
    const t = lesson();
    const res = award("executed");
    state.finished = true;
    state.outcome = "success";
    const all = isDominated(t.id);
    const text = t.finishNote + (all ? " Los tres sellos son tuyos: esta trampa est\xE1 dominada." : "");
    state.outcomeText = text;
    renderAll();
    sound.play("success");
    showResult({
      kind: "success",
      kicker: "Modo atacar",
      icon: "\u265B",
      title: all ? "\xA1Trampa dominada!" : "\xA1Trampa ejecutada!",
      text,
      xp: res.xp,
      learnPly: t.moves.length
    });
  }
  function finishPractice() {
    hideHint();
    const { opening, variation } = currentVariation();
    const key = openingKey(opening, variation);
    const res = award("practiced");
    state.finished = true;
    state.busy = false;
    state.outcome = "success";
    const done = variationDone(key);
    const text = `Has reproducido \xAB${variation.name}\xBB de la lecci\xF3n \xAB${opening.name}\xBB. ${variation.finish}` + (done ? " Lecci\xF3n, pr\xE1ctica y reto completados: variante dominada." : "");
    state.outcomeText = text;
    renderAll();
    sound.play("success");
    showResult({
      kind: "success",
      kicker: "Modo practicar",
      icon: "\u265B",
      title: done ? "\xA1Variante dominada!" : "\xA1Variante practicada!",
      text,
      xp: res.xp,
      learnPly: variation.line.length
    });
  }
  function revealSolution() {
    if (state.mode === "quiz") {
      quizSolution();
      return;
    }
    if (state.mode !== "execute" || state.busy || state.finished) return;
    const t = lesson();
    state.run++;
    if (state.timer) {
      clearTimeout(state.timer);
      state.timer = null;
    }
    const token = state.run;
    state.attempts = 0;
    state.hintLevel = 0;
    hideHint();
    state.busy = true;
    state.feedback = { type: "gold", text: "Soluci\xF3n: mira la l\xEDnea completa." };
    renderAll();
    (async () => {
      for (let i = state.ply; i < t.moves.length; i++) {
        await sleep2(620);
        if (token !== state.run) return;
        const entry = t.moves[i];
        let mv;
        try {
          mv = state.game.move(entry.san);
        } catch (err) {
          console.error(err);
          break;
        }
        state.ply = i + 1;
        state.animateNext = true;
        state.lastMove = { from: mv.from, to: mv.to };
        state.lastNote = entry;
        pushLog(mv, entry, turnAt2(i) === currentUserSide(), i);
        soundFor(mv);
        renderAll();
      }
      if (token !== state.run) return;
      state.busy = false;
      state.finished = true;
      state.outcome = "solution";
      state.outcomeText = "Esta es la l\xEDnea completa. Ahora int\xE9ntalo sin ayuda: recordar la idea vale m\xE1s que memorizar las jugadas.";
      state.feedback = { type: "gold", text: "L\xEDnea completada. Ahora int\xE9ntalo sin ayuda." };
      renderAll();
      showResult({
        kind: "solution",
        kicker: state.view === "openings" ? "Modo practicar" : "Modo atacar",
        icon: "\u25CE",
        title: "Soluci\xF3n mostrada",
        text: state.outcomeText,
        learnPly: t.moves.length
      });
    })();
  }
  async function startSurvive() {
    const t = lesson();
    const token = state.run;
    state.busy = true;
    state.waitingDefense = false;
    state.feedback = null;
    renderAll();
    for (let i = 0; i < t.criticalPly; i++) {
      await sleep2(i === 0 ? 700 : 380);
      if (token !== state.run) return;
      const entry = t.moves[i];
      let mv;
      try {
        mv = state.game.move(entry.san);
      } catch (err) {
        console.error(err);
        return;
      }
      state.ply = i + 1;
      state.animateNext = true;
      state.lastMove = { from: mv.from, to: mv.to };
      state.lastNote = entry;
      pushLog(mv, null, turnAt2(i) === opposite(t.side), i);
      soundFor(mv);
      renderAll();
    }
    if (token !== state.run) return;
    state.busy = false;
    state.waitingDefense = true;
    state.feedback = {
      type: "warn",
      text: "Tu turno: el rival te ha tendido una celada. Una sola jugada decide."
    };
    renderAll();
  }
  function skipSetup() {
    if (state.mode !== "survive" || !state.busy) return;
    state.run++;
    if (state.timer) {
      clearTimeout(state.timer);
      state.timer = null;
    }
    const t = lesson();
    const { game, last } = lineState(t.criticalPly, t);
    state.game = game;
    state.ply = t.criticalPly;
    state.lastMove = last ? { from: last.from, to: last.to } : null;
    state.lastNote = t.moves[t.criticalPly - 1] || null;
    state.animateNext = false;
    state.log = [];
    for (let i = 0; i < t.criticalPly; i++) {
      state.log.push({ san: t.moves[i].san, note: "", you: turnAt2(i) === opposite(t.side), ply: i });
    }
    state.busy = false;
    state.waitingDefense = true;
    state.finished = false;
    state.feedback = {
      type: "warn",
      text: "Tu turno: el rival te ha tendido una celada. Una sola jugada decide."
    };
    renderAll();
  }
  function handleSurviveMove(mv) {
    const t = lesson();
    const bait = t.moves[t.criticalPly];
    state.game.move(mv);
    state.ply = t.criticalPly + 1;
    state.animateNext = true;
    state.lastMove = { from: mv.from, to: mv.to };
    state.lastNote = bait;
    state.waitingDefense = false;
    pushLog(mv, null, true, t.criticalPly);
    soundFor(mv);
    if (mv.san === bait.san) {
      state.finished = true;
      state.busy = true;
      state.outcome = "fallen";
      state.feedback = { type: "bad", text: "\xA1Era el anzuelo! La trampa se cierra\u2026" };
      renderAll();
      sound.play("error");
      const token = state.run;
      setTimeout(() => {
        if (token !== state.run) return;
        playRest(true, token);
      }, 620);
    } else {
      finishAvoided(mv);
    }
  }
  async function playRest(fallen, token) {
    const t = lesson();
    for (let i = state.ply; i < t.moves.length; i++) {
      await sleep2(600);
      if (token !== state.run) return;
      const entry = t.moves[i];
      let mv;
      try {
        mv = state.game.move(entry.san);
      } catch (err) {
        console.error(err);
        break;
      }
      state.ply = i + 1;
      state.animateNext = true;
      state.lastMove = { from: mv.from, to: mv.to };
      state.lastNote = entry;
      pushLog(mv, entry, turnAt2(i) === opposite(t.side), i);
      soundFor(mv);
      renderAll();
    }
    if (token !== state.run) return;
    state.busy = false;
    if (fallen) finishFallen();
    else finishDemo();
  }
  function finishFallen() {
    const t = lesson();
    const rec = store.traps[t.id] || (store.traps[t.id] = {});
    rec.fallen = true;
    saveStore();
    state.finished = true;
    state.busy = false;
    state.waitingDefense = false;
    state.outcome = "fallen";
    const text = `${t.finishNote} La jugada que abri\xF3 la celada fue ${t.moves[t.criticalPly].san}.`;
    state.outcomeText = text;
    state.feedback = { type: "bad", text: "La trampa se cerr\xF3: as\xED se pierde. Reint\xE9ntalo y busca la defensa." };
    renderAll();
    sound.play("fall");
    showResult({
      kind: "fallen",
      kicker: "Modo defenderte",
      icon: "\u2715",
      title: "Ca\xEDste en la trampa",
      text,
      learnPly: t.criticalPly + 1
    });
  }
  function finishAvoided(mv) {
    const t = lesson();
    const safe = (t.safe || []).find((s) => s.san === mv.san);
    const res = award("survived");
    state.finished = true;
    state.waitingDefense = false;
    state.outcome = "avoided";
    const text = safe ? `Tu ${mv.san} desactiva la celada. ${safe.note}` : `Tu ${mv.san} no permite la celada. La jugada trampa era ${t.moves[t.criticalPly].san}; cualquier jugada que no caiga en el anzuelo evita esta l\xEDnea concreta.`;
    state.outcomeText = text;
    state.feedback = { type: "ok", text: "\xA1Bien! Evitaste la celada. Ese es el reflejo que buscamos." };
    renderAll();
    sound.play("success");
    showResult({
      kind: "avoided",
      kicker: "Modo defenderte",
      icon: "\u2713",
      title: "\xA1Evitaste la trampa!",
      text,
      xp: res.xp,
      learnPly: t.criticalPly
    });
  }
  function showTrapDemo() {
    if (state.mode !== "survive" || state.busy || state.finished) return;
    const t = lesson();
    state.run++;
    if (state.timer) {
      clearTimeout(state.timer);
      state.timer = null;
    }
    const token = state.run;
    const entry = t.moves[t.criticalPly];
    let mv;
    try {
      mv = state.game.move(entry.san);
    } catch (err) {
      console.error(err);
      return;
    }
    state.ply = t.criticalPly + 1;
    state.waitingDefense = false;
    state.finished = true;
    state.busy = true;
    state.animateNext = true;
    state.lastMove = { from: mv.from, to: mv.to };
    state.lastNote = entry;
    pushLog(mv, entry, true, t.criticalPly);
    state.feedback = { type: "bad", text: "As\xED cae la trampa\u2026" };
    soundFor(mv);
    renderAll();
    (async () => {
      await sleep2(650);
      if (token !== state.run) return;
      await playRest(false, token);
    })();
  }
  function finishDemo() {
    const t = lesson();
    state.finished = true;
    state.busy = false;
    state.waitingDefense = false;
    state.outcome = "demo";
    state.outcomeText = `${t.finishNote} Ahora int\xE9ntalo t\xFA: la jugada tentadora era ${t.moves[t.criticalPly].san}, pero hab\xEDa defensa.`;
    state.feedback = { type: "info", text: "As\xED cae la trampa. Ahora int\xE9ntalo t\xFA y encuentra la defensa." };
    renderAll();
    showResult({
      kind: "demo",
      kicker: "Modo defenderte",
      icon: "\u25C8",
      title: "As\xED ca\xEDa la trampa",
      text: state.outcomeText,
      learnPly: t.criticalPly + 1
    });
  }
  async function startQuiz() {
    if (state.view !== "openings") return;
    const { variation } = currentVariation();
    let pool = variation.line.map((m, i) => ({ m, i })).filter((x) => x.m.key && x.i >= 4);
    if (!pool.length) pool = variation.line.map((m, i) => ({ m, i })).filter((x) => x.m.key);
    if (!pool.length) pool = variation.line.map((m, i) => ({ m, i })).filter((x) => x.i >= 2);
    const pick = pool.length ? pool[Math.floor(Math.random() * pool.length)] : { m: variation.line[variation.line.length - 1], i: variation.line.length - 1 };
    state.quizPly = pick.i;
    state.quizSide = turnAt2(pick.i);
    state.quizExpected = pick.m.san;
    state.quizBad = null;
    state.quizReady = false;
    state.busy = true;
    state.finished = false;
    state.outcome = null;
    state.outcomeText = "";
    state.log = [];
    state.attempts = 0;
    state.hintLevel = 0;
    state.ply = 0;
    state.cursor = 0;
    state.game = new Chess();
    state.lastMove = null;
    state.lastNote = null;
    state.animateNext = false;
    state.orientation = state.quizSide;
    board.setOrientation(state.orientation);
    state.feedback = { type: "think", text: "Preparando el reto\u2026" };
    renderAll();
    const token = state.run;
    for (let i = 0; i < state.quizPly; i++) {
      await sleep2(i === 0 ? 620 : 340);
      if (token !== state.run) return;
      const entry = variation.line[i];
      let mv;
      try {
        mv = state.game.move(entry.san);
      } catch (err) {
        console.error("Jugada de reto ilegal", entry.san, err);
        state.busy = false;
        return;
      }
      state.ply = i + 1;
      state.animateNext = true;
      state.lastMove = { from: mv.from, to: mv.to };
      pushLog(mv, null, false, i);
      soundFor(mv);
      renderAll();
    }
    if (token !== state.run) return;
    const legal = state.game.moves({ verbose: true }).filter((m) => m.san !== state.quizExpected);
    const scored = legal.map((m) => ({ m, score: (m.captured ? 2 : 0) + (m.san.includes("+") ? 1 : 0) })).sort((a, b) => b.score - a.score || a.m.san.localeCompare(b.m.san));
    state.quizBad = scored[0]?.m?.san || null;
    state.quizReady = true;
    state.busy = false;
    state.feedback = { type: "warn", text: "Tu turno: encuentra la jugada de la teor\xEDa." };
    renderAll();
  }
  function handleQuizMove(mv) {
    if (!state.quizReady) return;
    const { opening, variation } = currentVariation();
    const entry = variation.line[state.quizPly];
    if (!entry) return;
    if (mv.san === state.quizExpected) {
      state.game.move(mv);
      state.ply = state.quizPly + 1;
      state.animateNext = true;
      state.lastMove = { from: mv.from, to: mv.to };
      state.lastNote = entry;
      pushLog(mv, entry, true, state.quizPly);
      state.quizReady = false;
      state.finished = true;
      state.busy = false;
      state.outcome = "success";
      hideHint();
      const res = award("quiz");
      const key = openingKey(opening, variation);
      const all = variationDone(key);
      const text = `${entry.note} La candidata ${state.quizBad || "alternativa"} no era la jugada de la teor\xEDa.` + (all ? " Los tres sellos son tuyos: variante dominada." : "");
      state.outcomeText = text;
      state.feedback = { type: "ok", text: "\xA1Correcto! Esa es la jugada de la teor\xEDa." };
      renderAll();
      sound.play("success");
      showResult({
        kind: "success",
        kicker: "Reto \xB7 Encuentra el error",
        icon: "\u25C8",
        title: all ? "\xA1Variante dominada!" : "\xA1Error encontrado!",
        text,
        xp: res.xp,
        learnPly: state.quizPly + 1
      });
      return;
    }
    state.attempts++;
    state.hintLevel = Math.min(3, state.hintLevel + 1);
    const expected = state.game.moves({ verbose: true }).find((m) => m.san === state.quizExpected);
    let hint = "";
    if (state.hintLevel === 1 && expected) {
      hint = `Pista: la jugada correcta mueve ${article(expected.piece)} ${PIECE_ES[expected.piece]}.`;
    } else if (state.hintLevel === 2 && expected) {
      hint = `Pista: esa pieza sale de ${expected.from}.`;
    } else {
      hint = `La jugada es ${state.quizExpected}. Puedes jugarla o pulsar \xABVer soluci\xF3n\xBB.`;
    }
    state.feedback = {
      type: "bad",
      text: mv.san === state.quizBad ? `Ese es el desv\xEDo: ${mv.san} no es la jugada de la teor\xEDa.` : "Esa no es la jugada de la teor\xEDa."
    };
    sound.play("error");
    renderAll();
    board.flashSquare(mv.to, "bad");
    showHint(hint);
    if (state.hintLevel >= 2 && expected) board.select(expected.from);
  }
  function quizSolution() {
    if (state.mode !== "quiz" || state.busy || state.finished || !state.quizReady) return;
    const { variation } = currentVariation();
    const entry = variation.line[state.quizPly];
    let mv;
    try {
      mv = state.game.move(entry.san);
    } catch (err) {
      console.error(err);
      return;
    }
    state.ply = state.quizPly + 1;
    state.animateNext = true;
    state.lastMove = { from: mv.from, to: mv.to };
    state.lastNote = entry;
    pushLog(mv, entry, true, state.quizPly);
    state.quizReady = false;
    state.finished = true;
    state.busy = false;
    state.outcome = "solution";
    hideHint();
    const text = `La jugada era ${entry.san}. ${entry.note} La candidata ${state.quizBad || "alternativa"} no era la de la teor\xEDa.`;
    state.outcomeText = text;
    state.feedback = { type: "gold", text: "Soluci\xF3n mostrada. Ahora int\xE9ntalo sin ayuda." };
    renderAll();
    showResult({
      kind: "solution",
      kicker: "Reto \xB7 Encuentra el error",
      icon: "\u25CE",
      title: "Soluci\xF3n",
      text,
      learnPly: state.quizPly + 1
    });
  }
  function onBoardMove(from, to, promotion) {
    if (state.busy || state.finished) return;
    const moves = state.game.moves({ verbose: true });
    const mv = moves.find(
      (m) => m.from === from && m.to === to && (!m.promotion || m.promotion === promotion)
    );
    if (!mv) return;
    if (state.mode === "execute") {
      if (colorOf(state.game) !== currentUserSide()) return;
      handleExecuteMove(mv);
    } else if (state.mode === "survive") {
      if (!state.waitingDefense) return;
      if (colorOf(state.game) !== opposite(lesson().side)) return;
      handleSurviveMove(mv);
    } else if (state.mode === "quiz") {
      if (!state.quizReady) return;
      if (colorOf(state.game) !== state.quizSide) return;
      handleQuizMove(mv);
    }
  }
  function giveHint() {
    const t = lesson();
    if (state.mode === "execute" || state.mode === "quiz") {
      if (state.busy || state.finished || colorOf(state.game) !== currentUserSide()) return;
      const entry = t.moves[state.ply];
      if (!entry) return;
      const expected = state.game.moves({ verbose: true }).find((m) => m.san === entry.san);
      state.hintLevel = Math.min(3, state.hintLevel + 1);
      let hint;
      if (state.hintLevel === 1 && expected) {
        hint = `Pista: la jugada correcta mueve ${article(expected.piece)} ${PIECE_ES[expected.piece]}.`;
      } else if (state.hintLevel === 2 && expected) {
        hint = `Pista: esa pieza sale de ${expected.from}.`;
      } else {
        hint = `La jugada es ${entry.san}. Puedes jugarla o pulsar \xABVer soluci\xF3n\xBB.`;
      }
      showHint(hint);
      if (state.hintLevel >= 2 && expected) board.select(expected.from);
    } else if (state.mode === "survive") {
      if (!state.waitingDefense) return;
      state.hintLevel++;
      const safe = (t.safe || [])[0];
      let hint;
      if (state.hintLevel === 1) {
        hint = "Piensa en el rey: \xBFqu\xE9 pieza del rival est\xE1 a punto de entrar y c\xF3mo la frenas?";
      } else if (safe) {
        hint = `Una defensa segura es ${safe.san}: ${safe.note}`;
      } else {
        hint = `La jugada trampa es ${t.moves[t.criticalPly].san}. Cualquier otra jugada que no permita el golpe sirve para salir de la celada.`;
      }
      showHint(hint);
    }
  }
  function showHint(text) {
    els.hintLine.hidden = false;
    els.hintLine.innerHTML = `<span class="bulb">\u2726</span><span>${text}</span>`;
  }
  function hideHint() {
    els.hintLine.hidden = true;
    els.hintLine.innerHTML = "";
  }
  function handleAction(act) {
    switch (act) {
      case "first":
        stopAuto();
        learnGo(0);
        break;
      case "prev":
        stopAuto();
        learnGo(state.cursor - 1);
        break;
      case "nextMove":
        stopAuto();
        learnGo(state.cursor + 1);
        break;
      case "last":
        stopAuto();
        learnGo(lesson().moves.length);
        break;
      case "next":
        nextLesson();
        break;
      case "play":
        toggleLearnAuto();
        break;
      case "reset":
      case "retry":
        resetCurrent();
        break;
      case "solution":
        revealSolution();
        break;
      case "hint":
        giveHint();
        break;
      case "demo":
        showTrapDemo();
        break;
      case "skip":
        skipSetup();
        break;
      case "markLearned":
        markLearned();
        break;
      default:
        break;
    }
  }
  function markLearned() {
    if (state.view === "openings") {
      const { opening, variation } = currentVariation();
      if (state.cursor < variation.line.length) return;
      const key = openingKey(opening, variation);
      if (variationRecord(key).learned) return;
      const res2 = award("learned");
      state.outcome = "learned";
      renderAll();
      sound.play("success");
      if (variationDone(key)) {
        showResult({
          kind: "success",
          kicker: "Variante dominada",
          icon: "\u265B",
          title: "\xA1Los tres sellos!",
          text: `Has completado la lecci\xF3n, la pr\xE1ctica y el reto de ${variation.name}.`,
          xp: res2.xp,
          learnPly: variation.line.length
        });
      }
      return;
    }
    const t = lesson();
    if (state.cursor < t.moves.length) return;
    const rec = record(t.id);
    if (rec.learned) return;
    const res = award("learned");
    state.outcome = "learned";
    renderAll();
    sound.play("success");
    if (isDominated(t.id)) {
      showResult({
        kind: "success",
        kicker: "Trampa dominada",
        icon: "\u265B",
        title: "\xA1Los tres sellos!",
        text: `Has aprendido, ejecutado y sobrevivido a ${t.name}. Esta celada ya es tuya.`,
        xp: res.xp,
        learnPly: t.moves.length
      });
    }
  }
  function award(kind) {
    if (state.view === "openings") {
      const { opening, variation } = currentVariation();
      const key = openingKey(opening, variation);
      const rec2 = store.openings[key] || (store.openings[key] = {});
      if (rec2[kind]) return { awarded: false, xp: 0 };
      const before2 = rankFor(totalXp()).index;
      rec2[kind] = true;
      saveStore();
      const after2 = rankFor(totalXp()).index;
      renderLibrary();
      renderStats();
      toast(`+${OPENING_XP[kind]} XP \xB7 ${awardLabel(kind)}`);
      if (after2 > before2) {
        setTimeout(() => toast(`\xA1Nuevo rango: ${RANKS[after2].name}!`), 1700);
      }
      return { awarded: true, xp: OPENING_XP[kind] };
    }
    const t = lesson();
    const rec = store.traps[t.id] || (store.traps[t.id] = {});
    if (rec[kind]) return { awarded: false, xp: 0 };
    const before = rankFor(totalXp()).index;
    rec[kind] = true;
    saveStore();
    const after = rankFor(totalXp()).index;
    renderLibrary();
    renderStats();
    const label = AWARD_LABEL[kind];
    toast(`+${XP[kind]} XP \xB7 sello de ${label}`);
    if (after > before) {
      setTimeout(() => toast(`\xA1Nuevo rango: ${RANKS[after].name}!`), 1700);
    }
    return { awarded: true, xp: XP[kind] };
  }
  function resetProgress() {
    if (!confirm("\xBFBorrar todo el progreso y los sellos? Esta acci\xF3n no se puede deshacer.")) return;
    store = { traps: {}, openings: {}, sound: store.sound, welcomed: true };
    saveStore();
    hideResult();
    resetCurrent();
    renderStats();
    renderLibrary();
    els.helpDialog.close();
    toast("Progreso borrado");
  }
  function showResult({ kind, kicker, icon, title, text, xp = 0, learnPly = null }) {
    let actions = "";
    const nextLabel = state.view === "openings" ? "Siguiente variante" : "Siguiente trampa";
    const learnBtn = learnPly != null ? `<button class="btn secondary" data-act="learn" data-ply="${learnPly}">Ver la l\xEDnea</button>` : "";
    if (kind === "success") {
      actions = `<button class="btn" data-act="next">${nextLabel}</button>${learnBtn}<button class="btn ghost" data-act="retry">Repetir</button>`;
    } else if (kind === "fallen") {
      actions = `<button class="btn" data-act="retry">Reintentar</button>${learnBtn}<button class="btn ghost" data-act="next">Siguiente</button>`;
    } else if (kind === "avoided") {
      actions = `<button class="btn" data-act="next">${nextLabel}</button>${learnBtn}<button class="btn ghost" data-act="retry">Repetir</button>`;
    } else if (kind === "demo") {
      actions = `<button class="btn" data-act="retry">Intentarlo yo</button>${learnBtn}<button class="btn ghost" data-act="close">Cerrar</button>`;
    } else {
      actions = `<button class="btn" data-act="retry">Intentarlo sin ayuda</button><button class="btn secondary" data-act="next">${nextLabel}</button><button class="btn ghost" data-act="close">Cerrar</button>`;
    }
    state.result = { kind, kicker, icon, title, text, xp, learnPly, actions };
    renderResult();
  }
  function hideResult() {
    state.result = null;
    els.resultLayer.hidden = true;
    els.resultLayer.innerHTML = "";
  }
  function renderResult() {
    const r = state.result;
    if (!r) {
      els.resultLayer.hidden = true;
      els.resultLayer.innerHTML = "";
      return;
    }
    const cls = r.kind === "success" || r.kind === "avoided" ? "good" : r.kind === "fallen" ? "bad" : "";
    els.resultLayer.hidden = false;
    els.resultLayer.innerHTML = `<div class="result-card ${cls}">
    <div class="result-icon">${r.icon || "\u265B"}</div>
    <div class="result-kicker">${r.kicker || ""}</div>
    <h3 class="result-title">${r.title}</h3>
    <p class="result-text">${r.text}</p>
    ${r.xp ? `<div class="result-xp">+${r.xp} XP</div>` : ""}
    <div class="result-actions">${r.actions}</div>
  </div>`;
  }
  function renderAll() {
    renderStage();
    renderStats();
    updateModeTabs();
    renderBoard();
    renderControls();
    renderPanel();
    renderStatus();
    renderResult();
  }
  function updateModeTabs() {
    $$(".mode-tab", els.modeTabs).forEach((b) => {
      const on = b.dataset.mode === state.mode;
      b.classList.toggle("active", on);
      b.setAttribute("aria-selected", String(on));
    });
  }
  function syncAnalyzeLink() {
    if (els.analyzeLink) {
      try {
        els.analyzeLink.href = analysisUrl(state.game.fen());
      } catch {
      }
    }
    updateStageEval();
  }
  function updateStageEval() {
    const el = $("#stageEval");
    if (!el) return;
    const info = evalInfo(getNode(state.game.fen())?.e || null);
    if (!info) {
      el.hidden = true;
      return;
    }
    el.hidden = false;
    el.textContent = info.text;
    el.className = `badge eval-badge ${info.side}`;
    el.title = `Evaluaci\xF3n Stockfish (nube, desde el punto de vista de las blancas): ${info.text}`;
  }
  function renderEvalRail() {
    const rail = $("#evalRail");
    if (!rail) return;
    const fill = $("#evalFill");
    const fen = state.game.fen();
    const ev = getNode(fen)?.e || null;
    const info = evalInfo(ev);
    rail.classList.toggle("empty", !info);
    rail.classList.toggle("flipped", state.orientation === "black");
    if (info) {
      if (fill) fill.style.height = `${Math.max(2, Math.min(98, info.whitePct))}%`;
      rail.title = `Stockfish (nube, desde el punto de vista de las blancas): ${info.text}${ev?.d ? ` \xB7 profundidad ${ev.d}` : ""}`;
      rail.setAttribute("aria-label", `Evaluaci\xF3n Stockfish: ${info.text}`);
    } else {
      if (fill) fill.style.height = "50%";
      rail.title = "Sin evaluaci\xF3n en la nube para esta posici\xF3n";
      rail.setAttribute("aria-label", "Evaluaci\xF3n de Stockfish no disponible");
    }
  }
  function renderStage() {
    syncAnalyzeLink();
    if (state.view === "openings") {
      const { opening, variation } = currentVariation();
      els.stageEco.textContent = variation.eco;
      els.stageFamily.textContent = famName(opening.family);
      const userSide2 = currentUserSide();
      els.stageSideBadge.textContent = sideName(userSide2);
      els.stageSideBadge.title = `Juegas con ${sideName(userSide2)} en ${state.mode === "quiz" ? "el reto" : state.mode === "execute" ? "la pr\xE1ctica" : "la lecci\xF3n"}`;
      els.stageResult.textContent = variation.name;
      els.stageStars.textContent = starsFor(variation);
      els.stageStars.setAttribute("aria-label", `Dificultad ${variation.difficulty} de 3`);
      els.stageTitle.textContent = opening.name;
      els.stageTagline.textContent = opening.tagline;
      document.title = `${variation.name} \xB7 ${opening.name} \xB7 Trampas de Apertura`;
      return;
    }
    const t = lesson();
    els.stageEco.textContent = t.eco;
    els.stageFamily.textContent = famName(t.family);
    const userSide = state.mode === "survive" ? opposite(t.side) : t.side;
    els.stageSideBadge.textContent = sideName(userSide);
    els.stageSideBadge.title = `Juegas con ${sideName(userSide)} en el modo ${MODE_LABEL[state.mode]}`;
    els.stageResult.textContent = resultLabel(t);
    els.stageStars.textContent = starsFor(t);
    els.stageStars.setAttribute("aria-label", `Dificultad ${t.difficulty} de 3`);
    els.stageTitle.textContent = t.name;
    els.stageTagline.textContent = t.tagline;
    document.title = `${t.name} \xB7 Trampas de Apertura`;
  }
  function renderStats() {
    const xp = totalXp();
    const r = rankFor(xp);
    els.rankName.textContent = r.name;
    els.xpText.textContent = `${xp} XP`;
    els.xpFill.style.width = `${r.pct}%`;
    els.xpWidget.title = r.next ? `${r.name} \xB7 ${xp} XP \xB7 faltan ${r.next.at - xp} XP para ${r.next.name}` : `${r.name} \xB7 rango m\xE1ximo`;
    const total = state.view === "openings" ? totalVariations : TRAPS.length;
    const done = state.view === "openings" ? openingsDone() : dominatedCount();
    const pct = total ? Math.round(done / total * 100) : 0;
    els.progressRing.style.setProperty("--p", pct);
    els.ringLabel.textContent = `${pct}%`;
    els.sideDominated.textContent = `${done} de ${total}`;
  }
  function renderChips() {
    const families = state.view === "openings" ? FAMILIES : FAMILIES.filter((f) => TRAPS.some((t) => t.family === f.id));
    const chips = [{ id: "all", name: "Todas" }, ...families];
    els.familyChips.innerHTML = chips.map(
      (f) => `<button class="chip ${state.family === f.id ? "active" : ""}" data-family="${f.id}">${f.name}</button>`
    ).join("");
  }
  function renderLibrary() {
    if (state.view === "openings") {
      renderOpeningsList();
      return;
    }
    const q = state.query.trim().toLowerCase();
    const pop = popularity();
    let list = TRAPS.filter((t) => {
      if (state.family !== "all" && t.family !== state.family) return false;
      if (state.pendingOnly && isDominated(t.id)) return false;
      if (state.popularOnly && !isTrapPopular(t)) return false;
      if (!q) return true;
      return `${t.name} ${t.eco} ${t.tagline} ${famName(t.family)}`.toLowerCase().includes(q);
    });
    if (state.popularOnly) list = list.slice().sort((a, b) => pop.traps[b.id].weight - pop.traps[a.id].weight);
    els.resultCount.textContent = `${list.length} trampa${list.length === 1 ? "" : "s"}`;
    if (!list.length) {
      els.trapList.innerHTML = `<div class="trap-empty">No hay trampas con esos filtros.<br />Prueba a quitar el filtro.</div>`;
      return;
    }
    els.trapList.innerHTML = list.map((t) => {
      const i = TRAPS.indexOf(t);
      const r = record(t.id);
      const active = t.id === state.trapId;
      const p = pop.traps[t.id];
      const popular = isTrapPopular(t);
      const popTitle = p.weight ? `Maestros: ${fmtNum(p.weight)} partidas llegan a la posici\xF3n cr\xEDtica \xB7 ${fmtPct(p.fallPct)} juega el error` : "Sin partidas de maestros en la posici\xF3n cr\xEDtica";
      return `<button class="trap-card ${active ? "active" : ""}" data-id="${t.id}" ${active ? 'aria-current="true"' : ""}>
        <span class="trap-num">${String(i + 1).padStart(2, "0")}</span>
        <span class="trap-main">
          <span class="trap-name">${t.name}${popular ? `<span class="pop-mark" title="${popTitle}">\u{1F525}</span>` : ""}</span>
          <span class="trap-sub" title="${popTitle}"><span class="eco">${t.eco}</span><span class="dot">\xB7</span>${resultLabel(t)}<span class="dot">\xB7</span>${sideName(t.side)}</span>
        </span>
        <span class="pips" title="Aprender \xB7 Atacar \xB7 Defenderte">
          <i class="pip ${r.learned ? "on learned" : ""}"></i>
          <i class="pip ${r.executed ? "on executed" : ""}"></i>
          <i class="pip ${r.survived ? "on survived" : ""}"></i>
        </span>
      </button>`;
    }).join("");
    scrollActiveCard();
  }
  function renderOpeningsList() {
    const q = state.query.trim().toLowerCase();
    const pop = popularity();
    let list = OPENINGS.filter((o) => {
      if (state.family !== "all" && o.family !== state.family) return false;
      if (state.pendingOnly && openingDoneCount(o) === o.variations.length) return false;
      if (state.popularOnly && !isOpeningPopular(o)) return false;
      if (!q) return true;
      const hay = `${o.name} ${o.eco} ${o.tagline} ${famName(o.family)} ${o.variations.map((v) => `${v.name} ${v.eco}`).join(" ")}`.toLowerCase();
      return hay.includes(q);
    });
    if (state.popularOnly) list = list.slice().sort((a, b) => pop.openings[b.id].weight - pop.openings[a.id].weight);
    els.resultCount.textContent = `${list.length} apertura${list.length === 1 ? "" : "s"}`;
    if (!list.length) {
      els.trapList.innerHTML = `<div class="trap-empty">No hay aperturas con esos filtros.<br />Prueba a quitar el filtro.</div>`;
      return;
    }
    els.trapList.innerHTML = list.map((o) => {
      const i = OPENINGS.indexOf(o);
      const done = openingDoneCount(o);
      const active = o.id === state.openingId;
      const p = pop.openings[o.id];
      const popular = isOpeningPopular(o);
      const popTitle = p.weight ? `Maestros: ${fmtNum(p.weight)} partidas llegan al final de ${p.variation?.name || "la l\xEDnea"}` : "Sin partidas de maestros al final de la l\xEDnea";
      return `<button class="trap-card ${active ? "active" : ""}" data-id="${o.id}" ${active ? 'aria-current="true"' : ""}>
        <span class="trap-num">${String(i + 1).padStart(2, "0")}</span>
        <span class="trap-main">
          <span class="trap-name">${o.name}${popular ? `<span class="pop-mark" title="${popTitle}">\u{1F525}</span>` : ""}</span>
          <span class="trap-sub" title="${popTitle}"><span class="eco">${o.eco}</span><span class="dot">\xB7</span>${o.variations.length} variantes<span class="dot">\xB7</span>${sideName(o.side)}</span>
        </span>
        <span class="open-count ${done ? "" : "zero"}" title="${done} de ${o.variations.length} variantes completadas">${done}/${o.variations.length}</span>
      </button>`;
    }).join("");
    scrollActiveCard();
  }
  function scrollActiveCard() {
    const active = els.trapList.querySelector(".trap-card.active");
    if (!active) return;
    const listRect = els.trapList.getBoundingClientRect();
    const rect = active.getBoundingClientRect();
    if (rect.top < listRect.top || rect.bottom > listRect.bottom) {
      els.trapList.scrollTop += rect.top - listRect.top - 8;
    }
  }
  function canUserMove() {
    if (!board || state.busy || state.finished) return false;
    if (state.mode === "execute") return colorOf(state.game) === currentUserSide();
    if (state.mode === "quiz") return state.quizReady && colorOf(state.game) === state.quizSide;
    if (state.mode === "survive") {
      return state.waitingDefense && colorOf(state.game) === opposite(lesson().side);
    }
    return false;
  }
  function renderBoard() {
    const t = lesson();
    const game = state.game;
    const checkSq = game.isCheck() ? kingSquare(game, game.turn()) : null;
    board.setPosition(game.fen(), {
      lastMove: state.lastMove,
      checkSq,
      animate: state.animateNext
    });
    state.animateNext = false;
    board.setLegalMoves(state.mode === "learn" ? [] : game.moves({ verbose: true }));
    const can = canUserMove();
    board.setInteractive(can, can ? game.turn() : null);
    const annotation = state.mode === "learn" && state.cursor > 0 ? t.moves[state.cursor - 1] : null;
    board.setAnnotations(annotation?.arrows || [], annotation?.circles || []);
    renderEvalRail();
  }
  function renderStatus() {
    let type = "";
    let text = "";
    if (state.feedback) {
      type = state.feedback.type || "";
      text = state.feedback.text;
    } else if (state.view === "openings") {
      const { variation } = currentVariation();
      if (state.mode === "learn") {
        if (state.cursor === 0) text = `Lecci\xF3n: ${variation.name}. Pulsa reproducir o avanza jugada a jugada.`;
        else if (state.cursor >= variation.line.length) text = "Lecci\xF3n completada. M\xE1rcala como aprendida.";
        else text = `Jugada ${state.cursor} de ${variation.line.length}.`;
      } else if (state.mode === "quiz") {
        if (state.finished) text = "Reto completado.";
        else if (state.busy) {
          text = "Preparando el reto\u2026";
          type = "think";
        } else text = "Tu turno: encuentra la jugada de la teor\xEDa.";
      } else {
        if (state.finished) text = "Variante completada.";
        else if (state.busy) {
          text = "El rival responde\u2026";
          type = "think";
        } else text = "Tu turno: reproduce la variante.";
      }
    } else if (state.mode === "learn") {
      if (state.cursor === 0) text = "Pulsa reproducir o avanza jugada a jugada.";
      else if (state.cursor >= lesson().moves.length) text = "L\xEDnea completada. Marca la trampa como aprendida.";
      else text = `Jugada ${state.cursor} de ${lesson().moves.length}.`;
    } else if (state.mode === "execute") {
      if (state.finished) text = "Trampa completada.";
      else if (state.busy) {
        text = "El rival responde\u2026";
        type = "think";
      } else text = "Tu turno: ejecuta la trampa.";
    } else {
      if (state.finished) text = "Ronda terminada.";
      else if (state.busy) {
        text = "La celada se est\xE1 preparando\u2026";
        type = "think";
      } else if (state.waitingDefense) {
        text = "Tu turno: una jugada decide si caes o te salvas.";
        type = "warn";
      }
    }
    els.statusBar.className = `status-bar ${type}`.trim();
    els.statusText.textContent = text;
  }
  function renderControls() {
    const t = lesson();
    const nextLabel = state.view === "openings" ? "Siguiente variante" : "Siguiente trampa";
    let html = "";
    if (state.mode === "learn") {
      const atStart = state.cursor === 0;
      const atEnd = state.cursor >= t.moves.length;
      html = `<div class="ctrl-group">
      <button class="ctrl-btn" data-act="first" ${atStart ? "disabled" : ""} title="Ir al inicio (\u2190)">\xAB</button>
      <button class="ctrl-btn" data-act="prev" ${atStart ? "disabled" : ""} title="Jugada anterior (\u2190)">\u2039</button>
      <button class="ctrl-btn ${state.autoPlay ? "active" : ""}" data-act="play" title="Reproducir (Espacio)">${state.autoPlay ? "\u275A\u275A Pausa" : "\u25B6 Reproducir"}</button>
      <button class="ctrl-btn" data-act="nextMove" ${atEnd ? "disabled" : ""} title="Jugada siguiente (\u2192)">\u203A</button>
      <button class="ctrl-btn" data-act="last" ${atEnd ? "disabled" : ""} title="Ir al final">\xBB</button>
    </div>
    <span class="ctrl-label">${state.cursor} / ${t.moves.length}</span>`;
    } else if (state.mode === "execute" || state.mode === "quiz") {
      if (state.finished) {
        html = `<button class="ctrl-btn" data-act="retry">\u21BA Repetir</button><button class="ctrl-btn primary" data-act="next">${nextLabel} \u2192</button>`;
      } else {
        html = `<button class="ctrl-btn" data-act="reset">\u21BA Reiniciar</button>
        <button class="ctrl-btn" data-act="hint" ${state.busy ? "disabled" : ""}>\u2726 Pista</button>
        <button class="ctrl-btn" data-act="solution" ${state.busy ? "disabled" : ""}>Ver soluci\xF3n</button>
        ${state.attempts ? `<span class="ctrl-label">Fallos: ${state.attempts}</span>` : ""}`;
      }
    } else {
      if (state.busy) {
        html = `<button class="ctrl-btn primary" data-act="skip">Saltar animaci\xF3n</button><button class="ctrl-btn" data-act="reset">\u21BA Reiniciar</button>`;
      } else if (state.waitingDefense) {
        html = `<button class="ctrl-btn" data-act="reset">\u21BA Reiniciar</button>
        <button class="ctrl-btn" data-act="hint">\u2726 Pista</button>
        <button class="ctrl-btn" data-act="demo">Ver c\xF3mo cae</button>`;
      } else if (state.finished) {
        html = `<button class="ctrl-btn" data-act="retry">\u21BA Repetir</button><button class="ctrl-btn primary" data-act="next">${nextLabel} \u2192</button>`;
      }
    }
    els.boardControls.innerHTML = html;
  }
  function renderPanel() {
    const t = lesson();
    const scrollTop = els.panelContent.scrollTop;
    if (state.view === "openings") {
      if (state.mode === "learn") els.panelContent.innerHTML = openingLessonHTML(t);
      else if (state.mode === "quiz") els.panelContent.innerHTML = openingQuizHTML(t);
      else els.panelContent.innerHTML = openingPracticeHTML(t);
    } else if (state.mode === "learn") {
      els.panelContent.innerHTML = learnHTML(t);
    } else if (state.mode === "execute") {
      els.panelContent.innerHTML = executeHTML(t);
    } else {
      els.panelContent.innerHTML = surviveHTML(t);
    }
    els.panelContent.scrollTop = scrollTop;
    const log = els.panelContent.querySelector(".log");
    if (log) log.scrollTop = log.scrollHeight;
    renderPanelFoot(t);
    syncLichessLive();
  }
  function renderPanelFoot(t) {
    if (state.view === "openings") {
      const { opening, variation } = currentVariation();
      if (state.mode === "learn") {
        const done = state.cursor >= variation.line.length;
        const learned = !!variationRecord(openingKey(opening, variation)).learned;
        els.panelFoot.innerHTML = `<button class="btn ghost sm" data-act="reset">Reiniciar</button>
        <button class="btn sm" data-act="markLearned" ${done && !learned ? "" : "disabled"}>${learned ? "Lecci\xF3n \u2713" : "Marcar lecci\xF3n"}</button>`;
      } else if (state.finished) {
        els.panelFoot.innerHTML = `<button class="btn ghost sm" data-act="retry">Repetir</button>
        <button class="btn sm" data-act="next">Siguiente variante</button>`;
      } else {
        els.panelFoot.innerHTML = "";
      }
      return;
    }
    if (state.mode === "learn") {
      const done = state.cursor >= t.moves.length;
      const learned = !!record(t.id).learned;
      els.panelFoot.innerHTML = `<button class="btn ghost sm" data-act="reset">Reiniciar</button>
      <button class="btn sm" data-act="markLearned" ${done && !learned ? "" : "disabled"}>${learned ? "Aprendida \u2713" : "Marcar como aprendida"}</button>`;
    } else if (state.finished) {
      els.panelFoot.innerHTML = `<button class="btn ghost sm" data-act="retry">Repetir</button>
      <button class="btn sm" data-act="next">Siguiente trampa</button>`;
    } else {
      els.panelFoot.innerHTML = "";
    }
  }
  function annotationHTML(entry, ply) {
    if (!entry) return "";
    const v = VERDICT[entry.verdict] || (entry.key ? VERDICT.key : VERDICT.book);
    const cls = entry.verdict === "blunder" ? "bad" : entry.verdict === "best" || entry.key ? "good" : "";
    return `<div class="annotation ${cls}">
    <div class="annot-head">
      <span class="annot-move">${moveLabel(ply, entry.san)}</span>
      ${v.sym ? `<span class="annot-badge ${v.cls}">${v.sym} ${v.label}</span>` : ""}
      <span class="annot-turn">${ply % 2 === 0 ? "Blancas" : "Negras"}</span>
    </div>
    <p class="annot-note">${entry.note}</p>
  </div>`;
  }
  function moveListHTML(t) {
    let html = '<div class="moves">';
    for (let i = 0; i < t.moves.length; i += 2) {
      html += `<div class="mv-num">${i / 2 + 1}</div>`;
      for (const j of [i, i + 1]) {
        const m = t.moves[j];
        if (!m) {
          html += "<div></div>";
          continue;
        }
        const v = VERDICT[m.verdict] || (m.key ? VERDICT.key : VERDICT.book);
        const current = j === state.cursor - 1;
        const future = j >= state.cursor;
        html += `<button class="mv ${future ? "future" : ""} ${current ? "current" : ""}" data-move="${j + 1}" title="${v.label}">
        ${m.san}${v.sym ? `<span class="v ${v.cls}">${v.sym}</span>` : ""}
      </button>`;
      }
    }
    return html + "</div>";
  }
  function logHTML(t, withNotes = true) {
    if (!state.log.length) return "";
    const rows = state.log.map(
      (e) => `<div class="log-row ${e.you ? "you" : ""}">
        <span class="log-num">${e.ply % 2 === 0 ? `${Math.floor(e.ply / 2) + 1}.` : `${Math.floor(e.ply / 2) + 1}\u2026`}</span>
        <span class="log-san">${e.san}</span>
        <span class="log-note">${withNotes ? e.note || "" : ""}</span>
      </div>`
    ).join("");
    return `<div class="log">${rows}</div>`;
  }
  function badgesHTML() {
    if (state.view === "openings") {
      const { opening, variation } = currentVariation();
      const r2 = variationRecord(openingKey(opening, variation));
      const item2 = (key, cls, label) => `<span class="seal ${cls} ${r2[key] ? "" : "off"}" title="${r2[key] ? "Conseguido" : "Pendiente"}">${label}</span>`;
      return `<div class="badge-row">${item2("learned", "learned", "Lecci\xF3n")}${item2("practiced", "executed", "Pr\xE1ctica")}${item2("quiz", "survived", "Reto")}</div>`;
    }
    const r = record();
    const item = (k, label) => `<span class="seal ${k} ${r[k] ? "" : "off"}" title="${r[k] ? "Conseguido" : "Pendiente"}">${label}</span>`;
    return `<div class="badge-row">${item("learned", "Aprender")}${item("executed", "Atacar")}${item("survived", "Defenderte")}</div>`;
  }
  function learnHTML(t) {
    const last = state.cursor > 0 ? t.moves[state.cursor - 1] : null;
    const finished = state.cursor >= t.moves.length;
    const intro = last ? annotationHTML(last, state.cursor - 1) : `<div class="annotation">
        <div class="annot-head"><span class="annot-move">La celada</span><span class="annot-turn">${t.eco}</span></div>
        <p class="annot-note">${t.intro}</p>
      </div>`;
    return `<div class="panel-kicker">Modo aprender</div>
    ${intro}
    <div class="idea"><h4>La idea</h4><p>${t.keyIdea}</p></div>
    <div class="move-list">
      <div class="move-list-head"><span>La l\xEDnea</span><span>${state.cursor} / ${t.moves.length}</span></div>
      ${moveListHTML(t)}
    </div>
    ${finished ? `<div class="finish-card"><h4>Final de la l\xEDnea</h4><p>${t.finishNote}</p></div>` : ""}
    ${lichessPanelHTML(t)}
    ${badgesHTML()}`;
  }
  function executeHTML(t) {
    const userIndices = t.moves.map((_, i) => i).filter((i) => turnAt2(i) === t.side);
    const done = userIndices.filter((i) => i < state.ply).length;
    const total = userIndices.length;
    const finished = state.finished;
    const last = state.lastNote;
    return `<div class="panel-kicker">Modo atacar</div>
    <h3 class="panel-title">T\xFA tiendes la celada</h3>
    <p class="panel-text">Juegas con <strong>${sideName(t.side)}</strong>. El rival cometer\xE1 los errores de la l\xEDnea: t\xFA tienes que encontrar cada golpe.</p>
    <div class="mission">
      <div class="mission-row">
        <div class="mission-icon"><img src="${pieceSrc(t.side[0], "k")}" alt="" /></div>
        <div><strong>${finished ? "Trampa completada" : `Golpe ${Math.min(done + 1, total)} de ${total}`}</strong><small>${finished ? "Revisa la l\xEDnea o rep\xEDtela sin ayuda." : "Encuentra la jugada exacta de la trampa."}</small></div>
      </div>
      <div class="progress-dots">${userIndices.map((_, k) => `<i class="pdot ${k < done ? "done" : k === done && !finished ? "now" : ""}"></i>`).join("")}</div>
    </div>
    ${last ? annotationHTML(last, state.ply - 1) : ""}
    ${logHTML(t, true)}
    ${finished ? `<div class="finish-card"><h4>Final</h4><p>${t.finishNote}</p></div>` : ""}
    ${badgesHTML()}`;
  }
  function surviveHTML(t) {
    const waiting = state.waitingDefense;
    const finished = state.finished;
    const victim = opposite(t.side);
    const status = waiting ? `<div class="mission">
        <div class="mission-row">
          <div class="mission-icon"><img src="${pieceSrc(victim[0], "k")}" alt="" /></div>
          <div><strong>Tu turno</strong><small>Una jugada decide: \xBFcaes en la celada o te salvas?</small></div>
        </div>
      </div>` : "";
    const outcome = finished ? `<div class="finish-card"><h4>${state.outcome === "avoided" ? "Sobreviviste" : state.outcome === "fallen" ? "Ca\xEDste" : "La trampa"}</h4><p>${state.outcomeText || t.finishNote}</p></div>` : "";
    return `<div class="panel-kicker">Modo defenderte</div>
    <h3 class="panel-title">La celada va contra ti</h3>
    <p class="panel-text">Juegas con <strong>${sideName(victim)}</strong>. La app ha jugado la l\xEDnea hasta el momento cr\xEDtico. Ahora la decisi\xF3n es tuya.</p>
    ${status}
    ${logHTML(t, false)}
    ${outcome}
    ${badgesHTML()}`;
  }
  function varChipsHTML() {
    const { opening, variation } = currentVariation();
    return `<div class="var-chips">${opening.variations.map((v) => {
      const key = openingKey(opening, v);
      const rec = variationRecord(key);
      const done = variationDone(key);
      const active = v.id === variation.id;
      const mark = done ? "\u2713" : rec.learned || rec.practiced || rec.quiz ? "\xB7" : "";
      return `<button class="var-chip ${active ? "active" : ""}" data-var="${v.id}" title="${v.name} (${v.eco})">${v.name}${mark ? `<span class="tick">${mark}</span>` : ""}</button>`;
    }).join("")}</div>`;
  }
  function openingLessonHTML(t) {
    const { opening, variation } = currentVariation();
    const last = state.cursor > 0 ? variation.line[state.cursor - 1] : null;
    const finished = state.cursor >= variation.line.length;
    const intro = last ? annotationHTML(last, state.cursor - 1) : `<div class="annotation">
        <div class="annot-head"><span class="annot-move">${variation.name}</span><span class="annot-badge trap">${variation.eco}</span><span class="annot-turn">${sideName(opening.side)}</span></div>
        <p class="annot-note">${variation.idea}</p>
      </div>`;
    return `<div class="panel-kicker">Lecci\xF3n de apertura</div>
    ${varChipsHTML()}
    ${intro}
    <div class="idea"><h4>El plan</h4><p>${variation.plan}</p></div>
    <details class="about-opening">
      <summary>M\xE1s sobre esta apertura</summary>
      <div class="about-body">
        <p>${opening.intro}</p>
        <p class="about-key">${opening.keyIdea}</p>
        <h5>Plan t\xEDpico</h5>
        <ul>${opening.plans.map((p) => `<li>${p}</li>`).join("")}</ul>
        <p class="about-structure">${opening.structure}</p>
      </div>
    </details>
    <div class="move-list">
      <div class="move-list-head"><span>La l\xEDnea</span><span>${state.cursor} / ${variation.line.length}</span></div>
      ${moveListHTML(t)}
    </div>
    ${finished ? `<div class="finish-card"><h4>Posici\xF3n resultante</h4><p>${variation.finish}</p></div>` : ""}
    ${lichessPanelHTML(t)}
    ${badgesHTML()}`;
  }
  function practiceSideToggleHTML() {
    const side = currentUserSide();
    return `<div class="practice-side-wrap">
    <span>Practicar con</span>
    <div class="practice-side" role="group" aria-label="Elegir bando de pr\xE1ctica">
      <button class="side-btn ${side === "white" ? "active" : ""}" data-practice-side="white">Blancas</button>
      <button class="side-btn ${side === "black" ? "active" : ""}" data-practice-side="black">Negras</button>
    </div>
  </div>`;
  }
  function openingQuizHTML(t) {
    const { variation } = currentVariation();
    const side = currentUserSide();
    const bad = state.quizBad;
    const finished = state.finished;
    return `<div class="panel-kicker">Reto \xB7 Encuentra el error</div>
    ${varChipsHTML()}
    <h3 class="panel-title">\xBFCu\xE1l es la jugada de la teor\xEDa?</h3>
    <p class="panel-text">Juegas con <strong>${sideName(side)}</strong>. Un jugador dud\xF3 y jug\xF3 <strong class="quiz-bad">${bad || "\u2026"}</strong>. Si esa no es la jugada de la l\xEDnea, demu\xE9stralo en el tablero.</p>
    <div class="mission">
      <div class="mission-row">
        <div class="mission-icon"><img src="${pieceSrc(side[0], "k")}" alt="" /></div>
        <div><strong>${finished ? "Reto completado" : state.busy ? "Preparando\u2026" : "Tu turno"}</strong><small>${finished ? "Puedes repetir o pasar a la siguiente variante." : "Encuentra la jugada que juega la l\xEDnea en esta posici\xF3n."}</small></div>
      </div>
    </div>
    ${bad ? `<div class="quiz-card"><div class="quiz-card-head"><span class="quiz-label">Candidata</span><span class="quiz-san">${bad}</span></div><p>No es la jugada de la variante. Encuentra la correcta.</p></div>` : ""}
    ${logHTML(t, false)}
    ${finished ? `<div class="finish-card"><h4>La jugada de la teor\xEDa</h4><p>${state.outcomeText || ""}</p></div>` : ""}
    ${badgesHTML()}`;
  }
  function openingPracticeHTML(t) {
    const { opening, variation } = currentVariation();
    const side = currentUserSide();
    const userIndices = variation.line.map((_, i) => i).filter((i) => turnAt2(i) === side);
    const done = userIndices.filter((i) => i < state.ply).length;
    const total = userIndices.length;
    const last = state.lastNote;
    return `<div class="panel-kicker">Modo practicar</div>
    ${varChipsHTML()}
    ${practiceSideToggleHTML()}
    <h3 class="panel-title">Reproduce la variante</h3>
    <p class="panel-text">Juegas con <strong>${sideName(side)}</strong>. La app responde por el otro bando: intenta recordar la l\xEDnea sin mirar la lista.</p>
    <div class="mission">
      <div class="mission-row">
        <div class="mission-icon"><img src="${pieceSrc(side[0], "k")}" alt="" /></div>
        <div><strong>${state.finished ? "Variante completada" : `Jugada ${Math.min(done + 1, total)} de ${total}`}</strong><small>${state.finished ? "Puedes repetirla o pasar a la siguiente." : "Encuentra la jugada exacta de la apertura."}</small></div>
      </div>
      <div class="progress-dots">${userIndices.map((_, k) => `<i class="pdot ${k < done ? "done" : k === done && !state.finished ? "now" : ""}"></i>`).join("")}</div>
    </div>
    ${last ? annotationHTML(last, state.ply - 1) : ""}
    ${logHTML(t, true)}
    ${state.finished ? `<div class="finish-card"><h4>Posici\xF3n resultante</h4><p>${variation.finish}</p></div>` : ""}
    ${badgesHTML()}`;
  }
  var escHTML = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  var liveState = { key: null, status: "idle", data: null, error: null, errorCode: null, timer: null, seq: 0 };
  function resetLiveState() {
    if (liveState.timer) clearTimeout(liveState.timer);
    liveState.timer = null;
    liveState.seq++;
    liveState.key = null;
    liveState.status = "idle";
    liveState.data = null;
    liveState.error = null;
    liveState.errorCode = null;
  }
  function sourceSelectHTML() {
    return `<label class="ls-source"><span>Base de datos</span><select id="lsSource" aria-label="Base de datos del explorador">${LI_LEVELS.map(
      (l) => `<option value="${l.id}" ${lsSettings.source === l.id ? "selected" : ""}>${escHTML(l.label)}</option>`
    ).join("")}</select></label>`;
  }
  function wdlBarHTML(st) {
    if (!st.total) return "";
    return `<div class="wdl-bar" aria-hidden="true"><i class="wdl-w" style="width:${st.wPct}%"></i><i class="wdl-d" style="width:${st.dPct}%"></i><i class="wdl-b" style="width:${st.bPct}%"></i></div>
    <div class="wdl-legend"><span><b class="dot-w"></b>Blancas ${fmtPct(st.wPct)}</span><span><b class="dot-d"></b>Tablas ${fmtPct(st.dPct)}</span><span><b class="dot-b"></b>Negras ${fmtPct(st.bPct)}</span></div>`;
  }
  function movesRowsHTML(exp, nextSan) {
    const st = statsOf(exp);
    if (!st.total || !exp?.mv?.length) return "";
    const rows = exp.mv.slice(0, 4).map((m) => {
      const tot = m.w + m.d + m.b;
      const share = tot / st.total * 100;
      const w = tot ? m.w / tot * 100 : 0;
      const d = tot ? m.d / tot * 100 : 0;
      const b = Math.max(0, 100 - w - d);
      const isNext = m.san === nextSan;
      return `<div class="ls-mv ${isNext ? "is-next" : ""}">
      <span class="ls-mv-san">${escHTML(m.san)}${isNext ? "<em>l\xEDnea</em>" : ""}</span>
      <span class="ls-mv-share">${fmtPct(share)}</span>
      <span class="ls-mv-res" title="Con ${escHTML(m.san)}: blancas ${fmtPct(w)} \xB7 tablas ${fmtPct(d)} \xB7 negras ${fmtPct(b)}"><i class="w" style="width:${w}%"></i><i class="d" style="width:${d}%"></i><i class="b" style="width:${b}%"></i></span>
    </div>`;
    });
    return `<div class="ls-moves"><div class="ls-sub">Jugadas m\xE1s frecuentes <span class="ls-legend"><i class="dot-w"></i>B <i class="dot-d"></i>T <i class="dot-b"></i>N</span></div>${rows.join("")}</div>`;
  }
  function evalHTML(ev, fen) {
    const info = evalInfo(ev);
    if (!info) {
      return `<div class="ls-eval missing"><span>Sin evaluaci\xF3n en la nube para esta posici\xF3n.</span> <a href="${analysisUrl(fen)}" target="_blank" rel="noopener">Analizar en Lichess \u2197</a></div>`;
    }
    const pv = pvToSan(fen, ev.pv);
    return `<div class="ls-eval">
    <div class="ls-eval-head"><span class="ls-sub">Stockfish \xB7 nube</span><strong class="ls-eval-score ${info.side}">${info.text}</strong></div>
    <div class="eval-track" title="Evaluaci\xF3n desde el punto de vista de las blancas"><i style="width:${info.whitePct}%"></i></div>
    <div class="ls-eval-pv">${pv.slice(0, 6).map(escHTML).join(" ")}${ev.d ? `<span class="muted"> \xB7 profundidad ${ev.d}</span>` : ""}</div>
  </div>`;
  }
  function gamesHTML(exp) {
    if (!exp?.tg?.length) return "";
    return `<div class="ls-games"><div class="ls-sub">Partidas reales</div>${exp.tg.slice(0, 3).map((g) => {
      const res = g.winner === "draw" ? "\xBD\u2013\xBD" : g.winner === "white" ? "1\u20130" : "0\u20131";
      return `<a class="ls-game" href="https://lichess.org/${encodeURIComponent(g.id)}" target="_blank" rel="noopener" title="Ver la partida en Lichess">
        <span class="ls-game-p"><b>${escHTML(g.white)}</b>${g.whiteRating ? `<small>${g.whiteRating}</small>` : ""}</span>
        <span class="ls-game-r">${res}</span>
        <span class="ls-game-p right">${g.blackRating ? `<small>${g.blackRating}</small>` : ""}<b>${escHTML(g.black)}</b></span>
        <span class="ls-game-y">${g.year || ""}</span>
      </a>`;
    }).join("")}</div>`;
  }
  function thermometerHTML(t, exp, who = "los maestros") {
    const st = statsOf(exp);
    if (!st.total || t.criticalPly == null) return "";
    const blunder = t.moves[t.criticalPly];
    const ms = moveStats(exp, blunder.san);
    const safes = (t.safe || []).map((s) => ({ san: s.san, pct: moveStats(exp, s.san).pct }));
    const hot = ms.pct >= 10 ? "hot" : ms.pct >= 3 ? "warm" : "";
    return `<div class="ls-thermo ${hot}">
    <div class="ls-thermo-main"><span class="ls-thermo-fire" aria-hidden="true">\u{1F525}</span>
      <div><strong>${fmtPct(ms.pct)}</strong><span>de ${who} que llegan aqu\xED juegan <b>${escHTML(blunder.san)}</b> y caen en la trampa</span></div>
    </div>
    ${safes.length ? `<div class="ls-thermo-safe"><span class="ls-sub">Se salvan con</span>${safes.map((s) => `<span class="safe-pill">${escHTML(s.san)} <b>${s.pct > 0 ? fmtPct(s.pct) : "\u2014"}</b></span>`).join("")}</div>` : ""}
  </div>`;
  }
  function lineFrequencyHTML(t, exp) {
    const st = statsOf(exp);
    const next = t.moves[state.cursor];
    if (!st.total || !next) return "";
    const ms = moveStats(exp, next.san);
    if (!ms.found) {
      return `<div class="ls-note">La jugada de la l\xEDnea, <b>${escHTML(next.san)}</b>, no est\xE1 entre las m\xE1s jugadas en esta posici\xF3n.</div>`;
    }
    return `<div class="ls-note">La jugada de la l\xEDnea, <b>${escHTML(next.san)}</b>, la elige el <b>${fmtPct(ms.pct)}</b> de las partidas que llegan a esta posici\xF3n.</div>`;
  }
  function explorerBodyHTML(exp, { fen, t, who = "los maestros", emptyMsg = "Sin partidas de maestros en esta posici\xF3n." }) {
    const st = statsOf(exp);
    if (!exp || !st.total) return `<div class="ls-note muted">${escHTML(emptyMsg)}</div>`;
    const nextSan = t?.moves?.[state.cursor]?.san;
    const isTrapCritical = !t?.isOpening && state.mode === "learn" && state.cursor === t?.criticalPly;
    return `<div class="ls-stats">
      <div class="ls-stats-head"><span><b>${fmtNum(st.total)}</b> partidas</span><span class="muted">desde la posici\xF3n actual</span></div>
      ${wdlBarHTML(st)}
    </div>
    ${isTrapCritical ? thermometerHTML(t, exp, who) : ""}
    ${!isTrapCritical ? lineFrequencyHTML(t, exp) : ""}
    ${movesRowsHTML(exp, nextSan)}
    ${gamesHTML(exp)}`;
  }
  function lsFooterHTML() {
    const offline = typeof navigator !== "undefined" && navigator.onLine === false;
    return `<div class="ls-foot">Datos actualizados ${timeAgo(DATA_GENERATED_AT)} <span class="muted">(${formatDateTime(DATA_GENERATED_AT)}${offline ? " \xB7 sin conexi\xF3n" : ""})</span> \xB7 <a href="https://lichess.org" target="_blank" rel="noopener">Lichess</a></div>`;
  }
  function tokenBoxHTML() {
    return `<div class="ls-token-box">
    <p><b>El explorador de partidas de Lichess pide autenticaci\xF3n</b> desde 2026. Pega un token personal para ver estad\xEDsticas por nivel. Se guarda solo en este navegador; la web no tiene servidor propio.</p>
    <div class="ls-token-row">
      <input id="lsTokenInput" type="password" placeholder="Token personal de Lichess" autocomplete="off" spellcheck="false" aria-label="Token de Lichess" />
      <button class="btn sm" data-ls="saveToken">Guardar</button>
    </div>
    <p class="muted small">Cr\xE9alo en <a href="${tokenCreateUrl}" target="_blank" rel="noopener">lichess.org/account/oauth/token</a> y vuelve aqu\xED. Sin token puedes seguir usando la base de maestros (sin cuenta).</p>
  </div>`;
  }
  function liveInnerHTML(key, fen, t) {
    if (liveState.key === key && liveState.status === "ok") {
      return explorerBodyHTML(liveState.data, {
        fen,
        t,
        who: "los jugadores de este nivel",
        emptyMsg: "Sin partidas en esta base de datos para esta posici\xF3n."
      });
    }
    if (liveState.key === key && liveState.status === "error") {
      return `<div class="ls-error">${escHTML(liveState.error)} <button class="btn ghost sm" data-ls="retry">Reintentar</button></div>`;
    }
    return `<div class="ls-loading"><i class="spinner"></i> Consultando el explorador de Lichess\u2026</div>`;
  }
  function liveSourceBodyHTML(fen, t, level) {
    if (!lsSettings.token) return `${tokenBoxHTML()}${lsFooterHTML()}`;
    const key = `${level.ratings || "all"}|${fen}`;
    const live = liveInnerHTML(key, fen, t);
    const inner = liveState.key === key && liveState.status === "error" ? live : `<div id="lsLiveBody" class="ls-live-body">${live}</div>`;
    const ev = getNode(fen)?.e || null;
    return `<div class="ls-origin"><span>Explorador de Lichess \xB7 ${escHTML(level.label.replace("Lichess \xB7 ", ""))}</span><a href="${analysisUrl(fen)}" target="_blank" rel="noopener">Analizar en Lichess \u2197</a></div>
    ${inner}
    ${evalHTML(ev, fen)}
    <div class="ls-token-manage"><button class="link-btn" data-ls="forgetToken">Olvidar token</button> \xB7 <span class="muted">20 peticiones/minuto; resultados en cach\xE9 12 h</span></div>
    ${lsFooterHTML()}`;
  }
  function mastersBodyHTML(fen, t) {
    const node2 = getNode(fen);
    const exp = node2?.m || null;
    const ev = node2?.e || null;
    return `<div class="ls-origin"><span>Explorador de maestros (Lichess)</span><a href="${analysisUrl(fen)}" target="_blank" rel="noopener">Analizar en Lichess \u2197</a></div>
    ${explorerBodyHTML(exp, { fen, t })}
    ${evalHTML(ev, fen)}
    ${lsSettings.token ? '<div class="ls-token-manage"><button class="link-btn" data-ls="forgetToken">Olvidar token guardado</button></div>' : ""}
    ${lsFooterHTML()}`;
  }
  function lichessPanelHTML(t) {
    const fen = state.game.fen();
    const level = levelById(lsSettings.source);
    const body = level.id === "masters" ? mastersBodyHTML(fen, t) : liveSourceBodyHTML(fen, t, level);
    return `<section class="ls-card" id="lsCard" data-fen="${escHTML(fen)}">
    <div class="ls-head">
      <div class="ls-title"><span class="ls-mark" aria-hidden="true">\u265E</span> Datos de Lichess</div>
      <span class="ls-fresh" title="\xDAltima actualizaci\xF3n de los datos precalculados (${escHTML(formatDateTime(DATA_GENERATED_AT))})">${timeAgo(DATA_GENERATED_AT)}</span>
    </div>
    ${sourceSelectHTML()}
    <div id="lsStatsBody">${body}</div>
  </section>`;
  }
  function updateLiveBodyDOM() {
    const box = document.getElementById("lsLiveBody");
    if (!box) return;
    const t = lesson();
    const fen = state.game.fen();
    const level = levelById(lsSettings.source);
    const key = `${level.ratings || "all"}|${fen}`;
    box.innerHTML = liveInnerHTML(key, fen, t);
  }
  function syncLichessLive() {
    const box = document.getElementById("lsLiveBody");
    const level = levelById(lsSettings.source);
    if (!box || level.id === "masters" || !lsSettings.token) {
      if (liveState.key !== null) resetLiveState();
      if (liveState.timer) {
        clearTimeout(liveState.timer);
        liveState.timer = null;
      }
      return;
    }
    const fen = state.game.fen();
    const key = `${level.ratings || "all"}|${fen}`;
    if (liveState.key === key) return;
    if (liveState.timer) clearTimeout(liveState.timer);
    const seq = ++liveState.seq;
    liveState.key = key;
    liveState.status = "loading";
    liveState.data = null;
    liveState.error = null;
    liveState.errorCode = null;
    const ratings = level.ratings || "";
    liveState.timer = setTimeout(async () => {
      liveState.timer = null;
      try {
        const data = await queryLichessExplorer({ fen, ratings, token: lsSettings.token });
        if (liveState.seq !== seq) return;
        liveState.status = "ok";
        liveState.data = data;
      } catch (err) {
        if (liveState.seq !== seq) return;
        liveState.status = "error";
        liveState.error = err?.message || "Error al consultar el explorador de Lichess.";
        liveState.errorCode = err?.code || "http";
      }
      updateLiveBodyDOM();
    }, 420);
  }
  function saveTokenFromInput() {
    const input = document.getElementById("lsTokenInput");
    const token = input?.value?.trim() || "";
    if (!token) {
      toast("Pega primero un token de Lichess");
      return;
    }
    lsSettings.token = token;
    saveLichessSettings();
    resetLiveState();
    renderPanel();
    toast("Token guardado en este navegador");
  }
  function copyText(text) {
    if (navigator.clipboard?.writeText) {
      return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
    }
    return Promise.resolve(fallbackCopy(text));
  }
  function fallbackCopy(text) {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.append(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    } catch {
    }
  }
  var radarState = { tab: lsSettings.liveTab, busy: false, result: null, mode: null, username: null };
  function radarEls() {
    return {
      dialog: $("#radarDialog"),
      tabs: $("#radarTabs"),
      user: $("#radarUser"),
      count: $("#radarCount"),
      perf: $("#radarPerf"),
      run: $("#radarRun"),
      pgn: $("#pgnText"),
      pgnRun: $("#pgnRun"),
      pgnFile: $("#pgnFile"),
      pgnDrop: $("#pgnDrop"),
      status: $("#radarStatus"),
      results: $("#radarResults")
    };
  }
  function openRadar() {
    const r = radarEls();
    if (!r.dialog) return;
    setRadarTab(radarState.tab || "user");
    if (!r.dialog.open) r.dialog.showModal();
    setTimeout(() => {
      if (radarState.tab === "user") r.user?.focus();
      else r.pgn?.focus();
    }, 60);
  }
  function setRadarTab(tab) {
    radarState.tab = tab === "pgn" ? "pgn" : "user";
    lsSettings.liveTab = radarState.tab;
    saveLichessSettings();
    const r = radarEls();
    if (!r.dialog) return;
    $$(".radar-tab", r.dialog).forEach((b) => {
      const on = b.dataset.radarTab === radarState.tab;
      b.classList.toggle("active", on);
      b.setAttribute("aria-selected", String(on));
    });
    $$(".radar-pane", r.dialog).forEach((p) => {
      p.hidden = p.dataset.radarPane !== radarState.tab;
    });
  }
  function setRadarStatus(html, type = "") {
    const el = radarEls().status;
    if (!el) return;
    el.className = `radar-status ${type}`.trim();
    el.innerHTML = html || "";
  }
  function setRadarBusy(busy) {
    radarState.busy = busy;
    const r = radarEls();
    [r.run, r.pgnRun].forEach((b) => {
      if (b) b.disabled = busy;
    });
    [r.user, r.count, r.perf, r.pgn, r.pgnFile].forEach((el) => {
      if (el) el.disabled = busy;
    });
  }
  async function runRadarUser() {
    if (radarState.busy) return;
    const r = radarEls();
    const username = r.user.value.trim();
    if (!username) {
      setRadarStatus("Escribe tu usuario de Lichess para empezar.", "warn");
      r.user.focus();
      return;
    }
    setRadarBusy(true);
    r.results.innerHTML = "";
    setRadarStatus(`<i class="spinner"></i> Descargando las \xFAltimas partidas de <b>${escHTML(username)}</b>\u2026`, "loading");
    try {
      const { games } = await fetchUserGames(username, {
        max: Number(r.count.value) || 50,
        perf: r.perf.value
      });
      if (!games.length) {
        setRadarStatus("No se encontraron partidas rated con esos filtros. Prueba con m\xE1s partidas o con otro ritmo.", "warn");
        return;
      }
      const res = analyzeGames(games, { username });
      renderRadarResults(res, { mode: "user", username });
      setRadarStatus(`An\xE1lisis listo: <b>${res.totalGames}</b> partidas de <b>${escHTML(username)}</b>.`, "ok");
    } catch (err) {
      setRadarStatus(escHTML(err?.message || "No se pudieron descargar las partidas."), "bad");
    } finally {
      setRadarBusy(false);
    }
  }
  async function runRadarPgn() {
    if (radarState.busy) return;
    const r = radarEls();
    const text = r.pgn.value.trim();
    if (!text) {
      setRadarStatus("Pega un PGN o elige un archivo .pgn.", "warn");
      r.pgn.focus();
      return;
    }
    setRadarBusy(true);
    r.results.innerHTML = "";
    setRadarStatus('<i class="spinner"></i> Leyendo y analizando el PGN\u2026', "loading");
    try {
      await sleep2(30);
      const { games, skipped, total } = parsePgnGames(text);
      if (!games.length) {
        setRadarStatus(
          total ? "No se pudo leer ninguna partida est\xE1ndar del PGN (revisa que las jugadas sean legales y no sean de variantes)." : "No se encontraron partidas en el texto.",
          "bad"
        );
        return;
      }
      const res = analyzeGames(games, { username: null });
      renderRadarResults(res, { mode: "pgn", skipped, total });
      setRadarStatus(`An\xE1lisis listo: <b>${res.totalGames}</b> ${res.totalGames === 1 ? "partida" : "partidas"} analizadas.`, "ok");
    } catch (err) {
      setRadarStatus(escHTML(err?.message || "No se pudo analizar el PGN."), "bad");
    } finally {
      setRadarBusy(false);
    }
  }
  function radarRefHTML(ref) {
    const resTxt = ref.result === "1/2-1/2" ? "\xBD\u2013\xBD" : ref.result === "*" ? "\u2014" : ref.result;
    const date = ref.createdAt ? new Date(ref.createdAt).toLocaleDateString("es-ES", { day: "2-digit", month: "short" }) : "";
    const players = `${escHTML(ref.white)}${ref.whiteRating ? ` <small>${ref.whiteRating}</small>` : ""} \u2013 ${escHTML(ref.black)}${ref.blackRating ? ` <small>${ref.blackRating}</small>` : ""}`;
    const inner = `<span class="radar-game-res">${resTxt}</span><span class="radar-game-players">${players}</span>${date ? `<span class="radar-game-date">${date}</span>` : ""}`;
    return ref.url ? `<a class="radar-game" href="${escHTML(ref.url)}" target="_blank" rel="noopener" title="Ver la partida en Lichess">${inner}<span class="rg-link">\u2197</span></a>` : `<div class="radar-game">${inner}</div>`;
  }
  function radarTrapCardHTML(s, mode) {
    const t = s.trap;
    const pill = (n, cls, label) => n ? `<span class="radar-pill ${cls}">${label} ${n}</span>` : "";
    const pills = mode === "user" ? `${pill(s.fallen.length, "bad", "Ca\xEDste")}${pill(s.tended.length, "gold", "La tendiste")}${pill(s.avoided.length, "good", "Esquivaste")}${pill(s.opponentAvoided.length, "muted", "Tu rival esquiv\xF3")}` : `${pill(s.fallen.length, "bad", "Cayeron")}${pill(s.avoided.length, "good", "Se salvaron")}`;
    const refs = mode === "user" ? [...s.fallen, ...s.tended, ...s.avoided].slice(0, 3) : [...s.fallen, ...s.avoided].slice(0, 3);
    let tip = "";
    if (mode === "user") {
      if (s.fallen.length) {
        tip = `<p class="radar-tip">Ca\xEDste en la celada tras <b>${escHTML(s.fallen[0].played || t.moves[t.criticalPly].san)}</b>. Aprende a detectarla y practica c\xF3mo salvarte.</p>`;
      } else if (s.tended.length) {
        tip = `<p class="radar-tip">Reconociste la l\xEDnea y tendiste la celada. Buen ojo.</p>`;
      } else if (s.avoided.length) {
        tip = `<p class="radar-tip">Te enfrentaste a la celada y encontraste la defensa.</p>`;
      } else if (s.opponentAvoided.length) {
        tip = `<p class="radar-tip">Tu rival esquiv\xF3 la celada.</p>`;
      }
    } else if (s.fallen.length) {
      const victim = s.fallen[0].victimColor || "white";
      tip = `<p class="radar-tip">Las <b>${sideName(victim)}</b> cayeron en la trampa tras <b>${escHTML(t.moves[t.criticalPly].san)}</b>.</p>`;
    }
    const practiceMode = s.fallen.length ? "survive" : "execute";
    const practiceLabel = s.fallen.length ? "Practicar defensa" : "Practicar ataque";
    return `<article class="radar-card" data-trap="${s.id}">
    <div class="radar-card-head">
      <div><span class="radar-card-kicker">${escHTML(t.eco)} \xB7 ${resultLabel(t)}</span><h4>${escHTML(t.name)}</h4></div>
      <div class="radar-pills">${pills}</div>
    </div>
    ${tip}
    ${refs.length ? `<div class="radar-games">${refs.map(radarRefHTML).join("")}</div>` : ""}
    <div class="radar-card-actions">
      <button class="btn sm" data-radar-practice="${s.id}" data-radar-mode="${practiceMode}">${practiceLabel}</button>
      <button class="btn ghost sm" data-radar-study="${s.id}">Estudiar celada</button>
    </div>
  </article>`;
  }
  function radarOpeningCardHTML(o, mode) {
    const total = o.wins + o.draws + o.losses;
    const wdl = total ? `<div class="radar-wdl" title="${o.wins} victorias, ${o.draws} tablas, ${o.losses} derrotas"><span class="win">${o.wins}V</span><span class="draw">${o.draws}E</span><span class="loss">${o.losses}D</span></div>` : "";
    return `<article class="radar-card">
    <div class="radar-card-head">
      <div><span class="radar-card-kicker">${escHTML(o.eco)} \xB7 ${o.count} ${o.count === 1 ? "partida" : "partidas"}</span><h4>${escHTML(o.name)}</h4></div>
      ${wdl}
    </div>
    <p class="radar-tip">${o.variations.slice(0, 3).map((v) => `${escHTML(v.name)} <small>(${v.count})</small>`).join(" \xB7 ")}</p>
    <div class="radar-card-actions"><button class="btn ghost sm" data-radar-opening="${o.id}">Estudiar apertura</button></div>
  </article>`;
  }
  function radarGameRowHTML(g) {
    const tags = [];
    if (g.trap) {
      const t = getTrap(g.trap.id);
      const cls = g.trap.type === "fell" ? "bad" : g.trap.type === "avoided" ? "good" : "muted";
      const label = g.trap.type === "fell" ? "celada" : g.trap.type === "avoided" ? "esquiv\xF3" : "se desvi\xF3";
      tags.push(`<span class="rg-tag ${cls}">${escHTML(t?.name || g.trap.id)} \xB7 ${label}</span>`);
    }
    if (g.opening) tags.push(`<span class="rg-tag">${escHTML(g.opening.variationName)}</span>`);
    const res = g.result === "1/2-1/2" ? "\xBD\u2013\xBD" : g.result === "*" ? "\u2014" : g.result;
    const names = `${escHTML(g.white)}${g.whiteRating ? ` (${g.whiteRating})` : ""} \u2013 ${escHTML(g.black)}${g.blackRating ? ` (${g.blackRating})` : ""}`;
    const inner = `<span class="rg-res ${g.userResult ? `res-${g.userResult}` : ""}">${res}</span><span class="rg-names">${names}</span><span class="rg-tags">${tags.join("")}</span>`;
    return g.url ? `<a class="radar-game-row" href="${escHTML(g.url)}" target="_blank" rel="noopener">${inner}<span class="rg-link">\u2197</span></a>` : `<div class="radar-game-row">${inner}</div>`;
  }
  function renderRadarResults(res, { mode, username = null, skipped = 0 }) {
    radarState.result = res;
    radarState.mode = mode;
    radarState.username = username;
    const el = radarEls().results;
    if (!el) return;
    if (!res.totalGames) {
      el.innerHTML = `<div class="radar-empty">No hay partidas para analizar.</div>`;
      return;
    }
    let html = `<div class="radar-summary">
      <div><strong>${res.totalGames}</strong><span>partidas analizadas</span></div>
      <div><strong>${res.totals.trapGames}</strong><span>con celada detectada</span></div>
      <div><strong>${res.openings.length}</strong><span>aperturas reconocidas</span></div>
    </div>`;
    if (skipped) html += `<p class="radar-note">Se ignoraron ${skipped} partidas no est\xE1ndar o con posici\xF3n inicial personalizada.</p>`;
    const traps = res.traps.slice().sort((a, b) => b.fallen.length * 10 + b.tended.length * 3 + b.avoided.length - (a.fallen.length * 10 + a.tended.length * 3 + a.avoided.length));
    if (traps.length) {
      html += `<h3 class="radar-h">Celadas detectadas</h3><div class="radar-grid">${traps.map((s) => radarTrapCardHTML(s, mode)).join("")}</div>`;
    } else {
      html += `<div class="radar-empty">No se detect\xF3 ninguna de las ${TRAPS.length} celadas en estas partidas.${mode === "user" ? " Prueba con m\xE1s partidas o con otro ritmo." : ""}</div>`;
    }
    if (res.openings.length) {
      html += `<h3 class="radar-h">Aperturas reconocidas</h3><div class="radar-grid">${res.openings.slice(0, 8).map((o) => radarOpeningCardHTML(o, mode)).join("")}</div>`;
    }
    html += `<details class="radar-details"><summary>Ver las ${res.games.length} ${res.games.length === 1 ? "partida analizada" : "partidas analizadas"}</summary>
      <div class="radar-games-list">${res.games.map(radarGameRowHTML).join("")}</div></details>`;
    el.innerHTML = html;
  }
  function handleRadarResultsClick(e) {
    const practice = e.target.closest("[data-radar-practice]");
    if (practice) {
      const id = practice.dataset.radarPractice;
      const mode = practice.dataset.radarMode === "execute" ? "execute" : "survive";
      $("#radarDialog")?.close();
      selectTrap(id);
      setMode(mode);
      return;
    }
    const study = e.target.closest("[data-radar-study]");
    if (study) {
      $("#radarDialog")?.close();
      selectTrap(study.dataset.radarStudy);
      return;
    }
    const opening = e.target.closest("[data-radar-opening]");
    if (opening) {
      $("#radarDialog")?.close();
      selectOpening(opening.dataset.radarOpening);
    }
  }
  async function handlePgnFile(file2) {
    if (!file2) return;
    try {
      const text = await file2.text();
      const r = radarEls();
      setRadarTab("pgn");
      r.pgn.value = text;
      await runRadarPgn();
    } catch {
      setRadarStatus("No se pudo leer el archivo.", "bad");
    }
  }
  var THEME_ES = {
    mateIn1: "Mate en 1",
    mateIn2: "Mate en 2",
    mateIn3: "Mate en 3",
    mateIn4: "Mate en 4",
    mateIn5: "Mate en 5",
    mate: "Mate",
    fork: "Horquilla",
    pin: "Clavada",
    skewer: "Rayos X",
    discoveredAttack: "Ataque a la descubierta",
    doubleCheck: "Jaque doble",
    sacrifice: "Sacrificio",
    deflection: "Desviaci\xF3n",
    decoy: "Cebo",
    clearance: "Despeje",
    interference: "Interferencia",
    quietMove: "Jugada tranquila",
    defensiveMove: "Jugada defensiva",
    attraction: "Atracci\xF3n",
    promotion: "Coronaci\xF3n",
    underPromotion: "Subpromoci\xF3n",
    smotheredMate: "Mate de la coz",
    backRankMate: "Mate del pasillo",
    operaMate: "Mate de la \xF3pera",
    arabianMate: "Mate \xE1rabe",
    anastasiaMate: "Mate de Anastasia",
    bodenMate: "Mate de Boden",
    doubleBishopMate: "Mate de alfiles",
    hookMate: "Mate del gancho",
    xRayAttack: "Ataque de rayos X",
    trappedPiece: "Pieza atrapada",
    hangingPiece: "Pieza colgada",
    advancedPawn: "Pe\xF3n avanzado",
    endgame: "Final",
    middlegame: "Medio juego",
    opening: "Apertura",
    crushing: "Victoria decisiva",
    advantage: "Ventaja",
    equality: "Igualdad",
    enPassant: "Al paso",
    castling: "Enroque",
    zugzwang: "Zugzwang",
    intermezzo: "Jugada intermedia",
    capturingDefender: "Capturar al defensor",
    kingsideAttack: "Ataque en el flanco de rey",
    queensideAttack: "Ataque en el flanco de dama",
    exposedKing: "Rey expuesto",
    short: "Soluci\xF3n corta",
    long: "Soluci\xF3n larga",
    oneMove: "Una jugada",
    pawnEndgame: "Final de peones",
    rookEndgame: "Final de torres",
    bishopEndgame: "Final de alfiles",
    knightEndgame: "Final de caballos",
    queenEndgame: "Final de damas",
    queenRookEndgame: "Final de dama y torre",
    rookPawnEndgame: "Final de torre y pe\xF3n"
  };
  var themeName = (t) => THEME_ES[t] || t;
  var dailyPuzzle = null;
  var liveExtras = { at: 0, channels: null, broadcasts: null, loading: false };
  function todayISO() {
    return (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  }
  function openLive() {
    const dlg = $("#liveDialog");
    if (!dlg) return;
    if (!dlg.open) dlg.showModal();
    const frame = $("#tvFrame");
    if (frame && !frame.getAttribute("src")) frame.src = tvEmbedUrl;
    ensureDailyPuzzle();
    loadLiveExtras();
  }
  async function ensureDailyPuzzle() {
    const box = $("#dailyPuzzle");
    if (!box) return;
    if (dailyPuzzle && dailyPuzzle.date === todayISO() && !dailyPuzzle.stale) {
      renderDailyPuzzle(dailyPuzzle);
      return;
    }
    if (!box.dataset.loading) box.innerHTML = `<div class="ls-loading"><i class="spinner"></i> Cargando puzzle del d\xEDa\u2026</div>`;
    box.dataset.loading = "1";
    try {
      dailyPuzzle = await fetchDailyPuzzle();
      renderDailyPuzzle(dailyPuzzle);
    } catch (err) {
      box.innerHTML = `<div class="ls-error">No se pudo cargar el puzzle del d\xEDa. <a href="${puzzleUrl}" target="_blank" rel="noopener">Abrirlo en Lichess \u2197</a></div>`;
    } finally {
      delete box.dataset.loading;
    }
  }
  function renderDailyPuzzle(p) {
    const box = $("#dailyPuzzle");
    if (!box) return;
    const themes = (p.themes || []).slice(0, 5).map((t) => `<span class="theme-tag">${escHTML(themeName(t))}</span>`).join("");
    box.innerHTML = `<div class="daily-board">${miniBoardHTML(p.fen, { lastMove: p.lastMove })}</div>
    <div class="daily-info">
      <div class="daily-meta">
        ${p.rating ? `<span class="chip-static">Rating ${p.rating}</span>` : ""}
        ${p.plays ? `<span class="chip-static">${fmtNum(p.plays)} intentos</span>` : ""}
        ${p.stale ? '<span class="chip-static warn">Guardado sin conexi\xF3n</span>' : ""}
      </div>
      <div class="daily-themes">${themes}</div>
      <p class="muted small">${p.stale ? "Sin conexi\xF3n: mostrando el \xFAltimo puzzle guardado." : "Blancas juegan y ganan. Resu\xE9lvelo en Lichess para sumar tu intento."}</p>
      <div class="daily-actions">
        <a class="btn sm" href="${puzzleUrl}" target="_blank" rel="noopener">Resolver en Lichess \u2197</a>
        <a class="btn ghost sm" href="${analysisUrl(p.fen)}" target="_blank" rel="noopener">Analizar posici\xF3n \u2197</a>
      </div>
    </div>`;
  }
  var TV_NAMES = {
    best: "Top",
    bullet: "Bullet",
    blitz: "Blitz",
    rapid: "Rapid",
    classical: "Cl\xE1sicas",
    chess960: "Chess960",
    antichess: "Antichess",
    atomic: "Atomic",
    crazyhouse: "Crazyhouse",
    horde: "Horde",
    kingOfTheHill: "King of the Hill",
    racingKings: "Racing Kings",
    threeCheck: "Three-check",
    bughouse: "Bughouse"
  };
  async function loadLiveExtras() {
    if (liveExtras.at && Date.now() - liveExtras.at < 6e4 && liveExtras.channels && liveExtras.broadcasts) {
      renderTvChannels(liveExtras.channels);
      renderBroadcasts(liveExtras.broadcasts, false);
      return;
    }
    if (liveExtras.loading) return;
    liveExtras.loading = true;
    const chEl = $("#tvChannels");
    const bcEl = $("#broadcasts");
    if (chEl && !liveExtras.channels) chEl.innerHTML = `<div class="ls-loading"><i class="spinner"></i> Cargando canales\u2026</div>`;
    if (bcEl) bcEl.innerHTML = `<div class="ls-loading"><i class="spinner"></i> Cargando retransmisiones\u2026</div>`;
    const [ch, bc] = await Promise.allSettled([fetchTvChannels(), fetchTopBroadcasts()]);
    liveExtras.channels = ch.status === "fulfilled" ? ch.value : [];
    liveExtras.broadcasts = bc.status === "fulfilled" ? bc.value : [];
    liveExtras.at = Date.now();
    liveExtras.loading = false;
    renderTvChannels(liveExtras.channels);
    renderBroadcasts(liveExtras.broadcasts, bc.status !== "fulfilled");
  }
  function renderTvChannels(channels) {
    const el = $("#tvChannels");
    if (!el) return;
    if (!channels?.length) {
      el.innerHTML = "";
      return;
    }
    el.innerHTML = channels.slice(0, 6).map(
      (c) => `<a class="tv-chip" href="https://lichess.org/${encodeURIComponent(c.gameId)}" target="_blank" rel="noopener" title="Ver la partida en Lichess">
        <span class="tv-channel">${escHTML(TV_NAMES[c.channel] || c.channel)}</span>
        <span class="tv-user">${c.title ? `<b>${escHTML(c.title)}</b> ` : ""}${escHTML(c.user)}${c.rating ? ` <small>${c.rating}</small>` : ""}</span>
      </a>`
    ).join("");
  }
  function renderBroadcasts(list, failed) {
    const el = $("#broadcasts");
    if (!el) return;
    if (failed || !list?.length) {
      el.innerHTML = `<p class="muted small">No hay retransmisiones disponibles ahora mismo. <a href="https://lichess.org/broadcasts" target="_blank" rel="noopener">Verlas en Lichess \u2197</a></p>`;
      return;
    }
    el.innerHTML = list.map(
      (b) => `<a class="broadcast-row" href="${escHTML(b.url)}" target="_blank" rel="noopener">
        <span class="broadcast-name">${escHTML(b.name)}</span>
        ${b.tc ? `<span class="broadcast-tc">${escHTML(b.tc)}</span>` : ""}
      </a>`
    ).join("");
  }
  function shareRoundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }
  function shareUrl() {
    return /^https?:$/.test(location.protocol) ? `${location.origin}${location.pathname}` : "amedgit.github.io/chess_academy";
  }
  function buildShareText() {
    const xp = totalXp();
    const rank2 = rankFor(xp);
    const dom = dominatedCount();
    const od = openingsDone();
    return `\u265E Trampas de Apertura \u2014 Soy ${rank2.name} con ${xp} XP: ${dom}/${TRAPS.length} celadas dominadas y ${od}/${totalVariations} variantes de apertura. Entrena gratis: ${shareUrl()}`;
  }
  function drawShareCard(canvas) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;
    const xp = totalXp();
    const rank2 = rankFor(xp);
    const dom = dominatedCount();
    const od = openingsDone();
    const sans = 'Georgia, "Times New Roman", serif';
    const ui = 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    const ink = "#1b1813";
    const paper = "#f4efe4";
    const paper2 = "#fbf8f1";
    const muted = "#5f5748";
    const tomato = "#d2472b";
    const forest = "#17453a";
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(27,24,19,0.045)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= W; x += 46) {
      ctx.beginPath();
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, H);
      ctx.stroke();
    }
    for (let y = 0; y <= H; y += 46) {
      ctx.beginPath();
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(W, y + 0.5);
      ctx.stroke();
    }
    let glow = ctx.createRadialGradient(1040, 40, 10, 1040, 40, 560);
    glow.addColorStop(0, "rgba(239,177,74,0.4)");
    glow.addColorStop(1, "rgba(239,177,74,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);
    glow = ctx.createRadialGradient(40, 630, 10, 40, 630, 520);
    glow.addColorStop(0, "rgba(23,69,58,0.18)");
    glow.addColorStop(1, "rgba(23,69,58,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.5;
    shareRoundRect(ctx, 16, 16, W - 32, H - 32, 26);
    ctx.stroke();
    ctx.fillStyle = tomato;
    shareRoundRect(ctx, 79, 63, 84, 84, 18);
    ctx.fill();
    ctx.fillStyle = ink;
    shareRoundRect(ctx, 72, 56, 84, 84, 18);
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = paper2;
    ctx.font = `bold 58px ${sans}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("\u265E", 114, 100);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = ink;
    ctx.font = `700 27px ${sans}`;
    ctx.fillText("TRAMPAS DE APERTURA", 180, 92);
    ctx.fillStyle = muted;
    ctx.font = `600 19px ${ui}`;
    ctx.fillText("Aperturas y celadas \xB7 Entrenador de ajedrez", 180, 122);
    ctx.fillStyle = tomato;
    ctx.font = `800 18px ${ui}`;
    ctx.fillText("MI RANGO ACTUAL", 74, 214);
    let rankSize = 104;
    ctx.font = `700 ${rankSize}px ${sans}`;
    while (ctx.measureText(rank2.name).width > 590 && rankSize > 54) {
      rankSize -= 6;
      ctx.font = `700 ${rankSize}px ${sans}`;
    }
    ctx.fillStyle = ink;
    ctx.fillText(rank2.name, 70, 318);
    const xpText = `${xp} XP`;
    ctx.font = `700 24px ${ui}`;
    const xpW = ctx.measureText(xpText).width + 40;
    ctx.fillStyle = ink;
    shareRoundRect(ctx, 72, 346, xpW, 44, 10);
    ctx.fill();
    ctx.fillStyle = paper2;
    ctx.textAlign = "center";
    ctx.fillText(xpText, 72 + xpW / 2, 375);
    ctx.textAlign = "left";
    ctx.fillStyle = muted;
    ctx.font = `800 16px ${ui}`;
    ctx.fillText("CELADAS DOMINADAS", 74, 438);
    ctx.textAlign = "right";
    ctx.fillStyle = ink;
    ctx.font = `700 17px ${ui}`;
    ctx.fillText(`${dom} / ${TRAPS.length}`, 636, 438);
    ctx.textAlign = "left";
    shareRoundRect(ctx, 74, 452, 562, 16, 8);
    ctx.fillStyle = "#e3d9c7";
    ctx.fill();
    const domW = Math.max(0, Math.min(1, dom / TRAPS.length)) * 562;
    if (domW > 4) {
      shareRoundRect(ctx, 74, 452, domW, 16, 8);
      const barGrad = ctx.createLinearGradient(74, 0, 636, 0);
      barGrad.addColorStop(0, forest);
      barGrad.addColorStop(1, "#2f7d63");
      ctx.fillStyle = barGrad;
      ctx.fill();
    }
    ctx.fillStyle = muted;
    ctx.font = `600 18px ${ui}`;
    ctx.fillText(`Variantes de apertura completadas: ${od} / ${totalVariations}`, 74, 506);
    ctx.fillStyle = "#8b8171";
    ctx.font = `500 17px ${ui}`;
    ctx.fillText("Entrena gratis, sin cuentas y tambi\xE9n sin conexi\xF3n.", 74, 540);
    const cards = [
      [`${dom} / ${TRAPS.length}`, "Celadas dominadas"],
      [`${od} / ${totalVariations}`, "Variantes de apertura"],
      [`${xp}`, "Experiencia total"]
    ];
    cards.forEach(([value, label], i) => {
      const x = 716;
      const y = 190 + i * 126;
      const w = 412;
      const h = 108;
      ctx.fillStyle = ink;
      shareRoundRect(ctx, x + 6, y + 6, w, h, 16);
      ctx.fill();
      ctx.fillStyle = paper2;
      shareRoundRect(ctx, x, y, w, h, 16);
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = ink;
      ctx.font = `700 46px ${sans}`;
      ctx.textAlign = "right";
      ctx.fillText(value, x + w - 28, y + 62);
      ctx.fillStyle = muted;
      ctx.font = `700 17px ${ui}`;
      ctx.fillText(label, x + w - 28, y + 90);
      ctx.textAlign = "left";
    });
    ctx.strokeStyle = "rgba(27,24,19,0.28)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(72, 566);
    ctx.lineTo(1128, 566);
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.font = `700 18px ${ui}`;
    ctx.fillText(shareUrl(), 72, 596);
    ctx.textAlign = "right";
    ctx.fillStyle = "#8b8171";
    ctx.font = `600 17px ${ui}`;
    ctx.fillText("Datos de Lichess \xB7 Hecho con \u265E", 1128, 596);
    ctx.textAlign = "left";
  }
  async function shareBlob() {
    const canvas = $("#shareCanvas");
    if (!canvas) return null;
    return new Promise((resolve) => {
      try {
        canvas.toBlob((b) => resolve(b), "image/png");
      } catch {
        resolve(null);
      }
    });
  }
  function openShare() {
    const help = $("#helpDialog");
    if (help?.open) help.close();
    const dlg = $("#shareDialog");
    if (!dlg) return;
    if (!dlg.open) dlg.showModal();
    drawShareCard($("#shareCanvas"));
    const copyImg = $("#shareCopyImg");
    const nativeBtn = $("#shareNative");
    if (copyImg) copyImg.hidden = !(navigator.clipboard && window.ClipboardItem);
    if (nativeBtn) {
      nativeBtn.hidden = true;
      nativeBtn._file = null;
    }
    shareBlob().then((blob) => {
      if (!blob || !navigator.canShare || !navigator.share) return;
      try {
        const file2 = new File([blob], "trampas-de-apertura.png", { type: "image/png" });
        if (navigator.canShare({ files: [file2] })) {
          nativeBtn.hidden = false;
          nativeBtn._file = file2;
        }
      } catch {
      }
    });
  }
  async function downloadShare() {
    const blob = await shareBlob();
    if (!blob) {
      toast("No se pudo generar la imagen");
      return;
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "trampas-de-apertura.png";
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3e3);
    toast("Tarjeta descargada");
  }
  async function copyShareImage() {
    const blob = await shareBlob();
    if (!blob || !navigator.clipboard || !window.ClipboardItem) {
      toast("Tu navegador no permite copiar im\xE1genes");
      return;
    }
    try {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      toast("Imagen copiada al portapapeles");
    } catch {
      toast("No se pudo copiar la imagen; prueba a descargarla");
    }
  }
  async function nativeShare() {
    const btn = $("#shareNative");
    let file2 = btn?._file || null;
    if (!file2) {
      const blob = await shareBlob();
      if (!blob) return;
      file2 = new File([blob], "trampas-de-apertura.png", { type: "image/png" });
    }
    try {
      await navigator.share({ files: [file2], title: "Trampas de Apertura", text: buildShareText() });
    } catch (err) {
      if (err?.name !== "AbortError") toast("No se pudo compartir");
    }
  }
  var ENGINE_LEVELS = {
    easy: { skill: 1, depth: 4, label: "F\xE1cil" },
    medium: { skill: 8, depth: 9, label: "Medio" },
    hard: { skill: 15, depth: 13, label: "Dif\xEDcil" },
    expert: { skill: 20, depth: 16, label: "Experto" }
  };
  var engineBoard = null;
  var sf = null;
  var engineState = {
    open: false,
    startFen: null,
    userSide: "white",
    level: "medium",
    game: null,
    history: [],
    sanHistory: [],
    busy: false,
    finished: false,
    engineReady: false,
    token: 0,
    lastMove: null
  };
  function engineColor() {
    return engineState.userSide === "white" ? "w" : "b";
  }
  function engineEls() {
    return {
      dialog: $("#engineDialog"),
      status: $("#engineStatus"),
      statusText: $("#engineStatusText"),
      eval: $("#engineEval"),
      evalText: $("#engineEvalText"),
      evalFill: $("#engineEvalFill"),
      side: $("#engineSide"),
      level: $("#engineLevel"),
      moves: $("#engineMoves")
    };
  }
  function setEngineStatus(type, text) {
    const e = engineEls();
    if (!e.status) return;
    e.status.className = `engine-status ${type || ""}`.trim();
    e.statusText.textContent = text;
  }
  function openEngine() {
    const e = engineEls();
    if (!e.dialog || !e.status) return;
    if (!engineBoard) engineBoard = new Board($("#engineBoard"), { onMove: onEngineBoardMove });
    engineState.startFen = state.game.fen();
    engineState.userSide = colorOf(state.game);
    engineState.level = e.level?.value || "medium";
    engineState.open = true;
    if (e.level) e.level.value = engineState.level;
    if (!e.dialog.open) e.dialog.showModal();
    startEngineGame();
    ensureEngine();
  }
  async function ensureEngine() {
    if (!sf) sf = new Stockfish("js/engine/stockfish.js");
    try {
      await sf.init();
      if (!engineState.open) return;
      engineState.engineReady = true;
      maybeEngineMove();
    } catch (err) {
      if (!engineState.open) return;
      engineState.engineReady = false;
      setEngineStatus("error", err?.message || "No se pudo cargar Stockfish. Abre la web por HTTP/HTTPS.");
    }
  }
  function engineEndText() {
    const g = engineState.game;
    if (!g) return "";
    if (g.isCheckmate()) {
      const loser = g.turn() === "w" ? "white" : "black";
      return loser === engineState.userSide ? "Jaque mate. Gana Stockfish." : "\xA1Jaque mate! Ganas t\xFA.";
    }
    if (g.isStalemate()) return "Tablas por ahogado.";
    if (g.isThreefoldRepetition()) return "Tablas por triple repetici\xF3n.";
    if (g.isInsufficientMaterial()) return "Tablas por material insuficiente.";
    if (g.isDraw()) return "Tablas.";
    return "Fin de la partida.";
  }
  function startEngineGame() {
    const e = engineEls();
    engineState.token++;
    sf?.stop();
    engineState.game = new Chess(engineState.startFen);
    engineState.history = [{ fen: engineState.game.fen(), lastMove: null }];
    engineState.sanHistory = [];
    engineState.lastMove = null;
    engineState.busy = false;
    engineState.finished = false;
    if (e.moves) e.moves.innerHTML = "";
    if (e.eval) e.eval.hidden = true;
    if (e.side) {
      $$("[data-engine-side]", e.side).forEach((b) => b.classList.toggle("active", b.dataset.engineSide === engineState.userSide));
    }
    engineBoard.setOrientation(engineState.userSide);
    if (engineState.game.isGameOver()) {
      engineState.finished = true;
      renderEngineBoard(false);
      setEngineStatus("warn", "La posici\xF3n ya est\xE1 terminada. Retrocede en la lecci\xF3n para jugar desde otra.");
      return;
    }
    renderEngineBoard(true);
    if (engineState.game.turn() !== engineColor()) {
      if (engineState.engineReady) engineThink();
      else setEngineStatus("think", "Cargando Stockfish\u2026");
    } else {
      setEngineStatus("", "Tu turno");
    }
  }
  function renderEngineBoard(allowInteractive = true) {
    const g = engineState.game;
    if (!g || !engineBoard) return;
    const checkSq = g.isCheck() ? kingSquare(g, g.turn()) : null;
    engineBoard.setPosition(g.fen(), { lastMove: engineState.lastMove, checkSq });
    engineBoard.setLegalMoves(g.moves({ verbose: true }));
    const can = allowInteractive && !engineState.busy && !engineState.finished && g.turn() === engineColor();
    engineBoard.setInteractive(can, can ? g.turn() : null);
    const side = engineEls().side;
    if (side) $$("[data-engine-side]", side).forEach((b) => b.classList.toggle("active", b.dataset.engineSide === engineState.userSide));
  }
  function renderEngineMoves() {
    const box = engineEls().moves;
    if (!box) return;
    const parts = [];
    for (let i = 0; i < engineState.sanHistory.length; i += 2) {
      const opp = engineState.sanHistory[i + 1];
      parts.push(`<span class="em-pair"><b>${i / 2 + 1}.</b> ${escHTML(engineState.sanHistory[i])}${opp ? ` ${escHTML(opp)}` : ""}</span>`);
    }
    box.innerHTML = parts.join("") || '<span class="muted small">Sin jugadas todav\xEDa.</span>';
    box.scrollTop = box.scrollHeight;
  }
  function updateEngineEval(score) {
    const e = engineEls();
    if (!e.eval || !e.evalText || !e.evalFill) return;
    const info = evalInfo(score);
    if (!info) return;
    e.eval.hidden = false;
    e.evalText.textContent = info.text;
    e.evalText.className = `engine-eval-score ${info.side}`;
    e.evalFill.style.width = `${info.whitePct}%`;
  }
  function maybeEngineMove() {
    if (!engineState.open || !engineState.engineReady || !engineState.game) return;
    if (engineState.finished || engineState.busy) return;
    if (engineState.game.turn() !== engineColor()) engineThink();
  }
  async function engineThink() {
    const g = engineState.game;
    if (!g || engineState.finished || !engineState.engineReady || !sf) return;
    engineState.busy = true;
    const token = ++engineState.token;
    const sideTurn = g.turn();
    const level = ENGINE_LEVELS[engineState.level] || ENGINE_LEVELS.medium;
    renderEngineBoard(false);
    setEngineStatus("think", "Stockfish pensando\u2026");
    let best = null;
    try {
      best = await sf.go({
        fen: g.fen(),
        skill: level.skill,
        depth: level.depth,
        onInfo: (info) => {
          if (token !== engineState.token || !engineState.open) return;
          let cp = typeof info.cp === "number" ? info.cp : null;
          let mate = typeof info.mate === "number" ? info.mate : null;
          if (sideTurn === "b") {
            if (cp !== null) cp = -cp;
            if (mate !== null) mate = -mate;
          }
          updateEngineEval(mate !== null ? { mate } : { cp });
        }
      });
    } catch {
      best = null;
    }
    if (token !== engineState.token || !engineState.open) return;
    engineState.busy = false;
    if (!best) {
      if (engineState.engineReady) {
        engineState.finished = true;
        renderEngineBoard(false);
        setEngineStatus("warn", "Stockfish no encontr\xF3 jugada.");
      }
      return;
    }
    let mv = null;
    try {
      mv = g.move({ from: best.from, to: best.to, promotion: best.promotion || "q" });
    } catch {
      mv = null;
    }
    if (!mv) {
      engineState.finished = true;
      renderEngineBoard(false);
      setEngineStatus("bad", "Stockfish devolvi\xF3 una jugada no v\xE1lida.");
      return;
    }
    engineState.lastMove = { from: mv.from, to: mv.to };
    engineState.sanHistory.push(mv.san);
    engineState.history.push({ fen: g.fen(), lastMove: engineState.lastMove });
    soundFor(mv);
    renderEngineMoves();
    if (g.isGameOver()) {
      engineState.finished = true;
      renderEngineBoard(false);
      const mate = g.isCheckmate();
      const userWins = mate && g.turn() !== engineColor();
      setEngineStatus(mate ? userWins ? "ok" : "bad" : "", engineEndText());
      return;
    }
    renderEngineBoard(true);
    setEngineStatus("", "Tu turno");
  }
  function onEngineBoardMove(from, to, promotion) {
    const g = engineState.game;
    if (!g || engineState.busy || engineState.finished) return;
    if (g.turn() !== engineColor()) return;
    const legal = g.moves({ verbose: true }).find((m) => m.from === from && m.to === to && (!m.promotion || m.promotion === promotion));
    if (!legal) return;
    let mv = null;
    try {
      mv = legal.promotion ? g.move({ from, to, promotion: legal.promotion }) : g.move({ from, to });
    } catch {
      mv = null;
    }
    if (!mv) return;
    engineState.lastMove = { from: mv.from, to: mv.to };
    engineState.sanHistory.push(mv.san);
    engineState.history.push({ fen: g.fen(), lastMove: engineState.lastMove });
    soundFor(mv);
    renderEngineMoves();
    if (g.isGameOver()) {
      engineState.finished = true;
      renderEngineBoard(false);
      const mate = g.isCheckmate();
      const userWins = mate && g.turn() !== engineColor();
      setEngineStatus(mate ? userWins ? "ok" : "bad" : "", engineEndText());
      return;
    }
    if (!engineState.engineReady) {
      setEngineStatus("think", "Cargando Stockfish\u2026");
      renderEngineBoard(false);
      ensureEngine().then(maybeEngineMove);
      return;
    }
    renderEngineBoard(false);
    engineThink();
  }
  function engineUndo() {
    const g = engineState.game;
    if (!g || engineState.history.length <= 1) return;
    engineState.token++;
    sf?.stop();
    engineState.busy = false;
    engineState.finished = false;
    const user = engineColor();
    do {
      engineState.history.pop();
      engineState.sanHistory.pop();
    } while (engineState.history.length > 1 && new Chess(engineState.history[engineState.history.length - 1].fen).turn() !== user);
    const top = engineState.history[engineState.history.length - 1];
    engineState.game = new Chess(top.fen);
    engineState.lastMove = top.lastMove || null;
    const e = engineEls();
    if (e.eval) e.eval.hidden = true;
    renderEngineMoves();
    renderEngineBoard(true);
    if (engineState.game.turn() !== engineColor()) {
      if (engineState.engineReady) engineThink();
      else {
        setEngineStatus("think", "Cargando Stockfish\u2026");
        renderEngineBoard(false);
        ensureEngine().then(maybeEngineMove);
      }
    } else {
      setEngineStatus("", "Tu turno");
    }
  }
  function engineSetSide(side) {
    if (!["white", "black"].includes(side) || engineState.userSide === side) return;
    engineState.userSide = side;
    startEngineGame();
    maybeEngineMove();
  }
  function closeEngine() {
    engineState.open = false;
    engineState.token++;
    engineState.busy = false;
    engineState.finished = false;
    engineState.engineReady = false;
    sf?.quit();
    sf = null;
  }
  var extraEventsBound = false;
  function bindExtraEvents() {
    if (extraEventsBound) return;
    extraEventsBound = true;
    els.panelContent.addEventListener("change", (e2) => {
      if (e2.target?.id === "lsSource") {
        lsSettings.source = e2.target.value;
        saveLichessSettings();
        resetLiveState();
        renderPanel();
      }
    });
    els.panelContent.addEventListener("keydown", (e2) => {
      if (e2.target?.id === "lsTokenInput" && e2.key === "Enter") {
        e2.preventDefault();
        saveTokenFromInput();
      }
    });
    els.panelContent.addEventListener("click", (e2) => {
      const btn = e2.target.closest("[data-ls]");
      if (!btn) return;
      const act = btn.dataset.ls;
      if (act === "saveToken") saveTokenFromInput();
      else if (act === "forgetToken") {
        lsSettings.token = "";
        saveLichessSettings();
        resetLiveState();
        renderPanel();
        toast("Token olvidado");
      } else if (act === "retry") {
        resetLiveState();
        renderPanel();
      }
    });
    const r = radarEls();
    if (r.dialog) {
      r.tabs.addEventListener("click", (e2) => {
        const b = e2.target.closest("[data-radar-tab]");
        if (b) setRadarTab(b.dataset.radarTab);
      });
      r.run.addEventListener("click", runRadarUser);
      r.pgnRun.addEventListener("click", runRadarPgn);
      r.user.addEventListener("keydown", (e2) => {
        if (e2.key === "Enter") {
          e2.preventDefault();
          runRadarUser();
        }
      });
      r.results.addEventListener("click", handleRadarResultsClick);
      r.pgnFile.addEventListener("change", () => {
        const file2 = r.pgnFile.files?.[0];
        if (file2) handlePgnFile(file2);
        r.pgnFile.value = "";
      });
      const dropTargets = [r.pgnDrop, r.pgn];
      dropTargets.forEach((el) => {
        if (!el) return;
        el.addEventListener("dragover", (e2) => {
          e2.preventDefault();
          r.pgnDrop?.classList.add("drag");
        });
        el.addEventListener("dragleave", () => r.pgnDrop?.classList.remove("drag"));
        el.addEventListener("drop", (e2) => {
          e2.preventDefault();
          r.pgnDrop?.classList.remove("drag");
          const file2 = e2.dataTransfer?.files?.[0];
          if (file2) handlePgnFile(file2);
        });
      });
    }
    const tvDlg = $("#liveDialog");
    if (tvDlg) {
      tvDlg.addEventListener("close", () => {
        const frame = $("#tvFrame");
      });
    }
    const shareDlg = $("#shareDialog");
    if (shareDlg) {
      $("#shareDownload")?.addEventListener("click", downloadShare);
      $("#shareCopyImg")?.addEventListener("click", copyShareImage);
      $("#shareNative")?.addEventListener("click", nativeShare);
      $("#shareTextBtn")?.addEventListener("click", () => {
        copyText(buildShareText());
        toast("Texto copiado");
      });
    }
    const e = engineEls();
    if (e.dialog) {
      e.dialog.addEventListener("close", closeEngine);
      $("#engineReset")?.addEventListener("click", () => {
        startEngineGame();
        maybeEngineMove();
      });
      $("#engineUndo")?.addEventListener("click", engineUndo);
      $("#engineFlip")?.addEventListener("click", () => engineBoard?.flip());
      if (e.level) {
        e.level.addEventListener("change", () => {
          engineState.level = e.level.value;
        });
      }
      if (e.side) {
        e.side.addEventListener("click", (ev) => {
          const b = ev.target.closest("[data-engine-side]");
          if (b) engineSetSide(b.dataset.engineSide);
        });
      }
    }
  }
  function registerServiceWorker() {
    if (!("serviceWorker" in navigator)) return;
    if (!/^https?:$/.test(location.protocol)) return;
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch(() => {
      });
    });
  }
  function openSidebar() {
    if (!isMobile()) {
      document.body.classList.remove("sidebar-collapsed");
      els.menuBtn.setAttribute("aria-expanded", "true");
      saveViewSettings();
      return;
    }
    els.sidebar.classList.add("open");
    els.scrim.hidden = false;
    els.menuBtn.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
  }
  function closeSidebar() {
    els.sidebar.classList.remove("open");
    els.scrim.hidden = true;
    document.body.style.overflow = "";
    els.menuBtn.setAttribute(
      "aria-expanded",
      String(isMobile() ? false : !document.body.classList.contains("sidebar-collapsed"))
    );
  }
  function collapseSidebar() {
    if (isMobile()) {
      closeSidebar();
      return;
    }
    document.body.classList.add("sidebar-collapsed");
    els.menuBtn.setAttribute("aria-expanded", "false");
    saveViewSettings();
  }
  function toggleSidebar() {
    if (isMobile()) {
      if (els.sidebar.classList.contains("open")) closeSidebar();
      else openSidebar();
      return;
    }
    if (document.body.classList.contains("sidebar-collapsed")) openSidebar();
    else collapseSidebar();
  }
  function toggleSound() {
    store.sound = !store.sound;
    sound.enabled = store.sound;
    saveStore();
    document.body.classList.toggle("muted", !store.sound);
    if (store.sound) sound.play("click");
  }
  function toast(text) {
    clearTimeout(toastTimer);
    els.toast.textContent = text;
    els.toast.classList.add("show");
    toastTimer = setTimeout(() => els.toast.classList.remove("show"), 2800);
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
/**
 * @license
 * Copyright (c) 2025, Jeff Hlywa (jhlywa@gmail.com)
 * All rights reserved.
 *
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions are met:
 *
 * 1. Redistributions of source code must retain the above copyright notice,
 *    this list of conditions and the following disclaimer.
 * 2. Redistributions in binary form must reproduce the above copyright notice,
 *    this list of conditions and the following disclaimer in the documentation
 *    and/or other materials provided with the distribution.
 *
 * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
 * AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
 * IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
 * ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE
 * LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR
 * CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF
 * SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS
 * INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
 * CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE)
 * ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE
 * POSSIBILITY OF SUCH DAMAGE.
 */
