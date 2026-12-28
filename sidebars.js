// Explicit ordering keeps the design and playtest sections together.
const doc = (id,label,icon) => ({type:'doc', id, label, className:'rb-'+icon});
const group = (label,icon,items) => ({type:'category',label,className:'rb-'+icon,items});
const sets=(label,first,last)=>({type:'category',label,items:Array.from({length:last-first+1},(_,i)=>'m'+String(i+first).padStart(2,'0'))});
const header=label=>({type:'html',value:'<span class="rb-nav-heading">'+label+'</span>'});
module.exports = {guide:[
  header('Getting started'),
  doc('intro','Introduction','book'),doc('session','A typical session','compass'),
  doc('starting-villages','Villages & caravans','tent'),doc('starter-kit','Starter kit & earnings','bag'),
  header('Game systems'),
  group('Skills & professions','branch',['skills','cartography','skill-planner','skill-tree','production','food-chains','stoneworking','project-skills','retraining','balance']),
  group('Gathering','mine',['resources','harvest-explorer','extraction','resource-odds','special-resources']),
  group('Farming & animals','leaf',['crops','livestock']),
  group('Items & recipes','box',['items','manufacturing-explorer','ingredient-rules','production-audit','quality']),
  group('Hunger & food','apple',['hunger','food']),
  group('Economy & trade','coins',['prices','earnings','work-time','tier-1','tier-2','tier-3','materials','municipal-orders','barter','ordinary-tools','inventory']),
  group('Village life','village',['infrastructure','projects','growth','citizenship','moving','inactivity','nations']),
  group('Land & property','map',['plots','land-survey','mortgages']),
  header('Mastery'),
  group('Endgame','badge',['mastery','shipbuilding','other-mastery']),
  group('Machinery','gear',['machinery','catalog',
    sets('Farms & livestock',1,5), sets('Gathering & the wild',6,9), sets('Food & kitchens',10,14),
    sets('Wood, boats & stone',15,20),sets('Metal, cloth & leather',21,25)]),
  header('Design reference'),
  group('Design log','list',['roadmap','decisions','tests','plans','history']),
  group('About the game','library',['about','inspirations']),
]};
