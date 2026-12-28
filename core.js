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
 ['now',3,/\b(current(?:ly)?|at the moment|these days|right now|for now|still|now|(?:on hold|paused?|on pause)|for the time being|temporar(?:y|ily)|so far|not yet|in progress|working on|waiting (?:for|on|to))\b/i,'True when it was saved. Is it still?'],
 ['health',3,/\b(medications?|medicines?|taking \d|\d+ ?mg|prescribed|diagnos\w+|recovering|surgery|therap(?:y|ist)|pregnan\w+|allerg\w+|injur\w+|symptoms?)\b/i,'Health facts change, and a stale one can matter. Check this one yourself.'],
 ['life',2,/\b(works? (?:at|as|for|in|from)|job|employed|boss|manager|lives? (?:in|at|with|alone)|moved to|rents?|married|engaged|divorc\w+|separated|dating|girlfriend|boyfriend|partner|roommate|flatmate|student|studying|stud(?:y|ies) at|enrolled|(?:in|starting) (?:\w+ )?(?:grade|school|college|university)|unemployed|retired)\b/i,'Jobs, homes and relationships move on.'],
 ['tool',2,/\b(GPT-?[3-9][\w.]*|ChatGPT ?\d[\w.]*|Claude (?:\w+ )?\d[\w.]*|Gemini \d[\w.]*|iPhone \d+\w*|Pixel \d+\w*|Windows \d+|macOS \w+|version \d[\w.]*)\b/i,'Versions get replaced.'],
 ['money',2,/(?:[$€£]\s?\d[\d.,]*k?|\b\d[\d.,]*k? ?(?:dollars|euros|pounds|usd|eur|gbp)\b)|\b(?:salary|budget|debts?|savings)\b/i,'Amounts change.'],
 ['want',2,/\b(wants? (?:to|it|the|a|an)|willing to|offered to|consider(?:s|ed|ing)|undecided|unsure|not sure|deciding|thinking (?:about|of)|lost interest|tired of|bored|worried|frustrat\w+|excited)\b/i,'What someone wants or feels changes faster than who they are.'],
 ['guess',3,/\b(seems?|appears?|probably|possibly|perhaps|maybe|might|likely|presumably|apparently|suggests?|may (?:be|have|prefer|want|like|need|not))\b/i,'Your AI guessed this. You may never have said it.']];
