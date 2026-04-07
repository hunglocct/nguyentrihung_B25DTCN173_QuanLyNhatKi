// khởi tạo dữ liệu mẫu
function a() {
    const categories = ['Daily Journal', 'Work & Career', 'Personal Thoughts', 'Emotions & Feelings'];
    const moods = ['😊 Happy', '😔 Sad', '😠 Angry', '😲 Surprised'];
    const titles = [
        "Deadline đầu tiên của kỳ học", "Cà phê chiều chủ nhật", "Chuyến đi Đà Lạt đáng nhớ",
        "Học ReactJS thật thú vị", "Một ngày làm việc hiệu quả", "Nỗi buồn vu vơ",
        "Sách hay nên đọc tháng này", "Kế hoạch cho năm 2025", "Bữa tối ấm cúng bên gia đình",
        "Tập thể dục buổi sáng", "Khám phá ẩm thực đường phố", "Những người bạn mới",
        "Hành trình leo núi Fansipan", "Kỷ niệm thời học sinh", "Ước mơ lớn lao"
    ];
    const contents = [
        "Hôm nay mình vừa nộp xong bài tập lớn. Mệt nhưng thấy rất nhẹ nhõm!",
        "Ngồi một mình trong quán quen, nghe nhạc lofi và viết vài dòng nhật ký...",
        "Thời tiết Đà Lạt thật tuyệt vời, không khí trong lành và cảnh đẹp như tranh.",
        "React giúp xây dựng giao diện người dùng một cách hiệu quả và linh hoạt.",
        "Tôi đã hoàn thành tất cả công việc trước thời hạn và cảm thấy rất hài lòng.",
        "Có những lúc cảm thấy lạc lõng giữa dòng người tấp nập...",
        "Cuốn sách 'Nhà giả kim' đã thay đổi tư duy của tôi về cuộc sống.",
        "Năm nay tôi sẽ học thêm một ngôn ngữ mới và đi du lịch nhiều hơn.",
        "Cả nhà quây quần bên mâm cơm, tiếng cười nói rộn rã xua tan mệt mỏi.",
        "Chạy bộ 30 phút mỗi sáng giúp tôi tràn đầy năng lượng cho cả ngày.",
        "Bánh mì vỉa hè vẫn là món ăn ngon nhất mà tôi từng thử.",
        "Gặp gỡ những người cùng đam mê giúp tôi có thêm nhiều động lực.",
        "Đứng trên đỉnh Fansipan, tôi cảm thấy mình thật nhỏ bé trước thiên nhiên.",
        "Những buổi trốn học đi chơi game, những lần kiểm tra bài cũ đáng sợ...",
        "Tôi muốn xây dựng một cộng đồng giúp ích cho xã hội thông qua công nghệ."
    ];

    const dummyArticles = titles.map((title, index) => ({
        id: index + 1,
        title: title,
        entriesId: categories[index % categories.length],
        email: (index % 2 === 0) ? 'admin' : 'user1@gmail.com',
        content: contents[index],
        mood: moods[index % moods.length],
        status: (index % 3 === 0) ? "Riêng tư" : "Công khai",
        image: "../assets/img/Bài viết 1.png",
        date: `2025-0${(index % 3) + 2}-${(index % 25) + 1}`
    }));

    localStorage.setItem('articles', JSON.stringify(dummyArticles));
    localStorage.setItem('categories', JSON.stringify(categories));
    console.log('Dummy data generated successfully!', dummyArticles);
}
a();
