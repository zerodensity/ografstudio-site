import fs from 'node:fs';
import path from 'node:path';
import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';
import type * as Blog from '@docusaurus/plugin-content-blog';
import type * as Docs from '@docusaurus/plugin-content-docs';
import type * as Sitemap from '@docusaurus/plugin-sitemap';
import {DOWNLOADS, RELEASES_URL} from './src/data/downloads';

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

const repository = 'https://github.com/zerodensity/ograf-studio';
const linkedInGroup = 'https://www.linkedin.com/groups/40618425/';

// A section's landing page is the parent in its menu, so it isn't listed under itself as well.
const withoutLandingPage: Docs.Options['sidebarItemsGenerator'] = async ({
  defaultSidebarItemsGenerator,
  ...args
}) =>
  (await defaultSidebarItemsGenerator(args)).filter(
    (item) => !(item.type === 'doc' && item.id === 'index'),
  );

/** Lists of posts by tag, author, year or page. The posts are what a search should find, not these. */
const LIST_PAGES = ['announcements', 'releases'].flatMap((blog) =>
  ['tags', 'authors', 'archive', 'page'].flatMap((list) => [`/${blog}/${list}/`, `/${blog}/${list}/**`]),
);

/**
 * Gives each announcement and release note its date in the sitemap: the day in its file name, or the
 * `last_update.date` in its front matter when it was changed since. Other pages get none, because nothing
 * here records when their text last changed: the deploy has no Git history, and an import rewrites every
 * imported page. Google uses a date only when it is accurate.
 */
const datedPosts: NonNullable<Sitemap.Options['createSitemapItems']> = async ({
  defaultCreateSitemapItems,
  routes,
  ...rest
}) => {
  // `lastmod: 'date'` below would have every page's date read from Git. A null here turns that off per page.
  const undated = routes.map((route) => ({...route, metadata: {...route.metadata, lastUpdatedAt: null}}));
  const items = await defaultCreateSitemapItems({routes: undated, ...rest});
  const sources = new Map(
    routes.map((route) => [route.path.replace(/\/$/, ''), route.metadata?.sourceFilePath]),
  );
  return items.map((item) => {
    const source = sources.get(new URL(item.url).pathname.replace(/\/$/, ''));
    const published = /^(?:announcements|releases)\/(\d{4}-\d{2}-\d{2})-/.exec(source ?? '')?.[1];
    if (!source || !published) return item;
    const changed = /^last_update:\s+date:\s*(\d{4}-\d{2}-\d{2})/m.exec(
      fs.readFileSync(path.join(__dirname, source), 'utf8'),
    )?.[1];
    return {...item, lastmod: changed ?? published};
  });
};

