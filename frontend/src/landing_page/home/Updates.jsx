import { Link, useOutletContext } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Bell, CalendarDays, LockKeyhole } from "lucide-react";
import { StaggerGrid, StaggerItem } from "../../components/ui/MotionPrimitives";
import { formatDate } from "../../lib/constants";

const feeds = [
  { key: "notices", route: "notice", title: "Latest notices", icon: Bell },
  { key: "events", route: "events", title: "Campus events", icon: CalendarDays },
];

export default function Updates({ only }) {
  const { student, updates } = useOutletContext();
  return (
    <section className={`portal-section campus-updates ${only ? "single-feed" : ""}`}>
      {feeds.filter(({ route }) => !only || route === only).map(({ route, key, title, icon: Icon }) => (
        <div key={key}>
          <div className="portal-heading">
            <h2><Icon size={23} /> {title}</h2>
            {!only && <Link to={`/${route}`} className="portal-link">View all <ArrowRight size={15} /></Link>}
          </div>
          {!updates ? <div className="skeleton-shimmer h-28 rounded-xl" aria-label="Loading updates" />
            : !updates[key]?.length ? (
              <p className="feed-empty">{updates.error ? "Updates are temporarily unavailable." : "No updates yet."}</p>
            ) : (
              <StaggerGrid>
                {updates[key].map((item) => {
                  const target = route === "events" ? `/events/${item.id}` : "/notice";
                  return (
                    <StaggerItem key={item.id}>
                      <Link className="update-row" to={only ? "/login" : target}
                        state={only ? { from: target } : undefined}>
                        <div>
                          <p>{formatDate(item.created_at || item.event_date)}</p>
                          <h3>{item.title}</h3>
                        </div>
                        {student ? <ArrowUpRight size={18} /> : <LockKeyhole size={16} aria-label="Sign in required" />}
                      </Link>
                    </StaggerItem>
                  );
                })}
              </StaggerGrid>
            )}
        </div>
      ))}
    </section>
  );
}
