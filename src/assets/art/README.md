# Art assets

Структура для підключення зображень у грі:

- `hero/` - герой та шари екіпірування.
- `enemies/` - портрети ворогів за `enemy.id`.
- `locations/` - ілюстрації локацій за `location.id`.
- `items/` - іконки предметів і матеріалів за `item.id`.

Щоб додати новий арт:

1. Поклади файл у відповідну папку, наприклад `enemies/young-boar.png`.
2. Додай import у `index.js`.
3. Додай запис у потрібну мапу:

```js
import youngBoar from './enemies/young-boar.png';

export const enemyArt = {
  young_boar: youngBoar,
};
```

Ключ у мапі має збігатися з `id` у базі даних гри.

