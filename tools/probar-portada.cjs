// Ejecutar contra una copia local. La simulación no hace llamadas externas.
const {chromium, webkit} = require('playwright-core');
const assert = require('node:assert/strict');
const root = process.env.WHYNOT_TEST_URL || 'http://127.0.0.1:8470/';
assert(['127.0.0.1','localhost'].includes(new URL(root).hostname));
const out = process.env.WHYNOT_SCREENSHOTS;
const engine = process.env.WHYNOT_WEBKIT ? webkit : chromium;
const pages = ['hipercubo','dimension-arbitraria','cuadrado-magico'];
const tesseract = 'hypercube_4d_uniform12_123831797179';
const tesseractReplies = new Map([
  ['contame que significa', 'Es un cubo de cuatro dimensiones con 16 vértices primos de doce cifras.'],
  ['que significa', 'Cada vértice representa un número distinto formado con las mismas letras.'],
  ['explicame mas', 'Desde el número inicial podés tomar o saltear cada uno de los cuatro pasos.'],
]);
const magicSquare = 'magic_square_3x3_strict_9of9_b10';
const pizza = 'dame una receta de pizza';
const answer = (lang, text, fields={}) => ({lang,answer:text,sources:[],...fields});

async function run() {
  const browser = await engine.launch({headless:true, timeout:30000, executablePath:process.env.WHYNOT_BROWSER || undefined,
    args:engine===chromium ? ['--enable-unsafe-swiftshader','--disable-background-networking'] : []});
  try {
    const page = await browser.newPage({viewport:{width:375,height:812},locale:'es-AR',reducedMotion:'reduce'});
    page.setDefaultTimeout(6000);
    const errors = [];
    const api = [], ideas = [];
    let remote = false;
    const replies = new Map([
      ['Mostrame el 37 en la recta', answer('es','Busquemos el 37 en la recta.',{action:'ver_recta',number:37})],
      ['Ahora separá sus cifras', answer('es','Separemos las decenas y las unidades.',{action:'ver_plano',number:37})],
      ['Mostrame el 25/32', answer('es','Acá tenés el 25/32.',{action:'mostrar_25'})],
      ['¿Cuántos cuartetos hay con 7 letras?', answer('es','Probá cambiar la cantidad de letras.',{action:'mostrar_cuartetos',letters:7})],
      ['Quiero jugar con un cuarteto', answer('es','Probemos con un cuarteto.',{action:'cuarteto'})],
      ['Quiero proponer una investigación', answer('es','Escribí tu pregunta.',{action:'proponer'})],
      ['¿Qué tiempo hace hoy en Madrid?', answer('es','Puedo ayudarte con los hallazgos matemáticos de whyNot.',{declined:true})],
      ['¿Qué significa desaplanar?', answer('es','Compará la recta con el plano.',{action:'ver_plano',number:97})],
      ['What does unfolding mean?', answer('en','Read the tens and ones on the grid.')],
      ['¿Por qué el 97 es primo?', answer('es','El 97 solo es divisible por 1 y por 97.')],
      ['Activá el eje A', answer('es','Mirá el vértice después de activar el eje A.',{action:'eje_a',enabled:true})],
      ['Apagá el eje A', answer('es','Volvemos al vértice con el eje A apagado.',{action:'eje_a',enabled:false})],
      ['Turn on axis A', answer('en','Look at the vertex after enabling axis A.',{action:'eje_a',enabled:true})],
      ['Turn off axis A', answer('en','Look at the vertex after disabling axis A.',{action:'eje_a',enabled:false})],
      ['Why are there circles?', answer('en','Each tiny dot in the background is a prime number.')],
      ['Why are there 22 columns?', answer('en','The 22 Hebrew letters each have a column.')],
      ['por que se ve asi', answer('es','El cuadrado mágico se inclina en esta proyección. Una fila muestra 1.985.003.863 + 401.585.403.463 + 801.185.803.063 = 1.204.756.210.389.')],
      ['Why does it look like this?', answer('en','The projection tilts the magic square while preserving each row sum.')],
      ['Why is this point composite?', answer('en','This point represents 713,131, which equals 47 × 15,173.',{action:'scene_point'})],
      [pizza, answer('es','Puedo ayudarte con los números de esta pantalla.',{declined:true})],
      ...Array.from(tesseractReplies,([question,text])=>[question,answer('es',text)]),
    ]);
    page.on('pageerror',err=>errors.push(err.message));
    await page.route('**/*', async route=>{
      const request=route.request(), url=new URL(request.url());
      if(url.origin!==new URL(root).origin) return route.abort();
      if(url.pathname==='/api/research-ideas'){
        ideas.push(request.postDataJSON());
        return route.fulfill({status:201,json:{ok:true}});
      }
      if(url.pathname!=='/api/assistant')return route.continue();
      if(request.method()==='GET')return route.fulfill({json:{available:remote,jev:remote}});
      if(request.method()!=='POST')return route.fulfill({status:405,json:{error:'method_not_allowed'}});
      const body=request.postDataJSON();
      api.push(body);
      if(!remote)return route.fulfill({status:503,json:{error:'unavailable'}});
      const reply=replies.get(body.message);
      if(reply)return route.fulfill({json:reply});
      errors.push('Consulta sin respuesta simulada: '+body.message);
      return route.fulfill({status:500,json:{error:'mock_missing'}});
    });
    // Simulaciones de la síntesis y el reconocimiento de voz.
    await page.addInitScript(()=>{
      window.readings=[];
      Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{
        getVoices:()=>['es-AR','en-US'].map(lang=>({lang,localService:true})),
        cancel:()=>{}, speak:u=>window.readings.push([u.lang,u.text])
      }});
      window.SpeechSynthesisUtterance=class {constructor(text){this.text=text;}};
      window.SpeechRecognition=class {
        start(){const x=[{transcript:'Mostrame el 37 en la recta'}]; x.isFinal=true;
          setTimeout(()=>{this.onresult({resultIndex:0,results:[x]});this.onend?.();},20);}
        stop(){} abort(){}
      };
    });
    const get = selector => page.locator(selector);
    const click = selector => get(selector).first().click();
    const visit = async path=>{await page.goto(new URL(path,root).href);await get('#whynot-assistant').waitFor({state:'attached'});};
    const screen = async (name,fullPage=false)=>{if(out) await page.screenshot({path:out+'/'+name+'.png',fullPage});};
    const fits = async () => assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1), 'Desborde en '+page.url());
    const open = async () => {await click('[data-assistant=""]');await get('.wn-assistant-mode:not([data-mode="checking"])').waitFor();};
    const ask=async text=>{await get('#whynot-assistant-message').fill(text);await click('.wn-assistant-send');};
    const state=async()=>page.locator('body').getAttribute('data-assistant-state');
    const close=async()=>{await click('.wn-assistant-close');};
    const msg = async()=>get('.wn-assistant-log').innerText();
    for(const w of [320,375,430,768,1024,1440]){
      await page.setViewportSize({width:w,height:w<800?812:900});
      await visit('./?lang=es');
      await get('#logros').waitFor();
      await fits();
      assert.equal(await get('#logros [data-result]').count(),4);
      assert.equal(await get('#cosmosCanvas').count(),0);
      assert.equal(await get('html').getAttribute('lang'),'es');
      const historyLinks = get('[data-mh-paper="investigacion/guimel/historia-160"]');
      assert.equal(await historyLinks.count(),2);
      assert.equal(await historyLinks.first().getAttribute('href'),'./investigacion/guimel/historia-160/');
      assert.equal(await page.evaluate(()=>window.readings.length),0);
      if([320,375,1440].includes(w)) await screen('portada-'+w,w===1440);
      await click('.mh-unfold');
      assert.match(await state(),/plano/);
      await click('[data-mh-lang=en]');
      assert.equal(await get('html').getAttribute('lang'),'en');
      assert.equal(await historyLinks.first().getAttribute('href'),'./investigacion/guimel/historia-160/en/');
      assert.match(await get('.mh-open').getAttribute('href'),/demo=1&lang=en/);
      await fits();
      await open();
      await get('.wn-assistant-research').waitFor();
      assert(await page.evaluate(()=>{const d=document.querySelector('dialog[open]');return d.scrollWidth<=d.clientWidth+1;}));
      if(w===375){
        const offlineQuestion='What does unfolding mean?';
        const beforeOffline=api.length;
        await ask(offlineQuestion);
        await get('.wn-assistant-feedback[data-state=error]').waitFor();
        assert.equal(api.length,beforeOffline+1);
        assert.equal(api.at(-1).message,offlineQuestion);
        assert.equal(await get('#whynot-assistant-message').inputValue(),offlineQuestion);
        assert.equal(await get('.wn-assistant-log [data-role=assistant]').count(),0);
      }
      await close();
    }
    console.log('Portada ES/EN y chat sin desborde en seis anchos');
    for (const width of [320, 768, 1440]) {
      await page.setViewportSize({width,height:840});
      await page.goto(new URL('./investigacion/guimel/historia-160/',root).href);
      for (const lang of ['es','en']) {
        assert.equal(await get('html').getAttribute('lang'),lang);
        assert.equal(await get('tbody tr').count(),23);
        assert.equal(await get('tr[data-ranking-comparado]:visible').count(),4);
        assert.match(await get('#ranking-comparado').innerText(),/299/);
        assert.equal(await get('tr[data-ranking-613]:visible').count(),4);
        assert.equal(await get('tr[data-ranking-613="14"] td').first().innerText(),'593');
        assert.equal(await get('tr[data-diagonal-20806]').count(),3);
        assert.equal(await get('tr[data-sieve-scale]').count(),4);
        assert.equal(await get('tr[data-grid-wheel]:visible').count(),3);
        assert.equal(await get('tr[data-613-residue]:visible').count(),2);
        assert.match(await get('[data-prime-coefficient="613"]').innerText(),lang==='es'?/564\.783\.872/:/564,783,872/);
        assert.match(await get('[data-prime-coefficient="resto-7"]').innerText(),lang==='es'?/1\.588\.042\.038/:/1,588,042,038/);
        assert.match(await get('.lead').innerText(),/613|3[.,]230[.,]165/);
        assert.match(await get('[data-pocklington-batch="16"]').innerText(),lang==='es'?/4,28 s/:/4\.28 s/);
        assert.match(await get('[data-pocklington-repeat="16"]').innerText(),lang==='es'?/9,05 s/:/9\.05 s/);
        await click('.ensayos-previos summary');
        assert.match(await get('main').innerText(),lang==='es'?/4\.007/:/4,007/);
        await click('.ensayos-previos summary');
        assert.match(await get('main').innerText(),lang==='es'?/1\.056/:/1,056/);
        await fits();
        await screen('historia-'+lang+'-'+width,true);
        await click('header a[lang]');
        await page.waitForURL(lang==='es'?'**/historia-160/en/':'**/historia-160/');
      }
    }
    await page.setViewportSize({width:375,height:812});
    await visit('./?lang=es');
    await click('[data-listen-tour]');
    await screen('primer-reto');
    await click('[data-story-choice="0"]');
    assert((await get('.wn-story-hint').innerText()).length>0);
    await click('[data-story-choice="2"]');await click('[data-story-choice="1"]');
    assert.match(await state(),/plano/);
    assert((await page.evaluate(()=>window.readings.length))>=3);
    await screen('recorrido');
    await click('[data-story-view="line"]');
    assert.match(await state(),/recta/);
    await click('[data-story-view="plane"]');
    assert.match(await state(),/plano/);
    await click('[data-story-next]');
    assert.equal(await get('.wn-story-cube-vertex').count(),8);
    assert.equal(await get('.wn-story-cube-vertex.is-composite').count(),1);
    await screen('recorrido-cubo');
    await click('[data-story-next]');
    await get('#tourMount [data-assistant="juego"]').waitFor();
    await click('[data-story-close]');
    await open();
    await get('.wn-assistant-mode[data-mode=local]').waitFor();
    const reconnect=get('.wn-assistant-header > .wn-assistant-retry');
    await reconnect.waitFor();
    assert.match(await reconnect.innerText(),/reconectar/i);
    remote=true;
    await reconnect.click();
    await get('.wn-assistant-mode[data-mode=remote]').waitFor();
    await screen('bienvenida-chat');
    await click('.wn-assistant-minimize');
    await click('[data-assistant=resume]');
    await click('.wn-assistant-mic');
    await page.waitForFunction(()=>document.getElementById('whynot-assistant-message').value.includes('37'));
    await click('.wn-assistant-send');
    await get('.wn-assistant-log .wn-assistant-visual canvas').first().waitFor();
    assert.match(await state(),/n=37, vista=recta/);
    assert.equal(api.at(-1).message,'Mostrame el 37 en la recta');
    await ask('Ahora separá sus cifras');
    await get('.wn-assistant-log .wn-assistant-visual canvas').nth(1).waitFor();
    assert.match(await state(),/n=37, vista=plano/);
    await screen('conversacion');
    await get('.wn-assistant-visual button').last().click();
    assert(!(await get('#whynot-assistant').isVisible()));
    await click('[data-assistant=resume]');
    assert((await msg()).includes('n=37'));
    await ask('Mostrame el 25/32');
    await get('.wn-assistant-log a[href*="penteract_5d_12d_25_32"]').first().waitFor();
    await get('.wn-cube-chart button').first().waitFor();
    assert.equal(await get('.wn-cube-tabs button').count(),4);
    await click('.wn-cube-tabs button:last-child');
    await click('.wn-cube-chart button:last-child');
    assert.match(await get('.wn-cube-number').innerText(),/959\.673\.011\.027/);
    await get('.wn-cube-chart').scrollIntoViewIfNeeded();
    const checkFrame=async()=>assert(await page.evaluate(()=>{
      const d=document.querySelector('#whynot-assistant');
      const rect=d.getBoundingClientRect();
      const header=d.querySelector('header').getBoundingClientRect();
      const form=d.querySelector('.wn-assistant-form').getBoundingClientRect();
      return header.top>=rect.top && form.bottom<=rect.bottom && form.bottom>=rect.bottom-3;
    }), 'El encabezado y el campo de texto deben conservar su posición.');
    await checkFrame();
    await screen('cubo-chat');
    await ask('¿Cuántos cuartetos hay con 7 letras?');
    const slider=get('.wn-math input[type=range]');
    await slider.waitFor();
    assert.equal(await slider.inputValue(),'7');
    assert.deepEqual(await get('.wn-math-maxima strong').allTextContents(),['18','13','14','19']);
    await slider.fill('5');
    assert.deepEqual(await get('.wn-math-maxima strong').allTextContents(),['12','19','11','19']);
    await screen('cuartetos');
    await ask('Quiero jugar con un cuarteto');
    await get('.wn-math-options').waitFor();
    const quartetOption=await get('.wn-math-options button').getByText(/^[ABC] · 11$/).innerText();
    const choice=quartetOption[0].toLowerCase();
    replies.set('11',answer('es','Probemos esa opción.',{action:'answer_'+choice}));
    const beforeGameAnswer=api.length;
    await ask('11');
    await get('.wn-assistant-game').getByText(/Acertaste/).waitFor();
    assert.equal(api.length,beforeGameAnswer+1);
    assert.equal(api.at(-1).message,'11');
    assert.match(api.at(-1).activity,/cuarteto/);
    await checkFrame();
    await screen('reto');
    for(const game of ['recta','cubo']){
      const beforeLocalGame=api.length;
      await click('[data-view=play]');await click('[data-game='+game+']');
      let solution=109;
      if(game==='recta'){
        const clue=await get('.wn-assistant-game canvas').getAttribute('aria-label');
        const digits=clue.match(/(\d) decenas y (\d) unidades/);
        assert(digits,clue);
        solution=Number(digits[1]+digits[2]);
      }
      await get('.wn-assistant-game .wn-math-options button').getByText(new RegExp('^[ABC] · '+solution+'$')).click();
      assert.match(await get('.wn-assistant-game').innerText(),/Acertaste/);
      assert.equal(api.length,beforeLocalGame);
    }
    await click('.wn-assistant-reset');
    const beforeResearch=api.length;
    await click('.wn-assistant-research');
    assert.equal(ideas.length,0);
    const idea=get('.wn-math textarea');
    await idea.fill('¿Hay un cuadrado mágico con más de nueve primos?');
    assert.equal(api.length,beforeResearch+1);
    assert.equal(api.at(-1).message,'Quiero proponer una investigación');
    await click('.wn-math button[type=submit]');
    await get('.wn-math').getByText(/Gracias/).waitFor();
    assert.equal(ideas.length,1);
    await close();
    await click('[data-assistant=idea]');
    await get('.wn-math textarea').waitFor();
    assert.equal(ideas.length,1);
    await close();
    console.log('Recorrido, voz simulada, callbacks, tres juegos y buzón');
    await open();
    assert.match(await get('.wn-assistant-connection').innerText(),/DigitalOcean/);
    const weatherQuestion='¿Qué tiempo hace hoy en Madrid?';
    const firstHomeRequest=api.length;
    await ask(weatherQuestion);
    await get('.wn-assistant-log').getByText(replies.get(weatherQuestion).answer,{exact:true}).waitFor();
    assert.equal(api.length,firstHomeRequest+1);
    assert.equal(api.at(-1).message,weatherQuestion);
    await ask('¿Qué significa desaplanar?');
    await get('.wn-assistant-visual canvas').last().waitFor();
    assert.equal(api.length,firstHomeRequest+2);
    assert(!JSON.stringify(api.at(-1).history).includes('Madrid'));
    assert.match(api.at(-1).activity,/home/);
    await ask('What does unfolding mean?');
    await get('.wn-assistant-log').getByText('Read the tens and ones on the grid.').waitFor();
    assert.equal(api.at(-1).lang,'es');
    assert.equal(await get('.wn-assistant-log .wn-assistant-message').last().getAttribute('lang'),'en');
    await ask('¿Por qué el 97 es primo?');
    await get('.wn-assistant-log').getByText('El 97 solo es divisible por 1 y por 97.').waitFor();
    assert.equal(api.at(-1).lang,'es');
    await close();
    for(const article of pages)for(const lang of ['es','en']){
      await visit('./'+article+'/'+(lang==='es'?'':'en/'));
      await fits();
      await click('[data-read-paper]');
      assert.equal(await page.evaluate(()=>window.readings.at(-1)[0].slice(0,2)),lang);
      if(article==='hipercubo'&&lang==='es')await screen('articulo');
      await open();
      if(article==='hipercubo'){
        await ask(lang==='es'?'Activá el eje A':'Turn on axis A');
        await get('#toggleAxisA[aria-pressed=true]').waitFor();
        assert.equal((await get('#readoutNumber').textContent()).replace(/\D/g,''),'829251193');
        await ask(lang==='es'?'Apagá el eje A':'Turn off axis A');
        await get('#toggleAxisA[aria-pressed=false]').waitFor();
      }
      await close();
    }
    console.log('Reconexión y respuesta simuladas, seis publicaciones y controles del eje A');
    if(engine===chromium){
      for (const width of [375,1440]) {
        await page.setViewportSize({width,height:width===375?812:900});
        await visit('./?demo=1&lang=en');
        await fits();
        assert(await get('#wn-ask-input').isVisible());
        await get('#wn-ask-input').fill('Why are there circles?');
        await click('.wn-observatory-quick-ask');
        await get('#whynot-assistant.wn-docked[open]').waitFor();
        assert.equal(await page.evaluate(()=>document.querySelector('#whynot-assistant').matches(':modal')),false);
        assert.equal(await page.evaluate(()=>document.activeElement.id),'whynot-assistant-message');
        await get('.wn-assistant-log').getByText(/tiny dot/).waitFor();
        assert.equal(api.at(-1).message,'Why are there circles?');
        await close();
        await click('.wn-map-key summary');
        await get('.wn-key-topics button').getByText('22 letters',{exact:true}).click();
        assert.equal(await get('.wn-key-letters span').count(),22);
        assert.equal(await get('.wn-key-letters .used').count(),2);
        const beforeSuggestion=api.length;
        await click('.wn-key-ask');
        await get('.wn-assistant-log').getByText(/The 22 Hebrew letters/).waitFor();
        assert.equal(api.length,beforeSuggestion+1);
        assert.equal(api.at(-1).message,'Why are there 22 columns?');
        await close();
        assert.match(await get('#statusCounter').textContent(),/primes/);
        assert.match(await get('#btnGuideNext').innerText(),/Unfold/);
        const language=lang=>click('.wn-observatory-language [data-language='+lang+']');
        for(let step=1;step<=6;step++){
          assert.match(await get('#guidedTitle').innerText(),new RegExp('Step '+step+' of 6'));
          assert.doesNotMatch(await get('#guidedCard').innerText(),/Anterior|Explorar|Escuchar|Avanzado|Desaplanar/);
          if(step===1||step===4)await screen('demo-en-'+width+'-'+step);
          if(step===5){
            await get('#guidedSearchInput').fill('347969');
            await language('es');
            assert.match(await get('#guidedTitle').innerText(),/Paso 5 de 6/);
            await language('en');
            assert.equal(await get('#guidedSearchInput').inputValue(),'347969');
          }
          if(step<6)await click('#btnGuideNext');
        }
        await click('#btnExitGuide');
        assert.match(await get('#tlTitle').textContent(),/prime|quartet/i);
        assert.match(await get('.hud-right h2').textContent(),/Explore a number/);
        assert.match(await get('.time-controls a').first().getAttribute('href'),/hipercubo\/en\/$/);
        assert.match(await get('#towerModalTitle').textContent(),/50,847,534/);
        assert.match(await get('#vertical22ModalTitle').textContent(),/22/);
        assert.doesNotMatch(await get('#researchModalTitle').textContent(),/Investigaciones/);
        if(width===1440){
          await get('#oracleInput').fill('97');
          await click('#oracleForm button');
          assert.match(await get('#inspectorBody').innerText(),/Zman · time/);
          await screen('explorer-en');
          await click('#btnOpenTowerModal');
          await get('#towerModal').waitFor();
          await screen('tower-en');
          await click('#towerModal .btn-close');
        }
      }
      console.log('Demo completa en inglés, cambio de idioma, controles avanzados y oráculo');
      await page.setViewportSize({width:1440,height:900});
      for(const q of ['demo=1','q=97','feat=hypercube_4d_823251199','feat=penteract_5d_12d_25_32','feat=penteract_5d_26_32']){
        await page.goto(root+'?'+q);
        await get('#featuredList .feat-card').first().waitFor({state:'attached',timeout:15000});
        assert.equal(await get('#mobileHome').count(),0);
        await get('#whynot-assistant').waitFor({state:'attached'});
        assert.equal(await get('#wn-observatory-feature option').count(),28);
        if(q.startsWith('feat='))assert.equal(await get('.feat-card.is-active').getAttribute('data-id'),q.slice(5));
        if(q==='demo=1')assert(await get('#guidedCard').isVisible());
      }
      console.log('Observatorio y accesos directos originales');
      await visit('./?feat='+magicSquare+'&lang=en');
      await click('[data-topology="2"]');
      await click('[data-filter="2"]');
      await get('.holo-label').filter({hasText:'1,985,003,863'}).click();
      assert.match(await get('#statusCounter').textContent(),/No background primes/);
      const requests=api.length;
      await click('.wn-observation-ask');
      await ask('por que se ve asi');
      const response=get('.wn-assistant-log [data-role=assistant]').last();
      await response.getByText(/cuadrado mágico/).waitFor();
      assert.equal(api.length,requests+1);
      assert.equal(api.at(-1).featureId,magicSquare);
      assert.equal(api.at(-1).scene.activeNumber,'1985003863');
      assert.match(await response.innerText(),/1\.985\.003\.863 \+ 401\.585\.403\.463 \+ 801\.185\.803\.063 = 1\.204\.756\.210\.389/);
      assert.equal(await response.locator('.wn-assistant-listen').getAttribute('aria-label'),'Escuchar');
      await ask('Why does it look like this?');
      await response.getByText(/magic square/).waitFor();
      assert.equal(await response.locator('.wn-assistant-listen').getAttribute('aria-label'),'Listen');
      assert.equal(api.length,requests+2);
      await close();
      await visit('./?feat=broken_cube_47&lang=es');
      await click('#wn-observatory-toggle');
      const feature = get('#wn-observatory-feature');
      const ids=await feature.locator('option').evaluateAll(opts=>opts.map(x=>x.value).filter(Boolean));
      for(const id of ids){
        await feature.selectOption(id);
        assert.equal(await get('body').getAttribute('data-feature-id'),id);
        assert((await get('.wn-observatory-distinctive').innerText()).length>12,id);
        assert((await get('.wn-observatory-invitation').innerText()).includes('?'),id);
      }
      await feature.selectOption('broken_cube_47');
      for(const view of ['digits','nine','line','figure']){
        const b=get('.wn-observatory-representations [data-view="'+view+'"]');
        await b.click();
        assert.equal(await b.getAttribute('aria-pressed'),'true');
        assert.equal(await get('.holo-label').count(),8);
        assert.match(await state(),new RegExp('vista='+view));
      }
      const beforeLocalQuiz=api.length;
      await click('[data-assistant="constelacion"]');
      await get('.wn-scene-quiz').waitFor();
      assert.equal(await get('.wn-scene-quiz button').count(),3);
      await get('.wn-scene-quiz button').first().click();
      await get('.wn-scene-next-challenge').click();
      await get('.wn-scene-quiz').nth(1).waitFor();
      assert.notEqual(await get('body').getAttribute('data-feature-id'),'broken_cube_47');
      assert.equal(api.length,beforeLocalQuiz);
      await close();
      await visit('./?feat=broken_cube_47&lang=es');
      await click('.wn-inline-views [data-view="nine"]');
      assert.match(await state(),/vista=nine/);
      await click('.wn-inline-views [data-view="figure"]');
      await page.setViewportSize({width:375,height:812});
      await get('.holo-label.is-broken').click({timeout:10000});
      assert.match(await get('.wn-observation').innerText(),/713\.131/);
      await click('.wn-observatory-language [data-language=en]');
      assert.match(await get('.wn-observation').innerText(),/713,131/);
      assert.match(await get('.wn-observation-ask').innerText(),/Ask about this point/);
      assert.match(await get('#inspectorBody').textContent(),/Prime factors of 713,131/);
      await click('.wn-observatory-language [data-language=es]');
      assert.match(await get('.wn-observation').innerText(),/713\.131/);
      assert.match(await state(),/n=713131/);
      await screen('punto-elegido');
      await click('.wn-observation-ask');
      assert.equal(await page.evaluate(()=>document.activeElement.id),'whynot-assistant-message');
      await get('.wn-assistant-mode[data-mode=remote]').waitFor();
      assert.match(await msg(),/713\.131/);
      for (const [height, offsetTop] of [[410, 0], [320, 86]]) {
        await page.evaluate(({height, offsetTop}) => {
          Object.defineProperties(visualViewport, {
            height: { configurable: true, value: height },
            offsetTop: { configurable: true, value: offsetTop },
          });
          visualViewport.dispatchEvent(new Event('resize'));
        }, {height, offsetTop});
        await page.waitForFunction(() => {
          const point = document.querySelector('.holo-label.is-broken.is-active');
          const bounds = point.getBoundingClientRect();
          const topbar = document.querySelector('.hud-topbar').getBoundingClientRect();
          const chat = document.querySelector('#whynot-assistant').getBoundingClientRect();
          const send = document.querySelector('.wn-assistant-send').getBoundingClientRect();
          const hit = document.elementFromPoint((bounds.left + bounds.right) / 2, (bounds.top + bounds.bottom) / 2);
          return bounds.top >= topbar.bottom && bounds.bottom <= chat.top
            && send.bottom <= visualViewport.offsetTop + visualViewport.height
            && hit?.id === 'cosmosCanvas';
        });
        if (height === 410) {
          const tapVertex = async number => {
            const position = await page.evaluate(async number => {
              const appUrl = performance.getEntriesByType('resource').find(entry => entry.name.includes('/app.js?v=')).name;
              const { planetarium } = await (await import(appUrl)).ready;
              const vertex = planetarium.rigNodes.find(node => String(node.data.number) === number);
              const projected = vertex.pos.clone().project(planetarium.camera);
              return { x: (projected.x + 1) * innerWidth / 2, y: (1 - projected.y) * innerHeight / 2 };
            }, number);
            await page.mouse.click(position.x, position.y);
            await get('#whynot-assistant-title').getByText('Punto ' + Number(number).toLocaleString('es-AR'), {exact:true}).waitFor();
            assert.equal(await page.evaluate(() => document.activeElement.id), 'whynot-assistant-message');
          };
          await tapVertex('113731');
          await tapVertex('713131');
        }
      }
      await page.evaluate(() => {
        delete visualViewport.height;
        delete visualViewport.offsetTop;
        visualViewport.dispatchEvent(new Event('resize'));
      });
      await get('.holo-label.is-prime').first().waitFor();
      await ask('Why is this point composite?');
      const pointReply=get('.wn-assistant-log').getByText(/equals 47 × 15,173/);
      await pointReply.waitFor();
      assert.equal(await pointReply.locator('..').getAttribute('lang'),'en');
      assert.equal(api.at(-1).featureId,'broken_cube_47');
      assert.equal(api.at(-1).lang,'es');
      assert.match(api.at(-1).activity,/713131/);
      assert.equal(api.at(-1).scene.activeNumber,'713131');
      assert.equal(api.at(-1).scene.focus,'point');
      // El mock devuelve scene_point. Al reabrir, el chat debe mostrar la nueva selección.
      const afterPoint = (await state()).match(/n=(\d+)/)[1];
      assert.notEqual(afterPoint, '713131');
      await close();
      await click('.wn-observatory-language [data-language=en]');
      await click('.wn-observatory-quick-ask');
      await get('.wn-assistant-mode[data-mode=remote]').waitFor();
      assert.equal(await get('#whynot-assistant-title').innerText(),'Point '+BigInt(afterPoint).toLocaleString('en-US'));
      await screen('observatorio-chat-en');
      await close();
      console.log('27 constelaciones, cuatro vistas, consulta de vértice y estado bilingüe');
      await visit('./?feat='+tesseract+'&lang=en');
      await get('.feat-card.is-active[data-id="'+tesseract+'"]').waitFor({state:'attached'});
      assert.equal(await get('html').getAttribute('lang'),'en');
      await get('#wn-ask-input').waitFor();
      await click('.wn-observatory-quick-ask');
      await get('#whynot-assistant.wn-docked[open]').waitFor();
      await get('.wn-assistant-mode[data-mode=remote]').waitFor();
      const modeLabel=get('#whynot-assistant-mode-label');
      assert(await modeLabel.isVisible());
      assert.match(await modeLabel.innerText(),/DeepSeek/);
      const composer=get('#whynot-assistant-message');
      assert(await composer.isVisible());
      const assertSingleComposer=async()=>{
        assert(!(await get('#wn-ask-input').isVisible()));
        assert(await composer.evaluate(el=>document.activeElement===el));
      };
      await assertSingleComposer();
      const firstRequest=api.length;
      const history=[];
      for(const [question,answer] of tesseractReplies){
        await ask(question);
        const row=get('.wn-assistant-log [data-role=assistant]').filter({has:page.getByText(answer,{exact:true})});
        await row.waitFor();
        assert.equal(api.length,firstRequest+history.length/2+1,question);
        const sent=api.at(-1);
        assert.equal(sent.message,question);
        assert.equal(sent.lang,'en');
        assert.equal(sent.topic,'observatory');
        assert.equal(sent.featureId,tesseract);
        assert.match(sent.activity,/vista=/);
        assert.equal(sent.scene.layout,'hypercube_4d');
        assert.equal(sent.scene.points,16);
        assert.equal(sent.scene.primes,16);
        assert.deepEqual(sent.history,history);
        assert.equal(await row.getAttribute('lang'),'es');
        assert.equal(await row.locator('.wn-assistant-speaker').innerText(),'DeepSeek');
        await assertSingleComposer();
        history.push({role:'user',content:question},{role:'assistant',content:answer});
      }
      await ask(pizza);
      await get('.wn-assistant-log').getByText(replies.get(pizza).answer,{exact:true}).waitFor();
      assert.deepEqual(api.slice(firstRequest).map(request=>request.message),[...tesseractReplies.keys(),pizza]);
      assert.deepEqual(api.at(-1).history,history);
      await close();
      await get('#wn-ask-input').waitFor();
      console.log('Teseracto en inglés, tres seguimientos en español y rechazo de la receta por API simulada');
    }
    assert.deepEqual(errors,[]);
    console.log('OK');
  } finally {await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
