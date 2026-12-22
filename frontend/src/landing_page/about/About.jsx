import React from "react";
import { PageTransition } from "../../components/ui/MotionPrimitives";
import Hero from "./Hero";

function About() {
  return (
    <PageTransition>
      <Hero />
    </PageTransition>
  );
}

export default About;
