import config from '@/config'
import ShadowInstance from '@/utils/shadow'
import { createFilter, Mode, Selectors } from '../../core/filter'
import { botsSet } from '../bots'
import { filterChain } from '../chain'
import { emojiOnly, hasMention, mentions, Message, pureMessage, replyName } from '../content'
import { createMenu } from '../contextMenu'
import { commentRuleSets, createCommentRules, initBuiltins } from '../rules'
import { createCommentPanel } from '../settings'
import { Comment } from '../types'

const keys = {
    username: { statusKey: 'video-comment-username-filter-status', valueKey: 'global-comment-username-filter-value' },
    usernameKeyword: {
        statusKey: 'video-comment-username-keyword-filter-status',
        valueKey: 'global-comment-username-keyword-filter-value',
    },
    content: { statusKey: 'video-comment-content-filter-status', valueKey: 'global-comment-content-filter-value' },
    level: { statusKey: 'video-comment-level-filter-status', valueKey: 'global-comment-level-filter-value' },
    noface: { statusKey: 'video-comment-noface-filter-status' },
    bot: { statusKey: 'video-comment-bot-filter-status' },
    callBot: { statusKey: 'video-comment-call-bot-filter-status' },
    callUser: { statusKey: 'video-comment-call-user-filter-status' },
    callUserOnly: { statusKey: 'video-comment-call-user-only-filter-status' },
    isAD: { statusKey: 'video-comment-ad-filter-status' },
    emojiOnly: { statusKey: 'video-comment-emoji-only-filter-status' },
    note: { statusKey: 'video-comment-note-filter-status' },
    chain: { statusKey: 'video-comment-chain-filter-status', valueKey: 'video-comment-chain-level-value' },
    root: { statusKey: 'video-comment-root-whitelist-status' },
    sub: { statusKey: 'video-comment-sub-whitelist-status' },
    isUp: { statusKey: 'video-comment-uploader-whitelist-status' },
    isPin: { statusKey: 'video-comment-pinned-whitelist-status' },
    noteWhite: { statusKey: 'video-comment-note-whitelist-status' },
    isLink: { statusKey: 'video-comment-link-whitelist-status' },
    like: { valueKey: 'video-comment-like-whitelist-value' },
    rcount: { valueKey: 'video-comment-rcount-whitelist-value' },
}

interface CommentHost extends HTMLElement {
    __user?: { uname?: string }
    __upMid?: number
    __data?: {
        parent_reply_member?: { name?: string }
        member?: {
            uname?: string
            avatar?: string
            vip?: { vipStatus?: number }
            level_info?: { current_level?: number }
        }
        content?: Message
        root?: number
        mid?: number
        like?: number
        rcount?: number
        reply_control?: { is_up_top?: boolean; is_note_v2?: boolean }
        rpid_str?: string
        parent_str?: string
    }
}
const data = (host: CommentHost) => host.__data
const reply = (host: CommentHost) => replyName(data(host)?.content?.message, data(host)?.parent_reply_member?.name)
const selectors: Selectors<Comment> = {
    username: (el) => data(el)?.member?.uname?.trim(),
    mentioned: (el) => mentions(data(el)?.content, reply(el)),
    content: (el, read) => {
        const names = read('mentioned')
        if (!names) return undefined
        return pureMessage(data(el)?.content?.message, reply(el), names)
    },
    noface: (el) => {
        const member = data(el)?.member
        return member?.avatar?.endsWith('noface.jpg') && member.vip?.vipStatus === 0
    },
    callBot: (_, read) => read('mentioned')?.some((name) => botsSet.has(name)),
    callUser: (el, read) =>
        !!read('mentioned')?.length || (data(el)?.root === 0 && hasMention(data(el)?.content?.message)),
    callUserOnly: (_, read) => !!read('mentioned')?.length && read('content') === '',
    level: (el) => data(el)?.member?.level_info?.current_level,
    emojiOnly: (_, read) => emojiOnly(read('content') ?? ''),
    isUp: (el: CommentHost) => typeof data(el)?.mid === 'number' && data(el)?.mid === el.__upMid,
    isLink: (el) =>
        Object.values(data(el)?.content?.jump_url ?? {}).some((link) => !link?.pc_url?.includes('search.bilibili.com')),
    isMe: (el: CommentHost, read) => {
        const me = el.__user?.uname
        return !!me && (data(el)?.member?.uname === me || !!read('mentioned')?.includes(me))
    },
    like: (el) => data(el)?.like,
}

function hosts(tag: string, mode: Mode) {
    const roots = ShadowInstance.shadowStore.get(tag)
    if (!roots) return []
    const elements: HTMLElement[] = []
    for (const { host } of roots) {
        if (mode === 'full' || !host.hasAttribute(config.filterVisitSign)) elements.push(host as HTMLElement)
    }
    return elements
}

const rules = createCommentRules()
const sets = commentRuleSets(rules)
const checkRoot = createFilter<Comment>({
    name: 'CommentFilterCommon rootComments',
    rules: sets.root,
    hideMode: 'style',
    bypass: () => rules.root.enabled,
    collect: (mode) => hosts('BILI-COMMENT-THREAD-RENDERER', mode),
    selectors: {
        ...selectors,
        rcount: (el) => data(el)?.rcount,
        isPin: (el) => !!data(el)?.reply_control?.is_up_top,
        isNote: (el) => !!data(el)?.reply_control?.is_note_v2,
    },
})
const checkReplies = createFilter<Comment>({
    name: 'CommentFilterCommon subComments',
    rules: sets.reply,
    hideMode: 'style',
    markVisited: false,
    bypass: () => rules.sub.enabled,
    runWithoutBlack: () => rules.chain.enabled,
    collect: () => hosts('BILI-COMMENT-REPLY-RENDERER', 'full'),
    selectors: { ...selectors, rpid: (el) => data(el)?.rpid_str, parent: (el) => data(el)?.parent_str },
    afterMatch(rows, exempt) {
        if (rules.chain.enabled) filterChain(rows, rules.chain.level, exempt)
    },
})

function refresh() {
    checkRoot()
    checkReplies()
}

const panel = createCommentPanel(rules, refresh)
export const commentFilterCommonGroups = [
    panel.username(keys.username, keys.usernameKeyword),
    panel.content(keys.content),
    panel.byType(keys),
    panel.level(keys.level),
    panel.chain(keys.chain),
    panel.whitelist(keys),
]
export const commentFilterCommonHandler = createMenu(rules, keys, refresh)
export function commentFilterCommonEntry() {
    panel.init()
    initBuiltins(rules)
    const options = { childList: true, subtree: true }
    ShadowInstance.addShadowObserver('BILI-COMMENTS', new MutationObserver(() => checkRoot('incr')), options)
    ShadowInstance.addShadowObserver(
        'BILI-COMMENT-REPLIES-RENDERER',
        new MutationObserver(() => checkReplies()),
        options,
    )
}
