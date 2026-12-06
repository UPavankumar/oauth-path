import h from '../api/generate.js';
const app = process.argv[2];
const res = { s:200, status(c){this.s=c;return this}, setHeader(){}, json(o){ console.log(this.s, JSON.stringify(o).slice(0,2500)); } };
await h({ method:'POST', body:{ app } }, res);
