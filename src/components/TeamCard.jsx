import { Link } from "react-router-dom";
import Icon from "./Icon";

const badgeClass = {
  "Principal Investigator": "badge",
  Adviser: "badge badge--violet",
  "Research Associate": "badge badge--green",
  "Research Assistant": "badge",
  "Junior Research Assistant": "badge badge--violet",
};

export default function TeamCard({ member }) {
  return (
    <Link to={`/team/${member.slug}`} className="member-card reveal" aria-label={`View profile of ${member.name}`}>
      <div className="member-card__name">{member.name}</div>
      <span className={badgeClass[member.badge] || "badge"} style={{ alignSelf: "flex-start" }}>{member.badge}</span>
      <div className="member-card__role">{member.role}</div>
      <div className="member-card__affil">{member.affiliation}</div>
      <div className="member-card__socials">
        {member.links?.linkedin && <Icon name="linkedin" size={17} />}
        {member.links?.scholar && <Icon name="scholar" size={17} />}
        {member.links?.email && <Icon name="mail" size={17} />}
      </div>
    </Link>
  );
}
