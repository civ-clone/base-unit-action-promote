"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PromoteUnit = void 0;
const Action_1 = require("@civ-clone/core-unit/Action");
const Promote_1 = require("./Rules/Promote");
/**
 * A unit with a level owed takes one of the promotions on offer, where it stands. The choice is `perform`'s: a
 *  promotion's type name (as a client sends it) or class. What choosing does is up to the `Promote` rules, which check
 *  the choice again: `promoteRules`' grants it, if it's on offer now. With no choice, nothing is done. A client is sent
 *  the promotions on offer as `targets` (`promoteAdditionalData`).
 *
 * Choosing neither heals the unit nor ends its turn.
 */
class PromoteUnit extends Action_1.default {
    /**
     * Declared as `...args: unknown[]`, as `Action.perform` takes none: `perform(choice)` with a promotion's type name
     *  or class.
     */
    perform(...args) {
        const [choice] = args;
        if (choice === undefined || choice === null) {
            return;
        }
        this.ruleRegistry().process(Promote_1.default, this.unit(), choice, this);
    }
}
exports.PromoteUnit = PromoteUnit;
exports.default = PromoteUnit;
//# sourceMappingURL=PromoteUnit.js.map