let state = null
let word_bank = null

export const is_loaded = () => !!state

export const unload_state = () => {
    state = null
    word_bank = null
}

export const load_state = (save_data) => {
    state = save_data
    word_bank = state["WordBank"]["value"]
}

export const get_metadata = () => state["HeaderData"]["value"]
export const get_words = () => word_bank.map(e => e.word)
export const get_word = (word) => word_bank.find(e => e.word == word)

export const add_word = (word, categories) => {
    word_bank.push({
        word,
        category: categories,
        order: word_bank.length,
        choicesGroup: -1,
        pinned: false
    })
}

export const recalculate_word_count = () => {
    const count = word_bank.length
    state["WordCount"]["value"] = count
    state["HeaderData"]["WordCount"] = count
    state["HeaderData"]["MaxWordCount"] = Math.max(state["HeaderData"]["MaxWordCount"], count)
}
