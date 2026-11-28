/**
 * 身份常量：插件 id、API 前缀、数据根目录名、UI 入口（Leber 先天性黑矇 · 小明眸宝 LcaPal · R3 #43）。
 * `PLUGIN_ID` 必须与 cordis.patch.yml 的 insert id 一致（lca-main）。
 * `API_PREFIX` 必须为包名 slug（lca-workbench）子串，保证路由同源不碰撞。
 */
export const PLUGIN_ID = 'lca-main'
export const PACKAGE_NAME = '@xyb-community/lca-workbench'
export const API_PREFIX = 'lca'
export const HOME_DIR = 'lca'
export const DB_FILE = 'lca_workbench.sqlite'
export const UI_ENTRY = 'index.html'
export const DEV_PORT = 7843
