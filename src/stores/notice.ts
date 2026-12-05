import { ref } from 'vue'

export const notice = ref('')
export function showNotice(message: string) {
    notice.value = message
}

// vi: set shiftwidth=4 tabstop=4 expandtab:
