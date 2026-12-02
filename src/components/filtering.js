import { createComparison, defaultRules } from "../lib/compare.js";

// @todo: #4.3 — настроить компаратор
// Создаём функцию сравнения один раз при инициализации модуля.
// defaultRules уже содержат нужные правила:
//  - skipEmptyTargetValues: пустые поля формы игнорируются (не фильтруют)
//  - stringIncludes / exactEquality: строковые поля сравниваются по подстроке
//  - arrayAsRange: массив вида [from, to] проверяет попадание числа в диапазон
const compare = createComparison(defaultRules);

export function initFiltering(elements, indexes) {
    // @todo: #4.1 — заполнить выпадающие списки опциями
    Object.keys(indexes)
        .forEach((elementName) => {
            elements[elementName]?.append(                    // в каждый элемент добавляем опции
                ...Object.values(indexes[elementName])        // формируем массив имён (значений индекса)
                    .map(name => {                            // name — и значение, и текст опции
                        const option = document.createElement('option');
                        option.value = name;
                        option.textContent = name;
                        return option;
                    })
            );
        });

    return (data, state, action) => {
        // @todo: #4.2 — обработать очистку поля
        // Кнопка "clear" имеет name="clear" и data-field с именем очищаемого поля.
        if (action?.name === 'clear') {
            const field = action.dataset.field;

            // 1. Ищем поле ввода рядом с кнопкой: берём родителя кнопки
            //    (label.filter-wrapper) и находим в нём input с нужным name.
            const input = action.parentElement.querySelector(`[name="${field}"]`);
            if (input) {
                input.value = '';   // визуально очищаем поле в форме
            }

            // 2. Очищаем это же поле в state, чтобы фильтр перестал его учитывать.
            //    Пустые значения компаратор пропускает (правило skipEmptyTargetValues).
            state[field] = '';
        }

        // Собираем критерии фильтрации из state по имени поля формы (el.name),
        // потому что данные строк называются так же: date, customer, seller, total.
        const criteria = {};
        for (const el of Object.values(elements)) {
            const name = el.name;
            if (!name || !(name in state)) continue;
            const value = state[name];
            if (value !== '' && value != null) {
                criteria[name] = value;
            }
        }

        // Диапазон сумм totalFrom / totalTo превращаем в массив [from, to],
        // который компаратор проверит правилом arrayAsRange.
        if ('totalFrom' in state || 'totalTo' in state) {
            const from = state.totalFrom !== '' ? Number(state.totalFrom) : '';
            const to = state.totalTo !== '' ? Number(state.totalTo) : '';
            if (from !== '' || to !== '') {
                criteria.total = [from, to];
            }
        }
        delete criteria.totalFrom;
        delete criteria.totalTo;

        // Числовые поля сравниваем числами, а не строками
        // ("9" < "10" как строки — было бы неверно).
        if (typeof criteria.total === 'string') {
            criteria.total = Number(criteria.total);
        }

        // @todo: #4.5 — отфильтровать данные используя компаратор
        // Оставляем только те строки, которые проходят все непустые условия фильтра.
        return data.filter(row => compare(row, criteria));
    }
}
