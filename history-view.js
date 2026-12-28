/* Historical recall and competency navigator; current visual system intentionally retained. */
let historyView="topics",historyKind="MEQ",historyYear="All",historyFamily="All",historySearch="",historyCategory="All",historySystem="All",historyGroup="All",historyStatus="All",historyScope="Verified",historyCoverage="All",historyMode="topic",historyPage=0,historyTopic="",historyUncertain=false;
const hOpts=(values,selected)=>values.map(([v,l])=>'<option value="'+esc(v)+'" '+(v===selected?'selected':'')+'>'+esc(l)+'</option>').join("");
const hSelect=(id,label,values,value)=>'<label class="history-filter"><span>'+esc(label)+'</span><select class="search" data-history-filter="'+id+'">'+hOpts(values,value)+'</select></label>';
const hAll=(arr)=>[["All","All"],...arr.map(x=>[String(x),String(x)])];
const hFamilies=()=>[["All","All families"],...Object.values(HistoryModel.familyMap).map(f=>[f.id,f.name])];
const hSorted=(arr)=>[...new Set(arr)].sort();
const hButton=(action,label,extra="",cls="secondary")=>'<button class="'+cls+'" data-history-action="'+action+'" '+extra+'>'+esc(label)+'</button>';
function historyHeader(){
 const counts=HistoryModel.records.reduce((a,r)=>(a[r.kind]++,a),{MEQ:0,OSCE:0});
 return header("Exam intelligence","Past recalls & competency coverage",'<button class="secondary" data-action="nav" data-tab="library">Library</button>')+
 '<div class="grid3"><div class="card"><div class="statnum">'+counts.MEQ+'</div><div class="statlabel">MEQ recall slots</div></div><div class="card"><div class="statnum">'+counts.OSCE+'</div><div class="statlabel">OSCE recall slots</div></div><div class="card"><div class="statnum">'+HistoryModel.official.filter(r=>r.verified).length+'</div><div class="statlabel">Numbered clinical competencies</div></div></div>'+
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
 const o=HistoryModel.official, checked=state.officialChecked||{}, verified=o.filter(r=>r.verified), targeted=verified.filter(r=>CouncilData.targets[r.id].length);
 const arr=HistoryModel.officialFilter({search:historySearch,category:historyCategory,system:historySystem,group:historyGroup,family:historyFamily,status:historyStatus,scope:historyScope,coverage:historyCoverage,checked});
 const {rows,footer}=historyPageRows(arr,25);
 const sourceLink=(r,page=r.page,label=String(page))=>'<a target="_blank" rel="noopener" href="'+esc(CouncilData.url(r,page))+'">'+esc(label)+'</a>';
 const pageLinks=r=>r.refs?r.refs.map(ref=>sourceLink(r,ref.page,ref.level+' · PDF p. '+ref.page+(ref.pageEnd?'–'+ref.pageEnd:''))).join('<br>'):sourceLink(r,r.page,'PDF '+r.page+(r.pageEnd?'–'+r.pageEnd:'')+' (printed '+r.printedPage+(r.pageEnd?'–'+(r.pageEnd-1):'')+')');
 const practice=r=>{const cases=HistoryModel.targetedCases(r.id,BANK);return cases.length?cases.map(c=>'<button class="buttonlink" data-sim-action="start" data-kind="'+c.kind+'" data-id="'+esc(c.id)+'" data-n="1">'+esc(c.kind+' · '+c.title)+'</button>').join('<br>'):'<span class="muted">No targeted case yet</span>';};
 const groups=[["Presentation","Presentations"],["Emergency","Group 1 emergencies"],["Disease","Group 2/3 diseases"],["Investigation","Investigations"],["Procedure","Procedures"]];
 return '<div class="refnote"><strong>Council framework · source-audited clinical index</strong><p>511 numbered clinical rows from announcement 4/2567 and 86 unique procedures from the referenced 2563 amendment. English study labels are condensed; consult the official text. The 2567 standard applies to entrants from academic year 2567 onward: confirm the applicable standard for your cohort with CMA and your school. Competency expectations are not an exam blueprint or recalled frequency.</p>'+
 '<a href="'+CouncilData.sources["2567"].announcement+'" target="_blank" rel="noopener">2567 announcement</a><a href="'+CouncilData.sources["2567"].url+'" target="_blank" rel="noopener">2567 framework PDF</a><a href="'+CouncilData.sources["2563"].url+'" target="_blank" rel="noopener">2563 procedure amendment</a>'+
 '<p class="tiny">Numbering discrepancies: the emergency heading states 49, but lists 50 numbered rows; the amendment states 95 procedures, but its master numbering ends at 86. We index the listed rows, not the heading totals, and collapse repeated procedure levels.</p>'+
 '<details><summary>Framework sections and scope</summary><ul>'+CouncilData.sourceMap.map(([part,label,from,to,note])=>'<li>'+esc(part+' · '+label)+' — '+sourceLink({source:"2567",page:from},from,'PDF pp. '+from+'–'+to)+' · '+esc(note)+'</li>').join("")+'</ul></details>'+
 '<details><summary>Clinical groups and procedure training levels</summary><ul>'+["1","2","3"].map(g=>'<li>Clinical group '+g+': '+esc(CouncilData.expectations[g])+'</li>').join("")+Object.entries(CouncilData.levels).map(([l,info])=>'<li>Procedure '+l+' — '+esc(info.label)+': '+esc(info.description)+'</li>').join("")+'</ul></details></div>'+
 '<div class="card"><div class="s-row"><strong>Reviewed checklist</strong><span>'+verified.filter(r=>checked[r.id]).length+' / '+verified.length+'</span></div>'+bar(verified.filter(r=>checked[r.id]).length,verified.length)+groups.map(([key,label])=>{const a=verified.filter(r=>r.category===key);return '<div class="s-row small"><span>'+esc(label)+'</span><span>'+a.filter(r=>checked[r.id]).length+' / '+a.length+'</span></div>';}).join("")+'<p class="tiny muted">'+targeted.length+' numbered rows have at least one targeted practice case; linked practice is partial, not full coverage or completion. The 26 legacy study aids are separate.</p></div>'+
 '<div class="card history-controls">'+hSelect("scope","Source scope",[["Verified","Numbered clinical rows"],["Study aids","Study aids / reference"],["All","All entries"]],historyScope)+hSelect("category","Category",hAll(hSorted(o.map(r=>r.category))),historyCategory)+hSelect("system","Clinical system",hAll(hSorted(o.map(r=>r.system))),historySystem)+hSelect("group","Group / procedure level",[["All","All"],["clinical:1","Clinical group 1"],["clinical:2","Clinical group 2"],["clinical:3","Clinical group 3"],...Object.entries(CouncilData.levels).map(([l,v])=>["procedure:"+l,"Procedure "+l+" · "+v.label])],historyGroup)+hSelect("family","Related study family",hFamilies(),historyFamily)+hSelect("status","Self-assessment",hAll(["Checked","Unchecked"]),historyStatus)+hSelect("coverage","Targeted practice",[["All","All"],["Targeted","Has targeted case"],["Gap","No targeted case"]],historyCoverage)+'<label class="history-filter"><span>Search</span><input class="search" data-history-filter="search" value="'+esc(historySearch)+'" placeholder="e.g. fever, 2.2.1, lumbar puncture"></label></div>'+
 '<div class="section"><div class="sectionhead"><h2>Competency checklist</h2><span class="pill">'+arr.length+' matching entries</span></div><div class="card history-scroll"><table class="history-table"><thead><tr><th>Reviewed?</th><th>Competency</th><th>Category</th><th>Group / level</th><th>Source</th><th>Targeted practice (partial)</th></tr></thead><tbody>'+rows.map(r=>'<tr><td><input aria-label="Mark '+esc(r.topic)+' reviewed" type="checkbox" data-official-check="'+esc(r.id)+'" '+(checked[r.id]?"checked":"")+'></td><th>'+esc(r.topic)+'<div class="tiny muted">'+esc(r.sourceSystem||r.system)+' · '+r.id+'</div><div class="tiny muted">'+esc(r.expectation)+'</div></th><td>'+esc(r.category)+'</td><td>'+esc(r.levels?r.levels.map(l=>l+' '+CouncilData.levels[l].label).join(" / "):r.group==="All"?"—":r.group==="Separate"?"Study aid":"Clinical "+r.group)+'</td><td>'+esc(r.source+' · '+r.code)+'<div class="tiny">'+pageLinks(r)+'</div></td><td>'+practice(r)+'</td></tr>').join("")+'</tbody></table>'+(!rows.length?'<p>No matching competencies.</p>':'')+footer+'</div><p class="tiny muted">Review checkboxes are self-assessment only. Finishing a simulation does not mark any source row reviewed or certify competence. Procedures require appropriate clinical training and supervision.</p></div>';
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
 if(filter==="kind")historyKind=v;else if(filter==="year")historyYear=v;else if(filter==="family")historyFamily=v;else if(filter==="mode")historyMode=v;else if(filter==="category")historyCategory=v;else if(filter==="system")historySystem=v;else if(filter==="group")historyGroup=v;else if(filter==="status")historyStatus=v;else if(filter==="scope")historyScope=v;else if(filter==="coverage")historyCoverage=v;else if(filter==="search")historySearch=v;else if(filter==="uncertain")historyUncertain=v==="true";
 resetHistoryPage();render();
});
