// Otobandaki yakıt tankeri: çekici, silindir depo, altı dingil çizgisi. Tek ağ olarak kurulur.
import { CylinderGeometry, Group, Mesh, MeshPhongMaterial, SphereGeometry } from "./three.module.min.js";
import { block, tint, tube } from "./city.js";

let shape = null;
const mat = new MeshPhongMaterial({ vertexColors: true, shininess: 50, specular: 0x4a4f55 });
export function makeTanker(parent, merge) {
  shape ??= (() => {
    const l = [],
      lie = (g, x, y, z, hex) => l.push(tint(g.rotateX(Math.PI / 2).translate(x, y, z).toNonIndexed(), hex)),
      wheel = (x, z) => (l.push(tint(new CylinderGeometry(0.5, 0.5, 0.32, 18).rotateZ(Math.PI / 2).translate(x, 0.5, z).toNonIndexed(), 0x17181a)), l.push(tint(new CylinderGeometry(0.24, 0.24, 0.335, 12).rotateZ(Math.PI / 2).translate(x, 0.5, z).toNonIndexed(), 0xb9bec4)));
    // çekici: kabin, cam, ızgara, farlar
    l.push(block(2.36, 1.5, 1.75, 0, 1.55, -4.1, 0xf3f4f2), block(2.3, 1.02, 1.5, 0, 2.78, -3.98, 0xf3f4f2), block(2.1, 0.8, 0.06, 0, 2.78, -4.76, 0x1c2a35), block(2.33, 0.62, 0.9, 0, 2.84, -4.12, 0x1c2a35));
    l.push(block(1.7, 0.62, 0.06, 0, 1.6, -5.0, 0x24272b), block(2.42, 0.36, 0.3, 0, 0.72, -4.96, 0x2b2e33), block(2.0, 0.34, 1.1, 0, 3.42, -3.8, 0xf3f4f2));
    for (const s of [-1, 1]) l.push(block(0.36, 0.2, 0.06, s * 0.9, 1.02, -5.0, 0xfff6d8), block(0.1, 0.5, 0.2, s * 1.34, 2.7, -4.7, 0x24272b), block(0.3, 0.16, 0.06, s * 0.95, 0.98, 5.06, 0xc21f1a), block(0.16, 0.16, 0.06, s * 0.6, 0.98, 5.06, 0xf39a2c));
    // şasi ve depo
    l.push(block(1.0, 0.24, 9.2, 0, 0.98, 0.3, 0x2b2e33));
    lie(new CylinderGeometry(1.14, 1.14, 7.5, 28).scale(1.04, 1, 0.94), 0, 2.28, 1.2, 0xf4f4f0);
    lie(new CylinderGeometry(1.152, 1.152, 2.1, 28).scale(1.04, 1, 0.94), 0, 2.28, 0.5, 0xf2b81c);
    lie(new CylinderGeometry(1.156, 1.156, 0.24, 28).scale(1.04, 1, 0.94), 0, 2.28, 1.72, 0xc8202a);
    for (const z of [-2.55, 4.95]) l.push(tint(new SphereGeometry(1, 28, 14).scale(1.18, 1.07, 0.2).translate(0, 2.28, z).toNonIndexed(), 0xe3e4e0));
    for (const z of [-1.9, -0.4, 2.6, 4.1]) lie(new CylinderGeometry(1.16, 1.16, 0.06, 28).scale(1.04, 1, 0.94), 0, 2.28, z, 0xc9ccca);
    // üst yürüyüş yolu, kapaklar, merdiven, tehlike işareti
    l.push(block(0.5, 0.05, 6.6, 0, 3.4, 1.2, 0x8d9296));
    for (const z of [-0.9, 1.2, 3.3]) l.push(tube(0.26, 0.16, 0, 3.48, z, 0x6f757a, 12));
    for (let i = 0; i < 7; i++) l.push(block(0.42, 0.04, 0.04, 0.55, 1.2 + i * 0.32, 5.16, 0xb9bec4));
    for (const s of [-1, 1]) l.push(block(0.04, 2.3, 0.04, 0.55 + s * 0.21, 2.2, 5.16, 0xb9bec4), block(0.06, 0.5, 2.6, s * 1.16, 0.78, -0.9, 0xb9bec4));
    l.push(block(0.5, 0.5, 0.03, -0.35, 1.62, 5.17, 0xf39a2c), block(0.62, 0.15, 0.03, 0, 0.98, 5.1, 0xf6f4ea), block(2.4, 0.2, 0.16, 0, 0.62, 5.0, 0x2b2e33));
    for (const z of [-4.0, -2.3, 2.6, 3.75, 4.6]) for (const s of [-1, 1]) wheel(s * 1.02, z);
    for (const g of l) for (const k of Object.keys(g.attributes)) k === "position" || k === "normal" || k === "color" || g.deleteAttribute(k);
    return merge(l.map((g) => (g.index ? g.toNonIndexed() : g)));
  })();
  const g = new Group();
  g.add(new Mesh(shape, mat));
  Object.assign(g.userData, { roll() {}, far() {}, inside: new Group() });
  parent.add(g);
  return g;
}