const MW='(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\.?';
const DATES=new RegExp('\\b(20\\d\\d)-(\\d\\d)(?:-(\\d\\d))?\\b|\\b(?:(\\d{1,2})(?:st|nd|rd|th)? )?'+MW+'(?: (\\d{1,2})(?:st|nd|rd|th)?,?)?,? (20\\d\\d)\\b|\\b(20\\d\\d)\\b','gi');
function year(s){return[...s.matchAll(DATES)].map(x=>x[1]?{m:+x[2],d:+(x[3]||0),y:+x[1],at:x.index}:x[7]?{m:mon(x[5]),d:+(x[4]||x[6]||0),y:+x[7],at:x.index}:{m:0,d:0,y:+x[8],at:x.index})}
const gone=(d,t)=>d.y<t.y||(d.y===t.y&&d.m&&(d.m<t.m||(d.m===t.m&&d.d&&d.d<t.d)));
const DUE=/\b(expires?|expiring|expiry|expiration|(?:valid|good|open|closed|away|off) (?:until|till|through)|ends|ending|renews|renewal|deadline|starts|begins)\b/i,DUE2=/\b(due(?! to\b)|appointment|booked|scheduled)\b/i;
function deadline(t){const m=DUE.exec(t)||(/\b(was|were|had)\b/i.test(t)?null:DUE2.exec(t));if(!m)return null;const d=year(t).find(x=>x.at>m.index);return d&&{d,hit:m[0]}}
const luhn=n=>{let s=0;[...n].reverse().forEach((c,i)=>{let d=+c;if(i%2){d*=2;if(d>9)d-=9}s+=d});return s%10===0};
const KEY=/\b(?:passwords?(?! manager)|passcode|pass ?phrase|pin (?:code|number)|one-time code|otp|security (?:code|answer)|cvv|cvc|(?:account|routing|card|passport|licen[cs]e|social security) (?:number|no\.?)|sort code|iban|ssn|api key|secret key|private key|seed phrase|recovery (?:code|phrase|key))\b[^.]{0,30}?(?:\b(?:is|are|was)\b|[:=])\s*(?!(?:in|on|too|very|not|saved|stored|kept|written|weak|strong|old|due|always|usually|often|the same|hard|easy|something|never)\b)\S+|\bPIN\b[^.]{0,12}?\d{4}|\b(?:account|routing|card|passport|social security) (?:number|no\.?)\D{0,12}\d{4}/i;
function secret(t){const k=KEY.exec(t);if(k)return k[0];for(const m of t.matchAll(/\b\d(?:[ -]?\d){12,18}\b/g))if(luhn(m[0].replace(/\D/g,'')))return m[0];const m=/\b\d{3}-\d{2}-\d{4}\b|\b[A-Z]{2}\d{2}(?: ?[A-Z0-9]{4}){3,7}(?: ?[A-Z0-9]{1,3})?\b|\b(?:sk|pk|ghp|xox[bp])[-_][A-Za-z0-9_-]{16,}/.exec(t);return m?m[0]:''}
function check(item,today){const R=[];let score=0;const t=item.text;
 if(item.date){const[y,m]=item.date.split('-').map(Number);if(y>today.y||(y===today.y&&m>today.m)){R.push({k:'future',why:'It says it was saved in '+cap(MON[m-1])+' '+y+', which hasn\u2019t happened yet. The date is probably wrong.',hit:''});score+=4;item={...item,date:''}}}
 for(const[k,w,re,why]of RULES){const m=re.exec(t);if(m){R.push({k,why,hit:m[0]});score+=w}}
 if(item.guess&&!R.some(r=>r.k==='guess')){R.push({k:'guess',why:'Your AI guessed this. You may never have said it.',hit:''});score+=3}
 if(R.some(r=>r.k==='plan'||r.k==='now')){const past=year(t).find(d=>gone(d,today));if(past){R.unshift({k:'past',why:'It points at '+(past.m?cap(MON[past.m-1])+' ':'')+past.y+', and that\u2019s over.',hit:String(past.y)});score+=4}}
 if(!R.some(r=>r.k==='past')){const e=deadline(t);if(e&&gone(e.d,today)){R.unshift({k:'past',why:'That date was '+(e.d.m?cap(MON[e.d.m-1])+' ':'')+e.d.y+', and it\u2019s been and gone.',hit:e.hit});score+=9}}
 if(item.date&&score){const[y,m]=item.date.split('-').map(Number),old=(today.y-y)*12+today.m-m;if(old>=6)score+=Math.min(4,Math.floor(old/6))}
 const key=secret(t);if(key)return{...item,secret:true,score:50,suggest:'',reasons:[{k:'secret',why:'This looks like a password, a key or an account number. It won\u2019t go in your new list. That doesn\u2019t remove it from your AI, so delete it there too.',hit:key}]};
 return{...item,reasons:R,score,suggest:suggest(item)}}
function suggest(item){const n=RULES[1][2].exec(item.text);if(!n||!item.date||/months?|weeks?|days?/i.test(n[0]))return'';
 const a=+(n[1]||n[2]||n[3]);if(!(a>0&&a<120))return'';const[y,mo]=item.date.split('-').map(Number);
 return item.text.replace(/\s*[.]?$/,'')+' (true in '+cap(MON[mo-1])+' '+y+', so born '+(y-a-1)+' or '+(y-a)+')'}
const STOP=new Set('user users the a an is are was has have had to of in on for and with that this their his her they he she it likes prefers'.split(' '));
const words=s=>new Set(s.toLowerCase().replace(/[^\p{L}\p{N} ]/gu,' ').split(/\s+/).filter(w=>w&&!STOP.has(w)));
function twins(items){const W=items.map(i=>words(i.text));items.forEach((a,i)=>{for(let j=0;j<i;j++){let n=0;for(const w of W[i])if(W[j].has(w))n++;const u=W[i].size+W[j].size-n;
  if(n>=2&&n/u>=.5&&!apart(a.text,items[j].text)){const same=n===u,b=items[j];if(!same&&a.date&&b.date&&a.date!==b.date){const[o,w]=a.date>b.date?[b,a]:[a,b];o.reasons.unshift({k:'twin',why:'A newer line says nearly the same, and may be the right one: \u201c'+w.text+'\u201d',hit:''});o.score+=4;break}a.reasons.push({k:'twin',why:(same?'Says the same as: \u201c':'Nearly the same as another line. If they disagree, only one is right: \u201c')+items[j].text+'\u201d',hit:''});a.score+=same?2:4;break}}});return items}
