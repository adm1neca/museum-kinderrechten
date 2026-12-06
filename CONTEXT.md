# CONTEXT.md

The museum's glossary. Use these terms (Dutch content words as they appear in `museum.json`) in code, tests, task texts and messages. Decisions with a trade-off are in `docs/adr/`.

| Term | Meaning |
|---|---|
| Museum | The whole walkable exhibition, described entirely by `museum.json`. |
| Room (`rooms[]`) | A rectangular space (`x`, `z` ranges in metres, `height`, wall and floor finish). The first room is the **Grote zaal**. |
| Doorway (`doorways[]`) | An opening in the shared wall `between` two rooms, at a position `at` along that wall, with `width` and `height`. |
| Object (`objects[]`) | A free-standing piece in a room: `tussenwand` (partition wall), `bank` (bench), `reling` (rail with posts), `sokkel` (pedestal). Objects block walking. |
| Artwork / Kunstwerk (`artworks[]`) | A picture on a wall: placed by `room`, `wall`, `along`, `centerHeight`, sized by `width` × `height`. Belongs to exactly one article of the UN Convention on the Rights of the Child (`article`, `articleName`). Without an `image` it is drawn in a procedural `style`. |
| Voorbeeldwerk | The marking every artwork carries: it is an example work, not a real child's work. |
| Feature (`feature`) | The one highlighted artwork; it gets the wider feature frame (`FEATURE_FRAME_WIDTH`) and the feature panel. |
| Wall text (`wallTexts[]`) | A text panel on a wall (intro, the convention), made of `lines`. |
| Frame / lijst | The moulding around an artwork (`FRAME_WIDTH`, wider for the feature). |
| Lambrisering (panelling) | The lower wall band; a frame's bottom must be at least 1.02 m above the floor. |
| Kroonlijst (cornice) | The top moulding; a frame's top must stay at least 0.35 m below the room height. |
| Start (`start`) | Where and facing which way the visitor begins. |
| Compiled world | The result of `compileMuseum(museum.json)`: validated, with walls, walk areas and placements computed. `src/` reads content only from it. |
| Viewpoint | The camera pose in front of an artwork (`viewpointFor`, `closeViewFor`) used when the visitor jumps to it. |
| Walk area | The free floor where the visitor may stand (`worldWalkRects`), keeping `PLAYER_RADIUS` from walls and objects. |
