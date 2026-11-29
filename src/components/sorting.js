import {sortCollection, sortMap} from "../lib/sort.js";

export function initSorting(columns) {
    return (data, state, action) => {
        let field = null;
        let order = null;

        if (action && action.name === 'sort') {
            // @todo: #3.1 — запомнить выбранный режим сортировки
            action.dataset.value = sortMap[action.dataset.value]; // переключим состояние кнопки по кругу через карту переходов
            field = action.dataset.field;                         // поле, по которому сортируем, лежит в датасете кнопки
            order = action.dataset.value;                         // направление берём прямо из обновлённого датасета

            // @todo: #3.2 — сбросить сортировки остальных колонок
            columns.forEach(column => {                           // перебираем все кнопки сортировки
                if (column.dataset.field !== action.dataset.field) { // если это не та кнопка, которую нажали
                    column.dataset.value = 'none';                // сбрасываем её в исходное состояние
                }
            });
        } else {
            // @todo: #3.3 — получить выбранный режим сортировки
            columns.forEach(column => {                           // при любой другой перерисовке
                if (column.dataset.value !== 'none') {            // ищем активную кнопку (она одна)
                    field = column.dataset.field;                 // восстанавливаем поле
                    order = column.dataset.value;                 // и направление сортировки
                }
            });
        }

        return sortCollection(data, field, order);
    }
}