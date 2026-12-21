import {getBuildInfo} from './scripts/build-info.mjs';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

// Compiled CSS contains the deployment prefix. Rebuild it when switching hosts.
process.env.DOCUSAURUS_NO_PERSISTENT_CACHE = 'true';

const base = (process.env.BASE_URL || '/gamedocs/').replace(/^\/+|\/+$/g, '');
const baseUrl = base ? '/' + base + '/' : '/';
const config = {
  title: 'Rimebridge',
  customFields: {buildInfo: getBuildInfo()},
  tagline: 'Game design guide',
  url: process.env.SITE_URL || 'https://alexscg.github.io',
  organizationName: 'alexscg',
  projectName: 'gamedocs',
  baseUrl,
  favicon: 'img/mark.svg',
  trailingSlash: true,
  onBrokenLinks: 'throw',
  onBrokenAnchors: 'throw',
  markdown: {hooks: {onBrokenMarkdownLinks:'throw'}},
  presets: [['classic', {
    docs: {
      routeBasePath: 'docs',
      sidebarPath: './sidebars.js',
      remarkPlugins:[remarkMath], rehypePlugins:[rehypeKatex],
      showLastUpdateAuthor:false, showLastUpdateTime:false,
    },
    blog:false, pages:{}, sitemap:{},
    theme:{customCss:'./src/css/custom.css'},
  }]],
  themeConfig: {
    colorMode: {defaultMode:'dark', respectPrefersColorScheme:false, disableSwitch:false},
    docs: {sidebar: {hideable:true, autoCollapseCategories:true}},
    navbar: {
      title:'Rimebridge', logo:{alt:'',src:'img/mark.svg',width:36,height:36},
      items:[
        {to:'/docs/',label:'Documentation',position:'left',activeBaseRegex:'^'+baseUrl+'docs/(?!catalog/|machines/|roadmap/|plans/|history/|tests/|decisions/)'},
        {to:'/tools/',label:'Interactive tools',position:'left'},
        {to:'/docs/catalog/',label:'Machinery',position:'left',activeBaseRegex:'^'+baseUrl+'docs/(catalog|machines)/'},
        {to:'/docs/roadmap/',label:'Design log',position:'left',activeBaseRegex:'^'+baseUrl+'docs/(roadmap|plans|history|tests|decisions)/'},
        {type:'search',position:'right'}
      ],
    },
    tableOfContents:{minHeadingLevel:2,maxHeadingLevel:3},
  }
};
export default config;
