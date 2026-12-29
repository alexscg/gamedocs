"""Rebuild embedded data before generating the site. Standard library, Python 3.9+."""
import re,json
from pathlib import Path
from fractions import Fraction
from collections import defaultdict
def compact(obj):
    return json.dumps(obj,ensure_ascii=False,separators=(',',':'),allow_nan=False).replace('</','<\\/')
def save(p,txt):
    if not p.exists() or p.read_text()!=txt:p.write_text(txt)
def extract(text,key):
    m=re.search(r'\bconst '+key+r'\s*=\s*',text)
    if not m:raise ValueError(key)
    pos=m.end()
    obj,end=json.JSONDecoder().raw_decode(text[pos:])
    return pos,pos+end,obj
def update(text,k,v):
    i,j,_=extract(text,k)
    return text[:i]+compact(v)+text[j:]
def tool(name):return Path('static/tools/'+name+'.html')
def get(t,key):return extract(t,key)[2]
def mat(x):
    return ', '.join(f"{y['qty']} × "+' / '.join(y.get('models') or [y['item']]) for y in x['inputs'])
def bill(x):
    return ' · '.join(filter(None,[x['code'],x['variant'],f"{x['parts_mu']:,} MU",mat(x)]))
def bills(name):return '  |  '.join(bill(r) for r in down if r['name']==name)
def slug(n):return n.lower().replace(' ','-')
d=json.loads(Path('static/data/Rimebridge-D05.json').read_text())
a=d['audit']
records=[x for x in d['entries'] if x['action']!='Review']
by={x['name']:x for x in records}
bySkill=defaultdict(list)
for x in sorted(records,key=lambda r:(r['level'],r['name'])):bySkill[x['skill']].append(x)
prices={x['item']:x['unit_mu'] for x in a['items']}
inventory={x['item']:x for x in a['items']}
identified={x['id']:x for x in records}
def local_inputs(x,source,origin):
    # Show only additional production requirements on the chosen path.
    minimum=80
    external=[]
    for y in x['inputs']:
        output=inventory[y['item']]
        options=[identified[k] for k in output['sources'] if k in identified]
        possible=[r for r in options if r['skill']==source and origin in r['parent'].split(' or ')]
        if possible:minimum=max(minimum,min(r['minimum'] or 0 for r in possible))
        elif output['skill']==origin:minimum=max(minimum,min(r['level'] for r in options))
        else:external.append(y['item'])
    return dict(material=mat(x)+(' · Separate supply needed for '+', '.join(external) if external else ''),score=minimum)
