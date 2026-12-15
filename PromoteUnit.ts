import Action from '@civ-clone/core-unit/Action';
import Promote from './Rules/Promote';
import Promotion from '@civ-clone/core-unit-promotion/Promotion';

/**
 * A unit with a level owed takes one of the promotions on offer, where it stands. The choice is `perform`'s: a
 *  promotion's type name (as a client sends it) or class. What choosing does is up to the `Promote` rules, which check
 *  the choice again: `promoteRules`' grants it, if it's on offer now. With no choice, nothing is done. A client is sent
 *  the promotions on offer as `targets` (`promoteAdditionalData`).
 *
 * Choosing neither heals the unit nor ends its turn.
 */
export class PromoteUnit extends Action {
  /**
   * Declared as `...args: unknown[]`, as `Action.perform` takes none: `perform(choice)` with a promotion's type name
   *  or class.
   */
  perform(...args: unknown[]): void {
    const [choice] = args as [(string | typeof Promotion)?];

    if (choice === undefined || choice === null) {
      return;
    }

    this.ruleRegistry().process(Promote, this.unit(), choice, this);
  }
}

export default PromoteUnit;
