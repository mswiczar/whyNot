// Ejecutar contra una copia local. La simulación no hace llamadas externas.
const {chromium, webkit} = require('playwright-core');
const assert = require('node:assert/strict');
const root = process.env.WHYNOT_TEST_URL || 'http://127.0.0.1:8470/';
assert(['127.0.0.1','localhost'].includes(new URL(root).hostname));
const out = process.env.WHYNOT_SCREENSHOTS;
const engine = process.env.WHYNOT_WEBKIT ? webkit : chromium;
const pages = ['hipercubo','dimension-arbitraria','cuadrado-magico'];

async function run() {
  const browser = await engine.launch({headless:true, timeout:30000, executablePath:process.env.WHYNOT_BROWSER || undefined,
    args:engine===chromium ? ['--enable-unsafe-swiftshader','--disable-background-networking'] : []});
  try {
    const page = await browser.newPage({viewport:{width:375,height:812},locale:'es-AR',reducedMotion:'reduce'});
    page.setDefaultTimeout(6000);
    const errors = [];
    const api = [], ideas = [];
    let remote = false;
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
      const body=request.postDataJSON();
      api.push(body);
      return route.fulfill({json:{answer:body.lang==='en'?'Read the tens and ones on the grid.':'Probá las decenas y las unidades.',action:body.topic==='observatory'?'scene_point':'ver_plano',sources:['number']}});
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
      assert.equal(await page.evaluate(()=>window.readings.length),0);
      if([320,375,1440].includes(w)) await screen('portada-'+w,w===1440);
      await click('.mh-unfold');
      assert.match(await state(),/plano/);
      await click('[data-mh-lang=en]');
      assert.equal(await get('html').getAttribute('lang'),'en');
      assert.match(await get('.mh-open').getAttribute('href'),/demo=1&lang=en/);
      await fits();
      await open();
      await get('.wn-assistant-research').waitFor();
      assert(await page.evaluate(()=>{const d=document.querySelector('dialog[open]');return d.scrollWidth<=d.clientWidth+1;}));
      await close();
    }
    console.log('Portada ES/EN y chat sin desborde en seis anchos');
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
    await screen('bienvenida-chat');
    await click('.wn-assistant-minimize');
    await click('[data-assistant=resume]');
    await click('.wn-assistant-mic');
    await page.waitForFunction(()=>document.getElementById('whynot-assistant-message').value.includes('37'));
    assert.equal(api.length,0);
    await click('.wn-assistant-send');
    assert.match(await state(),/n=37, vista=recta/);
    await ask('Ahora separá sus cifras');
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
    assert.equal(await slider.inputValue(),'7');
    assert.deepEqual(await get('.wn-math-maxima strong').allTextContents(),['18','13','14','19']);
    await slider.fill('5');
    assert.deepEqual(await get('.wn-math-maxima strong').allTextContents(),['12','19','11','19']);
    await screen('cuartetos');
    await ask('Quiero jugar con un cuarteto');
    await get('.wn-math-options').waitFor();
    await ask('11');
    assert.match(await msg(),/Acertaste/);
    await checkFrame();
    await screen('reto');
    for(const game of ['recta','cubo']){
      await click('[data-view=play]');await click('[data-game='+game+']');
      await ask(game==='recta'?'37':'109');
      assert.match(await get('.wn-assistant-game').innerText(),/Acertaste/);
    }
    await click('.wn-assistant-reset');await click('.wn-assistant-research');
    assert.equal(ideas.length,0);
    const idea=get('.wn-math textarea');
    await idea.fill('¿Hay un cuadrado mágico con más de nueve primos?');
    await click('.wn-math button[type=submit]');
    await get('.wn-math').getByText(/Gracias/).waitFor();
    assert.equal(ideas.length,1);
    await close();
    await click('[data-assistant=idea]');
    await get('.wn-math textarea').waitFor();
    assert.equal(ideas.length,1);
    await close();
    assert.equal(api.length,0);
    console.log('Recorrido, voz simulada, callbacks, tres juegos y buzón');
    remote=true;
    await open();
    assert.match(await get('.wn-assistant-connection').innerText(),/DigitalOcean/);
    await ask('¿Qué tiempo hace hoy en Madrid?');
    assert.equal(api.length,0);
    assert.match(await msg(),/Este espacio es para jugar con números/);
    await ask('¿Qué significa desaplanar?');
    await get('.wn-assistant-visual canvas').last().waitFor();
    assert.equal(api.length,1);
    assert(!JSON.stringify(api).includes('Madrid'));
    assert.match(api[0].activity,/home/);
    await ask('What does unfolding mean?');
    await get('.wn-assistant-log').getByText('Read the tens and ones on the grid.').waitFor();
    assert.equal(api.at(-1).lang,'en');
    assert.equal(await get('.wn-assistant-log .wn-assistant-message').last().getAttribute('lang'),'en');
    await ask('¿Por qué el 97 es primo?');
    await get('.wn-assistant-log .wn-assistant-visual').nth(2).waitFor();
    assert.equal(api.at(-1).lang,'es');
    await close();
    remote=false;
    for(const article of pages)for(const lang of ['es','en']){
      await visit('./'+article+'/'+(lang==='es'?'':'en/'));
      await fits();
      await click('[data-read-paper]');
      assert.equal(await page.evaluate(()=>window.readings.at(-1)[0].slice(0,2)),lang);
      if(article==='hipercubo'&&lang==='es')await screen('articulo');
      await open();
      if(article==='hipercubo'){
        await ask(lang==='es'?'Activá el eje A':'Turn on axis A');
        assert.equal(await get('#toggleAxisA').getAttribute('aria-pressed'),'true');
        assert.equal((await get('#readoutNumber').textContent()).replace(/\D/g,''),'829251193');
        await ask(lang==='es'?'Apagá el eje A':'Turn off axis A');
        assert.equal(await get('#toggleAxisA').getAttribute('aria-pressed'),'false');
      }
      await close();
    }
    console.log('Respuesta de IA simulada, límite temático, seis publicaciones y controles A');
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
        await close();
        await click('.wn-map-key summary');
        await get('.wn-key-topics button').getByText('22 letters',{exact:true}).click();
        assert.equal(await get('.wn-key-letters span').count(),22);
        assert.equal(await get('.wn-key-letters .used').count(),2);
        await click('.wn-key-ask');
        await get('.wn-assistant-log').getByText(/The 22 Hebrew letters/).waitFor();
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
      await visit('./?feat=magic_square_3x3_strict_9of9_b10&lang=en');
      await click('[data-topology="2"]');
      await click('[data-filter="2"]');
      await get('.holo-label').filter({hasText:'1,985,003,863'}).click();
      assert.match(await get('#statusCounter').textContent(),/No background primes/);
      const requests=api.length;
      await click('.wn-observation-ask');
      await ask('por que se ve asi');
      const response=get('.wn-assistant-log [data-role=assistant]').last();
      await response.getByText(/cuadrado mágico/).waitFor();
      assert.match(await response.innerText(),/1\.985\.003\.863 \+ 401\.585\.403\.463 \+ 801\.185\.803\.063 = 1\.204\.756\.210\.389/);
      assert.equal(await response.locator('.wn-assistant-listen').getAttribute('aria-label'),'Escuchar');
      await ask('Why does it look like this?');
      await response.getByText(/magic square/).waitFor();
      assert.equal(await response.locator('.wn-assistant-listen').getAttribute('aria-label'),'Listen');
      assert.equal(api.length,requests);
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
      await click('[data-assistant="constelacion"]');
      await get('.wn-scene-quiz').waitFor();
      assert.equal(await get('.wn-scene-quiz button').count(),3);
      await get('.wn-scene-quiz button').first().click();
      await get('.wn-scene-next-challenge').click();
      await get('.wn-scene-quiz').nth(1).waitFor();
      assert.notEqual(await get('body').getAttribute('data-feature-id'),'broken_cube_47');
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
      remote=true;
      await click('.wn-observation-ask');
      assert.equal(await page.evaluate(()=>document.activeElement.id),'whynot-assistant-message');
      await get('.wn-assistant-mode[data-mode=remote]').waitFor();
      assert.match(await msg(),/713\.131/);
      await ask('Why is this point composite?');
      await get('.wn-assistant-log').getByText(/Read the tens/).waitFor();
      assert.equal(api.at(-1).featureId,'broken_cube_47');
      assert.equal(api.at(-1).lang,'en');
      assert.match(api.at(-1).activity,/713131/);
      // The mock returns scene_point, so the second opening must follow the new selection.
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
    }
    assert.deepEqual(errors,[]);
    console.log('OK');
  } finally {await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
