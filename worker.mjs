// 必须先于其他模块执行，为 CJS 依赖补齐 __dirname / __filename
import './shims/globals.mjs'
import { httpServerHandler } from 'cloudflare:node'
import axios from 'axios'
import fetchAdapter from './shims/axios-adapter.mjs'
import server from './server.js'
import moduleDefs from './cloud-functions/module-defs.js'

// Workers 里没有 node:http 客户端，用 fetch 版 adapter 替换 axios 默认的 http adapter
axios.defaults.adapter = fetchAdapter

// 统一指定请求网易云时使用的客户端 IP，避免按访客所在地区判定为不可播放
globalThis.__CLIENT_IP_OVERRIDE__ = '116.25.146.177'

const app = server.consturctServer(moduleDefs)

// 根路径没有对应接口，返回一段说明，避免访问首页时看到 Cannot GET /
app.get('/', (req, res) => {
  res.json({
    code: 200,
    msg: 'NeteaseCloudMusicApi 已在 Cloudflare Workers 上运行',
    clientIpOverride: globalThis.__CLIENT_IP_OVERRIDE__ || null,
    examples: [
      '/search/hot',
      '/search?keywords=圣诞结',
      '/playlist/detail?id=3778678',
      '/song/url/v1?id=347230&level=standard',
    ],
  })
})

app.listen(3000)

export default httpServerHandler({ port: 3000 })