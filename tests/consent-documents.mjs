// node tests/consent-documents.mjs /path/to/sunland_ai_app
import {JSDOM} from 'jsdom';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const app = process.argv[2];
if (!app) throw Error('Specify the matching gateway checkout');
const ledger = await readFile(resolve(app,'supabase/migrations/20261220063351_consent_ledger.sql'),'utf8');
for (const kind of ['privacy','transfer']) {
  const html = await readFile(kind+'.html','utf8');
  const digest = createHash('sha256');
  for (const lang of ['zh','en','ja']) {
    const dom = new JSDOM(html,{url:'https://local.test/'+kind+'.html?lang='+lang,runScripts:'outside-only'});
    const w = dom.window;
    w.localStorage.lang = lang==='zh'?'en':'zh';
    w.eval([...w.document.scripts].at(-1).textContent);
    const article = w.document.querySelector('article');
    assert.equal(article.lang,lang);
    const text = [...article.querySelectorAll('h1,h2,p')].map((node,i) =>
      (i===0?'':node.previousElementSibling.tagName==='H2'?'\n':'\n\n')+node.textContent).join('')+'\n';
    assert.equal(text,await readFile(resolve(app,'assets/legal/'+kind+'.'+lang+'.txt'),'utf8'));
    digest.update(text);
    w.close();
  }
  const hash = digest.digest('hex');
  assert.ok(ledger.includes("('"+kind+"','1','"+hash+"')"));
  console.log(kind,hash);
}
