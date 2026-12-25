"use strict"

// Cloudflare Workers 打包时 iconv-lite 的 browser 字段会把 ./lib/streams 与 ./lib/extend-node
// 映射成空模块，导致 body-parser 初始化时抛出 require_streams is not a function。
// 这里用 TextDecoder 提供 body-parser / raw-body 实际用到的最小实现。
function normalize(encoding) {
  return String(encoding || "utf-8").toLowerCase()
}

function createTextDecoder(encoding) {
  try {
    return new TextDecoder(normalize(encoding))
  } catch (e) {
    throw new Error("Encoding not recognized: " + encoding)
  }
}

function encodingExists(encoding) {
  try {
    new TextDecoder(normalize(encoding))
    return true
  } catch (e) {
    return false
  }
}

function decode(buffer, encoding) {
  return createTextDecoder(encoding).decode(buffer)
}

function getDecoder(encoding) {
  const decoder = createTextDecoder(encoding)
  return {
    write(chunk) {
      return decoder.decode(chunk, { stream: true })
    },
    end() {
      return decoder.decode()
    },
  }
}

module.exports = {
  encodingExists,
  decode,
  getDecoder,
}