/* Study-only notes and specific examiner guidance. Separate from scoring. */
for(const c of Batch7Learning.cases){
 OSCE_DEPTH_CONTENT[c.id]=c.notes;
 OSCE_QUICK[c.id]=[c.notes[0],c.notes[2],c.notes[3],c.notes[4],c.trap];
 OSCE_DEPTH_MARKS[c.id]=Object.fromEntries(c.items.map(i=>[i.id,i.credit+" "+i.why+"|Incomplete: a generic heading, incorrect/contradictory action or missing the specific detail in “"+i.label+"”."]));
}
