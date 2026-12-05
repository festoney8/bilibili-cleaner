import { Item } from '@src/types/item'
import { GM_getValue } from '$'
import { matchAvidBvid } from '@src/utils/tool'
import URLHandlerInstance from '@src/utils/urlHandler'

const originalBvids = new Map<string, string>()
const bv2av = (url: string): string => {
    const XOR_CODE = 23442827791579n
    const MASK_CODE = 2251799813685247n
    const BASE = 58n
    const data =
        'FcwAPNKTMug3GV5Lj7EJnHpWsx4tb' + '8haYeviqBz6rkCy12mUSDQX9RdoZf'
    const dec = (bvid: string): number => {
        const bvidArr = Array.from<string>(bvid)
        ;[bvidArr[3], bvidArr[9]] = [bvidArr[9], bvidArr[3]]
        ;[bvidArr[4], bvidArr[7]] = [bvidArr[7], bvidArr[4]]
        bvidArr.splice(0, 3)
        const tmp = bvidArr.reduce(
            (pre, bvidChar) => pre * BASE + BigInt(data.indexOf(bvidChar)),
            0n,
        )
        return Number((tmp & MASK_CODE) ^ XOR_CODE)
    }

    // Oversea users may encounter
    // www.bilibili.com/{en,zh-Hans}/video/BVxxxxxx
    // Adapt the code to that situation.
    try {
        const urlObj = new URL(url)

        if (urlObj.hostname !== 'www.bilibili.com') {
            return url
        }

        const match = urlObj.pathname.match(
            /^\/(?:(?:en|zh-Hans)\/)?video\/(BV[1-9A-HJ-NP-Za-km-z]{10})\/?$/,
        )

        if (!match) {
            return url
        }

        const bvid = match[1]
        const aid = dec(bvid)

        // Remember the original BV number
        originalBvids.set(`av${aid}`, bvid)

        urlObj.pathname = urlObj.pathname.replace(bvid, `av${aid}`)

        return urlObj.toString()
    } catch {
        return url
    }
}

const restoreBvid = () => {
    try {
        const urlObj = new URL(location.href)

        if (urlObj.hostname !== 'www.bilibili.com') {
            return
        }

        const match = urlObj.pathname.match(
            /^\/(?:(?:en|zh-Hans)\/)?video\/(av\d+)\/?$/,
        )

        if (!match) {
            return
        }

        const avid = match[1]
        const bvid = originalBvids.get(avid)

        if (!bvid) {
            return
        }

        // Restore the original BV number
        urlObj.pathname = urlObj.pathname.replace(avid, bvid)

        // Update the address bar without reloading
        history.replaceState(history.state, '', urlObj.toString())
    } catch (error) {
        console.warn('[Cleaner] Failed to restore BV:', error)
    }
}

export const videoBasicItems: Item[] = [
    {
        type: 'switch',
        id: 'video-page-hide-fixed-header',
        name: '顶栏 滚动页面后 不再吸附顶部',
    },
    {
        type: 'switch',
        id: 'video-page-bv2av',
        name: 'BV号转AV号',
        description: [
            '启用时将BV号转换为AV号',
            '禁用时恢复原始BV号，无需刷新页面',
        ],
        noStyle: true,

        enableFn: () => {
            // Avoid duplicate registration
            if (!URLHandlerInstance.cleanFnArr.includes(bv2av)) {
                URLHandlerInstance.cleanFnArr.push(bv2av)
            }

            URLHandlerInstance.clean()
        },

        disableFn: () => {
            // Remove BV-to-AV conversion from the URL handler
            const functions = URLHandlerInstance.cleanFnArr

            const index = functions.indexOf(bv2av)

            if (index !== -1) {
                functions.splice(index, 1)
            }

            // Restore the original BV number
            restoreBvid()
        },
    },
    {
        type: 'switch',
        id: 'video-page-simple-share',
        name: '净化分享功能',
        description: ['点击分享按钮时，复制纯净链接'],
        noStyle: true,
        // 净化分享按钮写入剪贴板内容
        // Clean the link written to the clipboard by Share.
        enableFn: async () => {
            // 监听shareBtn出现
            // Wait for the Share button to appear.
            let counter = 0
            const id = setInterval(() => {
                counter++
                const shareBtn = document.getElementById('share-btn-outer')
                if (shareBtn) {
                    // 新增click事件
                    // Add a click handler.
                    // 若replace element, 会在切换视频后无法更新视频分享数量, 故直接新增click事件覆盖剪贴板
                    // Replacing the element breaks the share count after
                    // switching videos, so attach a click handler that
                    // overwrites the clipboard.
                    shareBtn.addEventListener('click', () => {
                        let title = document.querySelector(
                            '.video-info-title .video-title, ' +
                                '#viewbox_report > h1, .video-title-href',
                        )?.textContent
                        const prefix =
                            document.querySelector(
                                '#categoryPill',
                            )?.textContent
                        if (prefix && title && title.startsWith(prefix)) {
                            title = title.slice(prefix.length).trim()
                        }
                        if (
                            title &&
                            !title.match(
                                /^[（【［《「＜｛〔〖〈『].*|.*[）】］》」＞｝〕〗〉』]$/,
                            )
                        ) {
                            title = `【${title}】`
                        }
                        // 匹配av号, BV号, 分P号
                        // Match the AV ID, BV ID and part number.
                        const avbv = matchAvidBvid(location.href)
                        let domain = GM_getValue(
                            'video-page-simple-share-domain',
                        )
                        if (!domain || domain === 'disable') {
                            domain = 'www.bilibili.com/video'
                        }
                        let shareText = title
                            ? `${title} \nhttps://${domain}/${avbv}`
                            : `https://${domain}/${avbv}`
                        const urlObj = new URL(location.href)
                        const params = new URLSearchParams(urlObj.search)
                        if (params.has('p')) {
                            shareText += `?p=${params.get('p')}`
                        }
                        navigator.clipboard
                            .writeText(shareText)
                            .catch(() => {})
                    })
                    clearInterval(id)
                } else if (counter > 50) {
                    clearInterval(id)
                }
            }, 200)
        },
        enableFnRunAt: 'document-end',
    },
    {
        type: 'list',
        id: 'video-page-simple-share-domain',
        name: '使用短域名分享',
        defaultValue: 'disable',
        disableValue: 'disable',
        options: [
            {
                value: 'disable',
                name: '不使用',
            },
            {
                value: 'b23.tv',
                name: 'b23.tv',
            },
            {
                value: 'bili22.cn',
                name: 'bili22.cn',
            },
            {
                value: 'bili33.cn',
                name: 'bili33.cn',
            },
            {
                value: 'bili23.cn',
                name: 'bili23.cn',
            },
            {
                value: 'bili2233.cn',
                name: 'bili2233.cn',
            },
            {
                value: 'bilibili.com',
                name: 'bilibili.com',
            },
        ],
    },
]

// vi: set shiftwidth=4 tabstop=4 expandtab:
