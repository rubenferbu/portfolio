"use client";

import { useTheme } from "next-themes";
import { useEffect, useSyncExternalStore } from "react";

const subscribe = () => () => {};

export default function Winter() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const dark = !mounted || resolvedTheme === "dark";
  useEffect(() => {
    const controller = new AbortController();
    const listen = (target, type, fn, options) => target.addEventListener(type, fn, { ...options, signal: controller.signal });
    let stop = () => {};
    const html = document.documentElement;
    html.dataset.season = "christmas";

    const scene = document.getElementById("winterScene");
    const tree = scene.querySelector(".sceneTree");
    const canvas = document.getElementById("snowCanvas");
    const footer = document.querySelector("footer");
    const foreground = [
      "main a", "main button", "main input", "main textarea", "main label",
      "main p", "main h1", "main h2", "main h3", "main li", ".quickstack",
      ".visual", ".season", ".nav", ".card", ".cred", ".pathcard", ".preview",
    ].join(",");
    function protectContent() {
      const height = window.innerHeight;
      const bounds = tree.getBoundingClientRect();
      const nearFooter = footer && footer.getBoundingClientRect().top <= height;
      let collision = nearFooter;
      let floorBusy = nearFooter;
      let railBusy = nearFooter;
      let skyBusy = nearFooter;
      for (const el of document.querySelectorAll(foreground)) {
        const rect = el.getBoundingClientRect();
        if (!rect.width || rect.bottom <= 0 || rect.top >= height) continue;
        if (rect.bottom > height - 34) floorBusy = true;
        if (rect.bottom > height - 64) railBusy = true;
        if (rect.top < 230 && rect.bottom > 60) skyBusy = true;
        if (rect.left < bounds.right + 8 && rect.right > bounds.left - 8
          && rect.top < bounds.bottom + 8 && rect.bottom > bounds.top - 8) collision = true;
      }
      // The ridge reaches 27px plus 4px of waves. Falling flakes stay active.
      canvas.style.clipPath = floorBusy ? "inset(0 0 34px)" : "";
      scene.toggleAttribute("data-collision", Boolean(collision));
      scene.toggleAttribute("data-rail-busy", Boolean(railBusy));
      scene.toggleAttribute("data-sky-busy", Boolean(skyBusy));
    }
    const observer = new ResizeObserver(protectContent);
    observer.observe(document.body);
    observer.observe(tree);
    listen(window, "scroll", protectContent, { passive: true });
    listen(window, "resize", protectContent);
    listen(document, "click", () => queueMicrotask(protectContent));
    protectContent();

(()=>{const root=document.documentElement;const $=id=>document.getElementById(id);let visitor="";const banner=$("holidayBanner"),dialog=$("personalDialog"),greeting=$("greeting");function refresh(){greeting.textContent=visitor?("¡Felices fiestas, "+visitor+"!"):"¡Felices fiestas!";}
listen($("season"),"click",()=>{const christmas=root.dataset.season!=="christmas";root.dataset.season=christmas?"christmas":"normal";banner.hidden=false;$("season").textContent=christmas?"❄ Navidad: ON":"❄ Navidad: OFF";$("season").setAttribute("aria-pressed",String(christmas))});
function personalize(){root.dataset.season="christmas";$("season").textContent="❄ Navidad: ON";$("season").setAttribute("aria-pressed","true");banner.hidden=false;$("visitorName").value=visitor;dialog.showModal();$("visitorName").focus()}
listen($("personalize"),"click",personalize);listen($("nameControl"),"click",personalize);listen($("closeBanner"),"click",()=>banner.hidden=true);listen($("cancelName"),"click",()=>dialog.close());
listen($("resetName"),"click",()=>{visitor="";refresh();dialog.close()});listen($("personalForm"),"submit",e=>{e.preventDefault();visitor=$("visitorName").value.trim().slice(0,40);refresh();dialog.close()});refresh()})();

/* Winter FX: one bounded canvas, no input capture, no network or data storage. */
(()=>{
 const root=document.documentElement, canvas=document.getElementById('snowCanvas'), ctx=canvas.getContext('2d',{alpha:true}), control=document.getElementById('effects'), gifts=[...document.querySelectorAll('.gift')], media=window.matchMedia('(prefers-reduced-motion: reduce)');
 const maxSnow=27, cap=150; let w=0,h=0,flakes=[],snow=2,elapsed=0,last=0,frame=0,enabled=true;
 function resize(){w=window.innerWidth;h=window.innerHeight;const d=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.max(1,Math.floor(w*d));canvas.height=Math.max(1,Math.floor(h*d));ctx?.setTransform(d,0,0,d,0,0);flakes=Array.from({length:Math.min(cap,Math.max(35,Math.floor(w*h/11500)))},()=>flake(true))}
 function flake(spawn){return{x:Math.random()*w,y:spawn?Math.random()*h:-12,r:Math.random()*1.8+.65,speed:Math.random()*44+26,drift:Math.random()*24-12,phase:Math.random()*Math.PI*2,alpha:.35+Math.random()*.55}}
 function drawSnow(){if(!ctx)return;ctx.clearRect(0,0,w,h);for(const f of flakes){ctx.beginPath();ctx.fillStyle='rgba(222,239,255,'+f.alpha+')';ctx.arc(f.x,f.y,f.r,0,Math.PI*2);ctx.fill()}
 const floor=h-snow;ctx.beginPath();ctx.moveTo(0,h);ctx.lineTo(0,floor);for(let x=0;x<=w+7;x+=7)ctx.lineTo(x,floor+Math.sin(x*.027)*2.6+Math.sin(x*.091)*1.3);ctx.lineTo(w,h);ctx.closePath();
 const grad=ctx.createLinearGradient(0,Math.max(0,floor-3),0,h);grad.addColorStop(0,'rgba(244,251,255,.92)');grad.addColorStop(1,'rgba(167,206,230,.86)');ctx.fillStyle=grad;ctx.fill()}
 function displayGifts(count){gifts.forEach((g,i)=>g.classList.toggle('arrived',i<count))}
 function shouldRun(){return enabled&&root.dataset.season==='christmas'&&!media.matches&&!document.hidden}
 function loop(t){frame=0;if(!shouldRun())return;const dt=last?Math.min((t-last)/1000,.05):0;last=t;elapsed+=dt;
 const desired=Math.min(cap,Math.max(35,Math.floor(w*h/11500)));while(flakes.length<desired)flakes.push(flake(false));
 for(const f of flakes){f.y+=f.speed*dt;f.x+= (f.drift+8*Math.sin(elapsed+f.phase))*dt;if(f.x<-5)f.x=w+5;if(f.x>w+5)f.x=-5;if(f.y>=h-snow-f.r){snow=Math.min(maxSnow,snow+.04+f.r*.013);Object.assign(f,flake(false))}}
 displayGifts(Math.min(gifts.length,Math.floor(elapsed/4.2)+1));drawSnow();frame=requestAnimationFrame(loop)}
 function sync(){root.dataset.fx=enabled?'on':'off';control.textContent=enabled?'✦ Efectos: ON':'✦ Efectos: OFF';control.setAttribute('aria-pressed',String(enabled));if(frame)cancelAnimationFrame(frame);frame=0;last=0;
 if(root.dataset.season!=='christmas'||!enabled)return;if(media.matches){flakes=[];snow=12;displayGifts(gifts.length);drawSnow();return;}if(document.hidden)return;if(!flakes.length)resize();frame=requestAnimationFrame(loop)}
 listen(control,'click',()=>{enabled=!enabled;sync()});listen(document.getElementById('season'),'click',()=>{if(root.dataset.season==='christmas'){snow=2;elapsed=0;displayGifts(0)}sync()});
 listen(document.getElementById('nameControl'),'click',sync);listen(document.getElementById('personalize'),'click',sync);
 listen(window,'resize',()=>{resize();sync()},{passive:true});listen(document,'visibilitychange',sync);listen(media,'change',sync);resize();sync();
 stop = () => cancelAnimationFrame(frame);
})();

    return () => {
      observer.disconnect();
      controller.abort();
      stop();
      delete html.dataset.season;
      delete html.dataset.fx;
    };
  }, []);
  return <>
    <div className="preview"><div className="wrap"><span>RF / Portfolio</span><div className="controls"><button id="theme" type="button" onClick={() => setTheme(dark ? "light" : "dark")} aria-pressed={!dark}>{dark ? "\u2600 Modo claro" : "\u263e Modo oscuro"}</button><button id="season" type="button" aria-pressed="true">❄ Navidad: ON</button><button id="effects" type="button" aria-pressed="true">✦ Efectos: ON</button><button id="nameControl" aria-haspopup="dialog" aria-controls="personalDialog" type="button">Mi saludo</button></div></div></div>
