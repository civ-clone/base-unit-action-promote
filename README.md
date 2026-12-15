# base-unit-action-promote

The `PromoteUnit` action for civ-clone: a unit with a level owed chooses one of the promotions on offer, and the
`Promote` rule that checks the choice and grants it.

Importing this package registers nothing. A game, or an add-on such as Promotions, calls `registerPromote(game)`, in a
game that keeps experience (base-unit-experience's `registerExperience`).

## What's on offer

- `promotionChoices(unit, game)`: the promotions among the game's unit improvements (`availableUnitImprovements`) that
  the unit may choose now (core-unit-promotion's `canChoosePromotion`: its class, what each needs, and not one it has),
  in the `PromotionOrder` rules' order;
- `offeredPromotions(unit, game)`: those, while the unit has a level owed and isn't destroyed.

## Choosing

- `promoteRules(game, { prefix })`:
  - an action rule offering `PromoteUnit` on the unit's own tile while a promotion is on offer, with or without moves
    left. It isn't mandatory.
  - a `Promote` rule that takes the choice (`promote`).
- `PromoteUnit#perform(choice)`, with a promotion's type name or class, processes `Promote`. With no choice it does
  nothing.
- `promote(unit, choice, game)` checks it all again: the unit is the action's and isn't destroyed, it has a level owed,
  and the choice is on offer now. It grants the promotion through `grantPromotion`, for the cause `choice`, and if a
  promotion was granted counts the level and runs `PromotionTaken`. So a stale or forged choice does nothing. That the request comes from the unit's own player is for whoever performs
  the action: web-renderer's worker acts only on a player's own unit.
- Choosing neither heals the unit nor ends its turn.

## For a client

`promoteAdditionalData(game)` gives `PromoteUnit` its `targets`: the type names of the promotions on offer, in order. A
client sends one back as the action's `choice`, which web-renderer's worker passes to `perform` only if it's listed.
`registerPromote` registers it in `game.additionalData`.
