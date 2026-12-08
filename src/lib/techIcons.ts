/**
 * techIcons.ts
 * Maps technology names to inline SVG path data + brand colour from
 * `simple-icons` (bundled at build time — no network requests, no image files).
 * Brands without an icon in simple-icons (OpenAI, AWS, NER…) get a small
 * monogram fallback rendered by <TechIcon>.
 */

import {
  siAngular,
  siDocker,
  siElasticsearch,
  siElectron,
  siExpress,
  siFirebase,
  siFlask,
  siGithubactions,
  siJavascript,
  siMongodb,
  siMysql,
  siNginx,
  siNodedotjs,
  siPostgresql,
  siPwa,
  siPython,
  siReact,
  siRedux,
  siTypescript,
  siVuedotjs,
} from "simple-icons";

export interface TechIconData {
  path: string;
  hex: string;
  title: string;
}

const ICONS: Record<string, TechIconData> = {
  react: siReact,
  typescript: siTypescript,
  javascript: siJavascript,
  node: siNodedotjs,
  express: siExpress,
  vue: siVuedotjs,
  angular: siAngular,
  electron: siElectron,
  redux: siRedux,
  python: siPython,
  flask: siFlask,
  docker: siDocker,
  nginx: siNginx,
  postgres: siPostgresql,
  mongo: siMongodb,
  mysql: siMysql,
  elastic: siElasticsearch,
  firebase: siFirebase,
  githubactions: siGithubactions,
  pwa: siPwa,
};

/** Ordered matchers: first pattern found in the label wins. */
const MATCHERS: [RegExp, keyof typeof ICONS][] = [
  [/react/i, "react"],
  [/typescript/i, "typescript"],
  [/javascript/i, "javascript"],
  [/node/i, "node"],
  [/express/i, "express"],
  [/vue/i, "vue"],
  [/angular/i, "angular"],
  [/electron/i, "electron"],
  [/redux/i, "redux"],
  [/python/i, "python"],
  [/flask/i, "flask"],
  [/docker/i, "docker"],
  [/nginx/i, "nginx"],
  [/postgres/i, "postgres"],
  [/mongo/i, "mongo"],
  [/mysql/i, "mysql"],
  [/elastic/i, "elastic"],
  [/firebase/i, "firebase"],
  [/github actions/i, "githubactions"],
  [/pwa|progressive/i, "pwa"],
];

/** Returns icon data for a technology label, or null if there is no logo. */
export function techIconFor(label: string): TechIconData | null {
  for (const [re, key] of MATCHERS) if (re.test(label)) return ICONS[key];
  return null;
}
