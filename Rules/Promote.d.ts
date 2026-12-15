import Rule from '@civ-clone/core-rule/Rule';
import Unit from '@civ-clone/core-unit/Unit';
import type PromoteUnit from '../PromoteUnit';
/**
 * `unit`'s player chose `choice` for it, through `action`: a promotion's type name or class, as a client sends it, but
 *  anything a forged or stale request carries, so every rule checks it. What that does is the rules': `promoteRules`'
 *  checks the choice and grants it. With none, choosing does nothing. That the request is from the unit's own player is
 *  for whoever performs the action (web-renderer's worker sends only a player's own unit's).
 */
export declare class Promote extends Rule<
  [unit: Unit, choice: unknown, action: PromoteUnit],
  void
> {}
export default Promote;
