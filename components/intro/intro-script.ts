// Runs before first paint. Everything is visible without it, so a script failure never hides the page.
export const introScript = `(function(){var r=document.documentElement;r.dataset.sky="";`
  + `if(location.hash||matchMedia("(prefers-reduced-motion: reduce)").matches)return;`
  + `r.dataset.intro="load";setTimeout(function(){if(r.dataset.intro==="load")delete r.dataset.intro},9000)})()`;
