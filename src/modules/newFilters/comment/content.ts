import emojiRegex from 'emoji-regex-xs'
import { escapeRegExp } from 'es-toolkit/string'
import { uniq } from 'es-toolkit/array'

export interface Message {
    message?: string
    members?: { uname: string }[]
    jump_url?: Record<string, { pc_url?: string }>
}

export function replyName(message?: string, parentName?: string) {
    return parentName?.trim() || message?.trim().match(/^回复\s*@([^@\s:]+)\s*:/)?.[1]
}

// 回复对象不算额外 @。按长度降序移除，避免只删掉长用户名的前缀。
export function mentions(content?: Message, reply?: string) {
    return uniq(content?.members?.map((member) => member.uname.trim()) ?? [])
        .filter((name) => name && name !== reply)
        .sort((a, b) => b.length - a.length)
}

const mention = /@[\p{L}\p{M}\p{N}_-]{2,30}(?![\p{L}\p{M}\p{N}_-])/u
const allMentions = new RegExp(mention.source, 'gu')
const emojiPattern = emojiRegex()

export function hasMention(message?: string) {
    // test 使用不带 g 的正则，避免上一条评论留下的 lastIndex 影响下一条。
    return mention.test(message?.trim() ?? '')
}

export function pureMessage(text: string | undefined, reply: string | undefined, names: string[]) {
    let message = (text ?? '').trim()
    if (reply) {
        message = message.replace(new RegExp(String.raw`^回复\s*@${escapeRegExp(reply)}\s*:`), '').trim()
    }
    if (names.length) {
        const re = new RegExp(String.raw`\s*@(?:${names.map(escapeRegExp).join('|')})\s*`, 'g')
        message = message.replace(re, ' ')
    }
    return message.replace(allMentions, ' ').trim()
}

export function emojiOnly(message: string) {
    return (
        !!message &&
        message
            .replace(/(\[[^[\]]+\])+/g, ' ')
            .replace(emojiPattern, ' ')
            .trim() === ''
    )
}
