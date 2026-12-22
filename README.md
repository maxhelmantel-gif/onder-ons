# Onder Ons

Buurtplatform voor bewoners van studentenflat De Delft. Je zet je licht aan, en buren zien dat je openstaat voor koffie, eten of een praatje. Dit is een prototype: een statische site zonder server.

**Alle bewoners en berichten zijn verzonnen.** De kamernummers (101 tot en met 430) volgen de echte nummering, wie er woont niet. Wat je zelf invult blijft in je eigen browser. Een bewonersinitiatief, geen officieel kanaal van de verhuurder.

Democode: `DELFT2024`

## Draaien

```bash
npm install
npm run dev
```

Verder: `npm run build`, `npm run lint` en `npm test`. Elke push naar `main` rolt uit naar GitHub Pages.

## Waar staat wat

| Bestand | Wat |
|---|---|
| `src/data/building.ts` | Indeling van het gebouw. Klopt een aantal niet, pas het hier aan. |
| `src/data/store.ts` | De enige toegang tot data. Een echte backend komt hierachter. |
| `src/data/demo.ts` | Verzonnen bewoners en berichten. |
| `src/lib/i18n.ts` | Alle teksten, Nederlands en Engels. |
| `src/three/` | Het 3D-gebouw met eigen shaders. Volledig in code gemaakt, zonder kaart- of fotomateriaal. |
| `src/components/FloorPlan.tsx` | De plattegrond per verdieping. |
| `public/logo.svg` | Het logo: twee buren achter één rond raam, bij één brandt het licht. Idee uit fal.ai, strak nagetekend. |

Statussen gaan vanzelf uit en uitnodigingen verdwijnen twee uur na de start. De confetti-ring van een nieuwe bewoner verdwijnt na 30 dagen. De demobewoners worden bij een later bezoek opnieuw klaargezet, zodat het huis niet leeg is.

Letters: Zen Maru Gothic voor titels (rond, maar rustig) en Noto Sans voor tekst.
