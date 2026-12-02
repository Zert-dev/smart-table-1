
import {rules, createComparison} from "../lib/compare.js";

export function initSearching(searchField) {
    // @todo: #5.1 — настраиваем компаратор один раз при инициализации
    const compare = createComparison([
        rules.skipEmptyTargetValues(),   // пустой запрос ничего не фильтрует
        rules.searchMultipleFields(searchField, ['date', 'customer', 'seller'], false),
        // ищет значение state['search'] по подстроке в трёх полях, без учёта регистра
    ]);

    return (data, state, action) => {
        // @todo: #5.2 — применяем компаратор
        return data.filter(row => compare(row, state));
    }
}