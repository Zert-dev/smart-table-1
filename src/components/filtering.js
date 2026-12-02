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
            if (elements[field]) {
                elements[field].value = '';
            }
            delete state[field];
        }

        // @todo: #4.5 — отфильтровать данные используя компаратор
        // Оставляем только те строки, которые проходят все непустые условия фильтра.
        return data.filter(row => compare(row, state));
    }
}
