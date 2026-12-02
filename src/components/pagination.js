import {getPages} from "../lib/utils.js";

export const initPagination = ({pages, fromRow, toRow, totalRows}, createPage) => {
    // @todo: #2.3 — готовим шаблон кнопки страницы ОДИН раз (до возврата функции),
    // чтобы не клонировать его заново при каждой перерисовке
    const pageTemplate = pages.firstElementChild.cloneNode(true);
    pages.firstElementChild.remove();

    return (data, state, action) => {
        // @todo: #2.1 — базовые величины
        const rowsPerPage = state.rowsPerPage;                     // строк на странице (уже число из collectState)
        const pageCount = Math.ceil(data.length / rowsPerPage);    // всего страниц, округляем вверх
        let page = state.page;                                     // переменная! может измениться действиями ниже

        // @todo: #2.6 — обработка кнопок навигации (page меняемся ДО вывода и среза)
        if (action) switch (action.name) {
            case 'prev':  page = Math.max(1, page - 1); break;         // не уходим за первую
            case 'next':  page = Math.min(pageCount, page + 1); break; // не уходим за последнюю
            case 'first': page = 1; break;
            case 'last':  page = pageCount; break;
        }

        // Клампинг: если данных стало меньше после фильтрации, сохранённая страница
        // может быть вне диапазона — возвращаем в допустимые границы
        page = Math.min(Math.max(page, 1), Math.max(pageCount, 1));

        // @todo: #2.4 — выводим кнопки страниц (окно из 5 вокруг текущей)
        const visiblePages = getPages(page, pageCount, 5);
        pages.replaceChildren(...visiblePages.map(pageNumber => {
            const el = pageTemplate.cloneNode(true);                  // копия шаблона под кнопку
            return createPage(el, pageNumber, pageNumber === page);   // колбэк из main.js заполняет input/span
        }));

        // @todo: #2.5 — статус «показаны строки X–Y из Z»
        fromRow.textContent = (page - 1) * rowsPerPage + 1;              // с какой строки начали
        toRow.textContent = Math.min(page * rowsPerPage, data.length);   // до какой (на последней — фактический конец)
        totalRows.textContent = data.length;                             // всего строк (после фильтрации меньше!)

        // @todo: #2.2 — отдаём только строки текущей страницы
        const skip = (page - 1) * rowsPerPage;          // сколько строк пропускаем
        return data.slice(skip, skip + rowsPerPage);    // окно из rowsPerPage строк
    }
}