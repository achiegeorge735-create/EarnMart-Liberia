const levels = Array.from({length:10},(_,i)=>({level:i+1,min:[500,1500,...Array.from({length:8},(_,j)=>3000+j*1500)][i],max:[1400,2900,...Array.from({length:8},(_,j)=>4400+j*1500)][i]}));
const $ = s => document.querySelector(s);
let pending = JSON.parse(localStorage.getItem("em_pending") || "[]");
let verified = JSON.parse(localStorage.getItem("em_verified") || "[]");
function showPage(id){document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id===id));document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.page===id));$("#nav").classList.remove("open");}
document.querySelectorAll("[data-page]").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.page)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.go)));
$("#menuBtn").addEventListener("click",()=>$("#nav").classList.toggle("open"));
$("#levelsTable").innerHTML=levels.map(x=>`<tr><td>Level ${x.level}</td><td>${x.min.toLocaleString()} LRD</td><td>${x.max.toLocaleString()} LRD</td></tr>`).join("");
function render(){
  $("#salesCount").textContent=verified.length;
  const total=verified.reduce((a,x)=>a+Number(x.commission||0),0);
  $("#commissionTotal").textContent=total.toLocaleString()+" LRD";
  $("#walletTotal").textContent=total.toLocaleString()+" LRD";
  $("#transactions").innerHTML=verified.length?verified.map(x=>`<div class="transaction"><strong>Verified sale</strong><span>${escapeHtml(x.ref)}</span><span>${Number(x.commission||0).toLocaleString()} LRD</span></div>`).join(""):"No verified sales yet.";
  $("#pendingSales").innerHTML=pending.length?pending.map((x,i)=>`<div class="transaction"><strong>${escapeHtml(x.ref)}</strong><span>Product: Bluetooth Headphones</span><button class="secondary" data-approve="${i}">Mark verified (demo)</button></div>`).join(""):"No submissions awaiting review.";
  document.querySelectorAll("[data-approve]").forEach(b=>b.addEventListener("click",()=>{const item=pending.splice(Number(b.dataset.approve),1)[0];verified.push({...item,commission:0});save();render();alert("Marked verified in local demo only. No money or commission was paid.");}));
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}

function save(){localStorage.setItem("em_pending",JSON.stringify(pending));localStorage.setItem("em_verified",JSON.stringify(verified));}
$("#submitSale").addEventListener("click",()=>{const ref=$("#orderRef").value.trim();if(!ref){$("#taskMessage").textContent="Enter a genuine customer order reference first.";return;}if(pending.some(x=>x.ref===ref)||verified.some(x=>x.ref===ref)){ $("#taskMessage").textContent="That reference has already been submitted.";return;}pending.push({ref,submitted:new Date().toISOString()});save();render();$("#taskMessage").textContent="Submitted for administrator review. Commission is not credited until a real sale is verified.";$("#orderRef").value="";});
render();
if("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("./sw.js").catch(()=>{});
