import {
  PromotionAllowed,
  PromotionClass,
  PromotionOrder,
} from '@civ-clone/core-unit-promotion/Rules';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game/Game';
import Generator from '@civ-clone/core-world-generator/Generator';
import Player from '@civ-clone/core-player/Player';
import Promotion from '@civ-clone/core-unit-promotion/Promotion';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import World from '@civ-clone/core-world/World';
import { registerExperience } from '@civ-clone/base-unit-experience/experienceRules';
import { registerPromote } from '../../promote';
import { squaredLevelThresholdRules } from '@civ-clone/base-unit-experience/numbers';

/** A unit type in the promotion class `melee`. */
export class Swordsman extends Unit {}

/** A unit type with no promotion class. */
export class Settlers extends Unit {}

export class Veteran extends Promotion {}
export class CombatI extends Promotion {}
export class CombatII extends Promotion {}
export class Garrison extends Promotion {}
/** Open to another class only. */
export class Ace extends Promotion {}

export const setUp = () => {
  const game = new Game(),
    world = new World(new Generator(2, 1)),
    tile = new Tile(0, 0, new Terrain(), world),
    other = new Tile(1, 0, new Terrain(), world),
    player = new Player(game.rules),
    unit = (Type: typeof Unit = Swordsman, at: Tile = tile): Unit => {
      const created = new Type(null, player, at, game.rules);

      game.units.register(created);

      return created;
    },
    allows = (
      PromotionType: typeof Promotion,
      classes: string[],
      needs: (typeof Promotion)[] = []
    ): PromotionAllowed =>
      new PromotionAllowed(
        new Criterion(
          (Type: typeof Promotion): boolean => Type === PromotionType
        ),
        new Effect(() => ({ classes, needs }))
      );

  game.availableUnitImprovements.register(
    Veteran,
    Ace,
    Garrison,
    CombatII,
    CombatI
  );

  registerExperience(game);

  game.rules.register(
    ...squaredLevelThresholdRules(),
    new PromotionClass(
      new Criterion((Type: typeof Unit): boolean => Type === Swordsman),
      new Effect((): string => 'melee')
    ),
    allows(CombatI, ['melee']),
    allows(CombatII, ['melee'], [CombatI]),
    allows(Garrison, ['melee']),
    allows(Ace, ['air']),
    new PromotionOrder(new Effect(() => [CombatI, CombatII, Garrison, Ace]))
  );

  registerPromote(game, { prefix: 'test' });

  return { game, other, player, tile, unit };
};

export default setUp;
