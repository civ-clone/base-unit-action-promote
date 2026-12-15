import { Action as UnitActionRule } from '@civ-clone/core-unit/Rules/Action';
import AdditionalData from '@civ-clone/core-data-object/AdditionalData';
import Game from '@civ-clone/core-game/Game';
import Promote from './Rules/Promote';
import Promotion from '@civ-clone/core-unit-promotion/Promotion';
import Unit from '@civ-clone/core-unit/Unit';
/** What choosing a promotion reads of a game. */
export type PromoteGame = Pick<
  Game,
  | 'additionalData'
  | 'availableUnitImprovements'
  | 'extension'
  | 'rules'
  | 'unitImprovements'
>;
/**
 * The promotions `unit` may choose, whether or not it has a level owed: those of the game's unit improvements
 *  (`availableUnitImprovements`) that are promotions it may choose now (core-unit-promotion's `canChoosePromotion`), in
 *  the `PromotionOrder` rules' order.
 */
export declare const promotionChoices: (
  unit: Unit,
  game: PromoteGame
) => (typeof Promotion)[];
/** The promotions on offer to `unit` now: its `promotionChoices` while it has a level owed and isn't destroyed, else none. */
export declare const offeredPromotions: (
  unit: Unit,
  game: PromoteGame
) => (typeof Promotion)[];
/** The promotion on offer to `unit` that `choice` (a type name or a class) names, or `null`. */
export declare const offeredPromotion: (
  unit: Unit,
  choice: unknown,
  game: PromoteGame
) => typeof Promotion | null;
/**
 * Takes `choice` for `unit`, if it is on offer now (`offeredPromotion`): grants it through core-unit-promotion's
 *  `grantPromotion`, for the cause `choice`, and, if a promotion was granted (a `GrantPromotion` rule can answer
 *  otherwise), counts one of its levels as taken and processes `PromotionTaken`. Returns the promotion granted, or
 *  `null`.
 */
export declare const promote: (
  unit: Unit,
  choice: unknown,
  game: PromoteGame
) => Promotion | null;
/** Options for `promoteRules`. */
export interface PromoteRuleOptions {
  /** The rules' ids are `<prefix>:unit/action/promote` and `<prefix>:unit/promote`. Unnamed without. */
  prefix?: string;
}
/**
 * The rules choosing a promotion needs:
 *
 * - an action rule offering `PromoteUnit` on the unit's own tile while it has a promotion on offer
 *   (`offeredPromotions`), whether or not it has moves left. It isn't mandatory;
 * - a `Promote` rule that takes the choice (`promote`), checking it all again: the unit is the action's, it isn't
 *   destroyed, it has a level owed, and the choice is on offer now. So a stale or forged choice does nothing.
 */
export declare const promoteRules: (
  game: PromoteGame,
  { prefix }?: PromoteRuleOptions
) => (Promote | UnitActionRule)[];
/**
 * `PromoteUnit`'s `targets`: the type names of the promotions on offer to its unit (`offeredPromotions`), in order. A
 *  client lists them, and sends one back as the action's `choice`, which a worker passes to `perform` only if it is
 *  listed here.
 */
export declare const promoteAdditionalData: (
  game: PromoteGame
) => AdditionalData[];
/**
 * Makes promotions choosable in `game`: `promoteRules` and `promoteAdditionalData` (in `game.additionalData`). The
 *  game keeps experience too (base-unit-experience's `registerExperience`). Importing this package registers nothing.
 */
export declare const registerPromote: (
  game: PromoteGame,
  options?: PromoteRuleOptions
) => void;
