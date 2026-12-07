// The slide's click count owns the selected event. Dragging and clicking the rail
// request the same navigation as the presenter keys, so deep links stay in sync.
class ImpactTimeline extends HTMLElement {
  connectedCallback() {
    if (this.ready) return;
    this.ready = true;
    this.panel = this.querySelector('.event-window');
    this.horizontal = this.getAttribute('orientation') === 'horizontal';
    this.track = this.querySelector('.event-track');
    this.buttons = [...this.querySelectorAll('.event-stop')];
    this.events = [...this.querySelectorAll('.event-detail')];
    this.marker = this.querySelector('.event-marker');
    this.ink = this.querySelector('.event-ink');
    this.track.addEventListener('click', e => {
      e.stopPropagation();
      if (this.dragged) return;
      const button = e.target.closest('button');
      if (button) this.request(Number(button.value));
    });
    this.track.addEventListener('pointerdown', e => {
      if (!e.isPrimary || e.button !== 0) return;
      this.dragged = false;
      this.origin = {id:e.pointerId, x:e.clientX, position:this.position};
    });
    this.track.addEventListener('pointermove', e => {
      if (this.origin?.id !== e.pointerId) return;
      const dx = e.clientX - this.origin.x;
      if (!this.dragged && Math.abs(dx) < 6) return;
      this.dragged = true;
      this.track.setPointerCapture(e.pointerId);
      cancelAnimationFrame(this.frame);
      const span = this.track.getBoundingClientRect().width * 0.8;
      this.position = this.origin.position + dx / span * (this.pageSize * (this.events.length - 1));
      this.paint();
    });
    const finish = e => {
      if (this.origin?.id !== e.pointerId) return;
      this.origin = null;
      if (!this.dragged) return;
      if (this.track.hasPointerCapture(e.pointerId)) this.track.releasePointerCapture(e.pointerId);
      const nearest = Math.round(this.position / this.pageSize);
      this.select(nearest);
      this.request(nearest);
    };
    this.track.addEventListener('pointerup', finish);
    this.track.addEventListener('pointercancel', finish);
    this.track.addEventListener('pointerleave', () => { if (!this.dragged) this.origin = null; });
    this.track.addEventListener('keydown', e => {
      if (e.key === ' ' || e.key === 'Enter') e.stopPropagation();
    });
    this.panel.addEventListener('scroll', () => this.paint(), {passive:true});
    this.select(Number(this.dataset.step || 0), true);
    this.panelSize=this.pageSize;
    this.resizeObserver=new ResizeObserver(() => {
      if(this.panelSize===this.pageSize)return;
      this.panelSize=this.pageSize;
      this.select(Number(this.dataset.step),true);
    });
    this.resizeObserver.observe(this.panel);
  }
  disconnectedCallback() { cancelAnimationFrame(this.frame); this.resizeObserver?.disconnect(); }
  request(index) {
    this.dispatchEvent(new CustomEvent('timeline-select', {bubbles:true, detail:index}));
  }
  get position() {
    return this.horizontal ? this.panel.scrollLeft : this.panel.scrollTop;
  }
  set position(value) {
    if (this.horizontal) this.panel.scrollLeft = value;
    else this.panel.scrollTop = value;
  }
  get pageSize() {
    return this.horizontal ? this.panel.clientWidth : this.panel.clientHeight;
  }
  paint() {
    const x = 10 + 20 * this.position / (this.pageSize || 1);
    this.marker.setAttribute('cx', x+'%');
    this.ink.setAttribute('x2', x+'%');
  }
  select(index, immediate = false) {
    if (!this.ready) return;
    index = Math.max(0, Math.min(this.events.length-1, index));
    this.buttons.forEach((button, i) => {
      button.setAttribute('aria-current', i === index ? 'step' : 'false');
      this.events[i].setAttribute('aria-hidden', String(i !== index));
    });
    this.dataset.step = index;
    cancelAnimationFrame(this.frame);
    const from = this.position, to = this.pageSize * index;
    if (immediate || matchMedia('(prefers-reduced-motion: reduce)').matches || from === to) {
      this.position = to;
      this.paint();
      return;
    }
    const start = performance.now();
    const move = now => {
      const t = Math.min(1, (now-start)/390);
      this.position = from+(to-from)*t*t*(3-2*t);
      this.paint();
      if (t<1) this.frame=requestAnimationFrame(move);
    };
    this.frame=requestAnimationFrame(move);
  }
}
if (!customElements.get('impact-timeline')) customElements.define('impact-timeline', ImpactTimeline);
