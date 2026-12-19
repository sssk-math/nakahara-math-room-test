/* 数学LAB 共通ヘッダー・フッター */
(() => {
  const STUDENT_NUMBER_KEY = 'mathlab_number';
  const STUDENT_NICKNAME_KEY = 'mathlab_nickname';

  function readStorage(key) {
    try {
      return localStorage.getItem(key) || '';
    } catch (error) {
      return '';
    }
  }

  function getStudentLabel() {
    const number = readStorage(STUDENT_NUMBER_KEY);
    const nickname = readStorage(STUDENT_NICKNAME_KEY);

    if (!number) return '';
    if (number === '9999') return '9999　MathLAB MASTER';

    const formattedNumber = /^\d{4}$/.test(number)
      ? number[0] + '年' + number[1] + '組' + number.slice(2) + '番'
      : number;

    return formattedNumber + (nickname ? '　' + nickname : '');
  }

  function createHeader(slot) {
    const header = document.createElement('header');
    header.className = 'common-header';

    const student = document.createElement('div');
    student.className = 'common-student';
    student.textContent = getStudentLabel();

    const title = document.createElement('h1');
    title.className = 'common-title';
    title.textContent = slot.dataset.title || '数学LAB';

    const right = document.createElement('div');
    right.className = 'common-header-right';

    header.append(student, title, right);
    slot.replaceWith(header);
  }

  function createFooter(slot) {
    const footer = document.createElement('footer');
    footer.className = 'common-footer';
    footer.textContent = '©中原先生の数学部屋';
    slot.replaceWith(footer);
  }

  function initialize() {
    document.querySelectorAll('[data-common-header]').forEach(createHeader);
    document.querySelectorAll('[data-common-footer]').forEach(createFooter);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize, { once: true });
  } else {
    initialize();
  }
})();
