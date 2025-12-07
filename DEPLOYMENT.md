# استقرار بر روی GitHub Pages - راهنمای مفصل

## 🚀 سه گزینه برای استقرار

### ✨ آپشن ۱: استقرار خودکار (GitHub Actions) - توصیه شده

**بهترین گزینه برای اکثر کاربران**

#### مرحله ۱: پیکربندی Vite

فایل `vite.config.js`:
```javascript
export default defineConfig({
  base: '/planisha/',  // 👈 نام repository خود را جایگزین کنید
  plugins: [react()],
  server: { port: 3000 },
})
```

#### مرحله ۲: GitHub Pages تنظیمات

1. بروید به **Repository Settings**
2. سمت چپ **Pages** را کلیک کنید
3. **Source** را **GitHub Actions** انتخاب کنید

#### مرحله ۳: اجرای خودکار

```bash
git add .
git commit -m "Deploy to GitHub Pages"
git push origin main
```

✅ **اتفاق می‌افتد خودکار:**
- GitHub Actions شروع می‌شود
- npm install اجرا می‌شود
- npm run build اجرا می‌شود
- تا `gh-pages` شاخه فرستاده می‌شود
- سایت در `https://yourusername.github.io/planisha` فعال می‌شود

#### مراقبت وضعیت:

```
Repository → Actions Tab → Deploy to GitHub Pages
```

هر push به `main` خودکار استقرار را شروع می‌کند.

---

### 📦 آپشن ۲: استقرار محلی (gh-pages)

**برای کنترل بیشتر بر روند استقرار**

#### نصب gh-pages:

```bash
npm install --save-dev gh-pages
```

#### اضافه کردن اسکریپت (package.json):

```json
{
  "scripts": {
    "deploy:local": "npm run build && gh-pages -d dist"
  }
}
```

#### استقرار:

```bash
npm run deploy:local
```

این دستور:
1. پروژه را build می‌کند
2. فایل‌های `dist` را به `gh-pages` شاخه می‌فرستد
3. GitHub Pages خودکار به روز می‌شود

#### GitHub Pages تنظیمات:

1. Settings → Pages
2. Source: **gh-pages** انتخاب کنید

---

### 🔧 آپشن ۳: دستی استقرار

**برای استفاده‌کنندگان پیشرفته**

#### مرحله ۱: Build کنید

```bash
npm run build
```

فایل‌های build شده در `dist/` قرار می‌گیرند.

#### مرحله ۲: Deploy کنید

**روش الف:** GitHub Pages Branch
```bash
# gh-pages شاخه را ایجاد کنید (اگر وجود ندارد)
git checkout --orphan gh-pages
git rm -rf .
git add dist/*
git commit -m "Deploy"
git push origin gh-pages
```

**روش ب:** GitHub UI
1. بروید به Repository
2. Settings → Pages
3. Source: **gh-pages** انتخاب کنید

---

## 📋 بررسی‌ای سریع

### قبل از push:

```bash
# ۱. Build را بررسی کنید
npm run build

# ۲. اندازه را ببینید
du -sh dist

# ۳. Preview کنید
npm run preview
```

### بعد از push:

```
1. بروید به Actions tab
2. Deploy workflow را تماشا کنید
3. منتظر "✓ Deployment successful" باشید
4. سایت را بازدید کنید
```

---

## 🔐 متغیرهای محیطی (اختیاری)

اگر custom domain دارید:

```yaml
# .github/workflows/deploy.yml میں تغییر دهید
- uses: peaceiris/actions-gh-pages@v3
  with:
    github_token: ${{ secrets.GITHUB_TOKEN }}
    publish_dir: ./dist
    cname: yourdomain.com  # 👈 اضافه کنید
```

---

## 🚨 عیب‌یابی

### مشکل: سایت روی GitHub Pages نمایش نمی‌دهد

**بررسی کنید:**

1. **base در vite.config.js:**
   ```javascript
   // ✅ درست
   base: '/planisha/'
   
   // ❌ غلط
   base: '/'
   ```

2. **Settings → Pages:**
   - Source: GitHub Actions یا gh-pages?
   - Branch صحیح است؟

3. **Actions tab:**
   - workflow موفق شد؟
   - خطا کدام‌است؟

### مشکل: CSS/JS بارگذاری نمی‌شوند

```javascript
// vite.config.js میں بررسی کنید
base: '/planisha/' // ✅ فسلش در انتها لازمی است
```

### مشکل: لاگ‌های GitHub Actions

```
Repository → Actions → Deploy to GitHub Pages
→ build-and-deploy job
→ "Deploy to GitHub Pages" step
→ Logs (لاگ‌های جزئی)
```

---

## 📊 مقایسه گزینه‌ها

| ویژگی | خودکار (Actions) | محلی (gh-pages) | دستی |
|---|---|---|---|
| **سهولت** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐ |
| **سرعت** | متوسط | سریع | کند |
| **کنترل** | محدود | کامل | کامل |
| **خودکار** | بله | خیر | خیر |
| **نیاز gh-pages** | خیر | بله | بله |
| **توصیه** | ✅ | ✅ | اختیاری |

---

## 🎯 بهترین روشش

### برای اکثر توسعه‌دهندگان:

```bash
# ۱. یکبار تنظیمات
# vite.config.js میں base تنظیم کنید

# ۲. GitHub Pages Settings میں Source: GitHub Actions

# ۳. ہر بار فقط push کنید
git add .
git commit -m "Update content"
git push origin main

# ✅ GitHub Actions خودکار handle می‌کند!
```

---

## 🔗 منابع مفید

- [GitHub Pages Documentation](https://pages.github.com)
- [Vite Deployment Guide](https://vitejs.dev/guide/static-deploy.html)
- [GitHub Actions Docs](https://docs.github.com/en/actions)
- [peaceiris/actions-gh-pages](https://github.com/peaceiris/actions-gh-pages)

---

**اگر مشاهل دارید، Issues را در GitHub باز کنید!**
