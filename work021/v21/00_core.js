const V21F=[];{const _t=st1Tick;st1Tick=function(dt){for(const f of V21F){try{f(dt)}catch(e){if(!f.err){f.err=1;console.error("V21F",e.message,e.stack)}}}return _t(dt)}}
V21F.push(()=>{const c=window.__cam;if(c){C.position.set(c[0],c[1],c[2]);C.lookAt(c[3],c[4],c[5])}});/* 確認用（通常は何もしない） */
