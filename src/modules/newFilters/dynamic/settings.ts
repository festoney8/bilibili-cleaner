import { Group } from '@/types/collection'
import { createPanel, FilterKeys, SwitchKey } from '../shared/settings'
import { DynamicRules } from './rules'

export function createDynamicPanel(rules: DynamicRules, refresh: () => void) {
    const panel = createPanel(refresh)
    return {
        init: panel.init,
        uploader(uploader: FilterKeys): Group {
            return {
                name: '动态发布人过滤',
                items: [
                    panel.toggle(uploader, rules.uploader, {
                        name: '启用 动态发布人过滤 (右键单击用户名)',
                    }),
                    panel.editor(uploader, rules.uploader, {
                        name: '编辑 动态发布用户黑名单',
                        editorTitle: '动态发布用户 黑名单',
                        description: ['右键屏蔽的用户会出现在首行'],
                        editorDescription: ['一行一个用户名，保存时自动去重'],
                    }),
                ],
            }
        },
        duration(duration: FilterKeys): Group {
            return {
                name: '动态内视频时长过滤',
                items: [
                    panel.toggle(duration, rules.duration, {
                        name: '启用 时长过滤',
                    }),
                    panel.numeric(duration, (value) => rules.duration.matcher.setParam(value), {
                        name: '设定最低时长（0~300s）',
                        minValue: 0,
                        maxValue: 300,
                        step: 1,
                        defaultValue: 60,
                        disableValue: 0,
                        addonText: '秒',
                    }),
                ],
            }
        },
        title(title: FilterKeys): Group {
            return {
                name: '动态内视频标题过滤',
                items: [
                    panel.toggle(title, rules.title, {
                        name: '启用 视频标题关键词过滤',
                    }),
                    panel.editor(title, rules.title, {
                        name: '编辑 视频标题关键词黑名单',
                        editorTitle: '视频标题关键词 黑名单',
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
                name: '动态内容过滤',
                items: [
                    panel.toggle(content, rules.content, {
                        name: '启用 动态内容关键词过滤',
                        description: ['不覆盖动态内视频标题'],
                    }),
                    panel.editor(content, rules.content, {
                        name: '编辑 动态内容关键词黑名单',
                        editorTitle: '动态内容关键词 黑名单',
                        editorDescription: [
                            '每行一个关键词或正则，不区分大小写、全半角',
                            '请勿使用过于激进的关键词或正则',
                            '正则默认 ius 模式，无需 flag，语法：/abc|\\d+/',
                        ],
                    }),
                ],
            }
        },
        byType(dynVideo: SwitchKey, playback: SwitchKey): Group {
            return {
                name: '按类型过滤',
                items: [
                    panel.toggle(dynVideo, rules.dynVideo, {
                        name: '过滤 动态视频',
                    }),
                    panel.toggle(playback, rules.playback, {
                        name: '过滤 直播回放',
                    }),
                ],
            }
        },
        whitelist(titleWhite: FilterKeys, contentWhite: FilterKeys): Group {
            return {
                name: '白名单 免过滤',
                items: [
                    panel.toggle(titleWhite, rules.titleWhite, {
                        name: '启用 标题关键词白名单',
                    }),
                    panel.editor(titleWhite, rules.titleWhite, {
                        name: '编辑 标题关键词白名单',
                        editorTitle: '标题关键词 白名单',
                        editorDescription: [
                            '每行一个关键词或正则，不区分大小写、全半角',
                            '请勿使用过于激进的关键词或正则',
                            '正则默认 ius 模式，无需 flag，语法：/abc|\\d+/',
                        ],
                    }),
                    panel.toggle(contentWhite, rules.contentWhite, {
                        name: '启用 动态内容关键词白名单',
                        description: ['不覆盖动态内视频标题'],
                    }),
                    panel.editor(contentWhite, rules.contentWhite, {
                        name: '编辑 动态内容关键词白名单',
                        editorTitle: '动态内容关键词 白名单',
                        editorDescription: [
                            '每行一个关键词或正则，不区分大小写、全半角',
                            '请勿使用过于激进的关键词或正则',
                            '正则默认 ius 模式，无需 flag，语法：/abc|\\d+/',
                        ],
                    }),
                ],
            }
        },
    }
}
