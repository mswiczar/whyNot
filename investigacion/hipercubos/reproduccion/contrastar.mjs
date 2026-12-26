// Ejecutar con Node.js desde el proyecto. El argumento es la ruta a gematria.js.
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const {toGematria,hebrewLetterKey}=await import(pathToFileURL(resolve(process.argv[2]||'gematria.js')))
const rows=(file)=>readFileSync(new URL(file,import.meta.url),'utf8').trim().split(/\r?\n/)
function heb(n,sofit) {
  if(n<1e9)return toGematria(n,sofit)
  // Extensión de la notación de whyNot a un cuarto bloque, sin atribuir
  // un nuevo signo de orden al proyecto. Solo se necesita la bolsa.
  const lower=n%1e9
  return toGematria(Math.floor(n/1e9),sofit)+(lower ? toGematria(lower,sofit):'')
}
const primes=[]
for(let p=2;p<100000;p++){
  let ok=true
  for(const q of primes){if(q*q>p)break;if(p%q===0){ok=false;break}}
  if(ok)primes.push(p)
}
function isPrime(n){
  if(n<2)return false
  for(const p of primes){if(p*p>n)break;if(n%p===0)return false}
  return true
}
function audit(n,steps,sofit,count,bag){
  const corners=[n]
  for(const s of steps)corners.push(...corners.map(k=>k+s))
  assert.equal(new Set(corners).size,16)
  const bags=new Set(corners.map(k=>hebrewLetterKey(heb(k,sofit))))
  assert.equal(bags.size,1)
  if(bag)assert(bags.has(bag))
  assert.equal(corners.filter(isPrime).length,count)
  return [...bags][0]
}
for (const row of rows('seis.csv').slice(1)) {
  const [count,n,a,b,c,d,bag]=row.split(',')
  audit(+n,[+a,+b,+c,+d],false,+count,bag)
}
for (const row of rows('13-a-16.csv').slice(1)) {
  const [mode,count,n,...steps]=row.split(',')
  audit(+n,steps.map(Number),mode==='sofit',+count)
}
for(const row of [...rows('mixtos.txt'),...rows('diez.txt')]){
  const [n,...steps]=row.split(' ').map(Number)
  console.log(n, audit(n,steps,false,16))
}
console.log('Verificados los cubos de seis cifras, los de 13 o más primos hasta nueve cifras y los perfectos de diez cifras.')
