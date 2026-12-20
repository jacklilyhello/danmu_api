import test from 'node:test';
import assert from 'node:assert/strict';
import { handleUI } from '../../apis/system-api.js';
import { Globals, globals } from '../../configs/globals.js';

test('Lilyemby 管理页面使用自定义标题、站点图标和 Logo，保留新版导航与弹窗操作', async () => {
  Globals.init({});
  const html = await handleUI().text();
  assert.match(html, /<title>Lilyemby弹幕API<\/title>/);
  assert.match(html, /<h1>Lilyemby弹幕API<\/h1>/);
  const logo = html.match(/<div class="logo"><img src="([^"]+)"/)?.[1];
  assert.match(logo, /^https:\/\/photo\.lily\.lat\/file\/[\w-]+\.png$/);
  assert.ok(html.includes(`<link rel="icon" type="image/jpeg" href="${logo}">`));
  assert.ok(html.includes(`<link rel="apple-touch-icon" href="${logo}">`));
  assert.doesNotMatch(html, /<footer\b|<nav class="footer-bar"|LogVar弹幕API/);
  assert.ok(html.includes(`id="current-version">v${globals.version}</span>`));
  for (const section of ['preview', 'logs', 'api', 'push', 'local-danmu', 'request-records', 'env']) {
    assert.ok(html.includes(`switchSection('${section}', event)`), section);
    assert.ok(html.includes(`id="${section}-section"`), section);
  }
  assert.ok(html.includes('id="theme-scheme-toggle"'));
  assert.ok(html.includes('id="interface-detail-footer"'));
});
