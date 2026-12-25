"use strict"

// Workers 没有真实的 HTTP 代理出口，pac 代理只在显式传入 proxy 参数时才会用到。
// 抛出明确错误，避免 pac-resolver → degenerator → vm2 这条依赖链在 Worker 启动时加载失败。
class PacProxyAgent {
  constructor(uri) {
    throw new Error("pac 代理在 Cloudflare Workers 环境中不可用")
  }
}

module.exports = PacProxyAgent