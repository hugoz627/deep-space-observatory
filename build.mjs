// 构建时只拼入工程内的源码，发布文件不读取任何外部资源。
import {readFileSync, writeFileSync} from 'node:fs'
const read = name => readFileSync('src/' + name, 'utf8').trim()
const html = read('page.html').replace(/@@([\w.]+)@@/g, (_, name) => read(name))
if (html.includes('@@')) throw Error('Unresolved source')
writeFileSync('index.html', html + '\n')
