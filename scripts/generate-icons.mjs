import fs from 'fs'
import path from 'path'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const svgPath = path.join(root, 'public', 'favicon.svg')
const publicDir = path.join(root, 'public')

const svg = fs.readFileSync(svgPath)

const png512 = await sharp(svg).resize(512, 512).png().toBuffer()
const png192 = await sharp(svg).resize(192, 192).png().toBuffer()

fs.writeFileSync(path.join(publicDir, 'icon-512.png'), png512)
fs.writeFileSync(path.join(publicDir, 'pwa-192.png'), png192)

console.log('Wrote public/icon-512.png and public/pwa-192.png')
