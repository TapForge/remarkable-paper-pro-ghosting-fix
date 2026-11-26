# GhostGuard settings for the reMarkable Paper Pro

GhostGuard works without any setting. This page is for people who want to try another page-turn behaviour.

Settings are sent from the computer (tablet on USB, awake) with:

```bash
bash settings.sh KEY VALUE
```

A setting works at once and lasts **until the tablet or its interface restarts**; after that the built-in
defaults are back. There is no settings file that survives a restart in this release. To make another behaviour
permanent, change the default in `ggsense/ggsense-1.8.35.c` and rebuild ([BUILDING.md](BUILDING.md)).

Some settings are sent by the start-up extras (README, "Start-up extras") at every start of the interface. A key an
extra sends therefore comes back at the next start. To change it for good, install again with another set, for
example `GG_EXTRAS=none bash install.sh` or `GG_EXTRAS="bwturn ggrefresh" bash install.sh`, and restart the tablet.

The command prints the engine's answer, a line like `GGSENSE ... -> turn_full 1`.

## Page turns on colour pages

"Colour page" means: the page you are leaving holds real colour (a coloured heading, a picture, a highlight).
Scanned black-and-white books and pages with only a few coloured dots are not colour pages.

| Behaviour | Commands | What you see | Verdict of the tester's eye |
|---|---|---|---|
| **One full refresh with the white tail** (default) | `turn_full 1` and `wt_static 1` | The page arrives with one refresh of about 1 s | "Great" – chosen |
| One full refresh without the tail | `turn_full 1` and `wt_static 0` | The same, a very faint trace of the old text | Not good enough |
| Double pass | `wt_static 0`, `cd_std 1`, `turn_full 2` | The page arrives with a full refresh and is refreshed once more in place about 1.1 s later | Very clean, but the second flash is annoying |
| Flash-free | `turn_full 0` and `cd_std 1` | No flash at all; the background of colour documents stays patchy | Rejected |

Two more modes exist in the code and are **not recommended**: `turn_full 3` (the old page is first replaced by a
white screen, then the new page appears; clean but slow and unpleasant) and `cd_std 2` (flash-free turn followed
by a clean; the page visibly darkens first).

Example: switch to the double pass until the next restart:

```bash
bash settings.sh wt_static 0
```

```bash
bash settings.sh cd_std 1
```

```bash
bash settings.sh turn_full 2
```

And back to the default:

```bash
bash settings.sh turn_full 1
```

```bash
bash settings.sh wt_static 1
```

## Black-and-white pages

With the `bwturn` start-up extra (installed by default) the engine gets `tf_chroma 0`: every page with a colour sample turns like a colour page, with one full refresh and the white tail; the greys of a scanned page count as colour samples. With the `bwtext` extra (installed by default, ggsense 1.8.33 or later) the engine also gets `tf_mono 1`: a page with no colour at all, such as black text on white in a plain text PDF, turns that way too. A blank page still turns without a flash. Without the extras, the build's defaults are `tf_chroma 25` (only colour pages turn that way) and `tf_mono 0`, and black-and-white page turns are flash-free.

| Key | Values | Meaning |
|---|---|---|
| `tf_chroma` | default 25; 0 = every page with a colour sample turns like a colour page | The share of colour that makes a page a colour page |
| `tf_mono` | 0 or 1, default 0 (the `bwtext` extra sends 1) | 1: a page without any colour sample that holds black-and-white content turns like a colour page |
| `tf_mono_min` | 0 to 10000, default 30 | That content: how many of 10000 pixels must not be white (30 = 0.3 %, by estimate about one line of text). Every 16th row of the panel's state is read; the toolbar strip and the page-number strip are left out |

Go back to the defaults until the next restart:

```bash
bash settings.sh tf_chroma 25
```

```bash
bash settings.sh tf_mono 0
```

The status JSON shows the second pair as `"tfMono":[tf_mono, tf_mono_min, turns promoted that way]`.

## View changes, Settings and the keyboard

