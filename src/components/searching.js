import {rules, createComparison} from "../lib/compare.js";


export function initSearching(searchField) {
    // @todo: #5.1 — настроить компаратор
    // skipEmptyTargetValues: пустой поисковый запрос ничего не фильтрует.
    // searchMultipleFields ищет значение state[searchField] ('search')
    // по подстроке в полях 'date', 'customer', 'seller' без учёта регистра.
    const compare = createComparison([
        rules.skipEmptyTargetValues(),
        rules.searchMultipleFields(searchField, ['date', 'customer', 'seller'], false),
    ]);

    return (data, state, action) => {
        // @todo: #5.2 — применить компаратор
        return data.filter(row => compare(row, state));
    }
}