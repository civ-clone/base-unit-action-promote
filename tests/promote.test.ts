import {
  CombatI,
  CombatII,
  Garrison,
  Settlers,
  Veteran,
  setUp,
} from './lib/setUp';
import {
  experienceDependencies,
  gainExperience,
  levelsOwed,
  levelsTakenOf,
} from '@civ-clone/base-unit-experience/experience';
import {
  offeredPromotions,
  promote,
  promoteAdditionalData,
  promotionChoices,
} from '../promote';
import Effect from '@civ-clone/core-rule/Effect';
import GrantPromotion from '@civ-clone/core-unit-promotion/Rules/GrantPromotion';
import Promote from '../Rules/Promote';
import PromoteUnit from '../PromoteUnit';
import Promotion from '@civ-clone/core-unit-promotion/Promotion';
import PromotionTaken from '@civ-clone/core-unit-promotion/Rules/PromotionTaken';
import Unit from '@civ-clone/core-unit/Unit';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import { expect } from 'chai';
import { promotionsOf } from '@civ-clone/core-unit-promotion/promotions';

type TestGame = ReturnType<typeof setUp>['game'];

const promoteActionOf = (unit: Unit): PromoteUnit | undefined =>
  unit
    .actions(unit.tile())
    .find((action): action is PromoteUnit => action instanceof PromoteUnit);

const targetsOf = (game: TestGame, action: PromoteUnit): string[] => {
  const [data] = game.additionalData
    .getByType(PromoteUnit)
    .filter((additionalData) => additionalData.key() === 'targets');

  return data.data(action);
};

const promotions = (game: TestGame, unit: Unit) =>
  promotionsOf(unit, { unitImprovementRegistry: game.unitImprovements }).map(
    (promotion: Promotion) => promotion.constructor
  );

describe('PromoteUnit', (): void => {
  it('should be offered only while a level is owed, with or without moves, and list what may be chosen in order', (): void => {
    const { game, other, unit } = setUp(),
      swordsman = unit();

    expect(promoteActionOf(swordsman)).to.undefined;

    gainExperience(swordsman, 2, 'battle', experienceDependencies(game));
    swordsman.moves().set(0);

    const action = promoteActionOf(swordsman)!;

    expect(action).to.be.instanceOf(PromoteUnit);
    expect(targetsOf(game, action)).to.eql(['CombatI', 'Garrison']);
    expect(promotionChoices(swordsman, game)).to.eql([CombatI, Garrison]);
    // Only on its own tile.
    expect(
      swordsman.actions(other).some((action) => action instanceof PromoteUnit)
    ).to.false;
  });

  it('should grant the promotion chosen, count the level and run PromotionTaken, and offer what it leads to', (): void => {
    const { game, unit } = setUp(),
      swordsman = unit(),
      taken: [Unit, Promotion][] = [];

    game.rules.register(
      new PromotionTaken(
        new Effect((unit: Unit, promotion: Promotion) => {
          taken.push([unit, promotion]);
        })
      )
    );

    gainExperience(swordsman, 5, 'battle', experienceDependencies(game));
    swordsman.setDamage(3);
    swordsman.moves().set(1);

    promoteActionOf(swordsman)!.perform('CombatI');

    // Neither heals nor ends the turn.
    expect(swordsman.damage()).to.equal(3);
    expect(swordsman.moves().value()).to.equal(1);

    expect(promotions(game, swordsman)).to.eql([CombatI]);
    expect(levelsTakenOf(swordsman, experienceDependencies(game))).to.equal(1);
    expect(levelsOwed(swordsman, experienceDependencies(game))).to.equal(1);
    expect(taken).to.have.length(1);
    expect(taken[0][0]).to.equal(swordsman);
    expect(taken[0][1]).to.be.instanceOf(CombatI);

    const next = promoteActionOf(swordsman)!;

    expect(targetsOf(game, next)).to.eql(['CombatII', 'Garrison']);

    // A class is a choice too.
    next.perform(CombatII);

    expect(promotions(game, swordsman)).to.eql([CombatI, CombatII]);
    expect(levelsOwed(swordsman, experienceDependencies(game))).to.equal(0);
    expect(promoteActionOf(swordsman)).to.undefined;
  });

  it('should do nothing with no choice, or one not on offer', (): void => {
    const { game, unit } = setUp(),
      swordsman = unit(),
      action = (() => {
        gainExperience(swordsman, 2, 'battle', experienceDependencies(game));

        return promoteActionOf(swordsman)!;
      })();

    action.perform();
    action.perform(undefined);
    action.perform('CombatII');
    action.perform('Veteran');
    action.perform(Veteran);
    action.perform('Ace');
    action.perform('NotAPromotion');
    action.perform(42 as unknown as string);

    expect(promotions(game, swordsman)).to.eql([]);
    expect(levelsOwed(swordsman, experienceDependencies(game))).to.equal(1);
  });

  it('should do nothing with a stale action: the level spent, or the unit destroyed', (): void => {
    const { game, unit } = setUp(),
      swordsman = unit(),
      other = unit();

    gainExperience(swordsman, 2, 'battle', experienceDependencies(game));
    gainExperience(other, 2, 'battle', experienceDependencies(game));

    const action = promoteActionOf(swordsman)!,
      otherAction = promoteActionOf(other)!;

    action.perform('CombatI');
    action.perform('Garrison');

    expect(promotions(game, swordsman)).to.eql([CombatI]);

    other.setDestroyed();
    otherAction.perform('CombatI');

    expect(promotions(game, other)).to.eql([]);
  });

  it('should take only a choice for the action`s own unit', (): void => {
    const { game, unit } = setUp(),
      swordsman = unit(),
      other = unit();

    gainExperience(swordsman, 2, 'battle', experienceDependencies(game));
    gainExperience(other, 2, 'battle', experienceDependencies(game));

    game.rules.process(Promote, other, 'CombatI', promoteActionOf(swordsman)!);

    expect(promotions(game, other)).to.eql([]);
    expect(promotions(game, swordsman)).to.eql([]);
  });

  it('should keep the level when a GrantPromotion rule grants nothing in place of the choice', (): void => {
    const { game, unit } = setUp(),
      swordsman = unit();

    game.rules.register(new GrantPromotion(new Effect(() => null)));
    gainExperience(swordsman, 2, 'battle', experienceDependencies(game));

    expect(promote(swordsman, 'CombatI', game)).to.null;
    expect(levelsOwed(swordsman, experienceDependencies(game))).to.equal(1);
  });

  it('should offer nothing to a unit with no class', (): void => {
    const { game, unit } = setUp(),
      settlers = unit(Settlers);

    gainExperience(settlers, 20, 'battle', experienceDependencies(game));

    expect(offeredPromotions(settlers, game)).to.eql([]);
    expect(promoteActionOf(settlers)).to.undefined;
  });
});

describe('registerPromote', (): void => {
  it('should register its rules and targets in the game, and nothing in the shared game on import', (): void => {
    const { game } = setUp();

    expect(game.rules.getById('test:unit/action/promote')).to.not.be.undefined;
    expect(game.rules.getById('test:unit/promote')).to.not.be.undefined;
    expect(game.additionalData.getByType(PromoteUnit)).to.have.length(1);
    expect(defaultGame.rules.get(Promote)).to.eql([]);
    expect(defaultGame.additionalData.getByType(PromoteUnit)).to.eql([]);
    expect(promoteAdditionalData(game)[0].key()).to.equal('targets');
  });
});