down=a['downstream']
machines={x['code']:x for x in down if x['skill']=='Machinery'}
roles={x['name']:x for x in a['mastery_approvals'].values()}
pond=a['pond_cycles']
skills={x['skill']:x for x in a['skills']}
def build():
    p=tool('production-audit')
    save(p,re.sub(r'(?s)(<script id="source" type="application/json">).*?(</script>)',lambda m:m[1]+compact(d)+m[2],p.read_text()))
    titles=['Gather & Grow','Process & Craft','Make & Finish']
    doc=Path('docs/items.mdx')
    text=doc.read_text().split('**Reading the tables.**')[0]
    text+=f"""**Reading the tables.** The {len(records)} entries cover {len(prices)} distinct inventory items. A batch can produce several items. The plant from the carp bed is indexed separately. The {len(d['entries'])-len(records)} drafts stay outside production. Scores refer to the producing skill. Follow a skill link for quantities, parent scores, projects, time and prices.

[Recipe rules](./ingredient-rules.mdx) · [75 machinery bills](./catalog.mdx) · [34 other Mastery bills](./other-mastery.mdx). The 109 bills include variants. The four Masteries use no additional slots.
"""
    anchors=[[],['proposed-item-requirements-for-levels-2-and-3','shared-sources','village-projects-level-2','skill-and-project-previous-skill-050-points-70100-points','pond-trial','deep-mining-minerals'],['village-projects-level-3']]
    for i,title in enumerate(titles,1):
        text+=f'\n## Level {i} · {title} '+ '{#level-'+str(i)+'-'+slug(title).replace('-&-','-')+'}\n\n'
        for tag in anchors[i-1]:text+=f'<Jump id="{tag}" />\n\n'
        matches=[s for s,x in skills.items() if x['tier']==i]
        text+=f"**{len(matches)} skills · {sum(len(bySkill[s]) for s in matches)} entries**\n\n"
        for s in matches:
            if s=='Navigation':
                text+='[Navigation](./cartography.mdx) trains through wayfinding and exploration. It has no manufactured outputs.\n\n'
                continue
            text+=f"### {s} "+'{#items-'+slug(s)+'}\n\n'+f'[View {s} requirements](./tier-{i}.mdx#audit-{slug(s)})\n\n| Score | Items and batches |\n| --- | --- |\n'
            for lvl in sorted({x['level'] for x in bySkill[s]}):
                text+=f"| {lvl} | "+' · '.join(x['name'] for x in bySkill[s] if x['level']==lvl)+' |\n'
            text+='\n'
    save(doc,text)
    p=tool('skill-planner')
    t=p.read_text()
    cat=get(t,'catalog')
    for c in cat:
        s=c['name']
        c['level']=skills[s]['tier']
        direct={x['project'] for x in bySkill[s]}
        c['project']='Port' if s=='Deep-sea fishing' else next(iter(direct)) if len(direct)==1 and '' not in direct else ''
        if s=='Navigation':continue
        c['use']=skills[s]['finding']
        for r in c['routes']:
            src=r['source']
            rows=[x for x in bySkill[s] if src in x['parent'].split(' or ') and x['scope']!='Aquaponics trial']
            assert rows,(s,src)
            r.update(points=[x['level'] for x in rows],items=[x['name'] for x in rows],mats=[mat(x) or x['notes'] for x in rows],need=[x['minimum'] for x in rows],gates=[x['project'] if x['project']!=c['project'] else '' for x in rows],draft=[False]*len(rows))
            if c['level']==3:
                prior=next(z for z in cat if z['name']==src)
                r['ancestors']={z['source']:[local_inputs(x,src,z['source']) for x in rows] for z in prior['routes']}
            if s=='Aquaculture':r['harvest']=[next(y['species'] for y in pond if y['stock']==x['name']) for x in rows]
    t=update(t,'catalog',cat)
    specs=get(t,'specs')
    if specs[-1]['name']=='Voyage provisions':
        specs.pop()
        for name in ('Coastal provisions','Offshore provisions'):specs.append(dict(name=name,via='Any',req={},why='Buy or catch the named fish.'))
    for spec in specs:
        name=spec['name']
        spec['parts']=bills(name)
        assert spec['parts'],name
        if name in roles:
            role=roles[name]
            spec.update(req=role['builder']['scores'],operator=role['operator']['scores'],projects=role['operator']['required_projects'],why=role['summary'],capacity=role.get('capacity'))
    t=update(t,'specs',specs)
    other=get(t,'otherMasters')
    other['Culinary']=[x for x in other['Culinary'] if not x['name'].startswith('Creamy ')]
    for r in down:
        if r['code']=='P06A':other['Culinary'].append(dict(name=r['name'],req={'Cooking':50,'Cheesemaking':70},via='Cheesemaking',extra=''))
    for group in other.values():
        for r in group:
            r['parts']=bills(r['name'])
            assert r['parts'],r['name']
    t=update(t,'otherMasters',other)
    groups=get(t,'machineGroups')
    for group in groups:
        for item in group['items']:
            x=machines[item['code']]
            item.update(parts=mat(x),skills=x['requirements'],base=x['parts_mu'],credit=x['credit'],total=x['target_mu'],time=x['seconds']/60)
    save(p,update(t,'machineGroups',groups))
    from profiles import check_profiles
    check_profiles(cat,specs,other,groups,down,roles)
    p=tool('ordinary-tools')
    t=p.read_text()
    jobs=get(t,'jobs')
    for job in jobs:
        for model in job['tools']:
            x=by[model['name']]
            model.update(level=x['level'],price=x['mu'],inputs=[[y['item'],y['qty'],prices[y['item']]] for y in x['inputs']],maker=x['skill'],time=x['seconds'])
    save(p,update(t,'jobs',jobs))
    p=Path('static/tools/explorer-catalog.js')
    t=p.read_text()
    items=get(t,'explorerCatalog')
    for r in items:
        if r['n'] in by:
            x=by[r['n']]
            r.update(u=x['level'],p=x['mu'],s=x['skill'],a=[[y['item'],y['qty']] for y in x['inputs']])
        if r['n'] in roles:
            role=roles[r['n']]
            r.update(req=role['builder']['scores'],operator=role['operator']['scores'])
        if r.get('id') in machines:
            x=machines[r['id']]
            r.update(a=[[y['item'],y['qty']] for y in x['inputs']],value=x['parts_mu'],fee=x['fee'])
    save(p,update(t,'explorerCatalog',items))
    p=tool('skill-tree')
    t=p.read_text()
    nodes=get(t,'defs')
    rows=get(t,'fullRows')
    if len(nodes)==34:
        nodes.extend([['Navigation',1,13,1,'Exploration',''],['Cartography',2,13,1,'Maps','']])
        rows.extend([[13],[13]])
    ids={r[0]:i for i,r in enumerate(nodes)}
    edges=[]
    for c in cat:
        name=c['name']
        node=nodes[ids[name]]
        node[1]=skills[name]['tier']
        if name=='Textile production':node[4]='Fiber, cloth & paper'
        intro=' · '.join(str(x['level'])+' '+x['name'] for x in bySkill[name] if x['level']<=20 and x['scope']=='Catalog' and name in ['Mining','Logging','Fishing','Hunting','Boatbuilding','Deep-sea fishing'])
        node[5]=' '.join(filter(None,[intro,skills[name]['finding']]))
        if name=='Smelting':node[5]+=' Legendary Alloy requires ten ores including Lead.'
        if name=='Cartography':node[5]+=' One score. Reach 80 in Fishing, Hunting, Mining, Logging or Navigation. Reading maps needs no Cartography.'
        for r in c['routes']:
            if r['source']:edges.append([ids[r['source']],ids[name]])
    gates=get(t,'gates')
    for gate in gates:
        gate[2]=[c['name'] for c in cat if c['project']==gate[0]]+[n for n in gate[2] if n not in skills]
    for k,v in [('defs',nodes),('fullRows',rows),('tradeEdges',edges),('gates',gates)]:t=update(t,k,v)
    count=len(skills)
    local=sum(not c['project'] for c in cat)
    t=re.sub(r'Full tree · \d+ \+ \d+',f'Full tree · {count} + {len(nodes)-count}',t)
    t=re.sub(r'Base · \d+',f'Base · {local}',t)
    save(p,t)
    p=tool('resource-odds')
    pool=[dict(n=x['name'],s=x['skill'],u=x['level'],price=x['mu'],gate=x['project']) for x in records if x['tier']==1 and x['skill'] in ('Fishing','Hunting','Mining','Logging')]
    save(p,update(p.read_text(),'resources',pool))
    p=tool('quality')
    t=p.read_text()
    names={r[0] for r in get(t,'items')}|{'Wheat bread','Cow milk','Fresh curds','Dried perch','Aged wheel','Iron ingot','Pine planks','Wheat flour','Linen thread','Chicken portions','Perch fry','Cast bracket','Structural steel','Aspen skiff'}|{'Iron axe','Wide hoe','Stone hoe','Farmer’s beef and corn stew'}
    names.update(x['name'] for x in records if x['skill'] in ('Tailoring','Leatherworking') and x['scope']=='Catalog')
    q=[]
    for n,x in by.items():
        if n not in names or not x['graded']:continue
        units=[y['item'] for y in x['inputs'] if x['tier']==3 and inventory[y['item']]['tier']==2 and y['item']!='Water spinach' for _ in range(y['qty'])]
        assert len(units)==x.get('graded_input_units',len(units)),(n,units)
        q.append([n,x['skill'],x['level'],x['mu'],mat(x),units])
    save(p,update(t,'items',q))
    earnings()
