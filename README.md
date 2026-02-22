# OpenClaw Session Evergreen (All Channels)

Disable the default daily 4:00 AM session rollover for **all channels/tunnels** and keep conversations resumable for a very long time.

## What this solves

By default, OpenClaw can rotate a session to a new `sessionId` based on freshness policy (for example daily reset at 4:00).
That can break long-running tasks and make context continuity harder across days.

This plugin applies a persistent global policy:

- `session.reset.mode = "idle"`
- `session.reset.idleMinutes = 52560000` (about 100 years)

Effectively, sessions stop rotating at 4:00 AM for all channels.

## Scope

- QQ
- Telegram
- Discourse
- Any other tunnel/channel that uses OpenClaw session reset policy

## Repository layout

- `scripts/apply.mjs` - Apply persistent all-channel evergreen reset policy (recommended)
- `scripts/rollback-default-daily.mjs` - Roll back to OpenClaw default daily behavior
- `hooks/no-daily-reset-all.mjs` - Optional runtime hook variant (advanced)
- `examples/openclaw.session-reset.example.json` - Example config snippet

## Recommended method: persistent config patch

### 1. Backup your config first

```bash
cp ~/.openclaw/openclaw.json ~/.openclaw/openclaw.json.bak.session_evergreen_$(date +%Y%m%d_%H%M%S)
```

### 2. Apply evergreen policy

```bash
node scripts/apply.mjs --config ~/.openclaw/openclaw.json
```

What it changes:

- Ensures `session.reset` is set to:

```json
{
  "mode": "idle",
  "idleMinutes": 52560000
}
```

- Removes channel/type overrides that could re-enable daily rollover:
  - `session.resetByChannel`
  - `session.resetByType`

- Clears legacy hook handlers in `hooks.internal.handlers` to avoid path mistakes and runtime drift.

### 3. Restart gateway

macOS (launchd):

```bash
uid=$(id -u)
launchctl kickstart -k gui/$uid/ai.openclaw.gateway
```

### 4. Verify

```bash
node -e 'const fs=require("fs");const p=process.env.HOME+"/.openclaw/openclaw.json";const j=JSON.parse(fs.readFileSync(p,"utf8"));console.log(j.session?.reset,j.hooks?.internal?.handlers||[])'
```

Expected:

- reset mode is `idle`
- idleMinutes is `52560000`
- handlers are empty (or no legacy reset hook)

## Rollback to OpenClaw default daily reset

```bash
node scripts/rollback-default-daily.mjs --config ~/.openclaw/openclaw.json
```

This restores:

```json
{
  "mode": "daily",
  "atHour": 4
}
```

Then restart gateway.

## Optional hook mode (advanced)

Use this only if you explicitly need runtime patching instead of persistent config.

1. Put hook file under workspace hooks:

- `hooks/no-daily-reset-all.mjs`

2. In `openclaw.json` set:

```json
{
  "hooks": {
    "internal": {
      "enabled": true,
      "handlers": [
        {
          "event": "gateway:startup",
          "module": "hooks/no-daily-reset-all.mjs"
        }
      ]
    }
  }
}
```

Important path rule:

- `module` must be **workspace-relative** (for example `hooks/no-daily-reset-all.mjs`)
- Do **not** use `workspace/hooks/...`
- Do **not** use absolute paths

## Safety notes

- This plugin only changes reset policy behavior.
- It does not patch OpenClaw core source code.
- Existing session index entries are not deleted by this plugin.

## License

MIT
