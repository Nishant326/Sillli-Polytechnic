import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play, MapPin, Bell } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Autoplay, EffectFade } from "swiper/modules";
import "swiper/css";
import "swiper/css/effect-fade";
import "./campus.css";

const photos = [
  ["campus-main.png", "Main academic building at Silli Polytechnic"],
  ["campus-hills.jpg", "Campus buildings against the hills of Ranchi"],
  ["campus-green.jpg", "Green lawns between campus buildings"],
];

export default function Hero({ login = false }) {
  const slider = useRef(null);
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const [index, setIndex] = useState(0);

  function togglePlayback() {
    const autoplay = slider.current?.autoplay;
    if (!autoplay) return;
    if (paused) autoplay.start();
    else autoplay.stop();
    setPaused(!paused);
  }

  return (
    <section
      className={`campus-hero${login ? " campus-login" : ""}`}
      aria-label="Silli Polytechnic campus"
      data-paused={paused}
    >
      <Swiper
        key={String(reduced)}
        modules={[EffectFade, Autoplay, A11y]}
        effect="fade"
        fadeEffect={{ crossFade: true }}
        speed={reduced ? 0 : 1100}
        rewind
        autoplay={reduced ? false : { delay: 7200, disableOnInteraction: false }}
        onSwiper={(swiper) => { slider.current = swiper; }}
        onSlideChange={(swiper) => setIndex(swiper.realIndex)}
      >
        {photos.map(([src, alt], i) => (
          <SwiperSlide key={src}>
            <img src={`/media/images/${src}`} alt={alt} fetchPriority={i ? "low" : "high"} />
          </SwiperSlide>
        ))}
      </Swiper>

      <div className="campus-title">
        <p><MapPin size={16} /> Ranchi, Jharkhand</p>
        <h1>Silli Polytechnic</h1>
        {login ? <span>Student Portal</span> : (
          <div className="campus-links">
            <Link to="/study_materials">Study Materials <ArrowRight size={18} /></Link>
            <Link to="/notice"><Bell size={16} /> View Notices</Link>
          </div>
        )}
      </div>

      <div className="campus-controls">
        <div className="campus-index">
          0{index + 1}
          <span><i style={{ width: `${100 * (index + 1) / photos.length}%` }} /></span>
          0{photos.length}
        </div>
        {!reduced && (
          <button onClick={togglePlayback} aria-label={paused ? "Play slideshow" : "Pause slideshow"}>
            {paused ? <Play size={16} /> : <Pause size={16} />}
          </button>
        )}
        <button onClick={() => slider.current.slidePrev()} aria-label="Previous campus photo">
          <ChevronLeft />
        </button>
        <button onClick={() => slider.current.slideNext()} aria-label="Next campus photo">
          <ChevronRight />
        </button>
      </div>
    </section>
  );
}
