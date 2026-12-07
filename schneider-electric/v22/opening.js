function drawSchneiderMark(svg, gsap, DrawSVGPlugin) {
  if (!svg || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  gsap.registerPlugin(DrawSVGPlugin);
  const traces = svg.querySelectorAll('.se-trace');
  const fill = svg.querySelector('.se-fill');
  return gsap.timeline()
    .set(fill, { opacity: 0 })
    .fromTo(traces, { drawSVG: '0%' }, {
      drawSVG: '100%', duration: 1.48, stagger: 0.36, ease: 'power1.inOut'
    }, 0)
    .to(fill, { opacity: 1, duration: 0.45, ease: 'power1.out' }, 1.82);
}
const logoTemplate = document.createElement("template");
logoTemplate.innerHTML = `<svg class="se-mark" viewBox="-1 -1 26 26" role="img" aria-label="Schneider Electric" xmlns="http://www.w3.org/2000/svg"><path class="se-fill" fill="#3dcd58" d="M16.73.313c-3.56-.049-7.797 1.68-11.288 5.02-.87.83-1.607 1.725-2.28 2.642h3.042L5.497 9.99H1.864c-.346.636-.672 1.266-.922 1.906h4.307l-.687 2.016H.327c-.724 3.079-.262 5.953 1.559 7.777 3.54 3.538 11.01 2.292 16.591-3.048.977-.93 1.783-1.931 2.511-2.96h-3.906l.596-2.013h4.568c.334-.64.643-1.274.883-1.914h-4.992l.554-2.01h5.051c.623-2.917.132-5.62-1.638-7.39C20.76 1.01 18.867.34 16.73.312Zm-1.044 4.714h4.968l-.634 2.938h-3.002c-.323 0-.46.054-.592.201-.05.058-.07.115-.09.23l-1.639 6.22c-.385 2.179-3.065 4.359-6.555 4.359H3.288l.842-3.198h3.119a.984.984 0 0 0 .775-.347c.076-.09.177-.232.19-.377L9.509 9.62c.381-2.182 2.686-4.592 6.177-4.592Z"/><g fill="none" stroke="#72eb91" stroke-width=".18" stroke-linejoin="round" stroke-linecap="round"><path class="se-trace" d="M16.73 0.313C13.17 0.264 8.933 1.993 5.442 5.333C4.572 6.163 3.835 7.058 3.162 7.975H6.204L5.497 9.99H1.864C1.518 10.626 1.192 11.256 0.942 11.896H5.249L4.562 13.912H0.327C-0.397 16.991 0.065 19.865 1.886 21.689C5.426 25.227 12.896 23.981 18.477 18.641C19.454 17.711 20.26 16.71 20.988 15.681H17.082L17.678 13.668H22.246C22.58 13.028 22.889 12.394 23.129 11.754H18.137L18.691 9.744H23.742C24.365 6.827 23.874 4.124 22.104 2.354C20.76 1.01 18.867 0.34 16.73 0.312V0.313Z"/><path class="se-trace" d="M15.686 5.027H20.654L20.02 7.965H17.018C16.695 7.965 16.558 8.019 16.426 8.166C16.376 8.224 16.356 8.281 16.336 8.396L14.697 14.616C14.312 16.795 11.632 18.975 8.142 18.975H3.288L4.13 15.777H7.249C7.5465 15.784 7.8314 15.657 8.024 15.43C8.1 15.34 8.201 15.198 8.214 15.053L9.509 9.62C9.89 7.438 12.195 5.028 15.686 5.028V5.027Z"/></g></svg>`;
