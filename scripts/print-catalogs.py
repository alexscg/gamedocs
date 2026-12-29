"""Print both catalogs with Playwright Chromium. Set CHROMIUM for a system browser."""
from pathlib import Path
import os, json, hashlib, html
from playwright.sync_api import sync_playwright
from sync import get,tool,build
build()
static=Path('static')
groups=get(tool('skill-planner').read_text(),'machineGroups')
version=json.loads(Path('package.json').read_text())['version']
def cash(x):return f'{x:,.1f}'.removesuffix('.0')
def table(headers,rows):
    return '<table><thead><tr>'+''.join('<th>'+h+'</th>' for h in headers)+'</tr></thead><tbody>'+''.join('<tr>'+''.join('<td>'+str(x)+'</td>' for x in row)+'</tr>' for row in rows)+'</tbody></table>'
pages=[]
def page(label,name,body):
    n=len(pages)+1
    pages.append(f'<section id="p{n}"><header><strong>RIMEBRIDGE</strong> &nbsp; / &nbsp; MACHINERY <b>{label}</b></header><h1>{name}</h1><main>{body}</main><footer>FIELD GUIDE &nbsp; / &nbsp; v{version} <b>{n:02} &nbsp; / &nbsp; 31</b></footer></section>')
def profession(g,i):
    cards=[]
    for m in g['items']:
        craft=' + '.join(f'{k} {v}' for k,v in m['skills'].items())
        mode='Convert '+m['prior'] if m['prior'] else 'Independent build'
        op=' or '.join(m['op'])
        cards.append(f"""<article><h2><em>{m['code']}</em>{m['name']}<b>{cash(m['total'])} MU</b></h2>
        <small>{mode} &nbsp; / &nbsp; {m['site']} &nbsp; / &nbsp; Assembly {m['time']:g} min</small>
        <p>{html.escape(m['benefit'])}</p><div class="line"><strong>BUILD {m['score']}</strong><span>{craft}</span><strong>USE</strong><span>{op} {m['score']}</span></div>
        <div class="bill"><strong>PARTS</strong><span>{m['parts'].replace(', ',' · ')}</span></div>
        <div class="cost">Parts {cash(m['base'])} &nbsp; + &nbsp; Cash {cash(m['base'])} &nbsp; + &nbsp; Credit {cash(m['credit'])} <b>{cash(m['total'])} MU</b></div></article>""")
    page(f'PROFESSION &nbsp; / &nbsp; {i:02}',g['name'],''.join(cards))
