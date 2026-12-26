// The detail names and overrides resolve as documented, and bad values are refused.
import assert from 'node:assert/strict';
import {resolve,PRESETS,apply} from '../site/detail.js';
import {DEV} from '../site/lod.js';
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
apply(resolve('full'));assert.equal(DEV.sh,3);assert.equal(DEV.lod,1);
console.log('detail ok');
