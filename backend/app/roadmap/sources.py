from pydantic import BaseModel


class SourceLink(BaseModel):
    label: str
    url: str


_CURATED_SOURCES: list[tuple[tuple[str, ...], SourceLink]] = [
    (("hyperlink", "anchor", "link"), SourceLink(label="MDN: <a> element", url="https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a")),
    (("image", "img", "figure"), SourceLink(label="MDN: <img> element", url="https://developer.mozilla.org/en-US/docs/Web/HTML/Element/img")),
    (("audio",), SourceLink(label="MDN: <audio> element", url="https://developer.mozilla.org/en-US/docs/Web/HTML/Element/audio")),
    (("video",), SourceLink(label="MDN: <video> element", url="https://developer.mozilla.org/en-US/docs/Web/HTML/Element/video")),
    (("form", "input", "validation"), SourceLink(label="MDN: <form> element", url="https://developer.mozilla.org/en-US/docs/Web/HTML/Element/form")),
    (("table",), SourceLink(label="MDN: <table> element", url="https://developer.mozilla.org/en-US/docs/Web/HTML/Element/table")),
    (("list", "ul", "ol"), SourceLink(label="MDN: HTML lists", url="https://developer.mozilla.org/en-US/docs/Web/HTML/Element/ul")),
    (("flexbox", "flex"), SourceLink(label="MDN: Flexbox basics", url="https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_flexible_box_layout/Basic_concepts_of_flexbox")),
    (("grid",), SourceLink(label="MDN: CSS Grid layout", url="https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout")),
    (("html",), SourceLink(label="MDN: HTML reference", url="https://developer.mozilla.org/en-US/docs/Web/HTML")),
    (("css",), SourceLink(label="MDN: CSS reference", url="https://developer.mozilla.org/en-US/docs/Web/CSS")),
    (("javascript", "js"), SourceLink(label="MDN: JavaScript guide", url="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide")),
    (("map", "filter", "reduce", "array"), SourceLink(label="MDN: Array methods", url="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array")),
    (("typescript", "ts"), SourceLink(label="TypeScript handbook", url="https://www.typescriptlang.org/docs/handbook/intro.html")),
    (("python",), SourceLink(label="Python official docs", url="https://docs.python.org/3/tutorial/")),
    (("fastapi", "pydantic"), SourceLink(label="FastAPI docs", url="https://fastapi.tiangolo.com/")),
    (("react", "jsx", "hooks"), SourceLink(label="React docs", url="https://react.dev/learn")),
    (("accessibility", "aria", "semantic", "w3c"), SourceLink(label="W3C WAI accessibility", url="https://www.w3.org/WAI/fundamentals/accessibility-intro/")),
]


def match_curated_sources(text: str, limit: int = 3) -> list[SourceLink]:
    lower = text.lower()
    matched: list[SourceLink] = []
    seen: set[str] = set()
    for keywords, link in _CURATED_SOURCES:
        if link.url in seen:
            continue
        if any(kw in lower for kw in keywords):
            matched.append(link)
            seen.add(link.url)
        if len(matched) >= limit:
            break
    return matched
