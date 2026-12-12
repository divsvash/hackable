import test from 'node:test';
import assert from 'node:assert/strict';
import {buildReadings,browserLabel,machineLine,screenLine,networkLine,candidateLine,ipLines} from './app/readings.mjs';

const base={browser:{languages:['en-IN','en'],width:390,height:844,pixelRatio:3,timeZone:'Asia/Calcutta'},device:{userAgent:'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/142.0.0.0 Mobile Safari/537.36',platform:'Android',logicalProcessors:8,memoryGiB:8,touchPoints:5},graphics:{renderer:'Adreno 740',vendor:'Qualcomm'},canvas:{hash:'a'.repeat(64)},audio:{hash:'b'.repeat(64)},rtc:{status:'complete',candidates:[{type:'host',address:'192.168.1.14',kind:'ip'}]},connection:{type:'wifi',effectiveType:'4g',downlink:10,rtt:50,protocol:'https:'},ip:{status:'idle',data:null}};

test('eleven readings, IP first',()=>{const rows=buildReadings(base);assert.equal(rows.length,11);assert.equal(rows[0].id,'ip');assert.ok(rows.every(r=>typeof r.how==='string'&&r.how.length>20))});
test('every reading waits for its own measurement',()=>{const rows=buildReadings({ip:{status:'idle'}});assert.equal(rows.find(r=>r.id==='label').ready,false);assert.equal(rows.find(r=>r.id==='ip').ready,true)});
test('unmeasured readings say not reported rather than inventing a value',()=>{const rows=buildReadings({ip:{status:'idle'}});assert.equal(rows.find(r=>r.id==='clock').value,'not reported');assert.equal(rows.find(r=>r.id==='ip').value,'not looked up')});
test('browser label from a real user agent',()=>{assert.equal(browserLabel(base.device.userAgent),'Chrome 142');assert.equal(browserLabel('Mozilla/5.0 (Macintosh) Version/17.2 Safari/605.1.15'),'Safari 17.2');assert.equal(browserLabel('curl/8'),null)});
test('machine and screen lines stay coarse',()=>{assert.equal(machineLine(base.device),'8 cores · 8 GiB memory · 5 touch points');assert.equal(screenLine(base.browser),'390 × 844 CSS px · 3×')});
test('network line keeps the protocol and drops wifi casing',()=>{assert.equal(networkLine(base.connection),'Wi-Fi · 4g class · ~10 Mbps · 50 ms round trip · https');assert.equal(networkLine({protocol:'https:'}),'https')});
test('candidates name mDNS apart from real addresses',()=>{assert.equal(candidateLine({candidates:[{address:'192.168.1.14',kind:'ip'},{address:'abcd-1234.local',kind:'mdns'}]}),'192.168.1.14 (local IP) · abcd-1234.local (mDNS name)');assert.equal(candidateLine({candidates:[]}),null)});
test('a failed lookup is one honest line, not three',()=>{const row=ipLines({status:'error'});assert.equal(row.value,'the lookup didn’t answer');assert.match(row.detail,/Not the same as hidden/)});
test('a server answer is named as such',()=>{const rows=buildReadings({...base,ip:{status:'ready',data:{ip:'203.0.113.42',area:'Delhi, India',provider:'Example ISP',asn:'AS64500',source:'server'}}});const row=rows[0];assert.equal(row.value,'203.0.113.42');assert.equal(row.detail,'Delhi, India · Example ISP · AS64500');assert.match(row.how,/Answer came from server/)});
