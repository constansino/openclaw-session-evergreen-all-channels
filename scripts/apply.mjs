#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

function arg(name, fallback = undefined) {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : fallback;
}

const configPath = path.resolve(arg("--config", path.join(process.env.HOME || "", ".openclaw", "openclaw.json")));

const raw = fs.readFileSync(configPath, "utf8");
const cfg = JSON.parse(raw);

cfg.session = cfg.session && typeof cfg.session === "object" ? cfg.session : {};
cfg.session.reset = {
  mode: "idle",
  idleMinutes: 52_560_000,
};

delete cfg.session.resetByChannel;
delete cfg.session.resetByType;

cfg.hooks = cfg.hooks && typeof cfg.hooks === "object" ? cfg.hooks : {};
cfg.hooks.internal = cfg.hooks.internal && typeof cfg.hooks.internal === "object" ? cfg.hooks.internal : {};
cfg.hooks.internal.handlers = [];

fs.writeFileSync(configPath, `${JSON.stringify(cfg, null, 2)}\n`, "utf8");
console.log(`[ok] applied evergreen all-channel reset policy -> ${configPath}`);
console.log(`[ok] session.reset = ${JSON.stringify(cfg.session.reset)}`);
console.log("[ok] removed session.resetByChannel / session.resetByType and cleared hooks.internal.handlers");
