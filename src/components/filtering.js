import { createComparison, defaultRules } from "../lib/compare.js";

// @todo: #4.3 — настраиваем компаратор один раз при инициализации модуля
const compare = createComparison(defaultRules);

export function initFiltering(elements, indexes) {
    // @todo: #4.1 — заполнить выпадающие списки опциями из индексов
    Object.keys(indexes)
        .forEach((elementName) => {
            elements[elementName]?.append(
                ...Object.values(indexes[elementName])
                    .map(name => {
                        const option = document.createElement('option');
                        option.value = name;
                        option.textContent = name;
                        return option;
                    })
            );
        });

    return (data, state, action) => {
        // @todo: #4.2 — обработать очистку поля кнопкой clear
            if (action?.name === 'clear') {
                const field = action.dataset.field;
                const el = action.closest('.filter-item')?.querySelector('input, select');
                if (el) {
                    el.value = '';
                    state[el.name] = '';
                    if (el.name === 'total') { state.totalFrom = ''; state.totalTo = ''; }
                }
            }

        // Собираем критерии по ИМЕНИ ПОЛЯ ФОРМЫ (el.name),
        // потому что данные строк называются так же: date, customer, seller, total
        const criteria = {};
        for (const el of Object.values(elements)) {
            const name = el.name;
            if (!name || !(name in state)) continue;
            const value = state[name];
            if (value !== '' && value != null) criteria[name] = value;
        }

        // Диапазон сумм превращаем в массив [from, to] для правила arrayAsRange
        if ('totalFrom' in state || 'totalTo' in state) {
            const from = state.totalFrom !== '' ? Number(state.totalFrom) : '';
            const to = state.totalTo !== '' ? Number(state.totalTo) : '';
            if (from !== '' || to !== '') criteria.total = [from, to];
        }
        delete criteria.totalFrom;
        delete criteria.totalTo;

        // Числа сравниваем числами ("9" < "10" как строки — неверно)
        if (typeof criteria.total === 'string') criteria.total = Number(criteria.total);

        // @todo: #4.5 — фильтруем данные компаратором
        return data.filter(row => compare(row, criteria));
    }
}