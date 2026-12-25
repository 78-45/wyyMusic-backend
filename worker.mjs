// 必须先于其他模块执行，为 CJS 依赖补齐 __dirname / __filename
import './shims/globals.mjs'
import { httpServerHandler } from 'cloudflare:node'
import axios from 'axios'
import fetchAdapter from './shims/axios-adapter.mjs'
import server from './server.js'
import moduleDefs from './cloud-functions/module-defs.js'

// Workers 里没有 node:http 客户端，用 fetch 版 adapter 替换 axios 默认的 http adapter
axios.defaults.adapter = fetchAdapter

const app = server.consturctServer(moduleDefs)
app.listen(3000)

export default httpServerHandler({ port: 3000 })