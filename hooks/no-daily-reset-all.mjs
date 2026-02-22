/**
 * Optional runtime hook: disable daily reset for all channels.
 * Prefer scripts/apply.mjs for persistent policy.
 */
export default async function noDailyResetAllHook(event) {
  if (!event || event.type !== "gateway" || event.action !== "startup") return;

  const cfg = event.context?.cfg;
  if (!cfg || typeof cfg !== "object") return;

  cfg.session = cfg.session && typeof cfg.session === "object" ? cfg.session : {};
  cfg.session.reset = { mode: "idle", idleMinutes: 52_560_000 };

  const policy = { mode: "idle", idleMinutes: 52_560_000 };

  if (cfg.session.resetByType && typeof cfg.session.resetByType === "object") {
    for (const key of Object.keys(cfg.session.resetByType)) cfg.session.resetByType[key] = { ...policy };
  }

  if (cfg.session.resetByChannel && typeof cfg.session.resetByChannel === "object") {
    for (const key of Object.keys(cfg.session.resetByChannel)) cfg.session.resetByChannel[key] = { ...policy };
  }

  console.log("[hook][no-daily-reset-all] applied session reset policy for all channels");
}
