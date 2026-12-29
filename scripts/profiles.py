"""T64, with bought materials. Count shared parents just once."""
import itertools
from pathlib import Path

def minimum(req,parents,tiers):
    def expand(scores,tier):
        if tier==1:
            yield len(scores),sum(scores.values())
            return
        choices=[parents[k] for k in scores if tiers[k]==tier]
        for selected in itertools.product(*choices):
            updated=dict(scores)
            for name in selected:
                updated[name]=max(80,updated.get(name,0))
            yield from expand(updated,tier-1)
    results=list(expand(req,3))
    return min(x[0] for x in results),min(x[1] for x in results)

def check_profiles(cat,specs,other,groups,down,roles):
    parents={c['name']:[r['source'] for r in c['routes']] for c in cat}
    tiers={c['name']:c['level'] for c in cat}
    plans={r['name']:r['req'] for r in specs+other['Culinary']+other['Engineering']}
    machines={m['code']:m for g in groups for m in g['items']}
    rows=[]
    for b in down:
        kind,code,name=b['skill'],b['code'],b['name']
        if kind=='Machinery':
            m=machines[code]
            options=[{**m['skills'],k:max(m['score'],v)} for k,v in m['skills'].items()]
        elif kind in other or kind=='Shipbuilding':
            options=[plans[name]]
        else:continue
        paths=[minimum(req,parents,tiers) for req in options]
        slots,points=map(min,zip(*paths))
        if name in roles:
            expected=next(p for p in roles[name]['minimum_profiles'] if p['role']=='Builder')
            assert (slots,points)==(expected['slots'],expected['points']),name
        rows.append((kind,slots,points))
    assert len(rows)==109
    lines=['| Discipline | Bills | Builder slots | Over 400 points | Exactly 400 | Over 500 |','| --- | ---: | ---: | ---: | ---: | ---: |']
    for kind in ['Machinery','Shipbuilding','Engineering','Culinary','Total']:
        results=[(s,p) for k,s,p in rows if k==kind or kind=='Total']
        s,p=zip(*results)
        lines.append(f'| {kind} | {len(results)} | {min(s)}–{max(s)} | {sum(x>400 for x in p)} | {p.count(400)} | {sum(x>500 for x in p)} |')
    page=Path('docs/balance.mdx')
    before,after=page.read_text().split('**Recommended first playtest.**',1)
    before=before.split('**T64 · Purchased parts.**')[0].rstrip()
    explanation='**T64 · Purchased parts.** Count the cheapest qualifying chain for each bill, including named variants and proposed builder scores. Earlier skills must reach 80. Count each shared skill once. Machinery requires one eligible route at the build score. The two provisions add zero new points or slots to an already earned Shipbuilding route. Exclude the cost of earning the achievement, making parts and operating the result. The 400- and 500-point columns compare lifetime cap proposals.'
    page.write_text(before+'\n\n'+explanation+'\n\n'+'\n'.join(lines)+'\n\n**Recommended first playtest.**'+after)
