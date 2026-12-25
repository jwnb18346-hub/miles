// MILES 站点生成：HTML 模板 + esbuild 打包 + 字体拷贝。运行：npm run build
import {readFileSync, writeFileSync, mkdirSync, copyFileSync, rmSync, readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import esbuild from 'esbuild';

/* ---------- 可调参数 ---------- */
const DEFAULT_LANG = 'zh';                 // 'en' 或 'zh'，改这一行即可切回中文默认
const origin = process.env.MILES_SITE_ORIGIN || 'https://jwnb18346-hub.github.io/miles/';
const STRIP = ['AI VIDEO', 'VISUAL DEVELOPMENT', 'CHARACTER', 'PRODUCT', 'EDITING'];

const root = path.dirname(fileURLToPath(import.meta.url));
// 默认构建仍供 GitHub Pages 使用；Pages 构建写入独立目录。
const outputRoot = process.env.MILES_OUTPUT_DIR || root;
const D = JSON.parse(readFileSync(path.join(root, 'content.json'), 'utf8'));
const mainProjects = D.projects.filter(p => p.category !== 'visual');
const visualProjects = D.projects.filter(p => p.category === 'visual');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const cur = (zh, en) => DEFAULT_LANG === 'zh' ? zh : en;
const tr = (zh, en, tag = 'span', cls = '') => `<${tag}${cls ? ` class="${cls}"` : ''} data-zh="${esc(zh)}" data-en="${esc(en)}">${esc(cur(zh, en))}</${tag}>`;
const attr = (name, zh, en) => `${name}="${esc(cur(zh, en))}" data-zh-${name}="${esc(zh)}" data-en-${name}="${esc(en)}"`;
const mark = (text, rules) => {
  const classes = new Map(rules);
  const phrases = rules.map(([phrase]) => phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).sort((a,b)=>b.length-a.length);
  return esc(text).replace(new RegExp(phrases.join('|'),'g'), phrase => `<span class="${classes.get(phrase)}">${phrase}</span>`);
};
const introZH = [['AI 视频','b-blue'],['自动化','b-blue'],['祖母绿','b-red'],['视觉审美能力','b-red']];
const introEN = [['AI videos','b-blue'],['automated workflows','b-blue'],['emerald','b-red'],['an eye for design','b-red']];
const introMarkup = (value,rules) => value.split('\n\n').map(text=>`<p>${mark(text,rules)}</p>`).join('');
const introSkills = () => `<div class="intro-skills">${tr('AI 视频制作','AI video')}${tr('工作流自动化','Automation')}${tr('Web 开发','Web development')}</div>`;
const rich = (zh, en, tag, cls, extra = '') => `<${tag} class="${cls}" data-zh-html="${esc(zh)}" data-en-html="${esc(en)}" ${extra}>${cur(zh, en)}</${tag}>`;
const projectHref = p => `work/${p.slug}/`;
const tags = p => `<div class="tags">${p.tags.map((t, i) => tr(t, p.enTags[i], 'span', `tag-pill tag-${i % 3}`)).join('')}</div>`;

/* ---------- MILES 自有图形 ---------- */
const LOGO = `<svg viewBox="0 0 72 88" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" width="144" height="176"><g stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12q16 6 30-1l-8 17q-10 10-14 24L15 78q15 10 42-1L44 50q-8-11-14-22z"/><path d="M28 30q7 5 16 0M20 10l10 19 8-6 6 6 9-18M29 24l9-9 5 10M17 76q21 6 38-1"/><rect x="25" y="53" width="23" height="16" rx="3" fill="currentColor"/><circle cx="36.5" cy="61" r="5" stroke="#0a0a0a"/><path d="M49 57l5-3v13l-5-3" fill="currentColor"/><path d="M23 42l-5 12m31-6 5 13"/></g></svg>`;
const LOGO_BLACK = LOGO.replaceAll('currentColor', '#0a0a0a').replace('stroke="#0a0a0a"/>', 'stroke="#ea4530"/>');
const MASCOT = `<svg viewBox="0 0 140 130" xmlns="http://www.w3.org/2000/svg" width="700" height="650" aria-hidden="true"><g stroke="#111d28" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"><path d="M43 59C21 32 18 37 23 64l16 29 6 26 59-4 2-28 16-26c8-27-6-19-21 1z" fill="#f1eec0"/><path d="M39 65q5-22 31-22 27 0 33 25l-5 24-51 1z" fill="#152330"/><rect x="45" y="39" width="51" height="41" rx="9" fill="#35a5d2"/><path d="M57 39l5-9h19l4 9" fill="#f1eec0"/><circle cx="71" cy="59" r="14" fill="#111d28"/><circle cx="71" cy="59" r="8" fill="#35a5d2"/><path d="M67 54l10 5-10 5" fill="#f1eec0" stroke="none"/><path d="M42 85q29 18 61-2M49 93l-5 26m53-27 6 23M40 120q29 7 63-4" fill="none"/><path d="M22 49l6 12m92-17-7 18" stroke="#35a5d2"/></g></svg>`;
const HEADPHONES = `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g transform="rotate(-22 50 50)" stroke="#090a0a" stroke-width="2.5" stroke-linejoin="round"><path d="M19 66V43C19 3 77-1 81 42v26h-9V42C69 11 31 13 29 43v23z" fill="#349fed"/><path d="M24 57V43C24 10 74 7 77 43" fill="none" stroke="#92c8ff" stroke-width="2"/><path d="M20 54C2 52 5 89 23 92l13-4V58z" fill="#2493e5"/><ellipse cx="32" cy="72" rx="11" ry="18" fill="#080c12"/><ellipse cx="32" cy="72" rx="6" ry="13" fill="#3c9ff1"/><path d="M77 54c19-3 21 30 3 38l-13-3V59z" fill="#298ce2"/><ellipse cx="68" cy="75" rx="12" ry="19" fill="#258edc"/><ellipse cx="68" cy="75" rx="7" ry="14" fill="#090d13"/><path d="M57 73q15-8 22-1m-19 10q10-6 17-2" fill="none" stroke="#79b9ff" stroke-width="2"/></g></svg>`;
const RING = `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g transform="rotate(14 50 50)" stroke="#090a0a" stroke-width="2.5" stroke-linejoin="round"><path d="M50 26c-20 0-34 15-34 34s14 34 34 34 34-15 34-34-14-34-34-34zm0 11c14 0 23 10 23 23s-9 23-23 23-23-10-23-23 9-23 23-23z" fill="#f2c14e"/><path d="M34 8h32l11 12-27 22L23 20z" fill="#18b47b"/><path d="M34 8l16 12 16-12M23 20h54M50 20v22" fill="none"/><path d="M38 13l6 5-8 2z" fill="#9ff0cf" stroke="none"/></g></svg>`;
const CAMERA = `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g transform="rotate(-8 50 50)" stroke="#090a0a" stroke-width="2.5" stroke-linejoin="round"><rect x="10" y="34" width="60" height="44" rx="7" fill="#ea4530"/><circle cx="26" cy="22" r="11" fill="#f1eec0"/><circle cx="54" cy="22" r="11" fill="#f1eec0"/><path d="M70 48l20-11v38L70 64z" fill="#3aa1d8"/><circle cx="36" cy="56" r="13" fill="#10151b"/><circle cx="36" cy="56" r="6" fill="#3aa1d8"/></g></svg>`;

/* ---------- 组件 ---------- */
const marquee = (html, {size = 'huge', star = 'blue', overlay = '', flush = false, zoom = 1, light = false, tag = 'div'} = {}) => `<${tag} class="mq mq-${size}${flush ? ' mq-flush' : ''}" data-marquee${flush ? ' data-flush' : ''}${light ? ' data-light-surface' : ''}${zoom !== 1 ? ` data-zoom="${zoom}"` : ''}><div class="mq-parallax"><div class="mq-zoom"><div class="mq-mask"><div class="mq-skew"><div class="mq-track"><div class="mq-item"><span>${html}</span><span class="mq-star star-${star}" aria-hidden="true">*</span></div></div></div></div></div></div>${overlay ? `<div class="mq-overlay">${overlay}</div>` : ''}</${tag}>`;
const header = page => {
  const active = id => page === id || (page === 'case' && id === 'work');
  const item = (id, label, color) => `<a class="nav-link" data-nav-item data-nav-color="${color}" style="color:${color}" data-active="${active(id)}" ${page === id ? 'aria-current="page" ' : ''}href="${id}/">${label}</a>`;
  return `<a class="skip" href="#main">${cur('跳到内容', 'Skip to content')}</a><header><nav data-nav-bar class="nav-bar nav-top" aria-label="Primary"><a class="nav-logo" data-nav-item data-nav-color="#35a5d2" style="color:#35a5d2" href="./" aria-label="MILES">${LOGO}</a><div class="lang-switch" role="group" aria-label="Language" data-nav-item data-nav-color="#f1eec0" style="color:#f1eec0"><button type="button" data-lang-btn="en">EN</button><i>/</i><button type="button" data-lang-btn="zh">中</button></div>${item('work', 'work', '#f1eec0')}</nav><nav data-nav-bar class="nav-bar nav-bottom" aria-label="Secondary">${item('about', 'about', '#f1eec0')}${item('studio', 'studio', '#ea4530')}</nav></header>`;
};
const card = (p, Tag = 'h3') => `<a class="card" href="${projectHref(p)}"><div class="card-media"><img src="${p.poster}" alt="${esc(p.title)}" loading="lazy" decoding="async" width="1280" height="720"></div><div class="card-dim"></div><div class="card-grad"></div><div class="card-body">${tr(p.title, p.enTitle, Tag)}${tr(p.tags.join(' / '), p.enTags.join(' / '), 'span', 'card-tag')}</div></a>`;

function featured(p, idx) {
  const images = [{src: p.poster, caption: p.title}, ...p.assets.map((src, j) => ({src, caption: p.captions[j]}))];
  const tiles = Array.from({length: Math.max(6, images.length)}, (_, n) => [images[n % images.length], n]).map(([item, j]) => `<a class="tile" href="${projectHref(p)}${j ? '#assets' : ''}" draggable="false"><img src="${item.src}" alt="${esc(item.caption)}" ${idx === 0 ? 'loading="eager"' : 'loading="lazy"'} decoding="async" draggable="false" width="960" height="1200"></a>`).join('');
  const set = (extra = '') => `<div class="rail-set"${extra}>${tiles}</div>`;
  const hide = html => html.replaceAll('<a class="tile"', '<a tabindex="-1" class="tile"');
  return `<section class="feature" data-feature="${esc(p.slug)}" aria-label="${esc(p.title)}"><div class="feature-sticky"><div class="feature-copy"><div class="feature-tags">${tags(p)}<a class="pill pill-cream feature-full" href="${projectHref(p)}">${tr('完整案例', 'See full case')}&nbsp;↗</a></div><div class="feature-grid"><div><h3><a href="${projectHref(p)}"><strong>${tr(p.title, p.enTitle)}</strong></a></h3><a class="pill pill-redbg feature-mobile" href="${projectHref(p)}">${tr('完整案例', 'See full case')}&nbsp;↗</a></div><p class="feature-year"><b>${esc(p.year)}</b>${p.versions ? tr('3 个版本', '3 versions') : esc(p.duration)} / AI VIDEO</p>${tr(p.description, p.enDescription, 'p', 'feature-desc')}</div></div><div class="rail-wrap"><div class="rail" data-cursor="drag" tabindex="0" aria-label="${esc(p.title)}"><div class="rail-track">${set()}${hide(set(' aria-hidden="true"'))}${hide(set(' aria-hidden="true"'))}</div></div></div></div></section>`;
}
const slot = list => `<span class="paren">(</span><span class="obj-slot" data-swap>${list.map((s, i) => `<span${i ? '' : ' class="on"'}>${s}</span>`).join('')}</span><span class="paren">)</span>`;
const W = (t, c = 'cream') => `<span class="hero-word c-${c}">${t}</span>`;
const O = list => `<span class="hero-word flexed">${slot(list)}</span>`;
function heroTitle() {
  const a = [HEADPHONES, RING, CAMERA], b = [RING, CAMERA, HEADPHONES];
  return `<h1 class="hero-title"><span data-only="en"><span class="line">${W('assets')} ${O(a)} ${W('become', 'red')}</span><span class="line">${W('moving')} ${W('images.', 'blue')}</span><span class="line">${W('every', 'red')} ${W('frame')} ${O(b)} ${W('feels', 'blue')}</span></span><span data-only="zh"><span class="line">${W('资产')} ${O(a)} ${W('变成', 'red')}</span><span class="line">${W('动态')}${W('镜头', 'blue')}</span><span class="line">${W('每一帧', 'red')} ${W('都有')} ${O(b)} ${W('情绪', 'blue')}</span></span></h1>`;
}
function home() {
  const enRules = [['MILES', 'b-fg'], ['AI video creator', 'b-blue'], ['Shenzhen', 'pill-red'], ['character, product and scene assets', 'serif'], ['moving images', 'b-red'], ['editing', 'b-blue'], ['texture, continuity and emotion', 'serif-blue']];
  const zhRules = [['MILES', 'b-fg'], ['AI 视频创作者', 'b-blue'], ['人物、产品和场景资产', 'serif'], ['镜头', 'b-red'], ['剪辑', 'b-blue'], ['每一帧里的情绪', 'serif-blue']];
  const star = '<span class="c-red">*</span> ';
  const strip = `<span class="strip-set">${STRIP.map(t => `<span>${t}</span>`).join('')}</span>`;
  return `<template id="pass-mascot">${MASCOT}</template><template id="site-mark">${LOGO_BLACK}</template><template id="pass-art"><b>miles</b>${MASCOT}<small>AI VIDEO / CREATOR</small></template>
<section class="hero" data-hero><div class="rig" data-rig aria-hidden="true"></div>${heroTitle()}<a class="scroll-hint" href="#intro" aria-label="Scroll"><svg width="30" height="30" viewBox="0 0 24 24" fill="none"><path d="M4 9L12 17L20 9" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></a><p class="version">(2026) — ${esc(D.name)} · ${tr('AI 视频作品集', 'AI video portfolio')}</p></section>
<section class="intro" id="intro" data-intro><div class="intro-sticky"><div class="intro-center"><div class="intro-text">${rich(star + introMarkup(D.intro, introZH), star + introMarkup(D.enIntro, introEN), 'div', 'intro-body intro-expanded', 'data-words="driven"')}${introSkills()}</div></div><div class="intro-strip"><div class="strip-mask"><div class="strip-track">${strip}${strip.replace('<span class="strip-set"', '<span aria-hidden="true" class="strip-set"')}</div></div></div></div></section>
<section id="selected">${marquee('FEATURED WORKS', {size: 'mega', overlay: `<a class="pill pill-redbg shadow" href="work/">${tr('所有作品', 'all works')}&nbsp;↗</a>`, tag: 'div'})}${mainProjects.map(featured).join('')}<div class="all-works"><a class="pill pill-redbg shadow ring-pill" href="work/">${tr('查看全部作品', 'see all works')}&nbsp;↗</a></div></section>
<section class="home-foot"><div class="home-foot-top"><div class="elsewhere"><p class="label-sm">Elsewhere</p><ul><li><a href="mailto:${esc(D.email)}">Mail ↗</a></li><li><a href="resume.pdf">Résumé ↗</a></li><li><a href="work/">Work ↗</a></li></ul></div><div><a class="contact-link" href="about/#contact">${tr('联系页面', 'Contact page')}&nbsp;→</a> <a class="pill pill-blue shadow talk-mobile" href="mailto:${esc(D.email)}">${tr('聊一聊', 'let’s talk')}&nbsp;↗</a></div></div>${marquee(esc(D.email.toUpperCase()), {size: 'mega', star: 'red', flush: true, light: true, overlay: `<a class="pill pill-blue shadow talk-desktop" href="mailto:${esc(D.email)}">${tr('聊一聊', 'let’s talk')}&nbsp;↗</a>`})}</section>`;
}
function work() {
  const filters = [['all', '全部', 'ALL'], ['product', '产品', 'PRODUCT'], ['narrative', '叙事', 'NARRATIVE'], ['visual', '视觉资产', 'VISUAL'], ['reel', '混剪', 'REEL'], ['realistic', '仿真人情感', 'REALISTIC'], ['white-model', '白模', 'WHITE MODEL'], ['mv', 'vibe 视频大赏 · MV 二创', 'VIBE · MV'], ['fantasy', '东方神话', 'MYTHOLOGY'], ['animation', '二维动画', 'AI Animation'], ['liaozhai', '东方志怪', 'Chinese Fantasy Animation']];
  const entries = projects => projects.map(p => `<article class="reveal" data-category="${p.category}" data-search="${esc([p.title, p.enTitle, ...p.tags, ...p.enTags, p.description, p.enDescription].join(' ').toLowerCase())}">${card(p)}</article>`).join('');
  return `<div class="page-pad work-page"><div class="work-title">${marquee('work', {size: 'huge', star: 'red', tag: 'h1'})}</div><div class="work-controls"><label class="search-label"><span class="sr-only">${cur('搜索作品', 'Search projects')}</span><input id="search" type="search" name="search" autocomplete="off" data-lang-attr="placeholder" ${attr('placeholder', '搜索作品', 'Search projects')}></label><button type="button" class="filter-toggle" aria-expanded="false" aria-controls="filters">${tr('筛选', 'FILTERS')} <span data-sign aria-hidden="true">+</span></button></div><div class="filters" id="filters" hidden>${filters.map(([id, zh, en]) => `<button type="button" data-filter="${id}" aria-pressed="${id === 'all'}">${tr(zh, en)}</button>`).join('')}</div><p class="result-count" role="status" aria-live="polite">${mainProjects.length} / ${mainProjects.length}</p><div class="card-grid" data-work-grid>${entries(mainProjects)}</div><p class="empty" hidden>${tr('没有匹配的作品，换个关键词试试。', 'No projects found. Try another search.')}</p>${visualProjects.length ? `<section class="visual-works" data-visual-works aria-labelledby="visual-works-title"><h2 class="label-sm" id="visual-works-title">${tr('视觉资产', 'VISUAL ASSETS')}</h2><div class="card-grid">${entries(visualProjects)}</div></section>` : ''}</div>`;
}
function comparison() {
  return `<div class="case-sec reveal">${tr('从产品资产到动态镜头', 'From asset to moving image.', 'h2')}${tr('同一件戒指：左侧白底资产，右侧成片静帧。拖动分割线，比较颜色、结构与光影。', 'The same ring: a white-background asset on the left, a film still on the right. Drag to compare color, structure and light.', 'p')}</div><div class="comparison reveal"><img src="assets/jewelry-shot-still.jpg" alt="${esc(cur('戒指成片静帧', 'Ring film still'))}"><div class="comparison-overlay"><img src="assets/jewelry-asset-sheet.jpg" alt="${esc(cur('戒指产品资产', 'Ring product asset'))}"></div><div class="comparison-line" aria-hidden="true"><span>↔</span></div><label class="sr-only" for="comparison-range">${cur('拖动比较产品资产与成片', 'Drag to compare')}</label><input id="comparison-range" type="range" min="0" max="100" value="50" name="comparison"><span class="compare-label left">ASSET</span><span class="compare-label right">FILM</span></div>`;
}
const ambient = (video, poster) => `<video muted loop playsinline preload="none" poster="${poster}" data-ambient="${video}" aria-hidden="true"></video>`;

function filmPlayer(p, film) {
  const portrait = p.slug === 'ecommerce' || film.portrait;
  return `<div class="reveal"><video controls playsinline preload="none" poster="${film.poster}"${portrait ? ' class="portrait"' : ''}><source src="${film.video}" type="video/mp4"></video><p class="media-error" hidden>${tr('视频暂时无法播放，可用下方链接单独打开。', 'Playback is unavailable. Use the link below to open the video directly.')}</p></div><a class="pill pill-cream original-link" href="${film.video}">${tr('打开视频', 'OPEN VIDEO')}&nbsp;↗</a>`;
}

function casePage(p) {
  const i = mainProjects.indexOf(p);
  const prev = mainProjects[i - 1], next = i < 0 ? undefined : mainProjects[i + 1];
  const hero = p.video ? ambient(p.video, p.poster) : `<img src="${p.poster}" alt="${esc(p.title)}">`;
  const versions = p.versions && [{...p, id: 'film-horizontal'}, ...p.versions];
  const label = (film, tag = 'span') => tr(film.filmTitle, film.enFilmTitle, tag);
  const film = versions ? `<div class="film-versions" data-film-versions>
<div class="film-tabs" role="tablist" ${attr('aria-label', '视频版本', 'Video versions')} data-lang-attr="aria-label" hidden>${versions.map(f => `<button type="button" role="tab" id="${f.id}-tab" aria-controls="${f.id}" aria-selected="false" tabindex="-1">${label(f)}</button>`).join('')}</div>
${versions.map(f => `<section id="${f.id}" class="film-version" data-film-version aria-labelledby="${f.id}-title"><h2 id="${f.id}-title" class="label-sm">${label(f)}</h2><p class="film-version-meta">${esc(f.filmFormat)} · ${esc(f.filmDuration)}</p>${filmPlayer(p, f)}</section>`).join('')}</div>`
    : p.video ? filmPlayer(p, p) : `<img class="case-still reveal" src="${p.poster}" alt="${esc(p.title)}">`;
  const neighbors = [
    [prev, '上一个项目', 'PREVIOUS PROJECT'],
    [next, '下一个项目', 'NEXT PROJECT'],
  ].filter(([project]) => project);
  return `<article><section class="case-hero" data-hero-preso>${hero}<div class="case-shade"></div><div class="case-title">${tr(p.title, p.enTitle, 'h1')}${p.video ? `<a class="pill pill-cream" href="${projectHref(p)}#film">${tr('播放视频', 'WATCH FILM')}&nbsp;↗</a>` : ''}</div></section>
<section class="case-info"><div class="case-grid"><p class="label-sm">INFO / ${esc(p.year)}</p><div>${rich(esc(p.description), esc(p.enDescription), 'p', 'case-lead', 'data-words="scroll"')}${tags(p)}<dl class="case-meta"><div><dt>${tr('制作范围', 'SCOPE')}</dt><dd>${tr(p.scope, p.enScope)}</dd></div><div><dt>${versions ? tr('画幅 / 版本', 'FORMAT / VERSIONS') : tr('画幅 / 时长', 'FORMAT / LENGTH')}</dt><dd>${esc(p.format)} / ${versions ? tr('3 个版本', '3 versions') : esc(p.duration)}</dd></div></dl></div></div></section>
<section class="case-media" id="film" ${attr('aria-label', p.title, p.enTitle)} data-lang-attr="aria-label">${p.excerptNote ? tr(p.excerptNote, p.enExcerptNote, 'p', 'film-excerpt') : ''}${film}${p.slug === 'jewelry' ? comparison() : ''}<div class="case-sec reveal" id="assets">${`<h2 class="red">ASSETS</h2>`}${tr(p.webOptimized?'成片静帧':'原始视觉资产', p.webOptimized?'Film still':'Original visual assets', 'p')}</div><div class="asset-grid">${p.assets.map((a, j) => `<figure class="reveal"><button type="button" class="zoom-image" data-image="${a}" data-caption="${esc(p.captions[j])}" aria-label="${esc(cur('放大查看', 'Zoom'))}: ${esc(p.captions[j])}"><img src="${a}" alt="${esc(p.captions[j])}" loading="lazy" width="1200" height="900"></button><figcaption>${esc(p.captions[j])}</figcaption></figure>`).join('')}</div></section>
<section class="case-next">${neighbors.length ? `<div class="card-grid">${neighbors.map(([project, zh, en]) => `<div class="reveal">${tr(zh, en, 'span', 'label-sm')}${card(project, 'h2')}</div>`).join('')}</div>` : ''}<div class="back-wrap"><a class="pill pill-cream back-pill" href="work/">← ${tr('所有作品', 'ALL WORK')}</a></div></section></article>`;
}
function about() {
  const enRules = [['MILES', 'b-fg'], ['AI video creator', 'b-blue'], ['Shenzhen', 'pill-red'], ['character, product and scene assets', 'serif'], ['moving images', 'b-red'], ['editing', 'b-blue'], ['texture, continuity and emotion', 'serif-blue']];
  const zhRules = [['MILES', 'b-fg'], ['AI 视频创作者', 'b-blue'], ['深圳', 'pill-red'], ['人物、产品和场景资产', 'serif'], ['动态镜头', 'b-red'], ['后期剪辑', 'b-blue'], ['每一帧里的情绪', 'serif-blue']];
  const zh = '你好，我是 MILES（朱先生），来自深圳的 AI 视频创作者。从人物、产品和场景资产到动态镜头与后期剪辑，关注产品质感、人物连续性和每一帧里的情绪。';
  const en = 'Hi, I’m MILES, an AI video creator from Shenzhen. I work between character, product and scene assets, moving images and editing — with a love for texture, continuity and emotion.';
  const experience = [
    {
      title: ['新媒体运营与视频制作', 'Social media & video production'],
      role: ['深圳 · 抖音 / 微信视频号', 'Shenzhen · Douyin / WeChat Channels'],
      note: ['负责短视频选题、脚本、素材采集、剪辑与发布。制作 AI 短剧时，先确定人物和场景，再逐镜调整提示词，让角色造型和动作在镜头切换时保持连贯。', 'Planned, scripted, edited and published short videos. For AI dramas, I set the characters and scenes before refining each shot to keep appearances and actions consistent across cuts.'],
      date: '2026.05 — 2026.11'
    },
    {
      title: ['AI 视频创作与后期制作', 'AI video production & editing'],
      role: ['杭州 · 自由职业', 'Hangzhou · Freelance'],
      note: ['将脚本拆成分镜，生成角色、场景和动态镜头，完成配音、字幕、特效合成与剪辑。独立搭建和部署作品网站。', 'Turned scripts into storyboards, generated characters, sets and moving shots, then edited the footage with voice-over, captions and effects. Built and deployed a portfolio site.'],
      date: '2025.09 — 2026.04'
    },
    {
      title: ['电商图片批量生成', 'Batch image generation for e-commerce'],
      role: ['工作流设计与搭建 · n8n / Coze', 'Workflow design · n8n / Coze'],
      note: ['为电商团队搭建出图工作流，批量制作商品图和营销海报。同一款商品可以一键切换模特或背景，生成不同场景的宣传素材。', 'Built a workflow that produces product images and promotional posters in batches. The team can swap models or backgrounds in one click to show the same item in different settings.'],
      date: '2026.11'
    },
    {
      title: ['珠宝广告与数字人口播', 'Jewellery ad & virtual presenter video'],
      role: ['AI 视频创作 / 后期剪辑', 'AI video production / Editing'],
      note: ['将白底产品图制作成 15 秒横屏珠宝广告，在暗场中用移动光线呈现祖母绿切面与镶嵌细节。另制作 30 秒竖屏电商视频，将数字人口播与商品特写交替剪辑。', 'Created a 15-second landscape ad from a product photo, using moving light to reveal the emerald’s facets and setting. For a 30-second vertical video, I cut between a virtual presenter and product close-ups.'],
      date: '2026.06'
    },
    {
      title: ['AI 辅助 Web 开发', 'AI-assisted web development'],
      role: ['界面设计 / 网站开发与部署', 'Interface design / Development & deployment'],
      note: ['用 AI 辅助编程，制作英语学习网站、SaaS 网站和个人作品集。在作品集中，将产品原图与成片放在一起，方便对比生成前后的材质与光影。', 'Built an English learning site, a SaaS website and this portfolio with AI-assisted coding. The portfolio pairs source images with finished frames so viewers can compare textures and lighting.'],
      date: 'WEB'
    }
  ];
  const tools = [
    ['脚本与分镜', 'SCRIPTS & STORYBOARDS', 'ChatGPT · Claude'],
    ['视觉生成', 'IMAGE GENERATION', 'Midjourney · Stable Diffusion · ComfyUI'],
    ['视频生成', 'VIDEO GENERATION', 'Seedance · MiniMax · Runway · Pika'],
    ['剪辑与合成', 'EDITING & COMPOSITING', '剪映', 'Jianying'],
    ['工作流自动化', 'WORKFLOW AUTOMATION', 'n8n · Coze'],
    ['网站开发', 'WEB DEVELOPMENT', 'HTML · CSS · 网站部署', 'HTML · CSS · Deployment']
  ];
  return `<div class="page-pad about-page"><div class="about-title">${marquee('about', {size: 'huge', star: 'red', tag: 'h1'})}</div><div class="about-body"><section class="about-lead"><div>${rich(introMarkup(D.intro,introZH), introMarkup(D.enIntro,introEN), 'div', 'about-text about-expanded', 'data-words="scroll"')}<a class="about-cv" href="resume.pdf">${tr('查看完整简历', 'VIEW RÉSUMÉ')}&nbsp;↗</a></div><figure class="about-portrait reveal">${ambient('media/digital-human.mp4', 'assets/poster-digital-human.jpg')}<figcaption>${tr('来自作品《仿真人》', 'FROM THE FILM: REALISTIC CHARACTER')}</figcaption></figure></section>
<section class="about-sec">${tr('工作与项目经历', 'EXPERIENCE & PROJECTS', 'p', 'label-sm')}<div>${experience.map(({title, role, note, date}) => `<article class="about-row reveal"><div>${tr(...title, 'h3')}${tr(...role, 'p')}${tr(...note, 'p', 'note')}</div><span class="date">${esc(date)}</span></article>`).join('')}</div></section>
<section class="about-sec">${tr('精选作品', 'SELECTED WORK', 'p', 'label-sm')}<div>${['jewelry', 'ecommerce', 'showreel'].map(slug => mainProjects.find(p => p.slug === slug)).map(p => `<article class="about-row reveal"><div><h3><a href="${projectHref(p)}">${tr(p.title, p.enTitle)} ↗</a></h3>${tr(p.duration + ' · ' + p.description, p.duration + ' · ' + p.enDescription, 'p', 'note')}</div></article>`).join('')}</div></section>
<section class="about-sec">${tr('工具与技能', 'TOOLSET', 'p', 'label-sm')}<div>${tools.map(([z, e, v, enValue]) => `<article class="about-row reveal">${tr(z, e, 'h3')}${enValue ? tr(v, enValue, 'span', 'date') : `<span class="date">${esc(v)}</span>`}</article>`).join('')}</div></section>
<section class="about-end" id="contact"><div class="about-end-top">${tr('聊一聊', 'Let’s talk', 'h2', 'talk-big')}<div class="talk-side">${tr('AI 视频制作 / 工作流自动化', 'AI video production / Workflow automation', 'p', 'talk-note')}${tr('可长期合作，也可按项目合作', 'Available for long-term or project work', 'p', 'talk-note')}</div></div><div class="about-end-links">${tr('在这里找到我', 'Find me here', 'p', 'label-sm')}<ul><li><a href="mailto:${esc(D.email)}">Mail ↗</a></li><li><a href="resume.pdf">Résumé ↗</a></li><li><a href="work/">Work ↗</a></li></ul></div><a class="about-end-mail" href="mailto:${esc(D.email)}">${esc(D.email)}&nbsp;→</a></section></div></div>`;
}
const bookAssets = D.projects.flatMap(p => p.assets.map((a, i) => ({image: a, caption: p.captions[i], slug: p.slug, title: p.title, enTitle: p.enTitle, category: p.tags[0], enCategory: p.enTags[0]})));
function studio() {
  const data = {cover: 'assets/poster-digital-human.jpg', items: bookAssets};
  const hint = (cls, lines) => `<div class="book-hint ${cls}">${lines}</div>`;
  const right = `<p data-only="en"><b>Flip</b> through my visual notes</p><p data-only="zh"><b>翻开</b>我的视觉笔记</p>`;
  const left = `<p data-only="en"><b>Click</b> the page to turn</p><p data-only="zh"><b>点击</b>页面翻页</p>`;
  return `<div class="page-pad studio-page"><div class="studio-title">${marquee('studio', {size: 'huge', star: 'blue', tag: 'h1'})}</div><div data-book-reveal><div><div class="book-outer"><div class="book-stage" data-book><div class="book-canvas-host" data-book-canvas></div>${hint('book-hint-right', right)}${hint('book-hint-left', left)}<div class="sr-only"><button type="button" id="book-prev" disabled>${cur('上一页', 'Previous page')}</button><button type="button" id="book-next">${cur('下一页', 'Next page')}</button><span id="book-count" role="status" aria-live="polite">0 / 0</span></div></div></div></div></div><script type="application/json" id="book-data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script><div class="book-list">${bookAssets.map(it => `<a class="card reveal" href="work/${it.slug}/"><div class="card-media"><img src="${it.image}" alt="${esc(it.caption)}" loading="lazy" decoding="async" width="1000" height="1000"></div><div class="card-dim"></div><div class="card-grad"></div><div class="card-body">${tr(it.title, it.enTitle, 'h3')}</div></a>`).join('')}</div></div>`;
}
function shell(page, body, route = '', {title, enTitle, description, enDescription, poster} = {}) {
  const depth = route.split('/').filter(Boolean).length, base = depth ? '../'.repeat(depth) : './';
  const fullTitle = title ? `${title} — ${D.name}` : `${D.name} — AI 视频创作`;
  const englishTitle = enTitle ? `${enTitle} — ${D.name}` : `${D.name} — AI Video Portfolio`;
  const summary = description || `${D.name}（${D.owner}）的 AI 视频与视觉作品：二维动画、东方志怪、数字人、珠宝、情感叙事与混剪。`;
  const englishSummary = enDescription || `AI films and visual work by ${D.name}, including 2D animation, Chinese fantasy, digital humans, jewellery, emotional stories and a showreel.`;
  const motionBoot = readFileSync(path.join(root, 'src/motion-boot.js'), 'utf8');
  const motionSettings = `<div class="motion-settings" role="group" aria-label="动态效果 / Motion">${tr('动态效果', 'Motion')}<button type="button" data-motion-choice="system">${tr('跟随系统', 'System')}</button><button type="button" data-motion-choice="full">${tr('开启', 'Full')}</button><button type="button" data-motion-choice="reduce">${tr('减少', 'Reduced')}</button></div>`;
  const boot = `(function(){var d=document.documentElement;try{var l=localStorage.getItem('miles-lang');if(l==='zh'||l==='en'){d.dataset.lang=l;d.lang=l==='zh'?'zh-CN':'en'}if(sessionStorage.getItem('miles-loading')==='1')d.dataset.skipLoader='1';var a=sessionStorage.getItem('miles-arrive');if(a){d.dataset.arrive=a;if(a==='wipe')d.classList.add('wipe-in')}}catch(e){}})();`;
  return `<!doctype html><html lang="${DEFAULT_LANG === 'zh' ? 'zh-CN' : 'en'}" data-lang="${DEFAULT_LANG}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#0a0a0a"><base href="${base}">${tr(fullTitle, englishTitle, 'title')}<meta name="description" ${attr('content', summary, englishSummary)} data-lang-attr="content"><link rel="canonical" href="${origin + route}"><meta property="og:title" ${attr('content', fullTitle, englishTitle)} data-lang-attr="content"><meta property="og:description" ${attr('content', summary, englishSummary)} data-lang-attr="content"><meta property="og:type" content="website"><meta property="og:image" content="${origin + (poster || 'assets/poster-showreel.jpg')}"><meta property="og:url" content="${origin + route}"><link rel="icon" href="favicon.svg" type="image/svg+xml"><link rel="preload" href="fonts/anton.ttf" as="font" type="font/ttf" crossorigin><link rel="stylesheet" href="bundle/site.css?v=works-2"><script>${motionBoot}${boot}</script><noscript><style>.site-loader{display:none}.reveal,.hero-word,.feature-copy{opacity:1!important;filter:none!important;transform:none!important;animation:none!important}</style></noscript><script type="module" src="bundle/main.js?v=works-2"></script></head><body id="top" data-page="${page}"><div class="site-loader" aria-hidden="true">${LOGO}</div><div class="page-wipe" aria-hidden="true"></div><span class="cursor-dot" aria-hidden="true"></span>${header(page)}<main id="main">${body}</main>${motionSettings}<dialog id="lightbox"><button type="button" class="lightbox-close" aria-label="Close">×</button><figure><img alt=""><figcaption></figcaption></figure></dialog></body></html>`;
}
const pages = [
  ['', shell('home', home())],
  ['work/', shell('work', work(), 'work/', {title: '作品', enTitle: 'Work'})],
  ['about/', shell('about', about(), 'about/', {title: '关于', enTitle: 'About'})],
  ['studio/', shell('studio', studio(), 'studio/', {title: '工作室', enTitle: 'Studio'})],
  ...D.projects.map(p => [projectHref(p), shell('case', casePage(p), projectHref(p), p)]),
];
const whiteModel = mainProjects.find(p => p.slug === 'white-model');
const legacyHref = '../white-model/#film-vertical';
const legacyWhiteModel = `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(whiteModel.title)} — ${esc(D.name)}</title><link rel="canonical" href="${origin + projectHref(whiteModel)}"><meta http-equiv="refresh" content="0;url=${legacyHref}"><a href="${legacyHref}">竖屏白模动画 / Portrait White Model</a></html>`;
for (const [route, html] of [...pages, ['work/vibe-awards/', legacyWhiteModel]]) { const dir = path.join(outputRoot, route); mkdirSync(dir, {recursive: true}); writeFileSync(path.join(dir, 'index.html'), html); }


/* ---------- 字体 ---------- */
const nm = path.join(root, 'node_modules');
const fonts = [
  ['@fontsource-variable/hanken-grotesk/files/hanken-grotesk-latin-wght-normal.woff2', 'hanken-grotesk-wght.woff2'],
  ['@fontsource-variable/hanken-grotesk/files/hanken-grotesk-latin-wght-italic.woff2', 'hanken-grotesk-wght-italic.woff2'],
  ['@fontsource-variable/archivo/files/archivo-latin-wght-normal.woff2', 'archivo-wght.woff2'],
  ['@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2', 'instrument-serif-italic.woff2'],
  ['@fontsource-variable/hanken-grotesk/LICENSE', 'hanken-grotesk-OFL.txt'],
  ['@fontsource-variable/archivo/LICENSE', 'archivo-OFL.txt'],
  ['@fontsource/instrument-serif/LICENSE', 'instrument-serif-OFL.txt'],
];
mkdirSync(path.join(outputRoot, 'fonts'), {recursive: true});
for (const [from, to] of fonts) copyFileSync(path.join(nm, from), path.join(outputRoot, 'fonts', to));

/* ---------- 打包 ---------- */
const out = path.join(outputRoot, 'bundle');
// 保留旧版本生成的 chunk，供仍缓存旧入口的浏览器使用。
mkdirSync(out, {recursive: true});
await esbuild.build({entryPoints: [path.join(root, 'src/main.js')], bundle: true, splitting: true, format: 'esm', target: 'es2022', minify: true, outdir: out, chunkNames: 'chunk-[hash]', legalComments: 'none', logLevel: 'warning'});
copyFileSync(path.join(root, 'src/site.css'), path.join(out, 'site.css'));

writeFileSync(path.join(outputRoot, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map(([p]) => `<url><loc>${origin + p}</loc></url>`).join('')}</urlset>\n`);
writeFileSync(path.join(outputRoot, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /admin/\nSitemap: ${origin}sitemap.xml\n`);
writeFileSync(path.join(outputRoot, '404.html'), `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>404 — ${esc(D.name)}</title><body style="background:#0a0a0a;color:#f1eec0;font:20px sans-serif;padding:12vh 8vw"><h1 style="font-size:80px">Lost in a frame.</h1><p>这个画面还不存在。</p><a style="color:#35a5d2" href="${origin}">返回 ${esc(D.name)} 首页 ↗</a></body></html>`);
writeFileSync(path.join(outputRoot, 'favicon.svg'), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#0a0a0a"/><path fill="#35a5d2" d="M10 48V16h8l14 20 14-20h8v32h-9V31L32 49 19 31v17z"/></svg>');
console.log(`Built ${pages.length} pages for ${D.name}. Default language: ${DEFAULT_LANG}. Original media left untouched.`);
