document.addEventListener('DOMContentLoaded', () => {
    const listContainer = document.getElementById('homework-list');
    const darkModeToggle = document.getElementById('darkModeToggle');
    const uploadForm = document.getElementById('uploadForm');
    const hwSelect = document.getElementById('hw_select');
    const fileInput = document.getElementById('file_to_upload');
    const uploadMessage = document.getElementById('uploadMessage');
    const uploadHistoryContainer = document.getElementById('uploadHistory');
    const userProfile = document.getElementById('userProfile');

    const STORAGE_KEY_HOMEWORKS = 'homeworks';
    const STORAGE_KEY_SUBMISSIONS = 'sharedSubmissions';

    // =========================
    // نمایش نام و دایره کاربر
    // =========================
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    if (currentUser.name) {
        const avatar = document.createElement('div');
        avatar.textContent = currentUser.name[0].toUpperCase();
        avatar.style.width = '35px';
        avatar.style.height = '35px';
        avatar.style.borderRadius = '50%';
        avatar.style.backgroundColor = '#4CAF50';
        avatar.style.color = 'white';
        avatar.style.display = 'flex';
        avatar.style.justifyContent = 'center';
        avatar.style.alignItems = 'center';
        avatar.style.fontWeight = 'bold';
        avatar.style.fontSize = '16px';
        avatar.style.marginRight = '8px';

        const nameSpan = document.createElement('span');
        nameSpan.textContent = currentUser.name;
        nameSpan.style.fontWeight = 'bold';

        userProfile.appendChild(avatar);
        userProfile.appendChild(nameSpan);
    } else {
        userProfile.textContent = "کاربر ناشناس";
    }

    // =========================
    // حالت شب
    // =========================
    const currentTheme = localStorage.getItem('theme') || 'light';
    document.body.classList.toggle('dark-mode', currentTheme === 'dark');
    darkModeToggle.textContent = currentTheme === 'dark' ? '☀️ حالت روز' : '🌙 حالت شب';
    darkModeToggle.addEventListener('click', () => {
        const isDark = !document.body.classList.contains('dark-mode');
        document.body.classList.toggle('dark-mode', isDark);
        darkModeToggle.textContent = isDark ? '☀️ حالت روز' : '🌙 حالت شب';
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
    });

    // =========================
    // ۱. لیست تکالیف
    // =========================
    function loadHomeworks() {
        let homeworks = JSON.parse(localStorage.getItem(STORAGE_KEY_HOMEWORKS) || '[]');
        if (homeworks.length === 0) {
            listContainer.innerHTML = "<p>هیچ تکلیفی ارسال نشده است.</p>";
            return;
        }

        let html = '<table style="width:100%; border-collapse: collapse;"><tr><th>انتخاب</th><th>عنوان</th><th>توضیحات</th><th>مهلت</th><th>تاریخ ایجاد</th></tr>';
        homeworks.forEach((hw, index) => {
            html += `<tr>
                <td style="border:1px solid #ddd; padding:5px;"><input type="checkbox" class="homeworkCheckbox" value="${index}"></td>
                <td style="border:1px solid #ddd; padding:5px;">${hw.title}</td>
                <td style="border:1px solid #ddd; padding:5px;">${hw.description || '-'}</td>
                <td style="border:1px solid #ddd; padding:5px;">${hw.endDate || '-'}</td>
                <td style="border:1px solid #ddd; padding:5px;">${hw.createdAt || '-'}</td>
            </tr>`;
        });
        html += '</table>';
        html += `<button id="deleteSelectedHomeworksBtn" style="margin-top:10px; padding:5px 10px; background-color:red; color:white; border:none; cursor:pointer;">حذف موارد انتخاب شده</button>`;
        listContainer.innerHTML = html;

        document.getElementById('deleteSelectedHomeworksBtn').addEventListener('click', () => {
            const checkboxes = document.querySelectorAll('.homeworkCheckbox:checked');
            if (checkboxes.length === 0) { alert('⚠️ هیچ تکلیفی انتخاب نشده است.'); return; }
            const indexesToDelete = Array.from(checkboxes).map(cb => parseInt(cb.value));
            homeworks = homeworks.filter((_, i) => !indexesToDelete.includes(i));
            localStorage.setItem(STORAGE_KEY_HOMEWORKS, JSON.stringify(homeworks));
            populateHomeworkSelect();
            loadHomeworks();
            alert(`✅ ${indexesToDelete.length} تکلیف حذف شد.`);
        });
    }

    // =========================
    // ۲. منوی انتخاب تکلیف
    // =========================
    function populateHomeworkSelect() {
        const homeworks = JSON.parse(localStorage.getItem(STORAGE_KEY_HOMEWORKS) || '[]');
        hwSelect.innerHTML = '<option value="">-- یک تکلیف را انتخاب کنید --</option>';
        if (homeworks.length === 0) { uploadForm.style.display = 'none'; return; }
        uploadForm.style.display = 'block';
        homeworks.forEach((hw, index) => {
            const option = document.createElement('option');
            option.value = index;
            option.textContent = hw.title;
            hwSelect.appendChild(option);
        });
    }

    // =========================
    // ۳. تاریخچه ارسال‌ها
    // =========================
    function displayUploadHistory() {
        let submissions = JSON.parse(localStorage.getItem(STORAGE_KEY_SUBMISSIONS) || '[]');
        submissions = submissions.map(sub => { if(!sub.id) sub.id = crypto.randomUUID ? crypto.randomUUID() : Date.now().toString() + Math.random().toString(36).substring(2, 9); return sub; });
        localStorage.setItem(STORAGE_KEY_SUBMISSIONS, JSON.stringify(submissions));

        if (submissions.length === 0) {
            uploadHistoryContainer.innerHTML = "<p>شما تاکنون فایلی ارسال نکرده‌اید.</p>";
            return;
        }

        let historyHtml = '<ul style="list-style:none;padding:0;">';
        submissions.forEach(sub => {
            historyHtml += `<li style="padding:8px; border-bottom:1px dashed #ccc; display:flex; justify-content:space-between; align-items:center;">
                <div>
                    <input type="checkbox" class="submissionCheckbox" value="${sub.id}" style="margin-right:8px;">
                    <strong>${sub.homeworkTitle}</strong> - فایل: <code>${sub.fileName}</code> (ارسال توسط: ${sub.studentName}, تاریخ: ${sub.timestamp})
                </div>
                <button class="deleteSubmissionBtn" data-id="${sub.id}" style="background:none;border:none;color:red;cursor:pointer;">🗑️</button>
            </li>`;
        });
        historyHtml += '</ul>';
        historyHtml += `<button id="deleteSelectedSubmissionsBtn" style="margin-top:10px;padding:5px 10px;background-color:red;color:white;border:none;cursor:pointer;">حذف موارد انتخاب شده</button>`;
        uploadHistoryContainer.innerHTML = historyHtml;

        document.querySelectorAll('.deleteSubmissionBtn').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id');
                submissions = submissions.filter(sub => sub.id !== id);
                localStorage.setItem(STORAGE_KEY_SUBMISSIONS, JSON.stringify(submissions));
                displayUploadHistory();
                uploadMessage.textContent = '✅ این ارسال حذف شد.';
                uploadMessage.style.color = 'green';
                setTimeout(()=>uploadMessage.textContent='',3000);
            });
        });

        document.getElementById('deleteSelectedSubmissionsBtn').addEventListener('click', () => {
            const selected = document.querySelectorAll('.submissionCheckbox:checked');
            if(selected.length===0){uploadMessage.textContent='⚠️ هیچ ارسالی انتخاب نشده است.'; uploadMessage.style.color='orange'; setTimeout(()=>uploadMessage.textContent='',3000); return;}
            const idsToDelete = Array.from(selected).map(cb=>cb.value);
            submissions = submissions.filter(sub=>!idsToDelete.includes(sub.id));
            localStorage.setItem(STORAGE_KEY_SUBMISSIONS, JSON.stringify(submissions));
            displayUploadHistory();
            uploadMessage.textContent=`✅ ${idsToDelete.length} فایل حذف شد.`; uploadMessage.style.color='green';
            setTimeout(()=>uploadMessage.textContent='',3000);
        });
    }

    // =========================
    // ۴. آپلود فایل
    // =========================
    if(uploadForm){
        uploadForm.addEventListener('submit',function(e){
            e.preventDefault();
            const selectedOption = hwSelect.options[hwSelect.selectedIndex];
            const selectedHomeworkTitle = selectedOption ? selectedOption.text : '';
            const uploadedFile = fileInput.files[0];
            if(!selectedOption.value || !uploadedFile){ uploadMessage.textContent='⚠️ لطفاً تکلیف و فایل را انتخاب کنید.'; uploadMessage.style.color='orange'; return; }
            let submissions = JSON.parse(localStorage.getItem(STORAGE_KEY_SUBMISSIONS) || '[]');
            submissions.push({
                id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString()+Math.random().toString(36).substring(2,9),
                homeworkTitle:selectedHomeworkTitle,
                studentName: currentUser.name || 'دانش‌آموز',
                fileName: uploadedFile.name,
                timestamp: new Date().toLocaleString('fa-IR'),
            });
            localStorage.setItem(STORAGE_KEY_SUBMISSIONS,JSON.stringify(submissions));
            uploadMessage.textContent=`✅ فایل "${uploadedFile.name}" با موفقیت ارسال شد.`; uploadMessage.style.color='green';
            uploadForm.reset(); displayUploadHistory();
        });
    }

    // =========================
    // اجراهای اولیه
    // =========================
    loadHomeworks();
    populateHomeworkSelect();
    displayUploadHistory();
});
