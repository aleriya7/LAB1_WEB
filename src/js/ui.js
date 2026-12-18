const retryControl = document.querySelector('#network-retry');
let retryAction;

if (retryControl) {
    retryControl.querySelector('button').addEventListener('click', () => {
        if (retryAction) retryAction();
    });
}

export function setLoading(active, text = 'Загрузка данных…') {
    const loading = document.querySelector('#network-loading');
    loading.textContent = text;
    loading.hidden = !active;
}

export function clearRequestError() {
    document.querySelector('#network-error').hidden = true;
}

export function showRequestError(error, message, retry) {
    console.error(message, error);
    document.querySelector('#network-error-text').textContent = message;
    retryAction = retry;
    retryControl.hidden = !retry;
    document.querySelector('#network-error').hidden = false;
}
