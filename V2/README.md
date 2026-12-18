# The Jungle Express

A separate, static frontend for Jungle Train Mandi in Dilsukhnagar. Open index.html in a modern browser or serve this folder with `python -m http.server 8622 --bind 127.0.0.1`. No build or external assets are required.

## Controls

- Scroll, use the left and right arrow keys or choose a stop on the bottom rail.
- Board the Train takes you into the coach. Skip Journey jumps to the address.
- Drag across the platter to turn it, use the zoom buttons or tap the chicken for a photo. Gallery images support arrow keys.
- Menu opens the food list from any stop. Choose Photo-only mode there or open `?mode=lite`. The lightweight route also runs when WebGL 2 is unavailable or data saving is enabled.
- The sound switch starts locally synthesized audio. The experience begins muted.

## Editing

- index.html and journey.css define the five chapters and responsive controls.
- data.js contains the restaurant gallery and menu. Labels for the pictured platters describe the photos.
- journey.js handles navigation, GSAP ScrollTrigger, overlays, sound and contacts.
- world.js creates the 3D meshes, lights, textures, motion and camera path. Scene units are approximately metres. Position along the route runs from 0 to 4.

The train journey is an artistic interpretation of the venue. The forest background is generated artwork. Restaurant and food photographs are cropped copies from the supplied screenshots. All 3D models are procedural. No third-party 3D models or recorded sounds are used.

Reservations and orders require a phone call. The pass prepares a visit plan locally. WhatsApp shares it with a recipient chosen by the visitor. The map opens a directions query for the supplied address. Hours, prices, direct messaging accounts and individual review quotations were not confirmed. The rating is a static supplied figure.

## Third-party libraries and fonts

- Three.js 0.170.0, MIT, see vendor/LICENSE. The npm module build is wrapped to expose THREE in a classic script for offline use.
- GSAP and ScrollTrigger 3.13.0, copyright GreenSock, see the [GSAP standard license](https://gsap.com/standard-license) and the bundled script headers.
- Playfair Display and DM Sans, see the OFL files under assets.

