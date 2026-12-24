import {cpSync, mkdirSync, writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {buildDossier} from './vendor/makefun-game.ts'

const destination = process.env.MAKEFUN_OUTPUT_DIR || '/output'
mkdirSync(destination,{recursive:true})
for(const folder of ['game','screenshots']) {
  cpSync(new URL(`./${folder}/`,import.meta.url),join(destination,folder),{recursive:true})
}
const dossier = buildDossier(destination,{
  text_max_bytes:163840, screenshots:{max:4,max_bytes:262144},
  game_max_files:993,game_max_bytes:50331648,game_path_max_bytes:1000
})
writeFileSync(join(destination,'dossier.json'),dossier)
