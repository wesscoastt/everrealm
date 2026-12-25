import { unheard } from '../src/world/ground';
// Every block that can be stood on has its own footstep (src/world/ground.ts).
const left = unheard();
if (left.length) { console.error('No footstep for: ' + left.join(', ')); process.exit(1); }
console.log('Every solid block has a footstep.');
