import { Item } from '@src/types/item'

export const homepageBasicItems: Item[] = [
    {
        type: 'switch',
        id: 'homepage-hide-banner',
        name: '隐藏 横幅banner',
        description: ['同步生效：首页、分区页、热门页'],
    },
    {
        type: 'switch',
        id: 'homepage-hide-all-video-cards',
        name: '隐藏 全部推送卡片',
        description: ['隐藏所有首页推荐视频，并显示搜索框'],
        defaultEnable: false,

        enableFnRunAt: 'document-end',

        enableFn: () => {
            // Prevent duplicate elements
            if (document.getElementById('cleaner-search-home')) {
                return
            }

            // Create the outer container
            const container = document.createElement('div')

            container.id = 'cleaner-search-home'
            container.className = 'search-center'

            // Create the search form
            container.innerHTML = `
            <h1 class="search-center-title">
            <span class="bili-logo">bilibili</span>
            <span class="center-title-text">Search</span>
            </h1>
            <form
            action="https://search.bilibili.com/all"
                method="GET"
            class="cleaner-search-form"
            >
            <input
            type="search"
            name="keyword"
            placeholder="搜索你感兴趣的内容"
            autocomplete="off"
            aria-label="搜索视频"
            required
            />

            <button type="submit">
            搜索
            </button>
            </form>
            `

            // Insert the form into the webpage
            document.body.appendChild(container)
        },
    },
    {
        type: 'switch',
        id: 'homepage-hide-recommend-swipe',
        name: '隐藏 大图活动轮播',
        defaultEnable: true,
    },
    {
        type: 'switch',
        id: 'homepage-hide-subarea',
        name: '隐藏 分区栏',
    },
    {
        type: 'switch',
        id: 'homepage-hide-sticky-header',
        name: '隐藏 滚动页面时 顶部吸附顶栏',
    },
    {
        type: 'switch',
        id: 'homepage-hide-sticky-subarea',
        name: '隐藏 滚动页面时 顶部吸附分区栏',
        defaultEnable: true,
    },
    {
        type: 'switch',
        id: 'hide-login-benefits-floatwindow',
        name: '隐藏 登录权益浮窗',
        defaultEnable: false,
    },
    {
        type: 'switch',
        id: 'homepage-hide-adblock-tips',
        name: '隐藏 顶部adblock提示',
        defaultEnable: true,
    },
    {
        type: 'switch',
        id: 'homepage-revert-channel-dynamic-icon',
        name: '恢复 原始动态按钮',
        description: ['同步生效：首页、分区页'],
    },
]

// vi: set shiftwidth=4 tabstop=4 expandtab:
