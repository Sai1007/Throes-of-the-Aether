// DOC 001 — Makes the character helpers available to the browser scripts that follow it.
// Compatibility bridge: gives the battlefield access to the shared character helpers.
/* Runs after character.js and exposes its shared helpers to the browser. */
window.GameCharacters = {
  players, baseStats, maxStats, statIncrease, totalPoints, validElements, startBattle, finishBattle, resetResources,
  spendStamina, restoreStamina, takeDamage, heal, isAlive
};
