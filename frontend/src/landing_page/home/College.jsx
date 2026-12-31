import { Link, useOutletContext } from "react-router-dom";
import {
  ArrowRight, ArrowUpRight, BookOpen, CalendarDays, Camera, Cog, Cpu,
  HardHat, Laptop, LockKeyhole, Users, Zap,
} from "lucide-react";
import { SYLLABUS_BRANCHES } from "../../lib/constants";
import { Reveal, StaggerGrid, StaggerItem } from "../../components/ui/MotionPrimitives";
import Updates from "./Updates";
import "./college.css";

const departments = { CSE: Laptop, EE: Zap, CE: HardHat, ECE: Cpu, ME: Cog };
const shortcuts = [
  ["/study_materials", BookOpen, "Study Materials", "Notes and exam papers"],
  ["/events", CalendarDays, "Campus Events", "Workshops and festivals"],
  ["/gallery", Camera, "Photo Gallery", "Campus life in pictures"],
  ["/alumni", Users, "Alumni Network", "Graduates and their stories"],
];

export default function College() {
  const { student } = useOutletContext();
  return (
    <>
      <section className="portal-section workspace">
        <div className="portal-heading">
          <h2>Student workspace</h2>
          <Link to="/profile" className="portal-link">
            {!student && <LockKeyhole size={15} />} Attendance &amp; marks <ArrowRight size={16} />
          </Link>
        </div>
        <StaggerGrid className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {shortcuts.map(([path, Icon, title, description]) => (
            <StaggerItem key={path}>
              <Link className="workspace-card" to={path}>
                <span className="feature-icon"><Icon size={25} strokeWidth={1.7} /></span>
                <ArrowUpRight className="card-arrow" size={20} />
                <Icon className="feature-art" aria-hidden="true" strokeWidth={1.25} />
                <h3>{title}</h3>
                <p>{description}</p>
              </Link>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      <section className="department-band">
        <div className="portal-section department-layout">
          <Reveal className="department-intro">
            <img src="/media/images/campus-green.jpg" alt="" loading="lazy" />
            <div>
              <p className="portal-label">Academics</p>
              <h2>Diploma programmes</h2>
              <p>Five engineering branches, each with a six-semester syllabus.</p>
              <Link className="portal-action" to="/about">About the college <ArrowRight size={17} /></Link>
            </div>
          </Reveal>
          <div>
            <div className="portal-heading">
              <h2>Department syllabi</h2>
            </div>
            {!student && <p className="access-note"><LockKeyhole size={15} /> Sign in to view and download a syllabus.</p>}
            <StaggerGrid className="grid gap-3">
              {SYLLABUS_BRANCHES.map(({ code, name, slug, description }) => {
                const Icon = departments[code];
                return (
                  <StaggerItem key={code}>
                    <Link to={`/syllabus/${slug}`} className="department-row">
                      <Icon size={23} strokeWidth={1.7} />
                      <div><h3>{name}</h3><p>{description}</p></div>
                      <ArrowRight size={18} className="card-arrow" />
                    </Link>
                  </StaggerItem>
                );
              })}
            </StaggerGrid>
          </div>
        </div>
      </section>
      <Updates />
    </>
  );
}
