import test from 'node:test';import assert from 'node:assert/strict';import {lure,lookalikes,providerName,registrable,LURE_LINK} from './app/phishing.mjs';
test('lure uses only supplied readings',()=>{const l=lure({provider:'AS55836 Example Net',area:'Delhi, India'});assert.ok(l.personal);assert.match(l.text,/^Example Net: /);assert.match(l.text,/Delhi, India/);assert.ok(l.text.includes(LURE_LINK))});
test('missing readings give a generic non-personal lure',()=>{const l=lure({});assert.equal(l.personal,false);assert.doesNotMatch(l.text,/undefined|null/)});
test('lure link sits on a reserved example domain',()=>assert.match(LURE_LINK,/\.example\//));
test('lookalikes are computed by the URL parser',()=>{const [d,s,sub]=lookalikes();assert.equal(d.host,'goog1e.com');assert.equal(s.host,'xn--ggle-55da.com');assert.notEqual(s.shown,s.host);assert.equal(sub.owner,'account-check.example');assert.equal(registrable('a.b.c.com'),'c.com')});
test('provider name strips an ASN prefix only',()=>{assert.equal(providerName('AS1 Foo'),'Foo');assert.equal(providerName(''),null);assert.equal(providerName(5),null)});
