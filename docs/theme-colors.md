# NZBStreamer - Theme-Farben

Farbpalette des aktuellen dunklen Gold-Themes. Es ist dieselbe neutrale
Grau-Palette mit demselben Gold wie im Nimbus-Panel und im StreamNet-Admin-Panel.
Quelle: die zentralen CSS-Variablen in [admin/styles.css](../admin/styles.css).
Diese Datei ist eine Referenz, kein automatisch geladenes Stylesheet.

## Hauptfarben

| Verwendung | CSS-Variable | Farbwert |
|---|---|---|
| Hauptakzent / Gold | `--accent`, `--theme-primary` | `#e5a209` |
| Hellerer Akzent | `--accent-strong` | `#ebb55a` |
| Seitenhintergrund | `--bg-body`, `--theme-background` | `#141414` |
| Karten / Panels | `--bg-card`, `--bg-panel`, `--theme-surface` | `#1f1f1f` |
| Eingabefelder / dunkle Innenflaechen | `--bg-input` | `#141414` |
| Dezenter Primaer-Container | `--theme-primary-container` | `#1f1f1f` |
| Erhoehte Flaechen / sekundaere Container | `--surface-raised`, `--theme-secondary`, `--theme-secondary-container` | `#292929` |
| Hover-Flaechen | `--surface-hover` | `#303030` |

`--theme-surface-variant` entspricht ebenfalls `#1f1f1f`.
`--theme-on-background` ist im aktuellen Theme Gold (`#e5a209`), nicht die
allgemeine Fliesstextfarbe.

## Textfarben

| Verwendung | CSS-Variable | Farbwert |
|---|---|---|
| Primaerer Text | `--text-primary`, `--theme-on-surface` | `#f5f5f5` |
| Sekundaerer Text | `--text-secondary` | `#d4d4d4` |
| Hinweise / zurueckhaltender Text | `--text-muted` | `#a3a3a3` |
| Hervorgehobene Werte / aktiver Seitentitel | `--accent` | `#e5a209` |

## Gold-Abstufungen

Die Variablenfamilien `--cffy-theme-primary-*` und `--cffy-theme-accent-*`
verwenden dieselben Farben.

| Stufe | Primary-Variable | Accent-Variable | Farbwert |
|---|---|---|---|
| Basis | `--cffy-theme-primary-a0` | `--cffy-theme-accent-a0` | `#e5a209` |
| 10 | `--cffy-theme-primary-a10` | `--cffy-theme-accent-a10` | `#e8ac3e` |
| 20 | `--cffy-theme-primary-a20` | `--cffy-theme-accent-a20` | `#ebb55a` |
| 30 | `--cffy-theme-primary-a30` | `--cffy-theme-accent-a30` | `#eebf72` |
| 40 | `--cffy-theme-primary-a40` | `--cffy-theme-accent-a40` | `#f1c888` |
| 50 | `--cffy-theme-primary-a50` | `--cffy-theme-accent-a50` | `#f3d29d` |

## Rahmen, transparente Akzente und Schatten

Die Prozentwerte beschreiben die Deckkraft. Das sichtbare Ergebnis haengt
vom darunterliegenden Hintergrund ab.

| Verwendung | CSS-Variable | Farbwert |
|---|---|---|
| Dezenter Rahmen | `--border-soft`, `--theme-outline` | `#3a3a3a` |
| Staerkerer Rahmen | `--border-strong` | `rgba(255, 255, 255, 0.16)` - Weiss, 16 % |
| Goldene Akzentlinie | `--line-strong` | `rgba(229, 162, 9, 0.45)` - Gold, 45 % |
| Goldene Hintergrundtoenung | `--accent-soft` | `rgba(229, 162, 9, 0.12)` - Gold, 12 % |
| Weicher Schatten | `--shadow-soft` | `0 2px 10px rgba(0, 0, 0, 0.25)` |

### Verlaeufe

Nur der Haupt-Knopf hat einen Verlauf. Karten, Seitenhintergrund und Logos
haben keinen Schein und keine Farbverlaeufe; `--bg-overlay` ist `none`.

```css
--accent-gradient: linear-gradient(135deg, #e5a209, #f4bd3f);
```

## Statusfarben

| Status | Basis (`a0`) | Mittel (`a10`) | Hell (`a20`) |
|---|---|---|---|
| Erfolg / Success | `#22c55e` | `#22c55e` | `#4ade80` |
| Warnung / Warning | `#f0b01a` | `#f4bd3f` | `#f7d18d` |
| Fehler / Danger | `#ef4444` | `#ef4444` | `#f87171` |
| Information / Info | `#38bdf8` | `#38bdf8` | `#7dd3fc` |

Die vollstaendigen Variablennamen lauten beispielsweise
`--cffy-theme-success-a0`, `--cffy-theme-warning-a10`,
`--cffy-theme-danger-a20` und `--cffy-theme-info-a10`.

Die kurzen semantischen Variablen verwenden jeweils die mittlere Stufe:

```css
--success: var(--cffy-theme-success-a10); /* #22c55e */
--warning: var(--cffy-theme-warning-a10); /* #f4bd3f */
--danger: var(--cffy-theme-danger-a10);   /* #ef4444 */
```

Die Dashboard-Badges fuer `Completed` verwenden als komponentenspezifische
Abweichung ein gedaempftes Gruen:

- Text: `#8ed6a3`
- Rahmen: `rgba(142, 214, 163, 0.3)`
- Hintergrund: `rgba(142, 214, 163, 0.08)`

## Weitere neutrale Palette

| Variable | Aufgeloester Wert |
|---|---|
| `--cffy-theme-light-a0` | `#ffffff` |
| `--cffy-theme-dark-a0` | `#141414` |
| `--cffy-theme-surface-a0` | `#141414` |
| `--cffy-theme-surface-a10` | `#1f1f1f` |
| `--cffy-theme-surface-a20` | `#292929` |
| `--cffy-theme-surface-a30` | `#3a3a3a` |
| `--cffy-theme-surface-a40` | `#4a4a4a` |
| `--cffy-theme-surface-a50` | `#6b6b6b` |
| `--cffy-theme-surface-tonal-a0` | `#1f1f1f` |
| `--cffy-theme-surface-tonal-a10` | `#292929` |
| `--cffy-theme-surface-tonal-a20` | `#292929` |
| `--cffy-theme-surface-tonal-a30` | `#3a3a3a` |
| `--cffy-theme-surface-tonal-a40` | `#6b6b6b` |
| `--cffy-theme-surface-tonal-a50` | `#858585` |

## Verwendung im UI

- **Gold:** aktive Navigation, Seitentitel hinter `/`, Icons, wichtige Werte,
  Toggle-Aktivzustand und dezente Akzentlinien.
- **Fast Weiss:** gut lesbare Haupttexte.
- **Grau:** Beschreibungen, Metadaten und untergeordnete Hinweise.
- **Neutrale dunkle Flaechen:** Abstufung zwischen Seite, Karten und Eingabefeldern.
- **Gruen, Orange und Rot:** semantische Statusmeldungen statt rein dekorativer
  Hervorhebung.

Bei neuen Komponenten moeglichst die semantischen Variablen wie `--accent`,
`--text-primary` und `--bg-input` verwenden, statt Farbwerte erneut fest
einzutragen.

Diese Referenz beschreibt die zentrale Palette und die genannten Dashboard-
Abweichungen. Das bestehende Stylesheet enthaelt daneben komponentenspezifische
und aeltere Farbdeklarationen; die Datei ist kein Inventar jeder einzelnen
CSS-Farbverwendung.
