document.addEventListener('DOMContentLoaded', () => {
    const categoryTableBody = document.getElementById('categoryTableBody');
    const categoryNameInput = document.getElementById('categoryNameInput');
    const addCategoryBtn = document.getElementById('addCategoryBtn');

    let categories = JSON.parse(localStorage.getItem('categories')) || [];

    // hiển thị danh sách chủ đề
    const renderCategories = () => {
        categoryTableBody.innerHTML = '';
        categories.forEach((cat, index) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td class="col-id">${index + 1}</td>
                <td class="col-name">${cat}</td>
                <td class="col-actions">
                    <button onclick="editCategory(${index})" style="background:orange; color:white; border:none; padding:5px 10px; cursor:pointer;">Sửa</button>
                    <button onclick="deleteCategory(${index})" style="background:red; color:white; border:none; padding:5px 10px; cursor:pointer;">Xóa</button>
                </td>
            `;
            categoryTableBody.appendChild(tr);
        });
    };

    // thêm chủ đề mới
    addCategoryBtn.addEventListener('click', () => {
        const name = categoryNameInput.value.trim();
        if (name) {
            categories.push(name);
            localStorage.setItem('categories', JSON.stringify(categories));
            categoryNameInput.value = '';
            renderCategories();
        } else {
            alert('Vui lòng nhập tên danh mục!');
        }
    });

    // sửa chủ đề
    window.editCategory = (index) => {
        const newName = prompt('Nhập tên danh mục mới:', categories[index]);
        if (newName && newName.trim()) {
            categories[index] = newName.trim();
            localStorage.setItem('categories', JSON.stringify(categories));
            renderCategories();
        }
    };

    // xóa chủ đề
    window.deleteCategory = (index) => {
        if (confirm('Bạn có chắc muốn xóa danh mục này?')) {
            categories.splice(index, 1);
            localStorage.setItem('categories', JSON.stringify(categories));
            renderCategories();
        }
    };

    renderCategories();
});
