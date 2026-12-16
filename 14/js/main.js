import { getData } from './api.js';
import { renderPictures } from './render.js';
import { initFilters } from './filters.js';
import './form.js';

const filters = document.querySelector('.img-filters');

getData()
  .then((photos) => {
    renderPictures(photos);

    filters.classList.remove('img-filters--inactive');
    initFilters(photos);
  })
  .catch(() => {
    const errorMessage = document.createElement('p');
    errorMessage.textContent = 'Не удалось загрузить фотографии. Попробуйте обновить страницу.';
    errorMessage.classList.add('data-error');

    document.querySelector('.pictures').before(errorMessage);
  });
