/**
 * Bundles the browser libraries into assets/vendor, keeping only what the site imports.
 * They are self-hosted so that visiting the site contacts no third-party CDN.
 * Usage: npm run vendor (after updating three, gsap or canvas-confetti)
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { build } from 'esbuild'

const VENDOR_ENTRIES = {
  three: `export { IcosahedronGeometry, Mesh, MeshBasicMaterial, PerspectiveCamera, Scene, WebGLRenderer } from 'three'`,
  gsap: `export { gsap } from 'gsap'; export { ScrollTrigger } from 'gsap/ScrollTrigger'`,
  confetti: `export { default } from 'canvas-confetti'`,
}

const notices = ['three', 'canvas-confetti'].map(
  (name) => `${name}\n\n${readFileSync(`node_modules/${name}/LICENSE`, 'utf8').trim()}`,
)
notices.push('gsap\n\nCopyright GreenSock. Standard "no charge" license: https://gsap.com/standard-license')

await Promise.all(
  Object.entries(VENDOR_ENTRIES).map(([name, contents]) =>
    build({
      stdin: { contents, resolveDir: process.cwd() },
      outfile: `assets/vendor/${name}.js`,
      bundle: true,
      minify: true,
      format: 'esm',
      legalComments: 'inline',
    }),
  ),
)
writeFileSync('assets/vendor/THIRD_PARTY_NOTICES.txt', `${notices.join('\n\n----------\n\n')}\n`)
console.log('Bibliothèques regroupées dans assets/vendor.')
