// ===== TOAST =====
function showToast(message) {
    let toast = document.getElementById("toast");

    if (!toast) {
        toast = document.createElement("div");
        toast.id = "toast";
        toast.style.cssText = `
            min-width: 500px;
            height: 40px;
            background: #a724a0;
            color: #fff;
            font-size: 20px;
            font-weight: bold;
            text-align: center;
            padding: 10px;
            position: fixed;
            
            right: 35%;
            left: 35%;
            border-radius: 5px;
            top: 30px;
            z-index: 9999;
            opacity: 0;
            transition: 0.3s;
        `;
        document.body.appendChild(toast);
    }

    toast.innerText = message;
    toast.style.opacity = "1";

    clearTimeout(toast.hideTimeout); 
    toast.hideTimeout = setTimeout(() => {
        toast.style.opacity = "0";
    }, 2000);
}


// ===== CHECK LOGIN + ADMIN =====
function checkLoginStatus() {

    const path = window.location.pathname;

    const isHomePage = path.endsWith('index.html') || path === '/';
    const loginPagePath = isHomePage ? './pages/login.html' : '../pages/login.html';

    const isAuthPage = path.includes('login.html') || path.includes('register.html');

    const loggedInUser = localStorage.getItem('currentUser');

    // 🔥 danh sách trang admin
    const adminPages = [
        'article_manager.html',
        'entries_manager.html',
        'user_manager.html'
    ];

    const isAdminPage = adminPages.some(page => path.includes(page));

    // ❌ chưa login
    if (!loggedInUser && !isAuthPage) {
        showToast("Vui lòng đăng nhập");

        setTimeout(() => {
            window.location.href = loginPagePath;
        }, 2000);

        return; // 🔥 QUAN TRỌNG
    }

    // ❌ không phải admin mà vào admin
    if (loggedInUser && isAdminPage) {
        const user = JSON.parse(loggedInUser);

        if (user.role !== 'admin') {
            showToast("Không có quyền truy cập");

            setTimeout(() => {
                window.location.href = loginPagePath;
            }, 1200);

            return;
        }
    }
}

checkLoginStatus();


