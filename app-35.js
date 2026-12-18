const STABLE_VERSION='1.7';
function stableBrandingV17(){
  const bp=document.querySelector('.brand p');if(bp)bp.textContent='curadoria curricular inteligente · v1.9.0';
  const gate=document.querySelector('#authGate .beta');if(gate)gate.textContent='v1.9.0';
  const meta=document.querySelector('#rc5AccountStrip .rc5-meta div:last-child');if(meta)meta.textContent='v1.9.0';
  const footer=document.querySelector('.footer');if(footer)footer.textContent=footer.textContent.replace(/Lattes Assist v1\.7 RC7|Lattes Assist v1\.7 RC6|Lattes Assist v1\.7 RC5|Lattes Assist v1\.7 RC4|Lattes Assist v1\.7 RC3|Lattes Assist v1\.6/g,'Lattes Assist v1.9.0');
  document.title='Lattes Assist v1.9.0';
}
stableBrandingV17();setTimeout(stableBrandingV17,750);