const config: Config = {
  title: 'OGraf Studio',
  tagline: 'Create animated, data-driven broadcast graphics visually or with AI.',
  favicon: 'img/favicon.svg',
  // Search engines and phones look for the icon in more forms than the SVG above: Google wants a square
  // image a multiple of 48 px, and many crawlers try /favicon.ico (in static/).
  headTags: [
    {tagName: 'link', attributes: {rel: 'icon', type: 'image/png', sizes: '48x48', href: '/img/favicon-48.png'}},
    {tagName: 'link', attributes: {rel: 'icon', type: 'image/png', sizes: '192x192', href: '/img/favicon-192.png'}},
    {tagName: 'link', attributes: {rel: 'apple-touch-icon', sizes: '180x180', href: '/img/apple-touch-icon.png'}},
  ],

  future: {
    v4: true,
  },

  url: 'https://ografstudio.org',
  baseUrl: '/',
  // Every page is a folder with an index.html, so an address works with or without its final slash: GitHub
  // Pages redirects the bare one. With `false` a page is `name.html`, and `name/` is a 404 wherever a folder of
  // that name exists.
  trailingSlash: true,

  // GitHub Pages deployment; see README.md. The custom domain is set in the repository's settings.
  organizationName: 'zerodensity',
  projectName: 'ografstudio-site',

  onBrokenLinks: 'throw',
  onBrokenAnchors: 'warn',

  markdown: {
    // .md files are plain CommonMark, so pages imported from the Studio repository need no MDX
    // escaping. Use .mdx when a page needs components.
    format: 'detect',
    hooks: {
      onBrokenMarkdownLinks: 'throw',
    },
  },

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  presets: [
    [
      'classic',
      {
        docs: {
          path: 'docs',
          routeBasePath: 'docs',
          sidebarPath: './sidebars.ts',
          sidebarItemsGenerator: withoutLandingPage,
        },
        blog: {
          path: 'announcements',
          routeBasePath: 'announcements',
          blogTitle: 'Announcements',
          blogDescription:
            'News from the OGraf Studio project: new versions, awards, and what is new in the open-source editor for EBU OGraf broadcast graphics.',
          blogSidebarTitle: 'Recent announcements',
          showReadingTime: true,
          feedOptions: {
            type: ['rss', 'atom'],
            title: 'OGraf Studio announcements',
            xslt: true,
          },
          onInlineTags: 'throw',
          onInlineAuthors: 'throw',
          onUntruncatedBlogPosts: 'throw',
        },
        theme: {
          customCss: './src/css/custom.css',
        },
        // Adds Google Tag Manager to every page of production builds (not `npm start`). The
        // container sends to Google Analytics; manage tags at tagmanager.google.com.
        googleTagManager: {
          containerId: 'GTM-WDKNF4GH',
        },
        sitemap: {
          // Google ignores both.
          changefreq: null,
          priority: null,
          // Writes a date as a day, without a time nobody recorded. `datedPosts` decides which pages get one.
          lastmod: 'date',
          // The second is the unlisted copy of the homepage that plays the next reel.
          ignorePatterns: [...LIST_PAGES, '/preview-0-50/'],
          createSitemapItems: datedPosts,
        },
      } satisfies Preset.Options,
    ],
  ],

  plugins: [
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'guides',
        path: 'guides',
        routeBasePath: 'guides',
        sidebarPath: './sidebarsGuides.ts',
        sidebarItemsGenerator: withoutLandingPage,
      } satisfies Docs.Options,
    ],
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'examples',
        path: 'examples',
        routeBasePath: 'examples',
        sidebarPath: './sidebarsExamples.ts',
      } satisfies Docs.Options,
    ],
    [
      '@docusaurus/plugin-content-blog',
      {
        // Generated from the Studio repository's docs/releases by scripts/import-ograf-docs.mjs.
        id: 'releases',
        path: 'releases',
        routeBasePath: 'releases',
        blogTitle: "What's new",
        blogDescription:
          'Release notes for every OGraf Studio version: what changed in the editor, the OGraf playback runtime and AI authoring.',
        blogSidebarTitle: 'All releases',
        blogSidebarCount: 'ALL',
        postsPerPage: 10,
        showReadingTime: false,
        feedOptions: {
          type: ['rss', 'atom'],
          title: 'OGraf Studio releases',
          xslt: true,
        },
        onInlineTags: 'throw',
        onInlineAuthors: 'throw',
        onUntruncatedBlogPosts: 'throw',
      } satisfies Blog.Options,
    ],
  ],

  themeConfig: {
    // Raise v when the card changes: chat apps keep the image they fetched from a given address.
    image: 'img/social-card.png?v=2',
    metadata: [
      {
        name: 'keywords',
        content: 'OGraf, EBU, broadcast graphics, lower thirds, playout, MCP',
      },
      {property: 'og:site_name', content: 'OGraf Studio'},
    ],
    colorMode: {
      defaultMode: 'dark',
      respectPrefersColorScheme: true,
    },
    navbar: {
      // Always dark, so it meets the homepage stage cleanly in either colour mode.
      style: 'dark',
      logo: {
        alt: 'OGraf Studio',
        src: 'img/ograf-studio-logo.png',
        width: 156,
        height: 21,
      },
      items: [
        {type: 'docSidebar', sidebarId: 'docs', position: 'left', label: 'Docs'},
        {
          type: 'docSidebar',
          docsPluginId: 'guides',
          sidebarId: 'guides',
          position: 'left',
          label: 'How-to guides',
        },
        {
          type: 'docSidebar',
          docsPluginId: 'examples',
          sidebarId: 'examples',
          position: 'left',
          label: 'Examples',
        },
        {to: '/releases', label: "What's new", position: 'left'},
        {to: '/announcements', label: 'Announcements', position: 'left'},
        // Each file straight from the newest release, and the release page for checksums and notes.
        {
          type: 'dropdown',
          label: 'Download',
          position: 'right',
          className: 'navbar-download',
          items: [
            ...DOWNLOADS.map(({label, url}) => ({label, href: url})),
            {label: 'All files and checksums', href: RELEASES_URL},
          ],
        },
        {
          href: repository,
          position: 'right',
          className: 'header-github-link',
          'aria-label': 'GitHub repository',
        },
        {
          href: linkedInGroup,
          position: 'right',
          className: 'header-linkedin-link',
          'aria-label': 'OGraf Studio Community on LinkedIn',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Learn',
          items: [
            {label: 'Get started', to: '/guides/install'},
            {label: 'Documentation', to: '/docs'},
            {label: 'How-to guides', to: '/guides'},
            {label: 'Examples', to: '/examples'},
          ],
        },
        {
          title: 'News',
          items: [
            {label: "What's new", to: '/releases'},
            {label: 'Announcements', to: '/announcements'},
            {label: 'Release feed (RSS)', href: 'pathname:///releases/rss.xml'},
          ],
        },
        {
          title: 'Links',
          items: [
            {label: 'OGraf Studio on GitHub', href: repository},
            {label: 'LinkedIn community', href: linkedInGroup},
            {label: 'Download', href: `${repository}/releases/latest`},
            {label: 'Contributing', href: `${repository}/blob/stable/CONTRIBUTING.md`},
            {label: 'OGraf Specifications on GitHub', href: 'https://github.com/ebu/ograf'},
            {label: 'EBU OGraf', href: 'https://ograf.ebu.io/'},
            {label: 'Third-party credits', to: '/docs/third-party'},
          ],
        },
      ],
      copyright: `OGraf Studio is open source under the <a href="${repository}/blob/stable/LICENSE">GNU AGPL v3.0</a>. The OGraf logo is © European Broadcasting Union (EBU)`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.vsDark,
      additionalLanguages: ['glsl', 'powershell'],
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
