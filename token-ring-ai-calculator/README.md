# Token Ring AI Calculator

By Mounika.M

Open index.html in a browser or deploy the repository root to GitHub Pages. No npm required.

Pricing is illustrative. Usage is manually entered and stored in browser localStorage, not a database or live provider connection. Reports can be exported as CSV.
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>TokenWise Pro</title>

<style>
*{box-sizing:border-box}
:root{
 --bg:#0b1120;
 --panel:#172238;
 --line:#2a3955;
 --text:#eef3ff;
 --muted:#9aaac7;
 --accent:#8294ff;
 --green:#59d8aa;
}
body{
 margin:0;
 background:var(--bg);
 color:var(--text);
 font:15px system-ui,Arial;
}
aside{
 position:fixed;
 width:230px;
 height:100vh;
 background:#121c30;
 padding:24px;
 border-right:1px solid var(--line);
}
.logo{font-size:23px;color:var(--accent);font-weight:bold}
nav{margin-top:35px}
button{
 cursor:pointer;
 border:0;
 border-radius:8px;
 padding:12px 16px;
 background:var(--accent);
 color:#0b1120;
 font-weight:bold;
}
nav button{
 display:block;
 width:100%;
 text-align:left;
 background:transparent;
 color:var(--text);
 margin-bottom:8px;
}
nav button:hover,nav button.active{
 background:#344476;
}
main{
 margin-left:230px;
 padding:30px;
}
header{
 display:flex;
 justify-content:space-between;
 align-items:center;
 flex-wrap:wrap;
 gap:12px;
}
h1{margin-bottom:5px}
h2{font-size:20px}
p,small{color:var(--muted)}
.notice{
 margin:20px 0;
 padding:14px;
 border:1px solid var(--line);
 border-radius:10px;
 color:#c1cbea;
}
.metrics,.grid{
 display:grid;
 grid-template-columns:repeat(auto-fit,minmax(260px,1fr));
 gap:18px;
 margin:20px 0;
}
.card{
 background:var(--panel);
 border:1px solid var(--line);
 padding:22px;
 border-radius:15px;
 min-width:0;
}
.metric strong{
 display:block;
 font-size:30px;
 color:var(--accent);
 margin-top:12px;
}
label{
 display:block;
 margin:15px 0;
 color:#c5d0e8;
}
input,select,textarea{
 width:100%;
 margin-top:6px;
 padding:11px;
 border-radius:8px;
 border:1px solid #485b7e;
 background:#101a2d;
 color:white;
 font-size:15px;
}
table{
 width:100%;
 border-collapse:collapse;
}
th,td{
 padding:12px;
 border-bottom:1px solid var(--line);
 text-align:left;
}
.table-wrap{overflow:auto}
.bar{
 height:18px;
 border-radius:5px;
 margin:8px 0 18px;
 background:var(--accent);
 transition:width .4s;
}
canvas{
 width:100%;
 max-width:420px;
 height:auto;
}
.result{
 border-left:4px solid var(--green);
 padding:15px;
 background:#102d31;
 margin:16px 0;
 border-radius:8px;
}
.badge{
 color:var(--green);
 background:#163b3a;
 padding:5px 10px;
 border-radius:20px;
}
.legend span{
 display:inline-block;
 margin:8px 15px 8px 0;
}
@media(max-width:750px){
 aside{position:static;width:100%;height:auto}
 main{margin:0;padding:16px}
}
</style>
</head>

<body>

<aside>
<div class="logo">◈ TokenWise</div>
<small>AI COST INTELLIGENCE</small>

<nav id="nav"></nav>

<p>● Local database active</p>
<small id="clock"></small>
</aside>

<main>

<header>
<div>
<h1 id="title"></h1>
<p id="subtitle"></p>
</div>
<button onclick="exportCSV()">Export report</button>
</header>

<div class="notice">
Demo pricing · Local database · Automatic monitoring
every 3 seconds · No API keys required
</div>

<div id="content"></div>

</main>

<script>
const models=[
 {provider:"OpenAI",name:"GPT-4o mini",
  input:.15,output:.60,quality:3},
 {provider:"Google Gemini",name:"Gemini 2.0 Flash",
  input:.10,output:.40,quality:3},
 {provider:"Anthropic Claude",name:"Claude 3.5 Haiku",
  input:.80,output:4,quality:4},
 {provider:"DeepSeek",name:"DeepSeek Chat",
  input:.14,output:.28,quality:3}
];

const colors=[
 "#8294ff","#55d6ae","#f2a66b","#c58aff"
];

const pages=[
 "Dashboard",
 "Workload Analyzer",
 "Model Comparison",
 "Smart Recommendations",
 "Database Monitor",
 "Reports"
];

