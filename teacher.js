// =============================
// صفحه داشبورد معلم
// =============================
document.addEventListener('DOMContentLoaded', () => {
    const menuItems = document.querySelectorAll('.menu-item');
    const contentSections = document.querySelectorAll('.content-section');
    const profileCircle = document.querySelector('.profile-circle');
    const profileMenu = document.querySelector('.profile-menu');
    const darkModeToggle = document.getElementById('darkModeToggle');
    const body = document.body;

    // نمایش نام معلم در بالای صفحه
    const mainTitle = document.querySelector('.top-title h1');
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}'); //
    if (currentUser.name && mainTitle) {
        mainTitle.textContent = `👋 خوش آمدید، ${currentUser.name}!`;
    }

    // =========================
    // سوییچ تب‌ها
    // =========================
    function switchSection(sectionId) {
        contentSections.forEach(section => section.classList.remove('active-content'));
        menuItems.forEach(item => item.classList.remove('active'));

        const activeSection = document.getElementById(sectionId);
        if (activeSection) activeSection.classList.add('active-content');

        const activeMenu = document.querySelector(`.menu-item[data-section="${sectionId}"]`);
        if (activeMenu) activeMenu.classList.add('active');

        // اگر تب دریافت تکالیف انتخاب شد
        if (sectionId === 'homework_recv') {
            loadSubmissions();
        }
    }

    menuItems.forEach(item => item.addEventListener('click', () => switchSection(item.dataset.section)));
    switchSection('attendance'); // پیش‌فرض: حضور و غیاب

    // =========================
    // منوی پروفایل و دارک مود
    // =========================
    if (profileCircle && profileMenu) {
        profileCircle.addEventListener('click', e => {
            e.stopPropagation();
            profileMenu.classList.toggle('active');
        });

        document.addEventListener('click', e => {
            if (!profileCircle.contains(e.target) && !profileMenu.contains(e.target)) {
                profileMenu.classList.remove('active');
            }
        });
    }

    if (darkModeToggle) {
        darkModeToggle.addEventListener('click', () => {
            body.classList.toggle('dark-mode');
            darkModeToggle.textContent = body.classList.contains('dark-mode')
                ? '☀️ حالت روز'
                : '🌙 حالت شب';
        });
    }

    // =========================
    // حضور و غیاب
    // =========================
    document.querySelectorAll('td').forEach(td => {
        const buttons = td.querySelectorAll('.present-btn, .absent-btn, .late-btn');
        buttons.forEach(btn => {
            btn.addEventListener('click', () => {
                td.querySelectorAll('.present-btn, .absent-btn, .late-btn')
                  .forEach(b => b.classList.remove('active-status'));
                btn.classList.add('active-status');
            });
        });
    });

    const saveAttendanceBtn = document.querySelector('.save-btn-attendance');
    if (saveAttendanceBtn) {
        saveAttendanceBtn.addEventListener('click', () => {
            alert('📌 حضور و غیاب ثبت شد!');
        });
    }

    // =========================
    // تعریف تکلیف
    // =========================
    const homeworkForm = document.getElementById('homeworkForm');
    if (homeworkForm) {
        homeworkForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const titleInput = document.getElementById('title');
            const descInput = document.getElementById('desc');
            const dateInput = document.getElementById('end-date');

            const homeworkTitle = titleInput.value.trim();
            const homeworkDesc = descInput ? descInput.value.trim() : '';
            const homeworkDate = dateInput ? dateInput.value : '';

            if (homeworkTitle === '') {
                alert('⚠️ لطفاً عنوان تکلیف را وارد کنید.');
                return;
            }

            // ذخیره در localStorage
            const homeworks = JSON.parse(localStorage.getItem('homeworks') || '[]');
            homeworks.push({
                title: homeworkTitle,
                description: homeworkDesc,
                endDate: homeworkDate,
                createdAt: new Date().toLocaleString('fa-IR')
            });
            localStorage.setItem('homeworks', JSON.stringify(homeworks));

            alert('✅ تکلیف با موفقیت ذخیره شد.');
            homeworkForm.reset();
        });
    }

    // =========================
    // ثبت نمرات
    // =========================
    const saveGradeBtn = document.querySelector('.save-btn-grade');
    if (saveGradeBtn) {
        saveGradeBtn.addEventListener('click', () => {
            let total = 0, count = 0;
            document.querySelectorAll('.grade-input').forEach(input => {
                const val = parseFloat(input.value);
                if (!isNaN(val) && val >= 0 && val <= 20) {
                    total += val;
                    count++;
                }
            });
            if (count > 0) {
                alert(`✅ میانگین نمرات: ${(total / count).toFixed(2)}`);
            } else {
                alert('⚠️ نمره‌ای وارد نشده است.');
            }
        });
    }

    // =========================
    // دریافت فایل‌های ارسالی
    // =========================
    function loadSubmissions() {
        const submissionsContainer = document.getElementById('submissions-list');
        if (!submissionsContainer) return;

        const allSubmissions = JSON.parse(localStorage.getItem('sharedSubmissions') || '[]');

        if (allSubmissions.length === 0) {
            submissionsContainer.innerHTML = '<p>هنوز فایلی توسط دانش‌آموزان ارسال نشده است.</p>';
            return;
        }

        let html = '<table><tr><th>نام تکلیف</th><th>ارسال‌کننده</th><th>نام فایل</th><th>تاریخ ارسال</th><th>عملیات</th></tr>';
        allSubmissions.forEach((sub, index) => {
            const downloadLink = `javascript:alert('شبیه‌سازی دانلود: ${sub.fileName || 'فایل'} توسط ${sub.studentName || 'دانش‌آموز ' + (index + 1)}')`;

            html += `<tr>
                <td>${sub.homeworkTitle || '---'}</td>
                <td>${sub.studentName || 'دانش‌آموز ' + (index + 1)}</td>
                <td>${sub.fileName || '---'}</td>
                <td>${sub.timestamp}</td>
                <td><a href="#" onclick="${downloadLink}" class="download-btn">دانلود (شبیه‌سازی)</a></td>
            </tr>`;
        });
        html += '</table>';
        submissionsContainer.innerHTML = html;
    }

});
