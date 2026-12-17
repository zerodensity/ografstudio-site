---
title: Install and run OGraf Studio
sidebar_label: Install and run
sidebar_position: 2
description: Run OGraf Studio from a single downloaded file, or from source with Node.js.
---

OGraf Studio runs in your browser. A small local server hosts the editor and the optional
connection for AI agents. You can run that server from one downloaded file, or build it from source.

## Run the single-file server

This is the quickest way to start. No Node.js, npm or Bun installation is needed.

1. Download the file for your computer. Each link is the file from the
   [latest release](https://github.com/zerodensity/ograf-studio/releases/latest):

   | Computer            | File                                                                                                                          |
   | ------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
   | Windows x64         | [`OGrafStudioServer.exe`](https://github.com/zerodensity/ograf-studio/releases/latest/download/OGrafStudioServer.exe)         |
   | macOS Apple silicon | [`OGrafStudioServer-macos-arm64`](https://github.com/zerodensity/ograf-studio/releases/latest/download/OGrafStudioServer-macos-arm64) |
   | macOS Intel         | [`OGrafStudioServer-macos-x64`](https://github.com/zerodensity/ograf-studio/releases/latest/download/OGrafStudioServer-macos-x64) |
   | Linux x64           | [`OGrafStudioServer-linux-x64`](https://github.com/zerodensity/ograf-studio/releases/latest/download/OGrafStudioServer-linux-x64) |
   | Linux ARM64         | [`OGrafStudioServer-linux-arm64`](https://github.com/zerodensity/ograf-studio/releases/latest/download/OGrafStudioServer-linux-arm64) |

2. On macOS and Linux, make the file executable first, with the name of your file:

   ```bash
   chmod +x OGrafStudioServer-macos-arm64
   ```

3. Run the file, on macOS and Linux from a terminal, then open **http://127.0.0.1:4318/** in a Chromium-based browser such as Chrome or
   Edge. On Windows you can run `OGrafStudioServer.exe --open` to open the browser for you.

The Windows executable is unsigned, so Windows may show a SmartScreen warning the first time. The
macOS files are command-line programs without an Apple Developer ID signature or notarization, so
macOS may block them.
[Download and start Studio](/docs/user-guide/get-started/download-and-start) shows how to check a
download against the release's checksums and what to do when macOS blocks it.

### Useful options

```powershell
OGrafStudioServer.exe --port 4400 --workspace "D:\OGraf Projects"
OGrafStudioServer.exe --help
```

The editor and the connection for AI agents only accept connections from your own computer
(`127.0.0.1`). Projects that AI agents save go to `Documents\OGraf Studio\Projects` unless you choose
another folder with `--workspace`.

The server also shares Studio's Live session through three links: **Output**, the graphic alone on a
transparent page for OBS, vMix and other mixers, **Controller**, the full playout page, and **Dock**, a
compact control panel. It prints the selected link and its QR code when it starts. By default the
links use your local network address, and anyone who can reach the Output link can watch the graphic
and fetch its playback files. So use a network you trust, choose **Localhost only** in
**File → Preferences → Network**, or start the server with `--no-playout` to turn the links off.
[Put Studio's graphic on air in OBS, vMix and CasparCG](/guides/obs-vmix-casparcg) has the steps, and
[Choose who can reach playout](/docs/user-guide/live-playout/network-and-pairing) explains the network
choices.

## Run from source

Use this when you want to change Studio itself or follow the `dev` branch. You need
[Node.js](https://nodejs.org/) 22 or newer, npm and [Bun](https://bun.sh/) 1.3.11.

```bash
git clone https://github.com/zerodensity/ograf-studio.git
cd ograf-studio
npm ci
npm run dev
```

Open **http://localhost:5173/**. To connect AI agents as well, run `npm run mcp:start` in a second
terminal. The [development guide](/docs/development) covers the MCP server, building the
standalone executables and running the checks.

## Next steps

- [Make your first lower third](/guides/first-lower-third)
- [Connect an AI assistant](/guides/ai-assistant)
