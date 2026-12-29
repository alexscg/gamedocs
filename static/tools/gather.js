// D53D-2. Allocate higher shares first, then divide the starter remainder.
  function distribution(pool,trade,band,score,richness,lodge){
    const positions=[[0,20,30,40],[40,50,60,70,80],[70,80,90,100]][band];
    if(score<positions[0])return [];
    const shares=positions.map((unlock,k)=>k===0||score<unlock?0:[0,.25,.10,.04,.016][k]*(1+(score-unlock)/100)*richness);
    shares[0]=1-shares.reduce((a,v)=>a+v,0);
    const results=[];
    for(const [k,u] of positions.entries()){
      if(u>score)continue;
      const group=pool.filter(x=>x.s===trade&&(x.u===u||u===0&&x.u===10&&score>=10)&&(!x.gate||lodge&&x.gate==="Expedition Lodge"));
      group.forEach((x,j)=>results.push({name:x.n,price:x.price,k,j,share:shares[k]/group.length}));
    }
    return results;
  }
