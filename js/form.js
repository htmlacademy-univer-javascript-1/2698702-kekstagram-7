import { isEscapeKey } from './util.js';
import { sendData } from './api.js';

const MAX_HASHTAGS = 5;
const MAX_HASHTAG_LENGTH = 20;
const MAX_COMMENT_LENGTH = 140;

const SCALE_STEP = 25;
const SCALE_MIN = 25;
const SCALE_MAX = 100;
const SCALE_PERCENT_DIVISOR = 100;

const effects = {
  none: {
    min: 0,
    max: 100,
    step: 1,
    filter: '',
  },
  chrome: {
    min: 0,
    max: 1,
    step: 0.1,
    filter: 'grayscale',
  },
  sepia: {
    min: 0,
    max: 1,
    step: 0.1,
    filter: 'sepia',
  },
  marvin: {
    min: 0,
    max: 100,
    step: 1,
    filter: 'invert',
    unit: '%',
  },
  phobos: {
    min: 0,
    max: 3,
    step: 0.1,
    filter: 'blur',
    unit: 'px',
  },
  heat: {
    min: 1,
    max: 3,
    step: 0.1,
    filter: 'brightness',
  },
};

const uploadForm = document.querySelector('.img-upload__form');
const uploadInput = uploadForm.querySelector('.img-upload__input');
const uploadOverlay = uploadForm.querySelector('.img-upload__overlay');
const uploadCancel = uploadForm.querySelector('.img-upload__cancel');
const hashtagField = uploadForm.querySelector('.text__hashtags');
const commentField = uploadForm.querySelector('.text__description');
const submitButton = uploadForm.querySelector('.img-upload__submit');

const scaleSmaller = uploadForm.querySelector('.scale__control--smaller');
const scaleBigger = uploadForm.querySelector('.scale__control--bigger');
const scaleValue = uploadForm.querySelector('.scale__control--value');
const previewImage = uploadForm.querySelector('.img-upload__preview img');
const effectsPreviews = uploadForm.querySelectorAll('.effects__preview');
const effectsList = uploadForm.querySelector('.effects__list');
const noneEffect = uploadForm.querySelector('#effect-none');

const effectLevel = uploadForm.querySelector('.img-upload__effect-level');
const effectLevelSlider = uploadForm.querySelector('.effect-level__slider');
const effectLevelValue = uploadForm.querySelector('.effect-level__value');
const defaultPreviewImage = previewImage.src;

const successTemplate = document.querySelector('#success');
const errorTemplate = document.querySelector('#error');

let currentScale = SCALE_MAX;
let currentEffect = noneEffect.value;
let activeMessage = null;
let previewUrl = null;
let uploadFormListenersController = null;

const pristine = new Pristine(uploadForm, {
  classTo: 'img-upload__field-wrapper',
  errorClass: 'img-upload__item--invalid',
  successClass: 'img-upload__item--valid',
  errorTextParent: 'img-upload__field-wrapper',
  errorTextTag: 'div',
  errorTextClass: 'img-upload__error',
});

const getHashtags = (value) => value.trim().split(/\s+/).filter(Boolean);

const validateHashtagsCount = (value) =>
  getHashtags(value).length <= MAX_HASHTAGS;

const validateHashtagsFormat = (value) =>
  getHashtags(value).every((hashtag) =>
    new RegExp(`^#[a-zа-яё0-9]{1,${MAX_HASHTAG_LENGTH - 1}}$`, 'i').test(hashtag)
  );

const validateHashtagsUnique = (value) => {
  const hashtags = getHashtags(value).map((hashtag) => hashtag.toLowerCase());

  return hashtags.length === new Set(hashtags).size;
};

pristine.addValidator(
  hashtagField,
  validateHashtagsCount,
  'Нельзя указать больше пяти хэштегов'
);

pristine.addValidator(
  hashtagField,
  validateHashtagsFormat,
  'Хэштег должен начинаться с # и содержать только буквы и цифры. Максимум 20 символов'
);

pristine.addValidator(
  hashtagField,
  validateHashtagsUnique,
  'Хэштеги не должны повторяться'
);

pristine.addValidator(
  commentField,
  (value) => value.length <= MAX_COMMENT_LENGTH,
  'Комментарий не должен превышать 140 символов'
);

const updateScale = () => {
  scaleValue.value = `${currentScale}%`;
  previewImage.style.transform = `scale(${currentScale / SCALE_PERCENT_DIVISOR})`;
};

const onScaleSmallerClick = () => {
  currentScale = Math.max(SCALE_MIN, currentScale - SCALE_STEP);
  updateScale();
};

const onScaleBiggerClick = () => {
  currentScale = Math.min(SCALE_MAX, currentScale + SCALE_STEP);
  updateScale();
};

const updateEffect = (value) => {
  const effect = effects[currentEffect];

  if (currentEffect === 'none') {
    previewImage.style.removeProperty('filter');
    effectLevel.classList.add('hidden');
    effectLevelValue.value = '';
    return;
  }

  effectLevel.classList.remove('hidden');

  const filterValue = effect.unit
    ? `${value}${effect.unit}`
    : value;

  previewImage.style.filter = `${effect.filter}(${filterValue})`;
  effectLevelValue.value = value;
};

