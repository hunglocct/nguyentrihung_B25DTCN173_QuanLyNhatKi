document.addEventListener('DOMContentLoaded', () => {
    const userTableBody = document.getElementById('userTableBody');
    const userSearch = document.getElementById('userSearch');
    const userCount = document.getElementById('userCount');
    const prevPageBtn = document.getElementById('prevPageUser');
    const nextPageBtn = document.getElementById('nextPageUser');
    const paginationNumbers = document.getElementById('paginationNumbersUser');

    let users = JSON.parse(localStorage.getItem('users')) || [];
    let currentFilteredUsers = [...users];
    let currentPage = 1;
    const itemsPerPage = 5;

    // hiển thị phân trang
    const renderPagination = (totalPages) => {
        paginationNumbers.innerHTML = '';
        const createPageBox = (num, isActive = false) => {
            const span = document.createElement('span');
            span.className = `p-num ${isActive ? 'active' : ''}`;
            span.innerText = num;
            if (num !== '...') {
                span.addEventListener('click', () => {
                    currentPage = num;
                    renderUsers();
                });
            } else {
                span.className = 'p-dots';
            }
            return span;
        };

        if (totalPages <= 7) {
            for (let i = 1; i <= totalPages; i++) paginationNumbers.appendChild(createPageBox(i, i === currentPage));
        } else {
            if (currentPage <= 3) {
                for (let i = 1; i <= 3; i++) paginationNumbers.appendChild(createPageBox(i, i === currentPage));
                paginationNumbers.appendChild(createPageBox('...'));
                for (let i = totalPages - 2; i <= totalPages; i++) paginationNumbers.appendChild(createPageBox(i, i === currentPage));
            } else if (currentPage >= totalPages - 2) {
                for (let i = 1; i <= 3; i++) paginationNumbers.appendChild(createPageBox(i, i === currentPage));
                paginationNumbers.appendChild(createPageBox('...'));
                for (let i = totalPages - 2; i <= totalPages; i++) paginationNumbers.appendChild(createPageBox(i, i === currentPage));
            } else {
                paginationNumbers.appendChild(createPageBox(1));
                paginationNumbers.appendChild(createPageBox('...'));
                paginationNumbers.appendChild(createPageBox(currentPage, true));
                paginationNumbers.appendChild(createPageBox('...'));
                paginationNumbers.appendChild(createPageBox(totalPages));
            }
        }
    };

    // hiển thị danh sách người dùng
    const renderUsers = () => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        const paginatedUsers = currentFilteredUsers.slice(startIndex, endIndex);
        const totalPages = Math.ceil(currentFilteredUsers.length / itemsPerPage) || 1;

        userTableBody.innerHTML = '';
        userCount.innerText = `${currentFilteredUsers.length} Users`;

        paginatedUsers.forEach((user) => {
            const tr = document.createElement('tr');
            

            if (!user.status) user.status = 'hoạt động';

            tr.innerHTML = `
                <td>
                    <div class="user-info">
                        <div class="avatar-circle-text">${user.fullName.charAt(0).toUpperCase()}</div>
                        <div class="user-meta">
                            <p class="user-name">${user.fullName}</p>
                            <p class="user-handle">@${user.fullName.split(' ')[0].toLowerCase()}</p>
                        </div>
                    </div>
                </td>
                <td><span class="status-text">${user.status}</span></td>
                <td class="email-text">${user.email}</td>
                <td>
                    <div class="action-group">
                        <button class="action-btn" onclick="toggleStatus('${user.email}')">${user.status === 'hoạt động' ? 'block' : 'unblock'}</button>
                        <button class="action-delete" style="color: red; margin-left:10px; cursor:pointer; border-radius: 15px; border: none;" onclick="deleteUser('${user.email}')">Xóa</button>
                    </div>
                </td>
            `;
            userTableBody.appendChild(tr);
        });

        renderPagination(totalPages);
        prevPageBtn.disabled = currentPage === 1;
        nextPageBtn.disabled = currentPage === totalPages;
    };

    // thay đổi trạng thái người dùng
    window.toggleStatus = (email) => {
        const user = users.find(u => u.email === email);
        if (user) {
            user.status = user.status === 'hoạt động' ? 'bị chặn' : 'hoạt động';
            localStorage.setItem('users', JSON.stringify(users));
            
            // Cập nhật lại list filter
            const term = userSearch.value.toLowerCase();
            currentFilteredUsers = users.filter(u => 
                u.fullName.toLowerCase().includes(term) || 
                u.email.toLowerCase().includes(term)
            );
            renderUsers();
        }
    };

    // xóa người dùng
    window.deleteUser = (email) => {
        const userIndex = users.findIndex(u => u.email === email);
        if (userIndex !== -1 && confirm(`Bạn có chắc muốn xóa người dùng ${users[userIndex].fullName}?`)) {
            users.splice(userIndex, 1);
            localStorage.setItem('users', JSON.stringify(users));
            
            const term = userSearch.value.toLowerCase();
            currentFilteredUsers = users.filter(u => 
                u.fullName.toLowerCase().includes(term) || 
                u.email.toLowerCase().includes(term)
            );
            const totalPages = Math.ceil(currentFilteredUsers.length / itemsPerPage) || 1;
            if (currentPage > totalPages) currentPage = totalPages;
            
            renderUsers();
        }
    };

    // tìm kiếm người dùng
    userSearch.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        currentFilteredUsers = users.filter(user => 
            user.fullName.toLowerCase().includes(searchTerm) || 
            user.email.toLowerCase().includes(searchTerm)
        );
        currentPage = 1;
        renderUsers();
    });

    prevPageBtn && prevPageBtn.addEventListener('click', () => { if (currentPage > 1) { currentPage--; renderUsers(); } });
    nextPageBtn && nextPageBtn.addEventListener('click', () => {
        const totalPages = Math.ceil(currentFilteredUsers.length / itemsPerPage) || 1;
        if (currentPage < totalPages) { currentPage++; renderUsers(); }
    });


    renderUsers();
});