<header className="nav"><div className="wrap"><a className="brand" href="#inicio"><span className="rf" aria-hidden="true">RF</span><span>Rubén Fernández<small>IT · DEV · SECURITY</small></span></a><nav className="links" aria-label="Navegación principal"><a href="#proyectos">Proyectos</a><a href="#trayectoria">Trayectoria</a><a href="#laboratorio">Laboratorio</a><a href="#credenciales">Credenciales</a><a href="#contacto" className="cta">Hablemos</a></nav></div></header>
<div className="winterline"></div>
<aside className="season wrap" id="holidayBanner" aria-label="Felicitación navideña">
<div className="seasonIcon" aria-hidden="true">❄</div><div className="seasonText"><div className="label">DICIEMBRE · EDICIÓN ESPECIAL</div><p id="greeting" aria-live="polite">¡Felices fiestas!</p><p id="bannerCopy">Gracias por visitar mi portfolio. Que el próximo año traiga nuevos retos, ideas y oportunidades.</p></div><button className="seasonButton" id="personalize" aria-haspopup="dialog" aria-controls="personalDialog" type="button">Personalizar saludo</button><button className="closeBtn" id="closeBanner" type="button" aria-label="Cerrar felicitación">×</button></aside>

    <canvas id="snowCanvas" aria-hidden="true"></canvas>
