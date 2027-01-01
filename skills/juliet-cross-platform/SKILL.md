---
name: juliet-cross-platform
description: Use when changing Kyle's Juliet setup (~/.config/Juliet) in a way that touches packages or OS-specific config — adding/removing a package, porting a config from macOS to Gentoo or back, or deciding whether something belongs on one OS or both. Maps Brewfile ↔ Portagefile/Flatpakfile and the macOS ↔ Gentoo equivalents.
---

# Juliet: macOS ↔ Gentoo

> **Personal, not shared?** If this is Kyle's own taste rather than something any Juliet user would want, it goes in the juliet-kyle extension (`~/.config/juliet-extensions/juliet-kyle`) instead. See the `juliet-extension` skill for the equivalent file there.

Juliet targets two OSes. Every change answers **"what happens on the other one?"** All paths below are under `~/.config/Juliet/`.

## Which package file?

| OS | File | Line formats | Applied by |
|----|------|--------------|------------|
| macOS | `Brewfile` | `tap "user/repo"`, `brew "name"`, `brew "user/tap/name"`, `cask "app"` | `setup-brew` (macOS only) |
| Gentoo | `Portagefile` | `repo <overlay>`, `<category/name>`, `<category/name> ~amd64`, `keywords <atom> ~amd64` (one per line, `#` comments) | `setup-portage` |
| Gentoo | `Flatpakfile` | `remote <name> <url>`, `<app-id>` | `setup-flatpak` |

- The Brewfile is macOS-only. A CLI tool on Gentoo goes in the Portagefile. Use `~amd64` only when there is no stable version: keyworded, overlay and USE-changed packages (`etc/portage/package.use/juliet`) build from source instead of coming from the binhost.
- **GUI apps:** `cask` on macOS. On Gentoo, prefer an ebuild (::gentoo, then an overlay such as ::guru); fall back to Flathub in the `Flatpakfile`.
- **Not packaged for an OS?** Use a step in `bin/bootstrap.d/30-dev.bash`:
  - `setup-cargo`, `setup-go-tools`, `setup-node-tools`, `setup-python` (uv);
  - or a dedicated curl-install step, e.g. `setup-beads` / `setup-flyctl`.
  - Gate the step to the OS that needs it with `-applicable`.
- **Names differ between ecosystems.** Check before writing:
  - Gentoo: `emerge --search <x>` or packages.gentoo.org; check overlays too.
  - macOS: `brew info <x>` (from Gentoo, check formulae.brew.sh instead).
  - Typical mismatches: `gh` (brew) vs `dev-util/github-cli`, `go` vs `dev-lang/go`. Gentoo atoms always carry their category, and headers ship with the package.
- **Sources are declarative:** `tap` / `repo` lines are the full list, and bootstrap untaps or disables anything undeclared that owns no installed package. A new overlay always goes in the Portagefile.
- Removing a package: delete it from the file on **both** OSes. `bin/brew-uninstall-removed <commit>` uninstalls what a commit removed from the Brewfile.

## Gating config to one OS

- **Bootstrap step:** `setup-foo-applicable() { is-gentoo; }` (or `is-macos`; `is-linux` for steps that need no package manager). The helpers live in `bin/bootstrap.d/00-common.bash`. Also add a defensive `is-gentoo || return 0` inside the step, as `setup-desktop-services` does.
- **Fish:** branch on `uname`, sourcing an OS-specific file. Pattern from `symlinked/config/fish/initializers/ssh.fish`:
  ```fish
  switch (uname)
      case Darwin
          source (dirname (status filename))/ssh-macos.fish
  end
  ```
- **Stowed config for an app that exists on only one OS** is harmless on the other: it's just an unused dotfile. Don't add gating unless the file would break something there.

## What exists where

| Concern | macOS | Gentoo |
|---------|-------|--------|
| Key remapping | Karabiner (`symlinked/config/karabiner/`) | keyd (`etc/keyd/` → `/etc/keyd`, `setup-keyd`) |
| Window management / automation | Hammerspoon (`symlinked/home/.hammerspoon/`) | niri (`symlinked/config/niri/`, rule `.claude/rules/niri.md`); hypr configs also exist |
| Bar / shell UI | macOS menu bar | noctalia (`symlinked/config/noctalia/`) |
| Launcher | Spotlight | fuzzel (`symlinked/config/fuzzel/`) |
| Login screen | — | sddm (`etc/sddm*`, `setup-sddm`) |
| GTK theming | — | `symlinked/config/gtk-3.0`, `gtk-4.0` |
| Sudo auth | Touch ID (`setup-touchid-sudo`) | password |
| Packages | Brewfile | Portagefile + Flatpakfile |
| System files | `defaults` / scripted steps | `etc/<app>/` + `install-system-file` |

Shared on both OSes: fish, ghostty, nvim, tmux, git, starship, bat, btop, yazi, helix, Claude/opencode configs. Changes to these need no gating, but check for hard-coded paths (`/opt/homebrew` paths, `pbcopy` vs `wl-copy`, `open` vs `xdg-open`).

## Porting checklist

1. Is the tool or app available on the target OS? Find its package name, or the equivalent app (table above).
2. Declare the package in the target OS's file.
3. Does the config work as-is? Look for hard-coded paths, clipboard and open commands, and key names (Cmd vs Super).
4. If the config needs to differ, branch it (fish `switch (uname)`, or OS-specific files).
5. Does the change need root on the target OS? Write a bootstrap step (`juliet-bootstrap-step` skill).
6. In your report, say what you verified on this machine and what is untested on the other OS.
