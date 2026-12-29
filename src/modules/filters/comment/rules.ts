import { bots } from './bots'
import { defineRule } from '../core/rules'
import { BooleanMatcher } from '../core/matchers/boolean'
import { KeywordMatcher } from '../core/matchers/keyword'
import { NumberMaxMatcher } from '../core/matchers/numberMax'
import { NumberMinMatcher } from '../core/matchers/numberMin'
import { StringMatcher } from '../core/matchers/string'
import { Comment } from './types'

const rule = defineRule<Comment>()

export function createCommentRules() {
    return {
        username: rule('username', new StringMatcher()),
        usernameKeyword: rule('username', new KeywordMatcher()),
        content: rule('content', new KeywordMatcher()),
        isAD: rule('content', new KeywordMatcher()),
        level: rule('level', new NumberMinMatcher()),
        noface: rule('noface', new BooleanMatcher()),
        bot: rule('username', new StringMatcher()),
        callBot: rule('callBot', new BooleanMatcher()),
        callUser: rule('callUser', new BooleanMatcher()),
        callUserOnly: rule('callUserOnly', new BooleanMatcher()),
        emojiOnly: rule('emojiOnly', new BooleanMatcher()),
        note: rule('isNote', new BooleanMatcher()),
        isUp: rule('isUp', new BooleanMatcher()),
        isPin: rule('isPin', new BooleanMatcher()),
        noteWhite: rule('isNote', new BooleanMatcher()),
        isLink: rule('isLink', new BooleanMatcher()),
        isMe: rule('isMe', new BooleanMatcher()),
        like: rule('like', new NumberMaxMatcher()),
        rcount: rule('rcount', new NumberMaxMatcher()),
        root: { enabled: false },
        sub: { enabled: false },
        chain: { enabled: false, level: 1 },
    }
}

export type CommentRules = ReturnType<typeof createCommentRules>

// 两级共享开关和名单，机器人在主评中属于强黑，在回复中可以被白名单豁免。
export function commentRuleSets(r: CommentRules) {
    const black = [
        r.username,
        r.usernameKeyword,
        r.content,
        r.level,
        r.noface,
        r.callBot,
        r.callUser,
        r.callUserOnly,
        r.emojiOnly,
    ]
    const white = [r.isUp, r.isLink, r.isMe, r.like]
    return {
        root: {
            black: [...black, r.note],
            white: [...white, r.isPin, r.noteWhite, r.rcount],
            forceBlack: [r.isAD, r.bot],
        },
        reply: { black: [...black, r.bot], white, forceBlack: [r.isAD] },
    }
}

export function initBuiltins(r: CommentRules) {
    r.isMe.enabled = true
    r.bot.matcher.setParam(bots)
    r.isAD.matcher.setParam([`/(bili2233\\.cn|b23\\.tv)\\/(mall-|cm-)|领券|gaoneng\\.bilibili\\.com/`])
}
