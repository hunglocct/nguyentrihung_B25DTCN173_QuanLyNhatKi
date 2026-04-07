document.addEventListener('DOMContentLoaded', () => {
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const loginBtn = document.getElementById('loginBtn');


    // hiển thị thông báo lỗi
    const showError = (input, message) => {
        const errorId = input.id + 'Error';
        const errorElement = document.getElementById(errorId);
        if (errorElement) {
            errorElement.innerText = message;
        }
        input.classList.add('input-error');
    };
    // thong bao dăng nhap thanh cong
    function showToast(message) {
        const toast = document.getElementById("toast");
        toast.innerText = message;
        toast.classList.add("show");

        setTimeout(() => {
            toast.classList.remove("show");
        }, 3000);
    }

    // xóa thông báo lỗi
    const clearErrors = () => {
        document.querySelectorAll('.error-message').forEach(el => el.innerText = '');
        document.querySelectorAll('.input-error').forEach(el => el.classList.remove('input-error'));
    };

    // xử lý đăng nhập
    loginBtn.addEventListener('click', () => {
        clearErrors();

        const email = emailInput.value.trim();
        const password = passwordInput.value.trim();

        let isValid = true;

        if (!email) {
            showError(emailInput, 'Không được để trống!');
            isValid = false;
        }

        if (!password) {
            showError(passwordInput, 'Không được để trống!');
            isValid = false;
        }

        if (!isValid) return;


        if (email === 'admin' && password === 'admin') {
            localStorage.setItem('currentUser', JSON.stringify({ fullName: 'Administrator', email: 'admin', role: 'admin' }));
           showToast('Đăng admin thành công!');

            setTimeout(() => {
                window.location.href = './user_manager.html';
            }, 2000);
            
            return;
        }


        const users = JSON.parse(localStorage.getItem('users')) || [];


        const userFound = users.find(user => user.email === email && user.password === password);

        if (userFound) {
            localStorage.setItem('currentUser', JSON.stringify(userFound));
            showToast('Đăng Nhập thành công!');

            setTimeout(() => {
                window.location.href = '../index.html';
            }, 2000);

        } else {
            showError(emailInput, 'Email hoặc mật khẩu không chính xác!');
            showError(passwordInput, '');
        }
    });
});
