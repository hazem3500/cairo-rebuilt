// The detail names and overrides resolve as documented, and bad values are refused.
import assert from 'node:assert/strict';
import {resolve,PRESETS,apply} from '../site/detail.js';
import {DEV,sfx} from '../site/lod.js';
assert.equal(resolve(undefined,false,undefined).name,'full');
assert.equal(resolve(undefined,true,'low').name,'phone');
assert.equal(resolve(undefined,true,undefined).name,'full');
assert.equal(resolve(undefined,false,'low').name,'full');
assert.deepEqual({...resolve('full')},{name:'full',...PRESETS.full});
const l=resolve({name:'laptop',lodBias:.5,shadows:'off'});
assert.equal(l.lodBias,.5);assert.equal(l.shadows,'off');assert.equal(l.drawDistance,PRESETS.laptop.drawDistance);
assert.throws(()=>resolve('huge'),/not one of/);
assert.throws(()=>resolve({crowd:0}),/above 0/);
assert.throws(()=>resolve({shadows:'some'}),/shadows/);
apply(resolve('phone'));assert.equal(DEV.sh,1);assert.equal(DEV.dd,PRESETS.phone.drawDistance);
assert.equal(DEV.pr,PRESETS.phone.props);assert.equal(DEV.pl,PRESETS.phone.peopleLod);assert.equal(DEV.bd,PRESETS.phone.buildingLod);assert.equal(DEV.xs,true);assert.equal(sfx(false),'_xs');assert.equal(sfx(false,false),'_s');
apply(resolve('full'));assert.equal(DEV.sh,3);assert.equal(DEV.lod,1);assert.equal(DEV.pr,1);assert.equal(DEV.pl,1);assert.equal(DEV.bd,1);assert.equal(DEV.xs,false);assert.equal(sfx(false),'');assert.equal(sfx(true),'_s');
assert.equal(resolve({name:'laptop',props:.3}).props,.3);assert.throws(()=>resolve({props:0}),/above 0/);assert.throws(()=>resolve({peopleLod:-1}),/above 0/);
console.log('detail ok');
