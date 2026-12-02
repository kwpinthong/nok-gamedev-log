import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { pathToFileURL } from 'node:url';
import { postSchema, projectSchema, resolveContentRoot } from '../lib/content';

// base may not exist (empty fixture): loader then yields no entries.
const root = resolveContentRoot();
const md = (dir: string) => glob({ pattern: '*.md', base: pathToFileURL(`${root}/content/${dir}`) });

export const collections = {
  posts: defineCollection({ loader: md('posts'), schema: postSchema }),
  projects: defineCollection({ loader: md('projects'), schema: projectSchema }),
};
