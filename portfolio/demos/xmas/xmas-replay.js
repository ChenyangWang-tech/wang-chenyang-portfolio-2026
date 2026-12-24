(() => {
  if (customElements.get('xmas-replay')) return;
  const folder = new URL('.', document.currentScript.src);
  class CampaignReplay extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return;
      const blindbox = this.localName === 'blindbox-replay';
      const isNight = this.hasAttribute('night');
      const media = blindbox ? new URL('../blindbox/', folder) : folder;
      const root = this.attachShadow({mode: 'open'});
      root.innerHTML = `
        <style>
          :host {display:block;width:100%;margin:0;padding:0;flex:none;container-type:inline-size;background:#7ae08c;color:white;font-family:"Microsoft YaHei",system-ui,sans-serif}
          * {box-sizing:border-box}
          section {display:flex;align-items:center;justify-content:center;gap:10%;padding:1.5% 0 5%;text-align:left}
          :host([night]) section {flex-direction:row-reverse;padding-top:3%}
          :host([night]) button {color:#163977}
          :host([night]) .phone {box-shadow:0 0 0 1px #66665c,0 2px 3px #122d4855,0 20px 35px -12px #14325266}
          .copy {width:32%;padding-left:2%;letter-spacing:normal}
          .edition {display:inline-flex;align-items:center;gap:6px;color:#075436;font-size:14px;line-height:1.5;font-weight:600;letter-spacing:.05em;margin-bottom:8px}
          :host([night]) .edition {color:#163977}
          .edition svg {width:16px;height:16px}
          :host(xmas-replay) h3 {color:#103c2b;text-wrap:balance}
          :host([night]) h3 {color:#142f57}
          h3 {margin:0 0 1.65cqw;font-size:clamp(18px,2cqw,24px);font-weight:700;line-height:1.45}
          p {margin:0 0 2.5cqw;font-size:clamp(14px,1.47cqw,18px);font-weight:500;line-height:1.8}
          button {display:inline-flex;align-items:center;gap:10px;min-height:44px;padding:0 20px;border:0;border-radius:30px;background:#fff;color:#08613d;line-height:1.4;font-family:inherit;font-size:14px;font-weight:600;cursor:pointer}
          button:hover {background:#f3fff6}
          button:focus-visible,.screen:focus-within {outline:3px solid #075634;outline-offset:4px}
          .time {font-size:12px;font-weight:500;opacity:.8;font-variant-numeric:tabular-nums}
          .icon {width:11px;height:12px;background:currentColor;clip-path:polygon(0 0,100% 50%,0 100%)}
          .playing,.en {display:none}
          :host(:lang(en)) .zh {display:none}
          :host(:lang(en)) .en {display:inline}
          button.on .playing {display:inline}
          button.on .paused {display:none}
          button.on .icon {clip-path:none;background:linear-gradient(90deg,currentColor 36%,transparent 36% 64%,currentColor 64%)}
          .phone {width:min(30%,35svh);min-width:220px;position:relative;container-type:inline-size;
            background:linear-gradient(118deg,#373838 2%,#f9f6ed 13%,#908c82 20%,#504e4a 48%,#dcdad3 64%,#77736b 85%,#f2eee7);
            border-radius:15.4% / 7.45%;box-shadow:0 0 0 1px #66665c,0 2px 3px #12482455,0 20px 35px -12px #10533266}
          .rim {padding:1cqw}
          .bezel {background:#101010;padding:2.25cqw;border-radius:14.5cqw;box-shadow:inset 0 0 0 1px #272727}
          .screen {border-radius:12.25cqw;overflow:hidden;background:#098f55;position:relative;isolation:isolate;aspect-ratio:592/1280}
          video {display:block;width:100%;height:100%;object-fit:contain;cursor:pointer}
          .phone::before,.phone::after {content:"";position:absolute;background:linear-gradient(90deg,#514f46,#b2aea8,#524e46);width:1%;border-radius:3px}
          .phone::before {height:6.9%;top:24%;left:-.8%;box-shadow:0 17cqw #64615b}
          .phone::after {height:10%;top:31%;right:-.8%}
          @container (max-width:680px) {
            section,:host([night]) section {flex-direction:column;gap:26px;padding:6% 0 10%}
            .copy {width:94%;padding:0;text-align:center}
            h3 {font-size:20px;margin-bottom:8px}
            :host(xmas-replay) h3 {margin-bottom:16px}
            p {font-size:14px;margin:0 auto 16px;line-height:1.65}
            .phone {width:min(64%,290px,34svh);min-width:min(200px,76%)}
          }
          :host(blindbox-replay) {background:#fefede;color:#15170d}
          :host(blindbox-replay) section {padding:1% 0 2%}
          :host(blindbox-replay) h3::before {content:'◆';font-size:.78em;margin-right:.7em;vertical-align:.1em}
          :host(blindbox-replay) p {color:#55564c}
          :host(blindbox-replay) button {background:#dc2159;color:white}
          :host(blindbox-replay) button:hover {background:#bf1145}
          :host(blindbox-replay) .screen {aspect-ratio:886/1920;background:#202428}
          :host(blindbox-replay) section {position:relative;z-index:1}
          :host(blindbox-replay) section::before,.continuation::before {content:"";position:absolute;left:0;width:18%;pointer-events:none}
          :host(blindbox-replay) section::before {bottom:calc(100% - 1px);height:6.4cqw;background:linear-gradient(transparent,#fefede 94%)}
          .continuation::before {top:-1px;height:5.65cqw;background:linear-gradient(#fefede 5%,transparent)}
          .continuation {position:relative;display:block;overflow:hidden;aspect-ratio:1620/2090;line-height:0;cursor:zoom-in}
          .continuation img {display:block;width:100%;height:auto;aspect-ratio:1620/2500;margin-top:-25.308642%}
          @container (max-width:680px) {
            :host(blindbox-replay) section {padding:4% 0 7%}
          }
        </style>
        <section>
          <div class="copy">
            ${blindbox ? '' : `<div class="edition">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                ${isNight ? '<path d="M21 13A9 9 0 0 1 11 3a9.1 9.1 0 1 0 10 10Z"/>' : '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4L19 5"/>'}
              </svg>
              <span class="zh">白天版</span><span class="en">Day mode</span>
            </div>`}
            <h3><span class="zh">圣诞跳一跳 · 活动全流程演示</span><span class="en">Christmas Jump &amp; Win · Campaign Walkthrough</span></h3>
            ${blindbox ? '<p><span class="zh">点击播放，揭晓盲盒里的特价航线。</span><span class="en">Press play to see the box shake, pop open and reveal the route and fare.</span></p>' : ''}
            <button type="button">
              <span class="icon" aria-hidden="true"></span>
              <span class="paused"><span class="zh">播放实录</span><span class="en">Play video</span></span>
              <span class="playing"><span class="zh">暂停</span><span class="en">Pause</span></span>
              <span class="time">00:38</span>
            </button>
          </div>
          <div class="phone"><div class="rim"><div class="bezel"><div class="screen">
            <video playsinline webkit-playsinline preload="none" aria-label="圣诞跳一跳活动全流程演示（白天版） · Jump &amp; Win Day"></video>
          </div></div></div></div>
        </section>`;
      const video = root.querySelector('video'), button = root.querySelector('button');
      const text = (selector, value) => root.querySelector(selector).textContent = value;
      if (isNight) {
        text('.edition .zh', '夜晚版');
        text('.edition .en', 'Night mode');
        text('.time', '00:44');
        video.setAttribute('aria-label', '圣诞跳一跳活动全流程演示（夜晚版） · Jump & Win Night');
      } else if (blindbox) {
        text('h3 .zh', '机票盲盒 · 开盒动效');
        text('h3 .en', 'Flight ticket reveal');
        text('.paused .zh', '播放动效');
        text('.time', '00:05');
        video.setAttribute('aria-label', '机票盲盒开盒动效 · Flight ticket reveal');
        this.splitBoard(root);
      }
      const clip = isNight ? 'night' : 'gameplay';
      video.poster = new URL(clip + '-poster.webp', media);
      video.src = new URL(clip + '.mp4', media);
      const toggle = () => {
        if (!video.paused) { video.pause(); return; }
        if (video.error) video.load();
        video.play().catch(() => {video.controls = true;});
      };
      button.onclick = toggle;
      video.onclick = () => { if (!video.controls) toggle(); };
      video.onplay = () => {
        for (const other of this.ownerDocument.querySelectorAll('xmas-replay,blindbox-replay')) {
          if (other !== this) other.shadowRoot?.querySelector('video')?.pause();
        }
        button.classList.add('on');
        video.controls = true;
      };
      video.onpause = () => button.classList.remove('on');
      video.onended = () => {
        video.controls = false;
        if (blindbox || isNight) video.load();
        else video.currentTime = 0;
      };
      if ('IntersectionObserver' in window) {
        this.observer = new IntersectionObserver(([row]) => {
          if (!row.isIntersecting && !video.ownerDocument.fullscreenElement && !video.webkitDisplayingFullscreen) video.pause();
        });
        this.observer.observe(video);
      }
    }
    // Board 04 spans the four captions and the next section. Divide it in
    // the blank space at y=410 without editing the artwork or its zoom link.
    splitBoard(root) {
      const board = this.previousElementSibling;
      const image = board?.matches('img') ? board : board?.querySelector('img');
      if (!image) return;
      const top = document.createElement('div');
      top.style.cssText = 'display:block;overflow:hidden;width:100%;aspect-ratio:1620/410;flex:none;line-height:0';
      board.before(top);
      top.append(board);
      const link = board.querySelector('a');
      const rest = document.createElement(link ? 'a' : 'div');
      rest.className = 'continuation';
      if (link) {
        rest.href = link.href;
        rest.target = '_blank';
        rest.rel = 'noopener';
        rest.title = link.title;
      }
      const lower = document.createElement('img');
      lower.alt = '机票盲盒 · 页面展示 / Flight Blind Box screens';
      lower.width = 1620;
      lower.height = 2500;
      rest.append(lower);
      root.append(rest);
      const update = () => {
        const hd = board.querySelector('img.original');
        const src = hd?.naturalWidth ? hd.currentSrc : image.currentSrc;
        if (src && lower.src !== src) lower.src = src;
      };
      // Jumping past the captions can leave the reader's top image unloaded.
      lower.loading = 'lazy';
      lower.src = board.querySelector('img.original')?.dataset.medium ||
                  image.dataset.src || image.getAttribute('src') || link.href;
      board.addEventListener('load', update, true);
      update();
    }
    disconnectedCallback() {
      this.observer?.disconnect();
      this.shadowRoot.querySelector('video').pause();
    }
  }
  customElements.define('xmas-replay', class extends CampaignReplay {});
  customElements.define('blindbox-replay', class extends CampaignReplay {});
})();