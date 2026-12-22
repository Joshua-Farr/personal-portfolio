import { useEffect } from "react";

const FONT_HREF =
  "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Outfit:wght@300;400;500;600&display=swap";

export function useChristmasChrome(title: string) {
  useEffect(() => {
    const html = document.documentElement;
    const { body } = document;
    const previousTitle = document.title;

    html.classList.add("christmas-experience");
    body.classList.add("christmas-experience");
    document.title = title;

    const preconnectGoogle = document.createElement("link");
    preconnectGoogle.rel = "preconnect";
    preconnectGoogle.href = "https://fonts.googleapis.com";

    const preconnectGstatic = document.createElement("link");
    preconnectGstatic.rel = "preconnect";
    preconnectGstatic.href = "https://fonts.gstatic.com";
    preconnectGstatic.crossOrigin = "anonymous";

    const fontLink = document.createElement("link");
    fontLink.rel = "stylesheet";
    fontLink.href = FONT_HREF;

    document.head.append(preconnectGoogle, preconnectGstatic, fontLink);

    return () => {
      html.classList.remove("christmas-experience");
      body.classList.remove("christmas-experience");
      document.title = previousTitle;
      preconnectGoogle.remove();
      preconnectGstatic.remove();
      fontLink.remove();
    };
  }, [title]);
}
