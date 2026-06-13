// =================================================
// داده‌های کاربران (باید در محیط واقعی شما از جایی بارگذاری شوند)
// =================================================
let users = {
    'admin@example.com': { name: 'مدیر کل', password: '123', role: 'admin' }
    // اگر تست یک کاربر جدید اضافه می‌کنین، اینجا اضافه کنیم.
};

// =================================================
// توابع کمکی برای نمایش فرم‌ها
// =================================================
function showForm(formId) {
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');

    if (formId === 'login-form') {
        loginForm.classList.add('active');
        registerForm.classList.remove('active');
    } else {
        registerForm.classList.add('active');
        loginForm.classList.remove('active');
    }
}

// =================================================
// اعتبارسنجی پیچیدگی رمز عبور
// =================================================
function checkPasswordComplexity(password) {
    const minLength = 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);

    if (password.length < minLength) {
        return `حداقل طول رمز عبور ${minLength} کاراکتر باشد.`;
    }
    if (!hasUpperCase || !hasLowerCase || !hasNumber) {
        return "رمز عبور باید شامل حروف بزرگ، کوچک و عدد باشد.";
    }
    return true; // رمز عبور قوی است
}

// =================================================
// مدیریت ثبت نام
// =================================================
document.getElementById("registerForm").addEventListener("submit", function(e) {
    e.preventDefault();
    
    const name = this.querySelector('input[name="name"]').value;
    const email = this.querySelector('input[name="email"]').value;
    const password = this.querySelector('#password').value;
    const confirmPassword = this.querySelector('#confirmPassword').value;
    const role = this.querySelector('select[name="userRole"]').value;
    const passwordErrMsg = document.getElementById("passwordErrorMessage");

    // ۱. بررسی تطابق رمزها
    if (password !== confirmPassword) {
        passwordErrMsg.textContent = "رمز عبور و تکرار آن مطابقت ندارند.";
        passwordErrMsg.style.display = 'block';
        return;
    }

    // ۲. بررسی پیچیدگی رمز
    const complexityCheck = checkPasswordComplexity(password);
    if (complexityCheck !== true) {
        passwordErrMsg.textContent = complexityCheck;
        passwordErrMsg.style.display = 'block';
        return;
    }
    passwordErrMsg.style.display = 'none';

    // ۳. بررسی تکراری بودن ایمیل
    if (users[email]) {
        alert(`❌ ایمیل ${email} قبلاً ثبت شده است.`);
        return;
    }

    // ۴. ثبت کاربر جدید
    users[email] = { name: name, password: password, role: role };
    
    alert(`✅ ثبت نام موفقیت آمیز بود! ${name} عزیز، اکنون می‌توانید وارد شوید.`);
    
    this.reset(); // پاک کردن فرم
    showForm('login-form'); // رفتن به صفحه ورود
});


// مدیریت ورود
document.getElementById("loginForm").addEventListener("submit", function(e) {
    e.preventDefault();
    
    const email = this.querySelector('input[name="loginEmail"]').value;
    const password = this.querySelector('input[name="loginPassword"]').value;
    
    if (!users[email]) {
        alert("❌ خطا در ورود: ایمیل یا رمز عبور اشتباه است یا ثبت نام نکرده اید.");
        return;
    }

    // بررسی رمز عبور
    if (users[email].password === password) {
        // ۳. ورود موفق - خط هدایت نهایی
        alert(`🎉 خوش آمدید، ${users[email].name}! ورود با موفقیت انجام شد.`);
        // ذخیره نام و نقش در localStorage
localStorage.setItem('currentUser', JSON.stringify({
    name: users[email].name,
    role: users[email].role
}));


        // *****************************************************
        // *** اینجا خط هدایت به صفحه مناسب قرار دارد ***
        const userRole = users[email].role; // نقش کاربر
        let redirectUrl;

        if (userRole === 'teacher') {
            redirectUrl = "file:///C:/Users/AsuS/Desktop/schooll/teacher/teacher.html"; // معلم به index.html برود
        } else if (userRole === 'student') {
            redirectUrl = "file:///C:/Users/AsuS/Desktop/schooll/student/student.html"; // دانش‌آموز به index2.html برود
        } else {
            redirectUrl = "teacher/index.html"; // در صورت دیگر نقش‌ها
        }

        window.location.href = redirectUrl; // هدایت به صفحه مناسب
      
        
        this.reset(); // خالی کردن فرم (این خط ممکن است اجرا نشود اگر هدایت سریع باشد)
    } else {
        alert("❌ خطا در ورود: رمز عبور اشتباه است.");
    }
});
