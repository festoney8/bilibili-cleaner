import { defineRule } from '../core/rules'
import { BooleanMatcher } from '../core/matchers/boolean'
import { KeywordMatcher } from '../core/matchers/keyword'
import { NumberMinMatcher } from '../core/matchers/numberMin'
import { StringMatcher } from '../core/matchers/string'
import { Dynamic } from './types'

const rule = defineRule<Dynamic>()

export function createDynamicRules() {
    return {
        uploader: rule('uploader', new StringMatcher()),
        title: rule('title', new KeywordMatcher()),
        content: rule('content', new KeywordMatcher()),
        duration: rule('duration', new NumberMinMatcher()),
        dynVideo: rule('dynVideo', new BooleanMatcher()),
        playback: rule('playback', new BooleanMatcher()),
        titleWhite: rule('title', new KeywordMatcher()),
        contentWhite: rule('content', new KeywordMatcher()),
    }
}

export type DynamicRules = ReturnType<typeof createDynamicRules>
