'use strict';
// Test-only byte-preserved previous production adapter. No production routing.
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto'),assert=require('node:assert/strict');
const bytes=fs.readFileSync(path.join(__dirname,'legacy-112204_mathlab.js'));
const SHA256='8bc411fc7ea14dea999b97fb657d680f9f8722d22c5449cd7bd384129f62f99b';
assert.equal(createHash('sha256').update(bytes).digest('hex'),SHA256,'previous production adapter bytes changed');
module.exports={bytes,source:bytes.toString('utf8'),SHA256};
