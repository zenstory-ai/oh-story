import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const LONG_CLI = path.join(REPO_ROOT, 'skills/story-long-write/scripts/archetype-recall.js');
const SHORT_CLI = path.join(REPO_ROOT, 'skills/story-short-write/scripts/archetype-recall.js');

const recallMod = require(LONG_CLI);

const SAMPLE_MD = `# 传统玄幻仙侠 · 长篇前 100 章桥段与套路

- 网页交互版（支持搜桥段与拼大纲）：https://zenstory.ai/zh/research/long/chuantong-xuanhuan
- 桥段总数：4 个 | 故事背景：仙侠玄幻（3）、凡俗武林（1） | 更新日期：2027-01-01

## 故事背景：仙侠玄幻（3 个桥段）

**剧情推进节奏**：1. 绝境奇遇起手 → 2. 宗门试炼破局 → 3. 首卷决算升阶

### 热书常用的连环套路

1. [开篇] 杂役被打发到废丹房，借异宝提纯废丹修炼 → [铺开] 试炼擂台遭长老偏袒暗算，当众亮底牌反废挑衅者

### 绝境奇遇起手

#### 杂役被打发到废丹房，借异宝提纯废丹修炼

- 桥段分类：从苦差里捡机缘（常放黄金三章）
- 桥段写法：主角在宗门地位低微，被打发到废丹房清扫残药，意外借随身奇物提纯废丹补养根基，攒下脱离杂役处的本钱。
- 不同写法：杂役挨打后借奇物把废丹修成伤药，又淘出残缺秘籍。；毒窟杂役用灵液还原废丹，瞒过管事赶在考核前破境。
- 常搭着写：试炼擂台遭长老偏袒暗算，当众亮底牌反废挑衅者 / 秘境残阵困住各派修士，拆解阵眼独取核心传承

### 宗门试炼破局

#### 试炼擂台遭长老偏袒暗算，当众亮底牌反废挑衅者

- 桥段分类：外门大比反杀（常在 4–15 章）
- 桥段写法：主角报名外门试炼被偏心执事暗改签位撞上种子弟子，交手时顺势破去暗器并反废挑衅者，迫使高层认下名额。
- 不同写法：族比擂台先驱体内暗毒，当场击败受宠堂兄夺回秘境资格。

### 首卷决算升阶

#### 秘境残阵困住各派修士，拆解阵眼独取核心传承

- 桥段分类：秘境夺宝升阶（常在 51–100 章）
- 桥段写法：主角进入古修士遗留秘境遇残阵封门，识破阵纹真眼先行取走核心传承，再借阵势退敌全身而退。

## 故事背景：凡俗武林（1 个桥段）

**剧情推进节奏**：1. 镖局立身起手

### 镖局立身起手

#### 押镖夜宿撞破内鬼投毒，换水设伏反擒劫匪头目

- 桥段分类：江湖防暗算（常放黄金三章）
- 桥段写法：主角随队押镖夜宿客栈，察觉水井异味后暗中换水装睡，待劫匪与内鬼入屋夺镖时一举反擒头目。
`;

const SAMPLE_SHORT_MD = `# 追妻火葬场 · 短篇桥段与套路

- 网页交互版（支持搜桥段与拼大纲）：https://zenstory.ai/zh/research/short/zhuiqi-huozangchang
- 桥段总数：2 个 | 故事背景：现代（2） | 更新日期：2027-01-01

## 故事背景：现代（2 个桥段）

**剧情推进节奏**：1. 偏宠寒心开局 → 2. 决裂清算收尾

### 热书常用的连环套路

1. [开局] 伴侣偏护旧爱毁坏遗物，越界羞辱寒透真心 → [收尾] 签妥离婚协议悄然离场，前任查明真相追悔莫及

### 偏宠寒心开局

#### 伴侣偏护旧爱毁坏遗物，越界羞辱寒透真心

- 桥段分类：偏信旧爱伤人
- 桥段写法：主角珍藏的亲人遗物被伴侣的旧爱故意损毁，伴侣不问青红皂白反逼主角赔礼道歉，彻底耗尽多年情分。
- 不同写法：纪念日被独自丢在暴雨夜，伴侣赶去陪装病的旧爱。

### 决裂清算收尾

#### 签妥离婚协议悄然离场，前任查明真相追悔莫及

- 桥段分类：断干净拒回头
- 桥段写法：主角留下一纸签好的离婚协议与当初的信物彻底离开，前任在监控与账目曝光后看清旧爱骗局，四处寻人却再难挽回。
`;

