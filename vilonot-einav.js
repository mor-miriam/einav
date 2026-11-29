(function(){
"use strict";
var CATS={roller:{short:"גלילה",rate:150,fill:"solid"},zebra:{short:"זברה",rate:195,fill:"zebra"},roman:{short:"רומאים",rate:270,fill:"roman"},duo:{short:"דואט",rate:240,fill:"duo"},alu:{short:"אלומיניום",rate:130,fill:"venetian"},wood:{short:"עץ",rate:290,fill:"wood"},drape:{short:"הסטה",rate:400,fill:"drape"}};
var SHADES={light:{k:1,op:.5},mid:{k:1.05,op:.82},blackout:{k:1.18,op:1}};
/* תעריף למ״ר (כולל מע״מ) לפי קבוצת מחיר – חייב להתאים למוצרי price-* ב-Shopify */
var PG={"roller-light":165,"roller-mid":170,"roller-blackout":190,"roller-screen":280,"roller-linen":175,"roller-dune":180,"zebra-light":200,"zebra-mid":200,"zebra-blackout":300,"alu-mid":265,"wood-mid":445};
var MIN_W=30,MIN_H=50,MAX=300,MIN_AREA=1.2,CHAIN_OFF=20,CHAIN_MIN=100,FREE_SHIP=700,SHIP_FEE=59;
var DIM_ERR="רוחב: 30–300 ס״מ · גובה: 50–300 ס״מ";
/* הקופונים נטענים מ-Shopify admin → Content → Metaobjects → קופונים באתר (snippets/vo-coupons.liquid) */
var COUPONS=window.VO_COUPONS||{VILON10:{type:"pct",v:10,label:"10% הנחה על כל ההזמנה"}};
var CODE_RE=/^[A-Z0-9_-]{3,40}$/;
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
function LS(k,d){try{var v=JSON.parse(localStorage.getItem("v4u_"+k));return v==null?d:v}catch(e){return d}}
function SAVE(k,v){try{localStorage.setItem("v4u_"+k,JSON.stringify(v))}catch(e){}}
/* 29.11 מחיר עינב כהן: בדי HANOI (רומאי והסטה). מחיר רגיל לכולם: רומאי פי 1.056 מהנוסחה (החל מ-600), הסטה 449 ₪ למטר (450).
   מי שהגיע מהלינק של עינב (?ref=einav, נשמר 30 יום): רומאי פי 0.968 (החל מ-550), הסטה 399 ₪ למטר (400). בלי קוד – הווריאנט של price-fab נבחר לפי המחיר. */
var EV={drapeL:449,drapeE:399,romanL:1.056,romanE:0.968,days:30};
try{if(/(^|[?&])ref=einav(&|$)/i.test(location.search))SAVE("einav",Date.now())}catch(e){}
function einavOn(){var t=+LS("einav",0);return t>0&&Date.now()-t<EV.days*864e5}
function isHanoi(pg){return isFab(pg)&&!/-m$/.test(pg||"")}
function einavFor(pg,x){if(!isHanoi(pg))return false;if(x&&x.einav!=null)return !!x.einav;return einavOn()}
function evCSS(){if(document.getElementById("evcss"))return;var s=document.createElement("style");s.id="evcss";s.textContent=".ev-was{opacity:.55;font-weight:600;margin-inline-end:6px}.ev-row{font-size:14px;margin-top:2px}.ev-row b{color:#0E4A43}.ev-note{margin:0 0 10px;padding:10px 14px;border-radius:12px;background:#E7F2EE;color:#0E4A43;font-weight:600;font-size:15px}";(document.head||document.documentElement).appendChild(s)}
var S={dims:LS("dims",{w:140,h:160}),favs:LS("favs",[]),coupon:LS("coupon",null),confirmed:false,terms:false,mkt:false};
if(S.dims.h<MIN_H)S.dims.h=MIN_H;
if(S.coupon==="FREESHIP")S.coupon=null;
function ils(n){n=Math.round(n*100)/100;return "₪"+n.toLocaleString("he-IL",{minimumFractionDigits:(n%1?2:0),maximumFractionDigits:2})}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function CATN(c){return c==="fabr"?"roman":c}function okDim(w,h,cat,pg){var L=lim(cat,pg);return w>=L.minW&&w<=L.maxW&&h>=L.minH&&h<=L.maxH}
/* רצפת מחיר (24.11): הספק מחייב לפי רוחב מינ׳ 1 מ׳ וגובה מינ׳ 2 מ׳ (מעוגל ל-10 ס״מ). המחיר לא יורד מפי 1.5 מעלות הספק + מע״מ – בוחרים את מדרגת השטח הראשונה שמכסה זאת */
var FLOOR={"wood-mid":{usd:45},"roller-mid":{usd:11.2},"roller-blackout":{usd:16.2},"roller-screen":{usd:16}},USD_RATE=3.1,FLOOR_K=1.5;
/* טבלאות מחיר לא-ליניאריות (24.11, גלילה) – חייבות להתאים בדיוק למחירי הווריאנטים של מוצרי price-* */
var PT={"roller-mid":{"1.2":205,"1.4":240,"1.6":275,"1.8":295,"2.0":300,"2.2":310,"2.4":315,"2.6":325,"2.8":335,"3.0":340,"3.2":350,"3.4":360,"3.6":365,"3.8":375,"4.0":385,"4.2":395,"4.4":400,"4.6":410,"4.8":420,"5.0":425,"5.2":435,"5.4":445,"5.6":450,"5.8":460,"6.0":470,"6.2":475,"6.4":485,"6.6":495,"6.8":500,"7.0":510,"7.2":520,"7.4":525,"7.6":535,"7.8":545,"8.0":550,"8.2":560,"8.4":570,"8.6":575,"8.8":585,"9.0":595},"roller-blackout":{"1.2":230,"1.4":270,"1.6":305,"1.8":340,"2.0":350,"2.2":365,"2.4":380,"2.6":390,"2.8":405,"3.0":420,"3.2":435,"3.4":445,"3.6":460,"3.8":475,"4.0":490,"4.2":500,"4.4":515,"4.6":530,"4.8":540,"5.0":555,"5.2":570,"5.4":585,"5.6":595,"5.8":610,"6.0":625,"6.2":635,"6.4":650,"6.6":665,"6.8":680,"7.0":690,"7.2":705,"7.4":720,"7.6":730,"7.8":745,"8.0":760,"8.2":770,"8.4":785,"8.6":800,"8.8":815,"9.0":825},"roller-screen":{"1.2":330,"1.4":395,"1.6":450,"1.8":500,"2.0":525,"2.2":555,"2.4":580,"2.6":615,"2.8":655,"3.0":690,"3.2":730,"3.4":765,"3.6":800,"3.8":840,"4.0":875,"4.2":915,"4.4":960,"4.6":1005,"4.8":1050,"5.0":1095,"5.2":1140,"5.4":1185,"5.6":1230,"5.8":1275,"6.0":1320,"6.2":1365,"6.4":1410,"6.6":1455,"6.8":1500,"7.0":1545,"7.2":1590,"7.4":1630,"7.6":1675,"7.8":1720,"8.0":1765,"8.2":1810,"8.4":1855,"8.6":1900,"8.8":1945,"9.0":1990}};
/* 26.11 מוצרי בד (רומאי HANOI קלאסי/רך, וילון הסטה): המחיר לפי נוסחת עלות ולא לפי שטח, מעוגל למעלה ל-10 ₪ ותואם לווריאנט "₪X" במוצר price-fab (300–3000) */
var FAB_K=1.5*1.18,FAB_MIN=300,FAB_MAX=3000;
var LIM={drape:{minW:50,maxW:500,minH:50,maxH:300},roman:{minW:40,maxW:300,minH:50,maxH:300},"roman-soft":{maxH:280},"roman-soft-m":{maxH:280}},CUR={cat:"",pg:""};
function lim(cat,pg){var T=LIM||{},L={minW:MIN_W,maxW:MAX,minH:MIN_H,maxH:MAX},a=T[cat]||{},b=T[pg]||{},k;for(k in a)L[k]=a[k];for(k in b)L[k]=b[k];return L}
function isFab(pg){return /^(roman-classic|roman-soft|drape)(-m)?$/.test(pg||"")}
function fabOf(pg){var m=/-m$/.test(pg||"");return {b:String(pg||"").replace(/-m$/,""),fab:m?20:35,drape:m?349:399}}
function fabPrice(pg,w,h,x){x=x||{};var F=fabOf(pg),W=w/100,H=h/100,p=0,hn=isHanoi(pg),ev=hn&&einavFor(pg,x);if(F.b==="drape"){var rw=+x.rw||0;p=(hn?(ev?EV.drapeE:EV.drapeL):F.drape)*Math.max(W,1)+(rw>0?35*Math.max(rw/100,1):0)}else if(F.b==="roman-classic"||F.b==="roman-soft"){var hs=H+(F.b==="roman-soft"?0.3:0);p=((W+0.4)*F.fab+Math.max(W*hs,1)*160+W*80)*FAB_K;if(hn)p*=ev?EV.romanE:EV.romanL}else return 0;p=Math.ceil(Math.round(p*100)/100/10-1e-9)*10;return Math.min(Math.max(p,FAB_MIN),FAB_MAX)}
function stepPrice(pg,a){var t=PT[pg],k=a.toFixed(1);if(t&&t[k]!=null)return t[k];var r=PG[pg];return r?Math.ceil(Math.round(a*r*100)/100/5)*5:0}
function floorArea(w,h,pg){var f=FLOOR[pg];if(!f||!PG[pg])return 0;var bw=Math.max(Math.ceil(w/10-1e-9)*10,100),bh=Math.max(Math.ceil(h/10-1e-9)*10,200);var c=bw*bh/10000*f.usd*USD_RATE*FLOOR_K*1.18;for(var i=12;i<=90;i+=2){if(stepPrice(pg,i/10)>=c-1e-9)return i/10}return 9}
function baseArea(w,h){var a=w*h/10000;a=Math.ceil(a/0.2-1e-9)*0.2;return Math.max(MIN_AREA,a)}
function isFloor(w,h,pg){return floorArea(w,h,pg)>baseArea(w,h)+1e-6}
function areaKey(w,h,pg,x){if(isFab(pg))return String(fabPrice(pg,w,h,x));var a=baseArea(w,h),f=floorArea(w,h,pg);if(f>a)a=f;a=Math.min(a,9);return a.toFixed(1)}
function optKey(v){return String(v==null?"":v).replace(/[^\d.]/g,"")}
function price(cat,w,h,shade,pg,x){var c=CATS[cat];if(!c)return 0;if(isFab(pg))return fabPrice(pg,w,h,x);shade=shade||"mid";var g0=pg||cat+"-"+shade;if(PT[g0])return stepPrice(g0,parseFloat(areaKey(w,h,g0)));var a=parseFloat(areaKey(w,h,pg||cat+"-"+shade)),r=PG[pg||cat+"-"+shade];var raw=r?a*r:a*c.rate*SHADES[shade].k;return Math.ceil(Math.round(raw*100)/100/5)*5}
function minShade(cat){return (cat==="alu"||cat==="wood")?"mid":"light"}
function toast(m){var t=$("#toast");if(!t)return;t.textContent=m;t.classList.add("show");clearTimeout(t._t);t._t=setTimeout(function(){t.classList.remove("show")},2600)}
var uidN=0;
function win(o){
  var u="u"+(++uidN),w=o.w||120,h=o.h||140,drop=o.drop==null?.68:o.drop,col=o.color||"#9AA6A3",f=o.fill||"solid",op=o.op==null?.85:o.op;
  var sc=Math.min(240/w,290/h),W=w*sc,H=h*sc,x=(300-W)/2,y=26+(290-H)/2,dh=H*drop;
  var pats={zebra:'<pattern id="'+u+'" width="10" height="28" patternUnits="userSpaceOnUse"><rect width="10" height="16" fill="'+col+'"/><rect y="16" width="10" height="12" fill="'+col+'" opacity=".35"/></pattern>',
    roman:'<pattern id="'+u+'" width="10" height="40" patternUnits="userSpaceOnUse"><rect width="10" height="40" fill="'+col+'"/><rect y="33" width="10" height="7" fill="#000" opacity=".13"/></pattern>',
    duo:'<pattern id="'+u+'" width="10" height="9" patternUnits="userSpaceOnUse"><rect width="10" height="9" fill="'+col+'"/><rect y="8" width="10" height="1" fill="#000" opacity=".15"/></pattern>',
    venetian:'<pattern id="'+u+'" width="10" height="12" patternUnits="userSpaceOnUse"><rect width="10" height="9" fill="'+col+'"/><rect y="9" width="10" height="3" fill="#000" opacity=".2"/></pattern>',
    drape:'<pattern id="'+u+'" width="22" height="10" patternUnits="userSpaceOnUse"><rect width="22" height="10" fill="'+col+'"/><rect x="16" width="6" height="10" fill="#000" opacity=".09"/></pattern>',
    wood:'<pattern id="'+u+'" width="10" height="20" patternUnits="userSpaceOnUse"><rect width="10" height="16" fill="'+col+'"/><rect y="16" width="10" height="4" fill="#000" opacity=".22"/></pattern>'};
  var fill=f==="solid"?col:"url(#"+u+")";
  if(f==="drape"){var n=o.panels===1?1:2,X0=x-10,AW=W+20,Y0=y-12,AH=H+30,pw=Math.max(AW/n*drop,6);
    var pn=function(s){return '<rect class="dp" data-s="'+s+'" x="'+(s==="l"?X0:X0+AW-pw)+'" y="'+Y0+'" width="'+pw+'" height="'+AH+'" fill="url(#'+u+')" fill-opacity="'+op+'" style="transition:x .4s ease,width .4s ease"/>'};
    return '<svg viewBox="0 0 300 340" role="img" aria-label="הדמיית וילון הסטה" data-x0="'+X0+'" data-aw="'+AW+'" data-n="'+n+'"><defs><pattern id="'+u+'" width="16" height="10" patternUnits="userSpaceOnUse"><rect width="16" height="10" fill="'+col+'"/><rect x="11" width="5" height="10" fill="#000" opacity=".1"/><rect x="2" width="3" height="10" fill="#fff" opacity=".25"/></pattern><linearGradient id="'+u+'s" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#9FD3F0"/><stop offset="1" stop-color="#E4F4FB"/></linearGradient></defs>'+
    '<rect x="'+(x-8)+'" y="'+(y-8)+'" width="'+(W+16)+'" height="'+(H+16)+'" rx="6" fill="#FFFFFF" stroke="#C7D8D3" stroke-width="3"/><rect x="'+x+'" y="'+y+'" width="'+W+'" height="'+H+'" fill="url(#'+u+'s)"/><circle cx="'+(x+W*.72)+'" cy="'+(y+H*.62)+'" r="18" fill="#FFFFFF" opacity=".85"/>'+
    (n===2?pn("l"):"")+pn("r")+'<rect x="'+(X0-6)+'" y="'+(Y0-6)+'" width="'+(AW+12)+'" height="5" rx="2.5" fill="#8EA7A1"/><circle cx="'+(X0-6)+'" cy="'+(Y0-3.5)+'" r="4" fill="#8EA7A1"/><circle cx="'+(X0+AW+6)+'" cy="'+(Y0-3.5)+'" r="4" fill="#8EA7A1"/></svg>'}
  return '<svg viewBox="0 0 300 340" role="img" aria-label="הדמיית וילון"><defs>'+(pats[f]||"")+'<linearGradient id="'+u+'s" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#9FD3F0"/><stop offset="1" stop-color="#E4F4FB"/></linearGradient><clipPath id="'+u+'c"><rect x="'+x+'" y="'+y+'" width="'+W+'" height="'+H+'"/></clipPath></defs>'+
  '<rect x="'+(x-8)+'" y="'+(y-8)+'" width="'+(W+16)+'" height="'+(H+16)+'" rx="6" fill="#FFFFFF" stroke="#C7D8D3" stroke-width="3"/>'+
  '<rect x="'+x+'" y="'+y+'" width="'+W+'" height="'+H+'" fill="url(#'+u+'s)"/><circle cx="'+(x+W*.72)+'" cy="'+(y+H*.62)+'" r="18" fill="#FFFFFF" opacity=".85"/>'+
  '<g clip-path="url(#'+u+'c)"><rect class="blind" x="'+x+'" y="'+y+'" width="'+W+'" height="'+dh+'" fill="'+fill+'" fill-opacity="'+op+'" style="transition:height .4s ease"/></g>'+
  (f==="solid"?'<rect x="'+(x-2)+'" y="'+(y-7)+'" width="'+(W+4)+'" height="8" rx="4" fill="'+col+'" stroke="#00000033"/><rect x="'+(x-8)+'" y="'+(y-11)+'" width="6" height="12" rx="1.5" fill="#D9E2DF" stroke="#B9C8C4"/><rect x="'+(x+W+2)+'" y="'+(y-11)+'" width="6" height="12" rx="1.5" fill="#D9E2DF" stroke="#B9C8C4"/><rect x="'+(x-8)+'" y="'+(y-12)+'" width="'+(W+16)+'" height="3" rx="1.5" fill="#D9E2DF" stroke="#B9C8C4"/>':f==="zebra"?'<rect x="'+(x-6)+'" y="'+(y-10)+'" width="'+(W+12)+'" height="9" rx="4.5" fill="#E4ECEA" stroke="#C7D8D3"/>':'<rect x="'+(x-12)+'" y="'+(y-18)+'" width="'+(W+24)+'" height="14" rx="3" fill="#E4ECEA" stroke="#C7D8D3"/>')+
  '<rect class="bbar" x="'+(x-2)+'" y="'+(y+dh-3)+'" width="'+(W+4)+'" height="6" rx="2" fill="#8EA7A1" style="transition:y .4s ease"/></svg>';
}
function setDrop(wrap,d){var svg=wrap&&wrap.querySelector("svg");if(!svg)return;var dn=svg.getAttribute("data-n");if(dn){var X0=+svg.getAttribute("data-x0"),AW=+svg.getAttribute("data-aw"),pw=Math.max(AW/(+dn)*d,6);[].forEach.call(svg.querySelectorAll(".dp"),function(r){r.setAttribute("width",pw);r.setAttribute("x",r.getAttribute("data-s")==="l"?X0:X0+AW-pw)});return}var g=svg.querySelector("clipPath rect"),H=+g.getAttribute("height"),y=+g.getAttribute("y");svg.querySelector(".blind").setAttribute("height",H*d);svg.querySelector(".bbar").setAttribute("y",y+H*d-3)}
function readPair(wEl,hEl,errEl){var L=lim(CUR.cat,CUR.pg),w=+wEl.value,h=+hEl.value,ok=okDim(w,h,CUR.cat,CUR.pg);if(errEl)errEl.textContent=ok?"":(CUR.cat?"רוחב: "+L.minW+"–"+L.maxW+" ס״מ · גובה: "+L.minH+"–"+L.maxH+" ס״מ":DIM_ERR);var cl=function(v,mn,mx){return Math.min(Math.max(v||mn,mn),mx)};return {w:ok?w:cl(w,L.minW,L.maxW),h:ok?h:cl(h,L.minH,L.maxH),ok:ok}}
function bindPair(wEl,hEl,errEl,cb){wEl.value=S.dims.w;hEl.value=S.dims.h;var f=function(){var d=readPair(wEl,hEl,errEl);if(d.ok){S.dims={w:d.w,h:d.h};SAVE("dims",S.dims)}cb(d)};wEl.addEventListener("input",f);hEl.addEventListener("input",f);return f}
function hydrateCard(el){
  var cat=el.getAttribute("data-cat");if(!cat||!CATS[cat])return;
  var d=S.dims,v=okDim(d.w,d.h),shade=el.getAttribute("data-shade")||minShade(cat);
  if(el.hasAttribute("data-catcard"))shade=minShade(cat);
  var art=el.querySelector("[data-art]");if(art&&!art.querySelector("img"))art.innerHTML=win({w:v?d.w:100,h:v?d.h:110,color:el.getAttribute("data-color"),fill:CATS[cat].fill,op:SHADES[shade].op});
  var oo=el.getAttribute("data-oos");if(oo&&Date.now()<Date.parse(oo+"T00:00:00+02:00")&&!el.querySelector(".oos-tag")){var tg=el.querySelector(".card-body > div");if(tg)tg.insertAdjacentHTML("beforeend"," <span class=\"tag oos-tag\">אזל זמנית</span>")}var pr=el.querySelector("[data-price]");if(pr&&!el.hasAttribute("data-noprice")){var cpg=el.hasAttribute("data-catcard")?(cat==="roman"?"roman-classic-m":cat==="drape"?"drape-m":""):el.getAttribute("data-pg");var p=price(cat,v?d.w:100,v?d.h:100,shade,cpg);el.setAttribute("data-p",p);var evw="";if(isHanoi(cpg)&&einavOn()){evCSS();evw='<s class="ev-was">'+ils(price(cat,v?d.w:100,v?d.h:100,shade,cpg,{einav:false}))+"</s> "}pr.innerHTML=(el.hasAttribute("data-catcard")?"החל מ-":(v?"ל-"+d.w+"×"+d.h+": ":"החל מ-"))+evw+"<b>"+ils(p)+"</b>"}
}
function hydrateAll(){$$("[data-card],[data-catcard]").forEach(hydrateCard);$$("[data-dimslabel]").forEach(function(e){e.textContent=S.dims.w+"×"+S.dims.h+" ס״מ"});syncFavs()}
function syncFavs(){$$("[data-fav]").forEach(function(b){var on=S.favs.indexOf(b.getAttribute("data-fav"))>-1;b.setAttribute("aria-pressed",on);if(b.classList.contains("fav"))b.textContent=on?"♥":"♡";else if(b.hasAttribute("data-favtext"))b.textContent=on?"♥ נשמר במועדפים":"♡ שמירה במועדפים"});var f=$("#favCount");if(f){f.textContent=S.favs.length;f.hidden=!S.favs.length}}
function initHome(){
  var hero=$("[data-hero]");if(!hero)return;var c="roller",hw=$("#hWin");
  var hpg=function(){return c==="roman"?"roman-classic-m":c==="drape"?"drape-m":""};var upd=function(d){CUR.cat=c;CUR.pg=hpg();d=d||readPair($("#hW"),$("#hH"),$("#hErr"));var k=CATS[c];if(hw)hw.innerHTML=win({w:d.w,h:d.h,color:"#9AA6A3",fill:k.fill,drop:.68});$("#hName").textContent=k.short;var pr=price(c,d.w,d.h,minShade(c),hpg());$("#hPrice").textContent=ils(pr);$("#hCoupon").textContent=ils(pr*.9);$("#hGo").href="/collections/"+c;hydrateAll()};
  $$("#heroTabs .tab").forEach(function(b){b.onclick=function(){$$("#heroTabs .tab").forEach(function(x){x.setAttribute("aria-selected","false")});b.setAttribute("aria-selected","true");c=b.getAttribute("data-c");upd()}});
  bindPair($("#hW"),$("#hH"),$("#hErr"),upd);upd();
}
function initListing(){
  var root=$("[data-listing]");if(!root)return;var F={color:null,shade:null,feat:null,sort:"pop"};var grid=$("#grid");
  var cards=$$("[data-card]",grid);
  var redraw=function(){var vis=0;cards.forEach(function(c){var ok=(!F.color||c.getAttribute("data-group")===F.color)&&(!F.shade||(c.getAttribute("data-light")||c.getAttribute("data-shade"))===F.shade)&&(!F.feat||c.getAttribute("data-feat")===F.feat);c.hidden=!ok;if(ok)vis++});
    var sorted=cards.slice().sort(function(a,b){if(F.sort==="low")return (+a.getAttribute("data-p"))-(+b.getAttribute("data-p"));if(F.sort==="high")return (+b.getAttribute("data-p"))-(+a.getAttribute("data-p"));return (+a.getAttribute("data-pop"))-(+b.getAttribute("data-pop"))});
    sorted.forEach(function(c){grid.appendChild(c)});$("#count").textContent=vis+" דגמים";$("#noRes").hidden=vis>0||!cards.length};
  var tog=function(attr,key){$$("["+attr+"]",root).forEach(function(b){b.onclick=function(){var v=b.getAttribute(attr);F[key]=F[key]===v?null:v;$$("["+attr+"]",root).forEach(function(x){x.setAttribute("aria-pressed",x.getAttribute(attr)===F[key])});redraw()}})};
  tog("data-fs","shade");tog("data-fc","color");tog("data-ft","feat");
  $("#clearF").onclick=function(){F.color=F.shade=F.feat=null;$$("[data-fs],[data-fc],[data-ft]",root).forEach(function(x){x.setAttribute("aria-pressed","false")});redraw()};
  $("#fToggle").onclick=function(){$("#filters").classList.toggle("open")};
  $("#sort").onchange=function(e){F.sort=e.target.value;redraw()};
  var lw=$("[data-ldimw]",root),lh=$("[data-ldimh]",root),le=$("[data-lerr]",root);lw.value=S.dims.w;lh.value=S.dims.h;
  var f=function(){var w=+lw.value,h=+lh.value;if(okDim(w,h)){le.textContent="";S.dims={w:w,h:h};SAVE("dims",S.dims);hydrateAll();redraw()}else le.textContent=DIM_ERR};lw.oninput=f;lh.oninput=f;
  hydrateAll();redraw();
}
var pcache={};
function getProd(handle){if(!pcache[handle])pcache[handle]=fetch("/products/"+handle+".js").then(function(r){if(!r.ok)throw new Error("missing");return r.json()});return pcache[handle]}
function initProduct(){
  var root=$("[data-product]");if(!root)return;
  var cat=root.getAttribute("data-cat"),shade=root.getAttribute("data-shade"),color=root.getAttribute("data-color"),title=root.getAttribute("data-title"),handle=root.getAttribute("data-handle"),code=root.getAttribute("data-code")||"",pg=root.getAttribute("data-pg")||(cat+"-"+shade),qty=1;
  var editKey=null;try{editKey=new URLSearchParams(location.search).get("edit")}catch(e){}
  var addLabel=function(){return editKey?"עדכון בעגלה":"הוספה לעגלה"};
  $$("[data-img]").forEach(function(b){b.onclick=function(){$("#galMain").src=b.getAttribute("data-img");var cp=$("#galCap");if(cp)cp.textContent=b.getAttribute("data-alt")||""}});
  var k=CATS[cat];var priceProd=null;var PH=function(){return isFab(pg)?"price-fab":"price-"+pg};var oosD=root.getAttribute("data-oos")||"",OOS=!!oosD&&Date.now()<Date.parse(oosD+"T00:00:00+02:00");
  var sel=function(id){var b=$("#"+id+" [aria-pressed=\"true\"]");return b?b.getAttribute("data-v"):null};
  var pick=function(id,val){var el=$("#"+id);if(!el||!val)return;var hit=$$(".chip",el).filter(function(b){return b.getAttribute("data-v")===val})[0];if(!hit)return;$$(".chip",el).forEach(function(x){x.setAttribute("aria-pressed","false")});hit.setAttribute("aria-pressed","true")};
  var rmEl=$("#pRoom"),rmO=$("#pRoomO");if(rmEl)$$(".chip",rmEl).forEach(function(b){b.onclick=function(){var on=b.getAttribute("aria-pressed")==="true";$$(".chip",rmEl).forEach(function(x){x.setAttribute("aria-pressed","false")});if(!on)b.setAttribute("aria-pressed","true");if(rmO){rmO.hidden=sel("pRoom")!=="אחר";if(!rmO.hidden)rmO.focus()}}});
  var roomOf=function(){var v=sel("pRoom");if(v==="אחר")v=(rmO&&rmO.value||"").trim();return v||""};
  ["pSide","pMount","pCas"].forEach(function(g){var el=$("#"+g);if(el)$$(".chip",el).forEach(function(b){b.onclick=function(){$$(".chip",el).forEach(function(x){x.setAttribute("aria-pressed","false")});b.setAttribute("aria-pressed","true")}})});
  CUR={cat:cat,pg:pg};var wI=$("#pW"),hI=$("#pH"),L0=lim(cat,pg);if(wI){wI.max=L0.maxW;wI.min=L0.minW}if(hI){hI.max=L0.maxH;hI.min=L0.minH}
  var rwOf=function(d){if(sel("pRail")!=="כן")return 0;if(sel("pRailW")==="אחר"){var v=Math.round(+(($("#pRailWv")||{}).value)||0);return v>=50&&v<=600?v:d.w}return d.w};
  ["pType","pOpen","pRail","pRailW"].forEach(function(g){var el=$("#"+g);if(el)$$(".chip",el).forEach(function(b){b.onclick=function(){$$(".chip",el).forEach(function(x){x.setAttribute("aria-pressed","false")});b.setAttribute("aria-pressed","true");if(g==="pType"){pg=b.getAttribute("data-pg")||pg;CUR.pg=pg;var L=lim(cat,pg);if(hI)hI.max=L.maxH}var rb=$("#railBox");if(rb)rb.hidden=sel("pRail")!=="כן";var ro=$("#pRailWv");if(ro)ro.hidden=sel("pRailW")!=="אחר";upd()}})});
  var rvI=$("#pRailWv");if(rvI)rvI.oninput=function(){upd()};
  var fabUpd=function(d){var br=$("#pBracket");if(!br)return;if(cat==="drape"){var rw=rwOf(d);br.textContent="המחיר לפי "+fabOf(pg).drape+" ₪ למטר רוחב"+(d.w<100?" (מינימום חיוב: 1 מטר)":"")+(rw?" + מסילה מאובזרת באורך "+rw+" ס״מ (35 ₪ למטר)":"")+", מעוגל לעשרות. הווילון מיוצר עם פי 3 בד מרוחב החלון, לקפלים מלאים."}else{br.textContent=(/roman-soft/.test(pg)?"ברומאי רך מוסיפים אוטומטית 30 ס״מ לגובה הייצור (גובה ייצור: "+(d.h+30)+" ס״מ), כדי שהקפלים הרכים ייפלו יפה. ":"")+"הווילון ייוצר במידה שהזנתם."}};
  var oosUI=function(){if($("#oosNote"))return;var pb=$(".price-box");if(!pb)return;var n=document.createElement("p");n.id="oosNote";n.className="oos-note";n.textContent="הגוון הזה אזל זמנית אצל הספק וצפוי לחזור למלאי ב-"+oosD.split("-").reverse().join(".")+". אפשר לבחור גוון אחר או לכתוב לנו בצ׳אט באתר או במייל.";pb.parentNode.insertBefore(n,pb);var h=$("h1",root);if(h&&!$(".oos-tag",h))h.insertAdjacentHTML("beforeend"," <span class=\"tag oos-tag\">אזל זמנית</span>");$("#pAdd").textContent="אזל זמנית"};
  $$(".ptab").forEach(function(b){b.onclick=function(){$$(".ptab").forEach(function(x){x.setAttribute("aria-selected","false")});b.setAttribute("aria-selected","true");$$("[data-tb]").forEach(function(x){x.hidden=x.getAttribute("data-tb")!==b.getAttribute("data-t")})}});
  var variantFor=function(d){if(!priceProd)return null;var key=areaKey(d.w,d.h,pg,{rw:rwOf(d)});for(var i=0;i<priceProd.variants.length;i++){if(optKey(priceProd.variants[i].option1)===key)return priceProd.variants[i]}return null};
  var unit=function(d){var v=variantFor(d);return v?v.price/100:price(cat,d.w,d.h,shade,pg,{rw:rwOf(d)})};
  var chainLen=function(d){return Math.round(Math.max(d.h-CHAIN_OFF,CHAIN_MIN)*10)/10};
  var chainTxt=function(d){return chainLen(d)+" ס״מ"};
  var einavShow=function(d,pr){if(!einavOn())return;evCSS();var fc=$$(".fab-card").filter(function(c){var b=c.querySelector("b");return b&&/HANOI/.test(b.textContent)})[0];if(fc){var fp=fc.querySelector(".fc-price"),hp=cat==="drape"?"drape":"roman-classic";if(fp)fp.innerHTML="החל מ-<s class=\"ev-was\">"+ils(fabPrice(hp,100,120,{einav:false}))+"</s> "+ils(fabPrice(hp,100,120,{einav:true}))+(cat==="drape"?" למטר":"")}
    var row=$("#evWas");if(!isHanoi(pg)){if(row)row.remove();return}var lp=fabPrice(pg,d.w,d.h,{rw:rwOf(d),einav:false})*qty;if(!row){row=document.createElement("div");row.id="evWas";row.className="muted ev-row";$("#pPrice").insertAdjacentElement("afterend",row)}row.innerHTML="המחיר הרגיל: <s>"+ils(lp)+"</s> · <b>המחיר של עינב כהן</b>";var pc=$("#pCoupon");if(pc&&pc.parentNode)pc.parentNode.style.display="none";
    if(!$("#einavNote")){var pb=$(".price-box");if(pb){var n=document.createElement("p");n.id="einavNote";n.className="ev-note";n.innerHTML="✓ הגעתם דרך <b>עינב כהן</b> – המחיר שלה כבר בפנים, בלי קוד.";pb.parentNode.insertBefore(n,pb)}}};
  var upd=function(d){d=d&&d.w?d:readPair($("#pW"),$("#pH"),$("#pErr"));$("#pWin").innerHTML=win({w:d.w,h:d.h,color:color,fill:k.fill,op:SHADES[shade].op,drop:$("#pDrop").value/100,panels:sel("pOpen")==="כנף אחת"?1:2});
    var pr=unit(d)*qty;$("#pPrice").textContent=ils(pr);$("#pPrice").setAttribute("data-floor",isFloor(d.w,d.h,pg)?"1":"");var pl=$(".price-box .muted");if(pl)pl.textContent="המחיר ל-"+d.w+"×"+d.h+" ס״מ · החל מ-"+ils(price(cat,100,120,shade,pg));$("#pCoupon").textContent=ils(pr*.9);
    var real=d.w*d.h/10000,ak=areaKey(d.w,d.h,pg);
    $("#pBracket").textContent=(isFloor(d.w,d.h,pg)?"במידה זו המחיר מחושב לפי מינימום הייצור של המפעל. ":real<MIN_AREA?"מינימום חיוב הוא 1.2 מ״ר – המחיר מחושב לפי 1.2 מ״ר. ":"המחיר לפי שטח של "+ak+" מ״ר (מינימום חיוב 1.2 מ״ר). ")+"הווילון ייוצר במידה המדויקת שהזנתם.";var cl=$("#pChain");if(cl)cl.textContent=chainTxt(d);if(isFab(pg))fabUpd(d);einavShow(d,pr);$("#pAdd").disabled=!d.ok||OOS;if(OOS)oosUI()};
  getProd(PH()).then(function(p){priceProd=p;upd()}).catch(function(){});
  bindPair($("#pW"),$("#pH"),$("#pErr"),upd);
  $("#pDrop").oninput=function(e){setDrop($("#pWin"),e.target.value/100)};
  $("#qMinus").onclick=function(){qty=Math.max(1,qty-1);$("#qN").textContent=qty;upd()};
  $("#qPlus").onclick=function(){qty=Math.min(20,qty+1);$("#qN").textContent=qty;upd()};
  if(editKey){getCart().then(function(cart){var it=cart.items.filter(function(i){return i.key===editKey})[0];if(!it){editKey=null;return}
    var p=it.properties||{};if(p._w&&p._h){$("#pW").value=p._w;$("#pH").value=p._h;S.dims={w:+p._w,h:+p._h};SAVE("dims",S.dims)}
    pick("pMount",p["התקנה"]);pick("pSide",p["צד מנגנון"]||p["צד מוט"]);pick("pCas",p["צבע פרופיל ושרשרת"]||p["צבע קסטה ושרשרת"]);if(/roman-soft/.test(p._pg||"")){var tb=$("#pType [data-v=רך]");if(tb)tb.click()}pick("pOpen",p["פתיחה"]);
    if(p["הערה לייצור"]&&$("#pNote"))$("#pNote").value=p["הערה לייצור"];if(p["חדר"]&&rmEl){var rv=p["חדר"];if($$(".chip",rmEl).some(function(b){return b.getAttribute("data-v")===rv}))pick("pRoom",rv);else{pick("pRoom","אחר");if(rmO){rmO.hidden=false;rmO.value=rv}}}
    qty=it.quantity;$("#qN").textContent=qty;$("#pAdd").textContent=addLabel();
    var pb=$(".price-box");if(pb&&!$("#editNote")){var n=document.createElement("p");n.id="editNote";n.style.cssText="margin:0 0 10px;padding:10px 14px;border-radius:12px;background:#FFF6D6;font-size:14px";n.innerHTML="✏️ מצב עריכה: שנו מה שצריך ולחצו <b>עדכון בעגלה</b>. הפריט הקודם יוחלף.";pb.parentNode.insertBefore(n,pb)}
    upd()})}
  $("#pAdd").onclick=function(){var d=readPair($("#pW"),$("#pH"),$("#pErr"));if(!d.ok||OOS)return;var btn=this;btn.disabled=true;btn.textContent=editKey?"מעדכן…":"מוסיף…";
    var note=($("#pNote")&&$("#pNote").value||"").trim();var v=null;
    getProd(PH()).then(function(p){priceProd=p;v=variantFor(d);if(!v)throw new Error("variant");
      if(editKey)return fetch("/cart/change.js",{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify({id:editKey,quantity:0})});
    }).then(function(){
      var props={"דגם":title,"קוד גוון":code,"מידה (רוחב×גובה)":d.w+"×"+d.h+" ס״מ","התקנה":sel("pMount")||""};
      var side=sel("pSide");if(side)props[(cat==="alu"||cat==="wood")?"צד מוט":"צד מנגנון"]=side;
      var cas=sel("pCas");if(cas)props[cat==="zebra"?"צבע קסטה ושרשרת":"צבע פרופיל ושרשרת"]=cas;
      props["אורך שרשרת/חוט"]=note?chainTxt(d)+" – אלא אם צוין אחרת בהערה":chainTxt(d)+" (גובה פחות 20, מינימום 100)";
      if(note)props["הערה לייצור"]=note;var rmv=roomOf();if(rmv)props["חדר"]=rmv;
      if(isFab(pg)){if(cat==="roman"){props["בד"]=/-m$/.test(pg)?"MAYA":"HANOI";props["סוג רומאי"]=/roman-soft/.test(pg)?"רך":"קלאסי";if(/roman-soft/.test(pg))props["גובה ייצור"]=(d.h+30)+" ס״מ (גובה הלקוח "+d.h+" + 30)"}if(cat==="drape"){delete props["אורך שרשרת/חוט"];props["בד"]=/-m$/.test(pg)?"MAYA":"HANOI";props["פתיחה"]=sel("pOpen")||"";props["תפירה"]="קפל שטוח · מכפלת 10 ס״מ";var rw=rwOf(d);props["מסילה"]=rw?"מסילה מאובזרת "+rw+" ס״מ":"ללא מסילה";if(rw)props._rw=String(rw)}props._pg=pg;if(einavFor(pg)){props["הטבה"]="המחיר של עינב כהן";props._einav="1"}}props._c=color;props._cat=(isFab(pg)&&cat==="roman")?"fabr":cat;props._w=String(d.w);props._h=String(d.h);props._handle=handle;
      return fetch("/cart/add.js",{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify({items:[{id:v.id,quantity:qty,properties:props}]})});
    }).then(function(r){if(!r.ok)throw new Error("add");return r.json()}).then(function(){var wasEdit=!!editKey;editKey=null;try{history.replaceState(null,"",location.pathname)}catch(e){}var en=$("#editNote");if(en)en.remove();if(!wasEdit&&$("#pNote"))$("#pNote").value="";if(!wasEdit&&rmEl){$$(".chip",rmEl).forEach(function(x){x.setAttribute("aria-pressed","false")});if(rmO){rmO.value="";rmO.hidden=true}}openDrawer("cartDrawer");if(wasEdit)toast("הפריט עודכן בעגלה")}).catch(function(){toast("לא הצלחנו לעדכן את העגלה. נסו שוב או כתבו לנו בצ׳אט באתר או במייל.")}).then(function(){btn.disabled=false;btn.textContent=addLabel()})};
  upd();
}
function getCart(){return fetch("/cart.js",{headers:{"Accept":"application/json"}}).then(function(r){return r.json()})}
function totals(cart){var sub=cart.items_subtotal_price/100,disc=0,note="",freeShip=false,unk=false;
  if(S.coupon){var c=COUPONS[S.coupon];if(c){if(c.type==="pct")disc=sub*c.v/100;if(c.type==="fix"){if(sub>=c.min)disc=c.v;else note="הקוד "+S.coupon+" פעיל מעל ‏"+c.min+" ₪. חסרים "+ils(c.min-sub)}if(c.type==="ship")freeShip=true}else unk=true}
  var dl="הנחת קופון",au=Math.max(((cart.items_subtotal_price||0)-(cart.total_price||0))/100,0);if(au>disc+0.01){disc=au;dl=String(((cart.cart_level_discount_applications||[])[0]||{}).title||"הנחה").split(" –")[0]}disc=Math.round(disc*100)/100;var net=Math.max(sub-disc,0),ship=(freeShip||net>=FREE_SHIP||sub===0)?0:SHIP_FEE;
  return {sub:sub,disc:disc,ship:ship,net:net,unk:unk,total:net+(unk?0:ship),note:note,dl:dl}}
/* AUDIT 10.11: בדיקת התאמה בין המידות למדרגת המחיר שבעגלה */
function lineOk(it){if(String(it.handle||"").indexOf("price-")!==0)return false;var p=it.properties||{},w=+p._w,h=+p._h,fab=it.handle==="price-fab",pg=fab?String(p._pg||""):String(it.handle).slice(6);if(!p._handle||!okDim(w,h,fab?CATN(p._cat):"",pg))return false;if(fab&&!isFab(pg))return false;return optKey(it.variant_title||"")===areaKey(w,h,pg,{rw:p._rw,einav:p._einav==="1"})}
function cartOk(cart){return cart.items.length>0&&cart.items.every(lineOk)}
function pgOf(pr){var t={cat:"",shade:"mid",pg:""};(pr.tags||[]).forEach(function(x){if(x.indexOf("vf-cat-")===0)t.cat=x.slice(7);else if(x.indexOf("vf-shade-")===0)t.shade=x.slice(9);else if(x.indexOf("vf-pg-")===0)t.pg=x.slice(6)});return t.pg||(t.cat+"-"+t.shade)}
var BADMSG="המחיר של פריט בעגלה לא תואם למידות שלו. הסירו את הפריט והוסיפו אותו מחדש מדף המוצר.";
function verifyPG(cart,scope){cart.items.forEach(function(it){var p=it.properties||{};if(String(it.handle||"").indexOf("price-")!==0||!p._handle)return;getProd(p._handle).then(function(pr){var g=pgOf(pr);if(isFab(g)){if(it.handle!=="price-fab"||!(p._pg===g||p._pg===g.replace("classic","soft")))throw new Error("pg")}else if("price-"+g!==it.handle)throw new Error("pg")}).catch(function(){$$("[data-checkout]",scope).forEach(function(a){a.setAttribute("data-has","0")});setGate(scope);var m=$("[data-cmsg]",scope);if(m&&!$("[data-badpg]",scope))m.insertAdjacentHTML("afterend",'<p class="bad" data-badpg style="margin:8px 0">'+BADMSG+'</p>')})})}
function itemsHTML(cart){if(!cart.items.length)return '<p class="empty">העגלה ריקה. מזינים מידות ומקבלים מחיר.</p>';
  var qb='style="width:28px;height:28px;border-radius:50%;border:2px solid var(--line);background:var(--card);font:inherit;font-weight:700;cursor:pointer;line-height:1"';
  return cart.items.map(function(it){var p=it.properties||{},cat=CATN(p._cat),art="";
    if(it.image)art='<img src="'+it.image+'" alt="" style="width:100%;border-radius:8px">';
    if(cat&&CATS[cat]&&p._handle){art='<span data-cimg="'+esc(p._handle)+'">'+win({w:+p._w||100,h:+p._h||120,color:p._c,fill:CATS[cat].fill})+'</span>'}
    var info=Object.keys(p).filter(function(k){return k.charAt(0)!=="_"&&p[k]}).map(function(k){return '<span style="display:block">'+esc(k)+": <b>"+esc(p[k])+"</b></span>"}).join("");
    var warn=lineOk(it)?"":'<span class="bad" style="display:block;margin-top:6px">'+BADMSG+'</span>';var ctrl=warn+'<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:8px"><span style="display:inline-flex;align-items:center;gap:8px"><button type="button" '+qb+' data-qk="'+esc(it.key)+'" data-qv="'+(it.quantity-1)+'" aria-label="פחות">−</button><b>'+it.quantity+'</b><button type="button" '+qb+' data-qk="'+esc(it.key)+'" data-qv="'+(it.quantity+1)+'" aria-label="יותר">+</button></span>'+(p._handle?'<a class="link-btn" style="font-weight:700" href="/products/'+esc(p._handle)+'?edit='+encodeURIComponent(it.key)+'">✏️ עריכה</a>':"")+'<button class="link-btn" type="button" data-rm="'+esc(it.key)+'">הסרה</button></div>';
    return '<div class="item"><div class="item-art">'+art+'</div><div class="item-info"><strong>'+esc(it.product_title)+'</strong>'+info+ctrl+'</div><div class="item-price">'+ils(it.final_line_price/100)+'</div></div>'}).join("")}
function fillImgs(scope){$$("[data-cimg]",scope).forEach(function(s){getProd(s.getAttribute("data-cimg")).then(function(pr){if(pr.featured_image)s.innerHTML='<img src="'+esc(pr.featured_image)+'" alt="" style="width:100%;border-radius:8px">'}).catch(function(){})})}
function summaryHTML(cart){var t=totals(cart),left=FREE_SHIP-t.net;
  return (t.sub?'<div class="free-ship">'+(t.unk?"הזכאות למשלוח חינם תיבדק בעמוד התשלום, אחרי ההנחה":(left>0?"עוד <b>"+ils(left)+"</b> למשלוח חינם"+(t.disc?" (אחרי ההנחה)":""):"<b>יש לכם משלוח חינם</b>"))+'<div class="bar"><i style="width:'+Math.min(t.net/FREE_SHIP*100,100)+'%"></i></div></div>':"")+
  '<div class="coupon-row"><input data-cin placeholder="קוד קופון" aria-label="קוד קופון" value="'+esc(S.coupon||"")+'"><button class="btn btn-ghost btn-sm" type="button" data-capply>הפעלה</button></div><div data-cmsg aria-live="polite">'+(S.coupon?'<span class="ok">הקוד '+S.coupon+' הופעל: '+(COUPONS[S.coupon]?COUPONS[S.coupon].label:"ההנחה תחושב בעמוד התשלום")+'</span> <button class="link-btn" type="button" data-crm>הסרה</button>':"")+(t.note?'<br><span class="bad">'+t.note+'</span>':"")+'</div>'+
  '<div class="sum-line"><span>סכום ביניים</span><span>'+ils(t.sub)+'</span></div>'+(t.disc?'<div class="sum-line"><span>'+t.dl+'</span><span>-'+ils(t.disc)+'</span></div>':"")+
  '<div class="sum-line"><span>משלוח</span><span>'+(t.unk?"יחושב בעמוד התשלום":(t.ship?ils(t.ship):"חינם"))+'</span></div><div class="sum-line total"><span>'+(t.unk?"לתשלום לפני הנחה ומשלוח":"לתשלום")+'</span><span>'+ils(t.total)+'</span></div>'+
  (cart.items.length?'<label class="confirm-box" style="display:flex;gap:8px;align-items:flex-start;margin-top:12px;font-size:14px;line-height:1.5;padding:10px 12px;border:2px solid var(--line);border-radius:12px;cursor:pointer"><input type="checkbox" data-confirm style="margin-top:4px;width:18px;height:18px;flex:none"'+(S.confirmed?" checked":"")+'><span>בדקתי את <b>המידות, הגוון וקוד הגוון</b> של כל הפריטים, וידוע לי שהווילונות מיוצרים במיוחד לפי ההזמנה שלי.</span></label>'+
  '<label class="confirm-box" style="display:flex;gap:8px;align-items:flex-start;margin-top:8px;font-size:14px;line-height:1.5;padding:10px 12px;border:2px solid var(--line);border-radius:12px;cursor:pointer"><input type="checkbox" data-terms style="margin-top:4px;width:18px;height:18px;flex:none"'+(S.terms?" checked":"")+'><span>קראתי ואני מסכים/ה ל<a href="/pages/terms" target="_blank" rel="noopener">תקנון האתר</a>, ל<a href="/pages/returns" target="_blank" rel="noopener">מדיניות הביטולים וההחזרות</a> ול<a href="/pages/privacy" target="_blank" rel="noopener">מדיניות הפרטיות</a>. <b>חובה</b></span></label>'+
  '<label class="confirm-box" style="display:flex;gap:8px;align-items:flex-start;margin-top:8px;font-size:14px;line-height:1.5;padding:10px 12px;border:2px dashed var(--line);border-radius:12px;cursor:pointer"><input type="checkbox" data-mkt style="margin-top:4px;width:18px;height:18px;flex:none"'+(S.mkt?" checked":"")+'><span>אשמח לקבל מבצעים, הטבות ועדכונים בדוא״ל וב-SMS. אפשר להסיר בכל עת. <span class="muted">(לא חובה)</span></span></label>':"")}
function checkoutUrl(){return "/checkout"+(S.coupon?"?discount="+encodeURIComponent(S.coupon):"")}
function setGate(scope){$$("[data-checkout]",scope).forEach(function(a){var on=S.confirmed&&S.terms&&a.getAttribute("data-has")==="1";a.style.opacity=on?"1":".45";a.style.pointerEvents=on?"auto":"none";a.setAttribute("aria-disabled",on?"false":"true")})}
var ATS={c:"",t:"",m:""},ATQ=Promise.resolve();
function saveAttrs(){var a={"אישור מידות וגוון":S.confirmed?"אושר על ידי הלקוח "+(ATS.c||new Date().toLocaleString("he-IL")):"","אישור תקנון":S.terms?"אושר על ידי הלקוח "+(ATS.t||new Date().toLocaleString("he-IL"))+" (תקנון, מדיניות ביטולים ופרטיות)":"","הסכמה לדיוור":S.mkt?"כן – "+(ATS.m||new Date().toLocaleString("he-IL")):"לא"};
  a["גרסת תקנון"]=window.VO_TERMS_VER||"";ATQ=ATQ.then(function(){return fetch("/cart/update.js",{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify({attributes:a})})}).catch(function(){});return ATQ}
function bindCart(scope,rerender){
  $$("[data-rm]",scope).forEach(function(b){b.onclick=function(){var u={};u[b.getAttribute("data-rm")]=0;fetch("/cart/update.js",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({updates:u})}).then(rerender)}});
  $$("[data-qk]",scope).forEach(function(b){b.onclick=function(){var q=Math.max(0,Math.min(20,+b.getAttribute("data-qv")));b.disabled=true;fetch("/cart/change.js",{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify({id:b.getAttribute("data-qk"),quantity:q})}).then(rerender)}});
  var ap=$("[data-capply]",scope);if(ap){var go=function(){var code=$("[data-cin]",scope).value.trim().toUpperCase();if(COUPONS[code]||CODE_RE.test(code)){S.coupon=code;SAVE("coupon",code);rerender()}else $("[data-cmsg]",scope).innerHTML='<span class="bad">הקוד "'+esc(code)+'" לא קיים. בדקו את האיות ונסו שוב.</span>'};ap.onclick=go;$("[data-cin]",scope).onkeydown=function(e){if(e.key==="Enter")go()}}
  var rm=$("[data-crm]",scope);if(rm)rm.onclick=function(){S.coupon=null;SAVE("coupon",null);rerender()};
  var cb=$("[data-confirm]",scope);if(cb)cb.onchange=function(){S.confirmed=cb.checked;ATS.c=cb.checked?new Date().toLocaleString("he-IL"):"";setGate(scope);saveAttrs()};
  var tb=$("[data-terms]",scope);if(tb)tb.onchange=function(){S.terms=tb.checked;ATS.t=tb.checked?new Date().toLocaleString("he-IL"):"";setGate(scope);saveAttrs()};
  var mb=$("[data-mkt]",scope);if(mb)mb.onchange=function(){S.mkt=mb.checked;ATS.m=mb.checked?new Date().toLocaleString("he-IL"):"";saveAttrs()};
  $$("[data-checkout]",scope).forEach(function(a){a.onclick=function(e){if(a.getAttribute("data-has")!=="1"){e.preventDefault();toast("יש בעגלה פריט שצריך להסיר ולהוסיף מחדש")}else if(!S.confirmed){e.preventDefault();toast("סמנו שבדקתם את המידות והגוון לפני התשלום")}else if(!S.terms){e.preventDefault();toast("יש לאשר את התקנון ומדיניות הביטולים לפני התשלום")}else{e.preventDefault();var href=a.href;var go=function(){location.href=href};saveAttrs().then(go,go)}}});
  setGate(scope);fillImgs(scope);
}
function setCount(cart){var c=$("#cartCount");if(c)c.textContent=cart.item_count}
function renderMini(){return getCart().then(function(cart){setCount(cart);$("#miniItems").innerHTML=itemsHTML(cart);
  $("#miniFoot").innerHTML=summaryHTML(cart)+'<div class="grid2" style="margin-top:10px"><a class="btn btn-ghost btn-sm" href="/cart">לעגלה המלאה</a><a class="btn btn-main btn-sm" data-checkout data-has="'+(cartOk(cart)?1:0)+'" href="'+checkoutUrl()+'">לתשלום</a></div>';
  bindCart($("#cartDrawer"),renderMini);verifyPG(cart,$("#cartDrawer"))})}
function initCartPage(){var root=$("[data-cartpage]");if(!root)return;var r=function(){return getCart().then(function(cart){setCount(cart);$("#cartItems").innerHTML=itemsHTML(cart);
  $("#cartSum").innerHTML=summaryHTML(cart)+'<a class="btn btn-main" data-checkout data-has="'+(cartOk(cart)?1:0)+'" style="width:100%;margin-top:12px" href="'+checkoutUrl()+'">מעבר לתשלום</a><p class="muted" style="font-size:13px;text-align:center">תשלום מאובטח · אפשרות לתשלומים</p>';bindCart(root,r);verifyPG(cart,root)})};r()}
function openDrawer(id){if(id==="cartDrawer")renderMini();$("#"+id).classList.add("open");$("#"+id).setAttribute("aria-hidden","false");$("#"+id).removeAttribute("inert");$("#back").classList.add("open")}
function closeDrawers(){$$(".drawer").forEach(function(d){d.classList.remove("open");d.setAttribute("aria-hidden","true");d.setAttribute("inert","")});$("#back").classList.remove("open")}
function cardFromJS(p){var t={cat:"",shade:"mid",color:"9AA6A3"};(p.tags||[]).forEach(function(x){if(x.indexOf("vf-cat-")===0)t.cat=x.slice(7);else if(x.indexOf("vf-shade-")===0)t.shade=x.slice(9);else if(x.indexOf("vf-color-")===0)t.color=x.slice(9);else if(x.indexOf("vf-pg-")===0)t.pg=x.slice(6)});
  var lab={light:"שקוף",mid:"הצללה",blackout:"האפלה"}[t.shade];var img=p.featured_image?'<img src="'+esc(p.featured_image)+'" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:10px">':"";
  return '<div class="card" data-card data-cat="'+t.cat+'" data-shade="'+t.shade+'" data-color="#'+t.color+'" data-pg="'+(t.pg||"")+'"><button class="fav" type="button" data-fav="'+esc(p.handle)+'" aria-pressed="true">♥</button><a href="/products/'+esc(p.handle)+'" class="card-link"><div class="card-art" data-art>'+img+'</div><div class="card-body"><div><span class="tag">'+lab+'</span></div><strong>'+esc(p.title)+'</strong><span class="card-price" data-price></span></div></a></div>'}
function initFavs(){var g=$("#favGrid");if(!g)return;if(!S.favs.length){$("#favEmpty").hidden=false;return}
  Promise.all(S.favs.map(function(h){return getProd(h).catch(function(){return null})})).then(function(list){list=list.filter(Boolean);g.innerHTML=list.map(cardFromJS).join("");$("#favEmpty").hidden=!!list.length;hydrateAll()})}
document.addEventListener("click",function(e){
  var f=e.target.closest("[data-fav]");if(f){e.preventDefault();var id=f.getAttribute("data-fav"),i=S.favs.indexOf(id);if(i>-1)S.favs.splice(i,1);else S.favs.push(id);SAVE("favs",S.favs);syncFavs();toast(i>-1?"הוסר מהמועדפים":"נשמר במועדפים");return}
  var c=e.target.closest("[data-copy]");if(c){var code=c.getAttribute("data-copy");S.coupon=code;SAVE("coupon",code);(navigator.clipboard?navigator.clipboard.writeText(code):Promise.reject()).then(function(){toast("הקוד "+code+" הועתק והופעל בעגלה")},function(){toast("הקוד "+code+" הופעל בעגלה")});return}
  if(e.target.closest("[data-close]")||e.target.id==="back"){closeDrawers();return}
  var oc=e.target.closest("#openCart");if(oc&&!document.querySelector("[data-cartpage]")){e.preventDefault();openDrawer("cartDrawer");return}
});
document.addEventListener("keydown",function(e){if(e.key==="Escape")closeDrawers()});
var mb=$("#menuBtn");if(mb)mb.onclick=function(){openDrawer("menuDrawer")};
$$("nav.cats a").forEach(function(a){if(location.pathname===a.getAttribute("href"))a.classList.add("on")});
hydrateAll();initHome();initListing();initProduct();initCartPage();initFavs();
})();
