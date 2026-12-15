import Promotion from '@civ-clone/core-unit-promotion/Promotion';
import Rule from '@civ-clone/core-rule/Rule';
import Unit from '@civ-clone/core-unit/Unit';
import type PromoteUnit from '../PromoteUnit';
/**
 * `unit`'s player chose `choice` (a promotion's type name, or its class) for it, through `action`. What that does is
 *  the rules': `promoteRules`' checks the choice and grants it. With none, choosing does nothing.
 */
export declare class Promote extends Rule<
  [unit: Unit, choice: string | typeof Promotion, action: PromoteUnit],
  void
> {}
export default Promote;
