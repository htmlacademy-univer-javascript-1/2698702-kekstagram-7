import { renderPictures } from './render.js';
import { debounce } from './util.js';

const RANDOM_PICTURES_COUNT = 10;
const RERENDER_DELAY = 500;

const filters = document.querySelector('.img-filters');
const filterDefault = filters.querySelector('#filter-default');
const filterRandom = filters.querySelector('#filter-random');
const filterDiscussed = filters.querySelector('#filter-discussed');

const getRandomPictures = (photos) => {
  const shuffledPhotos = photos.slice();

  for (let i = shuffledPhotos.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffledPhotos[i], shuffledPhotos[j]] = [shuffledPhotos[j], shuffledPhotos[i]];
  }

  return shuffledPhotos.slice(0, RANDOM_PICTURES_COUNT);
};

const getDiscussedPictures = (photos) =>
  photos.slice().sort((a, b) => b.comments.length - a.comments.length);

const debouncedRenderPictures = debounce(renderPictures, RERENDER_DELAY);

const initFilters = (photos) => {
  const filterButtons = [filterDefault, filterRandom, filterDiscussed];

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      filters.querySelector('.img-filters__button--active')
        .classList.remove('img-filters__button--active');

      button.classList.add('img-filters__button--active');

      if (button === filterRandom) {
        debouncedRenderPictures(getRandomPictures(photos));
      } else if (button === filterDiscussed) {
        debouncedRenderPictures(getDiscussedPictures(photos));
      } else {
        debouncedRenderPictures(photos);
      }
    });
  });
};

export { initFilters };
