import { readFileSync, writeFileSync } from "fs"

const INPUT_PATH = "./resources/result_matrix.csv"
const OUTPUT_PATH = "./resources/dictionary.json"
const COMBO_DELIMITER = '|'
const TOMATO_BOY = "Tomato Boy"

const dictionary = {}

const raw = readFileSync(INPUT_PATH, "utf-8").toString().replaceAll(/\r|\*/g, '')
const rows = raw.split('\n')
const cols = rows[0].split(',')

for (let i = 1; i < rows.length; i++) {
    const vals = rows[i].split(',')
    const col = vals[0]
    if (col == '')
        continue

    dictionary[col] ||= new Set()
    for (let j = 1; j < vals.length; j++) {
        const words = vals[j].split('/')
        if (words[0] != '') {
            const combo = [cols[j], col].sort().join(COMBO_DELIMITER)
            for (let word of words) {
                dictionary[word] ||= new Set()
                dictionary[word].add(combo)
            }
        }
    }
}

const result = {
    creatable: {},
    tomato_boy: {},
    uncreatable: []
}

for (const key in dictionary) {
    const combos = dictionary[key]
    if (combos.size) {
        for (const combo of combos) {
            let components = combo.split(COMBO_DELIMITER)
            if (components.includes(TOMATO_BOY)) {
                if (components[1] == TOMATO_BOY)
                    components = components.reverse()
                
                result.tomato_boy[key] ||= []
                result.tomato_boy[key].push(components)
            } else {
                result.creatable[key] ||= []
                result.creatable[key].push(components)
            }
        }
    } else {
        result.uncreatable.push(key)
    }
}

writeFileSync(OUTPUT_PATH, JSON.stringify(result))