import { isEscapeKey } from './util.js';

const COMMENTS_PER_PORTION = 5;
const COMMENT_AVATAR_SIZE = 35;

const bigPicture = document.querySelector('.big-picture');
const bigPictureImage = bigPicture.querySelector('.big-picture__img img');
const likesCount = bigPicture.querySelector('.likes-count');
const shownCommentsCount = bigPicture.querySelector('.social__comment-shown-count');
const totalCommentsCount = bigPicture.querySelector('.social__comment-total-count');
const socialCaption = bigPicture.querySelector('.social__caption');
const socialComments = bigPicture.querySelector('.social__comments');
const commentCount = bigPicture.querySelector('.social__comment-count');
const commentsLoader = bigPicture.querySelector('.comments-loader');
const closeButton = bigPicture.querySelector('.big-picture__cancel');

let currentComments = [];
let renderedCommentsCount = 0;
let onDocumentKeydown;

const renderComments = (comments) => {
  const fragment = document.createDocumentFragment();

  comments.forEach(({ avatar, name, message }) => {
    const comment = document.createElement('li');
    comment.classList.add('social__comment');

    const avatarImage = document.createElement('img');
    avatarImage.classList.add('social__picture');
    avatarImage.src = avatar;
    avatarImage.alt = name;
    avatarImage.width = COMMENT_AVATAR_SIZE;
    avatarImage.height = COMMENT_AVATAR_SIZE;

    const commentText = document.createElement('p');
    commentText.classList.add('social__text');
    commentText.textContent = message;

    comment.append(avatarImage);
    comment.append(commentText);
    fragment.append(comment);
  });

  socialComments.append(fragment);
};

const onCommentsLoaderClick = () => {
  const nextComments = currentComments.slice(
    renderedCommentsCount,
    renderedCommentsCount + COMMENTS_PER_PORTION
  );

  renderComments(nextComments);

  renderedCommentsCount += nextComments.length;

  shownCommentsCount.textContent = renderedCommentsCount;

  if (renderedCommentsCount >= currentComments.length) {
    commentsLoader.classList.add('hidden');
  }
};

const onCloseButtonClick = () => {
  bigPicture.classList.add('hidden');
  document.body.classList.remove('modal-open');
  closeButton.removeEventListener('click', onCloseButtonClick);
  document.removeEventListener('keydown', onDocumentKeydown);
  onDocumentKeydown = null;
  commentsLoader.removeEventListener('click', onCommentsLoaderClick);
};

const openBigPicture = (photo) => {
  bigPicture.classList.remove('hidden');
  document.body.classList.add('modal-open');
  closeButton.addEventListener('click', onCloseButtonClick);
  onDocumentKeydown = (evt) => {
    if (isEscapeKey(evt) && !bigPicture.classList.contains('hidden')) {
      onCloseButtonClick();
    }
  };
  document.addEventListener('keydown', onDocumentKeydown);
  commentsLoader.addEventListener('click', onCommentsLoaderClick);

  bigPictureImage.src = photo.url;
  bigPictureImage.alt = photo.description;
  likesCount.textContent = photo.likes;
  totalCommentsCount.textContent = photo.comments.length;
  socialCaption.textContent = photo.description;

  socialComments.innerHTML = '';
  currentComments = photo.comments;
  renderedCommentsCount = 0;

  commentCount.classList.remove('hidden');
  commentsLoader.classList.remove('hidden');

  onCommentsLoaderClick();
};

export { openBigPicture };
