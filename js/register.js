document.addEventListener('DOMContentLoaded', () => {
    const firstNameInput = document.getElementById('firstName');
    const lastNameInput = document.getElementById('lastName');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirmPassword');
    const registerBtn = document.getElementById('registerBtn');


    // hiển thị thông báo lỗi
    const showError = (input, message) => {
        const errorId = input.id + 'Error';
        const errorElement = document.getElementById(errorId);
        if (errorElement) {
            errorElement.innerText = message;
        }
        input.classList.add('input-error');
    };


    // xóa thông báo lỗi
    const clearErrors = () => {
        document.querySelectorAll('.error-message').forEach(el => el.innerText = '');
        document.querySelectorAll('.input-error').forEach(el => el.classList.remove('input-error'));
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
    // xử lý đăng ký
    registerBtn.addEventListener('click', () => {
        clearErrors();

        const firstName = firstNameInput.value.trim();
        const lastName = lastNameInput.value.trim();
        const email = emailInput.value.trim();
        const password = passwordInput.value.trim();
        const confirmPassword = confirmPasswordInput.value.trim();

        let isValid = true;


        if (!firstName) { showError(firstNameInput, 'Không được để trống!'); isValid = false; }
        if (!lastName) { showError(lastNameInput, 'Không được để trống!'); isValid = false; }
        

        if (!email) {
            showError(emailInput, 'Không được để trống!');
            isValid = false;
        } else {
           const emailRegex = /^[^\s@]+@gmail\.com$/;
            if (!emailRegex.test(email)) {
                showError(emailInput, 'Email không đúng định dạng!');
                isValid = false;
            }
        }


        if (!password) {
            showError(passwordInput, 'Không được để trống!');
            isValid = false;
        } else if (password.length < 6) {
            showError(passwordInput, 'Mật khẩu phải ≥ 6 ký tự!');
            isValid = false;
        }


        if (!confirmPassword) {
            showError(confirmPasswordInput, 'Không được để trống!');
            isValid = false;
        } else if (password !== confirmPassword) {
            showError(confirmPasswordInput, 'Mật khẩu không khớp!');
            isValid = false;
        }

        if (!isValid) return;


        const users = JSON.parse(localStorage.getItem('users')) || [];


        if (users.some(user => user.email === email)) {
            showError(emailInput, 'Email đã tồn tại!');
            return;
        }


        const newUser = {
            fullName: `${firstName} ${lastName}`,
            email,
            password
        };

        users.push(newUser);
        localStorage.setItem('users', JSON.stringify(users));
showToast('Đăng ký thành công!');

setTimeout(() => {
    window.location.href = 'login.html';
}, 2000);
    });
});
