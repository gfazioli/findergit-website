<p align="center">
  <img src="public/icon-512x512.png" alt="FinderGit" width="160" height="160" />
</p>

<h1 align="center">FinderGit</h1>

<p align="center">
  <strong>A Git-aware file browser for macOS.</strong><br/>
  Finder-style list view, real-time Git status, inline diffs, full git actions — all in one window.
</p>

<p align="center">
  <a href="https://github.com/gfazioli/findergit-website/releases/latest"><img src="https://img.shields.io/github/v/release/gfazioli/findergit-website?label=Download&color=blue" alt="Latest Release" /></a>
  <a href="https://www.apple.com/macos/"><img src="https://img.shields.io/badge/macOS-15%2B-blue" alt="macOS 15+" /></a>
  <a href="NOTICE.md"><img src="https://img.shields.io/badge/website%20code-MIT-green" alt="Website code: MIT License" /></a>
</p>

<p align="center">
  <a href="https://findergit.app">Website</a>
  ·
  <a href="https://findergit.app/docs/getting-started">Documentation</a>
  ·
  <a href="https://github.com/gfazioli/findergit-website/releases/latest">Download</a>
</p>

<p align="center">
  <img src="public/screenshot-hero.png" alt="FinderGit window showing the Finder-style tree view with Branch, Status, Issues, PRs and Stars columns" width="820" />
</p>

<div align="center">
  <p><img src="https://raw.githubusercontent.com/gfazioli/gfazioli/master/glancecard/findergit-website.svg" width="880" alt="findergit-website at a glance, refreshed daily: commits, releases, stars, issues and pull requests, a year of commit activity, the weekly rhythm, languages, latest commits and releases, contributors" /><br>
  <sub>Made with <a href="https://github.com/gfazioli/glancecard">glancecard</a> · refreshed daily</sub></p>
</div>

## What is FinderGit?

FinderGit is a native macOS app that combines file browsing with Git intelligence. Instead of switching between Finder and a Git client, you get everything in one window:

- **Tree view with columns** — browse files like Finder's list view, with sortable columns for Branch, Status, Size, and Date Modified
- **Live Git status** — every repository shows its branch and what it asks for (changes, commits to push, commits to pull, diverged or up to date), updated in real time via FSEvents
- **Ahead/behind counter** — the status pill reads `N ahead`, `N behind`, or `↑N ↓M` when the branch has diverged, so you can spot repos that need a push, a pull, or both at a glance
- **Auto-fetch** — optional background `git fetch` at a user-chosen interval to keep the ahead/behind counter fresh
- **Diff viewer** — click any modified file to see a colored inline diff
- **Git actions** — stage, unstage, commit, push, pull, fetch, branch switch, all from the UI
- **Repo Trust — supply-chain safety** — surface a repo's *auto-run surface* (editor tasks, AI-agent configs, dev-container and npm hooks) and get alerted when it changes after a pull. FinderGit also detects the committed **dropper** behind supply-chain worms like **Shai-Hulud / Miasma** — the obfuscated `.github/setup.js`-style payload — across *every* branch, not just the checkout, and never runs anything it finds. When a repo looks compromised it shows an incident runbook: revoke the OAuth authorization, then reset (not revert) the infected branches
- **Repo Maintenance** — a per-repo disk-usage breakdown and one-click cleanup (Optimize / Deep Clean) to reclaim Git space, with a sortable Size column in the browser
- **Native Markdown preview** — press Space on any `.md` file for a rendered preview
- **Smart context menus** — adapts to whether you're on a regular file, a tracked file, or a repository
- **Multiple root folders** — add as many as you want; drop folders from the macOS Finder into the sidebar to add them as roots
- **Universal binary** — one DMG runs on Apple Silicon and Intel Macs
- **Auto-updates** — built in via Sparkle

## Download

[**→ Download the latest version**](https://github.com/gfazioli/findergit-website/releases/latest)

After downloading, open the DMG and drag FinderGit into your Applications folder. Launch it normally — the app is signed with Apple Developer ID and notarized by Apple, so Gatekeeper accepts it on first open.

## Requirements

- macOS 15 Sequoia or later
- Xcode Command Line Tools (FinderGit uses the system `git` binary). On a fresh Mac, run once:
  ```bash
  xcode-select --install
  sudo xcodebuild -license
  ```
- Repositories that use [Git LFS](https://git-lfs.com) need `git-lfs` installed (`brew install git-lfs && git lfs install`). FinderGit detects when it's missing and tells you exactly how to fix it instead of failing silently.

## Documentation

Full documentation, screenshots and FAQ at **[findergit.app](https://findergit.app)**.

## About this repository

This repo hosts the **marketing site** and **release downloads** for FinderGit. The app source lives in a separate repository.

The site is built with [Next.js 16](https://nextjs.org/) and [Mantine 9](https://mantine.dev/), on the docs engine of [next-app-mantine-docs-template](https://github.com/gfazioli/next-app-mantine-docs-template).

### Local development

```bash
yarn install
yarn dev
```

Then visit [http://localhost:3000](http://localhost:3000).

## License

The website's source code is released under the [MIT License](LICENSE). The FinderGit app published in [Releases](https://github.com/gfazioli/findergit-website/releases) is not open source: it is free to use under its [Terms of Use](https://findergit.app/docs/terms). What the licence covers, brand assets and third-party notices: [NOTICE.md](NOTICE.md).
