import { GM_getValue, GM_setValue } from '$'
import { computed, ref } from 'vue'
import en from './en.json'
import ja from './ja.json'
import ko from './ko.json'

export const languages = {
    zh: '中文',
    en: 'English',
    ja: '日本語',
    ko: '한국어',
}
type Language = keyof typeof languages
const catalogs: Record<Exclude<Language, 'zh'>, Record<string, string>> = {
    en,
    ja,
    ko,
}
const storageKey = 'bili-cleaner-language'
const supported = (value: unknown): value is Language =>
    typeof value === 'string' &&
    Object.prototype.hasOwnProperty.call(languages, value)
const preferred = navigator.languages
    .map((tag) => tag.split('-')[0])
    .find(supported)
const saved = GM_getValue(storageKey)
const current = ref<Language>(supported(saved) ? saved : (preferred ?? 'zh'))

export const language = computed({
    get: () => current.value,
    set(value: Language) {
        if (supported(value)) {
            GM_setValue(storageKey, value)
            current.value = value
        }
    },
})

export function t(source: string): string {
    return language.value === 'zh'
        ? source
        : (catalogs[language.value][source] ?? source)
}

// vi: set shiftwidth=4 tabstop=4 expandtab:
