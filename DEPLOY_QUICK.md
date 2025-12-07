# 🚀 Deployment Quick Reference

## الف: استقرار خودکار (GitHub Actions)

### یکبار پیکربندی:

```javascript
// vite.config.js
base: '/planisha/',  // 👈 نام repository
```

```
GitHub Settings → Pages → Source: GitHub Actions
```

### هر بار استقرار:

```bash
git push origin main  # ✅ GitHub Actions خودکار انجام می‌دهد
```

---

## ب: استقرار محلی (gh-pages)

```bash
npm install --save-dev gh-pages
npm run deploy:local
```

---

## ج: دستی استقرار

```bash
npm run build
# فایل‌های dist را دستی آپ‌لود کنید
```

---

## 🔧 npm Scripts

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "deploy:local": "npm run build && gh-pages -d dist",
    "deploy:check": "npm run build && echo '✓ Build successful'"
  }
}
```

---

## 📊 GitHub Actions Workflow

فایل: `.github/workflows/deploy.yml`

ویژگی‌ها:
- ✅ خودکار اجرا شود در هر push
- ✅ Node.js 18 setup
- ✅ npm dependencies نصب
- ✅ Build پروژه
- ✅ Deploy به gh-pages

---

## ✅ بررسی قبل از push

```bash
npm run build       # Build را بررسی کنید
npm run preview     # Preview کنید
du -sh dist        # اندازه را ببینید
```

---

## 📍 پس از push

```
1. Actions tab را باز کنید
2. "Deploy to GitHub Pages" workflow تماشا کنید
3. منتظر ✓ Deployment successful باشید
4. https://yourusername.github.io/planisha ببینید
```

---

## 🆘 عیب‌یابی سریع

| مشکل | حل |
|---|---|
| سایت نمایش نمی‌دهد | vite.config.js میں `base` بررسی کنید |
| CSS/JS بارگذاری نمی‌شوند | `base: '/repo/'` فسلش اضافه کنید |
| Actions fail می‌شود | Actions log‌ها را بررسی کنید |
| 404 errors | GitHub Pages Settings میں Source تغییر دهید |

---

## 📚 مستندات

- [README.md](./README.md) - پروژه توضیحات
- [DEPLOYMENT.md](./DEPLOYMENT.md) - تفصیلی deployment guide
- [.github/workflows/deploy.yml](./.github/workflows/deploy.yml) - GitHub Actions

---

**⭐ اگر سوال دارید، Issues را باز کنید!**
