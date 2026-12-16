# VELOCITY — immersive 3D sneaker demo
Run (needs a local server for ES modules + GLB): `cd velocity && python3 -m http.server 8080` → http://localhost:8080
No build step. Three.js r169 and GSAP 3.12 are vendored in `vendor/`.
## Swap the model
Replace `assets/models/shoe.glb` (or change `MODEL_URL` in `js/scene.js`). Parts are mapped bottom→top to sole/upper/laces via `ROLES` in `js/scene.js`; hotspot anchors/cameras are in `js/products.js`.
## Credits
Shoe: "MaterialsVariantsShoe" © Shopify, CC BY 4.0 (KhronosGroup/glTF-Sample-Assets). Catalog is fictional demo data.
"# velocity" 
