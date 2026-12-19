# Principles

The standards every change is held to. Read this before changing anything visible.

## The idea the city carries

"The city is made of ordinary people."

Downtown is the institutions: the Theatre, the Library, the Workshop, offices, and two towers that stand in for the Sears and Hancock towers. In front of downtown is a neighborhood of ordinary buildings. Home is a small house on a lawn across the river, next to two others the same size. Only its colors and lit windows set it apart.

Never make the house bigger, grander or louder than its neighbors. That contrast is the point.

## Experience standards

- **Everything is legible.** The aim is experience design that considers everything and balances it cleanly.
- **The readable layer drives the world.** Essential text lives in the rail and on pages. Text in the scene only reinforces it. Pointing at a rail item moves the camera, so people discover the scene by accident.
- **UI blends into the scene.** Dark, slightly transparent overlays with type over the image. Never a stock dialog, a white bar, a cream panel or a glassy card with unreadable text.
- **No gold.** The one accent is a warm light (the #ffd9a0 family) on the active item. Color comes from the scene: window light and neon, not the UI.
- **Type is Instrument Sans** in the UI, with names in Poppins: the owner's and the buildings'. The name in the intro also uses weight contrast. No decorative serif, no italic gold.
- **The city is a painted wooden toy at night.** Every edge rounded. Satin paint with no textures. Fewer, bigger windows with cream frames and deep sills on the six places, plain panes elsewhere. Each lit window is an amber gradient with a soft halo. Roofs sit behind thick parapets.
- **A shallow depth of field** makes the city read as a miniature. What is at the focus distance is sharp. Everything nearer or further blurs by how far it is.
- **Enterable buildings get detail and a spotlight.** Scenery stays low-detail and slightly cooled, so it recedes.
- **Accessibility is architecture**, not a feature. See [accessibility.md](accessibility.md).
- **Words follow the voice guide.** See [voice.md](voice.md).

## Rules for places

- A building exists only when it has at least one entry. Nothing is shown empty.
- Placeholders are allowed only where the owner asked for them. The Community Center cards are the one case today.
- The rail label, the sign on the building and the room title use the same name.
- Each building carries its name in its own architectural way. Only the theatre uses a lit blade sign.
- The buildings are the approved toy models. Their shapes, sizes and colors are not changed without asking. A change to them is a question for the owner, not a code change.
- The scenery amounts are the approved ones: three people on the street, two on each platform, one taxi, four lamps, one water taxi, two sailboats.

## Known debts

Fix these when you are nearby, not all at once.

- **Three.js conventions.** Colors written as hex are sRGB and converted automatically. Color canvas textures are tagged `SRGBColorSpace`. Light intensities are physical, so a point or spot light close to a surface is much brighter than its number suggests. Surface relief uses normal maps made from height pictures, because bump maps change strength with zoom. Restart the dev server after changing the three version.
- **The Community Center cards are placeholders** until the owner supplies the organizations.
- **The rooms keep an older finish** than the toy buildings outside. They are due their own pass.
