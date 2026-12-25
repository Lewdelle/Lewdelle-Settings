/**
 * @name Lewdelle Settings
 * @author Lewdelle
 * @authorLink https://github.com/Lewdelle
 * @version 2.2.0
 * @description Settings interface for Lewdelle Theme. Toggle features and adjust colours without editing CSS.
 * @source https://github.com/Lewdelle/Lewdelle-Settings/blob/main/LewdelleSettings.plugin.js
 * @updateUrl https://raw.githubusercontent.com/Lewdelle/Lewdelle-Settings/main/LewdelleSettings.plugin.js
 * @website https://github.com/Lewdelle/Lewdelle-Settings
 * @license MIT
 */

module.exports = meta => {
  const { Data, DOM, React, ReactDOM, Patcher, Webpack, UI, Themes } = BdApi;
  const { useState, useCallback, useEffect, useMemo, useRef } = React;
  const jsx = React.createElement;

  const THEME_NAME = 'Lewdelle Theme';
  const OLD_THEME_NAME = 'Lovelace';
  const OLD_PLUGIN_NAME = 'LovelaceSettings';
  const STYLE_ID = meta.slug + '-vars';

  const PATCH_NOTES = [
    { version: '2.2.0', items: [
      'Changed: The panel now ends where Discord\'s ends at default sidebar width.',
      'Changed: A saved panel width of 300px is replaced once by the new default.',
      'Changed: Patch notes show each version once, with its groups below.',
      'Fixed: The patch notes window is readable in Discord\'s light mode.',
    ] },
    { version: '2.1.0', items: [
      'New: A window shows the patch notes after an update.',
      'Changed: Sliders are filled up to the heart.',
      'Changed: The default background is sharper and brighter.',
    ] },
    { version: '2.0.0', items: [
      'Info: LovelaceSettings is now called Lewdelle Settings.',
      'New: You can switch the Lewdelle icon on and off.',
      'New: A notice tells you when the old plugin or theme is still on.',
      'Changed: The settings panel has a new look.',
      'Changed: Cyan and magenta are the default colours.',
      'Fixed: The toolbar button works in the friends list.',
      'Fixed: The window no longer moves when you use the panel.',
    ] },
  ];

  const NOTE_GROUPS = [
    { prefix: 'Info: ',    label: 'Infos',    type: 'progress',
      icon: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18zM12 11v5M12 8h.01' },
    { prefix: 'New: ',     label: 'Features', type: 'added',
      icon: 'M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z' },
    { prefix: 'Changed: ', label: 'Changes',  type: 'improved',
      icon: 'M20 11a8 8 0 0 0-14.6-3.5M5 3v5h5M4 13a8 8 0 0 0 14.6 3.5M19 21v-5h-5' },
    { prefix: 'Fixed: ',   label: 'Fixes',    type: 'fixed',
      icon: 'M14.5 6a4.5 4.5 0 0 0-4.3 5.8L4 18l2 2 6.2-6.2A4.5 4.5 0 0 0 18 9.5l-3 2.5-3-1-1-3z' },
  ];

  const defaults = {
    hearts:          true,
    lewdelleIcon:    true,
    glow:            true,
    glowFollowsBg:   false,
    panelCollapse:   true,
    mergedTitlebar:  true,
    listFills:       true,
    fullTimestamps:  true,
    bigPicker:       true,
    glowBlue:        '#5fe6f2',
    glowPink:        '#ff5fae',
    panelExpanded:   367,
    panelAlpha:      6,
    listAlpha:       4,
    blurPopup:       6,
    blurList:        0,
    bgBlur:          0,
    bgBrightness:    85,
    spotifyBlur:     9,
    spotifyBright:   50,
    bgImage:         '',
    favColors:       [],
  };

  const MAX_FAVS = 8;

  const TOGGLES = [
    { key: 'hearts',         label: 'Heart-shaped avatars', hint: 'Avatar, open server and open channel as hearts' },
    { key: 'lewdelleIcon',   label: 'Lewdelle icon',        hint: 'Replaces the Discord icon above the server list' },
    { key: 'glow',           label: 'Glow',                 hint: 'Glow on hover and on whatever is active' },
    { key: 'glowFollowsBg',  label: 'Glow from background', hint: 'Takes both colours from the current background image' },
    { key: 'panelCollapse',  label: 'Collapsing panel',     hint: 'Bottom-left panel expands on hover' },
    { key: 'mergedTitlebar', label: 'Merged title bar',     hint: 'Window controls in the header row' },
    { key: 'listFills',      label: 'List backgrounds',     hint: 'Light fill behind the sidebars' },
    { key: 'fullTimestamps', label: 'Full timestamps',      hint: 'Written-out time instead of the short form' },
    { key: 'bigPicker',      label: 'Enlarged picker',      hint: 'Emoji and GIF drawer at full height' },
  ];

  const SLIDERS = [
    { key: 'panelExpanded', label: 'Panel width',        min: 200, max: 500, unit: 'px' },
    { key: 'panelAlpha',    label: 'Panel fill',         min: 0,   max: 25,  unit: '%'  },
    { key: 'listAlpha',     label: 'List fill',          min: 0,   max: 25,  unit: '%'  },
    { key: 'blurPopup',     label: 'Blur: menus',        min: 0,   max: 24,  unit: 'px' },
    { key: 'blurList',      label: 'Blur: lists',        min: 0,   max: 24,  unit: 'px' },
    { key: 'bgBlur',        label: 'Background blur',    min: 0,   max: 40,  unit: 'px' },
    { key: 'bgBrightness',  label: 'Background light',   min: 10,  max: 100, unit: '%'  },
    { key: 'spotifyBlur',   label: 'Spotify cover blur', min: 0,   max: 30,  unit: 'px' },
    { key: 'spotifyBright', label: 'Spotify cover light',min: 10,  max: 100, unit: '%'  },
  ];

  const PRESETS = {
    'Lewdelle':  { glowBlue: '#5fe6f2', glowPink: '#ff5fae' },
    'Frost':     { glowBlue: '#7fd8ff', glowPink: '#c8e9ff' },
    'Ember':     { glowBlue: '#ff9d4d', glowPink: '#ff4d4d' },
    'Moss':      { glowBlue: '#6fe3a1', glowPink: '#d6f56b' },
    'Amethyst':  { glowBlue: '#a06bff', glowPink: '#ff6bd6' },
  };

  const SWATCHES = ['#5fe6f2', '#ff5fae', '#7fd8ff', '#ff9d4d',
                    '#6fe3a1', '#a06bff', '#ffd700', '#ffffff'];

  function rgba(hex, alpha) {
    const m = /^#?([0-9a-f]{6})$/i.exec(String(hex).trim());
    const v = m ? m[1] : 'ffffff';
    const r = parseInt(v.slice(0, 2), 16);
    const g = parseInt(v.slice(2, 4), 16);
    const b = parseInt(v.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function isValidHex(hex) {
    return /^#?([0-9a-f]{6})$/i.test(String(hex).trim());
  }

  function takeOverOldSettings() {
    const old = Data.load(OLD_PLUGIN_NAME, 'settings');
    if (!old) return null;

    const taken = { ...old };
    // Das alte Plugin hat auch unberührte Vorgaben gespeichert, die zählen nicht als Wahl.
    if (String(taken.glowBlue).toLowerCase() === '#5a8cff' &&
        String(taken.glowPink).toLowerCase() === '#ff5abe') {
      delete taken.glowBlue;
      delete taken.glowPink;
    }
    Data.save(meta.slug, 'settings', taken);
    return taken;
  }

  // Einmalig, sonst könnte niemand diese beiden Werte noch absichtlich einstellen.
  function dropOldBackgroundDefaults(stored) {
    if (Data.load(meta.slug, 'backgroundDefaultsChecked')) return stored;
    Data.save(meta.slug, 'backgroundDefaultsChecked', true);
    if (stored.bgBlur !== 14 || stored.bgBrightness !== 40 || stored.bgImage?.trim()) return stored;

    const { bgBlur, bgBrightness, ...rest } = stored;
    saveSettings(rest);
    return rest;
  }

  // Einmalig, damit sich 300 danach noch absichtlich einstellen lässt.
  function dropOldPanelWidth(stored) {
    if (Data.load(meta.slug, 'panelWidthDefaultChecked')) return stored;
    Data.save(meta.slug, 'panelWidthDefaultChecked', true);
    if (stored.panelExpanded !== 300) return stored;

    const { panelExpanded, ...rest } = stored;
    saveSettings(rest);
    return rest;
  }

  function loadSettings() {
    const stored = Data.load(meta.slug, 'settings') || takeOverOldSettings();
    return { ...defaults, ...dropOldPanelWidth(dropOldBackgroundDefaults(stored || {})) };
  }

  function saveSettings(settings) {
    Data.save(meta.slug, 'settings', settings);
  }

  function buildCSS(s) {
    const out = [];

    if (s.glowFollowsBg) {
      out.push(`--glow-blue: color-mix(in srgb, var(--db-accent-1, ${s.glowBlue}) 90%, transparent)`);
      out.push(`--glow-blue-soft: color-mix(in srgb, var(--db-accent-1, ${s.glowBlue}) 35%, transparent)`);
      out.push(`--glow-pink: color-mix(in srgb, var(--db-accent-2, ${s.glowPink}) 90%, transparent)`);
      out.push(`--glow-pink-soft: color-mix(in srgb, var(--db-accent-2, ${s.glowPink}) 35%, transparent)`);
    } else {
      out.push(`--glow-blue: ${rgba(s.glowBlue, 0.9)}`);
      out.push(`--glow-blue-soft: ${rgba(s.glowBlue, 0.35)}`);
      out.push(`--glow-pink: ${rgba(s.glowPink, 0.9)}`);
      out.push(`--glow-pink-soft: ${rgba(s.glowPink, 0.35)}`);
    }

    out.push(`--panel-color: rgba(255, 255, 255, ${(s.panelAlpha / 100).toFixed(3)})`);
    out.push(`--list-color: rgba(255, 255, 255, ${(s.listAlpha / 100).toFixed(3)})`);
    out.push(`--panel-expanded: ${s.panelExpanded}px`);

    out.push(`--blur-popup: ${s.blurPopup}px`);
    out.push(`--blur-list: ${s.blurList}px`);
    out.push(`--bg-blur: ${s.bgBlur}px`);
    out.push(`--brightness-bg-image: ${(s.bgBrightness / 100).toFixed(2)}`);

    out.push(`--spotify-cover-blur: ${s.spotifyBlur}px`);
    out.push(`--spotify-cover-brightness: ${(s.spotifyBright / 100).toFixed(2)}`);

    if (s.bgImage.trim()) out.push(`--bg-image: url("${s.bgImage.trim()}")`);

    if (!s.glow) {
      out.push('--glow-ring: none');
      out.push('--glow-ring-strong: none');
    }
    if (!s.listFills) {
      out.push('--list-color: transparent');
    }
    if (!s.fullTimestamps) {
      out.push('--lv-timestamp: revert');
      out.push('--lv-timestamp-content: ""');
    }
    if (!s.bigPicker) out.push('--lv-picker: revert');

    // !important, weil Themes nach den Plugin-Styles geladen werden und sonst gewinnen.
    return ':root {\n  ' + out.map(d => d + ' !important').join(';\n  ') + ';\n}';
  }

  // Am html-Element, weil die Theme-Regeln auf .visual-refresh dort aufbauen.
  function applyRootClasses(s) {
    const root = document.documentElement;
    root.classList.toggle('lv-no-hearts', !s.hearts);
    root.classList.toggle('lv-discord-icon', !s.lewdelleIcon);
    root.classList.toggle('lv-classic-titlebar', !s.mergedTitlebar);
    root.classList.toggle('lv-panel-open', !s.panelCollapse);
    root.classList.toggle('lv-no-glow', !s.glow);
  }

  function clearRootClasses() {
    document.documentElement.classList.remove(
      'lv-no-hearts', 'lv-discord-icon', 'lv-classic-titlebar', 'lv-panel-open', 'lv-no-glow');
  }

  // Discord schreibt die Klassenliste des html-Elements manchmal komplett neu.
  let rootObserver = null;
  let currentSettings = null;

  function startRootObserver() {
    stopRootObserver();
    rootObserver = new MutationObserver(() => {
      if (!currentSettings) return;
      const root = document.documentElement;
      const wanted = {
        'lv-no-hearts':        !currentSettings.hearts,
        'lv-discord-icon':     !currentSettings.lewdelleIcon,
        'lv-classic-titlebar': !currentSettings.mergedTitlebar,
        'lv-panel-open':       !currentSettings.panelCollapse,
        'lv-no-glow':          !currentSettings.glow,
      };
      const missing = Object.entries(wanted)
        .some(([cls, on]) => root.classList.contains(cls) !== on);
      if (missing) applyRootClasses(currentSettings);
    });
    rootObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
  }

  function stopRootObserver() {
    rootObserver?.disconnect();
    rootObserver = null;
  }

  let panelResizeObserver = null;
  let panelMutationObserver = null;
  let panelNachmessen = null;

  function findePanel() {
    return document.querySelector('[class*="sidebar_"] [class*="panels_"]');
  }

  let letzteHoehe = 0;

  // Eigenes Stylesheet, weil Discord das style-Attribut am html-Element überschreibt.
  function schreibePanelHoehe(el) {
    if (!el) return;
    const h = Math.ceil(el.getBoundingClientRect().height);
    // Höhe 0 heißt versteckt, dann gilt der letzte brauchbare Wert.
    if (h <= 0 || h === letzteHoehe) return;
    letzteHoehe = h;
    DOM.addStyle(meta.slug + '-panelheight', `:root { --lv-panel-height: ${h}px; }`);
  }

  let beobachtetesPanel = null;

  function startPanelObserver() {
    stopPanelObserver();

    const beobachte = () => {
      if (beobachtetesPanel?.isConnected) return;
      const panel = findePanel();
      if (!panel || panel === beobachtetesPanel) return;

      beobachtetesPanel = panel;
      panelResizeObserver?.disconnect();
      panelResizeObserver = new ResizeObserver(() => schreibePanelHoehe(panel));
      panelResizeObserver.observe(panel);
      schreibePanelHoehe(panel);
    };

    beobachte();

    // Läuft dauerhaft, weil Discord das Panel bei Serverwechseln neu aufbaut.
    panelMutationObserver = new MutationObserver(beobachte);
    panelMutationObserver.observe(document.body, { childList: true, subtree: true });

    // Im Hintergrund misst der Browser falsch, deshalb bei der Rückkehr noch einmal.
    panelNachmessen = () => {
      requestAnimationFrame(() => {
        beobachtetesPanel = null;
        beobachte();
      });
    };
    window.addEventListener('focus', panelNachmessen);
    document.addEventListener('visibilitychange', panelNachmessen);
  }

  function stopPanelObserver() {
    panelResizeObserver?.disconnect();
    panelResizeObserver = null;
    panelMutationObserver?.disconnect();
    panelMutationObserver = null;
    if (panelNachmessen) {
      window.removeEventListener('focus', panelNachmessen);
      document.removeEventListener('visibilitychange', panelNachmessen);
      panelNachmessen = null;
    }
    beobachtetesPanel = null;
    letzteHoehe = 0;
    DOM.removeStyle(meta.slug + '-panelheight');
  }

  function applySettings(s) {
    currentSettings = s;
    DOM.addStyle(STYLE_ID, buildCSS(s));
    applyRootClasses(s);
  }

  function useSettings() {
    const [settings, setSettings] = useState(loadSettings);
    useEffect(() => {
      saveSettings(settings);
      applySettings(settings);
    }, [settings]);
    return [settings, setSettings];
  }

  function Toggle({ label, hint, value, onChange }) {
    return jsx('button', {
      className: 'LewdelleSettings-toggle' + (value ? ' active' : ''),
      title: hint,
      onClick: onChange,
      children: [
        jsx('span', { key: 'i', className: 'LewdelleSettings-dot' }),
        jsx('span', { key: 'l', className: 'LewdelleSettings-toggleLabel', children: [
          jsx('span', { key: 'a', className: 'LewdelleSettings-toggleName' }, label),
          jsx('span', { key: 'b', className: 'LewdelleSettings-toggleHint' }, hint),
        ] }),
      ]
    });
  }

  function Slider({ label, value, min, max, unit, def, onChange }) {
    return jsx('div', {
      className: 'LewdelleSettings-slider',
      children: [
        jsx('div', { key: 'head', className: 'LewdelleSettings-sliderHead', children: [
          jsx('span', { key: 'l' }, label),
          jsx('span', { key: 'v', className: 'LewdelleSettings-value' }, value + unit),
          value !== def ? jsx('button', {
            key: 'r',
            className: 'LewdelleSettings-reset',
            title: 'Reset to ' + def + unit,
            onClick: () => onChange(def),
            children: '\u21ba'
          }) : null,
        ] }),
        jsx('input', {
          key: 'input',
          type: 'range',
          min, max, step: 1,
          value,
          className: 'LewdelleSettings-range',
          style: { '--ls-fill': (value - min) / (max - min) },
          onMouseDown: e => e.stopPropagation(),
          onChange: e => onChange(Number(e.target.value)),
        }),
      ]
    });
  }

  // Discord hört global auf Tasten, ohne das kämen hier keine Zeichen an.
  const inputGuards = {
    onKeyDown:  e => { if (e.key !== 'Escape') e.stopPropagation(); },
    onKeyUp:    e => e.stopPropagation(),
    onKeyPress: e => e.stopPropagation(),
    onMouseDown: e => e.stopPropagation(),
    onClick:    e => e.stopPropagation(),
  };

  function ColorField({ label, value, def, onChange, favorites, onSaveFav, onDropFav }) {
    const [text, setText] = useState(value);
    useEffect(() => setText(value), [value]);
    const valid = isValidHex(text);

    const istGespeichert = favorites.some(c => c.toLowerCase() === value.toLowerCase());

    return jsx('div', {
      className: 'LewdelleSettings-color',
      children: [
        jsx('div', { key: 'head', className: 'LewdelleSettings-sliderHead', children: [
          jsx('span', { key: 'l' }, label),
          jsx('span', { key: 'p', className: 'LewdelleSettings-preview',
                        style: { background: valid ? text : 'transparent' } }),
          value.toLowerCase() !== def.toLowerCase() ? jsx('button', {
            key: 'r',
            className: 'LewdelleSettings-reset',
            title: 'Reset to ' + def,
            onClick: () => onChange(def),
            children: '\u21ba'
          }) : null,
        ] }),
        jsx('div', { key: 'sw', className: 'LewdelleSettings-swatches',
          children: SWATCHES.map(c => jsx('button', {
            key: c,
            className: 'LewdelleSettings-swatch' + (c.toLowerCase() === value.toLowerCase() ? ' active' : ''),
            style: { background: c },
            title: c,
            onClick: () => onChange(c),
          }))
        }),

        favorites.length ? jsx('div', {
          key: 'fav',
          className: 'LewdelleSettings-swatches LewdelleSettings-favRow',
          children: favorites.map(c => jsx('button', {
            key: c,
            className: 'LewdelleSettings-swatch' + (c.toLowerCase() === value.toLowerCase() ? ' active' : ''),
            style: { background: c },
            title: c + '  (Right-click to remove)',
            onClick: () => onChange(c),
            onContextMenu: e => { e.preventDefault(); e.stopPropagation(); onDropFav(c); },
          }))
        }) : null,

        jsx('div', { key: 'row', className: 'LewdelleSettings-colorRow', children: [
          jsx('input', {
            key: 'pick',
            type: 'color',
            value: valid ? (text.startsWith('#') ? text : '#' + text) : def,
            className: 'LewdelleSettings-picker',
            title: 'Pick a colour',
            onChange: e => onChange(e.target.value),
          }),
          jsx('input', {
            key: 'hex',
            type: 'text',
            spellCheck: false,
            value: text,
            placeholder: '#rrggbb',
            className: 'LewdelleSettings-hex' + (valid ? '' : ' invalid'),
            ...inputGuards,
            onChange: e => {
              setText(e.target.value);
              if (isValidHex(e.target.value)) {
                const v = e.target.value.trim();
                onChange(v.startsWith('#') ? v : '#' + v);
              }
            },
          }),
          jsx('button', {
            key: 'save',
            className: 'LewdelleSettings-favAdd' + (istGespeichert ? ' active' : ''),
            title: istGespeichert ? 'Already saved' : 'Save this colour',
            disabled: !valid || istGespeichert,
            onClick: () => onSaveFav(value),
            children: istGespeichert ? '\u2605' : '\u2606',
          }),
        ] }),
      ]
    });
  }

  function SettingsPanel({ onRequestClose }) {
    const [settings, setSettings] = useSettings();
    const set = useCallback((key, value) =>
      setSettings(prev => ({ ...prev, [key]: value })), [setSettings]);

    const saveFav = useCallback(c => setSettings(prev => ({
      ...prev,
      favColors: [c, ...(prev.favColors || []).filter(x => x.toLowerCase() !== c.toLowerCase())]
        .slice(0, MAX_FAVS),
    })), [setSettings]);

    const dropFav = useCallback(c => setSettings(prev => ({
      ...prev,
      favColors: (prev.favColors || []).filter(x => x.toLowerCase() !== c.toLowerCase()),
    })), [setSettings]);

    const themeOn = Themes.isEnabled(THEME_NAME);

    const applyPreset = useCallback(name => {
      const p = PRESETS[name];
      if (p) setSettings(prev => ({ ...prev, ...p }));
    }, [setSettings]);

    const resetAll = useCallback(() => {
      if (confirm('Reset all Lewdelle settings to their defaults?')) {
        setSettings({ ...defaults });
      }
    }, [setSettings]);

    return jsx('div', {
      className: 'LewdelleSettings-panel',
      children: [
        jsx('div', { key: 'head', className: 'LewdelleSettings-header', children: [
          jsx('span', { key: 't', className: 'LewdelleSettings-title' }, 'Lewdelle Settings'),
          jsx('button', {
            key: 'r',
            className: 'LewdelleSettings-headerButton',
            title: 'Reset everything to defaults',
            onClick: resetAll,
            children: 'Reset all'
          }),
        ] }),

        !themeOn ? jsx('div', { key: 'warn', className: 'LewdelleSettings-warning' },
          'Lewdelle Theme is not enabled. These settings will have no effect until you turn it on under Settings \u2192 Themes.') : null,

        jsx('div', { key: 'sec1', className: 'LewdelleSettings-sectionLabel' }, 'Features'),
        jsx('div', { key: 'toggles', className: 'LewdelleSettings-toggles',
          children: TOGGLES.map(t => jsx(Toggle, {
            key: t.key,
            label: t.label,
            hint: t.hint,
            value: settings[t.key],
            onChange: () => set(t.key, !settings[t.key]),
          }))
        }),

        jsx('div', { key: 'sec2', className: 'LewdelleSettings-sectionLabel' }, 'Colours'),
        jsx('div', { key: 'presets', className: 'LewdelleSettings-presets',
          children: Object.keys(PRESETS).map(name => jsx('button', {
            key: name,
            className: 'LewdelleSettings-preset',
            onClick: () => applyPreset(name),
            children: name,
          }))
        }),
        jsx(ColorField, {
          key: 'blue', label: 'Glow, cool tone',
          value: settings.glowBlue, def: defaults.glowBlue,
          onChange: v => set('glowBlue', v),
          favorites: settings.favColors, onSaveFav: saveFav, onDropFav: dropFav,
        }),
        jsx(ColorField, {
          key: 'pink', label: 'Glow, warm tone',
          value: settings.glowPink, def: defaults.glowPink,
          onChange: v => set('glowPink', v),
          favorites: settings.favColors, onSaveFav: saveFav, onDropFav: dropFav,
        }),

        jsx('div', { key: 'sec3', className: 'LewdelleSettings-sectionLabel' }, 'Background'),
        BdApi.Plugins.isEnabled('DynamicBackgrounds') ? jsx('div', { key: 'bghint', className: 'LewdelleSettings-toggleHint' },
          'DynamicBackgrounds is on and shows its own image. The image, blur and light set here have no effect.') : null,
        jsx('input', {
          key: 'bgimg',
          type: 'text',
          spellCheck: false,
          value: settings.bgImage,
          placeholder: 'Image URL, empty = theme default',
          className: 'LewdelleSettings-text',
          ...inputGuards,
          onChange: e => set('bgImage', e.target.value),
        }),

        jsx('div', { key: 'sec4', className: 'LewdelleSettings-sectionLabel' }, 'Adjustments'),
        ...SLIDERS.map(sl => jsx(Slider, {
          key: sl.key,
          label: sl.label,
          value: settings[sl.key],
          def: defaults[sl.key],
          min: sl.min, max: sl.max, unit: sl.unit,
          onChange: v => set(sl.key, v),
        })),

        jsx('button', {
          key: 'notes',
          className: 'LewdelleSettings-preset LewdelleSettings-notes',
          onClick: () => { onRequestClose?.(); showPatchNotes(); },
          children: 'Patch notes'
        }),
      ]
    });
  }

  const constants = { toolbarClasses: {}, Tooltip: null };

  const heartIcon = () => jsx('svg', {
    width: 24, height: 24, viewBox: '0 0 24 24',
    fill: 'none', stroke: 'currentColor', strokeWidth: 2,
    strokeLinecap: 'round', strokeLinejoin: 'round',
    children: jsx('path', {
      d: 'M12 20.5S4 15.4 4 10.2A4.2 4.2 0 0 1 12 8a4.2 4.2 0 0 1 8 2.2c0 5.2-8 10.3-8 10.3z'
    })
  });

  function PopoutComponent() {
    const [open, setOpen] = useState(false);
    const [pos, setPos] = useState({ top: 0, right: 0 });
    const buttonRef = useRef(null);
    const panelRef = useRef(null);

    const themeOn = Themes.isEnabled(THEME_NAME);

    const toggle = useCallback(e => {
      e?.preventDefault?.();
      e?.stopPropagation?.();
      setOpen(prev => {
        if (!prev && buttonRef.current) {
          const r = buttonRef.current.getBoundingClientRect();
          setPos({
            top: Math.round(r.bottom + 8),
            right: Math.round(window.innerWidth - r.right),
          });
        }
        return !prev;
      });
    }, []);

    useEffect(() => {
      if (!open) return;
      const onDown = e => {
        if (panelRef.current?.contains(e.target)) return;
        if (buttonRef.current?.contains(e.target)) return;
        setOpen(false);
      };
      const onKey = e => { if (e.key === 'Escape') setOpen(false); };
      document.addEventListener('mousedown', onDown, true);
      document.addEventListener('keydown', onKey, true);
      return () => {
        document.removeEventListener('mousedown', onDown, true);
        document.removeEventListener('keydown', onKey, true);
      };
    }, [open]);

    if (!themeOn) return null;

    const knopf = (zusatz = {}) => jsx('button', {
      ...zusatz,
      ref: buttonRef,
      className: 'LewdelleSettings-toolbarButton' + (open ? ' active' : ''),
      'aria-label': 'Lewdelle Settings',
      title: constants.Tooltip ? undefined : 'Lewdelle Settings',
      onClick: toggle,
      children: heartIcon(),
    });

    return jsx(React.Fragment, null,
      constants.Tooltip
        ? jsx(constants.Tooltip, {
            text: 'Lewdelle Settings',
            position: 'bottom',
            spacing: 8,
            color: 'primary',
            hideOnClick: true,
            children: ({ onContextMenu, ...tooltipProps }) => knopf(tooltipProps),
          })
        : knopf(),
      // Außerhalb der Kopfleiste, weil deren Ziehfläche sonst Klicks und Scrollen abfängt.
      open ? ReactDOM.createPortal(jsx('div', {
        ref: panelRef,
        className: 'LewdelleSettings-popout',
        style: { top: pos.top + 'px', right: pos.right + 'px' },
        children: jsx(SettingsPanel, { onRequestClose: () => setOpen(false) }),
      }), document.body) : null
    );
  }

  function panelCSS() {
    return `
.LewdelleSettings-toolbarButton, .LewdelleSettings-popout {
  --ls-a: var(--glow-blue, #5fe6f2);
  --ls-b: var(--glow-pink, #ff5fae);
  --ls-rim: linear-gradient(135deg in oklch, var(--ls-a), var(--ls-b));
  --ls-glow: -5px -4px 16px -5px var(--ls-a), 5px 4px 16px -5px var(--ls-b);
  --ls-heart: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='-52 -48 104 92'%3E%3Cpath fill='%23fff' d='M0 42C-24 24-50 6-50-18C-50-36-37-46-24-46C-12-46-4-39 0-28C4-39 12-46 24-46C37-46 50-36 50-18C50 6 24 24 0 42Z'/%3E%3C/svg%3E") center / contain no-repeat;
}
html.lv-no-glow :is(.LewdelleSettings-toolbarButton, .LewdelleSettings-popout) { --ls-glow: 0 0 transparent; }

.LewdelleSettings-toolbarButton {
  background: none; border: none; cursor: pointer; padding: 0 4px; -webkit-app-region: no-drag;
  color: var(--interactive-normal, rgba(255,255,255,0.7));
  transition: color 120ms ease;
}
.LewdelleSettings-toolbarButton:hover { color: var(--interactive-active, #fff); }
.LewdelleSettings-toolbarButton.active { color: var(--ls-b); }

.LewdelleSettings-popout {
  -webkit-app-region: no-drag;
  position: fixed;
  z-index: 1002;
  font-family: var(--font-primary);
  border-radius: 3px 24px;
  box-shadow: 0 12px 32px rgba(0,0,0,0.5), var(--ls-glow);
  animation: LewdelleSettings-in 140ms cubic-bezier(0.2, 0.7, 0.3, 1);
}
.LewdelleSettings-popout::after {
  content: ""; position: absolute; inset: 0; padding: 1px; pointer-events: none;
  border-radius: inherit; background: var(--ls-rim);
  mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  mask-composite: exclude;
}
@keyframes LewdelleSettings-in {
  from { opacity: 0; transform: translateY(-6px); }
  to   { opacity: 1; transform: translateY(0); }
}

/* Feste Farben, weil das Theme Discords Flächenvariablen fast durchsichtig macht. */
.LewdelleSettings-panel {
  width: 340px; max-height: 70vh; overflow-y: auto;
  box-sizing: border-box;
  padding: 14px 16px 18px;
  border-radius: inherit;
  background: #181422;
  color: #f8f4fb;
  font-size: 13px;
}
.LewdelleSettings-panel button:focus-visible, .LewdelleSettings-panel input:focus-visible {
  outline: 2px solid #f8f4fb; outline-offset: 2px;
}
.LewdelleSettings-panel::-webkit-scrollbar { width: 8px; }
.LewdelleSettings-panel::-webkit-scrollbar-track { margin: 18px 0; }
.LewdelleSettings-panel::-webkit-scrollbar-thumb {
  background: #383047; border-radius: 1px 5px;
}

.LewdelleSettings-header {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 12px; padding-bottom: 10px;
  border-bottom: 2px solid transparent;
  border-image: var(--ls-rim) 1;
}
.LewdelleSettings-title { font-size: 17px; font-weight: 600; }

.LewdelleSettings-headerButton, .LewdelleSettings-preset {
  height: 28px; padding: 0 12px; font-size: 12px; font-weight: 600; cursor: pointer;
  border-radius: 2px 12px; border: 1px solid #8e82a8;
  background: #262033; color: #f8f4fb;
  transition: border-radius 250ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 200ms ease;
}
.LewdelleSettings-headerButton:hover, .LewdelleSettings-preset:hover {
  border-radius: 12px 2px; border-color: transparent;
  background: linear-gradient(#262033, #262033) padding-box, var(--ls-rim) border-box;
  box-shadow: var(--ls-glow);
}
.LewdelleSettings-headerButton:active, .LewdelleSettings-preset:active {
  background: linear-gradient(#3b3150, #3b3150) padding-box, var(--ls-rim) border-box;
}

.LewdelleSettings-warning {
  display: flex; gap: 10px; align-items: flex-start;
  margin-bottom: 12px; padding: 9px 11px; border-radius: 2px 14px;
  background: #262033; border: 1px solid #f0bc5e;
  color: #f8f4fb; font-size: 12px; line-height: 1.45;
}
.LewdelleSettings-warning::before {
  content: "!"; flex: none; width: 18px; height: 18px; border-radius: 1px 7px;
  display: grid; place-items: center; font-weight: 700; background: #f0bc5e; color: #170712;
}

.LewdelleSettings-sectionLabel {
  margin: 18px 0 8px; font-size: 11px; font-weight: 600; letter-spacing: 0.05em;
  text-transform: uppercase; white-space: nowrap; color: #cbc2da;
}
.LewdelleSettings-sectionLabel:first-of-type { margin-top: 4px; }

.LewdelleSettings-toggles { display: flex; flex-direction: column; gap: 4px; }
.LewdelleSettings-toggle {
  display: flex; align-items: center; gap: 12px;
  width: 100%; padding: 7px 9px; cursor: pointer; text-align: left;
  border-radius: 2px 14px; border: 1px solid transparent;
  background: transparent; color: inherit;
  transition: background-color 120ms ease, box-shadow 200ms ease;
}
.LewdelleSettings-toggle:hover { background: #262033; box-shadow: var(--ls-glow); }
.LewdelleSettings-toggle.active { border-color: #383047; }
.LewdelleSettings-dot {
  order: 1; margin-left: auto; position: relative; flex: none;
  box-sizing: border-box; width: 40px; height: 22px;
  border-radius: 2px 10px; border: 1px solid #8e82a8; background: #08060d;
}
.LewdelleSettings-dot::after {
  content: ""; position: absolute; box-sizing: border-box; top: 3px; left: 3px;
  width: 14px; height: 14px; border-radius: 1px 6px; border: 2px solid #cbc2da;
  transition: left 250ms cubic-bezier(0.22, 1, 0.36, 1);
}
.LewdelleSettings-toggle.active .LewdelleSettings-dot {
  border-color: transparent;
  background: linear-gradient(#262033, #262033) padding-box, var(--ls-rim) border-box;
  box-shadow: var(--ls-glow);
}
.LewdelleSettings-toggle.active .LewdelleSettings-dot::after {
  left: 21px; border-color: var(--ls-b); background: var(--ls-b);
}
.LewdelleSettings-toggleLabel { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.LewdelleSettings-toggleName { font-size: 13px; }
.LewdelleSettings-toggleHint { font-size: 11px; line-height: 1.35; color: #cbc2da; }

.LewdelleSettings-presets { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px; }

.LewdelleSettings-color { margin-bottom: 14px; }
.LewdelleSettings-swatches { display: flex; gap: 8px; margin: 8px 0 6px; }
.LewdelleSettings-favRow {
  margin-top: 8px; padding-top: 8px; border-top: 1px dashed #383047;
}
.LewdelleSettings-swatch {
  width: 22px; height: 22px; padding: 0; cursor: pointer;
  border-radius: 1px 9px; border: 1px solid rgba(255,255,255,0.3);
  transition: transform 120ms ease, border-radius 250ms cubic-bezier(0.22, 1, 0.36, 1);
}
.LewdelleSettings-swatch:hover { transform: scale(1.12); border-radius: 9px 1px; }
.LewdelleSettings-swatch.active { outline: 2px solid #f8f4fb; outline-offset: 2px; }
.LewdelleSettings-preview {
  width: 16px; height: 16px; margin-left: auto; border-radius: 1px 6px;
  border: 1px solid rgba(255,255,255,0.3);
}

.LewdelleSettings-colorRow { display: flex; align-items: center; gap: 6px; margin-top: 6px; }
.LewdelleSettings-colorRow .LewdelleSettings-hex { flex: 1; min-width: 0; margin-top: 0; }

.LewdelleSettings-picker, .LewdelleSettings-favAdd {
  width: 30px; height: 30px; flex: none; cursor: pointer;
  border: 1px solid #8e82a8; border-radius: 2px 11px;
}
.LewdelleSettings-picker { padding: 0; background: none; }
.LewdelleSettings-picker::-webkit-color-swatch-wrapper { padding: 2px; }
.LewdelleSettings-picker::-webkit-color-swatch { border: none; border-radius: 1px 8px; }
.LewdelleSettings-picker:hover { box-shadow: var(--ls-glow); }

.LewdelleSettings-favAdd {
  background: #262033; color: #cbc2da; font-size: 14px; line-height: 1;
}
.LewdelleSettings-favAdd:hover:not(:disabled) { color: #f8f4fb; box-shadow: var(--ls-glow); }
.LewdelleSettings-favAdd.active { color: #f0bc5e; }
.LewdelleSettings-favAdd:disabled { cursor: default; border-style: dashed; background: none; }

.LewdelleSettings-hex, .LewdelleSettings-text {
  width: 100%; height: 32px; padding: 0 12px; box-sizing: border-box;
  border-radius: 2px 12px; border: 1px solid #8e82a8;
  background: #08060d; color: #f8f4fb;
  font-size: 12px; font-family: var(--font-code, monospace);
}
.LewdelleSettings-hex::placeholder, .LewdelleSettings-text::placeholder { color: #cbc2da; }
.LewdelleSettings-hex:is(:hover, :focus), .LewdelleSettings-text:is(:hover, :focus) {
  border-color: transparent;
  background: linear-gradient(#08060d, #08060d) padding-box, var(--ls-rim) border-box;
  box-shadow: var(--ls-glow);
}
.LewdelleSettings-hex.invalid { border-color: #ff9098; background: #08060d; box-shadow: none; }

.LewdelleSettings-slider { margin-bottom: 12px; }
.LewdelleSettings-notes { margin-top: 6px; }
.LewdelleSettings-sliderHead {
  display: flex; align-items: center; gap: 8px; margin-bottom: 5px;
}
.LewdelleSettings-value {
  margin-left: auto; font-variant-numeric: tabular-nums; color: #cbc2da; font-size: 12px;
}
.LewdelleSettings-reset {
  width: 20px; height: 20px; padding: 0; cursor: pointer; font-size: 13px;
  display: inline-flex; align-items: center; justify-content: center;
  border: none; border-radius: 1px 7px; background: transparent; color: #cbc2da;
}
.LewdelleSettings-reset:hover { color: #f8f4fb; background: #262033; }

.LewdelleSettings-range {
  width: 100%; height: 22px; margin: 0; cursor: pointer;
  -webkit-appearance: none; appearance: none; background: none;
}
.LewdelleSettings-range::-webkit-slider-runnable-track {
  height: 6px; border-radius: 1px 5px;
  background: var(--ls-rim) 0 / calc(10px + (100% - 20px) * var(--ls-fill)) 100% no-repeat #383047;
}
.LewdelleSettings-range::-webkit-slider-thumb {
  -webkit-appearance: none; appearance: none;
  width: 20px; height: 18px; margin-top: -6px; cursor: pointer;
  background: var(--ls-heart);
}
html:not(.lv-no-glow) .LewdelleSettings-range:hover::-webkit-slider-thumb {
  filter: drop-shadow(-3px -2px 4px var(--ls-a)) drop-shadow(3px 2px 4px var(--ls-b));
}
html.lv-no-hearts .LewdelleSettings-range::-webkit-slider-thumb {
  width: 16px; height: 16px; margin-top: -5px; border-radius: 1px 7px; background: #fff;
}

/* Immer dunkel, weil das Theme das Fenster auch in Discords hellem Modus dunkel färbt. */
.bd-changelog-modal:has(.LewdelleSettings-noteVersion) {
  --text-default: #f8f4fb; --text-strong: #f8f4fb; --text-muted: #cbc2da;
  --interactive-text-default: #cbc2da; --interactive-text-hover: #f8f4fb;
  --scrollbar-thin-thumb: #383047; --scrollbar-thin-track: transparent;
  background-color: #181422; border-color: #383047; border-radius: 3px 28px; color: #f8f4fb;
}
.bd-changelog-modal h1.bd-changelog-title:has(> .LewdelleSettings-noteVersion) {
  margin-top: 30px; padding-bottom: 6px;
  border-bottom: 2px solid transparent;
  border-image: linear-gradient(90deg, var(--glow-blue, #5fe6f2), var(--glow-pink, #ff5fae)) 1;
}
.bd-changelog-modal h1.bd-changelog-title.bd-changelog-first:has(> .LewdelleSettings-noteVersion) { margin-top: 4px; }
.bd-changelog-modal h1.bd-changelog-title:has(> .LewdelleSettings-noteGroup) { margin-top: 14px; }
.bd-changelog-modal h1.bd-changelog-title:has(> span[class^="LewdelleSettings-note"])::after { display: none; }
.bd-changelog-modal h1:has(> .LewdelleSettings-noteVersion) + ul { display: none; }
.bd-changelog-modal h1:has(> .LewdelleSettings-noteGroup) + ul { margin: 8px 0 0 24px; }
.bd-changelog-modal .bd-modal-content h1:has(> .LewdelleSettings-noteGroup) + ul li { color: #cbc2da; }
.bd-changelog-modal .bd-modal-content h1:has(> .LewdelleSettings-noteGroup) + ul li::before { background-color: #cbc2da; }
.LewdelleSettings-noteVersion { color: #f8f4fb; font-size: 17px; text-transform: none; }
.LewdelleSettings-noteGroup {
  display: flex; align-items: center; gap: 8px; font-size: 14px; text-transform: none;
}
.bd-changelog-progress > .LewdelleSettings-noteGroup { color: #5fe6f2; }
.bd-changelog-added > .LewdelleSettings-noteGroup { color: #ff5fae; }
.bd-changelog-improved > .LewdelleSettings-noteGroup { color: #b9a0ff; }
.bd-changelog-fixed > .LewdelleSettings-noteGroup { color: #7fe0a8; }
`;
  }

  const THEME_UPDATE_URL = 'https://raw.githubusercontent.com/Lewdelle/Lewdelle-Theme/main/Lewdelle.theme.css';
  const UPDATE_VERZOEGERUNG = 8000;

  let updateTimer = null;

  function versionAus(text) {
    return /@version\s+([0-9][0-9A-Za-z.\-+]*)/.exec(String(text).slice(0, 2000))?.[1] ?? null;
  }

  function istNeuer(fern, lokal) {
    const teile = v => String(v ?? '').split('.').map(n => parseInt(n, 10) || 0);
    const a = teile(fern);
    const b = teile(lokal);
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
      const x = a[i] ?? 0;
      const y = b[i] ?? 0;
      if (x !== y) return x > y;
    }
    return false;
  }

  async function ladeDatei(url) {
    // Cache-Buster, GitHub liefert sonst minutenlang die alte Fassung.
    const trenner = url.includes('?') ? '&' : '?';
    const antwort = await BdApi.Net.fetch(url + trenner + 't=' + Date.now(),
      { headers: { 'Cache-Control': 'no-cache' } });
    if (!antwort.ok) throw new Error('HTTP ' + antwort.status);

    const text = await antwort.text();

    // Eine falsche URL liefert eine HTML-Seite mit Status 200, die das Addon überschriebe.
    if (text.length < 200 || !versionAus(text)) {
      throw new Error('Antwort sieht nicht nach einer Addon-Datei aus');
    }
    return text;
  }

  // Callback-Form, das fs im Renderer hat kein promises.
  function schreibeAddon(ordner, dateiname, inhalt) {
    const fs = require('fs');
    const path = require('path');
    const ziel = path.join(ordner, dateiname);
    return new Promise((erfuellen, ablehnen) => {
      fs.writeFile(ziel, inhalt, 'utf8', fehler => fehler ? ablehnen(fehler) : erfuellen());
    });
  }

  function updateZiele() {
    const ziele = [{
      bezeichnung: meta.name,
      url: meta.updateUrl,
      version: meta.version,
      ordner: BdApi.Plugins.folder,
      datei: meta.filename
    }];

    const theme = BdApi.Themes.getAll?.().find(t => t.name === THEME_NAME);
    if (theme) {
      ziele.push({
        bezeichnung: THEME_NAME + ' (Theme)',
        url: THEME_UPDATE_URL,
        version: theme.version,
        ordner: BdApi.Themes.folder,
        datei: theme.filename
      });
    }
    return ziele;
  }

  async function pruefeAufUpdates({ leise = true } = {}) {
    let gefunden = 0;

    for (const ziel of updateZiele()) {
      if (!ziel.url || !ziel.datei) continue;

      let inhalt;
      try {
        inhalt = await ladeDatei(ziel.url);
      } catch (e) {
        console.warn('[LewdelleSettings] Update check for ' + ziel.bezeichnung + ' failed:', e.message);
        continue;
      }

      const fern = versionAus(inhalt);
      if (!istNeuer(fern, ziel.version)) continue;

      gefunden++;
      UI.showNotice(ziel.bezeichnung + ' ' + fern + ' is available (installed: ' + ziel.version + ').', {
        type: 'info',
        buttons: [{
          label: 'Update',
          onClick: async (schliessen) => {
            try {
              await schreibeAddon(ziel.ordner, ziel.datei, inhalt);
              schliessen?.();
              UI.showToast(ziel.bezeichnung + ' updated to ' + fern + '.', { type: 'success' });
            } catch (e) {
              console.error('[LewdelleSettings] Update failed:', e);
              UI.showToast('Update failed - see console.', { type: 'error' });
            }
          }
        }]
      });
    }

    if (!gefunden && !leise) UI.showToast('Everything is up to date.', { type: 'success' });
    return gefunden;
  }

  // Das Theme bringt seine Einträge im Dateikopf selbst mit, so passen sie immer zur Version.
  function themePatchNotes() {
    const block = /\/\* Patch notes\r?\n([\s\S]*?)\*\//.exec(Themes.get(THEME_NAME)?.css ?? '')?.[1] ?? '';
    const notes = [];
    for (const line of block.split(/\r?\n/).map(l => l.trim()).filter(Boolean)) {
      if (line.startsWith('- ')) notes.at(-1)?.items.push(line.slice(2));
      else notes.push({ version: line, items: [] });
    }
    return notes;
  }

  const noteIcon = d => jsx('svg', {
    width: 16, height: 16, viewBox: '0 0 24 24', 'aria-hidden': true,
    fill: 'none', stroke: 'currentColor', strokeWidth: 2,
    strokeLinecap: 'round', strokeLinejoin: 'round',
    children: jsx('path', { d }),
  });

  function showPatchNotes(themeNotes = themePatchNotes(), pluginNotes = PATCH_NOTES) {
    const sections = name => ({ version, items }) => {
      const groups = NOTE_GROUPS
        .map(({ prefix, label, type, icon }) => ({
          title: jsx('span', { className: 'LewdelleSettings-noteGroup' }, noteIcon(icon), label),
          type,
          items: items.filter(i => i.startsWith(prefix)).map(i => i.slice(prefix.length)),
        }))
        .filter(s => s.items.length);
      // BetterDiscord kennt nur Überschrift mit Liste, die Version bekommt deshalb eine leere.
      const heading = jsx('span', { className: 'LewdelleSettings-noteVersion' }, `${name} ${version}`);
      return groups.length ? [{ title: heading, type: 'improved', items: [] }, ...groups] : [];
    };
    UI.showChangelogModal({
      title: 'Patch notes',
      subtitle: 'Lewdelle Theme and Lewdelle Settings',
      changes: [...themeNotes.flatMap(sections(THEME_NAME)), ...pluginNotes.flatMap(sections(meta.name))],
    });
  }

  function checkPatchNotes() {
    const now = { plugin: meta.version, theme: Themes.get(THEME_NAME)?.version ?? null };
    const seen = Data.load(meta.slug, 'patchNotesSeen');
    if (seen?.plugin === now.plugin && seen.theme === now.theme) return;
    Data.save(meta.slug, 'patchNotesSeen', now);

    const usedBefore = seen || Data.load(meta.slug, 'settings');
    if (!usedBefore) return;
    const unseen = (notes, last) => seen
      ? (last ? notes.filter(n => istNeuer(n.version, last)) : [])
      : notes.slice(0, 1);
    const theme = unseen(themePatchNotes(), seen?.theme);
    const plugin = unseen(PATCH_NOTES, seen?.plugin);
    if (theme.length || plugin.length) showPatchNotes(theme, plugin);
  }

  function forceRerenderToolbar() {
    const selector = constants.toolbarClasses?.toolbar;
    if (!selector) return;
    const el = document.querySelector('.' + selector);
    if (!el) return;
    const instance = BdApi.ReactUtils.getOwnerInstance(el, { filter: i => i?.forceUpdate });
    instance?.forceUpdate?.();
  }

  let watchTimer = null;
  let active = false;
  let conflict = null;
  let closeConflictNotice = null;

  function findConflict() {
    if (BdApi.Plugins.isEnabled(OLD_PLUGIN_NAME)) return 'plugin';
    if (!Themes.isEnabled(OLD_THEME_NAME)) return null;
    return Themes.isEnabled(THEME_NAME) ? 'bothThemes' : 'oldTheme';
  }

  function showConflictNotice(kind) {
    const notices = {
      plugin: ['Lewdelle Settings is waiting: the old LovelaceSettings plugin is still enabled.',
        'Disable LovelaceSettings', () => BdApi.Plugins.disable(OLD_PLUGIN_NAME)],
      bothThemes: ['The old Lovelace theme is still enabled next to Lewdelle Theme.',
        'Disable Lovelace', () => Themes.disable(OLD_THEME_NAME)],
      oldTheme: ['Lovelace is now Lewdelle Theme. Lewdelle Settings only works with the new theme: install and enable it, then disable Lovelace.',
        'Get Lewdelle Theme', () => window.open('https://github.com/Lewdelle/Lewdelle-Theme')],
    };
    const [text, label, action] = notices[kind];
    return UI.showNotice(text, {
      type: 'warning',
      buttons: [{ label, onClick: () => { action(); checkConflict(); } }],
    });
  }

  function checkConflict() {
    const found = findConflict();

    // Zwei Settings-Plugins schreiben dieselben Variablen und Klassen, deshalb ruht das neue.
    if (found === 'plugin' && active) deactivate();
    if (found !== 'plugin' && !active) activate();

    if (found === conflict) return;
    closeConflictNotice?.();
    conflict = found;
    closeConflictNotice = found ? showConflictNotice(found) : null;
  }

  function start() {
    updateTimer = setTimeout(() => { pruefeAufUpdates(); }, UPDATE_VERZOEGERUNG);
    checkConflict();
    watchTimer = setInterval(() => {
      checkConflict();
      if (active) checkPatchNotes();
    }, 3000);
  }

  function activate() {
    active = true;
    try {
      constants.toolbarClasses = Webpack.getModule(m => m.title && m.toolbar && m.iconWrapper) || {};

      constants.Tooltip = Webpack.getModule(
        Webpack.Filters.byStrings('this.renderTooltip()]'), { searchExports: true }) || null;

      DOM.addStyle(meta.slug + '-ui', panelCSS());
      applySettings(loadSettings());
      startRootObserver();
      startPanelObserver();

      const filter = module => module?.Icon && module.Title && module.toString().includes('section');
      const HeaderBarModule = Webpack.getModule(m => Object.values(m).some(filter));
      if (!HeaderBarModule) throw new Error('Cannot find toolbar module');
      const headerBarKey = Object.keys(HeaderBarModule).find(key => filter(HeaderBarModule[key]));
      if (!headerBarKey) throw new Error('Cannot find toolbar module key');

      Patcher.before(meta.slug, HeaderBarModule, headerBarKey, (_, args) => {
        if (Array.isArray(args[0]?.toolbar?.props?.children) &&
            !args[0].toolbar.props.children.some?.(e => e?.key === meta.slug)) {
          args[0].toolbar.props.children.splice(-2, 0,
            jsx(PopoutComponent, { key: meta.slug }));
        }
      });

      forceRerenderToolbar();
    } catch (e) {
      console.error('%c[LewdelleSettings] %cCould not start.', 'color:#ff5abe;font-weight:bold', '', e);
      UI.showToast('Lewdelle Settings could not start - see console.', { type: 'error' });
    }
  }

  function stop() {
    clearTimeout(updateTimer);
    updateTimer = null;
    clearInterval(watchTimer);
    watchTimer = null;
    closeConflictNotice?.();
    closeConflictNotice = null;
    conflict = null;
    if (active) deactivate();
  }

  function deactivate() {
    active = false;
    Patcher.unpatchAll(meta.slug);
    DOM.removeStyle(STYLE_ID);
    DOM.removeStyle(meta.slug + '-ui');
    stopRootObserver();
    stopPanelObserver();
    currentSettings = null;
    clearRootClasses();
    forceRerenderToolbar();
  }

  return { start, stop };
};