| Key | Values | Meaning |
|---|---|---|
| `defer` | 0 or 1 (the clock sends 1 at every start, the `viewchange` extra then sends 0) | 1: at a view change the engine withdraws xochitl's refresh and cleans in place later. 0: xochitl's own full refresh stays at the change |
| `vs_open` | 0 to 3, default 0 | Bit mask: 1 = opening Settings, 2 = closing it, 3 = both. These view changes get the deferred cycle even with `defer 0`. The `settingskb` extra sends 3 |
| `vs_quiet` | 0.1 to 1.0 s, default 0.2 | How long nothing must change before that clean runs. The extra sends 0.2 |
| `kb_open_full` | 0 or 1, default 0 | 1: one whole-screen in-place clean about 0.5 s after the on-screen keyboard opens. Never while typing or with the pen near. The extra sends 1 |

`vs_open`, `vs_quiet` and `kb_open_full` need ggsense 1.8.31 or later (closing Settings, bit 2 of `vs_open`, needs 1.8.32). With their defaults the engine behaves exactly like 1.8.30. The status JSON shows them as `"vs":[vs_open, vs_quiet, cycles, cycles ended early]` and `"kbFull":0|1`.

Undo until the next restart:

```bash
bash settings.sh defer 1
```

```bash
bash settings.sh vs_open 0
```

```bash
bash settings.sh kb_open_full 0
```

## Library folders

Changing folders in the library is one quick update of the folder grid, with no flash. The `foldernav` start-up
extra (installed by default) listens to the library's own "current folder changed" signal and tells the engine at
once, before the new folder is drawn.

| Key | Values | Meaning |
|---|---|---|
| `nav_clean` | 0 to 2, default 0 (the `foldernav` extra sends 2) | 2 (ggsense 1.8.35): the new folder's own frame goes out as one full refresh with the white tail, as a page turn does; nothing follows it. 1 (1.8.34): the folder is drawn as usual and one whole-screen in-place clean follows once the screen is still (about 0.35 s later: two steps on the screen). Never with a document or the keyboard up, never asleep. 0: the engine ignores folder changes, exactly as 1.8.33 |
| `nav_min` | 0 to 10000, default 30 (the `foldernav` extra sends 0) | 0: every folder change. Above 0: only a change away from a view that holds real colour, at least this many 10000ths of the samples read (30 = 0.3 %, the measure of a page turn's colour test). Folders whose previews held no colour left a trace too, so the extra sends 0 |
| `nav_quiet` | 0.1 to 1.0 s, default 0.2 | `nav_clean 1` only: how long nothing must change before its clean runs |

`nav_clean 1` and the other keys need ggsense 1.8.34 or later, `nav_clean 2` needs 1.8.35. With their defaults the
engine behaves exactly like 1.8.33. The status JSON shows them as `"nav":[nav_clean, nav_min, nav_quiet, folder
changes seen, of them without colour, clean-after cycles started or joined, their cleans, cycles ended without a
clean, refreshes asked at the change, of them taken by the folder's frame]`.

Undo until the next restart:

```bash
bash settings.sh nav_clean 0
```

The clean after the change instead (two steps), until the next restart:

```bash
bash settings.sh nav_clean 1
```

For good: install again without the extra, then restart the tablet:

```bash
GG_EXTRAS="bwturn ggrefresh viewchange settingskb bwtext" bash install.sh
```

## Other keys

The engine has many more keys (thresholds, timings, the shape of the compensating drive). They are documented in
the long comment at the top of `ggsense/ggsense-1.8.35.c`. We swept 48 combinations of the shape keys and none
beat the defaults ([WHAT-WE-TRIED.md](WHAT-WE-TRIED.md), section 2.5), so they are best left alone.

## Switching GhostGuard off for a while

On the tablet's side, over SSH:

| Command | Effect |
|---|---|
| `ssh remarkable 'bash /home/root/ghostguard/boot/gg.sh stock'` | Stock behaviour now (the interface restarts once); GhostGuard comes back after the next restart |
| `ssh remarkable 'bash /home/root/ghostguard/boot/gg.sh disable'` | GhostGuard does not start at later restarts (nothing changes now) |
| `ssh remarkable 'bash /home/root/ghostguard/boot/gg.sh enable'` | Undo `disable` |

(If the installer told you the tablet is reachable as `root@10.11.99.1`, use that instead of `remarkable`.)