<div className="winterScene" id="winterScene" aria-hidden="true">
<div style={{display:"contents"}} dangerouslySetInnerHTML={{__html:"<svg class=\"sceneTree\" viewBox=\"0 0 248 286\" xmlns=\"http://www.w3.org/2000/svg\">\n<defs>\n<linearGradient id=\"treePine\" x1=\"0\" x2=\"1\" y1=\"0\" y2=\"1\"><stop stop-color=\"#0e322b\"/><stop offset=\".45\" stop-color=\"#2aa276\"/><stop offset=\".67\" stop-color=\"#0f614c\"/><stop offset=\"1\" stop-color=\"#062a28\"/></linearGradient>\n<linearGradient id=\"treeBright\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\".6\"><stop stop-color=\"#143c36\"/><stop offset=\".42\" stop-color=\"#49b989\"/><stop offset=\"1\" stop-color=\"#105343\"/></linearGradient>\n<linearGradient id=\"treeGold\"><stop stop-color=\"#b7772c\"/><stop offset=\".45\" stop-color=\"#fff3b7\"/><stop offset=\"1\" stop-color=\"#e0a84a\"/></linearGradient>\n<linearGradient id=\"treeWood\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"0\"><stop stop-color=\"#3b241d\"/><stop offset=\".45\" stop-color=\"#b67846\"/><stop offset=\"1\" stop-color=\"#4f2f25\"/></linearGradient>\n<radialGradient id=\"treeFloor\"><stop stop-color=\"#153243\" stop-opacity=\".85\"/><stop offset=\"1\" stop-color=\"#153243\" stop-opacity=\"0\"/></radialGradient>\n<filter id=\"bulbGlow\" x=\"-80%\" y=\"-80%\" width=\"260%\" height=\"260%\"><feGaussianBlur stdDeviation=\"3\" result=\"blur\"/><feMerge><feMergeNode in=\"blur\"/><feMergeNode in=\"SourceGraphic\"/></feMerge></filter>\n</defs>\n<ellipse cx=\"126\" cy=\"266\" rx=\"122\" ry=\"17\" fill=\"url(#treeFloor)\"/>\n<g class=\"treeVolume\">\n<path d=\"M116 214H140L145 256Q130 264 110 256Z\" fill=\"url(#treeWood)\"/>\n<!-- Each tier is a sculpted cone, with a different lit and shaded side. -->\n<path d=\"M127 96Q104 139 83 165L25 224Q64 247 128 249Q186 248 228 224L174 163Z\" fill=\"url(#treePine)\" stroke=\"#0a5344\" stroke-width=\"1.5\"/>\n<path d=\"M128 99L129 248Q184 246 228 224L173 162Z\" fill=\"#062c29\" opacity=\".34\"/>\n<path d=\"M128 96Q88 178 25 224Q87 211 128 175Z\" fill=\"#67cbab\" opacity=\".10\"/>\n<path d=\"M127 62Q97 105 81 128L45 177Q81 197 128 197Q173 197 210 177L172 126Z\" fill=\"url(#treeBright)\" stroke=\"#105547\" stroke-width=\"1.2\"/>\n<path d=\"M128 63L128 197Q176 197 210 177L172 126Z\" fill=\"#082d28\" opacity=\".29\"/>\n<path d=\"M127 29Q111 63 94 82L69 119Q96 135 128 134Q159 134 186 119L161 82Z\" fill=\"url(#treeBright)\" stroke=\"#105547\" stroke-width=\"1.2\"/>\n<path d=\"M127 29L128 134Q158 134 186 119L161 82Z\" fill=\"#082e28\" opacity=\".30\"/>\n<!-- Fine snowy ridges, softly lit gold garlands -->\n<g fill=\"none\" stroke-linecap=\"round\">\n<path d=\"M77 119Q100 130 127 129T177 119M51 176Q85 190 128 190T202 176M31 224Q70 242 125 241T220 225\" stroke=\"#d7f4ed\" stroke-opacity=\".62\" stroke-width=\"4\"/>\n<path d=\"M105 75Q133 104 168 104M82 124Q120 163 186 152M52 181Q103 228 203 206\" stroke=\"url(#treeGold)\" stroke-width=\"2.3\" stroke-opacity=\".95\"/>\n</g>\n<g fill=\"#e1ae55\"><circle cx=\"102\" cy=\"109\" r=\"4.8\"/><circle cx=\"160\" cy=\"122\" r=\"4.4\"/><circle cx=\"87\" cy=\"157\" r=\"5.6\"/><circle cx=\"146\" cy=\"170\" r=\"5.8\"/><circle cx=\"66\" cy=\"216\" r=\"5.8\"/><circle cx=\"188\" cy=\"220\" r=\"6.4\"/><circle cx=\"133\" cy=\"225\" r=\"5\"/></g>\n<g fill=\"#d95466\"><circle cx=\"129\" cy=\"83\" r=\"4.8\"/><circle cx=\"116\" cy=\"153\" r=\"5.6\"/><circle cx=\"174\" cy=\"177\" r=\"6\"/><circle cx=\"97\" cy=\"211\" r=\"6.4\"/><circle cx=\"165\" cy=\"204\" r=\"5.4\"/></g>\n<g filter=\"url(#bulbGlow)\">\n<circle class=\"treeLamp\" style=\"--lag:-.2s\" cx=\"113\" cy=\"88\" r=\"2.9\" fill=\"#ffdd82\"/><circle class=\"treeLamp\" style=\"--lag:-1.1s\" cx=\"149\" cy=\"103\" r=\"3\" fill=\"#9de7ff\"/><circle class=\"treeLamp\" style=\"--lag:-1.8s\" cx=\"89\" cy=\"132\" r=\"3\" fill=\"#ffe19c\"/><circle class=\"treeLamp\" style=\"--lag:-.6s\" cx=\"117\" cy=\"147\" r=\"3.1\" fill=\"#f3a5b3\"/><circle class=\"treeLamp\" style=\"--lag:-2.2s\" cx=\"166\" cy=\"153\" r=\"3.1\" fill=\"#8de5ff\"/><circle class=\"treeLamp\" style=\"--lag:-1.6s\" cx=\"75\" cy=\"194\" r=\"3.2\" fill=\"#ffe19c\"/><circle class=\"treeLamp\" style=\"--lag:-.9s\" cx=\"112\" cy=\"207\" r=\"3.3\" fill=\"#9de7ff\"/><circle class=\"treeLamp\" style=\"--lag:-2.1s\" cx=\"147\" cy=\"217\" r=\"3.3\" fill=\"#ffe19c\"/><circle class=\"treeLamp\" style=\"--lag:-1.8s\" cx=\"194\" cy=\"205\" r=\"3.2\" fill=\"#ee9fae\"/>\n</g>\n<path class=\"treeStar\" d=\"M127 5l5 12 13 1-10 8 3 12-11-7-11 7 3-12-10-8 13-1Z\" fill=\"url(#treeGold)\" stroke=\"#e9b65c\"/>\n</g>\n<!-- Gifts appear one by one as snow settles. -->\n<g class=\"gift\" data-gift=\"0\"><path d=\"M56 238l31-8 25 11-31 10Z\" fill=\"#f2bc64\"/><path d=\"M56 238v28l25 9v-24Z\" fill=\"#b34f45\"/><path d=\"M81 251l31-10v27l-31 7Z\" fill=\"#79302f\"/><path d=\"M67 235l26 11 4 25-8 2-4-25-25-10Z\" fill=\"#ffda87\"/><path d=\"M80 240q-14-18-15-9t15 9q13-19 19-9t-19 9\" stroke=\"#ffdf91\" stroke-width=\"2\" fill=\"none\"/></g>\n<g class=\"gift\" data-gift=\"1\"><path d=\"M137 237l36-10 22 12-36 11Z\" fill=\"#74d7ba\"/><path d=\"M137 237v28l22 10v-25Z\" fill=\"#1e987e\"/><path d=\"M159 250l36-11v26l-36 10Z\" fill=\"#0b6157\"/><path d=\"M148 234l23 13v25l-8 2v-25l-23-11Z\" fill=\"#ffdf91\"/><path d=\"M161 241q-16-18-16-9t16 9q14-21 20-10t-20 10\" stroke=\"#ffdf91\" stroke-width=\"2\" fill=\"none\"/></g>\n<g class=\"gift\" data-gift=\"2\"><path d=\"M101 250l24-7 21 9-24 8Z\" fill=\"#b8cbff\"/><path d=\"M101 250v23l21 8v-21Z\" fill=\"#557dcc\"/><path d=\"M122 260l24-8v23l-24 6Z\" fill=\"#274b90\"/><path d=\"M111 247l22 10v20l-7 2v-20l-22-9Z\" fill=\"#fff1d2\"/></g>\n<g class=\"gift\" data-gift=\"3\"><path d=\"M25 250l21-7 16 8-21 7Z\" fill=\"#dab0f3\"/><path d=\"M25 250v21l16 7v-20Z\" fill=\"#8c63b4\"/><path d=\"M41 258l21-7v21l-21 6Z\" fill=\"#573e80\"/><path d=\"M33 247l17 8v20l-5 2v-20l-17-8Z\" fill=\"#fce8a9\"/></g>\n<g class=\"gift\" data-gift=\"4\"><path d=\"M186 252l21-7 16 8-21 7Z\" fill=\"#f7c778\"/><path d=\"M186 252v20l16 7v-19Z\" fill=\"#bc7e36\"/><path d=\"M202 260l21-7v20l-21 6Z\" fill=\"#795025\"/><path d=\"M194 249l17 8v19l-5 2v-19l-17-8Z\" fill=\"#f7e5b7\"/></g>\n<g class=\"gift\" data-gift=\"5\"><path d=\"M154 256l21-6 18 7-21 7Z\" fill=\"#e8a4ab\"/><path d=\"M154 256v18l18 7v-17Z\" fill=\"#c14a64\"/><path d=\"M172 264l21-7v18l-21 6Z\" fill=\"#843244\"/><path d=\"M164 253l17 8v18l-5 2v-17l-18-9Z\" fill=\"#ffe8b1\"/></g>\n</svg>"}} />
<div style={{display:"contents"}} dangerouslySetInnerHTML={{__html:"<svg class=\"trainRun\" viewBox=\"0 0 225 66\" xmlns=\"http://www.w3.org/2000/svg\">\n<path d=\"M3 58H221\" stroke=\"#587089\" stroke-width=\"3\" stroke-linecap=\"round\"/>\n<g stroke=\"#0c2532\" stroke-width=\"2\" stroke-linejoin=\"round\"><path d=\"M7 25h42v24H7zM56 25h42v24H56z\" fill=\"#185b57\"/><path d=\"M10 19h36v9H10zM59 19h36v9H59z\" fill=\"#c4544a\"/><path d=\"M11 28h10v13H11zM34 28h10v13H34zM61 28h10v13H61zM83 28h10v13H83z\" fill=\"#ffdf91\"/><path d=\"M100 48h8M49 48h7\" stroke=\"#879eb4\" stroke-width=\"3\"/><path d=\"M110 27h39v24h-39z\" fill=\"#c4544a\"/><path d=\"M117 12h30v17h-30z\" fill=\"#155c57\"/><rect x=\"123\" y=\"16\" width=\"17\" height=\"10\" rx=\"2\" fill=\"#fff0b0\"/><path d=\"M148 31h52q9 0 9 9v11h-61z\" fill=\"#185b57\"/><path d=\"M178 20h15v12h-15z\" fill=\"#ac5144\"/><path d=\"M173 14h25v7h-25z\" fill=\"#43556e\"/><path d=\"M149 36h59\" stroke=\"#ffcf7e\" stroke-width=\"2\"/><path d=\"M208 47l10 10h-13z\" fill=\"#c4544a\"/></g>\n<g fill=\"#173346\" stroke=\"#bd9b62\" stroke-width=\"2\"><circle cx=\"16\" cy=\"52\" r=\"6\"/><circle cx=\"40\" cy=\"52\" r=\"6\"/><circle cx=\"65\" cy=\"52\" r=\"6\"/><circle cx=\"89\" cy=\"52\" r=\"6\"/><circle cx=\"123\" cy=\"53\" r=\"8\"/><circle cx=\"149\" cy=\"53\" r=\"9\"/><circle cx=\"181\" cy=\"53\" r=\"9\"/><circle cx=\"204\" cy=\"53\" r=\"6\"/></g><circle cx=\"209\" cy=\"37\" r=\"4\" fill=\"#fff2b0\"/>\n<g fill=\"#e0f6ff\" opacity=\".52\"><circle cx=\"182\" cy=\"9\" r=\"4\"/><circle cx=\"174\" cy=\"6\" r=\"3\"/><circle cx=\"165\" cy=\"4\" r=\"2.5\"/></g>\n</svg>"}} />
<div style={{display:"contents"}} dangerouslySetInnerHTML={{__html:"<svg class=\"sleighRun\" viewBox=\"0 0 240 80\" xmlns=\"http://www.w3.org/2000/svg\">\n<g fill=\"#ad855e\" stroke=\"#543d2f\" stroke-width=\"1.4\" stroke-linecap=\"round\"><path d=\"M25 34q11-10 25-3l11 8 10-1v6l-12 3-4 14h-5l-2-12H38l-4 12h-5l2-15-10-8z\"/><path d=\"M23 27l-7-8-7 2m10-1-2-8m19 17-2-12 5-5m-5 5-7-3\" fill=\"none\" stroke-width=\"2.1\"/><circle cx=\"23\" cy=\"33\" r=\"2\" fill=\"#2c2424\"/><path d=\"M60 42L133 42M56 49L133 52\" stroke=\"#f4d18c\" fill=\"none\"/></g>\n<g transform=\"translate(135 5)\"><path d=\"M9 33Q26 47 67 34L90 20Q90 43 75 55H23Q7 46 9 33Z\" fill=\"#b93b49\" stroke=\"#742c35\" stroke-width=\"2\"/><path d=\"M8 57q3 10 18 10h57q12 0 14-9M22 55l-5 9m62-10 7 10\" fill=\"none\" stroke=\"#f2c56b\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M46 15q12 6 9 19H31q-4-15 6-20\" fill=\"#c74b53\"/><circle cx=\"43\" cy=\"14\" r=\"8\" fill=\"#f3c7b2\"/><path d=\"M35 14q8 11 16 0 0 10-8 12-8-2-8-12Z\" fill=\"#f5f2ea\"/><path d=\"M33 12q-1-15 15-12l6 8-7 1-5-3-7 7z\" fill=\"#d64b57\"/><circle cx=\"55\" cy=\"8\" r=\"3.2\" fill=\"#fff5e0\"/><path d=\"M62 15q13-12 22 2l-1 16-22 5-7-12z\" fill=\"#a9844d\"/><path d=\"M69 13l6 6 8-6\" fill=\"none\" stroke=\"#f9da8d\" stroke-width=\"2\"/></g>\n</svg>"}} />
</div>

<dialog id="personalDialog" aria-labelledby="saludoTitle" aria-describedby="saludoInfo"><form id="personalForm"><h2 id="saludoTitle">¡Hola! ¿Cómo te llamas?</h2><p id="saludoInfo">El nombre es opcional, solo cambia el saludo de esta vista y no se envía ni guarda en ningún servidor.</p><label htmlFor="visitorName">Nombre o alias</label><input id="visitorName" name="given-name" type="text" maxLength="40" autoComplete="given-name" placeholder="Ej. María" /><div className="actions"><button type="submit" className="cta">Personalizar</button><button type="button" className="clear" id="resetName">Sin nombre</button><button type="button" id="cancelName">Cancelar</button></div></form></dialog>

  </>;
}
