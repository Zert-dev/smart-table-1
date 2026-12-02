import {createComparison, defaultRules} from "../lib/compare.js";

// @todo: #4.3 — настроить компаратор

const compare = createComparison(defaultRules);

export function initFiltering(elements, indexes) {
    // @todo: #4.1 — заполнить выпадающие списки опциями
    Object.keys(indexes)                                    // Получаем ключи из объекта
      .forEach((elementName) => {                        // Перебираем по именам
        elements[elementName].append(                    // в каждый элемент добавляем опции
            ...Object.values(indexes[elementName])        // формируем массив имён, значений опций
                      .map(name => {                        // используйте name как значение и текстовое содержимое
                                                        // @todo: создать и вернуть тег опции
                            const option = document.createElement('option');
                            option.value = name;
                            option.textContent = name;
                            return option;
                    })
        )
    })

    return (data, state, action) => {
        // @todo: #4.2 — обработать очистку поля

    if (action?.name === 'clear') {
        const field = action.dataset.field;

        const input = action.parentElement.querySelector('input');
        if (input) {
            input.value = '';
        }
        if (field in state) {
                if (action?.name === 'clear') {
        const field = action.dataset.field;
        const control = elements[`searchBy${field[0].toUpperCase() + field.slice(1)}`]
        ?? action.closest('.table-column')?.querySelector(`[name="${field}"]`);
        if (control) control.value = '';
        delete state[field];
    }
        }
    }
            // @todo: #4.5 — отфильтровать данные используя компаратор

            const criteria = {};
        for (const [name, el] of Object.entries(elements)) {
            if (!(el instanceof HTMLInputElement && el.type === 'radio') && name in state) {
                criteria[el.name ?? name] = state[name];   // seller: "Иван Петров"
            }
        }
    return data.filter(row => compare(row, state));
}
}
