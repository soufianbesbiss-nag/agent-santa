import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import App from "./App.jsx";

describe("Where's Santa? page", () => {
  it("renders the page's main heading", () => {
    const markup = renderToStaticMarkup(<App />);

    expect(markup).toMatch(/<h1>Where&#x27;s Santa\?<\/h1>/);
  });
});