// ===== SAU KHI LOAD =====
document.addEventListener('DOMContentLoaded', () => {

    // ===== LOGOUT (fix chuẩn) =====
    document.querySelectorAll('.logout-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();

            localStorage.removeItem('currentUser');

            const path = window.location.pathname;
            const isHomePage = path.endsWith('index.html') || path === '/';
            const loginPagePath = isHomePage ? './pages/login.html' : '../pages/login.html';

            showToast("Đã đăng xuất!");

            setTimeout(() => {
                window.location.href = loginPagePath;
            }, 1200);
        });
    });


    // ===== HIỂN THỊ USER VÀ AVATAR DÙNG CHUNG =====
    const loggedInUserStr = localStorage.getItem('currentUser');

    if (loggedInUserStr) {
        try {
            const user = JSON.parse(loggedInUserStr);

            const accountDisp = document.getElementById('accountDisplay');
            if (accountDisp && user.fullName) {
                accountDisp.innerText = user.fullName;
            }

            // Cập nhật avatar trên header (của toàn trang)
            if (user.avatar) {
                document.querySelectorAll('.header-avatar, .small-avatar').forEach(img => {
                    img.src = user.avatar;
                });
            }
        } catch (e) {
            console.error("User lỗi JSON");
        }
    }

    // ===== ĐỔI ẢNH ĐẠI DIỆN =====
    document.addEventListener('change', (e) => {
        if (e.target && e.target.id === 'avatarUploadInput') {
             const file = e.target.files[0];
             if (file) {
                 const reader = new FileReader();
                 reader.onload = (ev) => {
                     const imgData = ev.target.result;
                     const userStr = localStorage.getItem('currentUser');
                     if(userStr) {
                         const user = JSON.parse(userStr);
                         user.avatar = imgData;
                         localStorage.setItem('currentUser', JSON.stringify(user));
                         
                         const usersStr = localStorage.getItem('users');
                         if(usersStr) {
                             const usersList = JSON.parse(usersStr);
                             const userIdx = usersList.findIndex(u => u.email === user.email);
                             if(userIdx !== -1) {
                                 usersList[userIdx].avatar = imgData;
                                 localStorage.setItem('users', JSON.stringify(usersList));
                             }
                         }
                         showToast('Cập nhật ảnh đại diện thành công!');
                         setTimeout(() => window.location.reload(), 1000);
                     }
                 };
                 reader.readAsDataURL(file);
             }
        }
    });

    // ===== ĐỔI MẬT KHẨU ======
    const pwdModalHtml = `
      <div id="passwordModal" class="modal-detail-overlay" style="display:none; position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.5); z-index:9999; justify-content:center; align-items:center;">
        <div style="width: 400px; padding: 20px; border-radius: 10px; background: white; box-shadow: 0 4px 10px rgba(0,0,0,0.3);">
          <h2 style="margin-bottom: 20px;">Đổi mật khẩu</h2>
          <div style="display: flex; flex-direction: column; gap: 15px;">
            <input type="password" id="currentPasswordInput" placeholder="Mật khẩu hiện tại" style="padding: 10px; border: 1px solid #ccc; border-radius: 5px;">
            <input type="password" id="newPasswordInput" placeholder="Mật khẩu mới" style="padding: 10px; border: 1px solid #ccc; border-radius: 5px;">
            <input type="password" id="confirmPasswordInput" placeholder="Xác nhận mật khẩu mới" style="padding: 10px; border: 1px solid #ccc; border-radius: 5px;">
            <div style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 10px;">
              <button onclick="document.getElementById('passwordModal').style.display='none'" style="padding: 10px 15px; border: none; background: #eee; cursor: pointer; border-radius: 5px;">Hủy</button>
              <button id="submitPwdBtn" style="padding: 10px 15px; border: none; background: #007bff; color: white; cursor: pointer; border-radius: 5px;">Cập nhật</button>
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.insertAdjacentHTML('beforeend', pwdModalHtml);

    // ===== VIEW PROFILE MODAL ======
    const profModalHtml = `
      <div id="profileModal" class="modal-detail-overlay" style="display:none; position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.5); z-index:9999; justify-content:center; align-items:center;">
        <div style="width: 400px; padding: 20px; border-radius: 10px; background: white; box-shadow: 0 4px 10px rgba(0,0,0,0.3); text-align: center;">
          <h2 style="margin-bottom: 20px;">Hồ sơ của tôi</h2>
          <img id="profileModalAvatar" src="" alt="Avatar" style="width:100px; height:100px; border-radius:50%; object-fit:cover; margin-bottom: 15px;">
          <div style="display: flex; flex-direction: column; gap: 10px; text-align: left; font-size: 16px;">
            <p><strong>Họ và tên:</strong> <span id="profileModalName"></span></p>
            <p><strong>Email:</strong> <span id="profileModalEmail"></span></p>
            <p><strong>Vai trò:</strong> <span id="profileModalRole"></span></p>
            <p><strong>Trạng thái:</strong> <span id="profileModalStatus" style="color: green; font-weight: bold;"></span></p>
          </div>
          <div style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px;">
            <button onclick="document.getElementById('profileModal').style.display='none'" style="padding: 10px 20px; border: none; background: #007bff; color: white; cursor: pointer; border-radius: 5px; font-weight: bold;">Đóng</button>
          </div>
        </div>
      </div>
    `;
    document.body.insertAdjacentHTML('beforeend', profModalHtml);

    document.addEventListener('click', (e) => {
        if (e.target && e.target.id === 'viewProfileBtn') {
            e.preventDefault();
            const currentObj = localStorage.getItem('currentUser');
            if (currentObj) {
                const currentUser = JSON.parse(currentObj);
                document.getElementById('profileModalAvatar').src = currentUser.avatar || 'assets/img/Avatar (1).png';
                document.getElementById('profileModalName').innerText = currentUser.fullName || 'User';
                document.getElementById('profileModalEmail').innerText = currentUser.email || 'N/A';
                document.getElementById('profileModalRole').innerText = currentUser.role || 'user';
                document.getElementById('profileModalStatus').innerText = currentUser.status || 'hoạt động';
                
                document.getElementById('profileModal').style.display = 'flex';
            }
        }
        if (e.target && e.target.id === 'changePasswordBtn') {
             e.preventDefault();
             document.getElementById('passwordModal').style.display = 'flex';
        }
        if (e.target && e.target.id === 'submitPwdBtn') {
            const currentObj = localStorage.getItem('currentUser');
            if(!currentObj) return;
            const currentUser = JSON.parse(currentObj);
            
            const currInput = document.getElementById('currentPasswordInput').value;
            const newPwd = document.getElementById('newPasswordInput').value;
            const confirmNew = document.getElementById('confirmPasswordInput').value;

            const usersList = JSON.parse(localStorage.getItem('users') || '[]');
            const userInDb = usersList.find(u => u.email === currentUser.email);

            if(!userInDb) return;
            if(currInput !== userInDb.password) {
                showToast("Mật khẩu hiện tại không đúng");
                return;
            }
            if(!newPwd || newPwd !== confirmNew) {
                showToast("Mật khẩu mới không khớp hoặc trống");
                return;
            }

            userInDb.password = newPwd;
            localStorage.setItem('users', JSON.stringify(usersList));
            
            currentUser.password = newPwd;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));

            showToast("Đổi mật khẩu thành công!");
            document.getElementById('passwordModal').style.display = 'none';

            document.getElementById('currentPasswordInput').value = '';
            document.getElementById('newPasswordInput').value = '';
            document.getElementById('confirmPasswordInput').value = '';
        }
    });

});