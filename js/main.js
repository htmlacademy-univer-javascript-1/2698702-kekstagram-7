import { getData } from './api.js';
import { renderPictures } from './render.js';
import { initFilters, setFilterPhotos } from './filters.js';
import './form.js';

const filters = document.querySelector('.img-filters');

initFilters();

getData()
  .then((photos) => {
    renderPictures(photos);

    setFilterPhotos(photos);
    filters.classList.remove('img-filters--inactive');
  })
  .catch(() => {
    const errorMessage = document.createElement('p');
    errorMessage.textContent = 'Не удалось загрузить фотографии. Попробуйте обновить страницу.';
    errorMessage.classList.add('data-error');

    document.querySelector('.pictures').before(errorMessage);
  });
