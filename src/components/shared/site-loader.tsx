import { DiamondShape } from '@/components/diamond/diamond-shape';
import type { DiamondShapeId } from '@/lib/diamond-shapes';

/**
 * The loading screen — the first thing anyone sees.
 *
 * Pure server-rendered markup + CSS keyframes (globals.css → "Loading screen"):
 * no client JS, so it runs from the very first frame. Everything animates only
 * transform + opacity on its own layer — the one combination browsers run on the
 * compositor, so it stays smooth while the page loads and hydrates underneath.
 *
 *   stone   turns through the cuts, each handing over to the next
 *   name    rises letter by letter; the gold italic "&" settles in last
 *   tagline fades up over a rule drawn from the centre
 *   exit    the veil lifts like a curtain, revealing the page from the bottom up
 *
 * Shown on every full page load. Lifts once the page has loaded, never sooner than
 * MIN_MS (so the choreography lands) and never later than MAX_MS. Announces the
 * reveal via `window.__eaReady` + an `ea:ready` event for entrance animations.
 */

const MIN_MS = 2000;
const MAX_MS = 4500;
const CURTAIN_MS = 1100;

const CUTS: DiamondShapeId[] = ['round', 'emerald', 'pear', 'heart', 'princess', 'marquise'];

const LIFT_SCRIPT = `(function(){var d=document.documentElement,t0=performance.now(),done=false,rm=false;try{rm=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}var min=rm?500:${MIN_MS};function lift(){if(done)return;done=true;setTimeout(function(){d.classList.add('ea-loader-out');window.__eaReady=true;window.dispatchEvent(new Event('ea:ready'));setTimeout(function(){d.classList.add('ea-loader-done')},${CURTAIN_MS})},Math.max(0,min-(performance.now()-t0)))}if(document.readyState==='complete')lift();else window.addEventListener('load',lift,{once:true});setTimeout(lift,${MAX_MS})})();`;

function Letters({ text, offset }: { text: string; offset: number }) {
  return (
    <>
      {text.split('').map((ch, i) => (
        <span key={i} className="ea-l-mask">
          <span className="ea-l-letter" style={{ ['--d' as string]: `${offset + i * 45}ms` }}>
            {ch}
          </span>
        </span>
      ))}
    </>
  );
}

export function SiteLoader() {
  return (
    <>
      <div id="ea-loader" role="status" aria-live="polite" aria-label="Loading Ever and Always">
        <div className="ea-l-content">
          {/* Stone */}
          <div className="ea-l-stage">
            <div className="ea-l-stones" aria-hidden>
              {CUTS.map((cut, i) => (
                <span key={cut} className="ea-l-cut" style={{ ['--i' as string]: i }}>
                  <DiamondShape shape={cut} className="w-full h-full" />
                </span>
              ))}
            </div>
          </div>

          {/* Wordmark */}
          <p className="ea-l-word font-luxury-serif" aria-hidden>
            <Letters text="Ever" offset={420} />
            <span className="ea-l-amp italic">&amp;</span>
            <Letters text="Always" offset={700} />
          </p>
          <span className="ea-l-rule" aria-hidden />
          <p className="ea-l-tag font-luxury-sans" aria-hidden>
            Fine Diamond Jewelry
          </p>
        </div>
      </div>
      <script dangerouslySetInnerHTML={{ __html: LIFT_SCRIPT }} />
      <noscript>
        <style>{`#ea-loader{display:none!important}html,body{overflow:auto!important}.hero-in,.hero-rule-in{animation:none!important}`}</style>
      </noscript>
    </>
  );
}
