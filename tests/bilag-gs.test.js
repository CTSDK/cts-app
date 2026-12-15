// Kør: node tests/bilag-gs.test.js  (opdigtede data)
// Test af tilfoejTilBilag_ 2.7.1 med falske ark (flush + tilbagelæsning)
const fs=require('fs'),vm=require('vm'),assert=require('assert');
function ark(navn, rows){ // rows: 2D array, 1-indexed sheet
  const data=rows.map(r=>r.slice());
  const sh={navn,data,getName:()=>navn,getLastRow:()=>data.length,getMaxRows:()=>1000,insertRowsAfter(){},
    getRange(r,c,n=1,k=1){ if(typeof r==='string'){const m=r.match(/([A-Z])(\d+):([A-Z])(\d+)/);r=+m[2];c=m[1].charCodeAt(0)-64;n=+m[4]-r+1;k=m[3].charCodeAt(0)-m[1].charCodeAt(0)+1;}
      return {setNumberFormat(){return this;},
        setValues(v){ if(sh.tab) return this; v.forEach((row,i)=>{while(data.length<r+i)data.push([]);row.forEach((x,j)=>data[r+i-1][c+j-1]=x);}); return this;},
        getDisplayValues(){const out=[];for(let i=0;i<n;i++){const row=[];for(let j=0;j<k;j++){const x=(data[r+i-1]||[])[c+j-1];row.push(x===undefined?'':String(x));}out.push(row);}return out;},
        getValues(){return this.getDisplayValues();}};}};
  return sh;}
let flushes=0;
const ctx={console,SpreadsheetApp:{flush:()=>flushes++},DriveApp:{getFileById:()=>({getUrl:()=>'url'})},Utilities:{formatDate:()=>''}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(__dirname + '/../apps-script/Code.gs','utf8'),ctx);
ctx.bilagKoblinger_=()=>({}); ctx.sikrRaekker_=()=>{};
function kør(tab){
  const bilag=ark('Bilag',[['Bilagsnr','År'],['B195',2026]]); bilag.tab=tab;
  const konto=ark('Kontoplan',[[],[],['2020','Varekøb']]);
  const oss={getName:()=>'CTS Økonomi',getSheetByName:n=>n==='Bilag'?bilag:n==='Kontoplan'?konto:null};
  const lego={getSheetByName:()=>null};
  const plan=[['B196','fil','','','','','2026-12-16','Varekøb','2020','LEGO','100','DKK','Lego','']];
  const info=[]; let n,fejl=null; try{n=ctx.tilfoejTilBilag_(lego,oss,plan,info);}catch(e){fejl=e.message;}
  return {n,info,fejl,bilag};}
let r=kør(false); console.log(r.info); assert.strictEqual(r.n,1); assert.ok(/kontrolleret: 1 af 1 står i Bilag \(række 3–3\)$/.test(r.info[r.info.length-1])); assert.ok(flushes>=1);
r=kør(true); console.log(r.info, r.fejl); assert.ok(/MANGLER: B196/.test(r.info.join())); assert.ok(r.fejl);
console.log('OK');