const subtitles=[
 "Overview of AI usage and estimated expenses",
 "Analyze your application's workload",
 "Compare AI models and estimated pricing",
 "Find a model that matches your requirements",
 "Monitor stored usage records",
 "Monthly and yearly financial projections"
];

let currentPage=0;
let records=[];

try{
 records=JSON.parse(
  localStorage.getItem("tokenwiseRecords")||"[]"
 );
 if(!Array.isArray(records)) records=[];
}catch{
 records=[];
}

const $=id=>document.getElementById(id);
const money=n=>"$"+Number(n).toFixed(4);

function cost(model,requests,input,output){
 return requests*(
  input*model.input+
  output*model.output
 )/1000000;
}

function totals(){
 return {
  requests:records.reduce((s,r)=>s+r.requests,0),
  tokens:records.reduce(
   (s,r)=>s+r.requests*(r.input+r.output),0
  ),
  spend:records.reduce((s,r)=>s+r.cost,0)
 };
}

function save(){
 localStorage.setItem(
  "tokenwiseRecords",
  JSON.stringify(records)
 );
}

function metric(label,value){
 return `<div class="card metric">
 <small>${label}</small>
 <strong>${value}</strong>
 </div>`;
}

function chartCanvas(id){
 return `<canvas id="${id}"
 width="400" height="240"></canvas>`;
}

function modelTable(requests=10000,input=1000,output=500){
 return `<div class="table-wrap"><table>
 <tr>
 <th>Provider</th>
 <th>Model</th>
 <th>Monthly cost</th>
 <th>Yearly cost</th>
 </tr>
 ${models.map(m=>{
  let c=cost(m,requests,input,output);
  return `<tr>
  <td>${m.provider}</td>
  <td>${m.name}</td>
  <td>${money(c)}</td>
  <td>${money(c*12)}</td>
  </tr>`;
 }).join("")}
 </table></div>`;
}

function bars(requests=10000,input=1000,output=500){
 let costs=models.map(
  m=>cost(m,requests,input,output)
 );
 let max=Math.max(...costs,.000001);

 return models.map((m,i)=>`
 <div>${m.provider} — ${money(costs[i])}</div>
 <div class="bar"
 style="width:${costs[i]/max*100}%;
 background:${colors[i]}"></div>
 `).join("");
}

function drawPie(){
 let canvas=$("pie");
 if(!canvas)return;

 let ctx=canvas.getContext("2d");
 let sums=models.map(m=>
  records.filter(r=>r.model===m.name)
   .reduce((s,r)=>s+r.cost,0)
 );

 let total=sums.reduce((a,b)=>a+b,0);
 ctx.clearRect(0,0,400,240);

 if(!total){
  ctx.fillStyle="#9aaac7";
  ctx.fillText("No usage recorded yet",110,120);
  return;
 }

 let angle=-Math.PI/2;

 sums.forEach((value,i)=>{
  let next=angle+value/total*Math.PI*2;
  ctx.beginPath();
  ctx.moveTo(200,120);
  ctx.arc(200,120,95,angle,next);
  ctx.closePath();
  ctx.fillStyle=colors[i];
  ctx.fill();
  angle=next;
 });
}

function drawLine(){
 let canvas=$("line");
 if(!canvas)return;

 let ctx=canvas.getContext("2d");
 let values=[];
 let sum=0;

 records.slice().reverse().forEach(r=>{
  sum+=r.cost;
  values.push(sum);
 });

 ctx.clearRect(0,0,400,240);
 ctx.strokeStyle="#485b7e";

 ctx.beginPath();
 ctx.moveTo(40,20);
 ctx.lineTo(40,210);
 ctx.lineTo(390,210);
 ctx.stroke();

 if(!values.length){
  ctx.fillStyle="#9aaac7";
  ctx.fillText("No historical data yet",110,120);
  return;
 }

 let max=Math.max(...values,.000001);
 ctx.strokeStyle="#8294ff";
 ctx.lineWidth=3;
 ctx.beginPath();

 values.forEach((v,i)=>{
  let x=40+i*340/Math.max(1,values.length-1);
  let y=210-v/max*180;

  if(i===0)ctx.moveTo(x,y);
  else ctx.lineTo(x,y);
 });

 ctx.stroke();
 ctx.fillStyle="#eef3ff";
 ctx.fillText("Cumulative estimated spending",75,225);
}

function dashboard(){
 let t=totals();

 return `
 <div class="metrics">
 ${metric("Total requests",t.requests.toLocaleString())}
 ${metric("Total tokens",t.tokens.toLocaleString())}
 ${metric("Estimated spending",money(t.spend))}
 ${metric("Database records",records.length)}
 </div>

 <div class="grid">
 <div class="card">
 <h2>AI cost comparison</h2>
 <p>10,000 example requests per month</p>
 ${bars()}
 </div>

 <div class="card">
 <h2>Spending distribution</h2>
 ${chartCanvas("pie")}
 <div class="legend">
 ${models.map((m,i)=>
 `<span style="color:${colors[i]}">
 ● ${m.provider}</span>`
 ).join("")}
 </div>
 </div>
 </div>

 <div class="card">
 <h2>Historical spending</h2>
 ${chartCanvas("line")}
 </div>
 `;
}