def earnings():
    p=tool('earnings')
    t=p.read_text()
    rows=[]; recipes=[]; pens={}; stages=get(t,'stages')
    for x in records:
        n,s,u,mu,tier=x['name'],x['skill'],x['level'],x['mu'],x['tier']
        rows.append(dict(n=n,s=s,u=u,p=mu,m=x.get('inputs_mu'),o=x.get('setup'),net=x['net'],sec=x['seconds'],notes=x['notes'],time=x.get('time_basis')))
        if n=='Water spinach':continue
        if x.get('field') and 'care' in x['field']:
            f=x['field']; seq=[]
            for j,m in enumerate(f['wait_minutes']):
                if j:seq.append(f['care'][j-1][0].upper())
                seq.append(m)
            stages[n]=seq
        if x.get('pen'):pens[n]=[x['pen']['capacity'],x['pen']['wait_seconds']]
        raw=tier==1 or x['net']==None
        units=(x['seconds'] or 7)/7
        waiting=1 if s in ('Milling','Food preservation','Animal husbandry','Farming') else .5 if s in ('Smelting','Textile production','Aquaculture','Cooking','Baking','Pottery','Cheesemaking') else 1/3 if s in ('Blacksmithing','Boatbuilding','Alloying') else 0
        w=0 if raw and tier>1 else 3 if x['scope']=='Aquaponics trial' else round(units*waiting,6)
        z=dict(n=n,s=s,u=u,t=tier,g=mu if raw else round(x['net']/units/(1+.1*(tier-1)),8),A=round(units-w,6),W=w,O=x.get('setup') or 0,inputs=[] if raw else [[y['item'],y['qty'],prices[y['item']]] for y in x['inputs']],offer=mu,gate=x['project'],source=x['parent'],minimum=x['minimum'],food=x.get('food_minutes'))
        if x['scope']=='Aquaponics trial':z['trial']=True
        elif x.get('outputs'):z['split']=[y['item'] for y in x['outputs']]
        if raw and tier>1:z['forest']=x['parent']
        if s=='Dairying' or s=='Textile production' and x['parent']=='Animal husbandry':z['kind']='care'
        recipes.append(z)
    for k,v in [('rows',rows),('recipes',recipes),('pens',pens),('pondYields',{x['stock']:float(Fraction(x['average'])) for x in pond}),('stages',stages)]:
        t=update(t,k,v)
    save(p,t)
if __name__=='__main__':build()