page('CATALOG &nbsp; / &nbsp; D42B','Machinery',"""<div class="hero"><h3>75 blueprints</h3><p>25 professions &nbsp; / &nbsp; 3 grades</p></div>
<h2>From the workshop to the field</h2><p>Find the profession in the index. Check the builder’s route and personal scores, the operator’s skills and the complete parts list for each machine.</p>
<h2>Reading a bill</h2><p>The total includes the value of a named predecessor. Credit that machine once on conversion. Supply the listed parts and pay the cash balance. An independent build has no predecessor credit.</p>
<h2>What changed</h2><p>All 75 bills include the approved corrections. Grade 3 uses the ten-ore Legendary Alloy. Hemp cord and named leather components replace older inputs. The last two pages compare construction costs and conversions.</p>""")
page('DIRECTORY','Profession index',table(['Series','Profession','First machine','Page'],[(f'M{i:02}',f'<a href="#p{i+4}">{g["name"]}</a>',g['items'][0]['name'],i+4) for i,g in enumerate(groups,1)]))
page('RULES &nbsp; / &nbsp; 01','Who can build and operate',"""<h2>Builder</h2><p>Open the University, earn Machinery through an eligible trade and learn the individual blueprint. Reach the build score in a qualifying listed route and meet every personal minimum on the card. Bought parts still require these qualifications.</p>
<h2>Operator</h2><p>The operator must meet the skill for the selected activity. Where a machine serves more than one activity, check each mode separately. Keep all local project requirements and resource limits.</p>"""+table(['Grade','Build score','Use score','Target value'],[(i,70+10*i,70+10*i,cash(25000*(2**i))+' MU') for i in [1,2,3]])+"""<h2>Assembly and use</h2><p>Assembly time excludes making the inputs. Count time spent at the controls separately from unattended waits. Each card identifies the benefit to measure. Extra attempts and faster cycles still obey the resource, stock and food rules.</p><h2>Quality</h2><p>Mastery machines have no Apparent Quality roll. Any explicit input grade still applies. Products from an automated run follow their own quality rules.</p>""")
page('RULES &nbsp; / &nbsp; 02','Paying for an upgrade',"""<h2>Credit comes first</h2><p>Subtract the named predecessor’s full value from the target. Half the difference goes to parts and half to cash. Only the listed predecessor qualifies.</p>"""+table(['Target MU','Credit MU','Parts MU','Cash MU'],[(cash(t),cash(c),cash((t-c)/2),cash((t-c)/2)) for t,c in sorted(set((m['total'],m['credit']) for g in groups for m in g['items']))])+"""<h2>Example · Windmill</h2><p>Convert the 50,000 MU Mechanical grain mill. Add 25,000 MU of parts and pay 25,000 MU. The new investment is 50,000 MU. The finished machine represents 100,000 MU.</p><h2>Named inputs</h2><p>Use the exact product and quantity on each card. A slash lists approved finished alternatives. Ten ordinary sails may include Hemp sails and Alpaca sails in any mix. Reinforced sails belong to a different class. A Rabbit-pelt belt cannot replace a Hide leather belt.</p><h2>Comparing returns</h2><p>Subtract purchased inputs, operating costs and the value of materials used. Compare paid work and wait time separately. Actual player sale prices can differ from the municipal reference.</p>""")
for i,g in enumerate(groups,1):profession(g,i)
page('REFERENCE &nbsp; / &nbsp; 01','Parts by grade',"<p>Each amount is the new parts cost in MU. The cash payment is equal to the amount shown. A conversion also consumes its predecessor.</p>"+table(['Profession','Grade 1','Grade 2','Grade 3'],[[g['name']]+[cash(m['base']) for m in g['items']] for g in groups]))
conv=[m for g in groups for m in g['items'] if m['prior']]
page('REFERENCE &nbsp; / &nbsp; 02','Conversion register',table(['Upgrade','Machine','Convert','Credit MU'],[(m['code'],m['name'],m['prior'],cash(m['credit'])) for m in conv]))
css="""@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;color:#182f40;font:10.5pt/1.44 Inter,Arial,sans-serif}
section{width:210mm;height:296.9mm;padding:13mm 15mm;position:relative;break-after:page}section:last-child{break-after:auto}
header,footer{font-size:8pt;color:#526c7d;letter-spacing:1.8px;border-bottom:1px solid #9eafb6;padding-bottom:10px}footer{position:absolute;bottom:11mm;left:15mm;right:15mm;border:0;border-top:1px solid #9eafb6;padding:9px 0 0}
b{float:right}strong,a{color:#006958}h1{font-size:26pt;letter-spacing:-1.2px;margin:18px 0}h2{font-size:14pt;margin:23px 0 6px}h3{font-size:36pt;margin:0}p{margin:8px 0 14px}
.hero{background:#123747;color:#fff;padding:60px 32px;margin-bottom:42px;border-left:9px solid #c79957}.hero p{color:#c2e9de;font-size:16pt}em{font:700 9pt Inter,sans-serif;background:#155e58;color:white;padding:6px 9px;margin-right:11px;border-radius:4px}
article{border-top:2px solid #447872;padding:12px 0 0;margin:0 0 16px;font-size:9.4pt}article h2{margin:0;font-size:13.5pt}article h2 b{font-size:11pt;color:#866026}article strong{font-size:8.5pt}article p{margin:8px 0}
.line,.bill{display:grid;grid-template-columns:84px 1fr 44px 160px;margin:6px 0}.bill{grid-template-columns:84px 1fr}.cost{background:#e6f1ef;padding:7px 11px;margin-top:10px;font-size:9pt}small{color:#536b79}
table{width:100%;border-collapse:collapse;font-size:9.8pt}th,td{text-align:left;padding:5.7px 9px}th{background:#164456;color:white}tr:nth-child(even){background:#edf4f4}td:last-child,th:last-child{text-align:right}"""
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox','--disable-gpu','--disable-dev-shm-usage'])
    tab=browser.new_page()
    tab.emulate_media(media='print')
    tab.goto(tool('ordinary-tools').resolve().as_uri())
    tab.evaluate('document.fonts.ready')
    assert tab.locator('.sheet').count()==27
    tab.pdf(path=str(static/'Rimebridge-Tools.pdf'),prefer_css_page_size=True,print_background=True)
    font=(static/'img/inter.woff2').resolve().as_uri()
    tab.set_content('<title>Rimebridge · Machinery</title><style>@font-face{font-family:Inter;src:url('+font+');font-weight:100 900}'+css+'</style>'+''.join(pages))
    tab.evaluate('document.fonts.ready')
    tab.evaluate("""()=>{for(let s of document.querySelectorAll('section')){
      let m=s.querySelector('main'),f=s.querySelector('footer'),scale=1;
      while(m.getBoundingClientRect().bottom>f.getBoundingClientRect().top-8&&scale>.78){scale-=.02;m.style.zoom=scale}
      if(scale<=.78)throw new Error('Review print density: '+s.id);
    }}""")
    tab.pdf(path=str(static/'Rimebridge-Machine-Catalog.pdf'),prefer_css_page_size=True,print_background=True)
    browser.close()
paths=['static/data/Rimebridge-D05.json','static/tools/ordinary-tools.html','static/tools/skill-planner.html','scripts/print-catalogs.py','static/Rimebridge-Machine-Catalog.pdf','static/Rimebridge-Tools.pdf']
Path('scripts/catalogs.json').write_text(json.dumps({p:hashlib.sha256(Path(p).read_bytes()).hexdigest() for p in paths},indent=2)+'\n')
