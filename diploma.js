// Typeset at export resolution; the decorative artwork never contains user text.
let templatePromise;
function loadDiploma(){
  if(!templatePromise)templatePromise=new Promise((resolve,reject)=>{
    const script=document.createElement('script');script.src='Arte/diploma-v17.js';
    script.onload=async()=>{try{
      const images=await Promise.all([window.diplomaTemplate,window.diplomaLogo,window.diplomaPartners].map(async src=>{
        const image=new Image();image.src=src;await image.decode();return image;
      }));resolve(images);
    }catch(e){reject(e)}finally{script.remove()}};
    script.onerror=()=>{script.remove();reject(new Error('Diploma no disponible'))};document.head.append(script);
  }).catch(e=>{templatePromise=null;throw e});
  return templatePromise;
}
async function diploma(){
  const btn=document.querySelector('[onclick="diploma()"]');if(!btn||btn.disabled)return;
  const explorer=name;btn.disabled=true;
  try{
    const [border,logo,partners]=await loadDiploma(),canvas=document.createElement('canvas');
    canvas.width=2304;canvas.height=1536;
    const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
    ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);ctx.drawImage(border,0,0,w,h);
    ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
    const centered=(image,width,y)=>ctx.drawImage(image,(w-width)/2,y,width,width*image.height/image.width);
    centered(logo,w*.34,h*.065);
    ctx.textAlign='center';ctx.fillStyle='#102d49';
    function line(text,y,font,max=w*.66){ctx.font=font;ctx.fillText(text,w/2,h*y,max)}
    line('DIPLOMA',.31,'104px Georgia,serif');
    line('DE EXPLORADOR OCEÁNICO',.355,'500 30px Georgia,serif');
    line('SE OTORGA A',.421,'600 23px system-ui,sans-serif');
    let size=65;ctx.font='italic '+size+'px Georgia,serif';
    while(size>28&&ctx.measureText(explorer).width>w*.61)ctx.font='italic '+(--size)+'px Georgia,serif';
    ctx.fillText(explorer,w/2,h*.492,w*.61);
    ctx.strokeStyle='#7c98aa';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(w*.23,h*.515);ctx.lineTo(w*.77,h*.515);ctx.stroke();
    line('Por completar la expedición educativa',.564,'italic 31px Georgia,serif');
    line('ABISMO · Chile a 8.000 metros de profundidad',.603,'600 29px system-ui,sans-serif');
    line('con curiosidad científica y compromiso',.642,'italic 30px Georgia,serif');
    line('con la exploración del océano profundo.',.676,'italic 30px Georgia,serif');
    line('7 ESTACIONES  ·  21 DESAFÍOS',.728,'600 20px system-ui,sans-serif',w*.42);
    line('COLABORADORES',.802,'500 17px system-ui,sans-serif');
    // Transparent outer padding is excluded from the placed logo strip.
    ctx.drawImage(partners,81,289,2037,313,w*.28,h*.82,w*.44,w*.44*313/2037);
    const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('PNG')),'image/png'));
    const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='Diploma de Explorador Oceánico.png';
    document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),60000);
  }catch{btn.textContent='Reintentar descarga'}finally{btn.disabled=false}
}
