import { language, t } from './i18n'
import { showNotice } from './stores/notice'
import { GM_registerMenuCommand, GM_unregisterMenuCommand } from '$'
import { createPinia } from 'pinia'
import { createApp, watch } from 'vue'
import App from './App.vue'
import { loadModules } from './modules'
import { toggleDarkMode } from './modules/rules/common/groups/theme'
import {
    useArticleFilterPanelStore,
    useCommentFilterPanelStore,
    useDynamicFilterPanelStore,
    useRulePanelStore,
    useSideBtnStore,
    useVideoFilterPanelStore,
} from './stores/view'
import css from './style.css?style'
import { waitForBody } from './utils/init'
import { logger } from '@src/utils/logger'
import { isPageLive } from './utils/pageType'
import { settingsOpen } from './utils/settings'
import { migrate } from './utils/storage'

// 首页重定向，避免过滤视频失效
// Redirect the home page so video filtering works.
const redirect = () => {
    if (
        location.host === 'www.bilibili.com' &&
        location.pathname === '/index.html'
    ) {
        window.location.replace('https://www.bilibili.com/')
    }
}

const main = () => {
    // 创建插件面板用shadowDOM节点
    // Create the shadow DOM host for the extension panels.
    const wrap = document.createElement('div')
    wrap.id = 'bili-cleaner'
    const root = wrap.attachShadow({ mode: 'open' })
    root.append(css)
    waitForBody().then(() => document.body.appendChild(wrap))

    // 创建插件面板
    // Create the extension panel.
    const app = createApp(App as any)
    app.config.errorHandler = (err, vm, info) => {
        logger.error('Vue:', err)
        logger.error('Component:', vm)
        logger.error('Info:', info)
    }

    const pinia = createPinia()
    app.use(pinia)

    app.mount(
        (() => {
            const node = document.createElement('div')
            root.appendChild(node)
            return node
        })(),
    )
}

const menu = () => {
    // skip live page iframe
    if (isPageLive() && self !== top) {
        return
    }
    const ruleStore = useRulePanelStore()
    const videoStore = useVideoFilterPanelStore()
    const commentStore = useCommentFilterPanelStore()
    const dynamicStore = useDynamicFilterPanelStore()
    const articleStore = useArticleFilterPanelStore()
    const sideBtnStore = useSideBtnStore()

    watch(
        language,
        (_value, _previous, onCleanup) => {
            const ids: (string | number)[] = []
            const register = (label: string, action: () => void) => {
                ids.push(GM_registerMenuCommand(t(label), action))
            }
            onCleanup(() => ids.forEach((id) => GM_unregisterMenuCommand(id)))
            register('✅ 页面净化优化', () => {
                ruleStore.toggle()
            })
            if (videoStore.isPageValid()) {
                register('✅ 视频过滤设置', () => {
                    videoStore.toggle()
                })
            } else {
                register('🚫 视频过滤设置', () => {
                    showNotice('[bilibili-cleaner] 本页面不支持视频过滤')
                })
            }

            if (commentStore.isPageValid()) {
                register('✅ 评论过滤设置', () => {
                    commentStore.toggle()
                })
            } else {
                register('🚫 评论过滤设置', () => {
                    showNotice('[bilibili-cleaner] 本页面不支持评论过滤')
                })
            }
            if (dynamicStore.isPageValid()) {
                register('✅ 动态过滤设置', () => {
                    dynamicStore.toggle()
                })
            } else {
                register('🚫 动态过滤设置', () => {
                    showNotice('[bilibili-cleaner] 本页面不支持动态过滤')
                })
            }

            if (articleStore.isPageValid()) {
                register('✅ 专栏过滤设置', () => {
                    articleStore.toggle()
                })
            } else {
                register('🚫 专栏过滤设置', () => {
                    showNotice('[bilibili-cleaner] 本页面不支持专栏过滤')
                })
            }

            register('⚡ 夜间模式开关', () => {
                toggleDarkMode()
            })
            register('⚡ 快捷按钮开关', () => {
                sideBtnStore.toggle()
            })
            register('导入或导出设置', () => {
                settingsOpen.value = true
            })
            register('💬 问题反馈', () => {
                window.open(
                    'https://github.com/festoney8/bilibili-cleaner',
                    '_blank',
                )
            })
        },
        { immediate: true },
    )
}

logger.info(`mode: ${import.meta.env.MODE}, url: ${location.href}`)

// 存储升级逻辑
// Upgrade stored data.
await migrate().catch((err) => {
    logger.error('Storage key migration failed', err)
})

// 加载模块、主逻辑、菜单
// Load modules, run the main entry point and register menus.
for (const fn of [redirect, loadModules, main, menu]) {
    try {
        fn()
    } catch (err) {
        logger.error(`main.ts ${fn.name} error`, err)
    }
}

// vi: set shiftwidth=4 tabstop=4 expandtab:
