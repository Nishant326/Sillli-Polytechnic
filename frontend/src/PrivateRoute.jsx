import { Link, Outlet, useLocation, useOutletContext } from "react-router-dom";
import { ArrowRight, LockKeyhole } from "lucide-react";
import { PageTransition } from "./components/ui/MotionPrimitives";
import Updates from "./landing_page/home/Updates";

const features = {
  notice: ["Notice Board", "Read full announcements and download college circulars."],
  events: ["Campus Events", "See schedules, venues and registration details."],
  gallery: ["Campus Gallery", "Browse photos and albums from campus events."],
  alumni: ["Alumni Network", "Explore graduate profiles and share your own story."],
  topper: ["Student Achievements", "View semester rankings by branch and year."],
  syllabus: ["Course Syllabus", "View and download your department’s syllabus."],
  notes: ["Lecture Notes", "Access subject notes by unit and semester."],
  pyq: ["Previous Year Questions", "Download exam papers for your branch and semester."],
  profile: ["Student Profile", "View your attendance, internal marks and account details."],
};

export default function PrivateRoute() {
  const context = useOutletContext();
  const { pathname, search } = useLocation();
  if (context.student) return <Outlet context={context} />;
  if (context.student === undefined) {
    return <p role="status" className="py-24 text-center">Checking your session…</p>;
  }

  const section = pathname.split("/")[1];
  const [title, description] = features[section];
  return (
    <PageTransition className="bg-[var(--sp-canvas)]">
      <section className="access-preview">
        <LockKeyhole size={28} />
        <p className="portal-label">Student access</p>
        <h1>{title}</h1>
        <p>{description}</p>
        <Link to="/login" state={{ from: pathname + search }} className="portal-action">
          Sign in to continue <ArrowRight size={17} />
        </Link>
        <Link to="/home" className="text-sm font-medium underline underline-offset-4">Back to home</Link>
      </section>
      {["notice", "events"].includes(section) && <Updates only={section} />}
    </PageTransition>
  );
}
