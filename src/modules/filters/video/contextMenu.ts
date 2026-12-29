import { FilterContextMenu } from '@/types/filter'
import { matchBvid, matchSpaceUrl } from '@/utils/tool'
import { addItem, copyLink } from '../shared/contextMenu'
import { ValueKey } from '../shared/settings'
import { VideoRules } from './rules'

export function uploaderMenus(
    rules: VideoRules,
    keys: { uploader: ValueKey; uploaderWhite: ValueKey },
    refresh: () => void,
    uploader?: string,
    url?: string | null,
) {
    const menus: FilterContextMenu[] = []
    if (uploader && rules.uploader.enabled)
        menus.push(addItem(`屏蔽UP主：${uploader}`, uploader, keys.uploader, rules.uploader.matcher, refresh))
    if (uploader && rules.uploaderWhite.enabled)
        menus.push(addItem('将UP主加入白名单', uploader, keys.uploaderWhite, rules.uploaderWhite.matcher, refresh))
    const space = matchSpaceUrl(url)
    if (space && (rules.uploader.enabled || rules.uploaderWhite.enabled))
        menus.push(copyLink('复制主页链接', `https://${space}`))
    return menus
}

export function bvidMenus(rules: VideoRules, keys: { bvid: ValueKey }, refresh: () => void, url?: string | null) {
    const bvid = url && matchBvid(url)
    if (!rules.bvid.enabled || !bvid) return []
    return [
        addItem(`屏蔽视频 ${bvid}`, bvid, keys.bvid, rules.bvid.matcher, refresh),
        copyLink('复制视频链接', `https://www.bilibili.com/video/${bvid}`),
    ]
}
