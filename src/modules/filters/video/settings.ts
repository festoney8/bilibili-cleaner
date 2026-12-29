import { Group } from '@/types/collection'
import { createPanel, FilterKeys, SwitchKey } from '../shared/settings'
import { VideoRules } from './rules'

export function createVideoPanel(rules: VideoRules, refresh: () => void) {
    const panel = createPanel(refresh)
    return {
        init: panel.init,
        duration(duration: FilterKeys): Group {
            return {
                name: '时长过滤',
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
        uploader(uploader: FilterKeys, uploaderKeyword: FilterKeys): Group {
            return {
                name: 'UP主过滤',
                items: [
                    panel.toggle(uploader, rules.uploader, {
                        name: '启用 UP主过滤 (右键单击UP主)',
                        defaultEnable: true,
                    }),
                    panel.editor(uploader, rules.uploader, {
                        name: '编辑 UP主黑名单',
                        description: ['右键屏蔽的UP主会出现在首行'],
                        editorTitle: 'UP主 黑名单',
                        editorDescription: ['每行一个UP主昵称，保存时自动去重'],
                    }),
                    panel.toggle(uploaderKeyword, rules.uploaderKeyword, {
                        name: '启用 UP主昵称关键词过滤',
                    }),
                    panel.editor(uploaderKeyword, rules.uploaderKeyword, {
                        name: '编辑 UP主昵称关键词黑名单',
                        editorTitle: 'UP主昵称关键词 黑名单',
                        editorDescription: [
                            '每行一个关键词或正则，不区分大小写、全半角',
                            '请勿使用过于激进的关键词或正则',
                            '正则默认 ius 模式，无需 flag，语法：/abc|\\d+/',
                        ],
                    }),
                ],
            }
        },
        title(title: FilterKeys): Group {
            return {
                name: '标题关键词过滤',
                items: [
                    panel.toggle(title, rules.title, {
                        name: '启用 标题关键词过滤',
                    }),
                    panel.editor(title, rules.title, {
                        name: '编辑 标题关键词黑名单',
                        editorTitle: '标题关键词 黑名单',
                        editorDescription: [
                            '每行一个关键词或正则，不区分大小写、全半角',
                            '请勿使用过于激进的关键词或正则',
                            '正则默认 ius 模式，无需 flag，语法：/abc|\\d+/',
                        ],
                    }),
                ],
            }
        },
        bvid(bvid: FilterKeys): Group {
            return {
                name: 'BV号过滤',
                items: [
                    panel.toggle(bvid, rules.bvid, {
                        name: '启用 BV号过滤 (右键单击标题)',
                    }),
                    panel.editor(bvid, rules.bvid, {
                        name: '编辑 BV号黑名单',
                        description: ['右键屏蔽的BV号会出现在首行'],
                        editorTitle: 'BV号 黑名单',
                        editorDescription: ['每行一个BV号，保存时自动去重'],
                    }),
                ],
            }
        },
        pubdate(pubdate: FilterKeys): Group {
            return {
                name: '发布日期过滤',
                fold: true,
                items: [
                    panel.toggle(pubdate, rules.pubdate, {
                        name: '启用 发布日期过滤',
                    }),
                    panel.numeric(pubdate, (value) => rules.pubdate.matcher.setParam(value), {
                        name: '视频发布日 距今不超过',
                        minValue: 0,
                        maxValue: 500,
                        step: 1,
                        defaultValue: 60,
                        disableValue: 0,
                        addonText: '天',
                    }),
                ],
            }
        },
        views(views: FilterKeys): Group {
            return {
                name: '播放量过滤',
                fold: true,
                items: [
                    panel.toggle(views, rules.views, {
                        name: '启用 播放量过滤',
                        description: ['不推荐启用', '会导致刚发布的优质视频被过滤'],
                    }),
                    panel.numeric(views, (value) => rules.views.matcher.setParam(value), {
                        name: '设定最低播放量（0~10万）',
                        minValue: 0,
                        maxValue: 100000,
                        step: 1,
                        defaultValue: 0,
                        disableValue: 0,
                        addonText: '次',
                    }),
                ],
            }
        },
        whitelist(titleWhite: FilterKeys, uploaderWhite?: FilterKeys, isFollow?: SwitchKey): Group {
            return {
                name: '白名单 免过滤',
                items: [
                    ...(isFollow
                        ? [
                              panel.toggle(isFollow, rules.isFollow, {
                                  name: '标有 [已关注] 的视频免过滤',
                                  defaultEnable: true,
                              }),
                          ]
                        : []),
                    ...(uploaderWhite
                        ? [
                              panel.toggle(uploaderWhite, rules.uploaderWhite, {
                                  name: '启用 UP主白名单 (右键单击UP主)',
                                  defaultEnable: true,
                              }),
                              panel.editor(uploaderWhite, rules.uploaderWhite, {
                                  name: '编辑 UP主白名单',
                                  editorTitle: 'UP主 白名单',
                                  editorDescription: ['每行一个UP主昵称，保存时自动去重'],
                              }),
                          ]
                        : []),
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
                ],
            }
        },
        quality(dimension: SwitchKey, quality: FilterKeys): Group {
            return {
                name: '视频质量过滤',
                items: [
                    panel.toggle(dimension, rules.dimension, {
                        name: '启用 竖屏视频过滤',
                        defaultEnable: true,
                    }),
                    panel.toggle(quality, rules.quality, {
                        name: '启用 劣质视频过滤',
                    }),
                    panel.numeric(quality, (value) => rules.quality.matcher.setParam(value), {
                        name: '劣质视频过滤百分比 (0~80%)',
                        minValue: 0,
                        maxValue: 80,
                        step: 0.1,
                        defaultValue: 25,
                        disableValue: 0,
                        addonText: '%',
                    }),
                ],
            }
        },
        relativity(relativity: FilterKeys, onChange: (enabled: boolean) => void): Group {
            return {
                name: '搜索结果相关性过滤',
                items: [
                    panel.toggle(
                        relativity,
                        rules.relativity,
                        {
                            name: '启用 相关性过滤（实验功能）',
                            description: [
                                '不稳定功能，刷新生效',
                                '保留搜索命中项，未命中时按相似度筛查',
                                '有遗漏或误伤，有可能过滤整页视频',
                                '页码 >=2 时刷新网页会失效',
                            ],
                            defaultEnable: false,
                        },
                        onChange,
                    ),
                    panel.numeric(
                        relativity,
                        (value) => rules.relativity.matcher.setParam(value),
                        {
                            name: '相关度阈值百分比',
                            description: ['非线性，15% 能过滤掉多数不相关视频'],
                            minValue: 0,
                            maxValue: 100,
                            step: 1,
                            defaultValue: 15,
                            disableValue: -1,
                            addonText: '%',
                        },
                        15,
                    ),
                ],
            }
        },
        related(related: SwitchKey): Group {
            return {
                name: '其他过滤',
                items: [
                    panel.toggle(related, rules.related, {
                        name: '启用 接下来播放过滤',
                        description: [
                            '过滤接下来播放、视频结束推荐',
                            '非实时过滤，不支持右键',
                            '实验功能，刷新生效，可能崩溃',
                        ],
                    }),
                ],
            }
        },
    }
}
