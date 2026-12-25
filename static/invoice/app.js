
/* ADS: put your ad network snippet strings here when approved. */
var ADS={top:"",bottom:""};
/* AFFILIATES: replace each url with your own tracking link. */
var AFFILIATES=[
 {name:"Business bank account",desc:"A current account with built-in invoicing and instant transfers.",url:"https://example.com/replace-with-your-affiliate-link-1",cta:"See offer"},
 {name:"Accounting software",desc:"Track expenses and tax, and file GST-ready reports.",url:"https://example.com/replace-with-your-affiliate-link-2",cta:"Try it free"},
 {name:"Contract templates",desc:"Lawyer-checked freelance contracts to send before the invoice.",url:"https://example.com/replace-with-your-affiliate-link-3",cta:"Browse templates"},
 {name:"Payment links",desc:"Let clients pay by card or UPI straight from the invoice.",url:"https://example.com/replace-with-your-affiliate-link-4",cta:"Get paid faster"}
];

var $=function(id){return document.getElementById(id)};
var KEY="aikorp-invoice-draft";
var state={items:(window.PRESET&&window.PRESET.items)||[{d:"Brand identity design",q:1,r:45000},{d:"Packaging mockups (3 variants)",q:3,r:8000},{d:"Revision rounds",q:2,r:2500}]};

