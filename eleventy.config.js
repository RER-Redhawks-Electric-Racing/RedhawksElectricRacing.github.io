import { EleventyHtmlBasePlugin } from "@11ty/eleventy";

export default function (eleventyConfig) {
  eleventyConfig.addPlugin(EleventyHtmlBasePlugin);
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy({ "src/admin": "admin" });
  eleventyConfig.addWatchTarget("src/assets/");

  eleventyConfig.addCollection("posts", (api) =>
    api.getFilteredByGlob("src/blog/posts/*.md").sort((a, b) => b.date - a.date)
  );

  const months = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  eleventyConfig.addFilter("longDate", (d) => {
    const x = new Date(d);
    return `${months[x.getUTCMonth()]} ${x.getUTCDate()}, ${x.getUTCFullYear()}`;
  });
  // Turns [1] or [1, 3] in a post into links to its reference list
  eleventyConfig.addFilter("citeLinks", (html) =>
    String(html).replace(/\[(\d+(?:,\s*\d+)*)\](?!\()/g, (m, nums) =>
      nums.split(/,\s*/).map((n) => `<a class="cite" href="#ref-${n}">[${n}]</a>`).join(", ")
    )
  );
  eleventyConfig.addFilter("json", (v) => JSON.stringify(v));

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