function analyzer(){
 return `
 <div class="card">
 <h2>Analyze your AI workload</h2>

 <label>Application description
 <textarea id="description" rows="3"
 placeholder="Customer support chatbot"></textarea>
 </label>

 <label>Monthly requests
 <input id="requests" type="number"
 min="0" value="10000">
 </label>

 <label>Input tokens per request
 <input id="input" type="number"
 min="0" value="1000">
 </label>

 <label>Output tokens per request
 <input id="output" type="number"
 min="0" value="500">
 </label>

 <label>Task complexity
 <select id="complexity">
 <option value="1">Simple</option>
 <option value="2">Moderate</option>
 <option value="3">Complex</option>
 </select>
 </label>

 <button onclick="analyze()">Analyze workload</button>

 <div id="analysisResult"></div>
 </div>
 `;
}

function analyze(){
 let requests=Number($("requests").value);
 let input=Number($("input").value);
 let output=Number($("output").value);

 if([requests,input,output].some(
  n=>!Number.isFinite(n)||n<0
 )){
  $("analysisResult").textContent=
   "Enter valid non-negative numbers.";
  return;
 }

 $("analysisResult").innerHTML=`
 <div class="result">
 <h3>Workload analysis</h3>
 Monthly tokens:
 ${(requests*(input+output)).toLocaleString()}

 <p>Complexity level:
 ${$("complexity").selectedOptions[0].text}</p>

 <p>These estimates assume the same token usage
 for every request.</p>
 </div>

 <h2>Estimated model costs</h2>
 ${modelTable(requests,input,output)}
 `;
}

function comparison(){
 return `
 <div class="card">
 <h2>AI provider comparison</h2>
 ${modelTable()}
 </div>

 <div class="card">
 <h2>Monthly cost bar graph</h2>
 ${bars()}
 </div>

 <div class="notice">
 All rates are illustrative USD prices per
 one million tokens, not live provider pricing.
 </div>
 `;
}

function recommendations(){
 return `
 <div class="card">
 <h2>Smart model recommendation</h2>

 <label>Monthly budget in USD
 <input id="budget" type="number"
 min="0" value="20">
 </label>

 <label>Expected monthly requests
 <input id="expected" type="number"
 min="0" value="10000">
 </label>

 <label>Task complexity
 <select id="task">
 <option value="1">Simple</option>
 <option value="2">Moderate</option>
 <option value="3">Complex</option>
 </select>
 </label>

 <label>Required response quality
 <select id="quality">
 <option value="2">Basic</option>
 <option value="3" selected>Balanced</option>
 <option value="4">Advanced</option>
 </select>
 </label>

 <button onclick="recommend()">
 Find best model
 </button>

 <div id="recommendResult"></div>
 </div>
 `;
}

function recommend(){
 let budget=Number($("budget").value);
 let requests=Number($("expected").value);
 let task=Number($("task").value);
 let quality=Number($("quality").value);

 if(!Number.isFinite(budget)||
 !Number.isFinite(requests)||
 budget<0||requests<0){
  $("recommendResult").textContent=
   "Enter a valid budget and usage.";
  return;
 }

 let required=Math.max(quality,task===3?4:2);

 let options=models.map(m=>({
  ...m,
  estimated:cost(m,requests,1000,500)
 })).filter(m=>
  m.estimated<=budget&&m.quality>=required
 ).sort((a,b)=>a.estimated-b.estimated);

 if(!options.length){
  $("recommendResult").innerHTML=`
  <div class="result">
  No example model satisfies both your budget
  and quality requirements.
  Try adjusting your budget or workload.
  </div>`;
  return;
 }

 let best=options[0];
 let highest=Math.max(
  ...models.map(m=>cost(m,requests,1000,500))
 );

 $("recommendResult").innerHTML=`
 <div class="result">
 <span class="badge">Recommended</span>
 <h2>${best.provider} — ${best.name}</h2>

 <p>Monthly cost: ${money(best.estimated)}</p>
 <p>Yearly cost: ${money(best.estimated*12)}</p>
 <p>Potential monthly savings:
 ${money(highest-best.estimated)}</p>

 <p>This is the lowest-cost example model
 that meets your selected quality level
 and budget.</p>

 <small>Recommendation uses a simple
 rule-based scoring system, not an AI model.
 Actual quality and prices may differ.</small>
 </div>
 `;
}