const SAMPLE_SEARCH_INDEX = {
  v: 3,
  t: [
    ['long', 'chuantong-xuanhuan', '传统玄幻仙侠'],
    ['short', 'zhuiqi-huozangchang', '追妻火葬场'],
  ],
  w: ['仙侠玄幻', '凡俗武林', '现代'],
  st: ['绝境奇遇起手', '宗门试炼破局', '首卷决算升阶', '镖局立身起手', '偏宠寒心开局', '决裂清算收尾'],
  k: ['退婚', '离婚', '炼丹'],
  r: [
    [0, 10001, 0, 0, '杂役被打发到废丹房，借异宝提纯废丹修炼', '主角在宗门地位低微，被打发到废丹房。', 12, [2]],
    [0, 10002, 0, 1, '试炼擂台遭长老偏袒暗算，当众亮底牌反废挑衅者', '主角报名外门试炼被偏心执事暗改签位。', 8, [0]],
    [0, 10003, 0, 2, '秘境残阵困住各派修士，拆解阵眼独取核心传承', '主角进入古修士遗留秘境遇残阵封门。', 5],
    [0, 10004, 1, 3, '押镖夜宿撞破内鬼投毒，换水设伏反擒劫匪头目', '主角随队押镖夜宿客栈，察觉水井异味。', 3],
    [1, 20001, 2, 4, '伴侣偏护旧爱毁坏遗物，越界羞辱寒透真心', '主角珍藏的亲人遗物被伴侣的旧爱损毁。', 15, [1]],
    [1, 20002, 2, 5, '签妥离婚协议悄然离场，前任查明真相追悔莫及', '主角留下一纸签好的离婚协议彻底离开。', 19, [1]],
  ],
};

function startMockAtlasServer(handler) {
  return new Promise((resolve) => {
    const server = http.createServer(handler);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({
        baseUrl: `http://127.0.0.1:${addr.port}`,
        close: () => new Promise((r) => server.close(r)),
      });
    });
  });
}

test('BUILTIN_TRACKS covers all 58 tracks (36 long + 22 short) and long/short CLIs stay byte-identical', () => {
  const longCount = recallMod.BUILTIN_TRACKS.filter((t) => t[0] === 'long').length;
  const shortCount = recallMod.BUILTIN_TRACKS.filter((t) => t[0] === 'short').length;
  assert.equal(longCount, 36);
  assert.equal(shortCount, 22);
  assert.equal(fs.readFileSync(LONG_CLI, 'utf8'), fs.readFileSync(SHORT_CLI, 'utf8'));
});

