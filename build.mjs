// 只内联仓库内的源码和地貌数据，发布物运行时无需其他文件。
import {readFileSync, writeFileSync} from 'node:fs'
const read = name => readFileSync('src/' + name).toString(name.endsWith('.webp')?'base64':'utf8').trim()
const html = read('page.html').replace(/@@([\w.]+)@@/g, (_, name) => read(name))
if (html.includes('@@')) throw Error('Unresolved source')
writeFileSync('index.html', html + '\n')
