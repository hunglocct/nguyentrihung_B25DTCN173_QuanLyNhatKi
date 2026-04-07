document.addEventListener('DOMContentLoaded', () => {
    const myPostsGrid = document.getElementById('myPostsGrid');
    const prevPageBtn = document.getElementById('prevPage');
    const nextPageBtn = document.getElementById('nextPage');
    const paginationNumbers = document.getElementById('paginationNumbers');
    const articleSearch = document.getElementById('articleSearch');
    const addArticleBtn = document.getElementById('addArticleBtn');
    const modalAdd = document.getElementById('modal-add');
    const modalTitle = document.getElementById('modalTitle');
    const addarSubmit = document.getElementById('addarSubmit');
    const addarCategory = document.getElementById('addarCategory');

    let articles = JSON.parse(localStorage.getItem('articles')) || [];
    // Bấm vào avatar để ẩn/hiện menu
    avatarBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdownMenu.classList.toggle('show');
    });

    // Bấm ra ngoài để đóng menu
    window.addEventListener('click', () => {
        if (dropdownMenu.classList.contains('show')) {
            dropdownMenu.classList.remove('show');
        }
    });

    // Lấy thông tin người dùng đang đăng nhập
    let currentUser = { email: 'unknown@example.com', id: 0 };
    const loggedInUserStr = localStorage.getItem('currentUser');
    if (loggedInUserStr) {
        try {
            currentUser = JSON.parse(loggedInUserStr);
        } catch (e) {
            console.error('Lỗi khi đọc người dùng hiện tại');
        }
    }

    let userEmail = currentUser.email || 'unknown@example.com';
    let myArticles = articles.filter(art => art.email === userEmail).sort((a, b) => new Date(b.date) - new Date(a.date));

    let currentPage = 1;
    const itemsPerPage = 6;
    let filteredArticles = [...myArticles];
    let editId = null;
    let currentDetailArticleId = null;


    const categories = JSON.parse(localStorage.getItem('categories')) || ['Nấu ăn', 'Du lịch', 'IT'];
    if (addarCategory) {
        addarCategory.innerHTML = '<option value="">-- Select Category --</option>' + 
            categories.map(cat => `<option value="${cat}">${cat}</option>`).join('');
    }

    // hiển thị phân trang
    const renderPagination = (totalPages) => {
        paginationNumbers.innerHTML = '';
        const createPageBox = (num, isActive = false) => {
            const span = document.createElement('span');
            span.className = `page-num ${isActive ? 'active' : ''}`;
            span.innerText = num;
            span.style.cursor = 'pointer';
            if (num !== '...') {
                span.addEventListener('click', () => {
                    currentPage = num;
                    renderMyPosts();
                    window.scrollTo({ top: myPostsGrid.offsetTop - 100, behavior: 'smooth' });
                });
            }
            return span;
        };

        if (totalPages <= 7) {
            for (let i = 1; i <= totalPages; i++) paginationNumbers.appendChild(createPageBox(i, i === currentPage));
        } else {
            paginationNumbers.appendChild(createPageBox(1, currentPage === 1));
            if (currentPage > 3) paginationNumbers.appendChild(createPageBox('...'));
            let start = Math.max(2, currentPage - 1);
            let end = Math.min(totalPages - 1, currentPage + 1);
            for (let i = start; i <= end; i++) {
                if (i > 1 && i < totalPages) paginationNumbers.appendChild(createPageBox(i, i === currentPage));
            }
            if (currentPage < totalPages - 2) paginationNumbers.appendChild(createPageBox('...'));
            paginationNumbers.appendChild(createPageBox(totalPages, currentPage === totalPages));
        }
    };

    // hiển thị bài viết của tôi
    const renderMyPosts = () => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        const paginated = filteredArticles.slice(startIndex, endIndex);
        const totalPages = Math.ceil(filteredArticles.length / itemsPerPage) || 1;

        myPostsGrid.innerHTML = '';
        paginated.forEach(art => {
            const card = document.createElement('div');
            card.className = 'post-card';
            card.innerHTML = `
                <img src="${art.image}" alt="${art.title}" onclick="showPostDetail(${art.id})">
                <div class="post-info">
                    <p class="post-date">Date: ${art.date}</p>
                    <div class="title-row">
                        <h3>${art.title}</h3>
                        <span class="arrow" style="cursor:pointer;" >↗</span>
                    </div>
                    <p class="post-desc">${art.content.substring(0, 100)}...</p>
                    <div class="post-footer">
                        <span class="tag daily">${art.entriesId}</span>
                        <a href="javascript:void(0)" class="edit-link" onclick="editMyArticle(${art.id})">Edit your post</a>
                    </div>
                </div>
            `;
            myPostsGrid.appendChild(card);
        });

        renderPagination(totalPages);
        if (prevPageBtn) prevPageBtn.disabled = currentPage === 1;
        if (nextPageBtn) nextPageBtn.disabled = currentPage === totalPages;
    };

    // đóng modal thêm/sửa
    window.nonadd = () => {
        if (modalAdd) modalAdd.style.display = 'none';
        editId = null;
    };

    // đóng modal chi tiết
    window.closeDetailModal = () => {
        const modalDetail = document.getElementById('modal-detail');
        if (modalDetail) modalDetail.style.display = 'none';
    };

    // hiển thị chi tiết bài viết
    window.showPostDetail = (id) => {
        const art = articles.find(a => a.id === id);
        if (art) {
            currentDetailArticleId = id;
            const modalDetail = document.getElementById('modal-detail');
            const detailTitle = document.getElementById('detailTitle');
            const detailText = document.getElementById('detailText');
            const detailAvatar = document.getElementById('detailAvatar');
            
            if (detailTitle) detailTitle.innerText = art.title;
            if (detailText) detailText.innerText = art.content;
            
            if (detailAvatar && currentUser.avatar) {
                detailAvatar.src = currentUser.avatar;
            }

            renderComments(art.comments || []);

            if (modalDetail) modalDetail.style.display = 'flex';
        }
    };

    // hiển thị bình luận
    const renderComments = (comments) => {
        const list = document.getElementById('commentsList');
        if (!list) return;

        list.innerHTML = '';
        if (comments.length === 0) {
            list.innerHTML = '<p style="color: #666; text-align: center; margin-top:20px;">Chưa có bình luận nào.</p>';
            return;
        }

        comments.forEach((c, index) => {
            const isOwner = userEmail === c.email;
            const deleteHtml = isOwner ? `<button onclick="deleteComment(${index})" style="color:red; background:none; border:none; cursor:pointer; font-size:12px; font-weight:bold;">Xóa</button>` : '';

            list.innerHTML += `
                <div class="comment-item" style="display: flex; gap: 10px; align-items: flex-start; margin-bottom: 15px; border-bottom: 1px solid #eee; padding-bottom: 10px;">
                    <div class="user-avatar" style="flex-shrink: 0;">
                        <img src="${c.avatar || 'assets/img/Avatar (1).png'}" alt="User" style="width:30px; height:30px; border-radius:50%; object-fit:cover;">
                    </div>
                    <div class="comment-content-box" style="background:#f4f5f7; padding: 10px; border-radius: 10px; flex-grow: 1;">
                        <div style="display: flex; justify-content: space-between; align-items: center;">
                            <strong style="margin-bottom: 5px; display: block; font-size: 14px;">${c.userFullName || 'Anonymous'}</strong>
                            ${deleteHtml}
                        </div>
                        <p class="comment-text" style="margin: 0; font-size: 14px;">${c.text}</p>
                    </div>
                </div>
            `;
        });
    };

    // xóa bình luận
    window.deleteComment = (index) => {
        if(currentDetailArticleId === null) return;
        const art = articles.find(a => a.id === currentDetailArticleId);
        if(art && art.comments) {
            if(confirm("Xóa bình luận này?")) {
                art.comments.splice(index, 1);
                localStorage.setItem('articles', JSON.stringify(articles));
                
                // Đồng bộ mảng myArticles
                myArticles = articles.filter(a => a.email === userEmail).sort((a, b) => new Date(b.date) - new Date(a.date));
                const term = articleSearch ? articleSearch.value.toLowerCase() : '';
                filteredArticles = myArticles.filter(a => 
                    a.title.toLowerCase().includes(term) || 
                    a.content.toLowerCase().includes(term)
                );
                
                renderComments(art.comments);
            }
        }
    };

    // gửi bình luận
    const postCommentBtn = document.getElementById('postCommentBtn');
    const newCommentText = document.getElementById('newCommentText');

    if (postCommentBtn && newCommentText) {
        postCommentBtn.addEventListener('click', () => {
            const text = newCommentText.value.trim();
            if (!text) return;
            if (!currentDetailArticleId) return;

            const art = articles.find(a => a.id === currentDetailArticleId);
            if (art) {
                if (!art.comments) art.comments = [];
                art.comments.push({
                    userFullName: currentUser.fullName || 'User',
                    email: currentUser.email,
                    avatar: currentUser.avatar || 'assets/img/Avatar (1).png',
                    text: text
                });

                localStorage.setItem('articles', JSON.stringify(articles));
                
                // Đồng bộ mảng
                myArticles = articles.filter(a => a.email === userEmail).sort((a, b) => new Date(b.date) - new Date(a.date));
                const term = articleSearch ? articleSearch.value.toLowerCase() : '';
                filteredArticles = myArticles.filter(a => 
                    a.title.toLowerCase().includes(term) || 
                    a.content.toLowerCase().includes(term)
                );

                newCommentText.value = '';
                renderComments(art.comments);
                
                // Cuộn xuống cuối comment list
                const list = document.getElementById('commentsList');
                if(list) list.scrollTop = list.scrollHeight;
            }
        });
    }

    // mở modal thêm bài viết
    window.addArticle = () => {
        if (modalTitle) modalTitle.innerText = '📖 Add New Article';
        if (addarSubmit) addarSubmit.innerText = 'Add';
        editId = null;
        if (modalAdd) modalAdd.style.display = 'flex';
    };

    // mở modal sửa bài viết
    window.editMyArticle = (id) => {
        const art = articles.find(a => a.id === id);
        if (art) {
            editId = id;
            if (modalTitle) modalTitle.innerText = '📝 Edit Article';
            if (addarSubmit) addarSubmit.innerText = 'Update';
            document.getElementById('addarTitle').value = art.title;
            document.getElementById('addarCategory').value = art.entriesId;
            document.getElementById('addarMood').value = art.mood || '😊 Happy';
            document.getElementById('addarContent').value = art.content;
            const statusRadios = document.getElementsByName('st');
            statusRadios.forEach(r => {
                if (r.value === (art.status === 'Công khai' ? 'Public' : 'Private')) r.checked = true;
            });
            if (modalAdd) modalAdd.style.display = 'flex';
        }
    };

    if (addArticleBtn) {
        addArticleBtn.addEventListener('click', window.addArticle);
    }

    if (addarSubmit) {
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
                    alert('Đã cập nhật bài viết!');
                } else {
                    let newArticle = {
                        id: Date.now(),
                        title: title,
                        entriesId: category,
                        userId: currentUser.id || 1,
                        email: userEmail,
                        content: content,
                        mood: mood,
                        status: status === 'Public' ? 'Công khai' : 'Riêng tư',
                        image: imageData,
                        date: new Date().toISOString().split('T')[0]
                    };
                    articles.push(newArticle);
                    alert('Đã thêm bài viết mới!');
                }

                localStorage.setItem('articles', JSON.stringify(articles));
                

                myArticles = articles.filter(art => art.email === userEmail).sort((a, b) => new Date(b.date) - new Date(a.date));
                const term = articleSearch ? articleSearch.value.toLowerCase() : '';
                filteredArticles = myArticles.filter(art => 
                    art.title.toLowerCase().includes(term) || 
                    art.content.toLowerCase().includes(term)
                );
                
                renderMyPosts();
                window.nonadd();
            }
        });
    }

    prevPageBtn && prevPageBtn.addEventListener('click', () => { if (currentPage > 1) { currentPage--; renderMyPosts(); } });
    nextPageBtn && nextPageBtn.addEventListener('click', () => {
        const totalPages = Math.ceil(filteredArticles.length / itemsPerPage) || 1;
        if (currentPage < totalPages) { currentPage++; renderMyPosts(); }
    });

    articleSearch && articleSearch.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        filteredArticles = myArticles.filter(art => 
            art.title.toLowerCase().includes(term) || 
            art.content.toLowerCase().includes(term)
        );
        currentPage = 1;
        renderMyPosts();
    });

    renderMyPosts();
});
