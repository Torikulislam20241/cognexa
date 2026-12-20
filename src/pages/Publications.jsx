import { useMemo, useState } from "react";
import usePageMeta from "../hooks/usePageMeta";
import Icon from "../components/Icon";
import { publications } from "../data/publications";
import { site } from "../data/site";

export default function Publications() {
  usePageMeta("Publications", `A comprehensive collection of ${site.name}'s research contributions, grouped by year.`);

  // Group publications by year (newest first).
  const byYear = useMemo(() => {
    const map = new Map();
    for (const p of publications) {
      if (!map.has(p.year)) map.set(p.year, []);
      map.get(p.year).push(p);
    }
    return [...map.entries()].sort((a, b) => b[0] - a[0]);
  }, []);

  // All years expanded by default; click a year to collapse/expand.
  const [open, setOpen] = useState(() => new Set(byYear.map(([y]) => y)));
  const toggle = (y) => setOpen((prev) => {
    const next = new Set(prev);
    next.has(y) ? next.delete(y) : next.add(y);
    return next;
  });

  return (
    <>
      <section className="page-banner">
        <div className="container">
          <h1><span className="grad">Publications</span></h1>
          <p>A comprehensive collection of our research contributions, grouped by year.</p>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ maxWidth: 900 }}>
          {byYear.map(([year, items]) => {
            const isOpen = open.has(year);
            return (
              <div key={year} className={`acc-year${isOpen ? " open" : ""}`}>
                <button className="acc-year__head" aria-expanded={isOpen} onClick={() => toggle(year)}>
                  <span>{year}</span>
                  <span className="yr-count">{items.length} publication{items.length !== 1 ? "s" : ""}</span>
                  <span className="chev"><Icon name="chevronDown" size={20} /></span>
                </button>
                <div className="acc-year__body">
                  {items.map((p, i) => (
                    <div key={i} className="pub-line">
                      <span className="pub-line__idx">{String(i + 1).padStart(2, "0")}</span>
                      <div>
                        <h3 className="pub-line__title">{p.title}</h3>
                        <p className="pub-line__authors">{p.authors}</p>
                        <span className="pub-line__venue">{p.venue}</span>
                        <div>
                          <a href={p.url} target="_blank" rel="noreferrer noopener" className="pub-line__link">
                            View Paper <Icon name="external" size={13} />
                          </a>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
