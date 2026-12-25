// Workers 运行时没有真实文件系统路径，为 CJS 依赖中的 __dirname / __filename 提供兜底值。
// 必须在其他模块之前执行，因此放在入口的第一个 import。
globalThis.__dirname = "/"
globalThis.__filename = "/worker.mjs"

export {}