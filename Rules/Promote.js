"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Promote = void 0;
const Rule_1 = require("@civ-clone/core-rule/Rule");
/**
 * `unit`'s player chose `choice` for it, through `action`: a promotion's type name or class, as a client sends it, but
 *  anything a forged or stale request carries, so every rule checks it. What that does is the rules': `promoteRules`'
 *  checks the choice and grants it. With none, choosing does nothing. That the request is from the unit's own player is
 *  for whoever performs the action (web-renderer's worker sends only a player's own unit's).
 */
class Promote extends Rule_1.default {
}
exports.Promote = Promote;
exports.default = Promote;
//# sourceMappingURL=Promote.js.map