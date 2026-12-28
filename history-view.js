/* Historical recall and competency navigator; current visual system intentionally retained. */
let historyView="topics",historyKind="MEQ",historyYear="All",historyFamily="All",historySearch="",historyCategory="All",historySystem="All",historyGroup="All",historyStatus="All",historyMode="topic",historyPage=0,historyTopic="",historyUncertain=false;
const hOpts=(values,selected)=>values.map(([v,l])=>'<option value="'+esc(v)+'" '+(v===selected?'selected':'')+'>'+esc(l)+'</option>').join("");
const hSelect=(id,label,values,value)=>'<label class="history-filter"><span>'+esc(label)+'</span><select class="search" data-history-filter="'+id+'">'+hOpts(values,value)+'</select></label>';
const hAll=(arr)=>[["All","All"],...arr.map(x=>[String(x),String(x)])];
const hFamilies=()=>[["All","All families"],...Object.values(HistoryModel.familyMap).map(f=>[f.id,f.name])];
const hSorted=(arr)=>[...new Set(arr)].sort();
const hButton=(action,label,extra="",cls="secondary")=>'<button class="'+cls+'" data-history-action="'+action+'" '+extra+'>'+esc(label)+'</button>';
function historyHeader(){
 const counts=HistoryModel.records.reduce((a,r)=>(a[r.kind]++,a),{MEQ:0,OSCE:0});
 return header("Exam intelligence","Past recalls & competency coverage",'<button class="secondary" data-action="nav" data-tab="library">Library</button>')+
 '<div class="grid3"><div class="card"><div class="statnum">'+counts.MEQ+'</div><div class="statlabel">MEQ recall slots</div></div><div class="card"><div class="statnum">'+counts.OSCE+'</div><div class="statlabel">OSCE recall slots</div></div><div class="card"><div class="statnum">'+HistoryModel.official.length+'</div><div class="statlabel">Condensed competency entries</div></div></div>'+
 '<p class="warning">Recall records are reconstructed reports, not official exam questions or confirmed diagnoses. Coverage varies by year/round. A zero means no matching record in this dataset, never that the topic was not tested.</p>'+
 '<div class="segment history-tabs">'+[["topics","Topic heatmap"],["archive","Recall archive"],["official","Competency checklist"],["gaps","Practice gaps"]].map(([id,l])=>hButton("view",l,'data-view="'+id+'"',historyView===id?"active":"")).join("")+'</div>';
}
function historyControls(archive=false){
 return '<div class="card history-controls">'+hSelect("kind","Format",archive?[["All","Both"],["MEQ","MEQ"],["OSCE","OSCE"]]:[["MEQ","MEQ"],["OSCE","OSCE"]],historyKind)+
 (archive?hSelect("year","Year (CE)",hAll(HistoryModel.years),historyYear):hSelect("mode","Group by",[["topic","Specific topic"],["family","Clinical family"]],historyMode))+
 hSelect("family","Clinical family",hFamilies(),historyFamily)+
 '<label class="history-filter"><span>Search</span><input class="search" data-history-filter="search" value="'+esc(historySearch)+'" placeholder="e.g. essential tremor"></label>'+
 (archive?'<label class="history-filter"><span>Evidence</span><select class="search" data-history-filter="uncertain">'+hOpts([["false","All records"],["true","Uncertain / conflicting"]],String(historyUncertain))+'</select></label>':'')+'</div>';
}
function historyPageRows(rows,size=30){
 const max=Math.max(0,Math.ceil(rows.length/size)-1);historyPage=Math.min(historyPage,max);
 return {rows:rows.slice(historyPage*size,(historyPage+1)*size),footer:'<div class="s-row"><span class="muted small">'+(rows.length?historyPage*size+1:0)+'–'+Math.min(rows.length,(historyPage+1)*size)+' of '+rows.length+'</span><div class="history-page">'+(historyPage?hButton("prev","Previous"):"")+(historyPage<max?hButton("next","Next"):"")+'</div></div>'};
}
function heatmap(){
 if(historyKind==="All")historyKind="MEQ";
 const list=HistoryModel.filter({kind:historyKind,family:historyFamily,search:historySearch});
 const groups=HistoryModel.aggregate(list,historyMode);
 const {rows,footer}=historyPageRows(groups,30);
 const max=Math.max(1,...groups.flatMap(g=>Object.values(g.years[historyKind])));
 return historyControls()+'<div class="section"><div class="sectionhead"><h2>'+historyKind+' · '+(historyMode==="topic"?"specific topics":"clinical families")+'</h2><span class="pill">'+groups.length+' groups · '+list.length+' slots</span></div><div class="card history-scroll"><table class="history-table"><thead><tr><th>Topic</th>'+HistoryModel.years.map(y=>'<th>'+y+'</th>').join("")+'<th>Total</th><th>Uncertain</th></tr></thead><tbody>'+rows.map(g=>'<tr><th>'+hButton("detail",g.label,'data-key="'+esc(encodeURIComponent(g.key))+'"',"buttonlink")+'</th>'+HistoryModel.years.map(y=>{let n=g.years[historyKind][y]||0;let available=HistoryModel.sourceYears[historyKind].has(y);return '<td class="'+(n?"history-hit":"")+'" '+(n?'style="--strength:'+(.12+.63*n/max)+'"':'')+'>'+(available?n||"·":"—")+'</td>'}).join("")+'<td><strong>'+g.counts[historyKind]+'</strong></td><td>'+g.uncertain+'</td></tr>').join("")+'</tbody></table>'+(!rows.length?'<p>No matching topics.</p>':'')+footer+'</div><p class="tiny muted">Darker cells represent more recorded slots within this view. · = zero matching records; — = no records for this format/year. Select any topic to inspect its evidence.</p></div>';
}
function recallArchive(){
 const records=HistoryModel.filter({kind:historyKind,year:historyYear,family:historyFamily,search:historySearch,confidence:historyUncertain?"uncertain":"All",topic:historyTopic}).sort((a,b)=>b.year-a.year||a.kind.localeCompare(b.kind)||a.round-b.round||a.slot-b.slot);
 const {rows,footer}=historyPageRows(records,30);
 return historyControls()+(historyTopic?'<div class="card s-row"><strong>'+esc(historyTopic)+'</strong>'+hButton("clear-topic","Clear topic")+'</div>':'')+
 '<div class="section"><div class="sectionhead"><h2>Recorded occurrences</h2><span class="pill">'+records.length+' slots</span></div><div class="card history-scroll"><table class="history-table"><thead><tr><th>Topic</th><th>Format</th><th>Year</th><th>Round</th><th>Source slot</th><th>Evidence</th></tr></thead><tbody>'+rows.map(r=>'<tr><th>'+esc(r.topic)+'<div class="tiny muted">'+esc(HistoryModel.familyMap[r.family]?.name||r.family)+'</div></th><td>'+r.kind+'</td><td>'+r.year+'</td><td>'+r.round+'</td><td>'+r.slot+'</td><td>'+esc(HistoryModel.evidence(r))+(r.confidence==="uncertain"?'<div class="pill yellow">Uncertain</div>':'<div class="tiny muted">Recalled</div>')+'</td></tr>').join("")+'</tbody></table>'+(!rows.length?'<p>No matching records.</p>':'')+footer+'</div>'+relatedPractice(records.map(r=>r.family),historyKind)+'</div>';
}
function relatedPractice(families,kind){
 const cases=HistoryModel.related([...new Set(families)],BANK,kind).slice(0,12);
 return cases.length?'<div class="section"><h2>Related family practice</h2><p class="muted small">Original simulations associated with these study families; exact diagnosis matches are not assumed.</p><div class="bankgrid">'+cases.map(c=>'<button class="bankitem" data-sim-action="start" data-kind="'+c.kind+'" data-id="'+esc(c.id)+'" data-n="1"><div><strong>'+esc(c.title)+'</strong><div class="tiny muted">'+c.kind+' · '+esc(HistoryModel.familyMap[HistoryModel.mappings[c.id]]?.name||c.system)+'</div></div><span class="go">›</span></button>').join("")+'</div></div>':'';
}
function officialView(){
 const o=HistoryModel.official, checked=state.officialChecked||{};
 const arr=HistoryModel.officialFilter({search:historySearch,category:historyCategory,system:historySystem,group:historyGroup,family:historyFamily,status:historyStatus,checked});
 const {rows,footer}=historyPageRows(arr,25);
 return '<div class="refnote"><strong>Framework reference</strong><p>This table is the condensed checklist previously prepared from the 2567 MCT competency framework. Its clinical mapping and translation are approximate. The 2567 announcement specifically applies to entrants from academic year 2567 onward; confirm the applicable standard for your cohort with CMA and your school. Clinical framework and recalled frequency are separate.</p><a href="https://tmc.or.th/index.php/News/Announcement/1145" target="_blank" rel="noopener">2567 official announcement</a><a href="https://tmc.or.th/Media/media-2024-01-22-09-40-35.pdf" target="_blank" rel="noopener">2567 framework PDF</a><a href="https://www.tmc.or.th/pdf/MCACNL2012-2-2563.pdf" target="_blank" rel="noopener">2555 criteria · 2563 procedure amendment</a></div>'+
 '<div class="card history-controls">'+hSelect("category","Category",hAll(hSorted(o.map(r=>r.category))),historyCategory)+hSelect("system","Clinical system",hAll(hSorted(o.map(r=>r.system))),historySystem)+hSelect("group","Group / level",hAll(hSorted(o.map(r=>r.group))),historyGroup)+hSelect("family","Related study family",hFamilies(),historyFamily)+hSelect("status","Self-assessment",hAll(["Checked","Unchecked"]),historyStatus)+'<label class="history-filter"><span>Search</span><input class="search" data-history-filter="search" value="'+esc(historySearch)+'" placeholder="e.g. fever"></label></div>'+
 '<div class="section"><div class="sectionhead"><h2>Competency checklist</h2><span class="pill">'+o.filter(r=>checked[r.id]).length+'/'+o.length+' self-checked</span></div><div class="card history-scroll"><table class="history-table"><thead><tr><th>Reviewed?</th><th>Competency</th><th>Category</th><th>Group</th><th>Approx. study families</th><th>PDF page</th></tr></thead><tbody>'+rows.map(r=>'<tr><td><input aria-label="Mark '+esc(r.topic)+' reviewed" type="checkbox" data-official-check="'+esc(r.id)+'" '+(checked[r.id]?"checked":"")+'></td><th>'+esc(r.topic)+'<div class="tiny muted">'+esc(r.system)+' · '+r.id+'</div></th><td>'+esc(r.category)+'</td><td>'+esc(r.group)+'</td><td>'+esc(r.families.map(f=>HistoryModel.familyMap[f]?.name||f).join(" · ")||"Review framework directly")+'</td><td><a target="_blank" rel="noopener" href="https://tmc.or.th/Media/media-2024-01-22-09-40-35.pdf#page='+r.page+'">'+r.page+'</a></td></tr>').join("")+'</tbody></table>'+(!rows.length?'<p>No matching competencies.</p>':'')+footer+'</div><p class="tiny muted">Marking reviewed is your own checklist, not certification of clinical competence or exam eligibility.</p></div>';
}
function gapView(){
 const groups=HistoryModel.aggregate(HistoryModel.records,"family");
 const arr=Object.values(HistoryModel.familyMap).map(f=>{const g=groups.find(x=>x.key===f.id),counts=g?.counts||{MEQ:0,OSCE:0};let c=HistoryModel.related([f.id],BANK),latest=StudyUpgrade.currentReviewed(state.simHistory||[]).filter(r=>HistoryModel.mappings[r.id]===f.id);return {f,counts,meq:c.filter(x=>x.kind==="MEQ"),osce:c.filter(x=>x.kind==="OSCE"),latest};}).sort((a,b)=>(b.counts.MEQ+b.counts.OSCE)-(a.counts.MEQ+a.counts.OSCE));
 return '<div class="section"><h2>Family coverage</h2><p class="muted small">Identify families with previous recall slots but no original simulation. Coverage here is family-level only; one case does not cover all its diagnoses or competencies.</p><div class="card history-scroll"><table class="history-table"><thead><tr><th>Clinical family</th><th>MEQ recalls</th><th>MEQ cases</th><th>OSCE recalls</th><th>OSCE stations</th><th>Reviewed simulations</th></tr></thead><tbody>'+arr.map(x=>'<tr><th>'+hButton("family-detail",x.f.name,'data-key="'+x.f.id+'"',"buttonlink")+'</th><td>'+x.counts.MEQ+'</td><td>'+(x.meq.length||'<span class="muted">0</span>')+'</td><td>'+x.counts.OSCE+'</td><td>'+(x.osce.length||'<span class="muted">0</span>')+'</td><td>'+x.latest.length+'</td></tr>').join("")+'</tbody></table></div></div>';
}
function historyPageView(){return historyHeader()+ (historyView==="archive"?recallArchive():historyView==="official"?officialView():historyView==="gaps"?gapView():heatmap());}
function resetHistoryPage(){historyPage=0;}
document.addEventListener("click",e=>{
 const el=e.target.closest("[data-history-action]");if(!el)return;
 const a=el.dataset.historyAction;
 if(a==="view"){historyView=el.dataset.view;historyTopic="";historySearch="";historyFamily="All";historyYear="All";historyKind=historyView==="archive"?"All":historyKind;resetHistoryPage();}
 else if(a==="next")historyPage++;
 else if(a==="prev")historyPage=Math.max(0,historyPage-1);
 else if(a==="detail"){const key=decodeURIComponent(el.dataset.key);if(historyMode==="family")historyFamily=key;else historyTopic=key;historyView="archive";historyYear="All";historySearch="";historyPage=0;}
 else if(a==="family-detail"){historyFamily=el.dataset.key;historyTopic="";historyKind="All";historyView="archive";historySearch="";historyYear="All";resetHistoryPage();}
 else if(a==="clear-topic"){historyTopic="";resetHistoryPage();}
 render();
});
document.addEventListener("change",e=>{
 const el=e.target,filter=el.dataset?.historyFilter;
 if(el.dataset?.officialCheck){state.officialChecked??={};state.officialChecked[el.dataset.officialCheck]=el.checked;save();render();return;}
 if(!filter)return;
 const v=el.value;
 if(filter==="kind")historyKind=v;else if(filter==="year")historyYear=v;else if(filter==="family")historyFamily=v;else if(filter==="mode")historyMode=v;else if(filter==="category")historyCategory=v;else if(filter==="system")historySystem=v;else if(filter==="group")historyGroup=v;else if(filter==="status")historyStatus=v;else if(filter==="search")historySearch=v;else if(filter==="uncertain")historyUncertain=v==="true";
 resetHistoryPage();render();
});