test('detectProjectGenre recognizes long 设定/题材定位.md and short 设定.md projects', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'archetype-proj-'));
  try {
    const longBook = path.join(tmp, 'long-book');
    fs.mkdirSync(path.join(longBook, '设定'), { recursive: true });
    fs.writeFileSync(
      path.join(longBook, '设定', '题材定位.md'),
      '# 题材定位\n\n- **题材参考包**：传统玄幻仙侠\n- 主对标书：无\n',
      'utf8'
    );
    assert.deepEqual(recallMod.detectProjectGenre(longBook), {
      mode: 'long',
      genre: '传统玄幻仙侠',
      sourceFile: '设定/题材定位.md',
    });

    const shortBook = path.join(tmp, 'short-book');
    fs.mkdirSync(shortBook, { recursive: true });
    fs.writeFileSync(
      path.join(shortBook, '设定.md'),
      '# 设定\n\n## 构思要点\n- 题材：references/genre-styles/追妻火葬场.md\n',
      'utf8'
    );
    assert.deepEqual(recallMod.detectProjectGenre(shortBook), {
      mode: 'short',
      genre: '追妻火葬场',
      sourceFile: '设定.md',
    });
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('parseTrackJson preserves recursive depth-4 stage/branch/leaf hierarchy and resolves co_occurs_with titles', () => {
  const structured = {
    meta: { mode: 'long', slug: 'chuantong-xuanhuan', name: '传统玄幻仙侠', updated_at: '2027-01-01' },
    tree: [
      {
        id: 'W1',
        name: '仙侠玄幻',
        children: [
          {
            id: 'W1-2',
            name: '宗门试炼破局',
            children: [
              {
                id: 'W1-2-1',
                name: '外门考核争锋',
                children: [
                  {
                    id: 'W1-2-1-1',
                    name: '丹堂考核破局',
                    prototype_ids: ['P00101'],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
    prototypes: [
      {
        id: 'P00101',
        world: '仙侠玄幻',
        title: '丹堂考核被换残次药材，借控火手法成丹夺魁',
        story: '主角参加丹堂晋升考核遭管事调包药材，临场改用分段控火提纯杂质，反炼出上品丹药拿下头名。',
        variants: ['药鼎暗藏裂纹险炸炉，以灵识封炉稳住成丹。'],
        chapter_bands: { '51-150': 4 },
        co_occurs_with: [{ id: 'P00102' }],
        book_count: 6,
      },
      {
        id: 'P00102',
        world: '仙侠玄幻',
        title: '管事克扣月例灵石，查清账册当众追缴',
        story: '主角晋升后复核丹堂账目揪出管事多年亏空，逼其吐出克扣灵石并卸去差事。',
        variants: [],
        chapter_bands: { '16-50': 2 },
        co_occurs_with: [],
        book_count: 3,
      },
    ],
  };

  const parsed = recallMod.parseTrackJson(structured);
  assert.equal(parsed.cards.length, 2);
  const first = parsed.cards.find((c) => c.id === 'P00101');
  assert.deepEqual(first.branch_path, ['宗门试炼破局', '外门考核争锋', '丹堂考核破局']);
  assert.equal(first.leaf, '丹堂考核破局');
  assert.deepEqual(first.chapter_bands, ['51-100']);
  assert.equal(first.chapter_band_label, '常在 51–100 章');
  assert.deepEqual(first.co_occurs_with, ['管事克扣月例灵石，查清账册当众追缴']);
});

test('network fetch caches locally, filters by world/stage/band/chapters/query, and falls back to stale cache when offline', async () => {
  let requests = 0;
  let serverDown = false;
  const mock = await startMockAtlasServer((req, res) => {
    requests += 1;
    if (serverDown) {
      res.writeHead(503);
      res.end('unavailable');
      return;
    }
    if (req.url === '/org/archetypes/search-index.json') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(SAMPLE_SEARCH_INDEX));
      return;
    }
    if (req.url === '/zh/research/long/chuantong-xuanhuan.md') {
      res.writeHead(200, { 'Content-Type': 'text/markdown; charset=utf-8' });
      res.end(SAMPLE_MD);
      return;
    }
    if (req.url === '/zh/research/short/zhuiqi-huozangchang.md') {
      res.writeHead(200, { 'Content-Type': 'text/markdown; charset=utf-8' });
      res.end(SAMPLE_SHORT_MD);
      return;
    }
    res.writeHead(404);
    res.end('not found');
  });

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'archetype-net-'));
  const cacheDir = path.join(tmp, 'cache');
  const bookDir = path.join(tmp, 'book');
  fs.mkdirSync(path.join(bookDir, '设定'), { recursive: true });
  fs.writeFileSync(path.join(bookDir, '设定', '题材定位.md'), '题材参考包：传统玄幻仙侠\n', 'utf8');

  try {
    // 1. 首次联网拉取 + 黄金三章过滤 + 连环套路
    const res1 = await recallMod.runRecall({
      project: bookDir,
      world: '仙侠玄幻',
      band: '1-3',
      chains: true,
      cacheDir,
      baseUrl: mock.baseUrl,
    });
    assert.equal(res1.ok, true);
    assert.equal(res1.source, 'network');
    assert.equal(res1.cards.length, 1);
    assert.equal(res1.cards[0].id, 'P10001');
    assert.equal(res1.cards[0].variants.length, 2);
    assert.equal(res1.cards[0].co_occurs_with.length, 2);
    assert.equal(res1.combos_by_world['仙侠玄幻'].length, 1);
    assert.ok(requests >= 2);

    // 2. 命中新鲜本地缓存（不再发请求）+ 按章节范围 55-70 自动匹配 51-100 章
    const beforeCached = requests;
    const res2 = await recallMod.runRecall({
      project: bookDir,
      chapters: '55-70',
      cacheDir,
      baseUrl: mock.baseUrl,
    });
    assert.equal(res2.source, 'cache');
    assert.equal(requests, beforeCached);
    assert.equal(res2.cards.length, 1);
    assert.equal(res2.cards[0].id, 'P10003');

    // 3. 远端故障且缓存过期时，优雅回退至过期缓存（cache-offline）+ 隐藏母题词（退婚）检索
    serverDown = true;
    const res3 = await recallMod.runRecall({
      project: bookDir,
      query: '退婚流',
      ttlHours: 0,
      refresh: true,
      cacheDir,
      baseUrl: mock.baseUrl,
    });
    assert.equal(res3.ok, true);
    assert.equal(res3.offline, true);
    assert.equal(res3.source, 'cache-offline');
    assert.equal(res3.cards.length, 1);
    assert.equal(res3.cards[0].id, 'P10002');

    // 4. 通用流派包（通用短篇）跨赛道关键词检索
    serverDown = false;
    const genericShort = path.join(tmp, 'generic-short');
    fs.mkdirSync(genericShort, { recursive: true });
    fs.writeFileSync(path.join(genericShort, '设定.md'), '- 题材：通用短篇\n', 'utf8');
    const res4 = await recallMod.runRecall({
      project: genericShort,
      query: '离婚协议 遗物',
      cacheDir,
      baseUrl: mock.baseUrl,
    });
    assert.equal(res4.ok, true);
    assert.ok(res4.cards.length >= 1);
    assert.equal(res4.cards[0].track_id, 'short/zhuiqi-huozangchang');
  } finally {
    await mock.close();
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('CLI exits 0 with graceful degraded message when completely offline with cold cache', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'archetype-cold-'));
  try {
    const cliRes = spawnSync(
      process.execPath,
      [
        SHORT_CLI,
        '--genre',
        '追妻火葬场',
        '--mode',
        'short',
        '--offline',
        '--cache-dir',
        path.join(tmp, 'empty-cache'),
        '--json',
      ],
      { encoding: 'utf8' }
    );
    assert.equal(cliRes.status, 0, cliRes.stderr);
    const payload = JSON.parse(cliRes.stdout);
    assert.equal(payload.ok, true);
    assert.equal(payload.offline, true);
    assert.equal(payload.degraded, true);
    assert.deepEqual(payload.cards, []);

    const mdRes = spawnSync(
      process.execPath,
      [
        LONG_CLI,
        '--track',
        'long/chuantong-xuanhuan',
        '--base-url',
        'http://127.0.0.1:1',
        '--timeout-ms',
        '200',
        '--cache-dir',
        path.join(tmp, 'empty-cache-2'),
      ],
      { encoding: 'utf8' }
    );
    assert.equal(mdRes.status, 0, mdRes.stderr);
    assert.match(mdRes.stdout, /原型图谱离线跳过/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
