import { Globals } from './globals.js';

// 只从部署环境读取。不要经由 Envs.get 注册到配置预览、导出或请求详情。
export function sourceSecret(name) {
  const value = Globals.env?.[name] ?? globalThis.process?.env?.[name];
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error(`弹幕源未配置 ${name}`);
  }
  return value;
}
