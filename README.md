# Lewdelle Settings

A settings interface for the [Lewdelle Theme](https://github.com/Lewdelle/Lewdelle-Theme)
for Discord. Toggle features, pick colours and adjust blur without opening a
CSS file.

The button appears in the Discord toolbar next to
[DynamicBackgrounds](https://github.com/Lewdelle/DynamicBackgrounds), and only
while the Lewdelle Theme is enabled.

![The Lewdelle Settings window in two columns: feature switches including the Lewdelle icon, colour presets, glow colours, background field and sliders](.github/screenshots/panel.png)

![Lewdelle Settings opened from the Discord toolbar on top of the Lewdelle Theme](.github/screenshots/in-app.png)

---

## What it does

**Features** - switch individual parts of the theme on and off: the hearts
on your avatar, the open server and the open channel, the Lewdelle icon, the glow, the collapsing bottom-left panel, the merged title bar, the
list backgrounds, full timestamps and the enlarged emoji picker.

**Colours** - set the two glow tones with swatches or a hex field. One colour
produces both the resting and the active variant, so the two never drift apart.
Five presets are included: Lewdelle, Frost, Ember, Moss and Amethyst.

**Glow from background** - with
[DynamicBackgrounds](https://github.com/Lewdelle/DynamicBackgrounds) 3.9.0 or
newer, the glow can take its two colours from the image currently on screen and
follow every change, including the slideshow and the hover preview. Your own
colours stay set and act as the fallback, so the switch is harmless without that
plugin and turning it off puts them straight back.

**Background** - point the theme at any image URL. While DynamicBackgrounds is
on, it shows its own image and these background settings have no effect.

**Adjustments** - panel width, fill opacity, blur for menus and lists,
background blur and brightness, Spotify cover treatment. Every slider gets a
reset button once it differs from the default.

Every change applies live.

---

## Requirements

- [BetterDiscord](https://betterdiscord.app)
- [Lewdelle Theme](https://github.com/Lewdelle/Lewdelle-Theme)

---

## Coming from LovelaceSettings

The plugin takes over your old settings once, on its first start, and leaves
the old ones in place. While the old LovelaceSettings plugin is still enabled,
Lewdelle Settings waits and shows a notice. Remove the old plugin and the old
Lovelace theme.

---

## Installation

1. Download `LewdelleSettings.plugin.js`
2. Put it in your BetterDiscord plugins folder
   - Windows: `%appdata%\BetterDiscord\plugins`
   - macOS: `~/Library/Application Support/BetterDiscord/plugins`
   - Linux: `~/.config/BetterDiscord/plugins`
3. Enable it under Settings → Plugins

If the toolbar button does not show up right away, switch channels once - the
toolbar redraws and the button appears.

---

## Updates

The plugin keeps **itself and the Lewdelle Theme** up to date. A
few seconds after start it fetches both files from GitHub and compares the
version in each header. For anything outdated a notice appears with an
**Update** button - one click replaces the file, BetterDiscord reloads
it, and that is it.

The theme is included because it cannot do this itself: `Lewdelle.theme.css` is
plain CSS and executes no code. This plugin is the theme's counterpart anyway,
so it does the checking for both. If the theme is not installed, that check is
skipped.

> Using Lewdelle Theme **without** this plugin means no update notices for the theme.
> That is the one thing the plugin does which cannot be replicated by hand in
> Custom CSS.

If the check fails, nothing happens beyond a line in the console. Nothing is
downloaded or written without pressing that button.

After an update, a patch notes window opens once for the theme and the plugin.
The **Patch notes** button at the bottom of the panel opens it again.

---

## How it works

The plugin writes CSS custom properties into a single `<style>` element and
toggles five classes on the `<html>` element. That is all it does to your
client, and it never modifies the theme file - except when you ask it to update
the theme, see [Updates](#updates).

The classes exist because a variable can change a value but cannot switch a
rule off, and five of the features span several rules each.

The settings panel is a plain positioned element rather than one of Discord's
internal popout components, so a Discord update cannot break it.

That has a useful consequence: disable the plugin and the theme falls straight
back to its built-in defaults. Nothing is left behind.

Everything it sets can also be written by hand in Custom CSS - the plugin is
convenience, not a requirement. See the Lewdelle Theme README for the variable list.

---

## Help and feedback

- **Something is broken:** [report a bug](https://github.com/Lewdelle/Lewdelle-Settings/issues/new?template=bug_report.yml) or write to
  [peaches@sluttysophie.de](mailto:peaches@sluttysophie.de).
- **Ideas, questions and everything else:**
  [suggest an idea](https://github.com/Lewdelle/Lewdelle-Settings/issues/new?template=feature_request.yml) or write to
  [lewdelle@sluttysophie.de](mailto:lewdelle@sluttysophie.de).

The GitHub forms need an account and are public. For anything private, use
e-mail.

---

## License

MIT
