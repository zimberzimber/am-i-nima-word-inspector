import * as save_state from "./save_state.mjs"
import dictionary from './resources/dictionary.json' with { type: 'json' };

const save_input = document.getElementById("save_input")
save_input.addEventListener("change", async ev => await on_file_upload(ev.target))

const upload_label = document.getElementById("upload_label")

const save_elements = {
    version: document.getElementById("save_version"),
    loops: document.getElementById("save_loops"),
    day: document.getElementById("save_day"),
    playtime: document.getElementById("save_playtime"),
    wordcount: document.getElementById("save_wordcount"),
    max_wordcount: document.getElementById("save_max_wordcount"),
    thumbnail: document.getElementById("save_thumbnail"),
}

document.getElementById("save_thumbnail_container").addEventListener("click", () => save_input.click())

const update_metadata = () => {
    const meta = save_state.get_metadata()
    if (meta) {
        save_elements.version.innerHTML = meta["VersionNumber"]
        save_elements.loops.innerHTML = meta["LoopCount"]
        save_elements.day.innerHTML = meta["DayNumber"]
        save_elements.wordcount.innerHTML = meta["WordCount"]
        save_elements.max_wordcount.innerHTML = meta["MaxWordCount"]
        save_elements.thumbnail.src = `data:image/png;base64, ${meta["ThumbnailPngData"]}`

        const playtime = meta["Playtime"]
        const hours = Math.floor(playtime / 3600)
        const minutes = Math.floor(playtime / 60 % 60)
        const seconds = Math.floor(playtime % 60)
        save_elements.playtime.innerHTML = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
    }
    else {
        save_elements.version.innerHTML = "---"
        save_elements.loops.innerHTML = "---"
        save_elements.day.innerHTML = "---"
        save_elements.wordcount.innerHTML = "---"
        save_elements.max_wordcount.innerHTML = "---"
        save_elements.thumbnail.src = ""
        save_elements.playtime.innerHTML = "--:--:--"
    }
}

const SAVE_CLEANUP_OPERATIONS = [
    [/\\“|\\”/g, '\\"'],
    [/(\d)\s*\:/g, '"$1":']
]

const load_save_state = (raw_text) => {
    for (const op of SAVE_CLEANUP_OPERATIONS)
        raw_text = raw_text.replaceAll(op[0], op[1])
    save_state.load_state(JSON.parse(raw_text))
}

const on_file_upload = async (caller) => {
    upload_label.classList.add("hidden")

    const file = caller.files[0]
    if (!file) {
        save_state.unload_state()
        return
    }
    load_save_state(await file.text())

    const tomato_boy_words = []
    for (const key in dictionary.tomato_boy) {
        if (!save_state.get_word(key)) {
            for (const combo of dictionary.tomato_boy[key]) {
                tomato_boy_words.push(combo.find(w => w != "Tomato Boy"))
            }
        }
    }

    update_metadata()
    build_combo_details(document.getElementById("missing_creatable_words"), dictionary.creatable)
    build_single_word_details(document.getElementById("missing_tomatoboy_words"), tomato_boy_words)
    build_single_word_details(document.getElementById("missing_uncreatable_words"), dictionary.uncreatable.filter(w => !save_state.get_word(w)))
}

const build_single_word_details = (parent_element, words) => {
    const container = create_container()
    for (const word of words) {
        const combo = create_combo_container()
        const elem = create_combo_element(word)

        combo.appendChild(elem)
        container.appendChild(combo)
    }

    parent_element.replaceChildren(container)
}

const build_combo_details = (parent_element, source_dictionary) => {
    const missing_words = []
    for (const word in source_dictionary) {
        if (!save_state.get_word(word))
            missing_words.push({ word, combos: source_dictionary[word] })
    }

    const children = []
    for (const word_data of missing_words) {
        const word_container = create_word_details(word_data.word)
        children.push(word_container)

        const container = create_container()
        word_container.appendChild(container)

        for (const combo of word_data.combos) {
            const combo_container = create_combo_container()
            for (const c of combo)
                combo_container.appendChild(create_combo_element(c))
            container.appendChild(combo_container)
        }
    }

    parent_element.replaceChildren(...children)
}

const create_word_details = (word) => {
    const elem = document.createElement("details")
    elem.classList.add("word-title")

    const summary = document.createElement("summary")
    summary.textContent = word
    elem.appendChild(summary)

    return elem
}

const create_container = () => {
    const container = document.createElement("div")
    container.classList.add("container")
    return container
}

const create_combo_container = () => {
    const combo_container = document.createElement("div")
    combo_container.classList.add("combo-container")
    return combo_container
}

const create_combo_element = (word) => {
    const child = document.createElement("div")
    child.classList.add("combo-word")
    child.classList.add(save_state.get_word(word) ? "has-word" : "missing-word")
    child.innerText = word

    return child
}