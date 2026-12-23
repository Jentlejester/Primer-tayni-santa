(() => {
  "use strict";
  const { participants, budget, currency, viewer = "Пользователь 1" } = window.SANTA_CONFIG;
  document.getElementById("greeting").textContent = "Привет, " + viewer + "!";
  const price = new Intl.NumberFormat("ru-RU").format(budget) + " " + currency;
  document.getElementById("budget").textContent = price;
  document.getElementById("result-budget").textContent = price;
  const stage = document.getElementById("ornaments");
  const dialog = document.getElementById("result");
  const reset = document.getElementById("reset");
  const positions = [
    [42,24],[58,24],
    [34,38],[50,38],[66,38],
    [28,51],[50,51],[72,51],
    [21,65],[40,65],[60,65],[79,65],
    [16,79],[39,79],[61,79],[84,79]
  ];
  let picked = null;
  let order = [];
  function shuffle(list) {
    const copy = [...list];
    for (let i=copy.length-1;i>0;i--) {const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}
    return copy;
  }
  function render() {
    picked = null;
    order = shuffle(participants);
    stage.replaceChildren();
    reset.hidden = true;
    const count = Math.min(order.length, positions.length);
    for (let i=0;i<count;i++) {
      const [x,y] = positions[i];
      const button = document.createElement("button");
      button.type = "button";
      button.className = "ball " + ["red","gold","cream"][i%3];
      button.style.setProperty("--x", x+"%");
      button.style.setProperty("--y", y+"%");
      button.textContent = i+1;
      button.setAttribute("aria-label", "Выбрать шар " + (i+1));
      button.addEventListener("click", () => {
        if(picked !== null) return;
        picked = i;
        const recipient = order[i] === viewer ? order.find(name => name !== viewer) : order[i];
        document.getElementById("recipient").textContent = recipient || order[i];
        stage.querySelectorAll("button").forEach((b,n) => {b.disabled=true; b.classList.toggle("selected",n===i);});
        reset.hidden=false;
        dialog.showModal();
        document.getElementById("confirm").focus();
      });
      stage.append(button);
    }
  }
  ["close","confirm"].forEach(id=>document.getElementById(id).addEventListener("click",()=>dialog.close()));
  dialog.addEventListener("click", e=>{if(e.target===dialog)dialog.close();});
  dialog.addEventListener("close",()=>reset.focus());
  reset.addEventListener("click",()=>{render();stage.querySelector("button")?.focus();});
  render();

  // Подсветка: пять гирлянд, всего 40 маленьких огоньков.
  const lights=document.getElementById("lights");
  for(let row=0;row<5;row++){
    const length=18+row*15, count=6+row;
    for(let n=0;n<count;n++){
      const x=50-length/2+length*n/(count-1);
      const y=19+row*14+3*Math.sin(Math.PI*n/(count-1));
      const bulb=document.createElement("i");
      bulb.className="light";
      bulb.style.cssText=`--x:${x}%;--y:${y}%;--dur:${2.6+n%4*.6}s;--delay:${-(n+row)*.43}s`;
      lights.append(bulb);
    }
  }

  // Декоративный снег, без сторонних библиотек.
  const canvas=document.getElementById("snow"), ctx=canvas.getContext("2d");
  if (!ctx) return;
  const motion=matchMedia("(prefers-reduced-motion: reduce)");
  let flakes=[],w=0,h=0,frame=0,last=0;
  function size(){
    w=innerWidth;h=innerHeight;
    const dpr=Math.min(1.5,devicePixelRatio||1);
    canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
    flakes=Array.from({length:w<650?25:60},()=>({x:Math.random()*w,y:Math.random()*h,r:.7+Math.random()*1.6,v:10+Math.random()*22,p:Math.random()*6}));
  }
  function animate(t){
    frame=requestAnimationFrame(animate);
    if(t-last<33)return;
    const dt=Math.min((t-last)/1000,.07);last=t;ctx.clearRect(0,0,w,h);
    for(const f of flakes){
      f.y+=f.v*dt;f.x+=Math.sin(t*.0005+f.p)*7*dt;
      if(f.y>h+5){f.y=-5;f.x=Math.random()*w;}
      if(f.x<0)f.x=w;if(f.x>w)f.x=0;
      ctx.fillStyle="rgba(255,246,221,.55)";ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,Math.PI*2);ctx.fill();
    }
  }
  function sync(){
    if(motion.matches||document.hidden){if(frame)cancelAnimationFrame(frame);frame=0;ctx.clearRect(0,0,w,h);}
    else if(!frame){last=performance.now();frame=requestAnimationFrame(animate);}
  }
  size();sync();addEventListener("resize",size,{passive:true});
  motion.addEventListener("change",sync);document.addEventListener("visibilitychange",sync);
})();
