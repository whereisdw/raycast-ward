# raycast-ward

Raycast extension for **[ward](https://github.com/whereisdw/ward)** — see what Claude Code and Codex already did on your Mac without leaving Raycast.

Strictly **read-only**: runs `ward audit --days <7|30|90> --json` locally. Zero network calls, zero telemetry.

## Prerequisites

Install the `ward` CLI (Apple Silicon macOS):

```sh
brew install whereisdw/ward/ward
```

## Install in Raycast

```sh
gh repo clone whereisdw/raycast-ward
cd raycast-ward
npm install
npm run dev
```

Then open Raycast and run **Audit AI Agents**.

## License

MIT
