import { defineRule } from '../core/rules'
import { BooleanMatcher } from '../core/matchers/boolean'
import { KeywordMatcher } from '../core/matchers/keyword'
import { NumberMaxMatcher } from '../core/matchers/numberMax'
import { NumberMinMatcher } from '../core/matchers/numberMin'
import { StringMatcher } from '../core/matchers/string'
import { Video } from './types'

const rule = defineRule<Video>()

export function createVideoRules() {
    return {
        duration: rule('duration', new NumberMinMatcher()),
        title: rule('title', new KeywordMatcher()),
        uploader: rule('uploader', new StringMatcher()),
        uploaderKeyword: rule('uploader', new KeywordMatcher()),
        views: rule('views', new NumberMinMatcher()),
        pubdate: rule('pubdate', new NumberMaxMatcher()),
        quality: rule('quality', new NumberMinMatcher()),
        dimension: rule('dimension', new BooleanMatcher()),
        relativity: rule('relativity', new NumberMinMatcher()),
        bvid: rule('bvid', new StringMatcher()),
        uploaderWhite: rule('uploader', new StringMatcher()),
        titleWhite: rule('title', new KeywordMatcher()),
        isFollow: rule('isFollow', new BooleanMatcher()),
        related: { enabled: false },
    }
}

export type VideoRules = ReturnType<typeof createVideoRules>
