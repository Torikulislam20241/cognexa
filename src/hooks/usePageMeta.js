import { useEffect } from "react";
import { site } from "../data/site";

// Sets a unique <title> and meta description per page (client-side SEO).
// Pattern: "Page Name | Cognexa AI Research Lab".
export default function usePageMeta(title, description) {
  useEffect(() => {
    document.title = title ? `${title} | ${site.fullName}` : site.fullName;

    if (description) {
      let tag = document.querySelector('meta[name="description"]');
      if (!tag) {
        tag = document.createElement("meta");
        tag.setAttribute("name", "description");
        document.head.appendChild(tag);
      }
      tag.setAttribute("content", description);
    }
  }, [title, description]);
}