const toks=s=>s.toLowerCase().replace(/[\u2018\u2019]/g,"'").replace(/[^\p{L}\p{N}' ]/gu,' ').split(/\s+/).filter(Boolean);
const WEAK=new Set('about after all also any as at be been before being but by can could did do does don\'t doesn\'t even every from get gets if into its just like made make makes more most much no not off only onto or other out over own really same so some someone something than them then there these those through too under up very was were what when where which while who whom whose will would wants want says said thinks suggested asked told mentioned prefers likes'.split(' '));
function overtaken(items){const P=items.map(x=>{const t=toks(x.text),m=new Map();for(let i=0;i+3<=t.length;i++){const g=t.slice(i,i+3);if(g.filter(w=>!STOP.has(w)&&!WEAK.has(w)&&!/^\d+$/.test(w)).length>=2)m.set(g.join(' '),1)}return m});
 const N=new Map();P.forEach(m=>m.forEach((_,k)=>N.set(k,(N.get(k)||0)+1)));
 items.forEach((a,i)=>{if(a.reasons.some(r=>r.k==='twin'))return;for(let j=items.length-1;j>=0;j--){if(j===i)continue;const b=items[j];if(apart(a.text,b.text))continue;if(b.reasons.some(r=>r.k==='twin'&&r.why.includes(a.text)))continue;const later=a.date&&b.date?(b.date>a.date||(b.date===a.date&&j>i)):j>i&&!a.date===!b.date;if(!later)continue;
  const hit=[...P[i].keys()].find(k=>P[j].has(k)&&N.get(k)<=5);if(hit){a.reasons.unshift({k:'later',why:'A later line is about the same thing, and may have replaced this one: \u201c'+b.text+'\u201d',hit:''});a.score+=4;break}}});return items}
const DAYS=/\b(mon|tues|wednes|thurs|fri|satur|sun)days?\b|\b(weekdays?|weekends?|mornings?|afternoons?|evenings?|nights?|winter|spring|summer|autumn)\b/gi,when=s=>[...s.matchAll(DAYS)].map(m=>m[0].toLowerCase().replace(/s$/,''));
const apart=(a,b)=>{const x=when(a),y=when(b);return x.length>0&&y.length>0&&!x.some(d=>y.includes(d))};
const SWAP=/\b(?:instead of|rather than|switched (?:away )?from|replac(?:ed|es|ing)|in place of|no longer (?:uses?|takes?|drives?|has|goes to|works (?:at|for)|lives in))\s+(?:the |an? |his |her |their |my )?((?:[\p{L}\p{N}'\u2019-]+ ?){1,3})/iu;
function swapped(items){items.forEach((n,i)=>{const m=SWAP.exec(n.text);if(!m)return;const gone=[];for(const w of toks(m[1])){if(STOP.has(w)||WEAK.has(w)||/^(now|since|because|last|this|next|when|after|before|to|at)$/.test(w))break;gone.push(w)}const has=x=>{const t=toks(x.text),k=t.indexOf(gone[0]);return k>=0&&gone.every((w,q)=>t[k+q]===w)};if(!gone.length||/ing$/.test(gone[0])||/^\s*of\b/.test(n.text.slice(m.index+m[0].length))||toks(m[1])[gone.length]==='of'||items.filter(has).length>4)return;
 items.forEach((o,j)=>{if(i===j||o.secret||SWAP.test(o.text)||o.date&&n.date&&o.date>n.date||!o.date!==!n.date&&j>i)return;if(!has(o)||o.reasons.some(r=>r.k==='later'))return;
  o.reasons=o.reasons.filter(r=>!(r.k==='twin'&&r.why.includes(n.text)));o.reasons.unshift({k:'later',why:'Another line says this has been replaced: \u201c'+n.text+'\u201d',hit:''});o.score+=6})});return items}
const NOT=/\b(?:not|never|no longer|(?:do|does|did|is|are|was|has|have|can|wo)n['\u2019]t|cannot|stopped|quit|gave up)\b/i,stem=w=>w.replace(/(ch|sh|x|ss)es$/,'$1').replace(/([^s])s$/,'$1').replace(/^(.{4,})(?:ing|ed)$/,'$1');
const SLOTS=['(?:lives?|living|based|resides?|moved) (?:in|to)','(?:works?|working) (?:at|for)','stud(?:y|ies|ying) at','(?:is |am )?(?:married to|engaged to|dating)'].map(x=>new RegExp('^(?:(?:the )?user |i )?(?:(?:is|am|now|currently|still|recently|has|have) )*'+x+' (?:the |an? )?([\\p{L}\\p{N}]+)','iu'));
function clashes(items){const P=items.map(x=>({no:NOT.test(x.text),w:new Set(toks(x.text.replace(NOT,' ')).filter(w=>(!STOP.has(w)||/^(likes|prefers)$/.test(w))&&(!WEAK.has(w)||/^(likes?|prefers|wants?)$/.test(w))&&!/^(i|i'm|i'd|my|me|we|our|you|your|him|its?|us)$/.test(w)&&!/^\d+$/.test(w)).map(stem)),s:SLOTS.map(r=>{const m=r.exec(x.text);return m&&m[1].toLowerCase()})}));
 items.forEach((a,i)=>{for(let j=0;j<i;j++){const b=items[j];if(a.secret||b.secret||a.reasons.some(r=>r.why.includes(b.text))||b.reasons.some(r=>r.why.includes(a.text)))continue;
  const slot=P[i].s.some((v,n)=>v&&P[j].s[n]&&v!==P[j].s[n])&&P[i].no===P[j].no,both=P[i].no!==P[j].no?[...P[i].w].filter(w=>P[j].w.has(w)).length:0,opp=both>=2&&both/Math.min(P[i].w.size,P[j].w.size)>=.6&&Math.max(P[i].w.size,P[j].w.size)<=8;if(!slot&&!opp||apart(a.text,b.text))continue;
  const what=opp?'says the opposite':'answers the same question differently';if(a.date&&b.date&&a.date!==b.date){const[o,n]=a.date>b.date?[b,a]:[a,b];if(o.reasons.some(r=>r.k==='later'))continue;o.reasons.unshift({k:'later',why:'A newer line '+what+': \u201c'+n.text+'\u201d',hit:''});o.score+=4}
  else{a.reasons.unshift({k:'twin',why:'Another line '+what+': \u201c'+b.text+'\u201d',hit:''});a.score+=4}}});return items}
function months(x,today){if(!x.date)return null;const[y,m]=x.date.split('-').map(Number);return(today.y-y)*12+today.m-m}
function sure(x,today){const o=months(x,today),has=k=>x.reasons.some(r=>r.k===k);return has('secret')||has('future')||has('past')||has('later')||has('twin')||(has('age')&&(o===null||o>=12))||((has('plan')||has('time'))&&(o===null||o>=6))}
function scan(text,today){return swapped(clashes(overtaken(twins(split(text).map(i=>check(i,today)))))).map((x,i)=>({...x,i,sure:x.score>0&&sure(x,today)}))}
function handoff(items,ans,today){const on=today.d+' '+cap(MON[today.m-1])+' '+today.y;const G={yes:[],un:[],open:[],old:[]};
 for(const x of items){const a=ans[x.i]||{};if(a.v==='drop')continue;if(x.secret&&!(a.v==='changed'&&(a.t||'').trim()&&!secret(a.t)))continue;if(a.v==='changed'&&secret(a.t||''))continue;const old=x.date?' (from '+cap(MON[+x.date.slice(5)-1])+' '+x.date.slice(0,4)+')':'';
  if(a.v==='yes')G.yes.push(x.text);else if(a.v==='changed'){const t=(a.t||'').trim();if(t&&t!==x.text.trim())G.yes.push(t);else G.old.push(x.text+old)}else if(a.v==='open')G.open.push(x.text+old);else G.un.push(x.text+old)}
 let s='# What to know about me\n\nThis is a record, not a script. If something here matters to an answer and could have changed, ask me first.\n';
 const add=(h,n,l)=>{if(l.length)s+='\n## '+h+'\n'+n+'\n\n'+l.map(x=>'- '+x).join('\n')+'\n'};
 add('I checked these on '+on,'True on that day.',G.yes);add('Not checked','Copied from an older memory. Some of it may be out of date.',G.un);add('Not true any more','These changed, and I haven\u2019t said how. Don\u2019t use them. Ask me.',G.old);add('Left open','Don\u2019t assume an answer. Find out with me.',G.open);return s}
if(typeof module!=='undefined')module.exports={secret,split,check,scan,handoff,suggest};
