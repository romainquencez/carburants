import {getCollection} from 'astro:content';

/** Articles du blog, du plus récent au plus ancien. */
export default async function getArticles() {
  return (await getCollection('blog')).toSorted((a, b) => b.data.date.getTime() - a.data.date.getTime());
}
