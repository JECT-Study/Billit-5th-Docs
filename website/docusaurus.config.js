const path = require('node:path');

const repoUrl = 'https://github.com/JECT-Study/Billit-5th-Docs';
const repoRoot = path.resolve(__dirname, '..');

// 사이트에 올리지 않는 파일(guide/, CONTRIBUTING.md 등)로 가는 링크는 GitHub으로 보낸다.
function toGitHubUrl({ sourceFilePath, url }) {
  const [target, hash] = url.split('#');
  const source = path.resolve(__dirname, sourceFilePath);
  const file = path.relative(repoRoot, path.resolve(path.dirname(source), decodeURIComponent(target)));
  const encoded = file.split(path.sep).map(encodeURIComponent).join('/');
  return `${repoUrl}/blob/main/${encoded}${hash ? `#${hash}` : ''}`;
}

module.exports = {
  title: 'Billit Docs',
  url: 'https://ject-study.github.io',
  baseUrl: '/Billit-5th-Docs/',
  organizationName: 'JECT-Study',
  projectName: 'Billit-5th-Docs',
  trailingSlash: false,
  onBrokenLinks: 'throw',
  onBrokenAnchors: 'warn',
  i18n: { defaultLocale: 'ko', locales: ['ko'] },
  markdown: {
    format: 'detect',
    mermaid: true,
    hooks: { onBrokenMarkdownLinks: toGitHubUrl },
  },
  presets: [
    [
      'classic',
      {
        docs: {
          path: '..',
          routeBasePath: '/',
          include: ['README.md', '{policy,api-spec,design,glossary,legal}/**/*.md'],
          sidebarPath: './sidebars.js',
          // 폴더의 README는 카테고리 페이지로 쓰므로 하위 항목에서 뺀다.
          sidebarItemsGenerator: async ({ defaultSidebarItemsGenerator, ...args }) =>
            (await defaultSidebarItemsGenerator(args)).filter(
              (item) => !(item.type === 'doc' && item.id.endsWith('/README')),
            ),
          editUrl: ({ docPath }) => `${repoUrl}/edit/main/${docPath}`,
        },
        blog: false,
        pages: false,
      },
    ],
  ],
  themes: [
    '@docusaurus/theme-mermaid',
    [
      '@easyops-cn/docusaurus-search-local',
      { language: ['ko', 'en'], hashed: true, docsDir: '..', docsRouteBasePath: '/', indexBlog: false },
    ],
  ],
  themeConfig: {
    navbar: {
      title: 'Billit Docs',
      items: [{ href: repoUrl, label: 'GitHub', position: 'right' }],
    },
  },
};
