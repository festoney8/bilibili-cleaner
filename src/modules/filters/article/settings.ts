import { Group } from '@/types/collection'
import { createPanel, FilterKeys } from '../shared/settings'
import { ArticleRules } from './rules'

export function createArticlePanel(rules: ArticleRules, refresh: () => void) {
    const panel = createPanel(refresh)
    return {
        init: panel.init,
        author(author: FilterKeys, authorKeyword: FilterKeys): Group {
            return {
                name: '专栏作者过滤',
                items: [
                    panel.toggle(author, rules.author, {
                        name: '启用 专栏作者过滤 (右键单击专栏作者)',
                        defaultEnable: true,
                    }),
                    panel.editor(author, rules.author, {
                        name: '编辑 专栏作者黑名单',
                        description: ['右键屏蔽的专栏作者会出现在首行'],
                        editorTitle: '专栏作者 黑名单',
                        editorDescription: ['每行一个专栏作者昵称，保存时自动去重'],
                    }),
                    panel.toggle(authorKeyword, rules.authorKeyword, {
                        name: '启用 专栏作者昵称关键词过滤',
                    }),
                    panel.editor(authorKeyword, rules.authorKeyword, {
                        name: '编辑 专栏作者昵称关键词黑名单',
                        editorTitle: '专栏作者昵称关键词 黑名单',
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
                name: '专栏标题关键词过滤',
                items: [
                    panel.toggle(title, rules.title, {
                        name: '启用 专栏标题关键词过滤',
                    }),
                    panel.editor(title, rules.title, {
                        name: '编辑 专栏标题关键词黑名单',
                        editorTitle: '专栏标题关键词 黑名单',
                        editorDescription: [
                            '每行一个关键词或正则，不区分大小写、全半角',
                            '请勿使用过于激进的关键词或正则',
                            '正则默认 ius 模式，无需 flag，语法：/abc|\\d+/',
                        ],
                    }),
                ],
            }
        },
        whitelist(authorWhite: FilterKeys, titleWhite: FilterKeys): Group {
            return {
                name: '白名单 免过滤',
                items: [
                    panel.toggle(authorWhite, rules.authorWhite, {
                        name: '启用 专栏作者白名单 (右键单击专栏作者)',
                        defaultEnable: true,
                    }),
                    panel.editor(authorWhite, rules.authorWhite, {
                        name: '编辑 专栏作者白名单',
                        editorTitle: '专栏作者 白名单',
                        editorDescription: ['每行一个专栏作者昵称，保存时自动去重'],
                    }),
                    panel.toggle(titleWhite, rules.titleWhite, {
                        name: '启用 专栏标题关键词白名单',
                    }),
                    panel.editor(titleWhite, rules.titleWhite, {
                        name: '编辑 专栏标题关键词白名单',
                        editorTitle: '专栏标题关键词 白名单',
                        editorDescription: [
                            '每行一个关键词或正则，不区分大小写、全半角',
                            '正则默认 ius 模式，无需 flag，语法：/abc|\\d+/',
                        ],
                    }),
                ],
            }
        },
    }
}
