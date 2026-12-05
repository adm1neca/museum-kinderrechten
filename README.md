# Museum Kinderrechten

Een virtueel museum voor een kinderrechtenproject. Je loopt in de browser door een klassieke schilderijenzaal en bekijkt de kunstwerken. Elk werk hoort bij een artikel uit het VN-Kinderrechtenverdrag.

- **Bekijken:** de website, of het bestand `dist/index.html`. Het draait in elke moderne browser, ook op telefoon en tablet, zonder installatie.
- **Rondkijken en lopen:**
  - sleep om rond te kijken, en loop met W A S D of de pijltjes;
  - klik op de vloer om erheen te lopen, en klik op een werk om het van dichtbij te bekijken (Esc of **Terug naar de zaal** brengt je terug);
  - rechts staat de lijst met alle werken, met **Vorige** en **Volgende**.
- **Directe link naar één werk of zaal:** zet `#` en de id achter het adres, bijvoorbeeld `…/#iedereen-telt` of `…/#rode-kamer`.
- De werken zijn nu **voorbeeldwerken**. Vervang ze door werk van de kinderen; hoe, staat hieronder.

## Het museum aanpassen: `museum.json`

Alles wat in het museum staat, staat in één bestand: `museum.json`. Je hoeft geen code te veranderen. Pas het bestand aan (op GitHub kan dat met het potloodje) en de website wordt opnieuw gebouwd. Klopt er iets niet, dan stopt de bouw met een Nederlandse foutmelding die zegt welk onderdeel het is, bijvoorbeeld `Kunstwerk "naar-school": hangt buiten de wand`.

Maten zijn in **meters**. Het grondplan is een raster:
- **x** loopt van west naar oost;
- **z** loopt van noord naar zuid (noord is boven op de plattegrond).

### Een werk van een leerling ophangen

1. Zet de afbeelding in de map `art/`, bijvoorbeeld `art/noor-vlieger.jpg`. JPG, PNG en WebP mogen.
   - Houd de foto liefst onder 2 MB; 2000 pixels breed is ruim genoeg.
   - Alle afbeeldingen samen moeten onder ongeveer 14 MB blijven.
2. Zoek in `museum.json` het werk op en zet het pad bij `image`:
   ```json
   "image": "art/noor-vlieger.jpg",
   ```
   Met `"image": null` toont het museum weer de voorbeeldtekening (`style`).
3. Pas eventueel `title`, `text`, `article` en `articleName` aan.

De verhouding van de afbeelding blijft altijd goed: het werk past binnen `width` × `height`, en de gouden lijst sluit precies om de afbeelding.

### Een werk verplaatsen

Een werk hangt aan een **wand van een zaal** of aan een **kant van een object** (bijvoorbeeld een tussenwand):

```json
"room": "grote-zaal", "wall": "north", "along": 4.5, "centerHeight": 1.8,
```
of
```json
"room": "grote-zaal", "object": "partition-west", "side": "east", "along": 3.0, "centerHeight": 1.8,
```

- `wall` of `side`: `north`, `south`, `east` of `west`.
- `along`: de afstand in meters vanaf het **linkereinde** van die wand (zoals je ervoor staat) tot het midden van het werk.
- `centerHeight`: de hoogte van het midden van het werk. Met 1,8 m blijft de lijst boven de houten lambrisering (die is 1 m hoog).
- `width` en `height`: de maat van het werk zonder lijst.

De bouw controleert onder andere dat:
- het werk op de wand past;
- de lijst niet in de houten lambrisering (tot 1 m) of tegen de kroonlijst onder het plafond komt: onderkant van het werk min de lijst minstens 1,02 m, bovenkant plus de lijst hooguit 0,35 m onder het plafond;
- het niet over een ander werk of een deuropening hangt;
- je er nog voor kunt staan.

### Een werk toevoegen of weghalen

- **Toevoegen:** kopieer een blok in `artworks`, geef het een nieuwe, unieke `id` (kleine letters en streepjes, bijvoorbeeld `noor-vlieger`), en zet het op een vrije plek.
- **Weghalen:** verwijder het blok.

De lijst rechts in beeld en de welkomsttekst passen zich vanzelf aan.

### Zalen, deuren en objecten

- **`rooms`:** elke zaal is een rechthoek.
  - `x` en `z` geven de grenzen, bijvoorbeeld `"x": [14, 18]`; `height` is de hoogte van het plafond.
  - `walls` is `damask-groen` of `damask-rood`, en `floor` is `parquet`.
  - Zalen mogen elkaar raken maar niet overlappen.
- **`doorways`:** een opening tussen twee zalen die een wand delen.
  - `at` is de plek van het midden van de opening langs die gedeelde wand; daarnaast een `width` en een `height`.
- **`objects`:** dingen in een zaal waar je niet doorheen loopt, met de grenzen `x` en `z` en een `height`. Soorten (`type`):
  - `tussenwand` (vrijstaande wand, waar ook werken aan kunnen hangen);
  - `bank`;
  - `reling` (het lage hekje voor een werk);
  - `sokkel` (met de marmeren vaas).
- **`start`:** waar bezoekers binnenkomen en welke kant ze op kijken (`facing`).
- **`feature`:** de id van het pronkstuk; dat werk krijgt een donkergroen paneel en een bredere lijst.
- **`wallTexts`:** de tekstborden aan de wand, met `lines` als regels tekst.

## Kinderen en privacy

De site is openbaar: iedereen met de link kan hem zien, en zoekmachines kunnen hem vinden. Gebruik bij echte werken:
- hooguit een voornaam of initialen;
- geen foto's van de kinderen zelf;
- alleen werk waarvoor je toestemming van de ouders hebt;
- de regels van de school.

## Voor ontwikkelaars

- `npm run verify` draait de tests en bouwt naar `dist/index.html` (één bestand, alle afbeeldingen ingebakken).
- Voor ontwikkelen: open `index.html` via een lokale webserver.
- Regels voor codeer-agents staan in `AGENTS.md`, en de taken in `factory/tasks/`.
