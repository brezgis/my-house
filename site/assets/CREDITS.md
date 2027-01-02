# Asset credits

All textures and the lighting environment are CC0 (public domain).

- Poly Haven (polyhaven.com): the textures
  `grey_roof_01` (roof), `red_brick` (brick), `brick_wall_001` (clinker),
  `red_brick_pavers` (pavers), `terracotta_floor_tiles` (tile),
  `oak_wood_planks` (floor), `wood_table_001` (fir), `painted_plaster_wall` (plaster).
- ambientCG (ambientcg.com): `WoodSiding013` (shake).
- three.js r170 (vendor/three), MIT licence.

## Furnishing

- Museum objects with a card of their own (src/curios.js): scans of real things from open collections, CC0 or public domain,
  each with its object page and its scan in docs/credits/curios.md.
- Furniture and decor models (assets/models): Poly Haven, CC0. Textures reduced in size.
- Paintings (assets/art), public-domain scans via Wikimedia Commons: Levitan, *Golden Autumn*
  (1895); Klimt, *The Kiss*; Bruegel, *Hunters in the Snow*; Van Gogh, *Sunflowers*;
  Carl Larsson, *Blomsterfönstret*; Vermeer, *The Milkmaid*.
- The jigsaw on the dining table (assets/art/puzzles/, cropped to 4:3 and resized to 1400 x 1050; the pieces, the
  cuts, the lid and the play are src/jigsaw.js and src/jigsaw_shapes.js, written for this house). Four paintings by
  Henriëtte Ronner-Knip (1821-1909), all in the public domain:
  - *Spelende katjes* (Playing Kittens), about 1890, oil on panel. Museum Boijmans Van Beuningen, Rotterdam, inv. 2126 (MK).
    https://www.boijmans.nl/nl/collectie/kunstwerken/3389/spelende-katjes . Image: the museum's photograph as published on
    Wikimedia Commons, marked public domain (PD-Art, PD-old):
    https://commons.wikimedia.org/wiki/File:Henriette_Ronner-Knip_-_Spelende_katjes_-_2126_(MK)_-_Museum_Boijmans_Van_Beuningen.jpg
    (ronner_kittens_basket.jpg)
  - *Katjesspel* (Cat at Play), about 1860-1878, oil on panel. Rijksmuseum, Amsterdam, SK-A-3089.
    https://www.rijksmuseum.nl/en/collection/SK-A-3089 . Image from the Rijksmuseum, public domain (CC0 1.0 / Public
    Domain Mark). (ronner_cat_at_play.jpg)
  - *Poes met jongen* (Cat with Kittens), 1844, oil on canvas, signed Henriëtte Knip. Rijksmuseum, Amsterdam, SK-C-163.
    https://www.rijksmuseum.nl/en/collection/SK-C-163 . Image from the Rijksmuseum, public domain (CC0 1.0 / Public Domain
    Mark). (ronner_cat_with_kittens.jpg)
  - *Infatigables*, 1895, oil on panel. RISD Museum, Providence, 29.109.
    https://risdmuseum.org/art-design/collection/infatigables-29109 . Image from the RISD Museum, public domain, CC0 1.0
    Universal. (ronner_infatigables.jpg)
