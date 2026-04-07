document.addEventListener('DOMContentLoaded', () => {
    const articleTableBody = document.getElementById('articleTableBody');
    const articleSearch = document.getElementById('articleSearch');
    const addArticleBtn = document.getElementById('addArticleBtn');
    const prevPageBtn = document.getElementById('prevPage');
    const nextPageBtn = document.getElementById('nextPage');
    const paginationNumbers = document.getElementById('paginationNumbers');
    const modalAdd = document.getElementById('modal-add');
    const modalTitle = document.getElementById('modalTitle');
    const addarSubmit = document.getElementById('addarSubmit');
    const addarCategory = document.getElementById('addarCategory');
    const formRow = document.querySelector('.form-row');

    let articles = JSON.parse(localStorage.getItem('articles')) || [
        { id: 1, title: 'Deadline đầu tiên của kỳ học', entriesId: 'IT', email: 'admin@example.com', userId: 1, content: 'Hôm nay mình vừa nộp xong bài tập lớn. Mệt nhưng thấy rất nhẹ nhõm!', mood: '😆 Happy', status: 'Riêng tư', image: '../assets/img/Bài viết 1.png', date: '2025-02-23' },
        { id: 2, title: 'Cà phê chiều chủ nhật', entriesId: 'Nấu ăn', email: 'user@example.com', userId: 2, content: 'Ngồi một mình trong quán quen, nghe nhạc lofi và viết vài dòng nhật ký...', mood: '😊 Happy', status: 'Công khai', image: '../assets/img/Bài viết 1.png', date: '2025-03-15' }
    ];

    let currentPage = 1;
    const itemsPerPage = 5;
    let filteredArticles = [...articles];
    let editId = null;


    const categories = JSON.parse(localStorage.getItem('categories')) || ['Nấu ăn', 'Du lịch', 'IT'];
    addarCategory.innerHTML = '<option value="">-- Select Category --</option>' + 
        categories.map(cat => `<option value="${cat}">${cat}</option>`).join('');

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
                    renderArticles();
                });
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

    // hiển thị danh sách bài viết
    const renderArticles = () => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        const paginatedArticles = filteredArticles.slice(startIndex, endIndex);
        const totalPages = Math.ceil(filteredArticles.length / itemsPerPage) || 1;

        articleTableBody.innerHTML = '';
        paginatedArticles.forEach((art) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><img src="${art.image}" alt="art" class="img-thumb"></td>
                <td>${art.title}</td>
                <td>${art.entriesId}</td>
                <td class="text-truncate">${art.content}</td>
                <td><span class="badge ${art.status === 'Công khai' ? 'badge-public' : 'badge-private'}">${art.status}</span></td>
                <td>
                    <select class="select-status" onchange="toggleArticleStatus(${art.id}, this.value)">
                        <option value="Công khai" ${art.status === 'Công khai' ? 'selected' : ''}>Công khai</option>
                        <option value="Riêng tư" ${art.status === 'Riêng tư' ? 'selected' : ''}>Riêng tư</option>
                    </select>
                </td>
                <td>
                    <div class="btn-actions">
                        <button class="btn-edit" onclick="editArticle(${art.id})">Sửa</button>
                        <button class="btn-delete" onclick="deleteArticle(${art.id})">Xóa</button>
                    </div>
                </td>
            `;
            articleTableBody.appendChild(tr);
        });

        renderPagination(totalPages);
        prevPageBtn.disabled = currentPage === 1;
        nextPageBtn.disabled = currentPage === totalPages;
    };

    // đóng modal
    window.nonadd = () => {
        modalAdd.style.display = 'none';
        formRow.reset();
        editId = null;
    };

    // mở modal thêm bài viết
    window.addArticle = () => {
        modalTitle.innerText = '📖 Add New Article';
        addarSubmit.innerText = 'Add';
        editId = null;
        modalAdd.style.display = 'block';
    };

    // mở modal sửa bài viết
    window.editArticle = (id) => {
        const art = articles.find(a => a.id === id);
        if (art) {
            editId = id;
            modalTitle.innerText = '📝 Edit Article';
            addarSubmit.innerText = 'Update';
            document.getElementById('addarTitle').value = art.title;
            document.getElementById('addarCategory').value = art.entriesId;
            document.getElementById('addarMood').value = art.mood;
            document.getElementById('addarContent').value = art.content;
            const statusRadios = document.getElementsByName('st');
            statusRadios.forEach(r => {
                if (r.value === (art.status === 'Công khai' ? 'Public' : 'Private')) r.checked = true;
            });
            modalAdd.style.display = 'block';
        }
    };

    if (addArticleBtn) {
        addArticleBtn.addEventListener('click', window.addArticle);
    }

    prevPageBtn.addEventListener('click', () => { if (currentPage > 1) { currentPage--; renderArticles(); } });
    nextPageBtn.addEventListener('click', () => {
        const totalPages = Math.ceil(filteredArticles.length / itemsPerPage) || 1;
        if (currentPage < totalPages) { currentPage++; renderArticles(); }
    });

    // thay đổi trạng thái bài viết
    window.toggleArticleStatus = (id, newStatus) => {
        articles = articles.map(art => art.id === id ? { ...art, status: newStatus } : art);
        localStorage.setItem('articles', JSON.stringify(articles));
        filteredArticles = filteredArticles.map(art => art.id === id ? { ...art, status: newStatus } : art);
        renderArticles();
    };

    // xóa bài viết
    window.deleteArticle = (id) => {
        if (confirm('Xóa bài viết này?')) {
            articles = articles.filter(art => art.id !== id);
            localStorage.setItem('articles', JSON.stringify(articles));
            const term = articleSearch.value.toLowerCase();
            filteredArticles = articles.filter(art => art.title.toLowerCase().includes(term) || art.content.toLowerCase().includes(term));
            const totalPages = Math.ceil(filteredArticles.length / itemsPerPage) || 1;
            if (currentPage > totalPages) currentPage = totalPages;
            renderArticles();
        }
    };

    // tìm kiếm bài viết
    articleSearch.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        filteredArticles = articles.filter(art => art.title.toLowerCase().includes(term) || art.content.toLowerCase().includes(term));
        currentPage = 1;
        renderArticles();
    });

    addarSubmit.addEventListener('click', () => {
        let title = document.getElementById('addarTitle').value.trim();
        let category = document.getElementById('addarCategory').value;
        let mood = document.getElementById('addarMood').value;
        let content = document.getElementById('addarContent').value.trim();
        let status = document.querySelector('input[name="st"]:checked').value;
        let fileInput = document.getElementById('file');

        if (!title || !content || !category) {
            alert('Vui lòng nhập đầy đủ thông tin!');
            return;
        }

        let image = '../assets/img/Bài viết 1.png'; 
        if (editId) {
            const currentArt = articles.find(a => a.id === editId);
            if (currentArt) image = currentArt.image;
        }

        if (fileInput.files.length > 0) {
            const reader = new FileReader();
            reader.onload = (e) => saveArticleData(e.target.result);
            reader.readAsDataURL(fileInput.files[0]);
        } else {
            saveArticleData(image);
        }

        // lưu dữ liệu bài viết
        function saveArticleData(imageData) {
            let loggedInUser = JSON.parse(localStorage.getItem('currentUser')) || { email: 'admin@example.com', id: 1 };
            
            if (editId) {
                articles = articles.map(art => art.id === editId ? {
                    ...art,
                    title,
                    entriesId: category,
                    content,
                    mood,
                    status: status === 'Public' ? 'Công khai' : 'Riêng tư',
                    image: imageData
                } : art);
            } else {
                let newArticle = {
                    id: Date.now(),
                    title: title,
                    entriesId: category,
                    userId: loggedInUser.id || 1,
                    email: loggedInUser.email || 'admin@example.com',
                    content: content,
                    mood: mood,
                    status: status === 'Public' ? 'Công khai' : 'Riêng tư',
                    image: imageData,
                    date: new Date().toISOString().split('T')[0]
                };
                articles.push(newArticle);
            }

            localStorage.setItem('articles', JSON.stringify(articles));
            filteredArticles = [...articles];
            const term = articleSearch.value.toLowerCase();
            if (term) {
                filteredArticles = articles.filter(art => art.title.toLowerCase().includes(term) || art.content.toLowerCase().includes(term));
            }
            renderArticles();
            window.nonadd();
        }
    });

    renderArticles();
});