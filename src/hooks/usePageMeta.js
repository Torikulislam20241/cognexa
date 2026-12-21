import { useEffect } from "react";

export default function usePageMeta(title, description) {
  useEffect(() => {
    document.title = title
      ? `${title} | CIKI Lab — Center for Intelligence, Knowledge and Innovation`
      : "CIKI Lab — Center for Intelligence, Knowledge and Innovation";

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