- Two more jigsaws come from the catalogue:
  - *The Moon* (round): "View of a full Moon photographed from Apollo 11 spacecraft", AS11-44-6667, taken on 21 July 1969
    on the journey home, about 10,000 nautical miles out. NASA (Johnson Space Center).
    https://images.nasa.gov/details/as11-44-6667 . A NASA photograph, in the public domain as a work of the United States
    Government (https://www.nasa.gov/nasa-brand-center/images-and-media/); no endorsement by NASA is implied. The disc
    cropped from the 1920 x 1930 scan, resized and set on black at 1400 x 1050.
    (puzzles/moon_apollo_11.jpg, and moon_apollo_11_thumb.jpg for the catalogue's page)
  - *The Island at Night*: drawn in code for this house (src/catalogue/jigsaw_art.js); no image file. The seven stars at
    its upper left are the Plough, placed from the stars' right ascensions and declinations (entered by hand, to about a tenth of a degree).
- Framed drawings (assets/art/plan_*.jpg): crops of Greene & Greene's 1906 sheets for the Bentz
  house, from scans held by Columbia University's Avery Library. Check the rights position
  before publishing these on the open web.
- `garden_bg` / `garden_1k.hdr`: Poly Haven `pretoria_gardens`, CC0. `bark`: Poly Haven
  `bark_brown_02`, CC0. `grass`: ambientCG `Grass004`, CC0.
- Rugs, chalkboard, screens, trees and all other furniture are drawn or built in code.
- The Anna's House album sleeve (assets/art/house_album.jpg) uses artwork supplied by Anna,
  resized from house.png for display beside the living-room record player.

## Type and interface

- Sorts Mill Goudy (assets/fonts/goudy-regular.woff2, goudy-italic.woff2), by Barry Schwartz, a
  revival of Frederic Goudy's Goudy Oldstyle (1915). SIL Open Font License 1.1. Latin subset
  as served by Google Fonts (https://fonts.google.com/specimen/Sorts+Mill+Goudy).
- The lantern mark, favicon, cloud-lift rule and the social card (assets/card.jpg) were drawn
  for this house.
- The library globe's map (assets/tex/globe_antique.jpg) is redrawn in an antique palette from
  NASA's Blue Marble Next Generation, topography and bathymetry, December 2004 (NASA Earth
  Observatory, R. Stöckli; public domain):
  https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/
- The moon's face, the chess rules and Fig's chess play (engine/src/toys/chess_rules.js) were written for this house.
  The chess set itself is the Poly Haven model listed above (CC0).
- The telephone in the hall and the friends it brings round (src/friends.js, src/friends/): the stand, the candlestick
  telephone and the three robot bodies are built in code from primitives, and every line they say was written for
  this house. Professor Feynbot and nanoKarpathy are affectionate homage robots, not likenesses or quotations;
  Gigi and the people in her gossip are invented. No downloaded assets.
- The koi pond (src/garden/pond.js, koi.js, koi_school.js, pond_water.js, pond_shape.js). The koi's body is the model
  "Fish (Animated) - Scardinius" (a rudd, a carp-family fish) by XaosXV (Cestmir Dammer, kelgar.org), CC0 1.0:
  https://opengameart.org/content/fish-animated (assets/models/v_fish_rudd; the copy prepared for the village project,
  used here as a still mesh, reshaped to a koi's build, with barbels added). The koi's colour patterns, their swimming,
  the water, the bridge, lantern, lilies, iris and rushes were drawn and written for this house.
  The frog on the lily pad is "Green Frog" by AssetQuest, CC0 1.0: https://poly.pizza/m/yK6MyLkuob (assets/models/v_frog).
  The two ducks are "Mallard duck" by Poly by Google, licensed CC-BY 3.0 (https://creativecommons.org/licenses/by/3.0/):
  https://poly.pizza/m/frSLi6b6Vid (assets/models/v_duck_mallard). Modified: normals removed, textures downscaled,
  rescaled and re-oriented.
- Garden creatures licensed CC-BY 3.0 (https://creativecommons.org/licenses/by/3.0/), each modified for
  this house (normals removed, textures downscaled, rescaled and re-oriented):
  "Jackrabbit" by Poly by Google, https://poly.pizza/m/biNOm96olTH (assets/models/v_hare);
  "Squirrel" by Poly by Google, https://poly.pizza/m/caxos24uWC9 (assets/models/v_squirrel);
  "Dragonfly" by Poly by Google, https://poly.pizza/m/0myA_BOcZrD (assets/models/v_dragonfly);
  "Bluejay" by jeremy, https://poly.pizza/m/dWfeVtr7M49 (assets/models/v_kingfisher_bluejay).
- More garden creatures (src/garden/creatures_more.js), from Poly Pizza, licensed CC-BY 3.0
  (https://creativecommons.org/licenses/by/3.0/), each modified for this house (normals removed, parts joined,
  textures downscaled, rescaled to life size and re-oriented):
  "Hedgehog" by Poly by Google, https://poly.pizza/m/8UNni5IvK_c (assets/models/v_hedgehog);
  "Robin" by jeremy, https://poly.pizza/m/53HOg-b1F4r (assets/models/v_robin; also recoloured from an American
  to a European robin, its colours baked into the vertices);
  "Sparrow" by Poly by Google, https://poly.pizza/m/4_u3rGdORhG (assets/models/v_sparrow; also simplified to
  about half its triangles, its colours baked into the vertices);
  "Raven" by Poly by Google, https://poly.pizza/m/7eQ51arTYDj (assets/models/v_blackbird; shown as a blackbird:
  made smaller, its beak painted yellow, its colours baked into the vertices);
  "Barn owl" by Poly by Google, https://poly.pizza/m/eSEv3rCMKbg (assets/models/v_owl_barn; its head is cut
  free of the body when loaded, so that it can turn);
  "Bat" by Poly by Google, https://poly.pizza/m/5_XBqyrOY7x (assets/models/v_bat; its wings are made to beat
  in the shader);
  "Duckling" by Poly by Google, https://poly.pizza/m/cGH2xtNdS4i (assets/models/v_duckling; tinted brown);
  "Turtle" by Poly by Google, https://poly.pizza/m/c6n73UnGEP4 (assets/models/v_tortoise; shown as a tortoise,
  its head cut free of the body when loaded);
  "Rabbit" by Poly by Google, https://poly.pizza/m/9OBTRVYUSmt (assets/models/v_rabbit);
  "Mouse" by Poly by Google, https://poly.pizza/m/4KKE4D2FV1D (assets/models/v_mouse);
  "Heron" by Poly by Google, https://poly.pizza/m/74guNhJR5Ij (assets/models/v_heron; the copy prepared for
  the village project, with flight wings added in code).
  The fox is "Fox" (Ultimate Animated Animals) by Quaternius, CC0 1.0: https://poly.pizza/m/Bc97C66HKi
  (assets/models/q_fox; the copy prepared for the village project; its five colours are merged into one
  mesh when loaded). The bees and swallows, and the wings the jay, robin and blackbird open in flight,
  are built in code for this house.
