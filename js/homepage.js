document.addEventListener('DOMContentLoaded', () => {
    const recentPostLarge = document.getElementById('recentPostLarge');
    const recentPostsSidebar = document.getElementById('recentPostsSidebar');
    const allPostsGrid = document.getElementById('allPostsGrid');
    const prevPageBtn = document.getElementById('prevPage');
    const nextPageBtn = document.getElementById('nextPage');
    const paginationNumbers = document.getElementById('paginationNumbers');
    const articleSearch = document.getElementById('articleSearch');

    let articles = JSON.parse(localStorage.getItem('articles')) || [];

    let publicArticles = articles.filter(art => art.status === 'Công khai').sort((a, b) => new Date(b.date) - new Date(a.date));

    let currentPage = 1;
    const itemsPerPage = 6;
    let filteredArticles = [...publicArticles];
    let selectedCategory = 'All';
    let currentDetailArticleId = null;

    // lấy class CSS cho tag
    const getTagClass = (subject) => {
        if (subject && subject.toLowerCase().includes('work')) return 'work';
        if (subject && subject.toLowerCase().includes('personal')) return 'personal';
        return 'daily';
    };
    const avatarBtn = document.getElementById('avatarBtn');
    const dropdownMenu = document.getElementById('dropdownMenu');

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

    const categoryContainer = document.querySelector('.categories');
    const categoriesList = JSON.parse(localStorage.getItem('categories')) || ['Nấu ăn', 'Du lịch', 'IT'];

    if (categoryContainer) {
        categoryContainer.innerHTML = '';


        const allSpan = document.createElement('span');
        allSpan.innerText = 'Tất cả';
        allSpan.className = 'active';
        allSpan.addEventListener('click', () => filterByCategory('All', allSpan));
        categoryContainer.appendChild(allSpan);


        categoriesList.forEach(cat => {
            const span = document.createElement('span');
            span.innerText = cat;
            span.addEventListener('click', () => filterByCategory(cat, span));
            categoryContainer.appendChild(span);
        });
    }

    // lọc bài viết theo chủ đề
    const filterByCategory = (category, elem) => {
        const spans = categoryContainer.querySelectorAll('span');
        spans.forEach(s => s.classList.remove('active'));
        if (elem) elem.classList.add('active');

        selectedCategory = category;
        applyFilters();
    };

    // áp dụng bộ lọc và tìm kiếm
    const applyFilters = () => {
        let result = [...publicArticles];

        if (selectedCategory !== 'All') {
            result = result.filter(art => art.entriesId === selectedCategory);
        }

        const term = articleSearch ? articleSearch.value.toLowerCase() : '';
        if (term) {
            result = result.filter(art =>
                art.title.toLowerCase().includes(term) ||
                art.content.toLowerCase().includes(term)
            );
        }

        filteredArticles = result;
        currentPage = 1;
        renderAllPosts();
    };

    // hiển thị bài viết gần đây
    const renderRecentPosts = () => {
        if (publicArticles.length === 0) {
            recentPostLarge.innerHTML = '<p>No recent articles found.</p>';
            recentPostsSidebar.innerHTML = '';
            return;
        }


        const large = publicArticles[0];
        recentPostLarge.innerHTML = `
            <img src="${large.image}" alt="${large.title}">
            <p class="post-date">Date: ${large.date}</p>
            <h3>${large.title}</h3>
            <p class="post-desc">${large.content.substring(0, 150)}...</p>
            <span class="tag daily">${large.entriesId}</span>
        `;


        recentPostsSidebar.innerHTML = '';
        publicArticles.slice(1, 3).forEach(small => {
            const div = document.createElement('div');
            div.className = 'post-horizontal';
            div.innerHTML = `
                <img src="${small.image}" alt="${small.title}">
                <div class="post-content">
                    <p class="post-date">Date: ${small.date}</p>
                    <h4>${small.title}</h4>
                    <p class="post-desc">${small.content.substring(0, 150)}...</p>
                    <span class="tag ${getTagClass(small.entriesId)}">${small.entriesId}</span>
                </div>
            `;
            recentPostsSidebar.appendChild(div);
        });
    };

    // hiển thị phân trang
    const renderPagination = (totalPages) => {
        paginationNumbers.innerHTML = '';
        const createPageBox = (num, isActive = false) => {
            const span = document.createElement('span');
            span.className = isActive ? 'active' : '';
            span.innerText = num;
            span.style.cursor = 'pointer';
            if (num !== '...') {
                span.addEventListener('click', () => {
                    currentPage = num;
                    renderAllPosts();
                    window.scrollTo({ top: allPostsGrid.offsetTop - 100, behavior: 'smooth' });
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

    // hiển thị tất cả bài viết
    const renderAllPosts = () => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        const paginated = filteredArticles.slice(startIndex, endIndex);
        const totalPages = Math.ceil(filteredArticles.length / itemsPerPage);

        allPostsGrid.innerHTML = '';
        paginated.forEach(art => {
            const card = document.createElement('div');
            card.className = 'post-card';
            card.innerHTML = `
                <img src="${art.image}" alt="${art.title}" style="cursor:pointer;" onclick="showPostDetail(${art.id})">
                <div class="post-info" onclick="showPostDetail(${art.id})">
                    <p class="post-date">${art.userId} • ${art.date}</p>
                    <div class="title-row">
                        <h3>${art.title}</h3>
                        <span class="arrow" style="cursor:pointer;" >↗</span>
                    </div>
                    <p class="post-desc">${art.content.substring(0, 100)}...</p>
                    <div class="post-footer">
                        <span class="tag daily">${art.entriesId}</span>
                    </div>
                </div>
            `;
            allPostsGrid.appendChild(card);
        });

        renderPagination(totalPages);
        prevPageBtn.disabled = currentPage === 1;
        nextPageBtn.disabled = currentPage === totalPages;
    };

    // đóng modal chi tiết
    window.closeDetailModal = () => {
        const modal = document.getElementById('modal-detail');
        if (modal) modal.style.display = 'none';
    };

    // hiển thị chi tiết bài viết
    window.showPostDetail = (id) => {
        const art = articles.find(a => a.id === id);
        if (art) {
            currentDetailArticleId = id;
            const modal = document.getElementById('modal-detail');
            const title = document.getElementById('detailTitle');
            const text = document.getElementById('detailText');

            if (title) title.innerText = art.title;
            if (text) text.innerText = art.content;
            
            renderComments(art.comments || []);

            if (modal) modal.style.display = 'flex';
        }
    };

    // hiển thị bình luận
    const renderComments = (comments) => {
        const list = document.getElementById('commentsList');
        if (!list) return;

        const currentUserStr = localStorage.getItem('currentUser');
        let currentUserEmail = null;
        if(currentUserStr) {
            try { currentUserEmail = JSON.parse(currentUserStr).email; } catch(e) {}
        }

        list.innerHTML = '';
        if (comments.length === 0) {
            list.innerHTML = '<p style="color: #666; text-align: center; margin-top:20px;">Chưa có bình luận nào.</p>';
            return;
        }

        comments.forEach((c, index) => {
            const isOwner = currentUserEmail === c.email;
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
                
                // Đồng bộ mảng bài viết khác
                publicArticles = articles.filter(a => a.status === 'Công khai').sort((a, b) => new Date(b.date) - new Date(a.date));
                applyFilters();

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

            const currentUserStr = localStorage.getItem('currentUser');
            if (!currentUserStr) {
                alert("Bạn cần đăng nhập để bình luận!");
                window.location.href = 'pages/login.html';
                return;
            }

            let currentUser = null;
            try { currentUser = JSON.parse(currentUserStr); } catch(e) { return; }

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
                publicArticles = articles.filter(a => a.status === 'Công khai').sort((a, b) => new Date(b.date) - new Date(a.date));
                applyFilters();

                newCommentText.value = '';
                renderComments(art.comments);
                
                // Cuộn xuống cuối comment list
                const list = document.getElementById('commentsList');
                if(list) list.scrollTop = list.scrollHeight;
            }
        });
    }

    prevPageBtn && prevPageBtn.addEventListener('click', () => { if (currentPage > 1) { currentPage--; renderAllPosts(); } });
    nextPageBtn && nextPageBtn.addEventListener('click', () => {
        const totalPages = Math.ceil(filteredArticles.length / itemsPerPage) || 1;
        if (currentPage < totalPages) { currentPage++; renderAllPosts(); }
    });

    articleSearch && articleSearch.addEventListener('input', () => {
        applyFilters();
    });

    renderRecentPosts();
    renderAllPosts();
});
