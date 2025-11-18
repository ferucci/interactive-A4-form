/**
 * Класс для управления интерактивной формой
 */
class InteractiveForm {
  constructor() {
    // Конфигурация полей формы
    this.fieldsConfig = {
      'series-number-field': { length: 20, type: 'alphanumeric' },
      'lastname-field': { length: 36, type: 'text' },
      'firstname-field': { length: 36, type: 'text' },
      'middlename-field': { length: 36, type: 'text' },
      'amount-rubles': { length: 13, type: 'numeric' },
      'amount-kopecks': { length: 2, type: 'numeric' },
      'date-field': { length: 10, type: 'date' }
    };

    // Инициализация формы
    this.init();
  }

  /**
   * Инициализация формы - создание всех полей ввода
   */
  init() {
    for (const [fieldId, config] of Object.entries(this.fieldsConfig)) {
      this.createField(fieldId, config);
    }

    // Установка обработчиков событий
    this.setupEventListeners();
  }

  /**
   * Создание поля ввода с заданным количеством ячеек
   * @param {string} fieldId - ID контейнера для поля
   * @param {Object} config - Конфигурация поля
   */
  createField(fieldId, config) {
    const container = document.getElementById(fieldId);

    if (!container) return;

    for (let i = 0; i < config.length; i++) {
      const letterDiv = document.createElement('div');
      letterDiv.className = 'letter';

      const input = document.createElement('input');
      input.type = 'text';
      input.className = 'letter-input';
      input.maxLength = 1;
      input.dataset.index = i;
      input.dataset.field = fieldId;

      // Добавление специальных обработчиков для поля даты
      if (config.type === 'date') {
        input.dataset.datePart = this.getDatePart(i);
      }

      letterDiv.appendChild(input);
      container.appendChild(letterDiv);
    }
  }

  /**
   * Определение части даты по индексу
   * @param {number} index - Индекс в поле даты
   * @returns {string} - Часть даты (day, month, year)
   */
  getDatePart(index) {
    if (index < 2) return 'day';
    if (index < 4) return 'month';
    return 'year';
  }

  /**
   * Установка обработчиков событий для всех полей ввода
   */
  setupEventListeners() {
    document.addEventListener('input', this.handleInput.bind(this));
    document.addEventListener('keydown', this.handleKeydown.bind(this));
    document.addEventListener('paste', this.handlePaste.bind(this));
  }

  /**
   * Обработка ввода данных
   * @param {Event} event - Событие ввода
   */
  handleInput(event) {
    const input = event.target;
    if (!input.classList.contains('letter-input')) return;

    const fieldId = input.dataset.field;
    const config = this.fieldsConfig[fieldId];

    // Валидация ввода
    if (config.type === 'numeric' && !/^\d?$/.test(input.value)) {
      input.value = '';
      return;
    }

    // Переход к следующему полю при вводе символа
    if (input.value.length === 1) {
      this.focusNextInput(input);
    }
  }

  /**
   * Обработка нажатия клавиш
   * @param {Event} event - Событие клавиши
   */
  handleKeydown(event) {
    const input = event.target;
    if (!input.classList.contains('letter-input')) return;

    const fieldId = input.dataset.field;
    const index = parseInt(input.dataset.index);

    switch (event.key) {
      case 'Backspace':
        // Если поле пустое, перейти к предыдущему полю и удалить его содержимое
        if (input.value === '') {
          event.preventDefault();
          this.focusPrevInput(input);
        }
        break;

      case 'ArrowLeft':
        event.preventDefault();
        this.focusPrevInput(input);
        break;

      case 'ArrowRight':
        event.preventDefault();
        this.focusNextInput(input);
        break;

      case 'ArrowUp':
      case 'ArrowDown':
        // Перемещение между строками (не реализовано в этом примере)
        break;
    }
  }

  /**
   * Обработка вставки данных
   * @param {Event} event - Событие вставки
   */
  handlePaste(event) {
    const input = event.target;
    if (!input.classList.contains('letter-input')) return;

    event.preventDefault();

    const pastedData = (event.clipboardData || window.clipboardData).getData('text');
    const fieldId = input.dataset.field;
    const config = this.fieldsConfig[fieldId];

    // Начинаем с текущего инпута
    let currentInput = input;

    for (let i = 0; i < pastedData.length; i++) {
      const char = pastedData[i];

      // Валидация в зависимости от типа поля
      if (config.type === 'numeric' && !/\d/.test(char)) {
        continue;
      }

      // Установка значения и переход к следующему полю
      currentInput.value = char;
      currentInput = this.focusNextInput(currentInput);

      // Если достигнут конец поля, прекращаем вставку
      if (!currentInput) break;
    }
  }

  /**
   * Переход к следующему полю ввода
   * @param {HTMLInputElement} currentInput - Текущее поле ввода
   * @returns {HTMLInputElement} - Следующее поле ввода или null, если его нет
   */
  focusNextInput(currentInput) {
    const fieldId = currentInput.dataset.field;
    const currentIndex = parseInt(currentInput.dataset.index);
    const nextIndex = currentIndex + 1;

    // Поиск следующего поля в той же группе
    const nextInput = document.querySelector(`input[data-field="${fieldId}"][data-index="${nextIndex}"]`);

    if (nextInput) {
      nextInput.focus();
      return nextInput;
    }

    return null;
  }

  /**
   * Переход к предыдущему полю ввода
   * @param {HTMLInputElement} currentInput - Текущее поле ввода
   * @returns {HTMLInputElement} - Предыдущее поле ввода или null, если его нет
   */
  focusPrevInput(currentInput) {
    const fieldId = currentInput.dataset.field;
    const currentIndex = parseInt(currentInput.dataset.index);
    const prevIndex = currentIndex - 1;

    // Поиск предыдущего поля в той же группе
    const prevInput = document.querySelector(`input[data-field="${fieldId}"][data-index="${prevIndex}"]`);

    if (prevInput) {
      prevInput.focus();
      // Очистка значения при переходе назад с Backspace
      if (event && event.key === 'Backspace') {
        prevInput.value = '';
      }
      return prevInput;
    }

    return null;
  }

  /**
   * Получение данных формы в виде объекта
   * @returns {Object} - Данные формы
   */
  getFormData() {
    const data = {};

    for (const fieldId of Object.keys(this.fieldsConfig)) {
      const inputs = document.querySelectorAll(`input[data-field="${fieldId}"]`);
      let value = '';

      inputs.forEach(input => {
        value += input.value || ' ';
      });

      data[fieldId] = value.trim();
    }

    return data;
  }

  /**
   * Очистка всех полей формы
   */
  clearForm() {
    const inputs = document.querySelectorAll('.letter-input');
    inputs.forEach(input => {
      input.value = '';
    });

    // Фокус на первом поле
    const firstInput = document.querySelector('.letter-input');
    if (firstInput) firstInput.focus();
  }
}

// Инициализация формы после загрузки DOM
document.addEventListener('DOMContentLoaded', () => {
  window.interactiveForm = new InteractiveForm();
});