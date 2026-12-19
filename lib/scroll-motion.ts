import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/** Desktop wheel smoothing synced directly with GSAP ticker & ScrollTrigger. */
export function startScrollMotion() {
  const lenis = new Lenis({
    lerp: 0.105,
    wheelMultiplier: 0.96,
    syncTouch: false,
    anchors: false,
    stopInertiaOnNavigate: true,
  });

  const onScroll = () => {
    ScrollTrigger.update();
  };

  lenis.on("scroll", onScroll);

  const tickerFn = (time: number) => {
    lenis.raf(time * 1000);
  };

  gsap.ticker.add(tickerFn);
  gsap.ticker.lagSmoothing(0);

  return () => {
    lenis.off("scroll", onScroll);
    gsap.ticker.remove(tickerFn);
    lenis.destroy();
  };
}
