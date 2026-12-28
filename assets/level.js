const options={"title": "星港巡灯艇 · 岔路选择", "version": "ORBITAL LANTERNS 1.0.0", "continuous": true, "keys": {"KeyP": "pause", "KeyR": "ranked", "KeyT": "retry", "Space": "fire", "ArrowUp":"up","ArrowDown":"down","ArrowLeft":"left","ArrowRight":"right","KeyE": "dock", "Digit1": "low", "Digit2": "high"}};
function initial(mode){
 return {mode,phase:'play',frame:0,x:260,y:194,z:0,heading:0,aim:[880,194],cool:0,shots:0,route:'',note:'',score:0,reason:'',first:'',beam:0,last:null,
 targets:[{x:574,y:194,z:0,kind:'core',hp:1},{x:737,y:194,z:0,kind:'core',hp:1},
 {x:815,y:304,z:0,kind:'low',hp:1},{x:820,y:97,z:1,kind:'high',hp:1},{x:910,y:106,z:1,kind:'high',hp:1}]};
}
function describe(s){
 return ['层级 '+(s.z+1)+'　/　'+(s.route==='high'?'上层支路':s.route==='low'?'下层支路':'金标 '+s.targets.slice(0,2).filter(t=>!t.hp).length+' / 2')+'　已发射 '+s.shots,
 s.note||'清除金标后选择下层蓝标或上层紫标，平台中心坐标 500,194 。',
 '冷却 '+s.cool+'　艇位 '+Math.round(s.x)+' / '+Math.round(s.y)+'　剩余 '+Math.ceil(((s.route==='high'?1300:1800)-s.frame)/60)+' s']
}
