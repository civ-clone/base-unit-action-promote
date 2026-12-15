"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerPromote = exports.promoteAdditionalData = exports.promoteRules = exports.promote = exports.offeredPromotion = exports.offeredPromotions = exports.promotionChoices = void 0;
const Action_1 = require("@civ-clone/core-unit/Rules/Action");
const allowed_1 = require("@civ-clone/core-unit-promotion/allowed");
const experience_1 = require("@civ-clone/base-unit-experience/experience");
const AdditionalData_1 = require("@civ-clone/core-data-object/AdditionalData");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Promote_1 = require("./Rules/Promote");
const PromoteUnit_1 = require("./PromoteUnit");
const Promotion_1 = require("@civ-clone/core-unit-promotion/Promotion");
const PromotionTaken_1 = require("@civ-clone/core-unit-promotion/Rules/PromotionTaken");
const promotions_1 = require("@civ-clone/core-unit-promotion/promotions");
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const isPromotionClass = (value) => typeof value === 'function' && value.prototype instanceof Promotion_1.default;
/**
 * The promotions `unit` may choose, whether or not it has a level owed: those of the game's unit improvements
 *  (`availableUnitImprovements`) that are promotions it may choose now (core-unit-promotion's `canChoosePromotion`), in
 *  the `PromotionOrder` rules' order.
 */
const promotionChoices = (unit, game) => {
    const dependencies = {
        ruleRegistry: game.rules,
        unitImprovementRegistry: game.unitImprovements,
    };
    return (0, allowed_1.orderedPromotions)(game.availableUnitImprovements
        .entries()
        .filter(isPromotionClass)
        .filter((PromotionType) => (0, allowed_1.canChoosePromotion)(unit, PromotionType, dependencies)), dependencies);
};
exports.promotionChoices = promotionChoices;
/** The promotions on offer to `unit` now: its `promotionChoices` while it has a level owed and isn't destroyed, else none. */
const offeredPromotions = (unit, game) => unit.destroyed() || (0, experience_1.levelsOwed)(unit, (0, experience_1.experienceDependencies)(game)) <= 0
    ? []
    : (0, exports.promotionChoices)(unit, game);
exports.offeredPromotions = offeredPromotions;
/** The promotion on offer to `unit` that `choice` (a type name or a class) names, or `null`. */
const offeredPromotion = (unit, choice, game) => {
    var _a;
    return (_a = (0, exports.offeredPromotions)(unit, game).find((PromotionType) => PromotionType === choice ||
        (typeof choice === 'string' && (0, DataObject_1.typeNameOf)(PromotionType) === choice))) !== null && _a !== void 0 ? _a : null;
};
exports.offeredPromotion = offeredPromotion;
/**
 * Takes `choice` for `unit`, if it is on offer now (`offeredPromotion`): grants it through core-unit-promotion's
 *  `grantPromotion`, for the cause `choice`, and, if a promotion was granted (a `GrantPromotion` rule can answer
 *  otherwise), counts one of its levels as taken and processes `PromotionTaken`. Returns the promotion granted, or
 *  `null`.
 */
const promote = (unit, choice, game) => {
    const PromotionType = (0, exports.offeredPromotion)(unit, choice, game);
    if (PromotionType === null) {
        return null;
    }
    const granted = (0, promotions_1.grantPromotion)(unit, PromotionType, 'choice', {
        ruleRegistry: game.rules,
        unitImprovementRegistry: game.unitImprovements,
    });
    if (!(granted instanceof Promotion_1.default)) {
        return null;
    }
    (0, experience_1.takeLevel)(unit, (0, experience_1.experienceDependencies)(game));
    game.rules.process(PromotionTaken_1.default, unit, granted);
    return granted;
};
exports.promote = promote;
/**
 * The rules choosing a promotion needs:
 *
 * - an action rule offering `PromoteUnit` on the unit's own tile while it has a promotion on offer
 *   (`offeredPromotions`), whether or not it has moves left. It isn't mandatory;
 * - a `Promote` rule that takes the choice (`promote`), checking it all again: the unit is the action's, it isn't
 *   destroyed, it has a level owed, and the choice is on offer now. So a stale or forged choice does nothing.
 */
const promoteRules = (game, { prefix } = {}) => {
    const id = (name) => prefix === undefined ? [] : [`${prefix}:${name}`];
    return [
        new Action_1.Action(...id('unit/action/promote'), Action_1.isCurrentTile, new Criterion_1.default((unit) => (0, exports.offeredPromotions)(unit, game).length > 0), new Effect_1.default((unit, to, from) => new PromoteUnit_1.default(from, to, unit, game.rules))),
        new Promote_1.default(...id('unit/promote'), new Criterion_1.default((unit, choice, action) => action.unit() === unit), new Effect_1.default((unit, choice) => {
            (0, exports.promote)(unit, choice, game);
        })),
    ];
};
exports.promoteRules = promoteRules;
/**
 * `PromoteUnit`'s `targets`: the type names of the promotions on offer to its unit (`offeredPromotions`), in order. A
 *  client lists them, and sends one back as the action's `choice`, which a worker passes to `perform` only if it is
 *  listed here.
 */
const promoteAdditionalData = (game) => [
    new AdditionalData_1.default(PromoteUnit_1.default, 'targets', (action) => (0, exports.offeredPromotions)(action.unit(), game).map((PromotionType) => (0, DataObject_1.typeNameOf)(PromotionType))),
];
exports.promoteAdditionalData = promoteAdditionalData;
/**
 * Makes promotions choosable in `game`: `promoteRules` and `promoteAdditionalData` (in `game.additionalData`). The
 *  game keeps experience too (base-unit-experience's `registerExperience`). Importing this package registers nothing.
 */
const registerPromote = (game, options = {}) => {
    game.rules.register(...(0, exports.promoteRules)(game, options));
    game.additionalData.register(...(0, exports.promoteAdditionalData)(game));
};
exports.registerPromote = registerPromote;
//# sourceMappingURL=promote.js.map