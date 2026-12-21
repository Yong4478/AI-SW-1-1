/**
 * Contact 폼 — 유효성 검사
 *
 * 흐름: [input / focusout / submit 이벤트] → setState() → render()
 *  - values : 입력값
 *  - errors : 필드별 에러 메시지 ('' 이면 통과)
 *  - touched: 사용자가 한 번이라도 입력을 마친 필드인지 (처음부터 빨간 글씨로 다그치지 않기 위함)
 *  - status : 'idle' | 'submitting' | 'success' | 'failure'
 */
(() => {
  const form = document.querySelector('#contact-form');
  const submitButton = form.querySelector('button[type="submit"]');
  const statusElement = form.querySelector('.form-status');
  const counterElement = form.querySelector('#message-count');

  const FIELDS = ['name', 'email', 'message'];
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const MESSAGE_MIN = 10;
  const MESSAGE_MAX = Number(form.elements.message.getAttribute('maxlength'));
  const isDemoMode = !CONFIG.formspreeEndpoint;

  /* ==================================================
     검증 규칙: 값을 받아 에러 메시지를 돌려줌 (통과하면 '')
     ================================================== */
  const validators = {
    name: (value) => {
      if (!value) return '이름을 입력해 주세요.';
      if (value.length < 2) return '이름은 2자 이상 입력해 주세요.';
      return '';
    },
    email: (value) => {
      if (!value) return '이메일을 입력해 주세요.';
      if (!EMAIL_PATTERN.test(value)) return '이메일 형식이 올바르지 않습니다. 예: name@example.com';
      return '';
    },
    message: (value) => {
      if (!value) return '메시지를 입력해 주세요.';
      if (value.length < MESSAGE_MIN) return `메시지를 ${MESSAGE_MIN}자 이상 입력해 주세요. (지금 ${value.length}자)`;
      return '';
    },
  };

  const validateField = (name, value) => validators[name](value.trim());

  // { name: '...', email: '...', message: '...' } 형태로 모든 필드의 에러를 한 번에 계산
  const validateAll = (values) => Object.fromEntries(FIELDS.map((name) => [name, validateField(name, values[name])]));

  /* ==================================================
     상태
     ================================================== */
  const createInitialState = () => ({
    values: { name: '', email: '', message: '' },
    errors: { name: '', email: '', message: '' },
    touched: { name: false, email: false, message: false },
    status: 'idle',
  });

  let state = createInitialState();

  const setState = (changes) => {
    state = { ...state, ...changes };
    render();
  };

  /* ==================================================
     렌더링: state → 화면
     ================================================== */
  const statusMessages = {
    idle: '',
    submitting: '',
    success: isDemoMode
      ? '메시지가 접수되었습니다. (데모 모드라 실제로 전송되지는 않았어요)'
      : '메시지를 보냈습니다. 확인 후 답장드릴게요.',
    failure: '메시지를 보내지 못했습니다. 잠시 뒤 다시 시도하거나 이메일로 연락해 주세요.',
  };

  const render = () => {
    const { values, errors, touched, status } = state;

    FIELDS.forEach((name) => {
      const input = form.elements[name];
      const errorElement = form.querySelector(`#${name}-error`);
      const visibleError = touched[name] ? errors[name] : '';

      errorElement.textContent = visibleError;
      input.classList.toggle('is-invalid', Boolean(visibleError));
      input.classList.toggle('is-valid', touched[name] && !errors[name]);
      input.setAttribute('aria-invalid', String(Boolean(visibleError)));
    });

    counterElement.textContent = `${values.message.length} / ${MESSAGE_MAX}`;

    const isSubmitting = status === 'submitting';
    submitButton.disabled = isSubmitting;
    submitButton.textContent = isSubmitting ? '보내는 중...' : '메시지 보내기';

    statusElement.textContent = statusMessages[status];
    statusElement.classList.toggle('is-success', status === 'success');
    statusElement.classList.toggle('is-failure', status === 'failure');
  };

  /* ==================================================
     전송
     ================================================== */
  const sendMessage = async (values) => {
    if (isDemoMode) {
      // 실제 전송 대신 0.8초 기다리는 흉내 (config.js에 Formspree 주소를 넣으면 실제 전송)
      await new Promise((resolve) => setTimeout(resolve, 800));
      return;
    }

    const response = await fetch(CONFIG.formspreeEndpoint, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify(values),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
  };

  /* ==================================================
     이벤트
     ================================================== */

  // input: 글자를 칠 때마다 값과 에러를 갱신 (이미 검사를 시작한 필드는 즉시 피드백)
  form.addEventListener('input', (event) => {
    const { name, value } = event.target;
    if (!FIELDS.includes(name)) return;

    setState({
      values: { ...state.values, [name]: value },
      errors: { ...state.errors, [name]: validateField(name, value) },
      // 성공 메시지가 떠 있는 상태에서 다시 입력하면 메시지 지우기
      status: state.status === 'success' || state.status === 'failure' ? 'idle' : state.status,
    });
  });

  // focusout: 내용을 입력하고 칸을 벗어나면 그때부터 에러 표시 시작
  form.addEventListener('focusout', (event) => {
    const { name, value } = event.target;
    if (!FIELDS.includes(name) || state.touched[name] || value.trim() === '') return;

    setState({ touched: { ...state.touched, [name]: true } });
  });

  // submit: 기본 제출(페이지 새로고침)을 막고 전체 검사 → 통과하면 전송
  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const errors = validateAll(state.values);
    const touched = { name: true, email: true, message: true };
    const firstInvalidField = FIELDS.find((name) => errors[name]);

    if (firstInvalidField) {
      setState({ errors, touched, status: 'idle' });
      form.elements[firstInvalidField].focus(); // 첫 번째 잘못된 칸으로 이동
      return;
    }

    setState({ errors, touched, status: 'submitting' });

    try {
      const trimmedValues = Object.fromEntries(FIELDS.map((name) => [name, state.values[name].trim()]));
      await sendMessage(trimmedValues);
      form.reset();
      setState({ ...createInitialState(), status: 'success' });
    } catch (error) {
      setState({ status: 'failure' });
    }
  });

  render();
})();
