'use strict';
const MON='january february march april may june july august september october november december'.split(' ');
const cap=s=>s[0].toUpperCase()+s.slice(1);
const M3='(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\\.?';
const PROSE=[[new RegExp('^\\d{1,2}(?:st|nd|rd|th)? '+M3+',? (20\\d\\d)\\b','i'),1,2],[new RegExp('^'+M3+' \\d{1,2}(?:st|nd|rd|th)?,? (20\\d\\d)\\b','i'),1,2],[new RegExp('^'+M3+',? (20\\d\\d)\\b','i'),1,2]];
const mon=x=>MON.findIndex(m=>m.startsWith(x.toLowerCase().slice(0,3)))+1;
function split(text){const out=[];let sec='';
 for(let raw of text.replace(/\r/g,'').split('\n')){let l=raw.trim();if(!l||/^(```|---+|===+)/.test(l))continue;
  const h=/^#{1,6}\s+(.*)$/.exec(l)||/^\*\*([^*]+?):?\*\*:?$/.exec(l)||(/^[^.!?]{2,50}:$/.test(l)&&!/^[-*•]/.test(l)?[0,l.slice(0,-1)]:null);
  if(h){sec=h[1].replace(/\*\*/g,'').replace(/:$/,'').trim();continue}
  l=l.replace(/^([-*•–]|\d{1,3}[.)])\s+/,'').replace(/\*\*/g,'');let date='';
  const d=/^\[?\(?(\d{4})-(\d{2})(?:-\d{2})?[^\])\s]*\)?\]?\s*[-–—:]?\s*/.exec(l);if(d&&+d[2]>=1&&+d[2]<=12){date=d[1]+'-'+d[2];l=l.slice(d[0].length)}
  else{const u=/^[\[(](unknown|no date|undated|date unknown)[\])]\s*[-–—:]?\s*/i.exec(l);if(u)l=l.slice(u[0].length)}
  let guess=false;const g=/^[\[(](stated|observed|inferred|assumed|guess(?:ed)?|confirmed|saved|memory|fact)[\])]\s*[-–—:]?\s*/i.exec(l);if(g){guess=/^(inferred|assumed|guess)/i.test(g[1]);l=l.slice(g[0].length)}
  if(!date)for(const[re,a,b]of PROSE){const p=re.exec(l);if(!p)continue;const rest=l.slice(p[0].length),q=/^\s*(?:\([^)]{1,30}\)\s*)?[:–—-]\s*/.exec(rest);if(q){date=p[b]+'-'+String(mon(p[a])).padStart(2,'0');l=rest.slice(q[0].length)}break}
  if(!l)continue;
  const parts=l.length>220?l.match(/[^.!?]+(?:[.!?]+(?=\s|$)|$)|[^.!?]+[.!?]+/g).map(x=>x.trim()).filter(Boolean):[l];
  for(const p of parts)out.push({text:p,date,sec,...(guess?{guess}:{})})}
 return out}
const RULES=[
 ['plan',5,/\b(plans? to|^(?:user )?plans(?= [a-z])|planning (to|a|an|on|for|her|his|their)|(is|are|am|'s) (about|going|due|hoping|preparing) to|(preparing|training|saving|applying) (for|up|to)|intends? to|hopes? to|upcoming|looking for (a|an|new)|(?:user|he|she|they|i|we|it) will)\b/i,'This was a plan. It has probably happened by now, or been dropped.'],
 ['age',5,/\b(\d{1,3})[ -]?(?:years?|yrs?|months?|weeks?|days?)[ -]old\b|\baged? (\d{1,3})\b|\b(?:is|are|turned|turning|just turned) (\d{1,2})(?=\s*(?:[.,;)]|and\b|now\b|$))/i,'An age goes wrong by itself, once a year.'],
 ['time',4,/\b(today|tonight|yesterday|tomorrow|this (?:week|month|year|morning|summer|winter|spring|autumn|fall)|(?:last|next) (?:week|month|year|summer|winter|spring|autumn|fall|semester)|recently|lately|just (?:started|moved|got|bought|finished|quit|left|had)|soon|(?:days|weeks|months|years) ago)\b/i,'This says when, but only compared to the day it was written.'],
 ['now',3,/\b(current(?:ly)?|at the moment|these days|right now|for now|still|now|(?:on hold|paused?|on pause)|for the time being|temporar(?:y|ily)|so far|not yet|in progress|working on|waiting (?:for|on|to))\b/i,'True then. Is it still?'],
 ['health',3,/\b(medications?|medicines?|taking \d|\d+ ?mg|prescribed|diagnos\w+|recovering|surgery|therap(?:y|ist)|pregnan\w+|allerg\w+|injur\w+|symptoms?)\b/i,'Health facts change, and a stale one can matter. Check this one yourself.'],
 ['life',2,/\b(works? (?:at|as|for|in|from)|job|employed|boss|manager|lives? (?:in|at|with|alone)|moved to|rents?|married|engaged|divorc\w+|separated|dating|girlfriend|boyfriend|partner|roommate|flatmate|student|studying|stud(?:y|ies) at|enrolled|(?:in|starting) (?:\w+ )?(?:grade|school|college|university)|unemployed|retired)\b/i,'Jobs, homes and relationships move on.'],
 ['tool',2,/\b(GPT-?[3-9][\w.]*|ChatGPT ?\d[\w.]*|Claude (?:\w+ )?\d[\w.]*|Gemini \d[\w.]*|iPhone \d+\w*|Pixel \d+\w*|Windows \d+|macOS \w+|version \d[\w.]*)\b/i,'Versions get replaced.'],
 ['money',2,/(?:[$€£]\s?\d[\d.,]*k?|\b\d[\d.,]*k? ?(?:dollars|euros|pounds|usd|eur|gbp)\b)|\b(?:salary|budget|debts?|savings)\b/i,'Amounts change.'],
 ['want',2,/\b(wants? (?:to|it|the|a|an)|willing to|offered to|consider(?:s|ed|ing)|undecided|unsure|not sure|deciding|thinking (?:about|of)|lost interest|tired of|bored|worried|frustrat\w+|excited)\b/i,'What someone wants or feels changes faster than who they are.'],
 ['guess',3,/\b(seems?|appears?|probably|possibly|perhaps|maybe|might|likely|presumably|apparently|suggests?|may (?:be|have|prefer|want|like|need|not))\b/i,'Your AI guessed this. You may never have said it.']];
function year(s){const m=[...s.matchAll(/\b(?:(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?) )?(20\d\d)\b/gi)];return m.map(x=>({m:x[1]?mon(x[1]):0,y:+x[2]}))}
function check(item,today){const R=[];let score=0;const t=item.text;
 for(const[k,w,re,why]of RULES){const m=re.exec(t);if(m){R.push({k,why,hit:m[0]});score+=w}}
 if(item.guess&&!R.some(r=>r.k==='guess')){R.push({k:'guess',why:'Your AI guessed this. You may never have said it.',hit:''});score+=3}
 if(R.some(r=>r.k==='plan'||r.k==='now')){const past=year(t).find(d=>d.y<today.y||(d.y===today.y&&d.m&&d.m<today.m));if(past){R.unshift({k:'past',why:'It points at '+(past.m?cap(MON[past.m-1])+' ':'')+past.y+', and that\u2019s over.',hit:String(past.y)});score+=4}}
 if(item.date&&score){const[y,m]=item.date.split('-').map(Number),old=(today.y-y)*12+today.m-m;if(old>=6)score+=Math.min(4,Math.floor(old/6))}
 return{...item,reasons:R,score,suggest:suggest(item)}}
function suggest(item){const n=RULES[1][2].exec(item.text);if(!n||!item.date||/months?|weeks?|days?/i.test(n[0]))return'';
 const a=+(n[1]||n[2]||n[3]);if(!(a>0&&a<120))return'';const[y,mo]=item.date.split('-').map(Number);
 return item.text.replace(/\s*[.]?$/,'')+' (true in '+cap(MON[mo-1])+' '+y+', so born '+(y-a-1)+' or '+(y-a)+')'}
const STOP=new Set('user users the a an is are was has have had to of in on for and with that this their his her they he she it likes prefers'.split(' '));
const words=s=>new Set(s.toLowerCase().replace(/[^\p{L}\p{N} ]/gu,' ').split(/\s+/).filter(w=>w&&!STOP.has(w)));
function twins(items){const W=items.map(i=>words(i.text));items.forEach((a,i)=>{for(let j=0;j<i;j++){let n=0;for(const w of W[i])if(W[j].has(w))n++;const u=W[i].size+W[j].size-n;
  if(n>=2&&n/u>=.5){const same=n===u,b=items[j];if(!same&&a.date&&b.date&&a.date!==b.date){const[o,w]=a.date>b.date?[b,a]:[a,b];o.reasons.unshift({k:'twin',why:'A newer line says nearly the same, and may be the right one: \u201c'+w.text+'\u201d',hit:''});o.score+=4;break}a.reasons.push({k:'twin',why:(same?'Says the same as: \u201c':'Nearly the same as another line. If they disagree, only one is right: \u201c')+items[j].text+'\u201d',hit:''});a.score+=same?2:4;break}}});return items}
const toks=s=>s.toLowerCase().replace(/[\u2018\u2019]/g,"'").replace(/[^\p{L}\p{N}' ]/gu,' ').split(/\s+/).filter(Boolean);
const WEAK=new Set('about after all also any as at be been before being but by can could did do does don\'t doesn\'t even every from get gets if into its just like made make makes more most much no not off only onto or other out over own really same so some someone something than them then there these those through too under up very was were what when where which while who whom whose will would wants want says said thinks suggested asked told mentioned prefers likes'.split(' '));
function overtaken(items){const P=items.map(x=>{const t=toks(x.text),m=new Map();for(let i=0;i+3<=t.length;i++){const g=t.slice(i,i+3);if(g.filter(w=>!STOP.has(w)&&!WEAK.has(w)&&!/^\d+$/.test(w)).length>=2)m.set(g.join(' '),1)}return m});
 const N=new Map();P.forEach(m=>m.forEach((_,k)=>N.set(k,(N.get(k)||0)+1)));
 items.forEach((a,i)=>{if(a.reasons.some(r=>r.k==='twin'))return;for(let j=items.length-1;j>=0;j--){if(j===i)continue;const b=items[j];if(b.reasons.some(r=>r.k==='twin'&&r.why.includes(a.text)))continue;const later=a.date&&b.date?(b.date>a.date||(b.date===a.date&&j>i)):j>i&&!a.date===!b.date;if(!later)continue;
  const hit=[...P[i].keys()].find(k=>P[j].has(k)&&N.get(k)<=5);if(hit){a.reasons.unshift({k:'later',why:'A later line is about the same thing, and may have replaced this one: \u201c'+b.text+'\u201d',hit:''});a.score+=4;break}}});return items}
function scan(text,today){return overtaken(twins(split(text).map(i=>check(i,today)))).map((x,i)=>({...x,i}))}
function handoff(items,ans,today){const on=today.d+' '+cap(MON[today.m-1])+' '+today.y;const G={yes:[],un:[],open:[]};
 for(const x of items){const a=ans[x.i]||{};if(a.v==='drop')continue;const old=x.date?' (from '+cap(MON[+x.date.slice(5)-1])+' '+x.date.slice(0,4)+')':'';
  if(a.v==='yes')G.yes.push(x.text);else if(a.v==='changed'&&(a.t||'').trim())G.yes.push(a.t.trim());else if(a.v==='open')G.open.push(x.text+old);else G.un.push(x.text+old)}
 let s='# What to know about me\n\nThis is a record, not a script. If something here matters to an answer and could have changed, ask me first.\n';
 const add=(h,n,l)=>{if(l.length)s+='\n## '+h+'\n'+n+'\n\n'+l.map(x=>'- '+x).join('\n')+'\n'};
 add('I checked these on '+on,'True on that day.',G.yes);add('Not checked','Copied from an older memory. Some of it may be out of date.',G.un);add('Left open','Don\u2019t assume an answer. Find out with me.',G.open);return s}
if(typeof module!=='undefined')module.exports={split,check,scan,handoff,suggest};
