"use client";
import { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ArrowDown,
  CalendarDays,
} from "lucide-react";
import { site } from "@/lib/site";
export default function Hero() {
  const [slide, show] = useState(0),
    n = site.landscapes.length;
  return (
    <section className="hero" aria-label="Welkom">
      <picture key={slide}>
        <source
          type="image/avif"
          media="(max-width: 640px)"
          srcSet={"/images/" + site.landscapes[slide] + "-small.avif"}
        />
        <img
          className="scene"
          fetchPriority="high"
          src={"/images/" + site.landscapes[slide] + ".webp"}
          alt=""
        />
      </picture>
      <div className="wrap welcome">
        <div className="greeter">{site.greeting}</div>
        <h1>
          {site.intro}
          <br />
          <em>{site.motto}</em>
        </h1>
        <p>{site.tagline}</p>
        <div className="actions">
          <a className="btn pale" href="/onze-dorpen">
            Ontdek onze dorpen
          </a>
          <a href="/agenda" className="btn glass">
            <CalendarDays size={19} />
            Bekijk de agenda
          </a>
        </div>
      </div>
      <div className="wrap herofoot">
        <a href="#dorpsplein">
          <ArrowDown size={19} /> <span>Scroll omlaag</span>
        </a>
        <div className="slides">
          <span aria-live="polite">
            Sfeerillustratie {slide + 1} / {n}
          </span>
          <button
            aria-label="Vorige illustratie"
            onClick={() => show((slide + n - 1) % n)}
          >
            <ChevronLeft />
          </button>
          <button
            aria-label="Volgende illustratie"
            onClick={() => show((slide + 1) % n)}
          >
            <ChevronRight />
          </button>
        </div>
      </div>
    </section>
  );
}
