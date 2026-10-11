import {defineCollection} from 'astro:content';
import {glob} from 'astro/loaders';
import {z} from 'astro/zod';

// articles du blog : un fichier Markdown par article dans src/content/blog, le nom du fichier sert de slug
const blog = defineCollection({
  loader: glob({pattern: '**/*.md', base: './src/content/blog'}),
  schema: z.object({
    title: z.string(),
    // résumé affiché dans la liste des articles et en meta description
    description: z.string(),
    date: z.coerce.date(),
    // icône Lucide du visuel de l'article, ex. « Leaf » (https://lucide.dev/icons)
    icone: z.string().default('Fuel'),
  }),
});

export const collections = {blog};
