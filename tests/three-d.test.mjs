import test from 'node:test';
import assert from 'node:assert';
import {THREE_D_TOOLS, THREE_D_CONFIG} from '../lib/three-d.ts';

test('3D modeling board has required tools including Tripo3D, Rodin and Meshy with plans and features', () => {
 assert(Array.isArray(THREE_D_TOOLS), 'THREE_D_TOOLS should be an array');
 assert(THREE_D_TOOLS.length >= 6, 'Should have at least 6 3D modeling tools');
 
 const tripo = THREE_D_TOOLS.find(t => t.id === 'tripo3d');
 assert(tripo, 'Tripo3D must be included');
 assert.equal(tripo.company, 'Tripo AI');
 assert.equal(tripo.plans.free.price, '$0');
 assert.equal(tripo.plans.pro.price, '$19.90 / mo');
 assert(tripo.plans.studio, 'Tripo3D should have studio plan');
 assert(tripo.formats.includes('GLTF') && tripo.formats.includes('FBX') && tripo.formats.includes('OBJ'));
 assert.equal(tripo.features.autoRigging, true);
 assert.equal(tripo.features.retopology, true);

 const rodin = THREE_D_TOOLS.find(t => t.id === 'rodin');
 assert(rodin, 'Rodin must be included');
 assert.equal(rodin.plans.free.price, '$0');
 assert.equal(rodin.plans.pro.price, '$15.00 / mo');

 const meshy = THREE_D_TOOLS.find(t => t.id === 'meshy');
 assert(meshy, 'Meshy must be included');
 assert.equal(meshy.plans.free.price, '$0');
 assert.equal(meshy.plans.pro.price, '$20.00 / mo');

 const trellis = THREE_D_TOOLS.find(t => t.id === 'trellis');
 assert(trellis, 'Trellis must be included');
 assert.equal(trellis.plans.free.price, '$0');
});
