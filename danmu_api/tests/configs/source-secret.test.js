import test from 'node:test';
import assert from 'node:assert/strict';
import { Globals } from '../../configs/globals.js';
import { sourceSecret } from '../../configs/source-secret.js';
import { handleConfig } from '../../apis/system-api.js';
import { CloudflareHandler } from '../../configs/handlers/cloudflare-handler.js';

test('部署端的源参数不进入普通配置或管理员配置导出', async () => {
  const marker = 'test-only-source-value';
  Globals.init({ ADMIN_TOKEN: 'test-admin', LANERC_API_KEY: marker });
  assert.equal(sourceSecret('LANERC_API_KEY'), marker);
  for (const admin of [false, true]) {
    Globals.currentToken = admin ? Globals.adminToken : '';
    const body = await handleConfig(admin).text();
    assert.ok(!body.includes(marker));
    assert.ok(!body.includes('LANERC_API_KEY'));
  }
  Globals.init({ LANERC_API_KEY: '' });
  assert.throws(() => sourceSecret('LANERC_API_KEY'), /未配置 LANERC_API_KEY/);
});

test('编辑普通绑定时保留 Cloudflare Secret，禁止将其改成明文', () => {
  const handler = new CloudflareHandler();
  const secret = { type: 'secret_text', name: 'LANERC_API_KEY' };
  const bindings = handler._setEnv([secret], 'LOG_LEVEL', 'warn');
  assert.deepEqual(bindings, [
    { type: 'inherit', name: secret.name },
    { type: 'plain_text', name: 'LOG_LEVEL', text: 'warn' }
  ]);
  assert.throws(() => handler._setEnv([secret], secret.name, 'test'), /Secret/);
  assert.throws(() => handler._setEnv([secret], secret.name, null), /Secret/);
});