function database(){
 return `
 <div class="card">
 <h2>Record AI usage</h2>

 <label>Provider and model
 <select id="recordModel">
 ${models.map((m,i)=>
 `<option value="${i}">
 ${m.provider} — ${m.name}
 </option>`
 ).join("")}
 </select>
 </label>

 <label>Requests
 <input id="recordRequests" type="number"
 min="1" value="1">
 </label>

 <label>Input tokens per request
 <input id="recordInput" type="number"
 min="0" value="1000">
 </label>

 <label>Output tokens per request
 <input id="recordOutput" type="number"
 min="0" value="500">
 </label>

 <button onclick="addRecord()">
 Save to database
 </button>

 <button onclick="clearRecords()"
 style="background:#b95b6a;color:white">
 Clear database
 </button>
 </div>

 <div class="card">
 <h2>Live database monitor</h2>
 <p>Last refreshed: ${new Date().toLocaleTimeString()}</p>
 ${historyTable()}
 </div>
 `;
}

function addRecord(){
 let m=models[Number($("recordModel").value)];
 let requests=Number($("recordRequests").value);
 let input=Number($("recordInput").value);
 let output=Number($("recordOutput").value);

 if(!m||![requests,input,output].every(
  Number.isSafeInteger
 )||requests<1||input<0||output<0){
  alert("Enter valid token and request counts.");
  return;
 }

 records.unshift({
  date:new Date().toISOString(),
  provider:m.provider,
  model:m.name,
  requests,
  input,
  output,
  cost:cost(m,requests,input,output)
 });

 save();
 render();
}

function clearRecords(){
 if(confirm("Delete all local usage records?")){
  records=[];
  save();
  render();
 }
}

function historyTable(){
 if(!records.length){
  return "<p>No database records yet.</p>";
 }

 return `<div class="table-wrap"><table>
 <tr>
 <th>Date</th>
 <th>Provider</th>
 <th>Requests</th>
 <th>Tokens</th>
 <th>Cost</th>
 </tr>

 ${records.map(r=>`
 <tr>
 <td>${new Date(r.date).toLocaleString()}</td>
 <td>${r.provider}</td>
 <td>${r.requests}</td>
 <td>${(r.requests*(r.input+r.output))
 .toLocaleString()}</td>
 <td>${money(r.cost)}</td>
 </tr>`).join("")}

 </table></div>`;
}

function reports(){
 let t=totals();

 return `
 <div class="metrics">
 ${metric("Recorded expenditure",money(t.spend))}
 ${metric("Monthly projection",money(t.spend))}
 ${metric("Yearly projection",money(t.spend*12))}
 </div>

 <div class="card">
 <h2>Potential savings comparison</h2>
 <p>Example workload:
 10,000 requests per month</p>
 ${modelTable()}
 </div>

 <div class="card">
 <h2>Historical records</h2>
 ${historyTable()}
 <button onclick="exportCSV()">
 Download CSV report
 </button>
 </div>

 <div class="notice">
 Yearly projection assumes the recorded total
 represents one month of usage. Adjust for
 your actual workload before making decisions.
 </div>
 `;
}

function exportCSV(){
 let rows=[
 ["Date","Provider","Model","Requests",
 "Input tokens","Output tokens","Estimated cost"],
 ...records.map(r=>[
 r.date,r.provider,r.model,r.requests,
 r.input,r.output,r.cost
 ])
 ];

 let csv=rows.map(row=>
  row.map(v=>'"'+String(v).replaceAll('"','""')+'"')
  .join(",")
 ).join("\n");

 let blob=new Blob([csv],{type:"text/csv"});
 let url=URL.createObjectURL(blob);
 let a=document.createElement("a");
 a.href=url;
 a.download="tokenwise-report.csv";
 a.click();
 URL.revokeObjectURL(url);
}

function render(){
 $("nav").innerHTML=pages.map((p,i)=>`
 <button class="${i===currentPage?"active":""}"
 onclick="go(${i})">${p}</button>
 `).join("");

 $("title").textContent=pages[currentPage];
 $("subtitle").textContent=subtitles[currentPage];

 $("content").innerHTML=[
  dashboard,
  analyzer,
  comparison,
  recommendations,
  database,
  reports
 ][currentPage]();

 drawPie();
 drawLine();
}

function go(page){
 currentPage=page;
 render();
}

$("clock").textContent=
 "Monitoring: "+new Date().toLocaleTimeString();

render();

setInterval(()=>{
 $("clock").textContent=
  "Monitoring: "+new Date().toLocaleTimeString();

 if(currentPage===4){
  let table=document.querySelector(
   "#content .card:nth-child(2)"
  );
  if(table){
   table.innerHTML=`
   <h2>Live database monitor</h2>
   <p>Last refreshed:
   ${new Date().toLocaleTimeString()}</p>
   ${historyTable()}`;
  }
 }
},3000);
</script>

</body>
</html>
