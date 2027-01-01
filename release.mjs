import {readFileSync,writeFileSync} from 'node:fs'
const [kind,...changes]=process.argv.slice(2)
const index=['major','minor','patch'].indexOf(kind)
if(index<0||!changes.length||changes.some(x=>!x.trim()))throw Error('node release.mjs patch "変更内容"')
const file=new URL('./index.html',import.meta.url)
const html=readFileSync(file,'utf8')
const pattern=/^const releases = (.+)$/m
const history=JSON.parse(html.match(pattern)[1])
const version=history[0].version.split('.').map((n,i)=>i<index?n:i===index?Number(n)+1:0).join('.')
history.unshift({version,changes})
writeFileSync(file,html.replace(pattern,()=>'const releases = '+JSON.stringify(history).replaceAll('<','\\u003c')))
const worker=new URL('./sw.js',import.meta.url)
writeFileSync(worker,readFileSync(worker,'utf8').replace(/^const version='[^']+'/, `const version='${version}'`))
console.log(version)
