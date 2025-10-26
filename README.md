# ✨ Beauty Ingredient Checker

## 🧩 Problem Statement
Shopping for cosmetics is often confusing — ingredient labels are long, scientific, and difficult to evaluate quickly. Many products contain preservatives, fragrances, or chemical UV filters that may cause irritation or health and environmental concerns. Without expert knowledge, it’s hard to tell which products align with your personal preferences and safety standards.

## ✅ Solution
Beauty Ingredient Checker lets you search a cosmetic product by **name** or **barcode**, automatically fetching ingredient data and highlighting potential risks. The app flags commonly-questioned ingredients (e.g., parabens, SLS/SLES, fragrance, certain UV filters) and gives you a fast, visual summary of concern levels — making ingredient awareness simpler and more accessible.

---

## 🌐 API Used
- **API Name:** Open Beauty Facts
- **API Documentation:** https://world.openbeautyfacts.org/data
- **How it’s used:**
  - Search for a product by name using the `/search.pl` endpoint
  - Lookup a product by barcode using the `/api/v0/product/{barcode}.json` endpoint
  - Extract ingredient text → parse + score each ingredient by risk level

---

## ✨ Features
- 🔍 Search by **product name** or **barcode**
- ⚠️ Automatic **ingredient safety flags** (High / Medium / Low / No Flags)
- 📊 Count summary of flagged ingredients
- ✅ Clean UI with loading & error states
- 🛑 “Product Not Found” message when no results match
- 💡 Tips & general safer-alternative guidance

---

## 🛠️ Setup Instructions

### 1️⃣ Clone this repository
```bash
git clone <your-repo-url>
cd beauty-ingredient-checker
```

### 2️⃣ Install dependencies
```bash
npm install
```

### 3️⃣ Start the development server
```bash
npm run dev
```

### 4️⃣ Open in browser
Follow the URL shown in terminal, e.g.:

http://localhost:5174/


## 🤖 AI Assistance

I used **ChatGPT (GPT-5)** to help with:

| AI Assistance | What I Learned / Modified |
|--------------|-------------------------|
| Initial React component and state structure | How to organize search, loading, results, and selection logic |
| API fetching and ingredient parsing | How to request data from Open Beauty Facts + normalize raw text |
| Risk-score heuristic | Added/modded checks for parabens, SLS, fragrance, UV filters |
| UI and UX improvements | Added badges, product cards, not-found message, and testing examples |

All code was reviewed, customized, and tested by me to meet requirements.

## 📸 Screenshots

### Search Results
![Search results view](./src/assets/1.png)

### Product Detail
![Product detail view with flags](./src/assets/2.png)

## 🚀 Future Improvements

📱 Live barcode scanner using device camera (mobile support)

🧪 INCI synonym mapping for better ingredient recognition

❤️ Save favorites (local storage)

📊 Compare products side-by-side

🍃 Highlight sustainability ratings if available

🌍 Language detection for non-English ingredient labels

