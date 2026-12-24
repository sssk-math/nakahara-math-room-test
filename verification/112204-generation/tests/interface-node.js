import {runInterfaceTests} from './interface-test.js';
import {writeFileSync} from 'node:fs';
const {summary,baseline,examBaseline}=runInterfaceTests();
const out={env:process.version,...summary,peakRssBytes:process.resourceUsage().maxRSS*1024};
writeFileSync(new URL('../report/interface-node.json',import.meta.url),JSON.stringify(out,null,2));
writeFileSync(new URL('../data/node-rounds-canonical.json',import.meta.url),JSON.stringify(baseline.map(JSON.parse)));
writeFileSync(new URL('../data/node-exams-canonical.json',import.meta.url),JSON.stringify(examBaseline.map(JSON.parse)));
console.log(out);
