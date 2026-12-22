import React from "react";
import { PageTransition } from "../../components/ui/MotionPrimitives";
import Hero from "./Hero";
import College from "./College";

function HomePage() {
  return (
    <PageTransition>
      <Hero />
      <College />
    </PageTransition>
  );
}

export default HomePage;
