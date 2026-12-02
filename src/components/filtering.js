import { createComparison, defaultRules } from "../lib/compare.js";

// @todo: #4.3 — компаратор создаём ОДИН раз при загрузке модуля (дорогая операция —
// собирать список правил каждый раз не нужно)
const compare = createComparison(defaultRules);

export function initFiltering(elements, indexes) {
    // @todo: #4.1 — заполняем выпадающие списки опциями из индексов
    Object.keys(indexes)                                  // ключи = data-name элементов шаблона
        .forEach((elementName) => {
            const el = elements[elementName];             // находим select по имени
            if (!el) return;                              // защита: если элемента нет — пропускаем
            el.append(                                    // append умеет добавлять много узлов сразу
                ...Object.values(indexes[elementName])    // массив значений (имена продавцов)
                    .map(name => {
                        const option = document.createElement('option'); // <option>
                        option.value = name;                             // value="Иван Петров"
                        option.textContent = name;                       // видимый текст
                        return option;
                    })
            );
        });

    return (data, state, action) => {
        // @todo: #4.2 — очистка поля кнопкой clear
        if (action?.name === 'clear') {
            const field = action.dataset.field;               // какое поле чистим (date/customer/...)
            const input = action.parentElement.querySelector(`[name="${field}"]`);
            if (input) input.value = '';                      // очищаем визуально в форме
            state[field] = '';                                // и в состоянии (пустое значение компаратор пропустит)
        }

        // Собираем критерии: берём ИМЯ ПОЛЯ ФОРМЫ (el.name: date, customer, seller),
        // потому что именно так называются поля в строках данных.
        // ВАЖНО: элементы найдены по data-name (searchBySeller), а фильтруем по name (seller)!
        const criteria = {};
        for (const el of Object.values(elements)) {
            const name = el.name;
            if (!name || !(name in state)) continue;
            const value = state[name];
            if (value !== '' && value != null) criteria[name] = value;
        }

        // Диапазон сумм totalFrom/totalTo превращаем в массив [from, to] —
        // его компаратор проверит правилом arrayAsRange
        if ('totalFrom' in state || 'totalTo' in state) {
            const from = state.totalFrom !== '' ? Number(state.totalFrom) : '';
            const to = state.totalTo !== '' ? Number(state.totalTo) : '';
            if (from !== '' || to !== '') criteria.total = [from, to];
        }
        delete criteria.totalFrom;   // эти поля не существуют в данных — удаляем
        delete criteria.totalTo;
        delete criteria.search;      // поиск — не фильтр, его делает модуль searching

        if (typeof criteria.total === 'string') criteria.total = Number(criteria.total);

        // @todo: #4.5 — оставляем только строки, прошедшие все непустые условия
        return data.filter(row => compare(row, criteria));
    }
}