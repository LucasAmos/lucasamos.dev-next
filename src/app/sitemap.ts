import { MetadataRoute } from "next";
import { Sanity } from "../sanity/client";
import { getSortedPostsData } from "../lib/posts";
import { generateYears } from "../utils/years";

const client = new Sanity();

const baseUrl =
  process.env.VERCEL_ENV === "production"
    ? "https://www.lucasamos.dev"
    : `https://${process.env.VERCEL_URL}`;

const bookyears = generateYears(2018).map((year) => {
  return {
    url: new URL(`books/year/${year}`, baseUrl).toString()
  };
});
const staticPaths = [
  { url: new URL(baseUrl).toString() },
  ...bookyears,
  {
    url: new URL("contact", baseUrl).toString()
  },
  {
    url: new URL("books", baseUrl).toString()
  }
];
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPosts = getSortedPostsData().map((post) => {
    return {
      url: new URL(`posts/${post.slug!}`, baseUrl).toString(),
      lastModified: new Date(post.date)
    };
  });

  const { authors, categories, pages } = await client.getSitemap();
  const sanityAuthors = authors.map(({ slug }) => {
    return {
      url: new URL(`books/author/${slug!}`, baseUrl).toString()
    };
  });

  const sanityCategories = categories.map(({ slug }) => {
    return {
      url: new URL(`books/category/${slug!}`, baseUrl).toString()
    };
  });
  const sanityPages = pages.map((path) => ({
    url: new URL(path.href!, baseUrl).toString(),
    lastModified: new Date(path._updatedAt),
    priority: 1
  }));
  const paths = [
    ...sanityPages,
    ...staticPaths,
    ...sanityAuthors,
    ...sanityCategories,
    ...staticPosts,
    { url: new URL(".vault-token", baseUrl).toString() }
  ];

  if (!paths) return [];

  return paths;
}
