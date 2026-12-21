const DATA_URL = 'https://32.javascript.htmlacademy.pro/kekstagram/data';
const SEND_URL = 'https://32.javascript.htmlacademy.pro/kekstagram/';

const getData = async () => {
  const response = await fetch(DATA_URL);

  if (!response.ok) {
    throw new Error('Не удалось загрузить фотографии');
  }

  return response.json();
};

const sendData = async (formData) => {
  const response = await fetch(SEND_URL, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error('Не удалось отправить форму');
  }

  return response;
};

export { getData, sendData };
