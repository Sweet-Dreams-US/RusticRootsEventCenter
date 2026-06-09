// Downloads generated venue imagery into public/img as optimized .webp.
// Edit MAP and re-run (`node scripts/fetch-images.mjs`) as new images render.
import { writeFile, mkdir } from "node:fs/promises";

const BASE = "https://d8j0ntlcm91z4.cloudfront.net/user_3Bs1Gzh2MpZN8Jyqk2W1lFgNYAU/";

// name in public/img  ->  source file on CDN (the web-optimized *_min.webp)
const MAP = {
  "hero.webp": "hf_20260605_173212_c0469921-39f3-4919-a238-2c862c4b2050_min.webp",
  "space-vinehall.webp": "hf_20260605_173259_9b3e8822-4437-45ea-8687-e325e23a7048_min.webp",
  "space-pergola.webp": "hf_20260605_173301_dd6818df-8c40-4a9e-9d73-d8070708583c_min.webp",
  "space-orchard.webp": "hf_20260605_173304_4bc0713d-bbe6-4fb2-b936-47d938e5c14a_min.webp",
  "space-cellar.webp": "hf_20260605_173306_164ab403-253d-488f-8b09-03ed3c63bcd9_min.webp",
  "space-tasting.webp": "hf_20260605_173309_f3c8f89c-28e8-47b7-863d-25c839a6826b_min.webp",
  "story-vines.webp": "hf_20260605_173311_98770864-0005-49bb-ad4f-5692f0138a92_min.webp",
  "story-barn.webp": "hf_20260605_173313_fa75f760-361a-47ae-a453-930dd7aad399_min.webp",
  "gallery-tablescape.webp": "hf_20260605_173315_b3eab59c-792e-497b-90a7-be2f86ef9907_min.webp",
  "gallery-archway.webp": "hf_20260605_174637_24d04f55-d741-4bb8-a2f3-3b37d16c62e8_min.webp",
  "gallery-aisle.webp": "hf_20260605_174639_163219c4-beb1-4e48-a71f-75950f9feda0_min.webp",
  "gallery-details.webp": "hf_20260605_174641_6af76356-4a7f-4bd5-8700-c6f269f9896c_min.webp",
  "gallery-bonfire.webp": "hf_20260605_174643_4a69cc37-fd58-411e-be4e-a1992a6fb20e_min.webp",
  "gallery-bouquet.webp": "hf_20260605_174645_3f855748-25f2-4d82-a63c-a61b3db4b40b_min.webp",
  "cta-sunset.webp": "hf_20260605_174647_9e8c406e-5436-4be3-80b8-4b226b0487a7_min.webp",
};

await mkdir("public/img", { recursive: true });
let total = 0;
for (const [name, file] of Object.entries(MAP)) {
  try {
    const res = await fetch(BASE + file);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    await writeFile(`public/img/${name}`, buf);
    total += buf.length;
    console.log(`✓ ${name.padEnd(26)} ${(buf.length / 1024).toFixed(0)} KB`);
  } catch (e) {
    console.error(`✗ ${name}: ${e.message}`);
  }
}
console.log(`\nTotal: ${(total / 1024 / 1024).toFixed(2)} MB across ${Object.keys(MAP).length} images`);
