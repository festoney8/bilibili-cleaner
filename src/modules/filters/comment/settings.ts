import { Group } from '@/types/collection'
import { createPanel, FilterKeys, SwitchKey, ValueKey } from '../shared/settings'
import { CommentRules } from './rules'
import { clamp } from 'es-toolkit/math'

export function createCommentPanel(rules: CommentRules, refresh: () => void) {
    const panel = createPanel(refresh)
    return {
        init: panel.init,
        username(username: FilterKeys, usernameKeyword: FilterKeys): Group {
            return {
                name: '评论用户过滤',
                items: [
                    panel.toggle(username, rules.username, {
                        name: '启用 评论用户过滤 (右键单击用户名)',
                    }),
                    panel.editor(username, rules.username, {
                        name: '编辑 评论用户黑名单',
                        description: ['本黑名单与UP主黑名单互不影响', '右键屏蔽的用户会出现在首行'],
                        editorTitle: '评论区 用户黑名单',
                        editorDescription: ['每行一个用户名，保存时自动去重'],
                    }),
                    panel.toggle(usernameKeyword, rules.usernameKeyword, {
                        name: '启用 评论用户昵称关键词过滤',
                    }),
                    panel.editor(usernameKeyword, rules.usernameKeyword, {
                        name: '编辑 评论用户昵称关键词黑名单',
                        editorTitle: '评论区 用户黑名单',
                        editorDescription: [
                            '每行一个关键词或正则，不区分大小写、全半角',
                            '请勿使用过于激进的关键词或正则',
                            '正则默认 ius 模式，无需 flag，语法：/abc|\\d+/',
                        ],
                    }),
                ],
            }
        },
        content(content: FilterKeys): Group {
            return {
                name: '评论内容过滤',
                items: [
                    panel.toggle(content, rules.content, {
                        name: '启用 评论关键词过滤',
                    }),
                    panel.editor(content, rules.content, {
                        name: '编辑 评论关键词黑名单',
                        editorTitle: '评论关键词 黑名单',
                        editorDescription: [
                            '每行一个关键词或正则，不区分大小写、全半角',
                            '请勿使用过于激进的关键词或正则',
                            '正则默认 ius 模式，无需 flag，语法：/abc|\\d+/',
                            '支持检测表情包原文，如：[笑哭]',
                            '鼠标划选评论内容并复制，即可得到表情包原文',
                        ],
                    }),
                ],
            }
        },
        byType(
            keys: Record<
                'callBot' | 'bot' | 'isAD' | 'emojiOnly' | 'note' | 'noface' | 'callUserOnly' | 'callUser',
                SwitchKey
            >,
        ): Group {
            return {
                name: '按类型过滤',
                items: [
                    panel.toggle(keys.callBot, rules.callBot, {
                        name: '过滤 召唤AI的评论',
                    }),
                    panel.toggle(keys.bot, rules.bot, {
                        name: '过滤 AI发布的评论',
                    }),
                    panel.toggle(keys.isAD, rules.isAD, {
                        name: '过滤 带货评论',
                    }),
                    panel.toggle(keys.emojiOnly, rules.emojiOnly, {
                        name: '过滤 只有表情的评论',
                    }),
                    panel.toggle(keys.note, rules.note, {
                        name: '过滤 笔记评论',
                    }),
                    panel.toggle(keys.noface, rules.noface, {
                        name: '过滤 默认头像非会员用户评论',
                    }),
                    panel.toggle(keys.callUserOnly, rules.callUserOnly, {
                        name: '过滤 只含 @其他用户 的全部评论',
                    }),
                    panel.toggle(keys.callUser, rules.callUser, {
                        name: '过滤 包含 @其他用户 的全部评论',
                    }),
                ],
            }
        },
        level(level: FilterKeys): Group {
            return {
                name: '等级过滤',
                items: [
                    panel.toggle(level, rules.level, {
                        name: '启用 用户等级过滤',
                    }),
                    panel.numeric(level, (value) => rules.level.matcher.setParam(value), {
                        name: '设定最低等级 (0~6)',
                        minValue: 0,
                        maxValue: 6,
                        step: 1,
                        defaultValue: 0,
                        disableValue: 0,
                    }),
                ],
            }
        },
        chain(chain: FilterKeys): Group {
            return {
                name: '链式过滤',
                items: [
                    panel.toggle(chain, rules.chain, {
                        name: '启用 链式过滤（实验功能）',
                        description: ['连坐机制，回复评论一并被过滤', '只对二级评论生效', '轻微影响过滤性能'],
                    }),
                    panel.numeric(
                        chain,
                        (value) => {
                            rules.chain.level = typeof value === 'number' ? clamp(value, 0, 10) : 1
                        },
                        {
                            name: '设定 连坐层级 (0~10)',
                            minValue: 0,
                            maxValue: 10,
                            step: 1,
                            defaultValue: 1,
                            disableValue: 0,
                        },
                        1,
                    ),
                ],
            }
        },
        whitelist(
            keys: Record<'root' | 'sub' | 'isUp' | 'isPin' | 'noteWhite' | 'isLink', SwitchKey> &
                Record<'like' | 'rcount', ValueKey>,
        ): Group {
            return {
                name: '白名单 免过滤',
                items: [
                    panel.toggle(keys.root, rules.root, {
                        name: '一级评论(主评论) 免过滤',
                    }),
                    panel.toggle(keys.sub, rules.sub, {
                        name: '二级评论(回复) 免过滤',
                    }),
                    panel.toggle(keys.isUp, rules.isUp, {
                        name: 'UP主的评论 免过滤',
                    }),
                    panel.toggle(keys.isPin, rules.isPin, {
                        name: '置顶评论 免过滤',
                    }),
                    panel.toggle(keys.noteWhite, rules.noteWhite, {
                        name: '笔记/图片评论 免过滤',
                    }),
                    panel.toggle(keys.isLink, rules.isLink, {
                        name: '含超链接的评论 免过滤',
                    }),
                    panel.numeric(
                        keys.like,
                        (value) => {
                            rules.like.enabled = typeof value === 'number' && value >= 0
                            if (rules.like.enabled) rules.like.matcher.setParam(value)
                        },
                        {
                            name: '高赞评论 免过滤 (-1禁用)',
                            minValue: -1,
                            maxValue: 1000,
                            step: 1,
                            defaultValue: -1,
                            disableValue: -1,
                            addonText: '个',
                        },
                        -1,
                        () => {
                            rules.like.enabled = false
                        },
                    ),
                    panel.numeric(
                        keys.rcount,
                        (value) => {
                            rules.rcount.enabled = typeof value === 'number' && value >= 0
                            if (rules.rcount.enabled) rules.rcount.matcher.setParam(value)
                        },
                        {
                            name: '高回复评论 免过滤 (-1禁用)',
                            minValue: -1,
                            maxValue: 100,
                            step: 1,
                            defaultValue: -1,
                            disableValue: -1,
                            addonText: '条',
                        },
                        -1,
                        () => {
                            rules.rcount.enabled = false
                        },
                    ),
                ],
            }
        },
    }
}