const onSliderUpdate = () => {
  const value = effectLevelSlider.noUiSlider.get();
  updateEffect(Number(value));
};

noUiSlider.create(effectLevelSlider, {
  start: effects.none.max,
  range: {
    min: effects.none.min,
    max: effects.none.max,
  },
  step: effects.none.step,
  connect: 'lower',
});

effectLevelSlider.noUiSlider.on('update', onSliderUpdate);

const onEffectChange = (evt) => {
  currentEffect = evt.target.value;
  const effect = effects[currentEffect];

  if (currentEffect === 'none') {
    updateEffect(0);
    return;
  }

  effectLevelSlider.noUiSlider.updateOptions({
    range: {
      min: effect.min,
      max: effect.max,
    },
    step: effect.step,
  });

  effectLevelSlider.noUiSlider.set(effect.max);
};

const resetEffect = () => {
  noneEffect.checked = true;
  currentEffect = noneEffect.value;
  updateEffect(0);
};

const resetPreview = () => {
  if (previewUrl) {
    URL.revokeObjectURL(previewUrl);
    previewUrl = null;
  }

  previewImage.src = defaultPreviewImage;

  effectsPreviews.forEach((effectPreview) => {
    effectPreview.style.removeProperty('background-image');
  });
};

const closeUploadForm = () => {
  if (uploadFormListenersController) {
    uploadFormListenersController.abort();
    uploadFormListenersController = null;
  }

  uploadOverlay.classList.add('hidden');
  document.body.classList.remove('modal-open');
  uploadForm.reset();
  uploadInput.value = '';
  pristine.reset();

  resetPreview();

  currentScale = SCALE_MAX;
  updateScale();
  resetEffect();
};

const closeMessage = () => {
  if (activeMessage) {
    activeMessage.remove();
    activeMessage = null;
  }
};

const onDocumentKeydown = (evt) => {
  if (!isEscapeKey(evt)) {
    return;
  }

  if (activeMessage) {
    closeMessage();

    if (uploadOverlay.classList.contains('hidden')) {
      document.removeEventListener('keydown', onDocumentKeydown);
    }

    return;
  }

  if (
    !uploadOverlay.classList.contains('hidden') &&
    document.activeElement !== hashtagField &&
    document.activeElement !== commentField
  ) {
    closeUploadForm();
    document.removeEventListener('keydown', onDocumentKeydown);
  }
};

const onMessageClick = (evt) => {
  if (
    evt.target === activeMessage ||
    evt.target.matches('.success__button, .error__button')
  ) {
    closeMessage();

    if (uploadOverlay.classList.contains('hidden')) {
      document.removeEventListener('keydown', onDocumentKeydown);
    }
  }
};

const showMessage = (template) => {
  const message = template.content.cloneNode(true);
  activeMessage = message.firstElementChild;

  activeMessage.addEventListener('click', onMessageClick);
  document.body.append(activeMessage);
  document.addEventListener('keydown', onDocumentKeydown);
};

const onUploadCancelClick = (evt) => {
  evt.preventDefault();
  closeUploadForm();
  document.removeEventListener('keydown', onDocumentKeydown);
};

const onUploadFormSubmit = (evt) => {
  evt.preventDefault();

  if (!pristine.validate()) {
    return;
  }

  submitButton.disabled = true;

  sendData(new FormData(uploadForm))
    .then(() => {
      closeUploadForm();
      document.removeEventListener('keydown', onDocumentKeydown);
      showMessage(successTemplate);
    })
    .catch(() => {
      showMessage(errorTemplate);
    })
    .finally(() => {
      submitButton.disabled = false;
    });
};

const addUploadFormListeners = () => {
  uploadFormListenersController = new AbortController();
  const { signal } = uploadFormListenersController;

  scaleSmaller.addEventListener('click', onScaleSmallerClick, { signal });
  scaleBigger.addEventListener('click', onScaleBiggerClick, { signal });
  effectsList.addEventListener('change', onEffectChange, { signal });
  uploadCancel.addEventListener('click', onUploadCancelClick, { signal });
  uploadForm.addEventListener('submit', onUploadFormSubmit, { signal });
};

const onUploadInputChange = () => {
  const file = uploadInput.files[0];

  if (!file) {
    return;
  }

  if (previewUrl) {
    URL.revokeObjectURL(previewUrl);
  }

  previewUrl = URL.createObjectURL(file);

  previewImage.src = previewUrl;

  effectsPreviews.forEach((effectPreview) => {
    effectPreview.style.backgroundImage = `url("${previewUrl}")`;
  });

  uploadOverlay.classList.remove('hidden');
  document.body.classList.add('modal-open');
  addUploadFormListeners();
  document.addEventListener('keydown', onDocumentKeydown);
};

uploadInput.addEventListener('change', onUploadInputChange);

updateScale();
resetEffect();
