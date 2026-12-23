// Main title artwork: the user's approved exact PNG is used in all non-Korean locales.
const KOREAN_LOGO='title-logo-2.png', KOREAN_BLINK='title-logo-blink.png', ENGLISH_LOGO='title-logo-en.png';
export function mainLogoPath(locale='ko',{blink=false,prefix='assets/brand/'}={}){
 return prefix+(locale==='ko'?(blink?KOREAN_BLINK:KOREAN_LOGO):ENGLISH_LOGO);
}
export function applyBrandLogos(root,locale='ko'){
 if(locale==='ko')return;
 for(const img of root.querySelectorAll('img[src*="/title-logo-2.png"],img[src*="/title-logo-blink.png"]')){
  const src=img.getAttribute('src');img.setAttribute('src',src.replace(/title-logo-(?:2|blink)\.png/,ENGLISH_LOGO));
  img.alt='Hamo vs Ayo Volleyball Battle 2';
 }
}
