// axios 1.2.2 在 Workers 打包时 http adapter 会被浏览器字段置空，且该版本还没有 fetch adapter。
// 这里用 fetch 实现一个等价 adapter，保持 Node 版两个关键行为：
// 1. 非 2xx 由 validateStatus 决定 resolve / reject（复用 axios 的 settle）
// 2. set-cookie 以数组形式返回，避免 server.js 里的 cookie 处理报错
import { Buffer } from "node:buffer"
import buildURL from "../node_modules/axios/lib/helpers/buildURL.js"
import settle from "../node_modules/axios/lib/core/settle.js"
import AxiosError from "../node_modules/axios/lib/core/AxiosError.js"

export default function fetchAdapter(config) {
  return new Promise((resolve, reject) => {
    const headers = {}
    const rawHeaders =
      config.headers && typeof config.headers.toJSON === "function"
        ? config.headers.toJSON()
        : config.headers || {}
    Object.keys(rawHeaders).forEach((key) => {
      const value = rawHeaders[key]
      if (value !== undefined && value !== null && value !== false) {
        headers[key] = String(value)
      }
    })

    const method = (config.method || "get").toUpperCase()
    const url = buildURL(config.url, config.params, config.paramsSerializer)
    const responseType = config.responseType || "json"

    let body
    if (method !== "GET" && method !== "HEAD" && config.data != null) {
      body =
        config.data instanceof URLSearchParams
          ? config.data.toString()
          : config.data
    }

    const controller = config.timeout ? new AbortController() : null
    const timer = controller
      ? setTimeout(() => controller.abort(), config.timeout)
      : null

    fetch(url, {
      method,
      headers,
      body,
      signal: controller ? controller.signal : undefined,
    })
      .then(async (res) => {
        const resHeaders = {}
        res.headers.forEach((value, key) => {
          resHeaders[key] = value
        })
        if (typeof res.headers.getSetCookie === "function") {
          const cookies = res.headers.getSetCookie()
          if (cookies.length) resHeaders["set-cookie"] = cookies
        } else if (resHeaders["set-cookie"]) {
          resHeaders["set-cookie"] = [resHeaders["set-cookie"]]
        }

        const data =
          responseType === "arraybuffer"
            ? Buffer.from(await res.arrayBuffer())
            : await res.text()

        settle(
          resolve,
          reject,
          {
            data,
            status: res.status,
            statusText: res.statusText,
            headers: resHeaders,
            config,
            request: res,
          }
        )
      })
      .catch((error) => {
        reject(new AxiosError(error.message, "ERR_NETWORK", config, null, null))
      })
      .finally(() => {
        if (timer) clearTimeout(timer)
      })
  })
}