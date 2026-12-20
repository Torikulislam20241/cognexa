import usePageMeta from "../hooks/usePageMeta";
import TeamCard from "../components/TeamCard";
import { groupedTeam } from "../data/team";

export default function Team() {
  usePageMeta("Team", "Meet the brilliant minds behind Cognexa's innovations — every member has a dedicated profile.");
  const groups = groupedTeam();

  return (
    <>
      <section className="page-banner">
        <div className="container">
          <h1><span className="grad">Our Team</span></h1>
          <p>Meet the brilliant minds behind Cognexa's innovations.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {groups.map((g) => (
            <div key={g.title} className="team-group">
              <h2 className="team-group__title">{g.title}</h2>
              <div className="rule"></div>
              <div className={`team-grid${g.title === "Principal Investigator" ? " team-grid--pi" : ""}`}>
                {g.members.map((m) => <TeamCard key={m.slug} member={m} />)}
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
