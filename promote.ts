import {
  Action as UnitActionRule,
  isCurrentTile,
} from '@civ-clone/core-unit/Rules/Action';
import {
  canChoosePromotion,
  orderedPromotions,
} from '@civ-clone/core-unit-promotion/allowed';
import {
  experienceDependencies,
  levelsOwed,
  takeLevel,
} from '@civ-clone/base-unit-experience/experience';
import AdditionalData from '@civ-clone/core-data-object/AdditionalData';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Promote from './Rules/Promote';
import PromoteUnit from './PromoteUnit';
import Promotion from '@civ-clone/core-unit-promotion/Promotion';
import PromotionTaken from '@civ-clone/core-unit-promotion/Rules/PromotionTaken';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { grantPromotion } from '@civ-clone/core-unit-promotion/promotions';
import { typeNameOf } from '@civ-clone/core-data-object/DataObject';

/** What choosing a promotion reads of a game. */
export type PromoteGame = Pick<
  Game,
  | 'additionalData'
  | 'availableUnitImprovements'
  | 'extension'
  | 'rules'
  | 'unitImprovements'
>;

const isPromotionClass = (value: unknown): value is typeof Promotion =>
  typeof value === 'function' && value.prototype instanceof Promotion;

/**
 * The promotions `unit` may choose, whether or not it has a level owed: those of the game's unit improvements
 *  (`availableUnitImprovements`) that are promotions it may choose now (core-unit-promotion's `canChoosePromotion`), in
 *  the `PromotionOrder` rules' order.
 */
export const promotionChoices = (
  unit: Unit,
  game: PromoteGame
): (typeof Promotion)[] => {
  const dependencies = {
    ruleRegistry: game.rules,
    unitImprovementRegistry: game.unitImprovements,
  };

  return orderedPromotions(
    game.availableUnitImprovements
      .entries()
      .filter(isPromotionClass)
      .filter((PromotionType: typeof Promotion): boolean =>
        canChoosePromotion(unit, PromotionType, dependencies)
      ),
    dependencies
  );
};

/** The promotions on offer to `unit` now: its `promotionChoices` while it has a level owed and isn't destroyed, else none. */
export const offeredPromotions = (
  unit: Unit,
  game: PromoteGame
): (typeof Promotion)[] =>
  unit.destroyed() || levelsOwed(unit, experienceDependencies(game)) <= 0
    ? []
    : promotionChoices(unit, game);

/** The promotion on offer to `unit` that `choice` (a type name or a class) names, or `null`. */
export const offeredPromotion = (
  unit: Unit,
  choice: unknown,
  game: PromoteGame
): typeof Promotion | null =>
  offeredPromotions(unit, game).find(
    (PromotionType: typeof Promotion): boolean =>
      PromotionType === choice ||
      (typeof choice === 'string' && typeNameOf(PromotionType) === choice)
  ) ?? null;

/**
 * Takes `choice` for `unit`, if it is on offer now (`offeredPromotion`): grants it through core-unit-promotion's
 *  `grantPromotion`, for the cause `choice`, and, if a promotion was granted (a `GrantPromotion` rule can answer
 *  otherwise), counts one of its levels as taken and processes `PromotionTaken`. Returns the promotion granted, or
 *  `null`.
 */
export const promote = (
  unit: Unit,
  choice: unknown,
  game: PromoteGame
): Promotion | null => {
  const PromotionType = offeredPromotion(unit, choice, game);

  if (PromotionType === null) {
    return null;
  }

  const granted = grantPromotion(unit, PromotionType, 'choice', {
    ruleRegistry: game.rules,
    unitImprovementRegistry: game.unitImprovements,
  });

  if (!(granted instanceof Promotion)) {
    return null;
  }

  takeLevel(unit, experienceDependencies(game));

  game.rules.process(PromotionTaken, unit, granted);

  return granted;
};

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
export const promoteRules = (
  game: PromoteGame,
  { prefix }: PromoteRuleOptions = {}
): (Promote | UnitActionRule)[] => {
  const id = (name: string): string[] =>
    prefix === undefined ? [] : [`${prefix}:${name}`];

  return [
    new UnitActionRule(
      ...id('unit/action/promote'),
      isCurrentTile,
      new Criterion(
        (unit: Unit): boolean => offeredPromotions(unit, game).length > 0
      ),
      new Effect(
        (unit: Unit, to: Tile, from: Tile): PromoteUnit =>
          new PromoteUnit(from, to, unit, game.rules)
      )
    ),
    new Promote(
      ...id('unit/promote'),
      new Criterion(
        (unit: Unit, choice: unknown, action: PromoteUnit): boolean =>
          action.unit() === unit
      ),
      new Effect((unit: Unit, choice: unknown): void => {
        promote(unit, choice, game);
      })
    ),
  ];
};

/**
 * `PromoteUnit`'s `targets`: the type names of the promotions on offer to its unit (`offeredPromotions`), in order. A
 *  client lists them, and sends one back as the action's `choice`, which a worker passes to `perform` only if it is
 *  listed here.
 */
export const promoteAdditionalData = (game: PromoteGame): AdditionalData[] => [
  new AdditionalData(PromoteUnit, 'targets', (action: PromoteUnit): string[] =>
    offeredPromotions(action.unit(), game).map(
      (PromotionType: typeof Promotion): string => typeNameOf(PromotionType)
    )
  ),
];

/**
 * Makes promotions choosable in `game`: `promoteRules` and `promoteAdditionalData` (in `game.additionalData`). The
 *  game keeps experience too (base-unit-experience's `registerExperience`). Importing this package registers nothing.
 */
export const registerPromote = (
  game: PromoteGame,
  options: PromoteRuleOptions = {}
): void => {
  game.rules.register(...promoteRules(game, options));
  game.additionalData.register(...promoteAdditionalData(game));
};