function isoOffset(days){var d=new Date();d.setDate(d.getDate()+days);return d.toISOString().slice(0,10)}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function fmt(n){try{return new Intl.NumberFormat(undefined,{style:"currency",currency:$("cur").value}).format(n)}catch(e){return n.toFixed(2)}}
function fdate(v){if(!v)return "";var p=v.split("-");var d=new Date(+p[0],+p[1]-1,+p[2]);return d.toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"})}
function num(v){var n=parseFloat(v);return isFinite(n)&&n>0?n:0}

function renderItems(){
  var h="";
  state.items.forEach(function(it,i){
    h+='<div class="item"><input aria-label="Description '+(i+1)+'" data-i="'+i+'" data-k="d" value="'+esc(it.d)+'">'+
    '<input aria-label="Quantity '+(i+1)+'" data-i="'+i+'" data-k="q" type="number" min="0" step="any" value="'+it.q+'">'+
    '<input aria-label="Rate '+(i+1)+'" data-i="'+i+'" data-k="r" type="number" min="0" step="any" value="'+it.r+'">'+
    '<button class="x" type="button" data-del="'+i+'" aria-label="Remove line '+(i+1)+'">×</button></div>';
  });
  $("items").innerHTML=h;
}

function calc(){
  var sub=0;state.items.forEach(function(it){sub+=num(it.q)*num(it.r)});
  var disc=Math.min(sub,sub*num($("disc").value)/100);
  var tax=(sub-disc)*num($("tax").value)/100;
  return{sub:sub,disc:disc,tax:tax,total:sub-disc+tax};
}

function renderPreview(){
  $("pNo").textContent=$("invNo").value||"INV";
  $("pIssue").textContent="Issued "+fdate($("issue").value);
  $("pDue").textContent="Due "+fdate($("due").value);
  $("pFrom").textContent=[$("fromName").value,$("fromEmail").value,$("fromAddr").value].filter(Boolean).join("\n");
  $("pTo").textContent=[$("toName").value,$("toEmail").value].filter(Boolean).join("\n");
  var rows="";
  state.items.forEach(function(it){
    if(!it.d&&!num(it.q)&&!num(it.r))return;
    rows+="<tr><td>"+esc(it.d)+'</td><td class="num">'+num(it.q)+'</td><td class="num">'+fmt(num(it.r))+'</td><td class="num">'+fmt(num(it.q)*num(it.r))+"</td></tr>";
  });
  $("pRows").innerHTML=rows;
  var c=calc();
  var t="<div><span>Subtotal</span><span>"+fmt(c.sub)+"</span></div>";
  if(c.disc>0)t+="<div><span>Discount</span><span>-"+fmt(c.disc)+"</span></div>";
  if(c.tax>0)t+="<div><span>Tax ("+num($("tax").value)+"%)</span><span>"+fmt(c.tax)+"</span></div>";
  t+='<div class="grand"><span>Total due</span><span>'+fmt(c.total)+"</span></div>";
  $("pTotals").innerHTML=t;
  $("pNotes").textContent=$("notes").value;
}

var FIELDS=["fromName","fromEmail","fromAddr","toName","toEmail","invNo","cur","issue","due","tax","disc","notes"];
function save(){
  try{var o={items:state.items};FIELDS.forEach(function(f){o[f]=$(f).value});localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}
}
function load(){
  try{var o=JSON.parse(localStorage.getItem(KEY)||"null");if(!o)return;
    if(Array.isArray(o.items)&&o.items.length)state.items=o.items;
    FIELDS.forEach(function(f){if(o[f]!=null)$(f).value=o[f]});
  }catch(e){}
}
function update(){renderPreview();save()}

function toast(m){$("toast").textContent=m;setTimeout(function(){$("toast").textContent=""},2500)}

function plain(){
  var c=calc(),L=[];
  L.push("INVOICE "+$("invNo").value,"Issued "+fdate($("issue").value)+"  Due "+fdate($("due").value),"");
  L.push("From: "+[$("fromName").value,$("fromEmail").value].filter(Boolean).join(", "));
  L.push("Bill to: "+[$("toName").value,$("toEmail").value].filter(Boolean).join(", "),"");
  state.items.forEach(function(it){if(it.d)L.push(it.d+"  "+num(it.q)+" x "+fmt(num(it.r))+" = "+fmt(num(it.q)*num(it.r)))});
  L.push("","Subtotal: "+fmt(c.sub));
  if(c.disc>0)L.push("Discount: -"+fmt(c.disc));
  if(c.tax>0)L.push("Tax: "+fmt(c.tax));
  L.push("Total due: "+fmt(c.total),"",$("notes").value);
  return L.join("\n");
}

function init(){
  $("issue").value=isoOffset(0);$("due").value=isoOffset(14);
  load();
  renderItems();update();
  FIELDS.forEach(function(f){$(f).addEventListener("input",update);$(f).addEventListener("change",update)});
  $("items").addEventListener("input",function(e){
    var i=e.target.getAttribute("data-i"),k=e.target.getAttribute("data-k");
    if(i===null)return;state.items[+i][k]=k==="d"?e.target.value:e.target.value;update();
  });
  $("items").addEventListener("click",function(e){
    var d=e.target.getAttribute("data-del");if(d===null)return;
    state.items.splice(+d,1);if(!state.items.length)state.items.push({d:"",q:1,r:0});
    renderItems();update();
  });
  $("addItem").addEventListener("click",function(){state.items.push({d:"",q:1,r:0});renderItems();update();
    var inp=$("items").querySelectorAll('input[data-k="d"]');inp[inp.length-1].focus()});
  $("copyBtn").addEventListener("click",function(){
    var txt=plain();
    try{navigator.clipboard.writeText(txt).then(function(){toast("Copied. Paste it into an email.")},function(){toast("Copy was blocked. Select the invoice and copy it.")})}
    catch(e){toast("Copy was blocked. Select the invoice and copy it.")}
  });
  $("resetBtn").addEventListener("click",function(){
    state.items=[{d:"",q:1,r:0}];$("toName").value="";$("toEmail").value="";
    var m=/(\d+)$/.exec($("invNo").value);
    if(m){var n=String(+m[1]+1);while(n.length<m[1].length)n="0"+n;$("invNo").value=$("invNo").value.replace(/\d+$/,n)}
    $("issue").value=isoOffset(0);$("due").value=isoOffset(14);
    renderItems();update();$("toName").focus();
  });
  var cards="";
  AFFILIATES.forEach(function(a){
    if(a.url.indexOf("example.com")>=0)return;
    cards+='<div class="card"><h3>'+esc(a.name)+"</h3><p>"+esc(a.desc)+'</p><a href="'+esc(a.url)+'" rel="sponsored noopener" target="_blank">'+esc(a.cta)+" →</a></div>";
  });
  $("cards").innerHTML=cards;
  var live=AFFILIATES.filter(function(a){return a.url.indexOf("example.com")<0});
  if(!live.length){var af=document.querySelector(".aff");if(af)af.style.display="none"}
  if(!ADS.top){var a1=$("adTop");if(a1)a1.style.display="none"}
  if(!ADS.bottom){var a2=$("adBottom");if(a2)a2.style.display="none"}
}
init();