- The pink iMac in the office is "iMac G3" by isabelle123, from Trimble 3D Warehouse
  (https://3dwarehouse.sketchup.com/model/78b88a1bb2a9faf1e4b68d3b17c43658/iMac-G3), used under the
  3D Warehouse Terms of Use as one part of this larger work; recoloured from Bondi blue to
  strawberry, made opaque, resized and re-exported (assets/models/imac_g3; tools/imac_pink.py).
  The model is its author's; iMac is a trademark of Apple Inc., with which this house has no connection.
- The chapel's stained glass windows, their lettering and the inscriptions over its door and on its
  table are drawn in code for this house (src/garden/chapel_glass.js, src/garden/chapel.js); no images are used.
- The living-room piano is built in code for this house (src/rooms/living.js); no downloaded model. A search for a CC0
  model of a real upright (Poly Haven, Sketchfab, BlenderKit, Poly Pizza, OpenGameArt, Sweet Home 3D, Wikimedia
  Commons) found none that could be republished without conditions.
  The score open on it (assets/art/bach_prelude_c_bischoff.jpg) is J. S. Bach, Praeludium I in C major, BWV 846, pages
  8-9 of *Das wohltemperirte Clavier, Erster Theil* in Hans Bischoff's critical edition (Joh. Seb. Bach's Clavierwerke,
  vol. 5; Steingräber Verlag, Leipzig, 1883). Public domain: the music dates from 1722, the edition from 1883, and
  its editor died in 1889. Scan from the University of Toronto Faculty of Music Library via the Internet Archive:
  https://archive.org/details/31761034970749 (the same file on Wikimedia Commons, marked public domain:
  https://commons.wikimedia.org/wiki/File:Das_wohltemperirte_Klavier._Kritische_Ausg._mit_Fingersatz_und_Vortragsbezeichnungen_versehen_von_Hans_Bischoff_(IA_31761034970749).pdf).
  The two pages were set side by side, levelled to greyscale and reduced to 1080 x 704.

## Records from the catalogue

Two old records that can be ordered from the catalogue and played on the record player (assets/audio; listed with
the house's other music in assets/audio/manifest.json). Both are acoustic recordings made by the Victor Talking
Machine Company. Each was reduced to mono, trimmed, levelled to sit with the other records and encoded as MP3;
the surface noise is the record's own.

- *Maple Leaf Rag* (joplin_maple_leaf_rag_marine_band_1906.mp3). Scott Joplin, published 1899. United States
  Marine Band, conducted by William H. Santelmann. Victor 4911 (10-inch, single-faced), matrix B-3887, take 2,
  recorded 15 October 1906 and released in January 1907. Transfer by the UCSB Library, from the Discography of
  American Historical Recordings: https://adp.library.ucsb.edu/index.php/matrix/detail/200005528/B-3887-Maple_leaf_rag_
  (the disc: https://adp.library.ucsb.edu/index.php/objects/detail/37311/Victor_4911). Public domain: the music was
  published before 1930, and under the Music Modernization Act sound recordings published in the United States
  before 1923 entered the public domain on 1 January 2022.
- *El Choclo* (Tango argentino) (villoldo_el_choclo_victor_orchestra_1912.mp3). Ángel Villoldo, published 1903,
  in an orchestration by Elsie Janis. Victor Orchestra. Victor 17242 (10-inch, double-faced), matrix B-12530,
  take 2, recorded at Camden, New Jersey, on 22 October 1912 and released in February 1913. Transfer by the
  Library of Congress, National Jukebox: https://www.loc.gov/item/jukebox-132231/ (the disc:
  https://adp.library.ucsb.edu/index.php/objects/detail/11702/Victor_17242). Public domain for the same reasons.
  Credit line: Library of Congress, National Jukebox.
