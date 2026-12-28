# My dots

Personal configuration files for macOS, Windows and Linux. I try to keep everything as simple as possible without sacrificing looks and functionality.

- [Install](#install)
- [macOS](#macos)
- [Windows](#windows)
- [Linux](#linux)
- [Editors and tools](#editors-and-tools)

## Install

```sh
git clone https://github.com/scottti312/dots.git ~/dots
```

There is no install script. Copy or symlink the files you want to the matching path under your home directory, and back up anything you would overwrite:

```sh
mkdir -p ~/.config
ln -s ~/dots/.config/kitty ~/.config/kitty
```

`ln` creates the link inside the target if that directory already exists, so move an existing one out of the way first.

Some files contain paths, monitor names and hardware settings from my own machines. Check them before use.

## macOS

### AeroSpace
[AeroSpace](https://github.com/nikitabobko/AeroSpace) tiling window manager, in [`AeroSpace/aerospace.toml`](AeroSpace/aerospace.toml). Copy it to `~/.aerospace.toml`. It uses five workspaces, 8px gaps and left-hand bindings:

| Keys | Action |
| --- | --- |
| `Alt` + `W` `A` `S` `D` | Focus window (add `Shift` to move it) |
| `Alt` + `1`–`5` | Switch workspace (add `Shift` to send the window) |
| `Alt` + `Q` / `E` | Previous / next workspace |
| `Alt` + `R` | Focus next monitor (add `Shift` to send the window) |
| `Alt` + `Z` / `X` | Shrink / grow window |
| `Alt` + `F` | Fullscreen (add `Shift` to toggle floating) |
| `Alt` + `T` | New iTerm window |

### Firefox
Address bar on top, then bookmarks, then tabs, with a frosted-glass background. See [`Firefox/macos/`](Firefox/macos).

## Windows

### Firefox
The same toolbar layout using Windows 11's Acrylic effect, with a thin border and dimming when unfocused. See [`Firefox/windows/`](Firefox/windows).

## Linux

Two desktop setups: Hyprland (Wayland) and bspwm (X11).

### Hyprland
| Component | Path |
| --- | --- |
| [Hyprland](https://hyprland.org/) window manager | `.config/hypr/hyprland.conf` |
| hyprpaper wallpaper | `.config/hypr/hyprpaper.conf` |
| [Waybar](https://github.com/Alexays/Waybar) status bar | `.config/waybar/` |

Set up for two monitors and an NVIDIA GPU. It also uses kitty, Thunar and fuzzel.

| Keys | Action |
| --- | --- |
| `Super` + `Return` | Terminal |
| `Super` + `D` | App launcher |
| `Super` + `N` | File manager |
| `Super` + `Q` | Close window |
| `Super` + `H` `J` `K` `L` | Focus window (add `Shift` to swap) |
| `Super` + `1`–`0` | Switch workspace (add `Shift` to send the window) |
| `Super` + `F` / `S` | Fullscreen / floating |

Not included: the wallpaper image and `~/launch-waybar.sh`. Change the wallpaper path in `hyprpaper.conf` and how Waybar starts in `hyprland.conf`.

### bspwm
| Component | Path |
| --- | --- |
| bspwm window manager | `.config/bspwm/bspwmrc` |
| sxhkd key bindings | `.config/sxhkd/sxhkdrc` |
| Polybar status bar | `.config/polybar/` |
| picom compositor | `.config/picom/picom.conf` |
| X session startup | `.xinitrc` |

The rofi launcher script that `sxhkdrc` calls is not included.

### Terminals and shell
| Component | Path |
| --- | --- |
| [kitty](https://github.com/kovidgoyal/kitty), One Dark colors, JetBrains Mono Nerd Font | `.config/kitty/` |
| Alacritty | `.config/alacritty/` |
| Zsh, with vi key bindings | `.zshrc` |
| Bash | `.bashrc` |
| Oh My Posh theme | `.poshthemes/takuya.omp.json` |

Both shells expect Cargo to be installed and use `lvim` as the editor. [nitch](https://github.com/ssleert/nitch) is the system fetch tool I use.

Command notes are in [`docs/linux-notes.md`](docs/linux-notes.md).

## Editors and tools

| Tool | Path | Notes |
| --- | --- | --- |
| LunarVim | `.config/lvim/` | Space as leader key |
| VSCodium | `.config/VSCodium/` | GitHub Dark theme, Vim bindings |
| OpenCode | `.config/opencode/` | Local Ollama models, a custom theme and key bindings, and a plugin showing the current prompt and Claude usage bars |
